%struct.Cx = type { %struct.Rt*, %struct.Store$$Cx*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Text*, %struct.Text*, %struct.nish_array*, %struct.nish_array* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_STORE.data = global [1 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Cx*]* @nish_storage_0_STORE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"inner:run\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"inner:kept\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"inner:gone\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"outer:run\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"cleanup order on outer re-run: the first run\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"outer:run inner:run\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"cleanup order on outer re-run: inner before outer, before new run\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"inner:gone outer:run inner:run\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"an inner-only re-run\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"cleanup order is correct on outer re-run after a prior inner-only re-run\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"cleanup order on dispose: inner before outer\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"sibling cleanup order on outer re-run: reverse creation (LIFO)\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and the old three are gone\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"sibling cleanup order on dispose: reverse creation (LIFO)\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"three-level nested cleanup on dispose: deepest first (depth-first reverse)\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"outer effect keeps responding to its own dep: an inner re-run leaves the outer\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"outer effect keeps responding to its own dep after inner re-runs\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"scope dispose runs child effect cleanup\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and the child never runs again\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"scope dispose: sibling effects clean up in reverse creation (LIFO)\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"scope dispose: nested effect cleanup runs depth-first reverse\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"scope as intermediate parent: the first run\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"scope as intermediate parent: cleanup order respects nesting\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"run\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"should trigger updates for dependent computed signals: before\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"should trigger updates for dependent computed signals\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"should trigger updates for the second source signal: before\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"should trigger updates for the second source signal\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"should trigger effect once: the first run\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"should trigger effect once\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"signals_upstream\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.spliceBytes(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Text.wrote(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #6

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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %store) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.nish_array* %1, %struct.nish_array** %5, align 8, !tbaa !15
  %6 = call i8* @nish_alloc_struct(i64 24)
  %7 = bitcast i8* %6 to %struct.nish_array*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  store i64 0, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  store i8* null, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store %struct.nish_array* %7, %struct.nish_array** %11, align 8, !tbaa !16
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %12, align 8, !tbaa !17
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Store$$Cx* %store, %struct.Store$$Cx** %13, align 8, !tbaa !18
  %14 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %14, %struct.Signal$i32** %15, align 8, !tbaa !19
  %16 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$i32* %16, %struct.Signal$i32** %17, align 8, !tbaa !20
  %18 = call i8* @nish_alloc_struct(i64 16)
  %19 = bitcast i8* %18 to %struct.Text*
  call void @nish.Text.constructor(%struct.Text* %19, %struct.Rt* %rt, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Text* %19, %struct.Text** %20, align 8, !tbaa !21
  %21 = call i8* @nish_alloc_struct(i64 16)
  %22 = bitcast i8* %21 to %struct.Text*
  call void @nish.Text.constructor(%struct.Text* %22, %struct.Rt* %rt, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Text* %22, %struct.Text** %23, align 8, !tbaa !22
  ret void
}

define internal noundef nonnull align 8 i8* @Cx.took(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %this) #1 {
entry:
  %s.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %5 = load i64, i64* %4, align 8
  %6 = sub i64 %3, 1
  %7 = mul i64 %5, %6
  %8 = icmp eq i64 %3, 0
  %9 = select i1 %8, i64 0, i64 %7
  store i64 %9, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %10 = load i64, i64* %join.at, align 8
  %11 = icmp ult i64 %10, %3
  br i1 %11, label %join.sum.body, label %join.copy

join.sum.body:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 %10
  %16 = load i8*, i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %17 = load i64, i64* %join.total, align 8
  %18 = bitcast i8* %16 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = add i64 %17, %19
  store i64 %20, i64* %join.total, align 8
  %21 = add i64 %10, 1
  store i64 %21, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %22 = load i64, i64* %join.total, align 8
  %23 = icmp ugt i64 %22, 2147483647
  %24 = add i64 %22, 9
  %25 = select i1 %23, i64 4611686018427387904, i64 %24
  %26 = call i8* @nish_alloc_struct(i64 %25)
  %27 = bitcast i8* %26 to i64*
  store i64 %22, i64* %27, align 8
  %28 = getelementptr inbounds i8, i8* %26, i64 8
  store i8* %28, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %29 = load i64, i64* %join.at, align 8
  %30 = icmp ult i64 %29, %3
  br i1 %30, label %join.part, label %join.end

join.part:
  %31 = load i8*, i8** %join.p, align 8
  %32 = icmp eq i64 %29, 0
  %33 = select i1 %32, i64 0, i64 %5
  %34 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %31, i8* %34, i64 %33, i1 false)
  %35 = getelementptr inbounds i8, i8* %31, i64 %33
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %29
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %41 = bitcast i8* %40 to i64*
  %42 = load i64, i64* %41, align 8
  %43 = getelementptr inbounds i8, i8* %40, i64 8
  %44 = icmp eq i64 %42, 1
  br i1 %44, label %join.byte, label %join.bulk

join.byte:
  %45 = load i8, i8* %43, align 1
  store i8 %45, i8* %35, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %35, i8* %43, i64 %42, i1 false)
  br label %join.next

