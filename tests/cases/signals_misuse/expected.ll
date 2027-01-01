%struct.Cx = type { %struct.Rt*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$bool*, %struct.Ref$i32*, %struct.Ref$$TextBuf*, %struct.Store$$Cx*, %struct.Effect*, %struct.Handler*, %struct.Signal$i32*, %struct.Text*, i32, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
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
@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a queued effect may be replaced in its slot\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"and its place in the queue does not run the new one\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"a write, a dispose or a close inside a computed answers false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and the signal keeps its value\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"a computed cannot close a batch, so no effect runs inside it\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"and the batch is still open after it\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"until its own end\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nor can a computed open one\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ada\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a computed fires no handler and edits no text\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"so the text keeps its bytes\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a signal made inside a computed is dead\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"also when a freed node waits for one\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a signal made after the close is dead\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and so is a scope, of which none was freed\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a computed is disposed once\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"its node is reused\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"42\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"the old handle never reads the new text\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"its checked read is an error\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"and it cannot re-point or free the new node\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a disposed signal keeps its last value\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and takes no write\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"nor a second dispose\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"an effect that reads it does not follow its node\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"re-pointing to the same text runs no reader\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and to another text runs it once\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the first context is no longer read\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a store refuses another runtime\E2\80\99s handle\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a foreign read is right, and is not tracked\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and a read after the write sees it\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"closing answers true, then false\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"and every handle of it is stale\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"while the other runtime goes on\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"a computed read before its store is placed gives zero\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"and an effect made then does not run\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"placing the store afterwards wakes neither\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"while what is made afterwards works\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a computed that reads itself sees its last value\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and runs once for a write\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"a store the runtime does not know makes a dead handle\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and one past the last does too\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"signals_misuse\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(104) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Ref$$TextBuf* null, %struct.Ref$$TextBuf** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Store$$Cx* null, %struct.Store$$Cx** %2, align 8, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store %struct.Effect* null, %struct.Effect** %3, align 8, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store %struct.Handler* null, %struct.Handler** %4, align 8, !tbaa !21
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store %struct.Signal$i32* null, %struct.Signal$i32** %5, align 8, !tbaa !22
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 10
  store %struct.Text* null, %struct.Text** %6, align 8, !tbaa !23
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 11
  store i32 0, i32* %7, align 4, !tbaa !24
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 12
  store i32 0, i32* %8, align 4, !tbaa !25
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 13
  store i32 0, i32* %9, align 4, !tbaa !26
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 14
  store i1 false, i1* %10, align 1, !tbaa !27
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %11, align 8, !tbaa !28
  %12 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %12, %struct.Signal$i32** %13, align 8, !tbaa !29
  %14 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 10)
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %14, %struct.Signal$i32** %15, align 8, !tbaa !30
  %16 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 true)
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$bool* %16, %struct.Signal$bool** %17, align 8, !tbaa !31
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

define hidden noundef i32 @parity(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = and i32 %2, 1
  ret i32 %3
}

define hidden noundef i32 @branch(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !31
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !29
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !30
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ %5, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

define hidden noundef i32 @writer(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 99)
  br i1 %2, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !29
  %5 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %4)
  br label %lor.end.1

lor.end.1:
  %6 = phi i1 [ true, %entry ], [ %5, %lor.rhs.1 ]
  br i1 %6, label %lor.end, label %lor.rhs

lor.rhs:
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %8 = load %struct.Rt*, %struct.Rt** %7, align 8, !tbaa !28
  %9 = call i1 @nish.Rt.close(%struct.Rt* %8)
  br label %lor.end

lor.end:
  %10 = phi i1 [ true, %lor.end.1 ], [ %9, %lor.rhs ]
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i1 %10, i1* %11, align 1, !tbaa !27
  ret i32 7
}

define hidden noundef i32 @meddler(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %h.addr = alloca %struct.Handler*, align 8
  %t.addr = alloca %struct.Text*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  %1 = load %struct.Handler*, %struct.Handler** %0, align 8, !tbaa !21
  store %struct.Handler* %1, %struct.Handler** %h.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %3 = load %struct.Text*, %struct.Text** %2, align 8, !tbaa !23
  store %struct.Text* %3, %struct.Text** %t.addr, align 8
  %4 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %5 = icmp ne %struct.Handler* %4, null
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %7 = call i1 @nish.Handler.fire(%struct.Handler* %6)
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  br i1 %8, label %lor.end, label %lor.rhs

lor.rhs:
  %9 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %10 = icmp ne %struct.Text* %9, null
  br i1 %10, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %11 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %12 = call i1 @nish.Text.splice(%struct.Text* %11, i32 0, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  br label %land.end.1

land.end.1:
  %13 = phi i1 [ false, %lor.rhs ], [ %12, %land.rhs.1 ]
  br label %lor.end

lor.end:
  %14 = phi i1 [ true, %land.end ], [ %13, %land.end.1 ]
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i1 %14, i1* %15, align 1, !tbaa !27
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %17 = load %struct.Rt*, %struct.Rt** %16, align 8, !tbaa !28
  %18 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %17, i32 5)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store %struct.Signal$i32* %18, %struct.Signal$i32** %19, align 8, !tbaa !22
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %20, align 8, !tbaa !29
  %22 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %21)
  ret i32 %22
}

