%struct.Cx = type { %struct.Rt*, %struct.Store$$Cx*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$f64*, %struct.Cx*, %struct.Ref$i32*, %struct.Ref$f64*, %struct.Ref$$TextBuf*, %struct.Effect*, %struct.Scope*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORES.data = global [2 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_STORES = internal global %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x %struct.Store$$Cx*]* @nish_storage_0_STORES.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"Z\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"<\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c">\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a writer that asks for the length starts from an empty text\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and so does every later run\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a,a,a\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a text that reads itself starts out empty\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"and then reads its last value, not what it has written\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"Zab\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"a text first read by another is written apart from it\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"<a,a>\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"an inner effect that re-runs its owner goes on\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"and what it makes after that ends with the owner\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a scope an effect made is entered from outside\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"and once the re-run freed it there is nothing to leave\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"what is made next is live\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and ends with the graph\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [70 x i8] } { i64 69, [70 x i8] c"an effect may free itself, then enter and free the scope that held it\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"and what is made after it can be freed\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"an effect in a freed slot waits its own turn, after its owner\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a first result of -0 keeps its sign\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a first -0 is kept in a place that was used before\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"two graphs start\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"a read of a graph inside its own running effect is that effect's\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a computed is refused a write on its own graph only\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"signals_regress\00" }, align 8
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #1
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(112)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(112)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(112), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6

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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(112) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %store) #1 {
entry:
  %nil.addr = alloca i32, align 4
  %none.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Cx* null, %struct.Cx** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store %struct.Ref$i32* null, %struct.Ref$i32** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store %struct.Ref$f64* null, %struct.Ref$f64** %2, align 8, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store %struct.Ref$$TextBuf* null, %struct.Ref$$TextBuf** %3, align 8, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 10
  store %struct.Effect* null, %struct.Effect** %4, align 8, !tbaa !21
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 11
  store %struct.Scope* null, %struct.Scope** %5, align 8, !tbaa !22
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 12
  store i32 0, i32* %6, align 4, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 13
  store i32 0, i32* %7, align 4, !tbaa !24
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 14
  store i1 false, i1* %8, align 1, !tbaa !25
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %9, align 8, !tbaa !26
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Store$$Cx* %store, %struct.Store$$Cx** %10, align 8, !tbaa !27
  store i32 0, i32* %nil.addr, align 4
  %11 = load i32, i32* %nil.addr, align 4
  %12 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 %11)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %12, %struct.Signal$i32** %13, align 8, !tbaa !28
  %14 = load i32, i32* %nil.addr, align 4
  %15 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 %14)
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$i32* %15, %struct.Signal$i32** %16, align 8, !tbaa !29
  %17 = load i32, i32* %nil.addr, align 4
  %18 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 %17)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Signal$i32* %18, %struct.Signal$i32** %19, align 8, !tbaa !30
  store double 0x0000000000000000, double* %none.addr, align 8
  %20 = load double, double* %none.addr, align 8
  %21 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double %20)
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Signal$f64* %21, %struct.Signal$f64** %22, align 8, !tbaa !31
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

define hidden noundef zeroext i1 @updateSecond(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Cx**
  %3 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %2, i64 1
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

define internal noundef nonnull align 8 dereferenceable(112) %struct.Cx* @first() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Cx*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Cx* %3, %struct.Store$$Cx** %s.addr, align 8
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Cx**
  %11 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %10, i64 0
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = call i8* @nish_alloc_struct(i64 112)
  %13 = bitcast i8* %12 to %struct.Cx*
  %14 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %15 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @Cx.constructor(%struct.Cx* %13, %struct.Rt* %14, %struct.Store$$Cx* %15)
  ret %struct.Cx* %13
}