join.next:
  %46 = getelementptr inbounds i8, i8* %35, i64 %42
  store i8* %46, i8** %join.p, align 8
  %47 = add i64 %29, 1
  store i64 %47, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %48 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %48, align 1
  store i8* %26, i8** %s.addr, align 8
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_array*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  store i64 0, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  store i64 0, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  store i8* null, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.nish_array* %50, %struct.nish_array** %54, align 8, !tbaa !15
  %55 = load i8*, i8** %s.addr, align 8
  ret i8* %55
}

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %2 = bitcast i8* %1 to %struct.Store$$Cx**
  %3 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %2, i64 0
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !24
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

define hidden void @nothing(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %_c) #2 {
entry:
  ret void
}

define hidden void @inner(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !20
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !15
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %4, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %6
  store i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %14 = add i64 %6, 1
  store i64 %14, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  ret void
}

define internal void @again(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !15
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !16
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to %struct.Effect**
  %13 = getelementptr inbounds %struct.Effect*, %struct.Effect** %12, i64 0
  %14 = load %struct.Effect*, %struct.Effect** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %15 = call i1 @nish.Effect.dispose(%struct.Effect* %14)
  br i1 %15, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi i8* [ bitcast ({ i64, [11 x i8] }* @.str.3 to i8*), %cond.true ], [ bitcast ({ i64, [11 x i8] }* @.str.4 to i8*), %cond.false ]
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = trunc i64 %26 to i32
  br label %if.end

if.end:
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !15
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %29, i64 8)
  br label %push.store.1

push.store.1:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %31
  store i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = trunc i64 %39 to i32
  %41 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %42 = load %struct.Store$$Cx*, %struct.Store$$Cx** %41, align 8, !tbaa !18
  %43 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %42, %struct.Cx* %c, i32 2)
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 1, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 1, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = call i8* @nish_alloc_struct(i64 8)
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %48 to %struct.Effect**
  %51 = getelementptr inbounds %struct.Effect*, %struct.Effect** %50, i64 0
  store %struct.Effect* %43, %struct.Effect** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %52 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store %struct.nish_array* %45, %struct.nish_array** %52, align 8, !tbaa !16
  ret void
}

define hidden void @outer(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !19
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @again(%struct.Cx* %c)
  ret void
}

define hidden void @outerWithScope(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !19
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !17
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %4)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %5 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %6 = call i1 @nish.Scope.enter(%struct.Scope* %5)
  call void @again(%struct.Cx* %c)
  %7 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %8 = call i1 @nish.Scope.leave(%struct.Scope* %7)
  ret void
}

define hidden void @siblings(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !19
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !18
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %4, %struct.Cx* %c, i32 1)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %6, align 8, !tbaa !18
  %8 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %7, %struct.Cx* %c, i32 1)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %10 = load %struct.Store$$Cx*, %struct.Store$$Cx** %9, align 8, !tbaa !18
  %11 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %10, %struct.Cx* %c, i32 1)
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 3, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 3, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to %struct.Effect**
  %19 = getelementptr inbounds %struct.Effect*, %struct.Effect** %18, i64 0
  store %struct.Effect* %5, %struct.Effect** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %20 = getelementptr inbounds %struct.Effect*, %struct.Effect** %18, i64 1
  store %struct.Effect* %8, %struct.Effect** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %21 = getelementptr inbounds %struct.Effect*, %struct.Effect** %18, i64 2
  store %struct.Effect* %11, %struct.Effect** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store %struct.nish_array* %13, %struct.nish_array** %22, align 8, !tbaa !16
  ret void
}

define hidden void @child(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !18
  %4 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %3, %struct.Cx* %c, i32 1)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to %struct.Effect**
  %13 = getelementptr inbounds %struct.Effect*, %struct.Effect** %12, i64 %6
  store %struct.Effect* %4, %struct.Effect** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %14 = add i64 %6, 1
  store i64 %14, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  ret void
}

define hidden void @threeLevels(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %3 = load %struct.Store$$Cx*, %struct.Store$$Cx** %2, align 8, !tbaa !18
  %4 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %3, %struct.Cx* %c, i32 6)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to %struct.Effect**
  %13 = getelementptr inbounds %struct.Effect*, %struct.Effect** %12, i64 %6
  store %struct.Effect* %4, %struct.Effect** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %14 = add i64 %6, 1
  store i64 %14, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  ret void
}

define internal noundef zeroext i1 @freedBackwards(%struct.Cx* noundef nonnull align 8 dereferenceable(64) %c, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %want) #0 {
entry:
  %ok.addr = alloca i1, align 1
  %next.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %w.addr = alloca %struct.Effect*, align 8
  %forof.idx = alloca i64, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %e.addr.1 = alloca %struct.Effect*, align 8
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  store i1 %3, i1* %ok.addr, align 1
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %next.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %7 = load i64, i64* %forof.idx, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = icmp ult i64 %7, %9
  br i1 %10, label %forof.body, label %forof.end

forof.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %want, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to %struct.Effect**
  %14 = getelementptr inbounds %struct.Effect*, %struct.Effect** %13, i64 %7
  %15 = load %struct.Effect*, %struct.Effect** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.Effect* %15, %struct.Effect** %w.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %17 = load %struct.Store$$Cx*, %struct.Store$$Cx** %16, align 8, !tbaa !18
  %18 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %17, %struct.Cx* %c, i32 1)
  store %struct.Effect* %18, %struct.Effect** %e.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %next.addr, align 8
  %20 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = icmp eq i64 %22, %24
  br i1 %25, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 8)
  br label %push.store

