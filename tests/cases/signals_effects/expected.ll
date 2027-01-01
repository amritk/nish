%struct.Cx = type { %struct.Rt*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$bool*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Store$$Cx*, %struct.Effect*, %struct.Signal$i32*, i32, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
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
@.str.0 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an inner effect runs alone\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"the outer one runs first and replaces the inner\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"which disposed the old inner effect\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a write an effect\E2\80\99s own child makes does not run it again\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the next change does\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"an effect that made a reader of what it writes does not run again\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and runs once for the next change\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"nor does one made inside a batch\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"a write of its own is forgotten when an inner effect runs\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"and a write from outside is not\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"an effect reads two computeds and writes below them\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and the next change below still reaches it\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c" may dispose the one it interrupts\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"and what that makes next still goes with its owner\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"an effect may dispose the last signal it read\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"and then no longer follows what it stopped reading\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"but still follows what it reads\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"an effect follows the signal it reads after a computed\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"and that write is not seen again when the computed stays the same\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"signals_effects\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a nested effect\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an effect run by a write\00" }, align 8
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
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(88)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(88)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(88), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(88) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Ref$i32* null, %struct.Ref$i32** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Store$$Cx* null, %struct.Store$$Cx** %2, align 8, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store %struct.Effect* null, %struct.Effect** %3, align 8, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store %struct.Signal$i32* null, %struct.Signal$i32** %4, align 8, !tbaa !21
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store i32 0, i32* %5, align 4, !tbaa !22
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 10
  store i32 0, i32* %6, align 4, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 11
  store i32 0, i32* %7, align 4, !tbaa !24
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 12
  store i1 false, i1* %8, align 1, !tbaa !25
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %9, align 8, !tbaa !26
  %10 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %10, %struct.Signal$i32** %11, align 8, !tbaa !27
  %12 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 10)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %12, %struct.Signal$i32** %13, align 8, !tbaa !28
  %14 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 true)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$bool* %14, %struct.Signal$bool** %15, align 8, !tbaa !29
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

define hidden noundef i32 @both(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !17
  %2 = call i32 @refOf(%struct.Ref$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %3, align 8, !tbaa !18
  %5 = call i32 @refOf(%struct.Ref$i32* %4)
  %6 = tail call i32 @plus(i32 %2, i32 %5)
  ret i32 %6
}

define hidden noundef i32 @branch(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !29
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !27
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !28
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ %5, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

define hidden void @count(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !27
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %4 = load i32, i32* %3, align 4, !tbaa !23
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  store i32 %5, i32* %6, align 4, !tbaa !23
  ret void
}

define hidden void @outer(%struct.Cx* noundef nonnull align 8 dereferenceable(88) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load i32, i32* %0, align 4, !tbaa !22
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i32 %2, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %5 = load %struct.Signal$bool*, %struct.Signal$bool** %4, align 8, !tbaa !29
  %6 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %8 = load %struct.Store$$Cx*, %struct.Store$$Cx** %7, align 8, !tbaa !19
  store %struct.Store$$Cx* %8, %struct.Store$$Cx** %s.addr, align 8
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %10 = icmp ne %struct.Store$$Cx* %9, null
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %12 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %11, %struct.Cx* %c, i32 1)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store %struct.Effect* %12, %struct.Effect** %13, align 8, !tbaa !20
  br label %if.end

if.end:
  ret void
}

define hidden void @readB(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %2, i32* %3, align 4, !tbaa !24
  ret void
}

define hidden void @quitsOuter(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %e.addr = alloca %struct.Effect*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load %struct.Effect*, %struct.Effect** %0, align 8, !tbaa !20
  store %struct.Effect* %1, %struct.Effect** %e.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !28
  %4 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %3)
  %5 = icmp eq i32 %4, 20
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %7 = icmp ne %struct.Effect* %6, null
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %10 = call i1 @nish.Effect.dispose(%struct.Effect* %9)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i1 %10, i1* %11, align 1, !tbaa !25
  br label %if.end

if.end:
  ret void
}

define hidden void @endedByNested(%struct.Cx* noundef nonnull align 8 dereferenceable(88) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !19
  store %struct.Store$$Cx* %1, %struct.Store$$Cx** %s.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !27
  %4 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %3)
  %5 = icmp eq i32 %4, 2
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %7 = icmp ne %struct.Store$$Cx* %6, null
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %10 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %9, %struct.Cx* %c, i32 4)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %12 = load %struct.Rt*, %struct.Rt** %11, align 8, !tbaa !26
  %13 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %12, i32 5)
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store %struct.Signal$i32* %13, %struct.Signal$i32** %14, align 8, !tbaa !21
  br label %if.end

