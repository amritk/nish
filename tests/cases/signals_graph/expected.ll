%struct.Cx = type { %struct.Rt*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$bool*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Handler*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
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
%struct.Effect = type { %struct.Rt*, i32, i32 }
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
@.str.0 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"an effect runs when it is made\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"an unchanged write runs nothing\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a computed whose value did not change stops the wave\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a changed one runs the effect once\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an effect is disposed once\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and never runs again\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a run reads the other branch\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a dep the last run did not read is dropped\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"two chains of 6 add up\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and settle once after a write\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"an unchanged chain beside a changed one\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"does not hide the change\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a handler fires\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"and its two writes run the effect once\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a disposed handler answers false\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"an unchanged write runs no direct reader\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"one taken back inside a batch still does\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a handler fired by an effect adds no dep to it\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"signals_graph\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, i1 noundef zeroext) #1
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
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !16
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Ref$i32* null, %struct.Ref$i32** %1, align 8, !tbaa !17
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Handler* null, %struct.Handler** %2, align 8, !tbaa !18
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !19
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store i32 0, i32* %4, align 4, !tbaa !20
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %5, align 8, !tbaa !21
  %6 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %6, %struct.Signal$i32** %7, align 8, !tbaa !22
  %8 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 10)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %8, %struct.Signal$i32** %9, align 8, !tbaa !23
  %10 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 true)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$bool* %10, %struct.Signal$bool** %11, align 8, !tbaa !24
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

define hidden noundef i32 @parity(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = and i32 %2, 1
  ret i32 %3
}

define hidden noundef i32 @chained(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !16
  %2 = call i32 @refOf(%struct.Ref$i32* %1)
  %3 = tail call i32 @plus(i32 %2, i32 1)
  ret i32 %3
}

define hidden noundef i32 @both(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !16
  %2 = call i32 @refOf(%struct.Ref$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %3, align 8, !tbaa !17
  %5 = call i32 @refOf(%struct.Ref$i32* %4)
  %6 = tail call i32 @plus(i32 %2, i32 %5)
  ret i32 %6
}

define hidden noundef i32 @branch(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !24
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !22
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !23
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ %5, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

define hidden noundef i32 @readsButAnswersZero(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %3, align 8, !tbaa !16
  %5 = call i32 @refOf(%struct.Ref$i32* %4)
  ret i32 0
}

define hidden void @see(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !19
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !19
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !16
  %6 = call i32 @refOf(%struct.Ref$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i32 %6, i32* %7, align 4, !tbaa !20
  ret void
}

define hidden void @readB(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !23
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i32 %2, i32* %3, align 4, !tbaa !20
  ret void
}

define hidden void @fires(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %h.addr = alloca %struct.Handler*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !19
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !19
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %5 = load %struct.Handler*, %struct.Handler** %4, align 8, !tbaa !18
  store %struct.Handler* %5, %struct.Handler** %h.addr, align 8
  %6 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %7 = icmp ne %struct.Handler* %6, null
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %9 = call i1 @nish.Handler.fire(%struct.Handler* %8)
  br label %if.end

if.end:
  ret void
}

define hidden void @twoWrites(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !22
  %4 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %3)
  %5 = call i32 @plus(i32 %4, i32 1)
  %6 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !23
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !23
  %11 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %10)
  %12 = call i32 @plus(i32 %11, i32 1)
  %13 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %8, i32 %12)
  ret void
}

define hidden void @sum(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !19
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !19
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !22
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !23
  %9 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %8)
  %10 = call i32 @plus(i32 %6, i32 %9)
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i32 %10, i32* %11, align 4, !tbaa !20
  ret void
}

define internal void @cutOff(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %3, i32 1)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 4
  store %struct.Ref$i32* %4, %struct.Ref$i32** %5, align 8, !tbaa !16
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 1)
  store %struct.Effect* %7, %struct.Effect** %e.addr, align 8
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 7
  %10 = load i32, i32* %9, align 4, !tbaa !19
  %11 = icmp eq i32 %10, 1
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 8
  %14 = load i32, i32* %13, align 4, !tbaa !20
  %15 = icmp eq i32 %14, 1
  br label %land.end