push.store:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %27 to %struct.Effect**
  %29 = getelementptr inbounds %struct.Effect*, %struct.Effect** %28, i64 %22
  store %struct.Effect* %20, %struct.Effect** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %30 = add i64 %22, 1
  store i64 %30, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = trunc i64 %30 to i32
  %32 = load i1, i1* %ok.addr, align 1
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %34 = getelementptr inbounds %struct.Effect, %struct.Effect* %33, i32 0, i32 1
  %35 = load i32, i32* %34, align 4, !tbaa !27
  %36 = load %struct.Effect*, %struct.Effect** %w.addr, align 8
  %37 = getelementptr inbounds %struct.Effect, %struct.Effect* %36, i32 0, i32 1
  %38 = load i32, i32* %37, align 4, !tbaa !27
  %39 = icmp eq i32 %35, %38
  br label %land.end

land.end:
  %40 = phi i1 [ false, %push.store ], [ %39, %land.rhs ]
  store i1 %40, i1* %ok.addr, align 1
  br label %forof.inc

forof.inc:
  %41 = load i64, i64* %forof.idx, align 8
  %42 = add i64 %41, 1
  store i64 %42, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %43 = load %struct.nish_array*, %struct.nish_array** %next.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %44 = load i64, i64* %forof.idx.1, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = icmp ult i64 %44, %46
  br i1 %47, label %forof.body.1, label %forof.end.1

forof.body.1:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %49 to %struct.Effect**
  %51 = getelementptr inbounds %struct.Effect*, %struct.Effect** %50, i64 %44
  %52 = load %struct.Effect*, %struct.Effect** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.Effect* %52, %struct.Effect** %e.addr.1, align 8
  %53 = load %struct.Effect*, %struct.Effect** %e.addr.1, align 8
  %54 = call i1 @nish.Effect.dispose(%struct.Effect* %53)
  br label %forof.inc.1

forof.inc.1:
  %55 = load i64, i64* %forof.idx.1, align 8
  %56 = add i64 %55, 1
  store i64 %56, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %57 = load i1, i1* %ok.addr, align 1
  ret i1 %57
}

define internal void @effects(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %last.addr = alloca %struct.Effect*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x %struct.Effect*], align 8
  %d.addr = alloca %struct.Cx*, align 8
  %f.addr = alloca %struct.Effect*, align 8
  %old.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x %struct.Effect*], align 8
  %g.addr = alloca %struct.Cx*, align 8
  %top.addr = alloca %struct.Effect*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x %struct.Effect*], align 8
  %h.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 3)
  store %struct.Effect* %3, %struct.Effect** %e.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call i8* @Cx.took(%struct.Cx* %4)
  %6 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.6 to i8*), i8* %5, i8* bitcast ({ i64, [20 x i8] }* @.str.7 to i8*))
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 2
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !19
  %10 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %9, i32 1)
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = call i8* @Cx.took(%struct.Cx* %11)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [66 x i8] }* @.str.8 to i8*), i8* %12, i8* bitcast ({ i64, [31 x i8] }* @.str.9 to i8*))
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 3
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %15, align 8, !tbaa !20
  %17 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %16, i32 1)
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = call i8* @Cx.took(%struct.Cx* %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.10 to i8*), i8* %19, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*))
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 2
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !19
  %24 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %23, i32 2)
  %25 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %26 = call i8* @Cx.took(%struct.Cx* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [73 x i8] }* @.str.11 to i8*), i8* %26, i8* bitcast ({ i64, [31 x i8] }* @.str.9 to i8*))
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = getelementptr inbounds %struct.Cx, %struct.Cx* %28, i32 0, i32 7
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 8, !tbaa !16
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to %struct.Effect**
  %37 = getelementptr inbounds %struct.Effect*, %struct.Effect** %36, i64 0
  %38 = load %struct.Effect*, %struct.Effect** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.Effect* %38, %struct.Effect** %last.addr, align 8
  %39 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %40 = call i1 @nish.Effect.dispose(%struct.Effect* %39)
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %42 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %43 = load %struct.Effect*, %struct.Effect** %last.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast [2 x %struct.Effect*]* %arr.data to i8*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %46 to %struct.Effect**
  %49 = getelementptr inbounds %struct.Effect*, %struct.Effect** %48, i64 0
  store %struct.Effect* %42, %struct.Effect** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %50 = getelementptr inbounds %struct.Effect*, %struct.Effect** %48, i64 1
  store %struct.Effect* %43, %struct.Effect** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %51 = call i1 @freedBackwards(%struct.Cx* %41, %struct.nish_array* %arr.hdr)
  br label %land.end

land.end:
  %52 = phi i1 [ false, %bounds.ok ], [ %51, %land.rhs ]
  %53 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*), i1 %52)
  %54 = call i8* @nish_alloc_struct(i64 64)
  %55 = bitcast i8* %54 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %55, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %55, %struct.Cx** %d.addr, align 8
  %56 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %57 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %56, i32 5)
  store %struct.Effect* %57, %struct.Effect** %f.addr, align 8
  %58 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %59 = getelementptr inbounds %struct.Cx, %struct.Cx* %58, i32 0, i32 7
  %60 = load %struct.nish_array*, %struct.nish_array** %59, align 8, !tbaa !16
  store %struct.nish_array* %60, %struct.nish_array** %old.addr, align 8
  %61 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 2
  %63 = load %struct.Signal$i32*, %struct.Signal$i32** %62, align 8, !tbaa !19
  %64 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %63, i32 1)
  %65 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %66 = getelementptr inbounds %struct.Cx, %struct.Cx* %65, i32 0, i32 7
  %67 = load %struct.nish_array*, %struct.nish_array** %66, align 8, !tbaa !16
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  %69 = load i64, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = icmp ult i64 0, %69
  br i1 %70, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %69)
  unreachable