if.end:
  ret void
}

define hidden void @endedByWrite(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !27
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 2
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !28
  %6 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %5, i32 20)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %8 = load %struct.Rt*, %struct.Rt** %7, align 8, !tbaa !26
  %9 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %8, i32 5)
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store %struct.Signal$i32* %9, %struct.Signal$i32** %10, align 8, !tbaa !21
  br label %if.end

if.end:
  ret void
}

define hidden void @readsThenNests(%struct.Cx* noundef nonnull align 8 dereferenceable(88) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load i32, i32* %0, align 4, !tbaa !22
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i32 %2, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !27
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %6, i32* %7, align 4, !tbaa !24
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !19
  store %struct.Store$$Cx* %9, %struct.Store$$Cx** %s.addr, align 8
  %10 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %11 = icmp ne %struct.Store$$Cx* %10, null
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %13 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %12, %struct.Cx* %c, i32 8)
  br label %if.end

if.end:
  ret void
}

define hidden void @writesA(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !27
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !28
  %4 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %3)
  %5 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 %4)
  ret void
}

define internal noundef zeroext i1 @next(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture %x) #0 {
entry:
  %0 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %x)
  %1 = call i32 @plus(i32 %0, i32 1)
  %2 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %x, i32 %1)
  ret i1 %2
}

define internal noundef zeroext i1 @again(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load i32, i32* %0, align 4, !tbaa !22
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i32 %2, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %5 = load i32, i32* %4, align 4, !tbaa !22
  %6 = icmp slt i32 %5, 20
  ret i1 %6
}

define hidden void @readsAndWrites(%struct.Cx* noundef nonnull align 8 dereferenceable(88) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !19
  store %struct.Store$$Cx* %1, %struct.Store$$Cx** %s.addr, align 8
  %2 = call i1 @again(%struct.Cx* %c)
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %4 = icmp ne %struct.Store$$Cx* %3, null
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %6, %struct.Cx* %c, i32 1)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !27
  %10 = call i1 @next(%struct.Signal$i32* %9)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %12 = load %struct.Signal$i32*, %struct.Signal$i32** %11, align 8, !tbaa !28
  %13 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %12)
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !28
  %16 = call i1 @next(%struct.Signal$i32* %15)
  br label %if.end

if.end:
  ret void
}

define hidden void @writesItsOwn(%struct.Cx* noundef nonnull align 8 dereferenceable(88) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !19
  store %struct.Store$$Cx* %1, %struct.Store$$Cx** %s.addr, align 8
  %2 = call i1 @again(%struct.Cx* %c)
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %4 = icmp ne %struct.Store$$Cx* %3, null
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %6, %struct.Cx* %c, i32 3)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !27
  %10 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %9)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %12 = load %struct.Signal$i32*, %struct.Signal$i32** %11, align 8, !tbaa !27
  %13 = call i1 @next(%struct.Signal$i32* %12)
  br label %if.end

if.end:
  ret void
}

define hidden void @writesBelow(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = call i1 @again(%struct.Cx* %c)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %2 = load %struct.Ref$i32*, %struct.Ref$i32** %1, align 8, !tbaa !17
  %3 = call i32 @refOf(%struct.Ref$i32* %2)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %3, i32* %4, align 4, !tbaa !24
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !27
  %7 = call i1 @next(%struct.Signal$i32* %6)
  br label %if.end

if.end:
  ret void
}

define internal void @nested(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %old.addr = alloca %struct.Effect*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %3, align 8, !tbaa !19
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 2)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 7
  %8 = load %struct.Effect*, %struct.Effect** %7, align 8, !tbaa !20
  store %struct.Effect* %8, %struct.Effect** %old.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 1
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %10, align 8, !tbaa !27
  %12 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %11, i32 2)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 9
  %15 = load i32, i32* %14, align 4, !tbaa !22
  %16 = icmp eq i32 %15, 1
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 10
  %19 = load i32, i32* %18, align 4, !tbaa !23
  %20 = icmp eq i32 %19, 2
  br label %land.end