define internal noundef nonnull align 8 dereferenceable(112) %struct.Cx* @second() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Cx*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 2)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Cx* %3, %struct.Store$$Cx** %s.addr, align 8
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Cx**
  %11 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %10, i64 1
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = call i8* @nish_alloc_struct(i64 112)
  %13 = bitcast i8* %12 to %struct.Cx*
  %14 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %15 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @Cx.constructor(%struct.Cx* %13, %struct.Rt* %14, %struct.Store$$Cx* %15)
  ret %struct.Cx* %13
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

define hidden void @list(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  store i32 %2, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp sgt i32 %3, 0
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %out, i32 0, i32 1
  %6 = load i32, i32* %5, align 4, !tbaa !33
  %7 = icmp sgt i32 %6, 0
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br label %if.end

if.end:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = sub nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define hidden void @again(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %self.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  ret void

if.end:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %5 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %4, align 8, !tbaa !20
  store %struct.Ref$$TextBuf* %5, %struct.Ref$$TextBuf** %self.addr, align 8
  %6 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %self.addr, align 8
  %7 = icmp ne %struct.Ref$$TextBuf* %6, null
  br i1 %7, label %if.then.1, label %if.end.1

if.then.1:
  %8 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %self.addr, align 8
  %9 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %8)
  call void @nish.TextBuf.text(%struct.TextBuf* %out, %struct.TextBuf* %9)
  br label %if.end.1

if.end.1:
  ret void
}

define hidden void @quote(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %under.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %0, align 8, !tbaa !20
  store %struct.Ref$$TextBuf* %1, %struct.Ref$$TextBuf** %under.addr, align 8
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %2 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %under.addr, align 8
  %3 = icmp ne %struct.Ref$$TextBuf* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %under.addr, align 8
  %5 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %4)
  call void @nish.TextBuf.text(%struct.TextBuf* %out, %struct.TextBuf* %5)
  br label %if.end

if.end:
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  ret void
}

