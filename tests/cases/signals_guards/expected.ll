%struct.Cx = type { %struct.Rt*, %struct.Store$$Cx*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$bool*, %struct.Ref$i32*, %struct.Effect*, %struct.Scope*, i32, i32, i1 }
%struct.Doc = type { %struct.Text*, %struct.Ref$$TextBuf*, i32 }
%struct.Line = type { %struct.Signal$i32*, %struct.Ref$$TextBuf*, i32 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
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
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Store$$Doc = type { %struct.Rt*, i32, %struct.Cells$$Doc$i32*, %struct.Cells$$Doc$f64*, %struct.Cells$$Doc$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Doc$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Doc$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Doc$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Line = type { %struct.Rt*, i32, %struct.Cells$$Line$i32*, %struct.Cells$$Line$f64*, %struct.Cells$$Line$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Line$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Line$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Line$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORE.data = global [1 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Cx*]* @nish_storage_0_STORE.data to i8*) }, align 8
@nish_storage_0_DOCS.data = global [1 x %struct.Store$$Doc*] zeroinitializer, align 16
@nish_storage_0_DOCS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Doc*]* @nish_storage_0_DOCS.data to i8*) }, align 8
@nish_storage_0_LINES.data = global [1 x %struct.Store$$Line*] zeroinitializer, align 16
@nish_storage_0_LINES = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Line*]* @nish_storage_0_LINES.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"an effect that frees what it read last leaves the others alone\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"a scope still frees its first after its middle and last are gone\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"an equal computed runs none of its two readers\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a splice that only cuts the end is a change\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a computed may not enter a scope\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nor leave one\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"a computed made inside one takes no other computed's place\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nor a text any other text's\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"8\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"nor the bytes of one that is up to date\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"nor a handler any other handler's\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"and an effect made there never runs, and frees nothing\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"store 0 is nobody's, so it makes nothing live\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and its handlers do not fire\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a scope is entered again once it was left\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"leaving the outer scope passes over a disposed inner one\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a handler that ends leaves the scope it entered\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"a computed nobody reads lets go of what it read, and derives anew\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"an inner end leaves the outer batch open\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the outer end runs it\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a text that became its own beginning is a change\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"and so is another text of its length\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"x=\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"f64 writes after what is there\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"x=1.5\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"byte reads 0 past the end, where an older text was longer\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a signal an effect peeks at does not run it\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nor does a computed\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and a peek is up to date\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a computed that read in another order still follows both\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and so does an effect\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"down to the last it read\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a signal in a freed one's place has none of its readers\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"an effect freed while it waits does not run\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a store updates no node of another store\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and it did not run\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"signals_guards\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(104)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(104), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Store$$Doc.constructor(%struct.Store$$Doc* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Doc.node(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Doc.computedI32(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Doc.computedF64(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Doc.computedBool(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Doc.computedStr(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Doc.spareText(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Doc.act(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Doc.effect(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Doc.handler(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Doc.mine(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Doc.repoint(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Doc* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Doc.setCtxI32(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Doc.setCtxF64(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Doc.setCtxBool(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Doc.setCtxStr(%struct.Store$$Doc* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Doc* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Doc.updateText(%struct.Store$$Doc* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Doc.update(%struct.Store$$Doc* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Doc$i32.make(%struct.Cells$$Doc$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Doc$i32.update(%struct.Cells$$Doc$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Doc$f64.make(%struct.Cells$$Doc$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Doc$f64.update(%struct.Cells$$Doc$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Doc$bool.make(%struct.Cells$$Doc$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Doc* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Doc$bool.update(%struct.Cells$$Doc$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Store$$Line.constructor(%struct.Store$$Line* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Line.node(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Line.computedI32(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Line.computedF64(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Line.computedBool(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Line.computedStr(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Line.spareText(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Line.act(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Line.effect(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Line.handler(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Line.mine(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Line.repoint(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Line* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Line.setCtxI32(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Line.setCtxF64(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Line.setCtxBool(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Line.setCtxStr(%struct.Store$$Line* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Line* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Line.updateText(%struct.Store$$Line* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Line.update(%struct.Store$$Line* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Line$i32.make(%struct.Cells$$Line$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Line$i32.update(%struct.Cells$$Line$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Line$f64.make(%struct.Cells$$Line$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Line$f64.update(%struct.Cells$$Line$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Line$bool.make(%struct.Cells$$Line$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Line* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Line$bool.update(%struct.Cells$$Line$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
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

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(104) nocapture %this) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %nil.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store %struct.Effect* null, %struct.Effect** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 10
  store %struct.Scope* null, %struct.Scope** %2, align 8, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 11
  store i32 0, i32* %3, align 4, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 12
  store i32 0, i32* %4, align 4, !tbaa !21
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 13
  store i1 false, i1* %5, align 1, !tbaa !22
  %6 = call i8* @nish_alloc_struct(i64 288)
  %7 = bitcast i8* %6 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %7)
  store %struct.Rt* %7, %struct.Rt** %rt.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 96)
  %9 = bitcast i8* %8 to %struct.Store$$Cx*
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %12 = call i32 @nish.Rt.addStore(%struct.Rt* %11, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %9, %struct.Rt* %10, i32 %12)
  store %struct.Store$$Cx* %9, %struct.Store$$Cx** %s.addr, align 8
  %13 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = bitcast i8* %15 to %struct.Store$$Cx**
  %17 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %16, i64 0
  store %struct.Store$$Cx* %13, %struct.Store$$Cx** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %18 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %18, %struct.Rt** %19, align 8, !tbaa !23
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Store$$Cx* %20, %struct.Store$$Cx** %21, align 8, !tbaa !24
  store i32 0, i32* %nil.addr, align 4
  %22 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %23 = load i32, i32* %nil.addr, align 4
  %24 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %22, i32 %23)
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$i32* %24, %struct.Signal$i32** %25, align 8, !tbaa !25
  %26 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %27 = load i32, i32* %nil.addr, align 4
  %28 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %26, i32 %27)
  %29 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$i32* %28, %struct.Signal$i32** %29, align 8, !tbaa !26
  %30 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %31 = load i32, i32* %nil.addr, align 4
  %32 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %30, i32 %31)
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Signal$i32* %32, %struct.Signal$i32** %33, align 8, !tbaa !27
  %34 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %35 = load i32, i32* %nil.addr, align 4
  %36 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %34, i32 %35)
  %37 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Signal$i32* %36, %struct.Signal$i32** %37, align 8, !tbaa !28
  %38 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %39 = load i32, i32* %nil.addr, align 4
  %40 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %38, i32 %39)
  %41 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Signal$i32* %40, %struct.Signal$i32** %41, align 8, !tbaa !29
  %42 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %43 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %42, i1 false)
  %44 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store %struct.Signal$bool* %43, %struct.Signal$bool** %44, align 8, !tbaa !30
  ret void
}