define hidden noundef i32 @closer(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %1 = load %struct.Rt*, %struct.Rt** %0, align 8, !tbaa !28
  call void @nish.Rt.end(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %3 = load i32, i32* %2, align 4, !tbaa !25
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %3, i32* %4, align 4, !tbaa !26
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !29
  %7 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %6)
  ret i32 %7
}

define hidden noundef i32 @opener(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %1 = load %struct.Rt*, %struct.Rt** %0, align 8, !tbaa !28
  call void @nish.Rt.begin(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !29
  %4 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %3)
  ret i32 %4
}

define hidden void @see(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %1 = load i32, i32* %0, align 4, !tbaa !24
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %2, i32* %3, align 4, !tbaa !24
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !17
  %6 = call i32 @refOf(%struct.Ref$i32* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %6, i32* %7, align 4, !tbaa !26
  ret void
}

define hidden void @seeText(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @watchText(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %t.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %1 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %0, align 8, !tbaa !18
  store %struct.Ref$$TextBuf* %1, %struct.Ref$$TextBuf** %t.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %3 = load i32, i32* %2, align 4, !tbaa !24
  %4 = call i32 @bump(i32 %3)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %4, i32* %5, align 4, !tbaa !24
  %6 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %7 = icmp eq %struct.Ref$$TextBuf* %6, null
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %8 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %9 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %8)
  %10 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %9, i32 0, i32 1
  %11 = load i32, i32* %10, align 4, !tbaa !33
  br label %cond.end

cond.end:
  %12 = phi i32 [ 0, %cond.true ], [ %11, %cond.false ]
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %12, i32* %13, align 4, !tbaa !26
  ret void
}

define hidden void @count(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %4 = load i32, i32* %3, align 4, !tbaa !25
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %5, i32* %6, align 4, !tbaa !25
  ret void
}

define internal noundef zeroext i1 @next(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture %x) #0 {
entry:
  %0 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %x)
  %1 = call i32 @plus(i32 %0, i32 1)
  %2 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %x, i32 %1)
  ret i1 %2
}

define internal noundef zeroext i1 @again(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %1 = load i32, i32* %0, align 4, !tbaa !24
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %2, i32* %3, align 4, !tbaa !24
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %5 = load i32, i32* %4, align 4, !tbaa !24
  %6 = icmp slt i32 %5, 20
  ret i1 %6
}

define hidden void @replaces(%struct.Cx* noundef nonnull align 8 dereferenceable(104) %c) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %made.addr = alloca %struct.Effect*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !19
  store %struct.Store$$Cx* %1, %struct.Store$$Cx** %s.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %3 = load %struct.Effect*, %struct.Effect** %2, align 8, !tbaa !20
  store %struct.Effect* %3, %struct.Effect** %e.addr, align 8
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !29
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %5)
  %7 = icmp eq i32 %6, 2
  br i1 %7, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %8 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %9 = icmp ne %struct.Store$$Cx* %8, null
  br label %land.end.1

land.end.1:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs.1 ]
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %12 = icmp ne %struct.Effect* %11, null
  br label %land.end

land.end:
  %13 = phi i1 [ false, %land.end.1 ], [ %12, %land.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %15 = call i1 @nish.Effect.dispose(%struct.Effect* %14)
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i1 %15, i1* %16, align 1, !tbaa !27
  %17 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %18 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %17, %struct.Cx* %c, i32 5)
  store %struct.Effect* %18, %struct.Effect** %made.addr, align 8
  %19 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %20 = getelementptr inbounds %struct.Effect, %struct.Effect* %19, i32 0, i32 1
  %21 = load i32, i32* %20, align 4, !tbaa !35
  %22 = load %struct.Effect*, %struct.Effect** %made.addr, align 8
  %23 = getelementptr inbounds %struct.Effect, %struct.Effect* %22, i32 0, i32 1
  %24 = load i32, i32* %23, align 4, !tbaa !35
  %25 = icmp eq i32 %21, %24
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %26, i32* %27, align 4, !tbaa !25
  br label %if.end

if.end:
  ret void
}