define internal void @texts() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %t.addr = alloca %struct.Ref$$TextBuf*, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %self.addr = alloca %struct.Ref$$TextBuf*, align 8
  %under.addr = alloca %struct.Cx*, align 8
  %top.addr = alloca %struct.Cx*, align 8
  %quoted.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 1)
  store %struct.Ref$$TextBuf* %5, %struct.Ref$$TextBuf** %t.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 2
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !28
  %9 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %8, i32 1)
  %10 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %11 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %10)
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call zeroext i1 @nish_str_eq(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  call void @expect(i8* bitcast ({ i64, [60 x i8] }* @.str.6 to i8*), i1 %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 2
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %17, align 8, !tbaa !28
  %19 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %18, i32 3)
  %20 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %21 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %20)
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call zeroext i1 @nish_str_eq(i8* %24, i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*))
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.7 to i8*), i1 %25)
  %26 = call %struct.Cx* @first()
  store %struct.Cx* %26, %struct.Cx** %d.addr, align 8
  %27 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 1
  %29 = load %struct.Store$$Cx*, %struct.Store$$Cx** %28, align 8, !tbaa !27
  %30 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %31 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %29, %struct.Cx* %30, i32 2)
  store %struct.Ref$$TextBuf* %31, %struct.Ref$$TextBuf** %self.addr, align 8
  %32 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %33 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %self.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %32, i32 0, i32 9
  store %struct.Ref$$TextBuf* %33, %struct.Ref$$TextBuf** %34, align 8, !tbaa !20
  %35 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %self.addr, align 8
  %36 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %35)
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  %40 = call zeroext i1 @nish_str_eq(i8* %39, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.9 to i8*), i1 %40)
  %41 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %42 = getelementptr inbounds %struct.Cx, %struct.Cx* %41, i32 0, i32 2
  %43 = load %struct.Signal$i32*, %struct.Signal$i32** %42, align 8, !tbaa !28
  %44 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %43, i32 1)
  %45 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %self.addr, align 8
  %46 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %45)
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  %50 = call zeroext i1 @nish_str_eq(i8* %49, i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*))
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.10 to i8*), i1 %50)
  %51 = call %struct.Cx* @first()
  store %struct.Cx* %51, %struct.Cx** %under.addr, align 8
  %52 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %53 = getelementptr inbounds %struct.Cx, %struct.Cx* %52, i32 0, i32 2
  %54 = load %struct.Signal$i32*, %struct.Signal$i32** %53, align 8, !tbaa !28
  %55 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %54, i32 2)
  %56 = call i8* @nish_alloc_struct(i64 112)
  %57 = bitcast i8* %56 to %struct.Cx*
  %58 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %59 = getelementptr inbounds %struct.Cx, %struct.Cx* %58, i32 0, i32 0
  %60 = load %struct.Rt*, %struct.Rt** %59, align 8, !tbaa !26
  %61 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 1
  %63 = load %struct.Store$$Cx*, %struct.Store$$Cx** %62, align 8, !tbaa !27
  call void @Cx.constructor(%struct.Cx* %57, %struct.Rt* %60, %struct.Store$$Cx* %63)
  store %struct.Cx* %57, %struct.Cx** %top.addr, align 8
  %64 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %65 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %66 = getelementptr inbounds %struct.Cx, %struct.Cx* %65, i32 0, i32 1
  %67 = load %struct.Store$$Cx*, %struct.Store$$Cx** %66, align 8, !tbaa !27
  %68 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %69 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %67, %struct.Cx* %68, i32 1)
  %70 = getelementptr inbounds %struct.Cx, %struct.Cx* %64, i32 0, i32 9
  store %struct.Ref$$TextBuf* %69, %struct.Ref$$TextBuf** %70, align 8, !tbaa !20
  %71 = load %struct.Cx*, %struct.Cx** %under.addr, align 8
  %72 = getelementptr inbounds %struct.Cx, %struct.Cx* %71, i32 0, i32 1
  %73 = load %struct.Store$$Cx*, %struct.Store$$Cx** %72, align 8, !tbaa !27
  %74 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %75 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %73, %struct.Cx* %74, i32 3)
  store %struct.Ref$$TextBuf* %75, %struct.Ref$$TextBuf** %quoted.addr, align 8
  %76 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %quoted.addr, align 8
  %77 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %76)
  %78 = call i64 @nish_arena_mark()
  %79 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %77)
  %80 = call i8* @nish_arena_keep(i64 %78, i8* %79)
  %81 = call zeroext i1 @nish_str_eq(i8* %80, i8* bitcast ({ i64, [6 x i8] }* @.str.13 to i8*))
  call void @expect(i8* bitcast ({ i64, [54 x i8] }* @.str.12 to i8*), i1 %81)
  ret void
}

define hidden void @leaf(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %1 = load i32, i32* %0, align 4, !tbaa !24
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %2, i32* %3, align 4, !tbaa !24
  ret void
}

define hidden void @innerOnce(%struct.Cx* noundef nonnull align 8 dereferenceable(112) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 1
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !28
  %6 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %5)
  %7 = icmp eq i32 %6, 0
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !28
  %11 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %10, i32 1)
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %13 = load %struct.Store$$Cx*, %struct.Store$$Cx** %12, align 8, !tbaa !27
  %14 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %13, %struct.Cx* %c, i32 1)
  br label %if.end

if.end:
  ret void
}

define hidden void @outerOnce(%struct.Cx* noundef nonnull align 8 dereferenceable(112) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %4 = load i32, i32* %3, align 4, !tbaa !23
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %5, i32* %6, align 4, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !28
  %9 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %8)
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !27
  %13 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %12, %struct.Cx* %c, i32 2)
  br label %if.end

if.end:
  ret void
}

define internal void @freedOwner() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 3)
  store %struct.Effect* %5, %struct.Effect** %e.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 3
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !29
  %9 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %8, i32 1)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 12
  %12 = load i32, i32* %11, align 4, !tbaa !23
  %13 = icmp eq i32 %12, 2
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 13
  %16 = load i32, i32* %15, align 4, !tbaa !24
  %17 = icmp eq i32 %16, 1
  br label %land.end