land.end:
  %16 = phi i1 [ false, %entry ], [ %15, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.0 to i8*), i1 %16)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 1
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %18, align 8, !tbaa !22
  %20 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 1)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !19
  %24 = icmp eq i32 %23, 1
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.1 to i8*), i1 %24)
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 1
  %27 = load %struct.Signal$i32*, %struct.Signal$i32** %26, align 8, !tbaa !22
  %28 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %27, i32 3)
  %29 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 7
  %31 = load i32, i32* %30, align 4, !tbaa !19
  %32 = icmp eq i32 %31, 1
  call void @expect(i8* bitcast ({ i64, [53 x i8] }* @.str.2 to i8*), i1 %32)
  %33 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 1
  %35 = load %struct.Signal$i32*, %struct.Signal$i32** %34, align 8, !tbaa !22
  %36 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %35, i32 4)
  %37 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %38 = getelementptr inbounds %struct.Cx, %struct.Cx* %37, i32 0, i32 7
  %39 = load i32, i32* %38, align 4, !tbaa !19
  %40 = icmp eq i32 %39, 2
  br i1 %40, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %41 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %42 = getelementptr inbounds %struct.Cx, %struct.Cx* %41, i32 0, i32 8
  %43 = load i32, i32* %42, align 4, !tbaa !20
  %44 = icmp eq i32 %43, 0
  br label %land.end.1

land.end.1:
  %45 = phi i1 [ false, %land.end ], [ %44, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.3 to i8*), i1 %45)
  %46 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %47 = call i1 @nish.Effect.dispose(%struct.Effect* %46)
  br i1 %47, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %48 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %49 = call i1 @nish.Effect.dispose(%struct.Effect* %48)
  %50 = xor i1 %49, true
  br label %land.end.2

land.end.2:
  %51 = phi i1 [ false, %land.end.1 ], [ %50, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.4 to i8*), i1 %51)
  %52 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %53 = getelementptr inbounds %struct.Cx, %struct.Cx* %52, i32 0, i32 1
  %54 = load %struct.Signal$i32*, %struct.Signal$i32** %53, align 8, !tbaa !22
  %55 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %54, i32 5)
  %56 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %57 = getelementptr inbounds %struct.Cx, %struct.Cx* %56, i32 0, i32 7
  %58 = load i32, i32* %57, align 4, !tbaa !19
  %59 = icmp eq i32 %58, 2
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.5 to i8*), i1 %59)
  ret void
}

define internal void @dynamicDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %3, i32 4)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 4
  store %struct.Ref$i32* %4, %struct.Ref$i32** %5, align 8, !tbaa !16
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 1)
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 3
  %10 = load %struct.Signal$bool*, %struct.Signal$bool** %9, align 8, !tbaa !24
  %11 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %10, i1 false)
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 8
  %14 = load i32, i32* %13, align 4, !tbaa !20
  %15 = icmp eq i32 %14, 10
  br i1 %15, label %land.rhs, label %land.end

land.rhs:
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 7
  %18 = load i32, i32* %17, align 4, !tbaa !19
  %19 = icmp eq i32 %18, 2
  br label %land.end

land.end:
  %20 = phi i1 [ false, %entry ], [ %19, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.6 to i8*), i1 %20)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 1
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !22
  %24 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %23, i32 2)
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 7
  %27 = load i32, i32* %26, align 4, !tbaa !19
  %28 = icmp eq i32 %27, 2
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.7 to i8*), i1 %28)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @chainOf(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %from, i32 noundef %n) #0 {
entry:
  %r.addr = alloca %struct.Ref$i32*, align 8
  %i.addr = alloca i32, align 4
  %next.addr = alloca %struct.Cx*, align 8
  store %struct.Ref$i32* %from, %struct.Ref$i32** %r.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = call i8* @nish_alloc_struct(i64 64)
  %3 = bitcast i8* %2 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %3, %struct.Rt* %rt)
  store %struct.Cx* %3, %struct.Cx** %next.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %next.addr, align 8
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 4
  store %struct.Ref$i32* %5, %struct.Ref$i32** %6, align 8, !tbaa !16
  %7 = load %struct.Cx*, %struct.Cx** %next.addr, align 8
  %8 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %7, i32 2)
  store %struct.Ref$i32* %8, %struct.Ref$i32** %r.addr, align 8
  br label %for.inc

for.inc:
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %11 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  ret %struct.Ref$i32* %11
}