define hidden void @writesB(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = call i1 @again(%struct.Cx* %c)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %2 = load %struct.Signal$i32*, %struct.Signal$i32** %1, align 8, !tbaa !30
  %3 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %2)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !30
  %6 = call i1 @next(%struct.Signal$i32* %5)
  br label %if.end

if.end:
  ret void
}

define internal void @slotReused(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 6
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %3, align 8, !tbaa !19
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 4)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %7, i32 3)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 7
  store %struct.Effect* %8, %struct.Effect** %9, align 8, !tbaa !20
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Signal$i32*, %struct.Signal$i32** %11, align 8, !tbaa !29
  %13 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %12, i32 2)
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 14
  %16 = load i1, i1* %15, align 1, !tbaa !27
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 12
  %19 = load i32, i32* %18, align 4, !tbaa !25
  %20 = icmp eq i32 %19, 1
  br label %land.end

land.end:
  %21 = phi i1 [ false, %entry ], [ %20, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.1 to i8*), i1 %21)
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 11
  %24 = load i32, i32* %23, align 4, !tbaa !24
  %25 = icmp eq i32 %24, 1
  call void @expect(i8* bitcast ({ i64, [52 x i8] }* @.str.2 to i8*), i1 %25)
  ret void
}

define internal void @inComputed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 14
  store i1 true, i1* %3, align 1, !tbaa !27
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 3)
  store %struct.Ref$i32* %5, %struct.Ref$i32** %r.addr, align 8
  %6 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %7 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %6)
  %8 = icmp eq i32 %7, 7
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 14
  %11 = load i1, i1* %10, align 1, !tbaa !27
  %12 = xor i1 %11, true
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [62 x i8] }* @.str.3 to i8*), i1 %13)
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 1
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %15, align 8, !tbaa !29
  %17 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %16)
  %18 = icmp eq i32 %17, 1
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.4 to i8*), i1 %18)
  ret void
}

define internal void @batchInComputed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 3)
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 5)
  store %struct.Ref$i32* %5, %struct.Ref$i32** %r.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 1
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !29
  %9 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %8, i32 2)
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %11 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %10)
  %12 = icmp eq i32 %11, 2
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 13
  %15 = load i32, i32* %14, align 4, !tbaa !26
  %16 = icmp eq i32 %15, 1
  br label %land.end

land.end:
  %17 = phi i1 [ false, %entry ], [ %16, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [61 x i8] }* @.str.5 to i8*), i1 %17)
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %18, i32 0, i32 12
  %20 = load i32, i32* %19, align 4, !tbaa !25
  %21 = icmp eq i32 %20, 1
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.6 to i8*), i1 %21)
  call void @nish.Rt.end(%struct.Rt* %rt)
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 12
  %24 = load i32, i32* %23, align 4, !tbaa !25
  %25 = icmp eq i32 %24, 2
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.7 to i8*), i1 %25)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %26, i32 6)
  %28 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %27)
  %29 = icmp eq i32 %28, 2
  br i1 %29, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %30 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 1
  %32 = load %struct.Signal$i32*, %struct.Signal$i32** %31, align 8, !tbaa !29
  %33 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %32, i32 3)
  br label %land.end.2

land.end.2:
  %34 = phi i1 [ false, %land.end ], [ %33, %land.rhs.2 ]
  br i1 %34, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 12
  %37 = load i32, i32* %36, align 4, !tbaa !25
  %38 = icmp eq i32 %37, 3
  br label %land.end.1

land.end.1:
  %39 = phi i1 [ false, %land.end.2 ], [ %38, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.8 to i8*), i1 %39)
  ret void
}

define internal noundef zeroext i1 @isDead(%struct.Signal$i32* noundef readonly align 8 nocapture %x) #3 {
entry:
  %0 = icmp ne %struct.Signal$i32* %x, null
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %x, i32 0, i32 0
  %2 = load %struct.Ref$i32*, %struct.Ref$i32** %1, align 8, !tbaa !37
  %3 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %2)
  %4 = xor i1 %3, true
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  ret i1 %5
}

define internal void @madeDead() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %words.addr = alloca %struct.Text*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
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
  %12 = call i8* @nish_alloc_struct(i64 104)
  %13 = bitcast i8* %12 to %struct.Cx*
  %14 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Cx.constructor(%struct.Cx* %13, %struct.Rt* %14)
  store %struct.Cx* %13, %struct.Cx** %c.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 16)
  %16 = bitcast i8* %15 to %struct.Text*
  %17 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %16, %struct.Rt* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  store %struct.Text* %16, %struct.Text** %words.addr, align 8
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %18, i32 0, i32 10
  store %struct.Text* %19, %struct.Text** %20, align 8, !tbaa !23
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %23 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %24 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %22, %struct.Cx* %23, i32 3)
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 8
  store %struct.Handler* %24, %struct.Handler** %25, align 8, !tbaa !21
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 14
  store i1 true, i1* %27, align 1, !tbaa !27
  %28 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %29 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %30 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %28, %struct.Cx* %29, i32 4)
  store %struct.Ref$i32* %30, %struct.Ref$i32** %r.addr, align 8
  %31 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %32 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %31)
  %33 = icmp eq i32 %32, 1
  br i1 %33, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %34 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 14
  %36 = load i1, i1* %35, align 1, !tbaa !27
  %37 = xor i1 %36, true
  br label %land.end.1