define hidden noundef i32 @readA(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %1 = load i32, i32* %0, align 4, !tbaa !21
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %2, i32* %3, align 4, !tbaa !21
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %4, align 8, !tbaa !25
  %6 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %5)
  ret i32 %6
}

define hidden noundef i32 @parity(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !25
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = and i32 %2, 1
  ret i32 %3
}

define hidden void @writeA(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !25
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @nothing(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !26
  %2 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @count(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #2 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %1 = load i32, i32* %0, align 4, !tbaa !20
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %2, i32* %3, align 4, !tbaa !20
  ret void
}

define hidden void @onZ(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %4 = load i32, i32* %3, align 4, !tbaa !20
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %5, i32* %6, align 4, !tbaa !20
  ret void
}

define hidden void @onMany(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !29
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !28
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !26
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %10 = load %struct.Signal$bool*, %struct.Signal$bool** %9, align 8, !tbaa !30
  %11 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %10)
  ret void
}

define hidden void @freesM(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !25
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !27
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !27
  %8 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %7)
  ret void
}

define internal void @freedInside() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %two.addr = alloca %struct.Effect*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 2)
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 1
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !24
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %9, %struct.Cx* %10, i32 3)
  store %struct.Effect* %11, %struct.Effect** %two.addr, align 8
  %12 = load %struct.Effect*, %struct.Effect** %two.addr, align 8
  %13 = call i1 @nish.Effect.dispose(%struct.Effect* %12)
  %14 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %14, i32 0, i32 1
  %16 = load %struct.Store$$Cx*, %struct.Store$$Cx** %15, align 8, !tbaa !24
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %16, %struct.Cx* %17, i32 2)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 1
  %21 = load %struct.Store$$Cx*, %struct.Store$$Cx** %20, align 8, !tbaa !24
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %21, %struct.Cx* %22, i32 4)
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 11
  store i32 0, i32* %25, align 4, !tbaa !20
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 6
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %27, align 8, !tbaa !29
  %29 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %28, i32 1)
  %30 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 11
  %32 = load i32, i32* %31, align 4, !tbaa !20
  %33 = icmp eq i32 %32, 2
  call void @expect(i8* bitcast ({ i64, [63 x i8] }* @.str.0 to i8*), i1 %33)
  ret void
}

define internal void @scopeOrder() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %Cx.obj = alloca %struct.Cx, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %a.addr = alloca %struct.Signal$i32*, align 8
  %b.addr = alloca %struct.Signal$i32*, align 8
  %d.addr = alloca %struct.Signal$i32*, align 8
  call void @Cx.constructor(%struct.Cx* %Cx.obj)
  store %struct.Cx* %Cx.obj, %struct.Cx** %c.addr, align 8
  %0 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %2)
  store %struct.Scope* %Scope.obj, %struct.Scope** %s.addr, align 8
  %3 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %4 = call i1 @nish.Scope.enter(%struct.Scope* %3)
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %5, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !23
  %8 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %7, i32 1)
  store %struct.Signal$i32* %8, %struct.Signal$i32** %a.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 0
  %11 = load %struct.Rt*, %struct.Rt** %10, align 8, !tbaa !23
  %12 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %11, i32 2)
  store %struct.Signal$i32* %12, %struct.Signal$i32** %b.addr, align 8
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 0
  %15 = load %struct.Rt*, %struct.Rt** %14, align 8, !tbaa !23
  %16 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %15, i32 3)
  store %struct.Signal$i32* %16, %struct.Signal$i32** %d.addr, align 8
  %17 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %18 = call i1 @nish.Scope.leave(%struct.Scope* %17)
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %b.addr, align 8
  %20 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %19)
  %21 = load %struct.Signal$i32*, %struct.Signal$i32** %d.addr, align 8
  %22 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %21)
  %23 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %24 = call i1 @nish.Scope.dispose(%struct.Scope* %23)
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %a.addr, align 8
  %26 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %25, i32 0, i32 0
  %27 = load %struct.Ref$i32*, %struct.Ref$i32** %26, align 8, !tbaa !32
  %28 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %27)
  %29 = xor i1 %28, true
  call void @expect(i8* bitcast ({ i64, [65 x i8] }* @.str.1 to i8*), i1 %29)
  ret void
}

define hidden void @onNum(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !17
  store %struct.Ref$i32* %1, %struct.Ref$i32** %r.addr, align 8
  %2 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %3 = icmp ne %struct.Ref$i32* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %5 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %7 = load i32, i32* %6, align 4, !tbaa !20
  %8 = call i32 @bump(i32 %7)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %8, i32* %9, align 4, !tbaa !20
  br label %if.end

if.end:
  ret void
}

define internal void @equalStops() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !25
  %5 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %4, i32 1)
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 1
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !24
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %9, %struct.Cx* %10, i32 2)
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %6, i32 0, i32 8
  store %struct.Ref$i32* %11, %struct.Ref$i32** %12, align 8, !tbaa !17
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 1
  %15 = load %struct.Store$$Cx*, %struct.Store$$Cx** %14, align 8, !tbaa !24
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %15, %struct.Cx* %16, i32 5)
  %18 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %18, i32 0, i32 1
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %19, align 8, !tbaa !24
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %20, %struct.Cx* %21, i32 5)
  %23 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %24 = getelementptr inbounds %struct.Cx, %struct.Cx* %23, i32 0, i32 2
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %24, align 8, !tbaa !25
  %26 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %25, i32 3)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 11
  %29 = load i32, i32* %28, align 4, !tbaa !20
  %30 = icmp eq i32 %29, 2
  call void @expect(i8* bitcast ({ i64, [47 x i8] }* @.str.2 to i8*), i1 %30)
  ret void
}

define internal void @Doc.constructor(%struct.Doc* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Text* noundef nonnull align 8 dereferenceable(16) %text) #2 {
entry:
  %0 = getelementptr inbounds %struct.Doc, %struct.Doc* %this, i32 0, i32 1
  store %struct.Ref$$TextBuf* null, %struct.Ref$$TextBuf** %0, align 8, !tbaa !34
  %1 = getelementptr inbounds %struct.Doc, %struct.Doc* %this, i32 0, i32 2
  store i32 0, i32* %1, align 4, !tbaa !35
  %2 = getelementptr inbounds %struct.Doc, %struct.Doc* %this, i32 0, i32 0
  store %struct.Text* %text, %struct.Text** %2, align 8, !tbaa !36
  ret void
}