land.end:
  %18 = phi i1 [ false, %entry ], [ %17, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [47 x i8] }* @.str.14 to i8*), i1 %18)
  %19 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %20 = call i1 @nish.Effect.dispose(%struct.Effect* %19)
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.15 to i8*), i1 %20)
  ret void
}

define hidden void @keeps(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %4 = load %struct.Scope*, %struct.Scope** %3, align 8, !tbaa !22
  %5 = icmp eq %struct.Scope* %4, null
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.Scope*
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %9 = load %struct.Rt*, %struct.Rt** %8, align 8, !tbaa !26
  call void @nish.Scope.constructor(%struct.Scope* %7, %struct.Rt* %9)
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store %struct.Scope* %7, %struct.Scope** %10, align 8, !tbaa !22
  br label %if.end

if.end:
  ret void
}

define internal void @freedScope() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %kept.addr = alloca %struct.Scope*, align 8
  %late.addr = alloca %struct.Signal$i32*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 4)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 11
  %8 = load %struct.Scope*, %struct.Scope** %7, align 8, !tbaa !22
  store %struct.Scope* %8, %struct.Scope** %kept.addr, align 8
  %9 = load %struct.Scope*, %struct.Scope** %kept.addr, align 8
  %10 = icmp eq %struct.Scope* %9, null
  br i1 %10, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %11 = load %struct.Scope*, %struct.Scope** %kept.addr, align 8
  %12 = call i1 @nish.Scope.enter(%struct.Scope* %11)
  call void @expect(i8* bitcast ({ i64, [47 x i8] }* @.str.16 to i8*), i1 %12)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 2
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !28
  %16 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %15, i32 2)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 0
  %19 = load %struct.Rt*, %struct.Rt** %18, align 8, !tbaa !26
  %20 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %19, i32 1)
  store %struct.Signal$i32* %20, %struct.Signal$i32** %late.addr, align 8
  %21 = load %struct.Scope*, %struct.Scope** %kept.addr, align 8
  %22 = call i1 @nish.Scope.leave(%struct.Scope* %21)
  %23 = xor i1 %22, true
  br i1 %23, label %land.rhs, label %land.end

land.rhs:
  %24 = load %struct.Scope*, %struct.Scope** %kept.addr, align 8
  %25 = call i1 @nish.Scope.enter(%struct.Scope* %24)
  %26 = xor i1 %25, true
  br label %land.end

land.end:
  %27 = phi i1 [ false, %if.end ], [ %26, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.17 to i8*), i1 %27)
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %late.addr, align 8
  %29 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %28, i32 0, i32 0
  %30 = load %struct.Ref$i32*, %struct.Ref$i32** %29, align 8, !tbaa !35
  %31 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %30)
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.18 to i8*), i1 %31)
  %32 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %32, i32 0, i32 0
  %34 = load %struct.Rt*, %struct.Rt** %33, align 8, !tbaa !26
  %35 = call i1 @nish.Rt.close(%struct.Rt* %34)
  %36 = load %struct.Signal$i32*, %struct.Signal$i32** %late.addr, align 8
  %37 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %36, i32 0, i32 0
  %38 = load %struct.Ref$i32*, %struct.Ref$i32** %37, align 8, !tbaa !35
  %39 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %38)
  %40 = xor i1 %39, true
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.19 to i8*), i1 %40)
  ret void
}