land.end.1:
  %38 = phi i1 [ false, %entry ], [ %37, %land.rhs.1 ]
  br i1 %38, label %land.rhs, label %land.end

land.rhs:
  %39 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %39, i32 0, i32 12
  %41 = load i32, i32* %40, align 4, !tbaa !25
  %42 = icmp eq i32 %41, 0
  br label %land.end

land.end:
  %43 = phi i1 [ false, %land.end.1 ], [ %42, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [46 x i8] }* @.str.10 to i8*), i1 %43)
  %44 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %45 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %44)
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call zeroext i1 @nish_str_eq(i8* %48, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.11 to i8*), i1 %49)
  %50 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %51 = getelementptr inbounds %struct.Cx, %struct.Cx* %50, i32 0, i32 9
  %52 = load %struct.Signal$i32*, %struct.Signal$i32** %51, align 8, !tbaa !22
  %53 = call i1 @isDead(%struct.Signal$i32* %52)
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.12 to i8*), i1 %53)
  %54 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %55 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %54, i32 0)
  %56 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %55)
  %57 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %58 = getelementptr inbounds %struct.Cx, %struct.Cx* %57, i32 0, i32 1
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %58, align 8, !tbaa !29
  %60 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %59, i32 2)
  %61 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %62 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %61)
  %63 = icmp eq i32 %62, 2
  br i1 %63, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %64 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %65 = getelementptr inbounds %struct.Cx, %struct.Cx* %64, i32 0, i32 9
  %66 = load %struct.Signal$i32*, %struct.Signal$i32** %65, align 8, !tbaa !22
  %67 = call i1 @isDead(%struct.Signal$i32* %66)
  br label %land.end.2

land.end.2:
  %68 = phi i1 [ false, %land.end ], [ %67, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.13 to i8*), i1 %68)
  %69 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %70 = call i1 @nish.Rt.close(%struct.Rt* %69)
  %71 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %72 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %71, i32 1)
  %73 = call i1 @isDead(%struct.Signal$i32* %72)
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.14 to i8*), i1 %73)
  %74 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %74)
  %75 = call i1 @nish.Scope.enter(%struct.Scope* %Scope.obj)
  %76 = xor i1 %75, true
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.15 to i8*), i1 %76)
  ret void
}

define internal void @stale(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %old.addr = alloca %struct.Ref$$TextBuf*, align 8
  %reused.addr = alloca %struct.Ref$$TextBuf*, align 8
  %sig.addr = alloca %struct.Signal$i32*, align 8
  %heir.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !29
  %5 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %4, i32 42)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 1)
  store %struct.Ref$$TextBuf* %7, %struct.Ref$$TextBuf** %old.addr, align 8
  %8 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %9 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %8)
  %10 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %11 = call i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* %10)
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %13 = call i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* %12)
  %14 = xor i1 %13, true
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.16 to i8*), i1 %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %16, i32 1)
  store %struct.Ref$$TextBuf* %17, %struct.Ref$$TextBuf** %reused.addr, align 8
  %18 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %reused.addr, align 8
  %19 = getelementptr inbounds %struct.Ref$$TextBuf, %struct.Ref$$TextBuf* %18, i32 0, i32 1
  %20 = load i32, i32* %19, align 4, !tbaa !39
  %21 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %22 = getelementptr inbounds %struct.Ref$$TextBuf, %struct.Ref$$TextBuf* %21, i32 0, i32 1
  %23 = load i32, i32* %22, align 4, !tbaa !39
  %24 = icmp eq i32 %20, %23
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %reused.addr, align 8
  %26 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %25)
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %26)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  %30 = call zeroext i1 @nish_str_eq(i8* %29, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  br label %land.end.1

land.end.1:
  %31 = phi i1 [ false, %land.end ], [ %30, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.17 to i8*), i1 %31)
  %32 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %33 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %32)
  %34 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %33, i32 0, i32 1
  %35 = load i32, i32* %34, align 4, !tbaa !33
  %36 = icmp eq i32 %35, 0
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.19 to i8*), i1 %36)
  %37 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %38 = call %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* %37)
  %39 = getelementptr inbounds %struct.nish_result.$TextBuf.en$Stale, %struct.nish_result.$TextBuf.en$Stale* %38, i32 0, i32 0
  %40 = load i1, i1* %39, align 1
  %41 = xor i1 %40, true
  br i1 %41, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %42 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %reused.addr, align 8
  %43 = call %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* %42)
  %44 = getelementptr inbounds %struct.nish_result.$TextBuf.en$Stale, %struct.nish_result.$TextBuf.en$Stale* %43, i32 0, i32 0
  %45 = load i1, i1* %44, align 1
  br label %land.end.2