define hidden noundef zeroext i1 @updateDoc(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Doc*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_DOCS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Doc**
  %3 = getelementptr inbounds %struct.Store$$Doc*, %struct.Store$$Doc** %2, i64 0
  %4 = load %struct.Store$$Doc*, %struct.Store$$Doc** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Doc* %4, %struct.Store$$Doc** %s.addr, align 8
  %5 = load %struct.Store$$Doc*, %struct.Store$$Doc** %s.addr, align 8
  %6 = icmp eq %struct.Store$$Doc* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.Store$$Doc*, %struct.Store$$Doc** %s.addr, align 8
  %8 = call i1 @nish.Store$$Doc.update(%struct.Store$$Doc* %7, i32 %n)
  br label %cond.end

cond.end:
  %9 = phi i1 [ false, %cond.true ], [ %8, %cond.false ]
  ret i1 %9
}

define hidden void @onDoc(%struct.Doc* noundef nonnull align 8 dereferenceable(24) nocapture %d) #0 {
entry:
  %0 = getelementptr inbounds %struct.Doc, %struct.Doc* %d, i32 0, i32 0
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !36
  %2 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %1)
  %3 = getelementptr inbounds %struct.Doc, %struct.Doc* %d, i32 0, i32 2
  %4 = load i32, i32* %3, align 4, !tbaa !35
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Doc, %struct.Doc* %d, i32 0, i32 2
  store i32 %5, i32* %6, align 4, !tbaa !35
  ret void
}

define internal void @cutTail() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Doc*, align 8
  %d.addr = alloca %struct.Doc*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Doc*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 2)
  call void @nish.Store$$Doc.constructor(%struct.Store$$Doc* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Doc* %3, %struct.Store$$Doc** %s.addr, align 8
  %7 = load %struct.Store$$Doc*, %struct.Store$$Doc** %s.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_DOCS, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Doc**
  %11 = getelementptr inbounds %struct.Store$$Doc*, %struct.Store$$Doc** %10, i64 0
  store %struct.Store$$Doc* %7, %struct.Store$$Doc** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.Doc*
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.Text*
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %15, %struct.Rt* %16, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  call void @Doc.constructor(%struct.Doc* %13, %struct.Text* %15)
  store %struct.Doc* %13, %struct.Doc** %d.addr, align 8
  %17 = load %struct.Store$$Doc*, %struct.Store$$Doc** %s.addr, align 8
  %18 = load %struct.Doc*, %struct.Doc** %d.addr, align 8
  %19 = call %struct.Effect* @nish.Store$$Doc.effect(%struct.Store$$Doc* %17, %struct.Doc* %18, i32 1)
  %20 = load %struct.Doc*, %struct.Doc** %d.addr, align 8
  %21 = getelementptr inbounds %struct.Doc, %struct.Doc* %20, i32 0, i32 0
  %22 = load %struct.Text*, %struct.Text** %21, align 8, !tbaa !36
  %23 = call i1 @nish.Text.splice(%struct.Text* %22, i32 2, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*))
  %24 = load %struct.Doc*, %struct.Doc** %d.addr, align 8
  %25 = getelementptr inbounds %struct.Doc, %struct.Doc* %24, i32 0, i32 2
  %26 = load i32, i32* %25, align 4, !tbaa !35
  %27 = icmp eq i32 %26, 2
  br i1 %27, label %land.rhs, label %land.end

land.rhs:
  %28 = load %struct.Doc*, %struct.Doc** %d.addr, align 8
  %29 = getelementptr inbounds %struct.Doc, %struct.Doc* %28, i32 0, i32 0
  %30 = load %struct.Text*, %struct.Text** %29, align 8, !tbaa !36
  %31 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %30)
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call zeroext i1 @nish_str_eq(i8* %34, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  br label %land.end

land.end:
  %36 = phi i1 [ false, %entry ], [ %35, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.5 to i8*), i1 %36)
  ret void
}

define hidden noundef i32 @entersScope(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %s.addr = alloca %struct.Scope*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %1 = load %struct.Scope*, %struct.Scope** %0, align 8, !tbaa !19
  store %struct.Scope* %1, %struct.Scope** %s.addr, align 8
  %2 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %3 = icmp ne %struct.Scope* %2, null
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %5 = call i1 @nish.Scope.enter(%struct.Scope* %4)
  %6 = xor i1 %5, true
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i1 %7, i1* %8, align 1, !tbaa !22
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !25
  %11 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %10)
  ret i32 %11
}

define hidden noundef i32 @leavesScope(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %s.addr = alloca %struct.Scope*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %1 = load %struct.Scope*, %struct.Scope** %0, align 8, !tbaa !19
  store %struct.Scope* %1, %struct.Scope** %s.addr, align 8
  %2 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %3 = icmp ne %struct.Scope* %2, null
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %5 = call i1 @nish.Scope.leave(%struct.Scope* %4)
  %6 = xor i1 %5, true
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i1 %7, i1* %8, align 1, !tbaa !22
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !25
  %11 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %10)
  ret i32 %11
}

define internal void @scopeInComputed() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.Scope*
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 0
  %6 = load %struct.Rt*, %struct.Rt** %5, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %3, %struct.Rt* %6)
  store %struct.Scope* %3, %struct.Scope** %s.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 10
  store %struct.Scope* %8, %struct.Scope** %9, align 8, !tbaa !19
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !24
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 3)
  %15 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %14)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 13
  %18 = load i1, i1* %17, align 1, !tbaa !22
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*), i1 %18)
  %19 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %20 = call i1 @nish.Scope.enter(%struct.Scope* %19)
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 1
  %23 = load %struct.Store$$Cx*, %struct.Store$$Cx** %22, align 8, !tbaa !24
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %23, %struct.Cx* %24, i32 4)
  %26 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %25)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 13
  %29 = load i1, i1* %28, align 1, !tbaa !22
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %31 = call i1 @nish.Scope.leave(%struct.Scope* %30)
  br label %land.end

land.end:
  %32 = phi i1 [ false, %entry ], [ %31, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*), i1 %32)
  ret void
}

define hidden noundef i32 @ten(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %_c) #1 {
entry:
  ret i32 10
}

define hidden noundef i32 @makesI32(%struct.Cx* noundef nonnull align 8 dereferenceable(104) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !24
  %2 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %1, %struct.Cx* %c, i32 5)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !25
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  ret i32 %5
}

define hidden noundef i32 @makesStr(%struct.Cx* noundef nonnull align 8 dereferenceable(104) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !24
  %2 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %1, %struct.Cx* %c, i32 2)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !25
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  ret i32 %5
}

define hidden void @addsMore(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #2 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %1 = load i32, i32* %0, align 4, !tbaa !21
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %2, i32* %3, align 4, !tbaa !21
  ret void
}

define hidden noundef i32 @makesHandler(%struct.Cx* noundef nonnull align 8 dereferenceable(104) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !24
  %2 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %1, %struct.Cx* %c, i32 6)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !25
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  ret i32 %5
}

define hidden noundef i32 @makesEffect(%struct.Cx* noundef nonnull align 8 dereferenceable(104) %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Store$$Cx*, %struct.Store$$Cx** %0, align 8, !tbaa !24
  %2 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %1, %struct.Cx* %c, i32 1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !25
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  ret i32 %5
}