define hidden void @swaps(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %e.addr = alloca %struct.Effect*, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %gone.addr = alloca i1, align 1
  %back.addr = alloca i1, align 1
  %freed.addr = alloca i1, align 1
  %next.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %4 = load i32, i32* %3, align 4, !tbaa !23
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %5, i32* %6, align 4, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %8 = load %struct.Effect*, %struct.Effect** %7, align 8, !tbaa !21
  store %struct.Effect* %8, %struct.Effect** %e.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %10 = load %struct.Scope*, %struct.Scope** %9, align 8, !tbaa !22
  store %struct.Scope* %10, %struct.Scope** %s.addr, align 8
  %11 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %12 = icmp eq %struct.Effect* %11, null
  br i1 %12, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %13 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %14 = icmp eq %struct.Scope* %13, null
  br label %lor.end.1

lor.end.1:
  %15 = phi i1 [ true, %entry ], [ %14, %lor.rhs.1 ]
  br i1 %15, label %lor.end, label %lor.rhs

lor.rhs:
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %17 = load i32, i32* %16, align 4, !tbaa !23
  %18 = icmp ne i32 %17, 2
  br label %lor.end

lor.end:
  %19 = phi i1 [ true, %lor.end.1 ], [ %18, %lor.rhs ]
  br i1 %19, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %20 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %21 = call i1 @nish.Effect.dispose(%struct.Effect* %20)
  store i1 %21, i1* %gone.addr, align 1
  %22 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %23 = call i1 @nish.Scope.enter(%struct.Scope* %22)
  store i1 %23, i1* %back.addr, align 1
  %24 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %25 = call i1 @nish.Scope.dispose(%struct.Scope* %24)
  store i1 %25, i1* %freed.addr, align 1
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %27 = load %struct.Rt*, %struct.Rt** %26, align 8, !tbaa !26
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %27)
  store %struct.Scope* %Scope.obj, %struct.Scope** %next.addr, align 8
  %28 = load i1, i1* %gone.addr, align 1
  br i1 %28, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %29 = load i1, i1* %back.addr, align 1
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %if.end ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i1, i1* %freed.addr, align 1
  br label %land.end.1

land.end.1:
  %32 = phi i1 [ false, %land.end.2 ], [ %31, %land.rhs.1 ]
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %struct.Scope*, %struct.Scope** %next.addr, align 8
  %34 = call i1 @nish.Scope.dispose(%struct.Scope* %33)
  br label %land.end

land.end:
  %35 = phi i1 [ false, %land.end.1 ], [ %34, %land.rhs ]
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i1 %35, i1* %36, align 1, !tbaa !25
  ret void
}

define internal void @ownScope() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %late.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.Scope*
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !26
  call void @nish.Scope.constructor(%struct.Scope* %2, %struct.Rt* %5)
  store %struct.Scope* %2, %struct.Scope** %s.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 11
  store %struct.Scope* %7, %struct.Scope** %8, align 8, !tbaa !22
  %9 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %10 = call i1 @nish.Scope.enter(%struct.Scope* %9)
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 1
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %13, align 8, !tbaa !27
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %14, %struct.Cx* %15, i32 5)
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 10
  store %struct.Effect* %16, %struct.Effect** %17, align 8, !tbaa !21
  %18 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %19 = call i1 @nish.Scope.leave(%struct.Scope* %18)
  %20 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 2
  %22 = load %struct.Signal$i32*, %struct.Signal$i32** %21, align 8, !tbaa !28
  %23 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %22, i32 2)
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 14
  %26 = load i1, i1* %25, align 1, !tbaa !25
  call void @expect(i8* bitcast ({ i64, [70 x i8] }* @.str.20 to i8*), i1 %26)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 0
  %29 = load %struct.Rt*, %struct.Rt** %28, align 8, !tbaa !26
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %29)
  store %struct.Scope* %Scope.obj, %struct.Scope** %late.addr, align 8
  %30 = load %struct.Scope*, %struct.Scope** %late.addr, align 8
  %31 = call i1 @nish.Scope.dispose(%struct.Scope* %30)
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.21 to i8*), i1 %31)
  ret void
}

define hidden void @reads(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  ret void
}