land.end.2:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.20 to i8*), i1 %46)
  %47 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %48 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %49 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %47, %struct.Cx* %48)
  %50 = xor i1 %49, true
  br i1 %50, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %51 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %old.addr, align 8
  %52 = call i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* %51)
  %53 = xor i1 %52, true
  br label %land.end.3

land.end.3:
  %54 = phi i1 [ false, %land.end.2 ], [ %53, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.21 to i8*), i1 %54)
  %55 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %56 = getelementptr inbounds %struct.Cx, %struct.Cx* %55, i32 0, i32 1
  %57 = load %struct.Signal$i32*, %struct.Signal$i32** %56, align 8, !tbaa !29
  store %struct.Signal$i32* %57, %struct.Signal$i32** %sig.addr, align 8
  %58 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %59 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %58)
  br i1 %59, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %60 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %61 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %60)
  %62 = icmp eq i32 %61, 42
  br label %land.end.4

land.end.4:
  %63 = phi i1 [ false, %land.end.3 ], [ %62, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.22 to i8*), i1 %63)
  %64 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %65 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %64, i32 1)
  %66 = xor i1 %65, true
  br i1 %66, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %67 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %68 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %67)
  %69 = icmp eq i32 %68, 42
  br label %land.end.5

land.end.5:
  %70 = phi i1 [ false, %land.end.4 ], [ %69, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.23 to i8*), i1 %70)
  %71 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %72 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %71)
  %73 = xor i1 %72, true
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.24 to i8*), i1 %73)
  %74 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %75 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %74, i32 3)
  %76 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  store %struct.Signal$i32* %76, %struct.Signal$i32** %heir.addr, align 8
  %77 = load %struct.Signal$i32*, %struct.Signal$i32** %heir.addr, align 8
  %78 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %77, i32 0, i32 0
  %79 = load %struct.Ref$i32*, %struct.Ref$i32** %78, align 8, !tbaa !37
  %80 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %79, i32 0, i32 1
  %81 = load i32, i32* %80, align 4, !tbaa !41
  %82 = load %struct.Signal$i32*, %struct.Signal$i32** %sig.addr, align 8
  %83 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %82, i32 0, i32 0
  %84 = load %struct.Ref$i32*, %struct.Ref$i32** %83, align 8, !tbaa !37
  %85 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %84, i32 0, i32 1
  %86 = load i32, i32* %85, align 4, !tbaa !41
  %87 = icmp eq i32 %81, %86
  br i1 %87, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %88 = load %struct.Signal$i32*, %struct.Signal$i32** %heir.addr, align 8
  %89 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %88, i32 1)
  br label %land.end.7

land.end.7:
  %90 = phi i1 [ false, %land.end.5 ], [ %89, %land.rhs.7 ]
  br i1 %90, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %91 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %92 = getelementptr inbounds %struct.Cx, %struct.Cx* %91, i32 0, i32 12
  %93 = load i32, i32* %92, align 4, !tbaa !25
  %94 = icmp eq i32 %93, 1
  br label %land.end.6

land.end.6:
  %95 = phi i1 [ false, %land.end.7 ], [ %94, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.25 to i8*), i1 %95)
  ret void
}

define internal void @repointed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %same.addr = alloca %struct.Cx*, align 8
  %longer.addr = alloca %struct.Cx*, align 8
  %t.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 104)
  %3 = bitcast i8* %2 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %3, %struct.Rt* %rt)
  store %struct.Cx* %3, %struct.Cx** %same.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 104)
  %5 = bitcast i8* %4 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %5, %struct.Rt* %rt)
  store %struct.Cx* %5, %struct.Cx** %longer.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %longer.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 1
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !29
  %9 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %8, i32 100)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %10, i32 1)
  store %struct.Ref$$TextBuf* %11, %struct.Ref$$TextBuf** %t.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %12, i32 0, i32 5
  store %struct.Ref$$TextBuf* %13, %struct.Ref$$TextBuf** %14, align 8, !tbaa !18
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %15, i32 2)
  %17 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %18 = load %struct.Cx*, %struct.Cx** %same.addr, align 8
  %19 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %17, %struct.Cx* %18)
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 11
  %22 = load i32, i32* %21, align 4, !tbaa !24
  %23 = icmp eq i32 %22, 1
  br label %land.end