define internal void @createInComputed() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %first.addr = alloca %struct.Ref$i32*, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %text.addr = alloca %struct.Ref$$TextBuf*, align 8
  %e.addr = alloca %struct.Cx*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %f.addr = alloca %struct.Cx*, align 8
  %free.addr = alloca %struct.Signal$i32*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 1)
  store %struct.Ref$i32* %6, %struct.Ref$i32** %first.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 1
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !24
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %9, %struct.Cx* %10, i32 6)
  %12 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %11)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 2
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !25
  %16 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %15, i32 5)
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %first.addr, align 8
  %18 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %17)
  %19 = icmp eq i32 %18, 5
  call void @expect(i8* bitcast ({ i64, [59 x i8] }* @.str.9 to i8*), i1 %19)
  %20 = call i8* @nish_alloc_struct(i64 104)
  %21 = bitcast i8* %20 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %21)
  store %struct.Cx* %21, %struct.Cx** %d.addr, align 8
  %22 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 2
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %23, align 8, !tbaa !25
  %25 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %24, i32 7)
  %26 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 1
  %28 = load %struct.Store$$Cx*, %struct.Store$$Cx** %27, align 8, !tbaa !24
  %29 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %30 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %28, %struct.Cx* %29, i32 1)
  store %struct.Ref$$TextBuf* %30, %struct.Ref$$TextBuf** %text.addr, align 8
  %31 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %32 = getelementptr inbounds %struct.Cx, %struct.Cx* %31, i32 0, i32 1
  %33 = load %struct.Store$$Cx*, %struct.Store$$Cx** %32, align 8, !tbaa !24
  %34 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %35 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %33, %struct.Cx* %34, i32 7)
  %36 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %35)
  %37 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %38 = getelementptr inbounds %struct.Cx, %struct.Cx* %37, i32 0, i32 2
  %39 = load %struct.Signal$i32*, %struct.Signal$i32** %38, align 8, !tbaa !25
  %40 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %39, i32 8)
  %41 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %text.addr, align 8
  %42 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %41)
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  %46 = call zeroext i1 @nish_str_eq(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.10 to i8*), i1 %46)
  %47 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %48 = getelementptr inbounds %struct.Cx, %struct.Cx* %47, i32 0, i32 1
  %49 = load %struct.Store$$Cx*, %struct.Store$$Cx** %48, align 8, !tbaa !24
  %50 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %51 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %49, %struct.Cx* %50, i32 7)
  %52 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %51)
  %53 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %text.addr, align 8
  %54 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %53)
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  %58 = call zeroext i1 @nish_str_eq(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.12 to i8*), i1 %58)
  %59 = call i8* @nish_alloc_struct(i64 104)
  %60 = bitcast i8* %59 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %60)
  store %struct.Cx* %60, %struct.Cx** %e.addr, align 8
  %61 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 1
  %63 = load %struct.Store$$Cx*, %struct.Store$$Cx** %62, align 8, !tbaa !24
  %64 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %65 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %63, %struct.Cx* %64, i32 1)
  store %struct.Handler* %65, %struct.Handler** %h.addr, align 8
  %66 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %67 = getelementptr inbounds %struct.Cx, %struct.Cx* %66, i32 0, i32 1
  %68 = load %struct.Store$$Cx*, %struct.Store$$Cx** %67, align 8, !tbaa !24
  %69 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %70 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %68, %struct.Cx* %69, i32 8)
  %71 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %70)
  %72 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %73 = call i1 @nish.Handler.fire(%struct.Handler* %72)
  br i1 %73, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %74 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %75 = getelementptr inbounds %struct.Cx, %struct.Cx* %74, i32 0, i32 11
  %76 = load i32, i32* %75, align 4, !tbaa !20
  %77 = icmp eq i32 %76, 1
  br label %land.end.1

land.end.1:
  %78 = phi i1 [ false, %entry ], [ %77, %land.rhs.1 ]
  br i1 %78, label %land.rhs, label %land.end

land.rhs:
  %79 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %80 = getelementptr inbounds %struct.Cx, %struct.Cx* %79, i32 0, i32 12
  %81 = load i32, i32* %80, align 4, !tbaa !21
  %82 = icmp eq i32 %81, 0
  br label %land.end

land.end:
  %83 = phi i1 [ false, %land.end.1 ], [ %82, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*), i1 %83)
  %84 = call i8* @nish_alloc_struct(i64 104)
  %85 = bitcast i8* %84 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %85)
  store %struct.Cx* %85, %struct.Cx** %f.addr, align 8
  %86 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %87 = getelementptr inbounds %struct.Cx, %struct.Cx* %86, i32 0, i32 0
  %88 = load %struct.Rt*, %struct.Rt** %87, align 8, !tbaa !23
  %89 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %88, i32 1)
  store %struct.Signal$i32* %89, %struct.Signal$i32** %free.addr, align 8
  %90 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %91 = getelementptr inbounds %struct.Cx, %struct.Cx* %90, i32 0, i32 1
  %92 = load %struct.Store$$Cx*, %struct.Store$$Cx** %91, align 8, !tbaa !24
  %93 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %94 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %92, %struct.Cx* %93, i32 9)
  store %struct.Ref$i32* %94, %struct.Ref$i32** %r.addr, align 8
  %95 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %96 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %95)
  %97 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %98 = getelementptr inbounds %struct.Cx, %struct.Cx* %97, i32 0, i32 11
  %99 = load i32, i32* %98, align 4, !tbaa !20
  %100 = icmp eq i32 %99, 0
  br i1 %100, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %101 = load %struct.Signal$i32*, %struct.Signal$i32** %free.addr, align 8
  %102 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %101, i32 0, i32 0
  %103 = load %struct.Ref$i32*, %struct.Ref$i32** %102, align 8, !tbaa !32
  %104 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %103)
  br label %land.end.3

land.end.3:
  %105 = phi i1 [ false, %land.end ], [ %104, %land.rhs.3 ]
  br i1 %105, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %106 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %107 = getelementptr inbounds %struct.Cx, %struct.Cx* %106, i32 0, i32 2
  %108 = load %struct.Signal$i32*, %struct.Signal$i32** %107, align 8, !tbaa !25
  %109 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %108, i32 0, i32 0
  %110 = load %struct.Ref$i32*, %struct.Ref$i32** %109, align 8, !tbaa !32
  %111 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %110)
  br label %land.end.2

land.end.2:
  %112 = phi i1 [ false, %land.end.3 ], [ %111, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.14 to i8*), i1 %112)
  ret void
}

