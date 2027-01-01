%struct.Step = type { %struct.Ref$i32*, i32 }
%struct.App = type { %struct.Store$$Step* }
%struct.Pair = type { %struct.Ref$i32*, %struct.Ref$i32*, i32 }
%struct.PairApp = type { %struct.Store$$Pair* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$Step = type { %struct.Rt*, i32, %struct.Cells$$Step$i32*, %struct.Cells$$Step$f64*, %struct.Cells$$Step$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Step$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Step$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Step$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Store$$Pair = type { %struct.Rt*, i32, %struct.Cells$$Pair$i32*, %struct.Cells$$Pair$f64*, %struct.Cells$$Pair$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Pair$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_APP.data = global [1 x %struct.App*] zeroinitializer, align 16
@nish_storage_0_APP = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.App*]* @nish_storage_0_APP.data to i8*) }, align 8
@nish_storage_0_PAIR_APP.data = global [1 x %struct.PairApp*] zeroinitializer, align 16
@nish_storage_0_PAIR_APP = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.PairApp*]* @nish_storage_0_PAIR_APP.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a write to a signal a whole chain reads reaches its far end\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and its effect ran once more\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and so did each computed\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"a write that changes no value below it stops at the computeds\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"signals_depth\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a chain nobody read runs nothing\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"the first read runs the whole chain, each inside the next\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"once each\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a write reaches its far end\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and runs each once more\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"an effect at the far end follows it\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"each step having run once for it\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"disposing the effect lets the whole chain go\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and a write then runs none of it\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"until the end is read again\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #3
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #4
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
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #3
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Store$$Step.constructor(%struct.Store$$Step* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Step.node(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Step.computedI32(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Step.computedF64(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Step.computedBool(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Step.computedStr(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Step.spareText(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Step.act(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Step.effect(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Step.handler(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Step.mine(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Step.repoint(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Step* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Step.setCtxI32(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Step.setCtxF64(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Step.setCtxBool(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Step.setCtxStr(%struct.Store$$Step* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Step* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Step.updateText(%struct.Store$$Step* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Step.update(%struct.Store$$Step* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Step$i32.make(%struct.Cells$$Step$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Step$i32.update(%struct.Cells$$Step$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Step$f64.make(%struct.Cells$$Step$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Step$f64.update(%struct.Cells$$Step$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Step$bool.make(%struct.Cells$$Step$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Step* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Step$bool.update(%struct.Cells$$Step$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #3
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #0
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #1
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #1
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Store$$Pair.constructor(%struct.Store$$Pair* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Pair.node(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Pair.computedI32(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Pair.computedF64(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Pair.computedBool(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Pair.computedStr(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Pair.spareText(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Pair.act(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Pair.effect(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Pair.handler(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Pair.mine(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Pair.repoint(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$Pair.setCtxI32(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$Pair.setCtxF64(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$Pair.setCtxBool(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$Pair.setCtxStr(%struct.Store$$Pair* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Pair* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$Pair.updateText(%struct.Store$$Pair* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Pair.update(%struct.Store$$Pair* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Pair$i32.make(%struct.Cells$$Pair$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Pair$i32.update(%struct.Cells$$Pair$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Pair$f64.make(%struct.Cells$$Pair$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Pair$f64.update(%struct.Cells$$Pair$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Pair$bool.make(%struct.Cells$$Pair$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Pair* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Pair$bool.update(%struct.Cells$$Pair$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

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

define internal void @Step.constructor(%struct.Step* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %up) #0 {
entry:
  %0 = getelementptr inbounds %struct.Step, %struct.Step* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !5
  %1 = getelementptr inbounds %struct.Step, %struct.Step* %this, i32 0, i32 0
  store %struct.Ref$i32* %up, %struct.Ref$i32** %1, align 8, !tbaa !6
  ret void
}

define internal void @App.constructor(%struct.App* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 96)
  %1 = bitcast i8* %0 to %struct.Store$$Step*
  %2 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$Step.constructor(%struct.Store$$Step* %1, %struct.Rt* %rt, i32 %2)
  %3 = getelementptr inbounds %struct.App, %struct.App* %this, i32 0, i32 0
  store %struct.Store$$Step* %1, %struct.Store$$Step** %3, align 8, !tbaa !8
  ret void
}

define hidden noundef zeroext i1 @updateStep(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %app.addr = alloca %struct.App*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %2 = bitcast i8* %1 to %struct.App**
  %3 = getelementptr inbounds %struct.App*, %struct.App** %2, i64 0
  %4 = load %struct.App*, %struct.App** %3, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  store %struct.App* %4, %struct.App** %app.addr, align 8
  %5 = load %struct.App*, %struct.App** %app.addr, align 8
  %6 = icmp eq %struct.App* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.App*, %struct.App** %app.addr, align 8
  %8 = getelementptr inbounds %struct.App, %struct.App* %7, i32 0, i32 0
  %9 = load %struct.Store$$Step*, %struct.Store$$Step** %8, align 8, !tbaa !8
  %10 = call i1 @nish.Store$$Step.update(%struct.Store$$Step* %9, i32 %n)
  br label %cond.end

cond.end:
  %11 = phi i1 [ false, %cond.true ], [ %10, %cond.false ]
  ret i1 %11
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

define hidden noundef i32 @next(%struct.Step* noundef nonnull align 8 dereferenceable(16) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !5
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 1
  store i32 %2, i32* %3, align 4, !tbaa !5
  %4 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 0
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !6
  %6 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %5)
  %7 = tail call i32 @bump(i32 %6)
  ret i32 %7
}

define hidden void @see(%struct.Step* noundef nonnull align 8 dereferenceable(16) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 0
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !6
  %2 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %1)
  %3 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !5
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Step, %struct.Step* %c, i32 0, i32 1
  store i32 %5, i32* %6, align 4, !tbaa !5
  ret void
}

define internal void @Pair.constructor(%struct.Pair* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %up, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %shared) #0 {
entry:
  %0 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 2
  store i32 0, i32* %0, align 4, !tbaa !21
  %1 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 0
  store %struct.Ref$i32* %up, %struct.Ref$i32** %1, align 8, !tbaa !22
  %2 = getelementptr inbounds %struct.Pair, %struct.Pair* %this, i32 0, i32 1
  store %struct.Ref$i32* %shared, %struct.Ref$i32** %2, align 8, !tbaa !23
  ret void
}

define internal void @PairApp.constructor(%struct.PairApp* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 96)
  %1 = bitcast i8* %0 to %struct.Store$$Pair*
  %2 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 2)
  call void @nish.Store$$Pair.constructor(%struct.Store$$Pair* %1, %struct.Rt* %rt, i32 %2)
  %3 = getelementptr inbounds %struct.PairApp, %struct.PairApp* %this, i32 0, i32 0
  store %struct.Store$$Pair* %1, %struct.Store$$Pair** %3, align 8, !tbaa !25
  ret void
}

define hidden noundef zeroext i1 @updatePair(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %app.addr = alloca %struct.PairApp*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PAIR_APP, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %2 = bitcast i8* %1 to %struct.PairApp**
  %3 = getelementptr inbounds %struct.PairApp*, %struct.PairApp** %2, i64 0
  %4 = load %struct.PairApp*, %struct.PairApp** %3, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  store %struct.PairApp* %4, %struct.PairApp** %app.addr, align 8
  %5 = load %struct.PairApp*, %struct.PairApp** %app.addr, align 8
  %6 = icmp eq %struct.PairApp* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.PairApp*, %struct.PairApp** %app.addr, align 8
  %8 = getelementptr inbounds %struct.PairApp, %struct.PairApp* %7, i32 0, i32 0
  %9 = load %struct.Store$$Pair*, %struct.Store$$Pair** %8, align 8, !tbaa !25
  %10 = call i1 @nish.Store$$Pair.update(%struct.Store$$Pair* %9, i32 %n)
  br label %cond.end

cond.end:
  %11 = phi i1 [ false, %cond.true ], [ %10, %cond.false ]
  ret i1 %11
}

define hidden noundef i32 @nextPair(%struct.Pair* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %v.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 2
  %1 = load i32, i32* %0, align 4, !tbaa !21
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 2
  store i32 %2, i32* %3, align 4, !tbaa !21
  %4 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 0
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !22
  %6 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %5)
  store i32 %6, i32* %v.addr, align 4
  %7 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 1
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !23
  %9 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %8)
  %10 = and i32 %9, 1
  %11 = icmp eq i32 %10, 0
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load i32, i32* %v.addr, align 4
  br label %cond.end

cond.false:
  %13 = load i32, i32* %v.addr, align 4
  %14 = call i32 @bump(i32 %13)
  br label %cond.end

cond.end:
  %15 = phi i32 [ %12, %cond.true ], [ %14, %cond.false ]
  ret i32 %15
}

define hidden void @seePair(%struct.Pair* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %0 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 0
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %1)
  %3 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 2
  %4 = load i32, i32* %3, align 4, !tbaa !21
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Pair, %struct.Pair* %c, i32 0, i32 2
  store i32 %5, i32* %6, align 4, !tbaa !21
  ret void
}

define internal void @sharedSignal(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.PairApp*, align 8
  %root.addr = alloca %struct.Signal$i32*, align 8
  %shared.addr = alloca %struct.Signal$i32*, align 8
  %pairs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %end.addr = alloca %struct.Ref$i32*, align 8
  %i.addr = alloca i32, align 4
  %c.addr = alloca %struct.Pair*, align 8
  %last.addr = alloca %struct.Pair*, align 8
  %twice.addr = alloca i32, align 4
  %c.addr.1 = alloca %struct.Pair*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.PairApp*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @PairApp.constructor(%struct.PairApp* %3, %struct.Rt* %4)
  store %struct.PairApp* %3, %struct.PairApp** %app.addr, align 8
  %5 = load %struct.PairApp*, %struct.PairApp** %app.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PAIR_APP, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %8 = bitcast i8* %7 to %struct.PairApp**
  %9 = getelementptr inbounds %struct.PairApp*, %struct.PairApp** %8, i64 0
  store %struct.PairApp* %5, %struct.PairApp** %9, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %10, i32 0)
  store %struct.Signal$i32* %11, %struct.Signal$i32** %root.addr, align 8
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %12, i32 0)
  store %struct.Signal$i32* %13, %struct.Signal$i32** %shared.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !12, !noalias !13, !tbaa !27
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %pairs.addr, align 8
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %root.addr, align 8
  %18 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %17, i32 0, i32 0
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %18, align 8, !tbaa !29
  store %struct.Ref$i32* %19, %struct.Ref$i32** %end.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, 50000
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.Pair*
  %24 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %shared.addr, align 8
  %26 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %25, i32 0, i32 0
  %27 = load %struct.Ref$i32*, %struct.Ref$i32** %26, align 8, !tbaa !29
  call void @Pair.constructor(%struct.Pair* %23, %struct.Ref$i32* %24, %struct.Ref$i32* %27)
  store %struct.Pair* %23, %struct.Pair** %c.addr, align 8
  %28 = load %struct.nish_array*, %struct.nish_array** %pairs.addr, align 8
  %29 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !12, !noalias !13, !tbaa !27
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %28, i64 8)
  br label %push.store

push.store:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %37 = bitcast i8* %36 to %struct.Pair**
  %38 = getelementptr inbounds %struct.Pair*, %struct.Pair** %37, i64 %31
  store %struct.Pair* %29, %struct.Pair** %38, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %40 = trunc i64 %39 to i32
  %41 = load %struct.PairApp*, %struct.PairApp** %app.addr, align 8
  %42 = getelementptr inbounds %struct.PairApp, %struct.PairApp* %41, i32 0, i32 0
  %43 = load %struct.Store$$Pair*, %struct.Store$$Pair** %42, align 8, !tbaa !25
  %44 = load %struct.Pair*, %struct.Pair** %c.addr, align 8
  %45 = call %struct.Ref$i32* @nish.Store$$Pair.computedI32(%struct.Store$$Pair* %43, %struct.Pair* %44, i32 1)
  store %struct.Ref$i32* %45, %struct.Ref$i32** %end.addr, align 8
  %46 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %47 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %46)
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.Pair*
  %52 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %53 = load %struct.Signal$i32*, %struct.Signal$i32** %shared.addr, align 8
  %54 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %53, i32 0, i32 0
  %55 = load %struct.Ref$i32*, %struct.Ref$i32** %54, align 8, !tbaa !29
  call void @Pair.constructor(%struct.Pair* %51, %struct.Ref$i32* %52, %struct.Ref$i32* %55)
  store %struct.Pair* %51, %struct.Pair** %last.addr, align 8
  %56 = load %struct.PairApp*, %struct.PairApp** %app.addr, align 8
  %57 = getelementptr inbounds %struct.PairApp, %struct.PairApp* %56, i32 0, i32 0
  %58 = load %struct.Store$$Pair*, %struct.Store$$Pair** %57, align 8, !tbaa !25
  %59 = load %struct.Pair*, %struct.Pair** %last.addr, align 8
  %60 = call %struct.Effect* @nish.Store$$Pair.effect(%struct.Store$$Pair* %58, %struct.Pair* %59, i32 1)
  %61 = load %struct.Signal$i32*, %struct.Signal$i32** %shared.addr, align 8
  %62 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %61, i32 1)
  %63 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %64 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %63)
  %65 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [60 x i8] }* @.str.0 to i8*), i32 %64, i32 50000)
  %66 = load %struct.Pair*, %struct.Pair** %last.addr, align 8
  %67 = getelementptr inbounds %struct.Pair, %struct.Pair* %66, i32 0, i32 2
  %68 = load i32, i32* %67, align 4, !tbaa !21
  %69 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i32 %68, i32 2)
  store i32 0, i32* %twice.addr, align 4
  %70 = load %struct.nish_array*, %struct.nish_array** %pairs.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %71 = load i64, i64* %forof.idx, align 8
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %74 = icmp ult i64 %71, %73
  br i1 %74, label %forof.body, label %forof.end

forof.body:
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %77 = bitcast i8* %76 to %struct.Pair**
  %78 = getelementptr inbounds %struct.Pair*, %struct.Pair** %77, i64 %71
  %79 = load %struct.Pair*, %struct.Pair** %78, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  store %struct.Pair* %79, %struct.Pair** %c.addr.1, align 8
  %80 = load %struct.Pair*, %struct.Pair** %c.addr.1, align 8
  %81 = getelementptr inbounds %struct.Pair, %struct.Pair* %80, i32 0, i32 2
  %82 = load i32, i32* %81, align 4, !tbaa !21
  %83 = icmp eq i32 %82, 2
  br i1 %83, label %if.then, label %if.end

if.then:
  %84 = load i32, i32* %twice.addr, align 4
  %85 = call i32 @bump(i32 %84)
  store i32 %85, i32* %twice.addr, align 4
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %86 = load i64, i64* %forof.idx, align 8
  %87 = add i64 %86, 1
  store i64 %87, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %88 = load i32, i32* %twice.addr, align 4
  %89 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.2 to i8*), i32 %88, i32 50000)
  %90 = load %struct.Signal$i32*, %struct.Signal$i32** %shared.addr, align 8
  %91 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %90, i32 3)
  %92 = load %struct.Pair*, %struct.Pair** %last.addr, align 8
  %93 = getelementptr inbounds %struct.Pair, %struct.Pair* %92, i32 0, i32 2
  %94 = load i32, i32* %93, align 4, !tbaa !21
  %95 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.3 to i8*), i32 %94, i32 2)
  ret void
}

define internal noundef i32 @ran(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %steps, i32 noundef %want) #3 {
entry:
  %n.addr = alloca i32, align 4
  %s.addr = alloca %struct.Step*, align 8
  %forof.idx = alloca i64, align 8
  store i32 0, i32* %n.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %steps, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %steps, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %6 = bitcast i8* %5 to %struct.Step**
  %7 = getelementptr inbounds %struct.Step*, %struct.Step** %6, i64 %0
  %8 = load %struct.Step*, %struct.Step** %7, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  store %struct.Step* %8, %struct.Step** %s.addr, align 8
  %9 = load %struct.Step*, %struct.Step** %s.addr, align 8
  %10 = getelementptr inbounds %struct.Step, %struct.Step* %9, i32 0, i32 1
  %11 = load i32, i32* %10, align 4, !tbaa !5
  %12 = icmp eq i32 %11, %want
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load i32, i32* %n.addr, align 4
  %14 = call i32 @bump(i32 %13)
  store i32 %14, i32* %n.addr, align 4
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %15 = load i64, i64* %forof.idx, align 8
  %16 = add i64 %15, 1
  store i64 %16, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %17 = load i32, i32* %n.addr, align 4
  ret i32 %17
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %app.addr = alloca %struct.App*, align 8
  %root.addr = alloca %struct.Signal$i32*, align 8
  %steps.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %end.addr = alloca %struct.Ref$i32*, align 8
  %i.addr = alloca i32, align 4
  %c.addr = alloca %struct.Step*, align 8
  %last.addr = alloca %struct.Step*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*))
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
  %7 = load i8*, i8** %6, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %8 = bitcast i8* %7 to %struct.App**
  %9 = getelementptr inbounds %struct.App*, %struct.App** %8, i64 0
  store %struct.App* %5, %struct.App** %9, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %10, i32 0)
  store %struct.Signal$i32* %11, %struct.Signal$i32** %root.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !12, !noalias !13, !tbaa !27
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %steps.addr, align 8
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %root.addr, align 8
  %16 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %15, i32 0, i32 0
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %16, align 8, !tbaa !29
  store %struct.Ref$i32* %17, %struct.Ref$i32** %end.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 10000
  br i1 %19, label %for.body, label %for.end

for.body:
  %20 = call i8* @nish_alloc_struct(i64 16)
  %21 = bitcast i8* %20 to %struct.Step*
  %22 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  call void @Step.constructor(%struct.Step* %21, %struct.Ref$i32* %22)
  store %struct.Step* %21, %struct.Step** %c.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %24 = load %struct.Step*, %struct.Step** %c.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !12, !noalias !13, !tbaa !27
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %32 = bitcast i8* %31 to %struct.Step**
  %33 = getelementptr inbounds %struct.Step*, %struct.Step** %32, i64 %26
  store %struct.Step* %24, %struct.Step** %33, align 8, !alias.scope !13, !noalias !12, !tbaa !19
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !12, !noalias !13, !tbaa !26
  %35 = trunc i64 %34 to i32
  %36 = load %struct.App*, %struct.App** %app.addr, align 8
  %37 = getelementptr inbounds %struct.App, %struct.App* %36, i32 0, i32 0
  %38 = load %struct.Store$$Step*, %struct.Store$$Step** %37, align 8, !tbaa !8
  %39 = load %struct.Step*, %struct.Step** %c.addr, align 8
  %40 = call %struct.Ref$i32* @nish.Store$$Step.computedI32(%struct.Store$$Step* %38, %struct.Step* %39, i32 1)
  store %struct.Ref$i32* %40, %struct.Ref$i32** %end.addr, align 8
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %44 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %45 = call i32 @ran(%struct.nish_array* %44, i32 0)
  %46 = call i1 @nish.Suite.eqI32(%struct.Suite* %43, i8* bitcast ({ i64, [33 x i8] }* @.str.5 to i8*), i32 %45, i32 10000)
  %47 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %48 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %49 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %48)
  %50 = call i1 @nish.Suite.eqI32(%struct.Suite* %47, i8* bitcast ({ i64, [58 x i8] }* @.str.6 to i8*), i32 %49, i32 10000)
  %51 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %53 = call i32 @ran(%struct.nish_array* %52, i32 1)
  %54 = call i1 @nish.Suite.eqI32(%struct.Suite* %51, i8* bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), i32 %53, i32 10000)
  %55 = load %struct.Signal$i32*, %struct.Signal$i32** %root.addr, align 8
  %56 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %55, i32 1)
  %57 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %58 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %59 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %58)
  %60 = add nsw i32 10000, 1
  %61 = call i1 @nish.Suite.eqI32(%struct.Suite* %57, i8* bitcast ({ i64, [28 x i8] }* @.str.8 to i8*), i32 %59, i32 %60)
  %62 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %63 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %64 = call i32 @ran(%struct.nish_array* %63, i32 2)
  %65 = call i1 @nish.Suite.eqI32(%struct.Suite* %62, i8* bitcast ({ i64, [24 x i8] }* @.str.9 to i8*), i32 %64, i32 10000)
  %66 = call i8* @nish_alloc_struct(i64 16)
  %67 = bitcast i8* %66 to %struct.Step*
  %68 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  call void @Step.constructor(%struct.Step* %67, %struct.Ref$i32* %68)
  store %struct.Step* %67, %struct.Step** %last.addr, align 8
  %69 = load %struct.App*, %struct.App** %app.addr, align 8
  %70 = getelementptr inbounds %struct.App, %struct.App* %69, i32 0, i32 0
  %71 = load %struct.Store$$Step*, %struct.Store$$Step** %70, align 8, !tbaa !8
  %72 = load %struct.Step*, %struct.Step** %last.addr, align 8
  %73 = call %struct.Effect* @nish.Store$$Step.effect(%struct.Store$$Step* %71, %struct.Step* %72, i32 1)
  store %struct.Effect* %73, %struct.Effect** %e.addr, align 8
  %74 = load %struct.Signal$i32*, %struct.Signal$i32** %root.addr, align 8
  %75 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %74, i32 2)
  %76 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %77 = load %struct.Step*, %struct.Step** %last.addr, align 8
  %78 = getelementptr inbounds %struct.Step, %struct.Step* %77, i32 0, i32 1
  %79 = load i32, i32* %78, align 4, !tbaa !5
  %80 = call i1 @nish.Suite.eqI32(%struct.Suite* %76, i8* bitcast ({ i64, [36 x i8] }* @.str.10 to i8*), i32 %79, i32 2)
  %81 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %82 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %83 = call i32 @ran(%struct.nish_array* %82, i32 3)
  %84 = call i1 @nish.Suite.eqI32(%struct.Suite* %81, i8* bitcast ({ i64, [33 x i8] }* @.str.11 to i8*), i32 %83, i32 10000)
  %85 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %86 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %87 = call i1 @nish.Effect.dispose(%struct.Effect* %86)
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %85, i8* bitcast ({ i64, [45 x i8] }* @.str.12 to i8*), i1 %87)
  %89 = load %struct.Signal$i32*, %struct.Signal$i32** %root.addr, align 8
  %90 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %89, i32 3)
  %91 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %92 = load %struct.nish_array*, %struct.nish_array** %steps.addr, align 8
  %93 = call i32 @ran(%struct.nish_array* %92, i32 3)
  %94 = call i1 @nish.Suite.eqI32(%struct.Suite* %91, i8* bitcast ({ i64, [33 x i8] }* @.str.13 to i8*), i32 %93, i32 10000)
  %95 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %96 = load %struct.Ref$i32*, %struct.Ref$i32** %end.addr, align 8
  %97 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %96)
  %98 = add nsw i32 10000, 3
  %99 = call i1 @nish.Suite.eqI32(%struct.Suite* %95, i8* bitcast ({ i64, [28 x i8] }* @.str.14 to i8*), i32 %97, i32 %98)
  %100 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sharedSignal(%struct.Suite* %100)
  %101 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %102 = call i32 @nish.Suite.done(%struct.Suite* %101)
  ret i32 %102
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!30, !31, !32, !33, !34}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Step", !2, i64 0, !3, i64 8}
!5 = !{!4, !3, i64 8}
!6 = !{!4, !2, i64 0}
!7 = !{!"App", !2, i64 0}
!8 = !{!7, !2, i64 0}
!9 = !{!"nish array"}
!10 = !{!"header", !9}
!11 = !{!"elements", !9}
!12 = !{!10}
!13 = !{!11}
!14 = !{!"header i64", !1, i64 0}
!15 = !{!"header ptr", !1, i64 0}
!16 = !{!"array header", !14, i64 0, !14, i64 8, !15, i64 16}
!17 = !{!16, !15, i64 16}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"Pair", !2, i64 0, !2, i64 8, !3, i64 16}
!21 = !{!20, !3, i64 16}
!22 = !{!20, !2, i64 0}
!23 = !{!20, !2, i64 8}
!24 = !{!"PairApp", !2, i64 0}
!25 = !{!24, !2, i64 0}
!26 = !{!16, !14, i64 0}
!27 = !{!16, !14, i64 8}
!28 = !{!"Signal$i32", !2, i64 0}
!29 = !{!28, !2, i64 0}
!30 = !{i32 8, !"cf-protection-branch", i32 1}
!31 = !{i32 8, !"cf-protection-return", i32 1}
!32 = !{i32 8, !"branch-target-enforcement", i32 1}
!33 = !{i32 8, !"sign-return-address", i32 1}
!34 = !{i32 4, !"probe-stack", !"inline-asm"}