land.end:
  %24 = phi i1 [ false, %entry ], [ %23, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.26 to i8*), i1 %24)
  %25 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %26 = load %struct.Cx*, %struct.Cx** %longer.addr, align 8
  %27 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %25, %struct.Cx* %26)
  br i1 %27, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = getelementptr inbounds %struct.Cx, %struct.Cx* %28, i32 0, i32 11
  %30 = load i32, i32* %29, align 4, !tbaa !24
  %31 = icmp eq i32 %30, 2
  br label %land.end.2

land.end.2:
  %32 = phi i1 [ false, %land.end ], [ %31, %land.rhs.2 ]
  br i1 %32, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %33 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 13
  %35 = load i32, i32* %34, align 4, !tbaa !26
  %36 = icmp eq i32 %35, 3
  br label %land.end.1

land.end.1:
  %37 = phi i1 [ false, %land.end.2 ], [ %36, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.27 to i8*), i1 %37)
  %38 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %39 = getelementptr inbounds %struct.Cx, %struct.Cx* %38, i32 0, i32 1
  %40 = load %struct.Signal$i32*, %struct.Signal$i32** %39, align 8, !tbaa !29
  %41 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %40, i32 5)
  br i1 %41, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %42 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %43 = getelementptr inbounds %struct.Cx, %struct.Cx* %42, i32 0, i32 11
  %44 = load i32, i32* %43, align 4, !tbaa !24
  %45 = icmp eq i32 %44, 2
  br label %land.end.3

land.end.3:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.28 to i8*), i1 %46)
  ret void
}

define internal void @foreign(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %rt2.addr = alloca %struct.Rt*, align 8
  %s2.addr = alloca %struct.Store$$Cx*, align 8
  %c2.addr = alloca %struct.Cx*, align 8
  %theirs.addr = alloca %struct.Ref$$TextBuf*, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt2.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Cx*
  %4 = load %struct.Rt*, %struct.Rt** %rt2.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt2.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 2)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Cx* %3, %struct.Store$$Cx** %s2.addr, align 8
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s2.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Cx**
  %11 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %10, i64 1
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = call i8* @nish_alloc_struct(i64 104)
  %13 = bitcast i8* %12 to %struct.Cx*
  %14 = load %struct.Rt*, %struct.Rt** %rt2.addr, align 8
  call void @Cx.constructor(%struct.Cx* %13, %struct.Rt* %14)
  store %struct.Cx* %13, %struct.Cx** %c2.addr, align 8
  %15 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s2.addr, align 8
  %16 = load %struct.Cx*, %struct.Cx** %c2.addr, align 8
  %17 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %15, %struct.Cx* %16, i32 1)
  store %struct.Ref$$TextBuf* %17, %struct.Ref$$TextBuf** %theirs.addr, align 8
  %18 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %theirs.addr, align 8
  %19 = load %struct.Cx*, %struct.Cx** %c2.addr, align 8
  %20 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %18, %struct.Cx* %19)
  %21 = xor i1 %20, true
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.29 to i8*), i1 %21)
  %22 = call i8* @nish_alloc_struct(i64 104)
  %23 = bitcast i8* %22 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %23, %struct.Rt* %rt)
  store %struct.Cx* %23, %struct.Cx** %c.addr, align 8
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s2.addr, align 8
  %26 = load %struct.Cx*, %struct.Cx** %c2.addr, align 8
  %27 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %25, %struct.Cx* %26, i32 1)
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 4
  store %struct.Ref$i32* %27, %struct.Ref$i32** %28, align 8, !tbaa !17
  %29 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %30 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %29, i32 1)
  %31 = load %struct.Cx*, %struct.Cx** %c2.addr, align 8
  %32 = getelementptr inbounds %struct.Cx, %struct.Cx* %31, i32 0, i32 1
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %32, align 8, !tbaa !29
  %34 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %33, i32 2)
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 13
  %37 = load i32, i32* %36, align 4, !tbaa !26
  %38 = icmp eq i32 %37, 1
  br i1 %38, label %land.rhs, label %land.end

land.rhs:
  %39 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %39, i32 0, i32 11
  %41 = load i32, i32* %40, align 4, !tbaa !24
  %42 = icmp eq i32 %41, 1
  br label %land.end