define internal void @nestedWalk(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %top.addr = alloca %struct.Cx*, align 8
  %last.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 64)
  %3 = bitcast i8* %2 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %3, %struct.Rt* %rt)
  store %struct.Cx* %3, %struct.Cx** %top.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %5, i32 4)
  %7 = call %struct.Ref$i32* @chainOf(%struct.Rt* %rt, %struct.Store$$Cx* %s, %struct.Ref$i32* %6, i32 6)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 4
  store %struct.Ref$i32* %7, %struct.Ref$i32** %8, align 8, !tbaa !16
  %9 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %10, i32 4)
  %12 = call %struct.Ref$i32* @chainOf(%struct.Rt* %rt, %struct.Store$$Cx* %s, %struct.Ref$i32* %11, i32 6)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 5
  store %struct.Ref$i32* %12, %struct.Ref$i32** %13, align 8, !tbaa !17
  %14 = call i8* @nish_alloc_struct(i64 64)
  %15 = bitcast i8* %14 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %15, %struct.Rt* %rt)
  store %struct.Cx* %15, %struct.Cx** %last.addr, align 8
  %16 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %17 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %18 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %17, i32 3)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 4
  store %struct.Ref$i32* %18, %struct.Ref$i32** %19, align 8, !tbaa !16
  %20 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %21 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %20, i32 1)
  %22 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 8
  %24 = load i32, i32* %23, align 4, !tbaa !20
  %25 = icmp eq i32 %24, 14
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.8 to i8*), i1 %25)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 1
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %27, align 8, !tbaa !22
  %29 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %28, i32 5)
  %30 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 8
  %32 = load i32, i32* %31, align 4, !tbaa !20
  %33 = icmp eq i32 %32, 22
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 7
  %36 = load i32, i32* %35, align 4, !tbaa !19
  %37 = icmp eq i32 %36, 2
  br label %land.end

land.end:
  %38 = phi i1 [ false, %entry ], [ %37, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.9 to i8*), i1 %38)
  ret void
}

define internal void @walkInWalk(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %source.addr = alloca %struct.Ref$i32*, align 8
  %mid.addr = alloca %struct.Ref$i32*, align 8
  %top.addr = alloca %struct.Cx*, align 8
  %last.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 4)
  store %struct.Ref$i32* %3, %struct.Ref$i32** %source.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %source.addr, align 8
  %6 = call %struct.Ref$i32* @chainOf(%struct.Rt* %rt, %struct.Store$$Cx* %s, %struct.Ref$i32* %5, i32 6)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 4
  store %struct.Ref$i32* %6, %struct.Ref$i32** %7, align 8, !tbaa !16
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %8, i32 5)
  store %struct.Ref$i32* %9, %struct.Ref$i32** %mid.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 64)
  %11 = bitcast i8* %10 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %11, %struct.Rt* %rt)
  store %struct.Cx* %11, %struct.Cx** %top.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %mid.addr, align 8
  %14 = call %struct.Ref$i32* @chainOf(%struct.Rt* %rt, %struct.Store$$Cx* %s, %struct.Ref$i32* %13, i32 3)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 4
  store %struct.Ref$i32* %14, %struct.Ref$i32** %15, align 8, !tbaa !16
  %16 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %source.addr, align 8
  %18 = call %struct.Ref$i32* @chainOf(%struct.Rt* %rt, %struct.Store$$Cx* %s, %struct.Ref$i32* %17, i32 2)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 5
  store %struct.Ref$i32* %18, %struct.Ref$i32** %19, align 8, !tbaa !17
  %20 = call i8* @nish_alloc_struct(i64 64)
  %21 = bitcast i8* %20 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %21, %struct.Rt* %rt)
  store %struct.Cx* %21, %struct.Cx** %last.addr, align 8
  %22 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %23 = load %struct.Cx*, %struct.Cx** %top.addr, align 8
  %24 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %23, i32 3)
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 4
  store %struct.Ref$i32* %24, %struct.Ref$i32** %25, align 8, !tbaa !16
  %26 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %27 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %26, i32 1)
  %28 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %29 = getelementptr inbounds %struct.Cx, %struct.Cx* %28, i32 0, i32 8
  %30 = load i32, i32* %29, align 4, !tbaa !20
  %31 = icmp eq i32 %30, 6
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.10 to i8*), i1 %31)
  %32 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %32, i32 0, i32 1
  %34 = load %struct.Signal$i32*, %struct.Signal$i32** %33, align 8, !tbaa !22
  %35 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %34, i32 5)
  %36 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %37 = getelementptr inbounds %struct.Cx, %struct.Cx* %36, i32 0, i32 8
  %38 = load i32, i32* %37, align 4, !tbaa !20
  %39 = icmp eq i32 %38, 10
  br i1 %39, label %land.rhs, label %land.end