bounds.ok.1:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = bitcast i8* %72 to %struct.Effect**
  %74 = getelementptr inbounds %struct.Effect*, %struct.Effect** %73, i64 0
  %75 = load %struct.Effect*, %struct.Effect** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %76 = getelementptr inbounds %struct.Effect, %struct.Effect* %75, i32 0, i32 1
  %77 = load i32, i32* %76, align 4, !tbaa !27
  %78 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = icmp ult i64 0, %80
  br i1 %81, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %80)
  unreachable

bounds.ok.2:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %84 = bitcast i8* %83 to %struct.Effect**
  %85 = getelementptr inbounds %struct.Effect*, %struct.Effect** %84, i64 0
  %86 = load %struct.Effect*, %struct.Effect** %85, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %87 = getelementptr inbounds %struct.Effect, %struct.Effect* %86, i32 0, i32 1
  %88 = load i32, i32* %87, align 4, !tbaa !27
  %89 = icmp eq i32 %77, %88
  br i1 %89, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %90 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %91 = getelementptr inbounds %struct.Cx, %struct.Cx* %90, i32 0, i32 7
  %92 = load %struct.nish_array*, %struct.nish_array** %91, align 8, !tbaa !16
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = icmp ult i64 1, %94
  br i1 %95, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 1, i64 %94)
  unreachable

bounds.ok.3:
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %98 = bitcast i8* %97 to %struct.Effect**
  %99 = getelementptr inbounds %struct.Effect*, %struct.Effect** %98, i64 1
  %100 = load %struct.Effect*, %struct.Effect** %99, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %101 = getelementptr inbounds %struct.Effect, %struct.Effect* %100, i32 0, i32 1
  %102 = load i32, i32* %101, align 4, !tbaa !27
  %103 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 0
  %105 = load i64, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = icmp ult i64 1, %105
  br i1 %106, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 1, i64 %105)
  unreachable

bounds.ok.4:
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %103, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %109 = bitcast i8* %108 to %struct.Effect**
  %110 = getelementptr inbounds %struct.Effect*, %struct.Effect** %109, i64 1
  %111 = load %struct.Effect*, %struct.Effect** %110, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %112 = getelementptr inbounds %struct.Effect, %struct.Effect* %111, i32 0, i32 1
  %113 = load i32, i32* %112, align 4, !tbaa !27
  %114 = icmp eq i32 %102, %113
  br label %land.end.2

land.end.2:
  %115 = phi i1 [ false, %bounds.ok.2 ], [ %114, %bounds.ok.4 ]
  br i1 %115, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %116 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %117 = getelementptr inbounds %struct.Cx, %struct.Cx* %116, i32 0, i32 7
  %118 = load %struct.nish_array*, %struct.nish_array** %117, align 8, !tbaa !16
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = icmp ult i64 2, %120
  br i1 %121, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 2, i64 %120)
  unreachable

bounds.ok.5:
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %123 = load i8*, i8** %122, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %124 = bitcast i8* %123 to %struct.Effect**
  %125 = getelementptr inbounds %struct.Effect*, %struct.Effect** %124, i64 2
  %126 = load %struct.Effect*, %struct.Effect** %125, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %127 = getelementptr inbounds %struct.Effect, %struct.Effect* %126, i32 0, i32 1
  %128 = load i32, i32* %127, align 4, !tbaa !27
  %129 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %129, i64 0, i32 0
  %131 = load i64, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %132 = icmp ult i64 2, %131
  br i1 %132, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 2, i64 %131)
  unreachable

bounds.ok.6:
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %129, i64 0, i32 2
  %134 = load i8*, i8** %133, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %135 = bitcast i8* %134 to %struct.Effect**
  %136 = getelementptr inbounds %struct.Effect*, %struct.Effect** %135, i64 2
  %137 = load %struct.Effect*, %struct.Effect** %136, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %138 = getelementptr inbounds %struct.Effect, %struct.Effect* %137, i32 0, i32 1
  %139 = load i32, i32* %138, align 4, !tbaa !27
  %140 = icmp eq i32 %128, %139
  br label %land.end.1

land.end.1:
  %141 = phi i1 [ false, %land.end.2 ], [ %140, %bounds.ok.6 ]
  %142 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [63 x i8] }* @.str.13 to i8*), i1 %141)
  %143 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = icmp ult i64 0, %145
  br i1 %146, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %145)
  unreachable

bounds.ok.7:
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %148 = load i8*, i8** %147, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %149 = bitcast i8* %148 to %struct.Effect**
  %150 = getelementptr inbounds %struct.Effect*, %struct.Effect** %149, i64 0
  %151 = load %struct.Effect*, %struct.Effect** %150, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %152 = call i1 @nish.Effect.dispose(%struct.Effect* %151)
  %153 = xor i1 %152, true
  br i1 %153, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %154 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 0
  %156 = load i64, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %157 = icmp ult i64 1, %156
  br i1 %157, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 1, i64 %156)
  unreachable