land.end:
  %43 = phi i1 [ false, %entry ], [ %42, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.30 to i8*), i1 %43)
  %44 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %45 = getelementptr inbounds %struct.Cx, %struct.Cx* %44, i32 0, i32 4
  %46 = load %struct.Ref$i32*, %struct.Ref$i32** %45, align 8, !tbaa !17
  %47 = call i32 @refOf(%struct.Ref$i32* %46)
  %48 = icmp eq i32 %47, 0
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.31 to i8*), i1 %48)
  %49 = load %struct.Rt*, %struct.Rt** %rt2.addr, align 8
  %50 = call i1 @nish.Rt.close(%struct.Rt* %49)
  br i1 %50, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %51 = load %struct.Rt*, %struct.Rt** %rt2.addr, align 8
  %52 = call i1 @nish.Rt.close(%struct.Rt* %51)
  %53 = xor i1 %52, true
  br label %land.end.1

land.end.1:
  %54 = phi i1 [ false, %land.end ], [ %53, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.32 to i8*), i1 %54)
  %55 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %theirs.addr, align 8
  %56 = call i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* %55)
  %57 = xor i1 %56, true
  br i1 %57, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %58 = load %struct.Cx*, %struct.Cx** %c2.addr, align 8
  %59 = getelementptr inbounds %struct.Cx, %struct.Cx* %58, i32 0, i32 1
  %60 = load %struct.Signal$i32*, %struct.Signal$i32** %59, align 8, !tbaa !29
  %61 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %60, i32 3)
  %62 = xor i1 %61, true
  br label %land.end.2

land.end.2:
  %63 = phi i1 [ false, %land.end.1 ], [ %62, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.33 to i8*), i1 %63)
  %64 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %65 = getelementptr inbounds %struct.Cx, %struct.Cx* %64, i32 0, i32 1
  %66 = load %struct.Signal$i32*, %struct.Signal$i32** %65, align 8, !tbaa !29
  %67 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %66, i32 3)
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.34 to i8*), i1 %67)
  ret void
}

define internal void @unplaced() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %early.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Cx**
  %3 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %2, i64 1
  store %struct.Store$$Cx* null, %struct.Store$$Cx** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %4 = call i8* @nish_alloc_struct(i64 288)
  %5 = bitcast i8* %4 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %5)
  store %struct.Rt* %5, %struct.Rt** %rt.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 96)
  %7 = bitcast i8* %6 to %struct.Store$$Cx*
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %10 = call i32 @nish.Rt.addStore(%struct.Rt* %9, i32 2)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %7, %struct.Rt* %8, i32 %10)
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %s.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 104)
  %12 = bitcast i8* %11 to %struct.Cx*
  %13 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Cx.constructor(%struct.Cx* %12, %struct.Rt* %13)
  store %struct.Cx* %12, %struct.Cx** %c.addr, align 8
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %14, %struct.Cx* %15, i32 2)
  store %struct.Ref$i32* %16, %struct.Ref$i32** %early.addr, align 8
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %early.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 4
  store %struct.Ref$i32* %18, %struct.Ref$i32** %19, align 8, !tbaa !17
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %20, %struct.Cx* %21, i32 1)
  %23 = load %struct.Ref$i32*, %struct.Ref$i32** %early.addr, align 8
  %24 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %23)
  %25 = icmp eq i32 %24, 0
  call void @expect(i8* bitcast ({ i64, [54 x i8] }* @.str.35 to i8*), i1 %25)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 11
  %28 = load i32, i32* %27, align 4, !tbaa !24
  %29 = icmp eq i32 %28, 0
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.36 to i8*), i1 %29)
  %30 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORES, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to %struct.Store$$Cx**
  %34 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %33, i64 1
  store %struct.Store$$Cx* %30, %struct.Store$$Cx** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 1
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %36, align 8, !tbaa !29
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 4)
  %39 = load %struct.Ref$i32*, %struct.Ref$i32** %early.addr, align 8
  %40 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %39)
  %41 = icmp eq i32 %40, 0
  br i1 %41, label %land.rhs, label %land.end

land.rhs:
  %42 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %43 = getelementptr inbounds %struct.Cx, %struct.Cx* %42, i32 0, i32 11
  %44 = load i32, i32* %43, align 4, !tbaa !24
  %45 = icmp eq i32 %44, 0
  br label %land.end

land.end:
  %46 = phi i1 [ false, %entry ], [ %45, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.37 to i8*), i1 %46)
  %47 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %48 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %49 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %47, %struct.Cx* %48, i32 2)
  %50 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %49)
  %51 = icmp eq i32 %50, 4
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.38 to i8*), i1 %51)
  ret void
}