define hidden void @child(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !30
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %7 = load i32, i32* %6, align 4, !tbaa !24
  %8 = call i32 @bump(i32 %7)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %8, i32* %9, align 4, !tbaa !24
  ret void
}

define hidden void @parent(%struct.Cx* noundef nonnull align 8 dereferenceable(112) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %1 = load i32, i32* %0, align 4, !tbaa !23
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %2, i32* %3, align 4, !tbaa !23
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !30
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %5)
  %7 = icmp eq i32 %6, 0
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !27
  %10 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %9, %struct.Cx* %c, i32 7)
  br label %if.end

if.end:
  ret void
}

define internal void @reusedPlace() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %one.addr = alloca %struct.Effect*, align 8
  %two.addr = alloca %struct.Effect*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 6)
  store %struct.Effect* %5, %struct.Effect** %one.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 1
  %8 = load %struct.Store$$Cx*, %struct.Store$$Cx** %7, align 8, !tbaa !27
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %8, %struct.Cx* %9, i32 6)
  store %struct.Effect* %10, %struct.Effect** %two.addr, align 8
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 0
  %13 = load %struct.Rt*, %struct.Rt** %12, align 8, !tbaa !26
  call void @nish.Rt.begin(%struct.Rt* %13)
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 2
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %15, align 8, !tbaa !28
  %17 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %16, i32 1)
  %18 = load %struct.Effect*, %struct.Effect** %one.addr, align 8
  %19 = call i1 @nish.Effect.dispose(%struct.Effect* %18)
  %20 = load %struct.Effect*, %struct.Effect** %two.addr, align 8
  %21 = call i1 @nish.Effect.dispose(%struct.Effect* %20)
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 1
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %23, align 8, !tbaa !27
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %24, %struct.Cx* %25, i32 8)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 4
  %29 = load %struct.Signal$i32*, %struct.Signal$i32** %28, align 8, !tbaa !30
  %30 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %29, i32 1)
  %31 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %32 = getelementptr inbounds %struct.Cx, %struct.Cx* %31, i32 0, i32 0
  %33 = load %struct.Rt*, %struct.Rt** %32, align 8, !tbaa !26
  call void @nish.Rt.end(%struct.Rt* %33)
  %34 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 12
  %36 = load i32, i32* %35, align 4, !tbaa !23
  %37 = icmp eq i32 %36, 2
  br i1 %37, label %land.rhs, label %land.end

land.rhs:
  %38 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %39 = getelementptr inbounds %struct.Cx, %struct.Cx* %38, i32 0, i32 13
  %40 = load i32, i32* %39, align 4, !tbaa !24
  %41 = icmp eq i32 %40, 1
  br label %land.end

land.end:
  %42 = phi i1 [ false, %entry ], [ %41, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [62 x i8] }* @.str.22 to i8*), i1 %42)
  ret void
}

define hidden noundef double @minus(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !31
  %2 = call double @nish.Signal$f64.get(%struct.Signal$f64* %1)
  %3 = fneg double 0x3FF0000000000000
  %4 = fmul double %2, %3
  ret double %4
}

define internal void @zero() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %m.addr = alloca %struct.Ref$f64*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 1)
  store %struct.Ref$f64* %5, %struct.Ref$f64** %m.addr, align 8
  %6 = load %struct.Ref$f64*, %struct.Ref$f64** %m.addr, align 8
  %7 = call double @nish.Ref$f64.get(%struct.Ref$f64* %6)
  %8 = fdiv double 0x3FF0000000000000, %7
  %9 = fcmp olt double %8, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.23 to i8*), i1 %9)
  ret void
}

define hidden noundef double @one(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %_c) #2 {
entry:
  ret double 0x3FF0000000000000
}

define hidden noundef double @negativeZero(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %_c) #2 {
entry:
  %0 = fneg double 0x0000000000000000
  ret double %0
}