bounds.ok.8:
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 2
  %159 = load i8*, i8** %158, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %160 = bitcast i8* %159 to %struct.Effect**
  %161 = getelementptr inbounds %struct.Effect*, %struct.Effect** %160, i64 1
  %162 = load %struct.Effect*, %struct.Effect** %161, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %163 = call i1 @nish.Effect.dispose(%struct.Effect* %162)
  %164 = xor i1 %163, true
  br label %land.end.4

land.end.4:
  %165 = phi i1 [ false, %bounds.ok.7 ], [ %164, %bounds.ok.8 ]
  br i1 %165, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %166 = load %struct.nish_array*, %struct.nish_array** %old.addr, align 8
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 0
  %168 = load i64, i64* %167, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %169 = icmp ult i64 2, %168
  br i1 %169, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 2, i64 %168)
  unreachable

bounds.ok.9:
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %166, i64 0, i32 2
  %171 = load i8*, i8** %170, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %172 = bitcast i8* %171 to %struct.Effect**
  %173 = getelementptr inbounds %struct.Effect*, %struct.Effect** %172, i64 2
  %174 = load %struct.Effect*, %struct.Effect** %173, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %175 = call i1 @nish.Effect.dispose(%struct.Effect* %174)
  %176 = xor i1 %175, true
  br label %land.end.3

land.end.3:
  %177 = phi i1 [ false, %land.end.4 ], [ %176, %bounds.ok.9 ]
  %178 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.14 to i8*), i1 %177)
  %179 = load %struct.Effect*, %struct.Effect** %f.addr, align 8
  %180 = call i1 @nish.Effect.dispose(%struct.Effect* %179)
  br i1 %180, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %181 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %182 = load %struct.Effect*, %struct.Effect** %f.addr, align 8
  %183 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %184 = getelementptr inbounds %struct.Cx, %struct.Cx* %183, i32 0, i32 7
  %185 = load %struct.nish_array*, %struct.nish_array** %184, align 8, !tbaa !16
  %186 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %185, i64 0, i32 0
  %187 = load i64, i64* %186, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %188 = icmp ult i64 0, %187
  br i1 %188, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 0, i64 %187)
  unreachable

bounds.ok.10:
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %185, i64 0, i32 2
  %190 = load i8*, i8** %189, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %191 = bitcast i8* %190 to %struct.Effect**
  %192 = getelementptr inbounds %struct.Effect*, %struct.Effect** %191, i64 0
  %193 = load %struct.Effect*, %struct.Effect** %192, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %194 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %195 = getelementptr inbounds %struct.Cx, %struct.Cx* %194, i32 0, i32 7
  %196 = load %struct.nish_array*, %struct.nish_array** %195, align 8, !tbaa !16
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 0
  %198 = load i64, i64* %197, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %199 = icmp ult i64 1, %198
  br i1 %199, label %bounds.ok.11, label %bounds.fail.11

bounds.fail.11:
  call void @nish_panic_index(i64 1, i64 %198)
  unreachable

bounds.ok.11:
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 2
  %201 = load i8*, i8** %200, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %202 = bitcast i8* %201 to %struct.Effect**
  %203 = getelementptr inbounds %struct.Effect*, %struct.Effect** %202, i64 1
  %204 = load %struct.Effect*, %struct.Effect** %203, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %205 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %206 = getelementptr inbounds %struct.Cx, %struct.Cx* %205, i32 0, i32 7
  %207 = load %struct.nish_array*, %struct.nish_array** %206, align 8, !tbaa !16
  %208 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %207, i64 0, i32 0
  %209 = load i64, i64* %208, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %210 = icmp ult i64 2, %209
  br i1 %210, label %bounds.ok.12, label %bounds.fail.12

bounds.fail.12:
  call void @nish_panic_index(i64 2, i64 %209)
  unreachable

bounds.ok.12:
  %211 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %207, i64 0, i32 2
  %212 = load i8*, i8** %211, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %213 = bitcast i8* %212 to %struct.Effect**
  %214 = getelementptr inbounds %struct.Effect*, %struct.Effect** %213, i64 2
  %215 = load %struct.Effect*, %struct.Effect** %214, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %216 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %216, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %217 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %217, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %218 = bitcast [4 x %struct.Effect*]* %arr.data.1 to i8*
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %218, i8** %219, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %220 = bitcast i8* %218 to %struct.Effect**
  %221 = getelementptr inbounds %struct.Effect*, %struct.Effect** %220, i64 0
  store %struct.Effect* %182, %struct.Effect** %221, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %222 = getelementptr inbounds %struct.Effect*, %struct.Effect** %220, i64 1
  store %struct.Effect* %193, %struct.Effect** %222, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %223 = getelementptr inbounds %struct.Effect*, %struct.Effect** %220, i64 2
  store %struct.Effect* %204, %struct.Effect** %223, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %224 = getelementptr inbounds %struct.Effect*, %struct.Effect** %220, i64 3
  store %struct.Effect* %215, %struct.Effect** %224, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %225 = call i1 @freedBackwards(%struct.Cx* %181, %struct.nish_array* %arr.hdr.1)
  br label %land.end.5