define hidden noundef i32 @own(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !17
  %2 = call i32 @refOf(%struct.Ref$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !29
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  %6 = tail call i32 @plus(i32 %2, i32 %5)
  ret i32 %6
}

define internal void @selfRead(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 7)
  store %struct.Ref$i32* %3, %struct.Ref$i32** %r.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 4
  store %struct.Ref$i32* %5, %struct.Ref$i32** %6, align 8, !tbaa !17
  %7 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %8 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %7)
  %9 = icmp eq i32 %8, 1
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.39 to i8*), i1 %9)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Signal$i32*, %struct.Signal$i32** %11, align 8, !tbaa !29
  %13 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %12, i32 5)
  br i1 %13, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %14 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %15 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %14)
  %16 = icmp eq i32 %15, 6
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %entry ], [ %16, %land.rhs.1 ]
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %19 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %18)
  %20 = icmp eq i32 %19, 6
  br label %land.end

land.end:
  %21 = phi i1 [ false, %land.end.1 ], [ %20, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.40 to i8*), i1 %21)
  ret void
}

define internal void @unregistered(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %none.addr = alloca %struct.Store$$Cx*, align 8
  %Store$$Cx.obj = alloca %struct.Store$$Cx, align 8
  %Store$$Cx.obj.1 = alloca %struct.Store$$Cx, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !30
  %5 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %4)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %Store$$Cx.obj, %struct.Rt* %rt, i32 -1)
  store %struct.Store$$Cx* %Store$$Cx.obj, %struct.Store$$Cx** %none.addr, align 8
  %6 = load %struct.Store$$Cx*, %struct.Store$$Cx** %none.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %6, %struct.Cx* %7, i32 2)
  %9 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %8)
  %10 = xor i1 %9, true
  call void @expect(i8* bitcast ({ i64, [54 x i8] }* @.str.41 to i8*), i1 %10)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %Store$$Cx.obj.1, %struct.Rt* %rt, i32 1000)
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %Store$$Cx.obj.1, %struct.Cx* %11, i32 2)
  %13 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %12)
  %14 = xor i1 %13, true
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.42 to i8*), i1 %14)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [15 x i8] }* @.str.43 to i8*))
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
  call void @slotReused(%struct.Rt* %19, %struct.Store$$Cx* %20)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %22 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @inComputed(%struct.Rt* %21, %struct.Store$$Cx* %22)
  %23 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @batchInComputed(%struct.Rt* %23, %struct.Store$$Cx* %24)
  call void @madeDead()
  %25 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %26 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @stale(%struct.Rt* %25, %struct.Store$$Cx* %26)
  %27 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %28 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @repointed(%struct.Rt* %27, %struct.Store$$Cx* %28)
  call void @unplaced()
  %29 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %30 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @selfRead(%struct.Rt* %29, %struct.Store$$Cx* %30)
  %31 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %32 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @foreign(%struct.Rt* %31, %struct.Store$$Cx* %32)
  %33 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @unregistered(%struct.Rt* %33)
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %35 = call i32 @nish.Suite.done(%struct.Suite* %34)
  ret i32 %35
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

!llvm.module.flags = !{!42, !43, !44, !45, !46}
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
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !14, i64 88, !14, i64 92, !14, i64 96, !15, i64 100}
!17 = !{!16, !13, i64 32}
!18 = !{!16, !13, i64 40}
!19 = !{!16, !13, i64 48}
!20 = !{!16, !13, i64 56}
!21 = !{!16, !13, i64 64}
!22 = !{!16, !13, i64 72}
!23 = !{!16, !13, i64 80}
!24 = !{!16, !14, i64 88}
!25 = !{!16, !14, i64 92}
!26 = !{!16, !14, i64 96}
!27 = !{!16, !15, i64 100}
!28 = !{!16, !13, i64 0}
!29 = !{!16, !13, i64 8}
!30 = !{!16, !13, i64 16}
!31 = !{!16, !13, i64 24}
!32 = !{!"TextBuf", !13, i64 0, !14, i64 8, !15, i64 12}
!33 = !{!32, !14, i64 8}
!34 = !{!"Effect", !13, i64 0, !14, i64 8, !14, i64 12}
!35 = !{!34, !14, i64 8}
!36 = !{!"Signal$i32", !13, i64 0}
!37 = !{!36, !13, i64 0}
!38 = !{!"Ref$$TextBuf", !13, i64 0, !14, i64 8, !14, i64 12, !13, i64 16}
!39 = !{!38, !14, i64 8}
!40 = !{!"Ref$i32", !13, i64 0, !14, i64 8, !14, i64 12, !14, i64 16}
!41 = !{!40, !14, i64 8}
!42 = !{i32 8, !"cf-protection-branch", i32 1}
!43 = !{i32 8, !"cf-protection-return", i32 1}
!44 = !{i32 8, !"branch-target-enforcement", i32 1}
!45 = !{i32 8, !"sign-return-address", i32 1}
!46 = !{i32 4, !"probe-stack", !"inline-asm"}