land.end:
  %21 = phi i1 [ false, %entry ], [ %20, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.0 to i8*), i1 %21)
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 1
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %23, align 8, !tbaa !27
  %25 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %24, i32 3)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 3
  %28 = load %struct.Signal$bool*, %struct.Signal$bool** %27, align 8, !tbaa !29
  %29 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %28, i1 false)
  call void @nish.Rt.end(%struct.Rt* %rt)
  %30 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 9
  %32 = load i32, i32* %31, align 4, !tbaa !22
  %33 = icmp eq i32 %32, 2
  br i1 %33, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %34 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 10
  %36 = load i32, i32* %35, align 4, !tbaa !23
  %37 = icmp eq i32 %36, 3
  br label %land.end.1

land.end.1:
  %38 = phi i1 [ false, %land.end ], [ %37, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [48 x i8] }* @.str.1 to i8*), i1 %38)
  %39 = load %struct.Effect*, %struct.Effect** %old.addr, align 8
  %40 = icmp ne %struct.Effect* %39, null
  br i1 %40, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %41 = load %struct.Effect*, %struct.Effect** %old.addr, align 8
  %42 = call i1 @nish.Effect.dispose(%struct.Effect* %41)
  %43 = xor i1 %42, true
  br label %land.end.2

land.end.2:
  %44 = phi i1 [ false, %land.end.1 ], [ %43, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.2 to i8*), i1 %44)
  ret void
}

define internal void @writtenWhileRunning(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %3, align 8, !tbaa !19
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 7)
  store %struct.Effect* %5, %struct.Effect** %e.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 9
  %8 = load i32, i32* %7, align 4, !tbaa !22
  %9 = icmp eq i32 %8, 1
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 11
  %12 = load i32, i32* %11, align 4, !tbaa !24
  %13 = icmp eq i32 %12, 1
  br label %land.end.1

land.end.1:
  %14 = phi i1 [ false, %entry ], [ %13, %land.rhs.1 ]
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 1
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !27
  %18 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %17)
  %19 = icmp eq i32 %18, 10
  br label %land.end

land.end:
  %20 = phi i1 [ false, %land.end.1 ], [ %19, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [60 x i8] }* @.str.3 to i8*), i1 %20)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 1
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !27
  %24 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %23, i32 5)
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 9
  %27 = load i32, i32* %26, align 4, !tbaa !22
  %28 = icmp eq i32 %27, 2
  br i1 %28, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %29 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 11
  %31 = load i32, i32* %30, align 4, !tbaa !24
  %32 = icmp eq i32 %31, 5
  br label %land.end.3

land.end.3:
  %33 = phi i1 [ false, %land.end ], [ %32, %land.rhs.3 ]
  br i1 %33, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %34 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 1
  %36 = load %struct.Signal$i32*, %struct.Signal$i32** %35, align 8, !tbaa !27
  %37 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %36)
  %38 = icmp eq i32 %37, 10
  br label %land.end.2

land.end.2:
  %39 = phi i1 [ false, %land.end.3 ], [ %38, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.4 to i8*), i1 %39)
  %40 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %41 = call i1 @nish.Effect.dispose(%struct.Effect* %40)
  ret void
}

define internal void @ownWrites(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %batched.addr = alloca %struct.Cx*, align 8
  %own.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %3, align 8, !tbaa !19
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 9)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 9
  %8 = load i32, i32* %7, align 4, !tbaa !22
  %9 = icmp eq i32 %8, 1
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 10
  %12 = load i32, i32* %11, align 4, !tbaa !23
  %13 = icmp eq i32 %12, 2
  br label %land.end

land.end:
  %14 = phi i1 [ false, %entry ], [ %13, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [66 x i8] }* @.str.5 to i8*), i1 %14)
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 2
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !28
  %18 = call i1 @next(%struct.Signal$i32* %17)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 9
  %21 = load i32, i32* %20, align 4, !tbaa !22
  %22 = icmp eq i32 %21, 2
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.6 to i8*), i1 %22)
  %23 = call i8* @nish_alloc_struct(i64 88)
  %24 = bitcast i8* %23 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %24, %struct.Rt* %rt)
  store %struct.Cx* %24, %struct.Cx** %batched.addr, align 8
  %25 = load %struct.Cx*, %struct.Cx** %batched.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %26, align 8, !tbaa !19
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %27 = load %struct.Cx*, %struct.Cx** %batched.addr, align 8
  %28 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %27, i32 9)
  call void @nish.Rt.end(%struct.Rt* %rt)
  %29 = load %struct.Cx*, %struct.Cx** %batched.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 9
  %31 = load i32, i32* %30, align 4, !tbaa !22
  %32 = icmp eq i32 %31, 1
  br i1 %32, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %33 = load %struct.Cx*, %struct.Cx** %batched.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 10
  %35 = load i32, i32* %34, align 4, !tbaa !23
  %36 = icmp eq i32 %35, 2
  br label %land.end.1