land.rhs:
  %40 = load %struct.Cx*, %struct.Cx** %last.addr, align 8
  %41 = getelementptr inbounds %struct.Cx, %struct.Cx* %40, i32 0, i32 7
  %42 = load i32, i32* %41, align 4, !tbaa !19
  %43 = icmp eq i32 %42, 2
  br label %land.end

land.end:
  %44 = phi i1 [ false, %entry ], [ %43, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.11 to i8*), i1 %44)
  ret void
}

define internal void @batches(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 5)
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 4)
  store %struct.Handler* %5, %struct.Handler** %h.addr, align 8
  %6 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %7 = call i1 @nish.Handler.fire(%struct.Handler* %6)
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*), i1 %7)
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 7
  %10 = load i32, i32* %9, align 4, !tbaa !19
  %11 = icmp eq i32 %10, 2
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 8
  %14 = load i32, i32* %13, align 4, !tbaa !20
  %15 = icmp eq i32 %14, 13
  br label %land.end

land.end:
  %16 = phi i1 [ false, %entry ], [ %15, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.13 to i8*), i1 %16)
  %17 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %18 = call i1 @nish.Handler.dispose(%struct.Handler* %17)
  %19 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %20 = call i1 @nish.Handler.fire(%struct.Handler* %19)
  %21 = xor i1 %20, true
  br i1 %21, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 7
  %24 = load i32, i32* %23, align 4, !tbaa !19
  %25 = icmp eq i32 %24, 2
  br label %land.end.1

land.end.1:
  %26 = phi i1 [ false, %land.end ], [ %25, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.14 to i8*), i1 %26)
  ret void
}

define internal void @directReads(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 5)
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !22
  %7 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %6, i32 1)
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 7
  %10 = load i32, i32* %9, align 4, !tbaa !19
  %11 = icmp eq i32 %10, 1
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.15 to i8*), i1 %12)
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 1
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !22
  %16 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %15, i32 2)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 1
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %18, align 8, !tbaa !22
  %20 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 1)
  call void @nish.Rt.end(%struct.Rt* %rt)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !19
  %24 = icmp eq i32 %23, 2
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %25, i32 0, i32 8
  %27 = load i32, i32* %26, align 4, !tbaa !20
  %28 = icmp eq i32 %27, 11
  br label %land.end.1

land.end.1:
  %29 = phi i1 [ false, %land.end ], [ %28, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.16 to i8*), i1 %29)
  ret void
}

define internal void @handlerReads(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %s, %struct.Cx* %3, i32 2)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Handler* %4, %struct.Handler** %5, align 8, !tbaa !18
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 3)
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %8, i32 0, i32 2
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !23
  %11 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %10, i32 11)
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 7
  %14 = load i32, i32* %13, align 4, !tbaa !19
  %15 = icmp eq i32 %14, 1
  call void @expect(i8* bitcast ({ i64, [47 x i8] }* @.str.17 to i8*), i1 %15)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*))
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
  call void @cutOff(%struct.Rt* %19, %struct.Store$$Cx* %20)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @dynamicDeps(%struct.Rt* %21, %struct.Store$$Cx* %22)
  %23 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @nestedWalk(%struct.Rt* %23, %struct.Store$$Cx* %24)
  %25 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %26 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @walkInWalk(%struct.Rt* %25, %struct.Store$$Cx* %26)
  %27 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %28 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @batches(%struct.Rt* %27, %struct.Store$$Cx* %28)
  %29 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %30 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @directReads(%struct.Rt* %29, %struct.Store$$Cx* %30)
  %31 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %32 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @handlerReads(%struct.Rt* %31, %struct.Store$$Cx* %32)
  %33 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %34 = call i32 @nish.Suite.done(%struct.Suite* %33)
  ret i32 %34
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

!llvm.module.flags = !{!25, !26, !27, !28, !29}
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
!15 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !14, i64 56, !14, i64 60}
!16 = !{!15, !13, i64 32}
!17 = !{!15, !13, i64 40}
!18 = !{!15, !13, i64 48}
!19 = !{!15, !14, i64 56}
!20 = !{!15, !14, i64 60}
!21 = !{!15, !13, i64 0}
!22 = !{!15, !13, i64 8}
!23 = !{!15, !13, i64 16}
!24 = !{!15, !13, i64 24}
!25 = !{i32 8, !"cf-protection-branch", i32 1}
!26 = !{i32 8, !"cf-protection-return", i32 1}
!27 = !{i32 8, !"branch-target-enforcement", i32 1}
!28 = !{i32 8, !"sign-return-address", i32 1}
!29 = !{i32 4, !"probe-stack", !"inline-asm"}