define internal void @reusedCell() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %a.addr = alloca %struct.Ref$f64*, align 8
  %b.addr = alloca %struct.Ref$f64*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %3, %struct.Cx* %4, i32 2)
  store %struct.Ref$f64* %5, %struct.Ref$f64** %a.addr, align 8
  %6 = load %struct.Ref$f64*, %struct.Ref$f64** %a.addr, align 8
  %7 = call double @nish.Ref$f64.get(%struct.Ref$f64* %6)
  %8 = load %struct.Ref$f64*, %struct.Ref$f64** %a.addr, align 8
  %9 = call i1 @nish.Ref$f64.dispose(%struct.Ref$f64* %8)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !27
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 3)
  store %struct.Ref$f64* %14, %struct.Ref$f64** %b.addr, align 8
  %15 = load %struct.Ref$f64*, %struct.Ref$f64** %b.addr, align 8
  %16 = call double @nish.Ref$f64.get(%struct.Ref$f64* %15)
  %17 = fdiv double 0x3FF0000000000000, %16
  %18 = fcmp olt double %17, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.24 to i8*), i1 %18)
  ret void
}

define hidden noundef i32 @plain(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  ret i32 %2
}

define hidden void @readsOther(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %o.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %4 = load %struct.Cx*, %struct.Cx** %3, align 8, !tbaa !17
  store %struct.Cx* %4, %struct.Cx** %o.addr, align 8
  %5 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %6 = icmp ne %struct.Cx* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 7
  %9 = load %struct.Ref$i32*, %struct.Ref$i32** %8, align 8, !tbaa !18
  store %struct.Ref$i32* %9, %struct.Ref$i32** %r.addr, align 8
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %11 = icmp ne %struct.Ref$i32* %10, null
  br i1 %11, label %if.then.1, label %if.end.1

if.then.1:
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %13 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %12)
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define hidden void @drivesOther(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %o.addr = alloca %struct.Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %4 = load i32, i32* %3, align 4, !tbaa !23
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %5, i32* %6, align 4, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %8 = load %struct.Cx*, %struct.Cx** %7, align 8, !tbaa !17
  store %struct.Cx* %8, %struct.Cx** %o.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %10 = icmp ne %struct.Cx* %9, null
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 2
  %13 = load %struct.Signal$i32*, %struct.Signal$i32** %12, align 8, !tbaa !28
  %14 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 2
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %15, align 8, !tbaa !28
  %17 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %16)
  %18 = call i32 @bump(i32 %17)
  %19 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %13, i32 %18)
  br label %if.end

if.end:
  ret void
}

define hidden noundef i32 @writesOther(%struct.Cx* noundef nonnull align 8 dereferenceable(112) nocapture %c) #0 {
entry:
  %o.addr = alloca %struct.Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Cx*, %struct.Cx** %0, align 8, !tbaa !17
  store %struct.Cx* %1, %struct.Cx** %o.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %3 = icmp ne %struct.Cx* %2, null
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 3
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !29
  %7 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %6, i32 9)
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i1 %8, i1* %9, align 1, !tbaa !25
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %10, align 8, !tbaa !28
  %12 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %11)
  ret i32 %12
}