land.end.1:
  %37 = phi i1 [ false, %land.end ], [ %36, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*), i1 %37)
  %38 = call i8* @nish_alloc_struct(i64 88)
  %39 = bitcast i8* %38 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %39, %struct.Rt* %rt)
  store %struct.Cx* %39, %struct.Cx** %own.addr, align 8
  %40 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %41 = getelementptr inbounds %struct.Cx, %struct.Cx* %40, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %41, align 8, !tbaa !19
  %42 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %43 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %42, i32 10)
  %44 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %45 = getelementptr inbounds %struct.Cx, %struct.Cx* %44, i32 0, i32 2
  %46 = load %struct.Signal$i32*, %struct.Signal$i32** %45, align 8, !tbaa !28
  %47 = call i1 @next(%struct.Signal$i32* %46)
  %48 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %49 = getelementptr inbounds %struct.Cx, %struct.Cx* %48, i32 0, i32 9
  %50 = load i32, i32* %49, align 4, !tbaa !22
  %51 = icmp eq i32 %50, 1
  br i1 %51, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %52 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %53 = getelementptr inbounds %struct.Cx, %struct.Cx* %52, i32 0, i32 11
  %54 = load i32, i32* %53, align 4, !tbaa !24
  %55 = icmp eq i32 %54, 11
  br label %land.end.2

land.end.2:
  %56 = phi i1 [ false, %land.end.1 ], [ %55, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [58 x i8] }* @.str.8 to i8*), i1 %56)
  %57 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %58 = getelementptr inbounds %struct.Cx, %struct.Cx* %57, i32 0, i32 1
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %58, align 8, !tbaa !27
  %60 = call i1 @next(%struct.Signal$i32* %59)
  %61 = load %struct.Cx*, %struct.Cx** %own.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 9
  %63 = load i32, i32* %62, align 4, !tbaa !22
  %64 = icmp eq i32 %63, 2
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.9 to i8*), i1 %64)
  ret void
}

define internal void @writtenBelow(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %sides.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 88)
  %3 = bitcast i8* %2 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %3, %struct.Rt* %rt)
  store %struct.Cx* %3, %struct.Cx** %sides.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %sides.addr, align 8
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %5, i32 2)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 4
  store %struct.Ref$i32* %6, %struct.Ref$i32** %7, align 8, !tbaa !17
  %8 = load %struct.Cx*, %struct.Cx** %sides.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %9, i32 2)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 5
  store %struct.Ref$i32* %10, %struct.Ref$i32** %11, align 8, !tbaa !18
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = load %struct.Cx*, %struct.Cx** %sides.addr, align 8
  %14 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %13, i32 1)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 4
  store %struct.Ref$i32* %14, %struct.Ref$i32** %15, align 8, !tbaa !17
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %16, i32 11)
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %18, i32 0, i32 9
  %20 = load i32, i32* %19, align 4, !tbaa !22
  %21 = icmp eq i32 %20, 1
  br i1 %21, label %land.rhs, label %land.end

land.rhs:
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 11
  %24 = load i32, i32* %23, align 4, !tbaa !24
  %25 = icmp eq i32 %24, 2
  br label %land.end

land.end:
  %26 = phi i1 [ false, %entry ], [ %25, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [52 x i8] }* @.str.10 to i8*), i1 %26)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 1
  %29 = load %struct.Signal$i32*, %struct.Signal$i32** %28, align 8, !tbaa !27
  %30 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %29, i32 5)
  %31 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %32 = getelementptr inbounds %struct.Cx, %struct.Cx* %31, i32 0, i32 9
  %33 = load i32, i32* %32, align 4, !tbaa !22
  %34 = icmp eq i32 %33, 2
  br i1 %34, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 11
  %37 = load i32, i32* %36, align 4, !tbaa !24
  %38 = icmp eq i32 %37, 10
  br label %land.end.1