define internal void @storeZero() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %Store$$Cx.obj = alloca %struct.Store$$Cx, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !23
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %Store$$Cx.obj, %struct.Rt* %4, i32 0)
  store %struct.Store$$Cx* %Store$$Cx.obj, %struct.Store$$Cx** %s.addr, align 8
  %5 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %5, %struct.Cx* %6, i32 5)
  %8 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %7)
  %9 = xor i1 %8, true
  call void @expect(i8* bitcast ({ i64, [46 x i8] }* @.str.15 to i8*), i1 %9)
  %10 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %10, %struct.Cx* %11, i32 1)
  %13 = call i1 @nish.Handler.fire(%struct.Handler* %12)
  %14 = xor i1 %13, true
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 11
  %17 = load i32, i32* %16, align 4, !tbaa !20
  %18 = icmp eq i32 %17, 0
  br label %land.end

land.end:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.16 to i8*), i1 %19)
  ret void
}

define internal void @scopes() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %Cx.obj = alloca %struct.Cx, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %once.addr = alloca i1, align 1
  %left.addr = alloca i1, align 1
  %a.addr = alloca %struct.Scope*, align 8
  %Scope.obj.1 = alloca %struct.Scope, align 8
  %b.addr = alloca %struct.Scope*, align 8
  %Scope.obj.2 = alloca %struct.Scope, align 8
  %x.addr = alloca %struct.Signal$i32*, align 8
  call void @Cx.constructor(%struct.Cx* %Cx.obj)
  store %struct.Cx* %Cx.obj, %struct.Cx** %c.addr, align 8
  %0 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %2)
  store %struct.Scope* %Scope.obj, %struct.Scope** %s.addr, align 8
  %3 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %4 = call i1 @nish.Scope.enter(%struct.Scope* %3)
  store i1 %4, i1* %once.addr, align 1
  %5 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %6 = call i1 @nish.Scope.leave(%struct.Scope* %5)
  store i1 %6, i1* %left.addr, align 1
  %7 = load i1, i1* %once.addr, align 1
  br i1 %7, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %8 = load i1, i1* %left.addr, align 1
  br label %land.end.2

land.end.2:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs.2 ]
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %11 = call i1 @nish.Scope.enter(%struct.Scope* %10)
  br label %land.end.1

land.end.1:
  %12 = phi i1 [ false, %land.end.2 ], [ %11, %land.rhs.1 ]
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %14 = call i1 @nish.Scope.leave(%struct.Scope* %13)
  br label %land.end

land.end:
  %15 = phi i1 [ false, %land.end.1 ], [ %14, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.17 to i8*), i1 %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 0
  %18 = load %struct.Rt*, %struct.Rt** %17, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.1, %struct.Rt* %18)
  store %struct.Scope* %Scope.obj.1, %struct.Scope** %a.addr, align 8
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 0
  %21 = load %struct.Rt*, %struct.Rt** %20, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.2, %struct.Rt* %21)
  store %struct.Scope* %Scope.obj.2, %struct.Scope** %b.addr, align 8
  %22 = load %struct.Scope*, %struct.Scope** %b.addr, align 8
  %23 = call i1 @nish.Scope.enter(%struct.Scope* %22)
  %24 = load %struct.Scope*, %struct.Scope** %a.addr, align 8
  %25 = call i1 @nish.Scope.enter(%struct.Scope* %24)
  %26 = load %struct.Scope*, %struct.Scope** %a.addr, align 8
  %27 = call i1 @nish.Scope.dispose(%struct.Scope* %26)
  %28 = load %struct.Scope*, %struct.Scope** %b.addr, align 8
  %29 = call i1 @nish.Scope.leave(%struct.Scope* %28)
  %30 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 0
  %32 = load %struct.Rt*, %struct.Rt** %31, align 8, !tbaa !23
  %33 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %32, i32 1)
  store %struct.Signal$i32* %33, %struct.Signal$i32** %x.addr, align 8
  %34 = load %struct.Scope*, %struct.Scope** %b.addr, align 8
  %35 = call i1 @nish.Scope.dispose(%struct.Scope* %34)
  %36 = load %struct.Signal$i32*, %struct.Signal$i32** %x.addr, align 8
  %37 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %36, i32 0, i32 0
  %38 = load %struct.Ref$i32*, %struct.Ref$i32** %37, align 8, !tbaa !32
  %39 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %38)
  call void @expect(i8* bitcast ({ i64, [57 x i8] }* @.str.18 to i8*), i1 %39)
  ret void
}

define hidden void @entersOnly(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #2 {
entry:
  %s.addr = alloca %struct.Scope*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %1 = load %struct.Scope*, %struct.Scope** %0, align 8, !tbaa !19
  store %struct.Scope* %1, %struct.Scope** %s.addr, align 8
  %2 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %3 = icmp ne %struct.Scope* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %5 = call i1 @nish.Scope.enter(%struct.Scope* %4)
  br label %if.end

if.end:
  ret void
}

define internal void @leftOpen() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %s.addr = alloca %struct.Scope*, align 8
  %x.addr = alloca %struct.Signal$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.Scope*
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 0
  %6 = load %struct.Rt*, %struct.Rt** %5, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %3, %struct.Rt* %6)
  store %struct.Scope* %3, %struct.Scope** %s.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 10
  store %struct.Scope* %8, %struct.Scope** %9, align 8, !tbaa !19
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !24
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 7)
  %15 = call i1 @nish.Handler.fire(%struct.Handler* %14)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 0
  %18 = load %struct.Rt*, %struct.Rt** %17, align 8, !tbaa !23
  %19 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %18, i32 1)
  store %struct.Signal$i32* %19, %struct.Signal$i32** %x.addr, align 8
  %20 = load %struct.Scope*, %struct.Scope** %s.addr, align 8
  %21 = call i1 @nish.Scope.dispose(%struct.Scope* %20)
  %22 = load %struct.Signal$i32*, %struct.Signal$i32** %x.addr, align 8
  %23 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %22, i32 0, i32 0
  %24 = load %struct.Ref$i32*, %struct.Ref$i32** %23, align 8, !tbaa !32
  %25 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %24)
  call void @expect(i8* bitcast ({ i64, [48 x i8] }* @.str.19 to i8*), i1 %25)
  ret void
}

define internal void @unwatched() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 1)
  store %struct.Ref$i32* %6, %struct.Ref$i32** %r.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 8
  store %struct.Ref$i32* %8, %struct.Ref$i32** %9, align 8, !tbaa !17
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !24
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 5)
  store %struct.Effect* %14, %struct.Effect** %e.addr, align 8
  %15 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %16 = call i1 @nish.Effect.dispose(%struct.Effect* %15)
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %18 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %17)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 12
  %21 = load i32, i32* %20, align 4, !tbaa !21
  %22 = icmp eq i32 %21, 2
  call void @expect(i8* bitcast ({ i64, [66 x i8] }* @.str.20 to i8*), i1 %22)
  ret void
}