land.end.5:
  %226 = phi i1 [ false, %land.end.3 ], [ %225, %bounds.ok.12 ]
  %227 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [58 x i8] }* @.str.15 to i8*), i1 %226)
  %228 = call i8* @nish_alloc_struct(i64 64)
  %229 = bitcast i8* %228 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %229, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %229, %struct.Cx** %g.addr, align 8
  %230 = load %struct.Cx*, %struct.Cx** %g.addr, align 8
  %231 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %230, i32 7)
  store %struct.Effect* %231, %struct.Effect** %top.addr, align 8
  %232 = load %struct.Effect*, %struct.Effect** %top.addr, align 8
  %233 = call i1 @nish.Effect.dispose(%struct.Effect* %232)
  br i1 %233, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %234 = load %struct.Cx*, %struct.Cx** %g.addr, align 8
  %235 = load %struct.Effect*, %struct.Effect** %top.addr, align 8
  %236 = load %struct.Cx*, %struct.Cx** %g.addr, align 8
  %237 = getelementptr inbounds %struct.Cx, %struct.Cx* %236, i32 0, i32 7
  %238 = load %struct.nish_array*, %struct.nish_array** %237, align 8, !tbaa !16
  %239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %238, i64 0, i32 0
  %240 = load i64, i64* %239, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %241 = icmp ult i64 1, %240
  br i1 %241, label %bounds.ok.13, label %bounds.fail.13

bounds.fail.13:
  call void @nish_panic_index(i64 1, i64 %240)
  unreachable

bounds.ok.13:
  %242 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %238, i64 0, i32 2
  %243 = load i8*, i8** %242, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %244 = bitcast i8* %243 to %struct.Effect**
  %245 = getelementptr inbounds %struct.Effect*, %struct.Effect** %244, i64 1
  %246 = load %struct.Effect*, %struct.Effect** %245, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %247 = load %struct.Cx*, %struct.Cx** %g.addr, align 8
  %248 = getelementptr inbounds %struct.Cx, %struct.Cx* %247, i32 0, i32 7
  %249 = load %struct.nish_array*, %struct.nish_array** %248, align 8, !tbaa !16
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %249, i64 0, i32 2
  %251 = load i8*, i8** %250, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %252 = bitcast i8* %251 to %struct.Effect**
  %253 = getelementptr inbounds %struct.Effect*, %struct.Effect** %252, i64 0
  %254 = load %struct.Effect*, %struct.Effect** %253, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %255 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %255, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %256 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %256, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %257 = bitcast [3 x %struct.Effect*]* %arr.data.2 to i8*
  %258 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %257, i8** %258, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %259 = bitcast i8* %257 to %struct.Effect**
  %260 = getelementptr inbounds %struct.Effect*, %struct.Effect** %259, i64 0
  store %struct.Effect* %235, %struct.Effect** %260, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %261 = getelementptr inbounds %struct.Effect*, %struct.Effect** %259, i64 1
  store %struct.Effect* %246, %struct.Effect** %261, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %262 = getelementptr inbounds %struct.Effect*, %struct.Effect** %259, i64 2
  store %struct.Effect* %254, %struct.Effect** %262, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %263 = call i1 @freedBackwards(%struct.Cx* %234, %struct.nish_array* %arr.hdr.2)
  br label %land.end.6

land.end.6:
  %264 = phi i1 [ false, %land.end.5 ], [ %263, %bounds.ok.13 ]
  %265 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [75 x i8] }* @.str.16 to i8*), i1 %264)
  %266 = call i8* @nish_alloc_struct(i64 64)
  %267 = bitcast i8* %266 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %267, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %267, %struct.Cx** %h.addr, align 8
  %268 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %269 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %268, i32 3)
  %270 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %271 = call i8* @Cx.took(%struct.Cx* %270)
  %272 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %273 = getelementptr inbounds %struct.Cx, %struct.Cx* %272, i32 0, i32 3
  %274 = load %struct.Signal$i32*, %struct.Signal$i32** %273, align 8, !tbaa !20
  %275 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %274, i32 1)
  %276 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %277 = call i8* @Cx.took(%struct.Cx* %276)
  %278 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [79 x i8] }* @.str.17 to i8*), i8* %277, i8* bitcast ({ i64, [10 x i8] }* @.str.2 to i8*))
  %279 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %280 = getelementptr inbounds %struct.Cx, %struct.Cx* %279, i32 0, i32 2
  %281 = load %struct.Signal$i32*, %struct.Signal$i32** %280, align 8, !tbaa !19
  %282 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %281, i32 1)
  %283 = load %struct.Cx*, %struct.Cx** %h.addr, align 8
  %284 = call i8* @Cx.took(%struct.Cx* %283)
  %285 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [65 x i8] }* @.str.18 to i8*), i8* %284, i8* bitcast ({ i64, [31 x i8] }* @.str.9 to i8*))
  ret void
}