land.end.1:
  %39 = phi i1 [ false, %land.end ], [ %38, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.11 to i8*), i1 %39)
  ret void
}

define internal void @endedInside(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s, i8* noundef nonnull noalias readonly align 8 nocapture %how, i1 noundef zeroext %nested) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %around.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %made.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %3, align 8, !tbaa !19
  br i1 %nested, label %if.then, label %if.else

if.then:
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 2
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !28
  %7 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %6, i32 20)
  br label %if.end

if.else:
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %8, i32 4)
  br label %if.end

if.end:
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %around.addr, align 8
  %10 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %11 = call i1 @nish.Scope.enter(%struct.Scope* %10)
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  br i1 %nested, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i32 [ 5, %cond.true ], [ 6, %cond.false ]
  %15 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %13, i32 %14)
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 7
  store %struct.Effect* %15, %struct.Effect** %16, align 8, !tbaa !20
  %17 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %18 = call i1 @nish.Scope.leave(%struct.Scope* %17)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 1
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %20, align 8, !tbaa !27
  %22 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %21, i32 2)
  %23 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %24 = getelementptr inbounds %struct.Cx, %struct.Cx* %23, i32 0, i32 8
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %24, align 8, !tbaa !21
  store %struct.Signal$i32* %25, %struct.Signal$i32** %made.addr, align 8
  %26 = call i8* @nish_str_concat(i8* %how, i8* bitcast ({ i64, [35 x i8] }* @.str.12 to i8*))
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 12
  %29 = load i1, i1* %28, align 1, !tbaa !25
  br i1 %29, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %30 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %31 = icmp ne %struct.Signal$i32* %30, null
  br label %land.end.1

land.end.1:
  %32 = phi i1 [ false, %cond.end ], [ %31, %land.rhs.1 ]
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %34 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %33, i32 0, i32 0
  %35 = load %struct.Ref$i32*, %struct.Ref$i32** %34, align 8, !tbaa !31
  %36 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %35)
  br label %land.end

land.end:
  %37 = phi i1 [ false, %land.end.1 ], [ %36, %land.rhs ]
  call void @expect(i8* %26, i1 %37)
  %38 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %39 = call i1 @nish.Scope.dispose(%struct.Scope* %38)
  br i1 %39, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %40 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %41 = icmp ne %struct.Signal$i32* %40, null
  br label %land.end.3

land.end.3:
  %42 = phi i1 [ false, %land.end ], [ %41, %land.rhs.3 ]
  br i1 %42, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %43 = load %struct.Signal$i32*, %struct.Signal$i32** %made.addr, align 8
  %44 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %43, i32 0, i32 0
  %45 = load %struct.Ref$i32*, %struct.Ref$i32** %44, align 8, !tbaa !31
  %46 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %45)
  %47 = xor i1 %46, true
  br label %land.end.2

land.end.2:
  %48 = phi i1 [ false, %land.end.3 ], [ %47, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.13 to i8*), i1 %48)
  ret void
}

define hidden void @endsItsLast(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %m.addr = alloca %struct.Signal$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load i32, i32* %0, align 4, !tbaa !22
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i32 %2, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !21
  store %struct.Signal$i32* %5, %struct.Signal$i32** %m.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %7 = load i1, i1* %6, align 1, !tbaa !25
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %m.addr, align 8
  %9 = icmp ne %struct.Signal$i32* %8, null
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %m.addr, align 8
  %12 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %11)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %14 = load %struct.Signal$i32*, %struct.Signal$i32** %13, align 8, !tbaa !27
  %15 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %14)
  ret void

if.end:
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i1 true, i1* %16, align 1, !tbaa !25
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %17, align 8, !tbaa !27
  %19 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %18)
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %20, align 8, !tbaa !28
  %22 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %21)
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %m.addr, align 8
  %24 = icmp ne %struct.Signal$i32* %23, null
  br i1 %24, label %if.then.1, label %if.end.1