define hidden void @onA(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !25
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %4 = load i32, i32* %3, align 4, !tbaa !20
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %5, i32* %6, align 4, !tbaa !20
  ret void
}

define internal void @nested() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 8)
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 0
  %9 = load %struct.Rt*, %struct.Rt** %8, align 8, !tbaa !23
  call void @nish.Rt.begin(%struct.Rt* %9)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 0
  %12 = load %struct.Rt*, %struct.Rt** %11, align 8, !tbaa !23
  call void @nish.Rt.begin(%struct.Rt* %12)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 0
  %15 = load %struct.Rt*, %struct.Rt** %14, align 8, !tbaa !23
  call void @nish.Rt.end(%struct.Rt* %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 2
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %17, align 8, !tbaa !25
  %19 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %18, i32 2)
  %20 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 11
  %22 = load i32, i32* %21, align 4, !tbaa !20
  %23 = icmp eq i32 %22, 1
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.21 to i8*), i1 %23)
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 0
  %26 = load %struct.Rt*, %struct.Rt** %25, align 8, !tbaa !23
  call void @nish.Rt.end(%struct.Rt* %26)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 11
  %29 = load i32, i32* %28, align 4, !tbaa !20
  %30 = icmp eq i32 %29, 2
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.22 to i8*), i1 %30)
  ret void
}

define internal void @Line.constructor(%struct.Line* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %n) #2 {
entry:
  %0 = getelementptr inbounds %struct.Line, %struct.Line* %this, i32 0, i32 1
  store %struct.Ref$$TextBuf* null, %struct.Ref$$TextBuf** %0, align 8, !tbaa !38
  %1 = getelementptr inbounds %struct.Line, %struct.Line* %this, i32 0, i32 2
  store i32 0, i32* %1, align 4, !tbaa !39
  %2 = getelementptr inbounds %struct.Line, %struct.Line* %this, i32 0, i32 0
  store %struct.Signal$i32* %n, %struct.Signal$i32** %2, align 8, !tbaa !40
  ret void
}

define hidden noundef zeroext i1 @updateLine(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Line*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_LINES, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Line**
  %3 = getelementptr inbounds %struct.Store$$Line*, %struct.Store$$Line** %2, i64 0
  %4 = load %struct.Store$$Line*, %struct.Store$$Line** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Line* %4, %struct.Store$$Line** %s.addr, align 8
  %5 = load %struct.Store$$Line*, %struct.Store$$Line** %s.addr, align 8
  %6 = icmp eq %struct.Store$$Line* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load %struct.Store$$Line*, %struct.Store$$Line** %s.addr, align 8
  %8 = call i1 @nish.Store$$Line.update(%struct.Store$$Line* %7, i32 %n)
  br label %cond.end

cond.end:
  %9 = phi i1 [ false, %cond.true ], [ %8, %cond.false ]
  ret i1 %9
}

define hidden void @digits(%struct.Line* noundef nonnull readonly align 8 dereferenceable(24) nocapture %l, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Line, %struct.Line* %l, i32 0, i32 0
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !40
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define hidden void @onLine(%struct.Line* noundef nonnull align 8 dereferenceable(24) nocapture %l) #0 {
entry:
  %t.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = getelementptr inbounds %struct.Line, %struct.Line* %l, i32 0, i32 1
  %1 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %0, align 8, !tbaa !38
  store %struct.Ref$$TextBuf* %1, %struct.Ref$$TextBuf** %t.addr, align 8
  %2 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %3 = icmp ne %struct.Ref$$TextBuf* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %5 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %4)
  %6 = getelementptr inbounds %struct.Line, %struct.Line* %l, i32 0, i32 2
  %7 = load i32, i32* %6, align 4, !tbaa !39
  %8 = call i32 @bump(i32 %7)
  %9 = getelementptr inbounds %struct.Line, %struct.Line* %l, i32 0, i32 2
  store i32 %8, i32* %9, align 4, !tbaa !39
  br label %if.end

if.end:
  ret void
}

define internal void @shorter() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Line*, align 8
  %start.addr = alloca i32, align 4
  %n.addr = alloca %struct.Signal$i32*, align 8
  %l.addr = alloca %struct.Line*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Line*
  %4 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %5, i32 3)
  call void @nish.Store$$Line.constructor(%struct.Store$$Line* %3, %struct.Rt* %4, i32 %6)
  store %struct.Store$$Line* %3, %struct.Store$$Line** %s.addr, align 8
  %7 = load %struct.Store$$Line*, %struct.Store$$Line** %s.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_LINES, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Line**
  %11 = getelementptr inbounds %struct.Store$$Line*, %struct.Store$$Line** %10, i64 0
  store %struct.Store$$Line* %7, %struct.Store$$Line** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i32 10, i32* %start.addr, align 4
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = load i32, i32* %start.addr, align 4
  %14 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %12, i32 %13)
  store %struct.Signal$i32* %14, %struct.Signal$i32** %n.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.Line*
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %n.addr, align 8
  call void @Line.constructor(%struct.Line* %16, %struct.Signal$i32* %17)
  store %struct.Line* %16, %struct.Line** %l.addr, align 8
  %18 = load %struct.Line*, %struct.Line** %l.addr, align 8
  %19 = load %struct.Store$$Line*, %struct.Store$$Line** %s.addr, align 8
  %20 = load %struct.Line*, %struct.Line** %l.addr, align 8
  %21 = call %struct.Ref$$TextBuf* @nish.Store$$Line.computedStr(%struct.Store$$Line* %19, %struct.Line* %20, i32 1)
  %22 = getelementptr inbounds %struct.Line, %struct.Line* %18, i32 0, i32 1
  store %struct.Ref$$TextBuf* %21, %struct.Ref$$TextBuf** %22, align 8, !tbaa !38
  %23 = load %struct.Store$$Line*, %struct.Store$$Line** %s.addr, align 8
  %24 = load %struct.Line*, %struct.Line** %l.addr, align 8
  %25 = call %struct.Effect* @nish.Store$$Line.effect(%struct.Store$$Line* %23, %struct.Line* %24, i32 1)
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %n.addr, align 8
  %27 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %26, i32 1)
  %28 = load %struct.Line*, %struct.Line** %l.addr, align 8
  %29 = getelementptr inbounds %struct.Line, %struct.Line* %28, i32 0, i32 2
  %30 = load i32, i32* %29, align 4, !tbaa !39
  %31 = icmp eq i32 %30, 2
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.23 to i8*), i1 %31)
  %32 = load %struct.Signal$i32*, %struct.Signal$i32** %n.addr, align 8
  %33 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %32, i32 2)
  %34 = load %struct.Line*, %struct.Line** %l.addr, align 8
  %35 = getelementptr inbounds %struct.Line, %struct.Line* %34, i32 0, i32 2
  %36 = load i32, i32* %35, align 4, !tbaa !39
  %37 = icmp eq i32 %36, 3
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.24 to i8*), i1 %37)
  ret void
}