define internal void @twoGraphs() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %o.addr = alloca %struct.Cx*, align 8
  %w.addr = alloca %struct.Ref$i32*, align 8
  %0 = call %struct.Cx* @first()
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = call %struct.Cx* @second()
  store %struct.Cx* %1, %struct.Cx** %o.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Cx* %3, %struct.Cx** %4, align 8, !tbaa !17
  %5 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %5, i32 0, i32 6
  store %struct.Cx* %6, %struct.Cx** %7, align 8, !tbaa !17
  %8 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 1
  %11 = load %struct.Store$$Cx*, %struct.Store$$Cx** %10, align 8, !tbaa !27
  %12 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %13 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %11, %struct.Cx* %12, i32 1)
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 7
  store %struct.Ref$i32* %13, %struct.Ref$i32** %14, align 8, !tbaa !18
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 1
  %17 = load %struct.Store$$Cx*, %struct.Store$$Cx** %16, align 8, !tbaa !27
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %17, %struct.Cx* %18, i32 9)
  %20 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 1
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %21, align 8, !tbaa !27
  %23 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %24 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %22, %struct.Cx* %23, i32 10)
  %25 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 12
  %27 = load i32, i32* %26, align 4, !tbaa !23
  %28 = icmp eq i32 %27, 1
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.25 to i8*), i1 %28)
  %29 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 3
  %31 = load %struct.Signal$i32*, %struct.Signal$i32** %30, align 8, !tbaa !29
  %32 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %31, i32 1)
  %33 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 12
  %35 = load i32, i32* %34, align 4, !tbaa !23
  %36 = icmp eq i32 %35, 2
  call void @expect(i8* bitcast ({ i64, [65 x i8] }* @.str.26 to i8*), i1 %36)
  %37 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %38 = getelementptr inbounds %struct.Cx, %struct.Cx* %37, i32 0, i32 1
  %39 = load %struct.Store$$Cx*, %struct.Store$$Cx** %38, align 8, !tbaa !27
  %40 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %41 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %39, %struct.Cx* %40, i32 2)
  store %struct.Ref$i32* %41, %struct.Ref$i32** %w.addr, align 8
  %42 = load %struct.Ref$i32*, %struct.Ref$i32** %w.addr, align 8
  %43 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %42)
  %44 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %45 = getelementptr inbounds %struct.Cx, %struct.Cx* %44, i32 0, i32 14
  %46 = load i1, i1* %45, align 1, !tbaa !25
  br i1 %46, label %land.rhs, label %land.end

land.rhs:
  %47 = load %struct.Cx*, %struct.Cx** %o.addr, align 8
  %48 = getelementptr inbounds %struct.Cx, %struct.Cx* %47, i32 0, i32 3
  %49 = load %struct.Signal$i32*, %struct.Signal$i32** %48, align 8, !tbaa !29
  %50 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %49)
  %51 = icmp eq i32 %50, 9
  br label %land.end

land.end:
  %52 = phi i1 [ false, %entry ], [ %51, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [52 x i8] }* @.str.27 to i8*), i1 %52)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [16 x i8] }* @.str.28 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @texts()
  call void @freedOwner()
  call void @freedScope()
  call void @ownScope()
  call void @reusedPlace()
  call void @zero()
  call void @reusedCell()
  call void @twoGraphs()
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  ret i32 %8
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
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !13, i64 88, !14, i64 96, !14, i64 100, !15, i64 104}
!17 = !{!16, !13, i64 48}
!18 = !{!16, !13, i64 56}
!19 = !{!16, !13, i64 64}
!20 = !{!16, !13, i64 72}
!21 = !{!16, !13, i64 80}
!22 = !{!16, !13, i64 88}
!23 = !{!16, !14, i64 96}
!24 = !{!16, !14, i64 100}
!25 = !{!16, !15, i64 104}
!26 = !{!16, !13, i64 0}
!27 = !{!16, !13, i64 8}
!28 = !{!16, !13, i64 16}
!29 = !{!16, !13, i64 24}
!30 = !{!16, !13, i64 32}
!31 = !{!16, !13, i64 40}
!32 = !{!"TextBuf", !13, i64 0, !14, i64 8, !15, i64 12}
!33 = !{!32, !14, i64 8}
!34 = !{!"Signal$i32", !13, i64 0}
!35 = !{!34, !13, i64 0}
!36 = !{i32 8, !"cf-protection-branch", i32 1}
!37 = !{i32 8, !"cf-protection-return", i32 1}
!38 = !{i32 8, !"branch-target-enforcement", i32 1}
!39 = !{i32 8, !"sign-return-address", i32 1}
!40 = !{i32 4, !"probe-stack", !"inline-asm"}