define internal void @effectScopes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %one.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %three.addr = alloca %struct.Scope*, align 8
  %Scope.obj.1 = alloca %struct.Scope, align 8
  %e1.addr = alloca %struct.Effect*, align 8
  %e2.addr = alloca %struct.Effect*, align 8
  %e3.addr = alloca %struct.Effect*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x %struct.Effect*], align 8
  %nested.addr = alloca %struct.Scope*, align 8
  %Scope.obj.2 = alloca %struct.Scope, align 8
  %parent.addr = alloca %struct.Effect*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x %struct.Effect*], align 8
  %d.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %one.addr, align 8
  %2 = load %struct.Scope*, %struct.Scope** %one.addr, align 8
  %3 = call i1 @nish.Scope.enter(%struct.Scope* %2)
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 2)
  store %struct.Effect* %5, %struct.Effect** %e.addr, align 8
  %6 = load %struct.Scope*, %struct.Scope** %one.addr, align 8
  %7 = call i1 @nish.Scope.leave(%struct.Scope* %6)
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = call i8* @Cx.took(%struct.Cx* %8)
  %10 = load %struct.Scope*, %struct.Scope** %one.addr, align 8
  %11 = call i1 @nish.Scope.dispose(%struct.Scope* %10)
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %13 = call i1 @nish.Effect.dispose(%struct.Effect* %12)
  %14 = xor i1 %13, true
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.19 to i8*), i1 %15)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 3
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %18, align 8, !tbaa !20
  %20 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %19, i32 1)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = call i8* @Cx.took(%struct.Cx* %21)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.20 to i8*), i8* %22, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.1, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.1, %struct.Scope** %three.addr, align 8
  %24 = load %struct.Scope*, %struct.Scope** %three.addr, align 8
  %25 = call i1 @nish.Scope.enter(%struct.Scope* %24)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %26, i32 1)
  store %struct.Effect* %27, %struct.Effect** %e1.addr, align 8
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %28, i32 1)
  store %struct.Effect* %29, %struct.Effect** %e2.addr, align 8
  %30 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %31 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %30, i32 1)
  store %struct.Effect* %31, %struct.Effect** %e3.addr, align 8
  %32 = load %struct.Scope*, %struct.Scope** %three.addr, align 8
  %33 = call i1 @nish.Scope.leave(%struct.Scope* %32)
  %34 = load %struct.Scope*, %struct.Scope** %three.addr, align 8
  %35 = call i1 @nish.Scope.dispose(%struct.Scope* %34)
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %37 = load %struct.Effect*, %struct.Effect** %e1.addr, align 8
  %38 = load %struct.Effect*, %struct.Effect** %e2.addr, align 8
  %39 = load %struct.Effect*, %struct.Effect** %e3.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = bitcast [3 x %struct.Effect*]* %arr.data to i8*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %42, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %42 to %struct.Effect**
  %45 = getelementptr inbounds %struct.Effect*, %struct.Effect** %44, i64 0
  store %struct.Effect* %37, %struct.Effect** %45, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %46 = getelementptr inbounds %struct.Effect*, %struct.Effect** %44, i64 1
  store %struct.Effect* %38, %struct.Effect** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %47 = getelementptr inbounds %struct.Effect*, %struct.Effect** %44, i64 2
  store %struct.Effect* %39, %struct.Effect** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %48 = call i1 @freedBackwards(%struct.Cx* %36, %struct.nish_array* %arr.hdr)
  br label %land.end.1

land.end.1:
  %49 = phi i1 [ false, %land.end ], [ %48, %land.rhs.1 ]
  %50 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [67 x i8] }* @.str.21 to i8*), i1 %49)
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.2, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.2, %struct.Scope** %nested.addr, align 8
  %51 = load %struct.Scope*, %struct.Scope** %nested.addr, align 8
  %52 = call i1 @nish.Scope.enter(%struct.Scope* %51)
  %53 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %54 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %53, i32 6)
  store %struct.Effect* %54, %struct.Effect** %parent.addr, align 8
  %55 = load %struct.Scope*, %struct.Scope** %nested.addr, align 8
  %56 = call i1 @nish.Scope.leave(%struct.Scope* %55)
  %57 = load %struct.Scope*, %struct.Scope** %nested.addr, align 8
  %58 = call i1 @nish.Scope.dispose(%struct.Scope* %57)
  br i1 %58, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %59 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %60 = load %struct.Effect*, %struct.Effect** %parent.addr, align 8
  %61 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 7
  %63 = load %struct.nish_array*, %struct.nish_array** %62, align 8, !tbaa !16
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = icmp ult i64 0, %65
  br i1 %66, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %65)
  unreachable

bounds.ok:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to %struct.Effect**
  %70 = getelementptr inbounds %struct.Effect*, %struct.Effect** %69, i64 0
  %71 = load %struct.Effect*, %struct.Effect** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %74 = bitcast [2 x %struct.Effect*]* %arr.data.1 to i8*
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %74, i8** %75, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %76 = bitcast i8* %74 to %struct.Effect**
  %77 = getelementptr inbounds %struct.Effect*, %struct.Effect** %76, i64 0
  store %struct.Effect* %60, %struct.Effect** %77, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %78 = getelementptr inbounds %struct.Effect*, %struct.Effect** %76, i64 1
  store %struct.Effect* %71, %struct.Effect** %78, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %79 = call i1 @freedBackwards(%struct.Cx* %59, %struct.nish_array* %arr.hdr.1)
  br label %land.end.2