define internal void @buffers() #0 {
entry:
  %b.addr = alloca %struct.TextBuf*, align 8
  %TextBuf.obj = alloca %struct.TextBuf, align 8
  %f.addr = alloca double, align 8
  %t.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  call void @nish.TextBuf.constructor(%struct.TextBuf* %TextBuf.obj)
  store %struct.TextBuf* %TextBuf.obj, %struct.TextBuf** %b.addr, align 8
  store double 0x3FF8000000000000, double* %f.addr, align 8
  %0 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  call void @nish.TextBuf.str(%struct.TextBuf* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.25 to i8*))
  %1 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %2 = load double, double* %f.addr, align 8
  call void @nish.TextBuf.f64(%struct.TextBuf* %1, double %2)
  %3 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call zeroext i1 @nish_str_eq(i8* %6, i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*))
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.26 to i8*), i1 %7)
  %8 = call i8* @nish_alloc_struct(i64 288)
  %9 = bitcast i8* %8 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %9)
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %9, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %t.addr, align 8
  %10 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %11 = call i1 @nish.Text.set(%struct.Text* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %12 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %13 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %12)
  %14 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %13, i32 2)
  %15 = icmp eq i8 %14, 0
  br i1 %15, label %land.rhs, label %land.end

land.rhs:
  %16 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %17 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %16)
  %18 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %17, i32 0)
  %19 = icmp eq i8 %18, 97
  br label %land.end

land.end:
  %20 = phi i1 [ false, %entry ], [ %19, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [58 x i8] }* @.str.29 to i8*), i1 %20)
  ret void
}

define hidden void @peeks(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !17
  store %struct.Ref$i32* %1, %struct.Ref$i32** %r.addr, align 8
  %2 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %3 = icmp ne %struct.Ref$i32* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %5 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %4)
  br label %if.end

if.end:
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !26
  %8 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %7)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %10 = load i32, i32* %9, align 4, !tbaa !20
  %11 = call i32 @bump(i32 %10)
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %11, i32* %12, align 4, !tbaa !20
  ret void
}

define internal void @peeking() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 1)
  store %struct.Ref$i32* %6, %struct.Ref$i32** %r.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 8
  store %struct.Ref$i32* %8, %struct.Ref$i32** %9, align 8, !tbaa !17
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 1
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %11, align 8, !tbaa !24
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 9)
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 3
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !26
  %18 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %17, i32 1)
  %19 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %19, i32 0, i32 11
  %21 = load i32, i32* %20, align 4, !tbaa !20
  %22 = icmp eq i32 %21, 1
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.30 to i8*), i1 %22)
  %23 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %24 = getelementptr inbounds %struct.Cx, %struct.Cx* %23, i32 0, i32 2
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %24, align 8, !tbaa !25
  %26 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %25, i32 1)
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 11
  %29 = load i32, i32* %28, align 4, !tbaa !20
  %30 = icmp eq i32 %29, 1
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.31 to i8*), i1 %30)
  %31 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %32 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %31)
  %33 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 2
  %35 = load %struct.Signal$i32*, %struct.Signal$i32** %34, align 8, !tbaa !25
  %36 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %35, i32 5)
  %37 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %38 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %37)
  %39 = icmp eq i32 %38, 5
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.32 to i8*), i1 %39)
  ret void
}

define hidden noundef i32 @swapped(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %b.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !30
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %3, align 8, !tbaa !26
  %5 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %4)
  store i32 %5, i32* %b.addr, align 4
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !25
  %8 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %7)
  %9 = load i32, i32* %b.addr, align 4
  ret i32 %9

if.end:
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %10, align 8, !tbaa !25
  %12 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %11)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %14 = load %struct.Signal$i32*, %struct.Signal$i32** %13, align 8, !tbaa !26
  %15 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %14)
  ret i32 %15
}

define hidden void @swappedEffect(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = call i32 @swapped(%struct.Cx* %c)
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %2 = load i32, i32* %1, align 4, !tbaa !20
  %3 = call i32 @bump(i32 %2)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %3, i32* %4, align 4, !tbaa !20
  ret void
}

define internal void @reordered() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %r.addr = alloca %struct.Ref$i32*, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 10)
  store %struct.Ref$i32* %6, %struct.Ref$i32** %r.addr, align 8
  %7 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %8 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %7)
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 7
  %11 = load %struct.Signal$bool*, %struct.Signal$bool** %10, align 8, !tbaa !30
  %12 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %11, i1 true)
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %14 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %13)
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 3
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %16, align 8, !tbaa !26
  %18 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %17, i32 4)
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %r.addr, align 8
  %20 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %19)
  %21 = icmp eq i32 %20, 4
  call void @expect(i8* bitcast ({ i64, [57 x i8] }* @.str.33 to i8*), i1 %21)
  %22 = call i8* @nish_alloc_struct(i64 104)
  %23 = bitcast i8* %22 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %23)
  store %struct.Cx* %23, %struct.Cx** %d.addr, align 8
  %24 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 1
  %26 = load %struct.Store$$Cx*, %struct.Store$$Cx** %25, align 8, !tbaa !24
  %27 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %28 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %26, %struct.Cx* %27, i32 10)
  %29 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 7
  %31 = load %struct.Signal$bool*, %struct.Signal$bool** %30, align 8, !tbaa !30
  %32 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %31, i1 true)
  %33 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %33, i32 0, i32 11
  store i32 0, i32* %34, align 4, !tbaa !20
  %35 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 3
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %36, align 8, !tbaa !26
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 4)
  %39 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %39, i32 0, i32 11
  %41 = load i32, i32* %40, align 4, !tbaa !20
  %42 = icmp eq i32 %41, 1
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.34 to i8*), i1 %42)
  %43 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %44 = getelementptr inbounds %struct.Cx, %struct.Cx* %43, i32 0, i32 2
  %45 = load %struct.Signal$i32*, %struct.Signal$i32** %44, align 8, !tbaa !25
  %46 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %45, i32 4)
  %47 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %48 = getelementptr inbounds %struct.Cx, %struct.Cx* %47, i32 0, i32 11
  %49 = load i32, i32* %48, align 4, !tbaa !20
  %50 = icmp eq i32 %49, 2
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.35 to i8*), i1 %50)
  ret void
}

define hidden void @onM(%struct.Cx* noundef nonnull align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !27
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %4 = load i32, i32* %3, align 4, !tbaa !20
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %5, i32* %6, align 4, !tbaa !20
  ret void
}

define hidden void @freesOther(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(104) nocapture %c) #0 {
entry:
  %e.addr = alloca %struct.Effect*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !25
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %4 = load %struct.Effect*, %struct.Effect** %3, align 8, !tbaa !18
  store %struct.Effect* %4, %struct.Effect** %e.addr, align 8
  %5 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %6 = icmp ne %struct.Effect* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %8 = call i1 @nish.Effect.dispose(%struct.Effect* %7)
  br label %if.end