if.then.1:
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %m.addr, align 8
  %26 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %25)
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @endedDependency(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 3)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 8
  store %struct.Signal$i32* %3, %struct.Signal$i32** %4, align 8, !tbaa !21
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %5, i32 12)
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !27
  %10 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %9, i32 2)
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 9
  %13 = load i32, i32* %12, align 4, !tbaa !22
  %14 = icmp eq i32 %13, 2
  call void @expect(i8* bitcast ({ i64, [46 x i8] }* @.str.14 to i8*), i1 %14)
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 2
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !28
  %18 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %17, i32 20)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 9
  %21 = load i32, i32* %20, align 4, !tbaa !22
  %22 = icmp eq i32 %21, 2
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.15 to i8*), i1 %22)
  %23 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %24 = getelementptr inbounds %struct.Cx, %struct.Cx* %23, i32 0, i32 1
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %24, align 8, !tbaa !27
  %26 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %25, i32 3)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 9
  %29 = load i32, i32* %28, align 4, !tbaa !22
  %30 = icmp eq i32 %29, 3
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.16 to i8*), i1 %30)
  ret void
}

define hidden noundef i32 @flat(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !28
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp slt i32 %2, 0
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  ret i32 %4
}

define hidden void @flatThenA(%struct.Cx* noundef nonnull align 8 dereferenceable(88) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %1 = load i32, i32* %0, align 4, !tbaa !22
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i32 %2, i32* %3, align 4, !tbaa !22
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !17
  %6 = call i32 @refOf(%struct.Ref$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %6, i32* %7, align 4, !tbaa !24
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !27
  %10 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %9)
  ret void
}

define internal void @settledSignal(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 88)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %3, i32 3)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 4
  store %struct.Ref$i32* %4, %struct.Ref$i32** %5, align 8, !tbaa !17
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 13)
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 1
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !27
  %11 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %10, i32 5)
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 9
  %14 = load i32, i32* %13, align 4, !tbaa !22
  %15 = icmp eq i32 %14, 2
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.17 to i8*), i1 %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 2
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %17, align 8, !tbaa !28
  %19 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %18, i32 20)
  %20 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 9
  %22 = load i32, i32* %21, align 4, !tbaa !22
  %23 = icmp eq i32 %22, 2
  call void @expect(i8* bitcast ({ i64, [66 x i8] }* @.str.18 to i8*), i1 %23)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [16 x i8] }* @.str.19 to i8*))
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
  call void @nested(%struct.Rt* %19, %struct.Store$$Cx* %20)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @writtenWhileRunning(%struct.Rt* %21, %struct.Store$$Cx* %22)
  %23 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @ownWrites(%struct.Rt* %23, %struct.Store$$Cx* %24)
  %25 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %26 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @writtenBelow(%struct.Rt* %25, %struct.Store$$Cx* %26)
  %27 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %28 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @endedInside(%struct.Rt* %27, %struct.Store$$Cx* %28, i8* bitcast ({ i64, [16 x i8] }* @.str.20 to i8*), i1 true)
  %29 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %30 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @endedInside(%struct.Rt* %29, %struct.Store$$Cx* %30, i8* bitcast ({ i64, [25 x i8] }* @.str.21 to i8*), i1 false)
  %31 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %32 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @endedDependency(%struct.Rt* %31, %struct.Store$$Cx* %32)
  %33 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %34 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @settledSignal(%struct.Rt* %33, %struct.Store$$Cx* %34)
  %35 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %36 = call i32 @nish.Suite.done(%struct.Suite* %35)
  ret i32 %36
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

!llvm.module.flags = !{!32, !33, !34, !35, !36}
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
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !14, i64 72, !14, i64 76, !14, i64 80, !15, i64 84}
!17 = !{!16, !13, i64 32}
!18 = !{!16, !13, i64 40}
!19 = !{!16, !13, i64 48}
!20 = !{!16, !13, i64 56}
!21 = !{!16, !13, i64 64}
!22 = !{!16, !14, i64 72}
!23 = !{!16, !14, i64 76}
!24 = !{!16, !14, i64 80}
!25 = !{!16, !15, i64 84}
!26 = !{!16, !13, i64 0}
!27 = !{!16, !13, i64 8}
!28 = !{!16, !13, i64 16}
!29 = !{!16, !13, i64 24}
!30 = !{!"Signal$i32", !13, i64 0}
!31 = !{!30, !13, i64 0}
!32 = !{i32 8, !"cf-protection-branch", i32 1}
!33 = !{i32 8, !"cf-protection-return", i32 1}
!34 = !{i32 8, !"branch-target-enforcement", i32 1}
!35 = !{i32 8, !"sign-return-address", i32 1}
!36 = !{i32 4, !"probe-stack", !"inline-asm"}