land.end.2:
  %80 = phi i1 [ false, %land.end.1 ], [ %79, %bounds.ok ]
  %81 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.22 to i8*), i1 %80)
  %82 = call i8* @nish_alloc_struct(i64 64)
  %83 = bitcast i8* %82 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %83, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %83, %struct.Cx** %d.addr, align 8
  %84 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %85 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %84, i32 4)
  %86 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %87 = call i8* @Cx.took(%struct.Cx* %86)
  %88 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.23 to i8*), i8* %87, i8* bitcast ({ i64, [20 x i8] }* @.str.7 to i8*))
  %89 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %90 = getelementptr inbounds %struct.Cx, %struct.Cx* %89, i32 0, i32 2
  %91 = load %struct.Signal$i32*, %struct.Signal$i32** %90, align 8, !tbaa !19
  %92 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %91, i32 1)
  %93 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %94 = call i8* @Cx.took(%struct.Cx* %93)
  %95 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [61 x i8] }* @.str.24 to i8*), i8* %94, i8* bitcast ({ i64, [31 x i8] }* @.str.9 to i8*))
  ret void
}

define hidden noundef i32 @length1(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !21
  %2 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %1)
  %3 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !30
  ret i32 %4
}

define hidden noundef i32 @length2(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !22
  %2 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %1)
  %3 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %2, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !30
  ret i32 %4
}

define hidden void @seeBoth(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !21
  %2 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %4 = load %struct.Text*, %struct.Text** %3, align 8, !tbaa !22
  %5 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !15
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 %9
  store i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  ret void
}

define internal void @inPlace(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %n1.addr = alloca %struct.Ref$i32*, align 8
  %n2.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt, %struct.Store$$Cx* %s)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 1)
  store %struct.Ref$i32* %3, %struct.Ref$i32** %n1.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 2)
  store %struct.Ref$i32* %5, %struct.Ref$i32** %n2.addr, align 8
  %6 = load %struct.Ref$i32*, %struct.Ref$i32** %n1.addr, align 8
  %7 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %6)
  %8 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.26 to i8*), i32 %7, i32 0)
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 4
  %11 = load %struct.Text*, %struct.Text** %10, align 8, !tbaa !21
  %12 = call i1 @nish.Text.splice(%struct.Text* %11, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %n1.addr, align 8
  %14 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %13)
  %15 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [54 x i8] }* @.str.28 to i8*), i32 %14, i32 1)
  %16 = load %struct.Ref$i32*, %struct.Ref$i32** %n2.addr, align 8
  %17 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %16)
  %18 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [60 x i8] }* @.str.29 to i8*), i32 %17, i32 0)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 5
  %21 = load %struct.Text*, %struct.Text** %20, align 8, !tbaa !22
  %22 = call i1 @nish.Text.splice(%struct.Text* %21, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %23 = load %struct.Ref$i32*, %struct.Ref$i32** %n2.addr, align 8
  %24 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %23)
  %25 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.30 to i8*), i32 %24, i32 1)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %26, i32 8)
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = call i8* @Cx.took(%struct.Cx* %28)
  %30 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.31 to i8*), i8* %29, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*))
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %31 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %32 = getelementptr inbounds %struct.Cx, %struct.Cx* %31, i32 0, i32 4
  %33 = load %struct.Text*, %struct.Text** %32, align 8, !tbaa !21
  %34 = call i1 @nish.Text.splice(%struct.Text* %33, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 5
  %37 = load %struct.Text*, %struct.Text** %36, align 8, !tbaa !22
  %38 = call i1 @nish.Text.splice(%struct.Text* %37, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  call void @nish.Rt.end(%struct.Rt* %rt)
  %39 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %40 = call i8* @Cx.took(%struct.Cx* %39)
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.32 to i8*), i8* %40, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*))
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [17 x i8] }* @.str.33 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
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
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %10 = bitcast i8* %9 to %struct.Store$$Cx**
  %11 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %10, i64 0
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %12 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %13 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @effects(%struct.Suite* %12, %struct.Rt* %13, %struct.Store$$Cx* %14)
  %15 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @effectScopes(%struct.Suite* %15, %struct.Rt* %16, %struct.Store$$Cx* %17)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @inPlace(%struct.Suite* %18, %struct.Rt* %19, %struct.Store$$Cx* %20)
  %21 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %22 = call i32 @nish.Suite.done(%struct.Suite* %21)
  ret i32 %22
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
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!31, !32, !33, !34, !35}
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
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56}
!15 = !{!14, !13, i64 48}
!16 = !{!14, !13, i64 56}
!17 = !{!14, !13, i64 0}
!18 = !{!14, !13, i64 8}
!19 = !{!14, !13, i64 16}
!20 = !{!14, !13, i64 24}
!21 = !{!14, !13, i64 32}
!22 = !{!14, !13, i64 40}
!23 = !{!"element ptr", !6, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!"i32", !6, i64 0}
!26 = !{!"Effect", !13, i64 0, !25, i64 8, !25, i64 12}
!27 = !{!26, !25, i64 8}
!28 = !{!"i1", !6, i64 0}
!29 = !{!"TextBuf", !13, i64 0, !25, i64 8, !28, i64 12}
!30 = !{!29, !25, i64 8}
!31 = !{i32 8, !"cf-protection-branch", i32 1}
!32 = !{i32 8, !"cf-protection-return", i32 1}
!33 = !{i32 8, !"branch-target-enforcement", i32 1}
!34 = !{i32 8, !"sign-return-address", i32 1}
!35 = !{i32 4, !"probe-stack", !"inline-asm"}