if.end:
  ret void
}

define internal void @freed() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %n.addr = alloca %struct.Signal$i32*, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 1
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !24
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %4, %struct.Cx* %5, i32 11)
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 4
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %8, align 8, !tbaa !27
  %10 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %9)
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 0
  %13 = load %struct.Rt*, %struct.Rt** %12, align 8, !tbaa !23
  %14 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %13, i32 0)
  store %struct.Signal$i32* %14, %struct.Signal$i32** %n.addr, align 8
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %n.addr, align 8
  %16 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %15, i32 6)
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 11
  %19 = load i32, i32* %18, align 4, !tbaa !20
  %20 = icmp eq i32 %19, 1
  call void @expect(i8* bitcast ({ i64, [56 x i8] }* @.str.36 to i8*), i1 %20)
  %21 = call i8* @nish_alloc_struct(i64 104)
  %22 = bitcast i8* %21 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %22)
  store %struct.Cx* %22, %struct.Cx** %d.addr, align 8
  %23 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %24 = getelementptr inbounds %struct.Cx, %struct.Cx* %23, i32 0, i32 1
  %25 = load %struct.Store$$Cx*, %struct.Store$$Cx** %24, align 8, !tbaa !24
  %26 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %27 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %25, %struct.Cx* %26, i32 12)
  %28 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %29 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %29, i32 0, i32 1
  %31 = load %struct.Store$$Cx*, %struct.Store$$Cx** %30, align 8, !tbaa !24
  %32 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %33 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %31, %struct.Cx* %32, i32 8)
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %28, i32 0, i32 9
  store %struct.Effect* %33, %struct.Effect** %34, align 8, !tbaa !18
  %35 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 2
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %36, align 8, !tbaa !25
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 1)
  %39 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %39, i32 0, i32 11
  %41 = load i32, i32* %40, align 4, !tbaa !20
  %42 = icmp eq i32 %41, 1
  call void @expect(i8* bitcast ({ i64, [44 x i8] }* @.str.37 to i8*), i1 %42)
  ret void
}

define internal void @foreign() #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %other.addr = alloca %struct.Store$$Cx*, align 8
  %Store$$Cx.obj = alloca %struct.Store$$Cx, align 8
  %mine.addr = alloca %struct.Ref$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 104)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %2, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !23
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %5, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !23
  %8 = call i32 @nish.Rt.addStore(%struct.Rt* %7, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %Store$$Cx.obj, %struct.Rt* %4, i32 %8)
  store %struct.Store$$Cx* %Store$$Cx.obj, %struct.Store$$Cx** %other.addr, align 8
  %9 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %9, i32 0, i32 1
  %11 = load %struct.Store$$Cx*, %struct.Store$$Cx** %10, align 8, !tbaa !24
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %11, %struct.Cx* %12, i32 1)
  store %struct.Ref$i32* %13, %struct.Ref$i32** %mine.addr, align 8
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %other.addr, align 8
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %14, %struct.Cx* %15, i32 5)
  %17 = load %struct.Store$$Cx*, %struct.Store$$Cx** %other.addr, align 8
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %mine.addr, align 8
  %19 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %18, i32 0, i32 1
  %20 = load i32, i32* %19, align 4, !tbaa !42
  %21 = call i1 @nish.Store$$Cx.update(%struct.Store$$Cx* %17, i32 %20)
  %22 = xor i1 %21, true
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load %struct.Store$$Cx*, %struct.Store$$Cx** %other.addr, align 8
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = getelementptr inbounds %struct.Cx, %struct.Cx* %24, i32 0, i32 2
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %25, align 8, !tbaa !25
  %27 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %26, i32 0, i32 0
  %28 = load %struct.Ref$i32*, %struct.Ref$i32** %27, align 8, !tbaa !32
  %29 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %28, i32 0, i32 1
  %30 = load i32, i32* %29, align 4, !tbaa !42
  %31 = call i1 @nish.Store$$Cx.update(%struct.Store$$Cx* %23, i32 %30)
  %32 = xor i1 %31, true
  br label %land.end

land.end:
  %33 = phi i1 [ false, %entry ], [ %32, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.38 to i8*), i1 %33)
  %34 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %35 = getelementptr inbounds %struct.Cx, %struct.Cx* %34, i32 0, i32 12
  %36 = load i32, i32* %35, align 4, !tbaa !21
  %37 = icmp eq i32 %36, 0
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.39 to i8*), i1 %37)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [15 x i8] }* @.str.40 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @freedInside()
  call void @scopeOrder()
  call void @equalStops()
  call void @cutTail()
  call void @scopeInComputed()
  call void @createInComputed()
  call void @storeZero()
  call void @scopes()
  call void @leftOpen()
  call void @unwatched()
  call void @nested()
  call void @shorter()
  call void @buffers()
  call void @peeking()
  call void @reordered()
  call void @freed()
  call void @foreign()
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
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!43, !44, !45, !46, !47}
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
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !14, i64 88, !14, i64 92, !15, i64 96}
!17 = !{!16, !13, i64 64}
!18 = !{!16, !13, i64 72}
!19 = !{!16, !13, i64 80}
!20 = !{!16, !14, i64 88}
!21 = !{!16, !14, i64 92}
!22 = !{!16, !15, i64 96}
!23 = !{!16, !13, i64 0}
!24 = !{!16, !13, i64 8}
!25 = !{!16, !13, i64 16}
!26 = !{!16, !13, i64 24}
!27 = !{!16, !13, i64 32}
!28 = !{!16, !13, i64 40}
!29 = !{!16, !13, i64 48}
!30 = !{!16, !13, i64 56}
!31 = !{!"Signal$i32", !13, i64 0}
!32 = !{!31, !13, i64 0}
!33 = !{!"Doc", !13, i64 0, !13, i64 8, !14, i64 16}
!34 = !{!33, !13, i64 8}
!35 = !{!33, !14, i64 16}
!36 = !{!33, !13, i64 0}
!37 = !{!"Line", !13, i64 0, !13, i64 8, !14, i64 16}
!38 = !{!37, !13, i64 8}
!39 = !{!37, !14, i64 16}
!40 = !{!37, !13, i64 0}
!41 = !{!"Ref$i32", !13, i64 0, !14, i64 8, !14, i64 12, !14, i64 16}
!42 = !{!41, !14, i64 8}
!43 = !{i32 8, !"cf-protection-branch", i32 1}
!44 = !{i32 8, !"cf-protection-return", i32 1}
!45 = !{i32 8, !"branch-target-enforcement", i32 1}
!46 = !{i32 8, !"sign-return-address", i32 1}
!47 = !{i32 4, !"probe-stack", !"inline-asm"}
