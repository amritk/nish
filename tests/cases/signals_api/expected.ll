%struct.Cx = type { %struct.Rt*, %struct.Signal$i32*, %struct.Signal$f64*, %struct.Signal$bool*, %struct.Text*, %struct.Ref$f64*, %struct.Scope*, i32, i1 }
%struct.Aim = type { %struct.Store$$Cx*, %struct.Ref$i32*, %struct.Ref$f64*, %struct.Ref$bool*, %struct.Ref$$TextBuf*, %struct.Cx* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_APP.data = global [3 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_APP = internal global %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x %struct.Store$$Cx*]* @nish_storage_0_APP.data to i8*) }, align 8
@nish_storage_0_AIM.data = global [1 x %struct.Aim*] zeroinitializer, align 16
@nish_storage_0_AIM = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Aim*]* @nish_storage_0_AIM.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ada\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"grace\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a computed of each kind\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"'ada'\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"setCtxI32 re-points one\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"setCtxF64 re-points one\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"setCtxBool re-points one\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"setCtxStr re-points one\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"'grace'\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"another store refuses the i32\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"and the f64\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and the boolean\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"and the text\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"and its own computeds keep their contexts\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a signal has no context to change\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"nor has a signal of another kind\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a computed may not re-point any\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"every refusal leaves the value\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"each is disposed\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and has no context after that\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"nor has the boolean or the text\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a checked read of a live node is ok\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"peek reads it too\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"it is live until it is disposed\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"then the read says why\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a text is disposed once\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and takes no write after\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"an equal f64 runs no reader\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"NaN always counts as changed\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and -0 over 0 does not\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a disposed effect runs no more\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the first store of an id works\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the second makes dead handles\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"of every kind\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and no effect of it runs\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a scope is entered once\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"one inside it too\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the outer cannot be left first\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"so what is made still goes to the inner\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and the outer is left after it\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a disposed scope cannot be entered\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"disposing the scope that is entered\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"goes back to the one around it\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a handler fires\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a handler cannot leave a scope it did not enter\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a scope an effect leaves open is closed for it\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"so what is made next is not in it\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"i32 writes 0, a sign and every digit\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"-7\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"i32 writes both ends of its range\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"2147483647\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"-2147483648\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"i32 keeps the zeros inside a number\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"1000000000\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"-90210\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"f64 writes a fraction and a sign\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0.1\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"-1.5\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"3\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"f64 writes NaN and Infinity\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"NaN\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"Infinity\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"f64 writes exponents, as a template does\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"1e+300\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"-1.234567890123457e-300\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a\C3\A9\E2\82\AC\F0\9F\98\80\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a text is UTF-8\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"byte reads one, and 0 outside\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"also before the start\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"an edit that starts inside a character is refused\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and one that ends inside one\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"neither changes a byte\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a whole character is replaced\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\9F\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\C3\A9\C3\9F\F0\9F\98\80\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"by a longer one\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\98\80\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a\F0\9F\98\80\C3\9F\F0\9F\98\80\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"or removed\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\F0\9F\98\80\F0\9F\98\80\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an insert grows the buffer\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"the long way round \00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and keeps the tail\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the long way round a\F0\9F\98\80\F0\9F\98\80\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"set rewrites all of it\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\B6\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"to nothing as well\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a new runtime has room\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"it closes once\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and then nothing of it works\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"signals_api\00" }, align 8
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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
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
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(64), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, i32 noundef %a, double noundef %x, i1 noundef zeroext %on, i8* noundef nonnull noalias readonly align 8 %words) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Ref$f64* null, %struct.Ref$f64** %0, align 8, !tbaa !17
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store %struct.Scope* null, %struct.Scope** %1, align 8, !tbaa !18
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store i32 0, i32* %2, align 4, !tbaa !19
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store i1 false, i1* %3, align 1, !tbaa !20
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %4, align 8, !tbaa !21
  %5 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 %a)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %5, %struct.Signal$i32** %6, align 8, !tbaa !22
  %7 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double %x)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.Signal$f64* %7, %struct.Signal$f64** %8, align 8, !tbaa !23
  %9 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 %on)
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$bool* %9, %struct.Signal$bool** %10, align 8, !tbaa !24
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.Text*
  call void @nish.Text.constructor(%struct.Text* %12, %struct.Rt* %rt, i8* %words)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Text* %12, %struct.Text** %13, align 8, !tbaa !25
  ret void
}

define hidden noundef zeroext i1 @updateFirst(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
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
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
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

define hidden noundef zeroext i1 @updateThird(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Cx**
  %3 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %2, i64 2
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

define internal noundef nonnull align 8 dereferenceable(64) %struct.Cx* @one(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt, i32 1, double 0x3FE0000000000000, i1 true, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*))
  ret %struct.Cx* %1
}

define internal noundef nonnull align 8 dereferenceable(64) %struct.Cx* @two(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt, i32 2, double 0x3FF8000000000000, i1 false, i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  ret %struct.Cx* %1
}

define hidden noundef i32 @low(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = and i32 %2, 15
  ret i32 %3
}

define hidden noundef double @half(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !23
  %2 = call double @nish.Signal$f64.get(%struct.Signal$f64* %1)
  %3 = fdiv double %2, 0x4000000000000000
  ret double %3
}

define hidden noundef zeroext i1 @flip(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !24
  %2 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %1)
  %3 = xor i1 %2, true
  ret i1 %3
}

define hidden void @quote(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  call void @nish.TextBuf.put(%struct.TextBuf* %out, i8 39)
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !25
  %2 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %1)
  call void @nish.TextBuf.text(%struct.TextBuf* %out, %struct.TextBuf* %2)
  call void @nish.TextBuf.put(%struct.TextBuf* %out, i8 39)
  ret void
}

define hidden void @seeHalf(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %h.addr = alloca %struct.Ref$f64*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %1 = load %struct.Ref$f64*, %struct.Ref$f64** %0, align 8, !tbaa !17
  store %struct.Ref$f64* %1, %struct.Ref$f64** %h.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %3 = load i32, i32* %2, align 4, !tbaa !19
  %4 = call i32 @bump(i32 %3)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %4, i32* %5, align 4, !tbaa !19
  %6 = load %struct.Ref$f64*, %struct.Ref$f64** %h.addr, align 8
  %7 = icmp ne %struct.Ref$f64* %6, null
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = load %struct.Ref$f64*, %struct.Ref$f64** %h.addr, align 8
  %9 = call double @nish.Ref$f64.get(%struct.Ref$f64* %8)
  br label %if.end

if.end:
  ret void
}

define hidden void @seeX(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !23
  %2 = call double @nish.Signal$f64.get(%struct.Signal$f64* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %4 = load i32, i32* %3, align 4, !tbaa !19
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %5, i32* %6, align 4, !tbaa !19
  ret void
}

define internal void @Aim.constructor(%struct.Aim* noundef nonnull noalias align 8 dereferenceable(48) nocapture %this, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24) %i, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24) %f, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24) %b, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24) %t, %struct.Cx* noundef nonnull align 8 dereferenceable(64) %c) #2 {
entry:
  %0 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 0
  store %struct.Store$$Cx* %s, %struct.Store$$Cx** %0, align 8, !tbaa !27
  %1 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 1
  store %struct.Ref$i32* %i, %struct.Ref$i32** %1, align 8, !tbaa !28
  %2 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 2
  store %struct.Ref$f64* %f, %struct.Ref$f64** %2, align 8, !tbaa !29
  %3 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 3
  store %struct.Ref$bool* %b, %struct.Ref$bool** %3, align 8, !tbaa !30
  %4 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 4
  store %struct.Ref$$TextBuf* %t, %struct.Ref$$TextBuf** %4, align 8, !tbaa !31
  %5 = getelementptr inbounds %struct.Aim, %struct.Aim* %this, i32 0, i32 5
  store %struct.Cx* %c, %struct.Cx** %5, align 8, !tbaa !32
  ret void
}

define hidden noundef i32 @repoints(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %_c) #0 {
entry:
  %w.addr = alloca %struct.Aim*, align 8
  %i.addr = alloca i32, align 4
  %f.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %t.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_AIM, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Aim**
  %3 = getelementptr inbounds %struct.Aim*, %struct.Aim** %2, i64 0
  %4 = load %struct.Aim*, %struct.Aim** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Aim* %4, %struct.Aim** %w.addr, align 8
  %5 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %6 = icmp eq %struct.Aim* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %7 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %8 = getelementptr inbounds %struct.Aim, %struct.Aim* %7, i32 0, i32 0
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %8, align 8, !tbaa !27
  %10 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %11 = getelementptr inbounds %struct.Aim, %struct.Aim* %10, i32 0, i32 1
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !28
  %13 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %14 = getelementptr inbounds %struct.Aim, %struct.Aim* %13, i32 0, i32 5
  %15 = load %struct.Cx*, %struct.Cx** %14, align 8, !tbaa !32
  %16 = call i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* %9, %struct.Ref$i32* %12, %struct.Cx* %15)
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %17 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  store i32 %17, i32* %i.addr, align 4
  %18 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %19 = getelementptr inbounds %struct.Aim, %struct.Aim* %18, i32 0, i32 0
  %20 = load %struct.Store$$Cx*, %struct.Store$$Cx** %19, align 8, !tbaa !27
  %21 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %22 = getelementptr inbounds %struct.Aim, %struct.Aim* %21, i32 0, i32 2
  %23 = load %struct.Ref$f64*, %struct.Ref$f64** %22, align 8, !tbaa !29
  %24 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %25 = getelementptr inbounds %struct.Aim, %struct.Aim* %24, i32 0, i32 5
  %26 = load %struct.Cx*, %struct.Cx** %25, align 8, !tbaa !32
  %27 = call i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* %20, %struct.Ref$f64* %23, %struct.Cx* %26)
  br i1 %27, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %28 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  store i32 %28, i32* %f.addr, align 4
  %29 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %30 = getelementptr inbounds %struct.Aim, %struct.Aim* %29, i32 0, i32 0
  %31 = load %struct.Store$$Cx*, %struct.Store$$Cx** %30, align 8, !tbaa !27
  %32 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %33 = getelementptr inbounds %struct.Aim, %struct.Aim* %32, i32 0, i32 3
  %34 = load %struct.Ref$bool*, %struct.Ref$bool** %33, align 8, !tbaa !30
  %35 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %36 = getelementptr inbounds %struct.Aim, %struct.Aim* %35, i32 0, i32 5
  %37 = load %struct.Cx*, %struct.Cx** %36, align 8, !tbaa !32
  %38 = call i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* %31, %struct.Ref$bool* %34, %struct.Cx* %37)
  br i1 %38, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %39 = phi i32 [ 1, %cond.true.2 ], [ 0, %cond.false.2 ]
  store i32 %39, i32* %b.addr, align 4
  %40 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %41 = getelementptr inbounds %struct.Aim, %struct.Aim* %40, i32 0, i32 0
  %42 = load %struct.Store$$Cx*, %struct.Store$$Cx** %41, align 8, !tbaa !27
  %43 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %44 = getelementptr inbounds %struct.Aim, %struct.Aim* %43, i32 0, i32 4
  %45 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %44, align 8, !tbaa !31
  %46 = load %struct.Aim*, %struct.Aim** %w.addr, align 8
  %47 = getelementptr inbounds %struct.Aim, %struct.Aim* %46, i32 0, i32 5
  %48 = load %struct.Cx*, %struct.Cx** %47, align 8, !tbaa !32
  %49 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %42, %struct.Ref$$TextBuf* %45, %struct.Cx* %48)
  br i1 %49, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  br label %cond.end.3

cond.end.3:
  %50 = phi i32 [ 1, %cond.true.3 ], [ 0, %cond.false.3 ]
  store i32 %50, i32* %t.addr, align 4
  %51 = load i32, i32* %i.addr, align 4
  %52 = load i32, i32* %f.addr, align 4
  %53 = add nsw i32 %51, %52
  %54 = load i32, i32* %b.addr, align 4
  %55 = add nsw i32 %53, %54
  %56 = load i32, i32* %t.addr, align 4
  %57 = add nsw i32 %55, %56
  ret i32 %57
}

define internal void @kinds(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %other) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %i.addr = alloca %struct.Ref$i32*, align 8
  %f.addr = alloca %struct.Ref$f64*, align 8
  %b.addr = alloca %struct.Ref$bool*, align 8
  %t.addr = alloca %struct.Ref$$TextBuf*, align 8
  %oi.addr = alloca %struct.Ref$i32*, align 8
  %of.addr = alloca %struct.Ref$f64*, align 8
  %ob.addr = alloca %struct.Ref$bool*, align 8
  %ot.addr = alloca %struct.Ref$$TextBuf*, align 8
  %0 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = call %struct.Cx* @two(%struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %d.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 1)
  store %struct.Ref$i32* %3, %struct.Ref$i32** %i.addr, align 8
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %s, %struct.Cx* %4, i32 1)
  store %struct.Ref$f64* %5, %struct.Ref$f64** %f.addr, align 8
  %6 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %7 = call %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* %s, %struct.Cx* %6, i32 1)
  store %struct.Ref$bool* %7, %struct.Ref$bool** %b.addr, align 8
  %8 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %9 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %8, i32 1)
  store %struct.Ref$$TextBuf* %9, %struct.Ref$$TextBuf** %t.addr, align 8
  %10 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %11 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %other, %struct.Cx* %10, i32 1)
  store %struct.Ref$i32* %11, %struct.Ref$i32** %oi.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %13 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %other, %struct.Cx* %12, i32 1)
  store %struct.Ref$f64* %13, %struct.Ref$f64** %of.addr, align 8
  %14 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %15 = call %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* %other, %struct.Cx* %14, i32 1)
  store %struct.Ref$bool* %15, %struct.Ref$bool** %ob.addr, align 8
  %16 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %17 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %other, %struct.Cx* %16, i32 1)
  store %struct.Ref$$TextBuf* %17, %struct.Ref$$TextBuf** %ot.addr, align 8
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %19 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %18)
  %20 = icmp eq i32 %19, 1
  br i1 %20, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %21 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %22 = call double @nish.Ref$f64.get(%struct.Ref$f64* %21)
  %23 = fcmp oeq double %22, 0x3FD0000000000000
  br label %land.end.2

land.end.2:
  %24 = phi i1 [ false, %entry ], [ %23, %land.rhs.2 ]
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %26 = call i1 @nish.Ref$bool.get(%struct.Ref$bool* %25)
  %27 = xor i1 %26, true
  br label %land.end.1

land.end.1:
  %28 = phi i1 [ false, %land.end.2 ], [ %27, %land.rhs.1 ]
  br i1 %28, label %land.rhs, label %land.end

land.rhs:
  %29 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %30 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %29)
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call zeroext i1 @nish_str_eq(i8* %33, i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  br label %land.end

land.end:
  %35 = phi i1 [ false, %land.end.1 ], [ %34, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.2 to i8*), i1 %35)
  %36 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %37 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %38 = call i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* %s, %struct.Ref$i32* %36, %struct.Cx* %37)
  br i1 %38, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %39 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %40 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %39)
  %41 = icmp eq i32 %40, 2
  br label %land.end.3

land.end.3:
  %42 = phi i1 [ false, %land.end ], [ %41, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.4 to i8*), i1 %42)
  %43 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %44 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %45 = call i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* %s, %struct.Ref$f64* %43, %struct.Cx* %44)
  br i1 %45, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %46 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %47 = call double @nish.Ref$f64.get(%struct.Ref$f64* %46)
  %48 = fcmp oeq double %47, 0x3FE8000000000000
  br label %land.end.4

land.end.4:
  %49 = phi i1 [ false, %land.end.3 ], [ %48, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.5 to i8*), i1 %49)
  %50 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %51 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %52 = call i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* %s, %struct.Ref$bool* %50, %struct.Cx* %51)
  br i1 %52, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %53 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %54 = call i1 @nish.Ref$bool.get(%struct.Ref$bool* %53)
  br label %land.end.5

land.end.5:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.6 to i8*), i1 %55)
  %56 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %57 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %58 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %56, %struct.Cx* %57)
  br i1 %58, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %59 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %60 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %59)
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %60)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  %64 = call zeroext i1 @nish_str_eq(i8* %63, i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*))
  br label %land.end.6

land.end.6:
  %65 = phi i1 [ false, %land.end.5 ], [ %64, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.7 to i8*), i1 %65)
  %66 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %67 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %68 = call i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* %other, %struct.Ref$i32* %66, %struct.Cx* %67)
  %69 = xor i1 %68, true
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.9 to i8*), i1 %69)
  %70 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %71 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %72 = call i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* %other, %struct.Ref$f64* %70, %struct.Cx* %71)
  %73 = xor i1 %72, true
  call void @expect(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i1 %73)
  %74 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %75 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %76 = call i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* %other, %struct.Ref$bool* %74, %struct.Cx* %75)
  %77 = xor i1 %76, true
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.11 to i8*), i1 %77)
  %78 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %79 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %80 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %other, %struct.Ref$$TextBuf* %78, %struct.Cx* %79)
  %81 = xor i1 %80, true
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.12 to i8*), i1 %81)
  %82 = load %struct.Ref$i32*, %struct.Ref$i32** %oi.addr, align 8
  %83 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %82)
  %84 = icmp eq i32 %83, 2
  br i1 %84, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %85 = load %struct.Ref$f64*, %struct.Ref$f64** %of.addr, align 8
  %86 = call double @nish.Ref$f64.get(%struct.Ref$f64* %85)
  %87 = fcmp oeq double %86, 0x3FE8000000000000
  br label %land.end.9

land.end.9:
  %88 = phi i1 [ false, %land.end.6 ], [ %87, %land.rhs.9 ]
  br i1 %88, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %89 = load %struct.Ref$bool*, %struct.Ref$bool** %ob.addr, align 8
  %90 = call i1 @nish.Ref$bool.get(%struct.Ref$bool* %89)
  br label %land.end.8

land.end.8:
  %91 = phi i1 [ false, %land.end.9 ], [ %90, %land.rhs.8 ]
  br i1 %91, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %92 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %ot.addr, align 8
  %93 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %92)
  %94 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %93, i32 0, i32 1
  %95 = load i32, i32* %94, align 4, !tbaa !34
  %96 = icmp eq i32 %95, 7
  br label %land.end.7

land.end.7:
  %97 = phi i1 [ false, %land.end.8 ], [ %96, %land.rhs.7 ]
  call void @expect(i8* bitcast ({ i64, [42 x i8] }* @.str.13 to i8*), i1 %97)
  %98 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %99 = getelementptr inbounds %struct.Cx, %struct.Cx* %98, i32 0, i32 1
  %100 = load %struct.Signal$i32*, %struct.Signal$i32** %99, align 8, !tbaa !22
  %101 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %100, i32 0, i32 0
  %102 = load %struct.Ref$i32*, %struct.Ref$i32** %101, align 8, !tbaa !36
  %103 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %104 = call i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* %s, %struct.Ref$i32* %102, %struct.Cx* %103)
  %105 = xor i1 %104, true
  br i1 %105, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %106 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %107 = getelementptr inbounds %struct.Cx, %struct.Cx* %106, i32 0, i32 2
  %108 = load %struct.Signal$f64*, %struct.Signal$f64** %107, align 8, !tbaa !23
  %109 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %108, i32 0, i32 0
  %110 = load %struct.Ref$f64*, %struct.Ref$f64** %109, align 8, !tbaa !38
  %111 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %112 = call i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* %s, %struct.Ref$f64* %110, %struct.Cx* %111)
  %113 = xor i1 %112, true
  br label %land.end.10

land.end.10:
  %114 = phi i1 [ false, %land.end.7 ], [ %113, %land.rhs.10 ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.14 to i8*), i1 %114)
  %115 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %116 = getelementptr inbounds %struct.Cx, %struct.Cx* %115, i32 0, i32 3
  %117 = load %struct.Signal$bool*, %struct.Signal$bool** %116, align 8, !tbaa !24
  %118 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %117, i32 0, i32 0
  %119 = load %struct.Ref$bool*, %struct.Ref$bool** %118, align 8, !tbaa !40
  %120 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %121 = call i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* %s, %struct.Ref$bool* %119, %struct.Cx* %120)
  %122 = xor i1 %121, true
  br i1 %122, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %123 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %124 = getelementptr inbounds %struct.Cx, %struct.Cx* %123, i32 0, i32 4
  %125 = load %struct.Text*, %struct.Text** %124, align 8, !tbaa !25
  %126 = getelementptr inbounds %struct.Text, %struct.Text* %125, i32 0, i32 0
  %127 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %126, align 8, !tbaa !42
  %128 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %129 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %127, %struct.Cx* %128)
  %130 = xor i1 %129, true
  br label %land.end.11

land.end.11:
  %131 = phi i1 [ false, %land.end.10 ], [ %130, %land.rhs.11 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.15 to i8*), i1 %131)
  %132 = call i8* @nish_alloc_struct(i64 48)
  %133 = bitcast i8* %132 to %struct.Aim*
  %134 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %135 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %136 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %137 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %138 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  call void @Aim.constructor(%struct.Aim* %133, %struct.Store$$Cx* %s, %struct.Ref$i32* %134, %struct.Ref$f64* %135, %struct.Ref$bool* %136, %struct.Ref$$TextBuf* %137, %struct.Cx* %138)
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_AIM, i64 0, i32 2
  %140 = load i8*, i8** %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %141 = bitcast i8* %140 to %struct.Aim**
  %142 = getelementptr inbounds %struct.Aim*, %struct.Aim** %141, i64 0
  store %struct.Aim* %133, %struct.Aim** %142, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %143 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %144 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %143, i32 2)
  %145 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %144)
  %146 = icmp eq i32 %145, 0
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.16 to i8*), i1 %146)
  %147 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %148 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %147)
  %149 = icmp eq i32 %148, 2
  br i1 %149, label %land.rhs.14, label %land.end.14

land.rhs.14:
  %150 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %151 = call double @nish.Ref$f64.get(%struct.Ref$f64* %150)
  %152 = fcmp oeq double %151, 0x3FE8000000000000
  br label %land.end.14

land.end.14:
  %153 = phi i1 [ false, %land.end.11 ], [ %152, %land.rhs.14 ]
  br i1 %153, label %land.rhs.13, label %land.end.13

land.rhs.13:
  %154 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %155 = call i1 @nish.Ref$bool.get(%struct.Ref$bool* %154)
  br label %land.end.13

land.end.13:
  %156 = phi i1 [ false, %land.end.14 ], [ %155, %land.rhs.13 ]
  br i1 %156, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %157 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %158 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %157)
  %159 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %158, i32 0, i32 1
  %160 = load i32, i32* %159, align 4, !tbaa !34
  %161 = icmp eq i32 %160, 7
  br label %land.end.12

land.end.12:
  %162 = phi i1 [ false, %land.end.13 ], [ %161, %land.rhs.12 ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.17 to i8*), i1 %162)
  %163 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %164 = call i1 @nish.Ref$i32.dispose(%struct.Ref$i32* %163)
  br i1 %164, label %land.rhs.17, label %land.end.17

land.rhs.17:
  %165 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %166 = call i1 @nish.Ref$f64.dispose(%struct.Ref$f64* %165)
  br label %land.end.17

land.end.17:
  %167 = phi i1 [ false, %land.end.12 ], [ %166, %land.rhs.17 ]
  br i1 %167, label %land.rhs.16, label %land.end.16

land.rhs.16:
  %168 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %169 = call i1 @nish.Ref$bool.dispose(%struct.Ref$bool* %168)
  br label %land.end.16

land.end.16:
  %170 = phi i1 [ false, %land.end.17 ], [ %169, %land.rhs.16 ]
  br i1 %170, label %land.rhs.15, label %land.end.15

land.rhs.15:
  %171 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %172 = call i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* %171)
  br label %land.end.15

land.end.15:
  %173 = phi i1 [ false, %land.end.16 ], [ %172, %land.rhs.15 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*), i1 %173)
  %174 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %175 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %176 = call i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* %s, %struct.Ref$i32* %174, %struct.Cx* %175)
  %177 = xor i1 %176, true
  br i1 %177, label %land.rhs.18, label %land.end.18

land.rhs.18:
  %178 = load %struct.Ref$f64*, %struct.Ref$f64** %f.addr, align 8
  %179 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %180 = call i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* %s, %struct.Ref$f64* %178, %struct.Cx* %179)
  %181 = xor i1 %180, true
  br label %land.end.18

land.end.18:
  %182 = phi i1 [ false, %land.end.15 ], [ %181, %land.rhs.18 ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.19 to i8*), i1 %182)
  %183 = load %struct.Ref$bool*, %struct.Ref$bool** %b.addr, align 8
  %184 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %185 = call i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* %s, %struct.Ref$bool* %183, %struct.Cx* %184)
  %186 = xor i1 %185, true
  br i1 %186, label %land.rhs.19, label %land.end.19

land.rhs.19:
  %187 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %t.addr, align 8
  %188 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %189 = call i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* %s, %struct.Ref$$TextBuf* %187, %struct.Cx* %188)
  %190 = xor i1 %189, true
  br label %land.end.19

land.end.19:
  %191 = phi i1 [ false, %land.end.18 ], [ %190, %land.rhs.19 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.20 to i8*), i1 %191)
  ret void
}

define internal void @reads(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %i.addr = alloca %struct.Ref$i32*, align 8
  %good.addr = alloca %struct.nish_result.i32.en$Stale*, align 8
  %nish_result.i32.en$Stale.obj = alloca %struct.nish_result.i32.en$Stale, align 8
  %gone.addr = alloca %struct.nish_result.i32.en$Stale*, align 8
  %nish_result.i32.en$Stale.obj.1 = alloca %struct.nish_result.i32.en$Stale, align 8
  %0 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %1, i32 1)
  store %struct.Ref$i32* %2, %struct.Ref$i32** %i.addr, align 8
  %3 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %4 = call { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* %3)
  %5 = extractvalue { i1, i32, i32 } %4, 0
  %6 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = extractvalue { i1, i32, i32 } %4, 1
  %8 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj, i32 0, i32 1
  store i32 %7, i32* %8, align 4
  %9 = extractvalue { i1, i32, i32 } %4, 2
  %10 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  store %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj, %struct.nish_result.i32.en$Stale** %good.addr, align 8
  %11 = load %struct.nish_result.i32.en$Stale*, %struct.nish_result.i32.en$Stale** %good.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load %struct.nish_result.i32.en$Stale*, %struct.nish_result.i32.en$Stale** %good.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %14, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  %17 = icmp eq i32 %16, 1
  br label %land.end

land.end:
  %18 = phi i1 [ false, %entry ], [ %17, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.21 to i8*), i1 %18)
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %20 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %19)
  %21 = icmp eq i32 %20, 1
  br i1 %21, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %22, i32 0, i32 1
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %23, align 8, !tbaa !22
  %25 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %24)
  %26 = icmp eq i32 %25, 1
  br label %land.end.1

land.end.1:
  %27 = phi i1 [ false, %land.end ], [ %26, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.22 to i8*), i1 %27)
  %28 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %29 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %28)
  br i1 %29, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %30 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %31 = call i1 @nish.Ref$i32.dispose(%struct.Ref$i32* %30)
  br label %land.end.3

land.end.3:
  %32 = phi i1 [ false, %land.end.1 ], [ %31, %land.rhs.3 ]
  br i1 %32, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %33 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %34 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %33)
  %35 = xor i1 %34, true
  br label %land.end.2

land.end.2:
  %36 = phi i1 [ false, %land.end.3 ], [ %35, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.23 to i8*), i1 %36)
  %37 = load %struct.Ref$i32*, %struct.Ref$i32** %i.addr, align 8
  %38 = call { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* %37)
  %39 = extractvalue { i1, i32, i32 } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj.1, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i32, i32 } %38, 1
  %42 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj.1, i32 0, i32 1
  store i32 %41, i32* %42, align 4
  %43 = extractvalue { i1, i32, i32 } %38, 2
  %44 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj.1, i32 0, i32 2
  store i32 %43, i32* %44, align 4
  store %struct.nish_result.i32.en$Stale* %nish_result.i32.en$Stale.obj.1, %struct.nish_result.i32.en$Stale** %gone.addr, align 8
  %45 = load %struct.nish_result.i32.en$Stale*, %struct.nish_result.i32.en$Stale** %gone.addr, align 8
  %46 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %45, i32 0, i32 0
  %47 = load i1, i1* %46, align 1
  %48 = xor i1 %47, true
  br i1 %48, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %49 = load %struct.nish_result.i32.en$Stale*, %struct.nish_result.i32.en$Stale** %gone.addr, align 8
  %50 = getelementptr inbounds %struct.nish_result.i32.en$Stale, %struct.nish_result.i32.en$Stale* %49, i32 0, i32 2
  %51 = load i32, i32* %50, align 4
  %52 = icmp eq i32 %51, 1
  br label %land.end.4

land.end.4:
  %53 = phi i1 [ false, %land.end.2 ], [ %52, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.24 to i8*), i1 %53)
  %54 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %55 = getelementptr inbounds %struct.Cx, %struct.Cx* %54, i32 0, i32 4
  %56 = load %struct.Text*, %struct.Text** %55, align 8, !tbaa !25
  %57 = call i1 @nish.Text.dispose(%struct.Text* %56)
  br i1 %57, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %58 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %59 = getelementptr inbounds %struct.Cx, %struct.Cx* %58, i32 0, i32 4
  %60 = load %struct.Text*, %struct.Text** %59, align 8, !tbaa !25
  %61 = call i1 @nish.Text.dispose(%struct.Text* %60)
  %62 = xor i1 %61, true
  br label %land.end.5

land.end.5:
  %63 = phi i1 [ false, %land.end.4 ], [ %62, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.25 to i8*), i1 %63)
  %64 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %65 = getelementptr inbounds %struct.Cx, %struct.Cx* %64, i32 0, i32 4
  %66 = load %struct.Text*, %struct.Text** %65, align 8, !tbaa !25
  %67 = call i1 @nish.Text.set(%struct.Text* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %68 = xor i1 %67, true
  br i1 %68, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %69 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %70 = getelementptr inbounds %struct.Cx, %struct.Cx* %69, i32 0, i32 4
  %71 = load %struct.Text*, %struct.Text** %70, align 8, !tbaa !25
  %72 = call i1 @nish.Text.splice(%struct.Text* %71, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %73 = xor i1 %72, true
  br label %land.end.7

land.end.7:
  %74 = phi i1 [ false, %land.end.5 ], [ %73, %land.rhs.7 ]
  br i1 %74, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %75 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %76 = getelementptr inbounds %struct.Cx, %struct.Cx* %75, i32 0, i32 4
  %77 = load %struct.Text*, %struct.Text** %76, align 8, !tbaa !25
  %78 = getelementptr inbounds %struct.Text, %struct.Text* %77, i32 0, i32 0
  %79 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %78, align 8, !tbaa !42
  %80 = call %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* %79)
  %81 = getelementptr inbounds %struct.nish_result.$TextBuf.en$Stale, %struct.nish_result.$TextBuf.en$Stale* %80, i32 0, i32 0
  %82 = load i1, i1* %81, align 1
  %83 = xor i1 %82, true
  br label %land.end.6

land.end.6:
  %84 = phi i1 [ false, %land.end.7 ], [ %83, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.26 to i8*), i1 %84)
  ret void
}

define internal void @floats(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %e.addr = alloca %struct.Effect*, align 8
  %0 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 1)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %1, i32 0, i32 5
  store %struct.Ref$f64* %3, %struct.Ref$f64** %4, align 8, !tbaa !17
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %5, i32 1)
  store %struct.Effect* %6, %struct.Effect** %e.addr, align 8
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %7, i32 0, i32 2
  %9 = load %struct.Signal$f64*, %struct.Signal$f64** %8, align 8, !tbaa !23
  %10 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %9, double 0x3FE0000000000000)
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %11, i32 0, i32 7
  %13 = load i32, i32* %12, align 4, !tbaa !19
  %14 = icmp eq i32 %13, 1
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.28 to i8*), i1 %15)
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 2
  %18 = load %struct.Signal$f64*, %struct.Signal$f64** %17, align 8, !tbaa !23
  %19 = fdiv double 0x0000000000000000, 0x0000000000000000
  %20 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %18, double %19)
  br i1 %20, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %21 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %21, i32 0, i32 2
  %23 = load %struct.Signal$f64*, %struct.Signal$f64** %22, align 8, !tbaa !23
  %24 = fdiv double 0x0000000000000000, 0x0000000000000000
  %25 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %23, double %24)
  br label %land.end.2

land.end.2:
  %26 = phi i1 [ false, %land.end ], [ %25, %land.rhs.2 ]
  br i1 %26, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %27 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %28 = getelementptr inbounds %struct.Cx, %struct.Cx* %27, i32 0, i32 7
  %29 = load i32, i32* %28, align 4, !tbaa !19
  %30 = icmp eq i32 %29, 3
  br label %land.end.1

land.end.1:
  %31 = phi i1 [ false, %land.end.2 ], [ %30, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.29 to i8*), i1 %31)
  %32 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %32, i32 0, i32 2
  %34 = load %struct.Signal$f64*, %struct.Signal$f64** %33, align 8, !tbaa !23
  %35 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %34, double 0x0000000000000000)
  br i1 %35, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %36 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %37 = getelementptr inbounds %struct.Cx, %struct.Cx* %36, i32 0, i32 2
  %38 = load %struct.Signal$f64*, %struct.Signal$f64** %37, align 8, !tbaa !23
  %39 = fneg double 0x0000000000000000
  %40 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %38, double %39)
  br label %land.end.4

land.end.4:
  %41 = phi i1 [ false, %land.end.1 ], [ %40, %land.rhs.4 ]
  br i1 %41, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %42 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %43 = getelementptr inbounds %struct.Cx, %struct.Cx* %42, i32 0, i32 7
  %44 = load i32, i32* %43, align 4, !tbaa !19
  %45 = icmp eq i32 %44, 4
  br label %land.end.3

land.end.3:
  %46 = phi i1 [ false, %land.end.4 ], [ %45, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.30 to i8*), i1 %46)
  %47 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %48 = call i1 @nish.Effect.dispose(%struct.Effect* %47)
  br i1 %48, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %49 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %50 = call i1 @nish.Effect.dispose(%struct.Effect* %49)
  %51 = xor i1 %50, true
  br label %land.end.7

land.end.7:
  %52 = phi i1 [ false, %land.end.3 ], [ %51, %land.rhs.7 ]
  br i1 %52, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %53 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %54 = getelementptr inbounds %struct.Cx, %struct.Cx* %53, i32 0, i32 2
  %55 = load %struct.Signal$f64*, %struct.Signal$f64** %54, align 8, !tbaa !23
  %56 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %55, double 0x4022000000000000)
  br label %land.end.6

land.end.6:
  %57 = phi i1 [ false, %land.end.7 ], [ %56, %land.rhs.6 ]
  br i1 %57, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %58 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %59 = getelementptr inbounds %struct.Cx, %struct.Cx* %58, i32 0, i32 7
  %60 = load i32, i32* %59, align 4, !tbaa !19
  %61 = icmp eq i32 %60, 4
  br label %land.end.5

land.end.5:
  %62 = phi i1 [ false, %land.end.6 ], [ %61, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.31 to i8*), i1 %62)
  ret void
}

define internal void @oneId(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %id.addr = alloca i32, align 4
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %twin.addr = alloca %struct.Store$$Cx*, align 8
  %Store$$Cx.obj = alloca %struct.Store$$Cx, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 3)
  store i32 %0, i32* %id.addr, align 4
  %1 = call i8* @nish_alloc_struct(i64 96)
  %2 = bitcast i8* %1 to %struct.Store$$Cx*
  %3 = load i32, i32* %id.addr, align 4
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %2, %struct.Rt* %rt, i32 %3)
  store %struct.Store$$Cx* %2, %struct.Store$$Cx** %s.addr, align 8
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = bitcast i8* %6 to %struct.Store$$Cx**
  %8 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %7, i64 2
  store %struct.Store$$Cx* %4, %struct.Store$$Cx** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %9 = load i32, i32* %id.addr, align 4
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %Store$$Cx.obj, %struct.Rt* %rt, i32 %9)
  store %struct.Store$$Cx* %Store$$Cx.obj, %struct.Store$$Cx** %twin.addr, align 8
  %10 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %10, %struct.Cx** %c.addr, align 8
  %11 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %12 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %13 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %11, %struct.Cx* %12, i32 1)
  %14 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %13)
  %15 = icmp eq i32 %14, 1
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.32 to i8*), i1 %15)
  %16 = load %struct.Store$$Cx*, %struct.Store$$Cx** %twin.addr, align 8
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %16, %struct.Cx* %17, i32 1)
  %19 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %18)
  %20 = xor i1 %19, true
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load %struct.Store$$Cx*, %struct.Store$$Cx** %twin.addr, align 8
  %22 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %23 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %21, %struct.Cx* %22, i32 2)
  %24 = call i1 @nish.Handler.fire(%struct.Handler* %23)
  %25 = xor i1 %24, true
  br label %land.end

land.end:
  %26 = phi i1 [ false, %entry ], [ %25, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.33 to i8*), i1 %26)
  %27 = load %struct.Store$$Cx*, %struct.Store$$Cx** %twin.addr, align 8
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = call %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* %27, %struct.Cx* %28, i32 1)
  %30 = call i1 @nish.Ref$f64.live(%struct.Ref$f64* %29)
  %31 = xor i1 %30, true
  br i1 %31, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %32 = load %struct.Store$$Cx*, %struct.Store$$Cx** %twin.addr, align 8
  %33 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %34 = call %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* %32, %struct.Cx* %33, i32 1)
  %35 = call i1 @nish.Ref$bool.live(%struct.Ref$bool* %34)
  %36 = xor i1 %35, true
  br label %land.end.1

land.end.1:
  %37 = phi i1 [ false, %land.end ], [ %36, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.34 to i8*), i1 %37)
  %38 = load %struct.Store$$Cx*, %struct.Store$$Cx** %twin.addr, align 8
  %39 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %40 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %38, %struct.Cx* %39, i32 2)
  %41 = call i1 @nish.Effect.dispose(%struct.Effect* %40)
  %42 = xor i1 %41, true
  br i1 %42, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %43 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %44 = getelementptr inbounds %struct.Cx, %struct.Cx* %43, i32 0, i32 7
  %45 = load i32, i32* %44, align 4, !tbaa !19
  %46 = icmp eq i32 %45, 0
  br label %land.end.2

land.end.2:
  %47 = phi i1 [ false, %land.end.1 ], [ %46, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.35 to i8*), i1 %47)
  ret void
}

define hidden void @opens(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %made.addr = alloca %struct.Scope*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %4 = load i32, i32* %3, align 4, !tbaa !19
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %5, i32* %6, align 4, !tbaa !19
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = bitcast i8* %7 to %struct.Scope*
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %10 = load %struct.Rt*, %struct.Rt** %9, align 8, !tbaa !21
  call void @nish.Scope.constructor(%struct.Scope* %8, %struct.Rt* %10)
  store %struct.Scope* %8, %struct.Scope** %made.addr, align 8
  %11 = load %struct.Scope*, %struct.Scope** %made.addr, align 8
  %12 = call i1 @nish.Scope.enter(%struct.Scope* %11)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i1 %12, i1* %13, align 1, !tbaa !20
  %14 = load %struct.Scope*, %struct.Scope** %made.addr, align 8
  %15 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store %struct.Scope* %14, %struct.Scope** %15, align 8, !tbaa !18
  ret void
}

define hidden void @leaves(%struct.Cx* noundef nonnull align 8 dereferenceable(64) nocapture %c) #0 {
entry:
  %o.addr = alloca %struct.Scope*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load %struct.Scope*, %struct.Scope** %0, align 8, !tbaa !18
  store %struct.Scope* %1, %struct.Scope** %o.addr, align 8
  %2 = load %struct.Scope*, %struct.Scope** %o.addr, align 8
  %3 = icmp ne %struct.Scope* %2, null
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load %struct.Scope*, %struct.Scope** %o.addr, align 8
  %5 = call i1 @nish.Scope.leave(%struct.Scope* %4)
  br label %land.end

land.end:
  %6 = phi i1 [ false, %entry ], [ %5, %land.rhs ]
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  store i1 %6, i1* %7, align 1, !tbaa !20
  ret void
}

define internal void @order(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %outer.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %inner.addr = alloca %struct.Scope*, align 8
  %Scope.obj.1 = alloca %struct.Scope, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %apart.addr = alloca %struct.Scope*, align 8
  %Scope.obj.2 = alloca %struct.Scope, align 8
  %around.addr = alloca %struct.Scope*, align 8
  %Scope.obj.3 = alloca %struct.Scope, align 8
  %d.addr = alloca %struct.Cx*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %e.addr = alloca %struct.Cx*, align 8
  %held.addr = alloca %struct.Scope*, align 8
  %f.addr = alloca %struct.Cx*, align 8
  %g.addr = alloca %struct.Cx*, align 8
  %left.addr = alloca %struct.Scope*, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %outer.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.1, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.1, %struct.Scope** %inner.addr, align 8
  %0 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %1 = call i1 @nish.Scope.enter(%struct.Scope* %0)
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %3 = call i1 @nish.Scope.enter(%struct.Scope* %2)
  %4 = xor i1 %3, true
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.36 to i8*), i1 %5)
  %6 = load %struct.Scope*, %struct.Scope** %inner.addr, align 8
  %7 = call i1 @nish.Scope.enter(%struct.Scope* %6)
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.37 to i8*), i1 %7)
  %8 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %9 = call i1 @nish.Scope.leave(%struct.Scope* %8)
  %10 = xor i1 %9, true
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.38 to i8*), i1 %10)
  %11 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %11, %struct.Cx** %c.addr, align 8
  %12 = load %struct.Scope*, %struct.Scope** %inner.addr, align 8
  %13 = call i1 @nish.Scope.leave(%struct.Scope* %12)
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = load %struct.Scope*, %struct.Scope** %inner.addr, align 8
  %15 = call i1 @nish.Scope.dispose(%struct.Scope* %14)
  br label %land.end.2

land.end.2:
  %16 = phi i1 [ false, %land.end ], [ %15, %land.rhs.2 ]
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %17, i32 0, i32 1
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %18, align 8, !tbaa !22
  %20 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %19, i32 0, i32 0
  %21 = load %struct.Ref$i32*, %struct.Ref$i32** %20, align 8, !tbaa !36
  %22 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %21)
  %23 = xor i1 %22, true
  br label %land.end.1

land.end.1:
  %24 = phi i1 [ false, %land.end.2 ], [ %23, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.39 to i8*), i1 %24)
  %25 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %26 = call i1 @nish.Scope.leave(%struct.Scope* %25)
  br i1 %26, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %27 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %28 = call i1 @nish.Scope.leave(%struct.Scope* %27)
  %29 = xor i1 %28, true
  br label %land.end.4

land.end.4:
  %30 = phi i1 [ false, %land.end.1 ], [ %29, %land.rhs.4 ]
  br i1 %30, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %31 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %32 = call i1 @nish.Scope.dispose(%struct.Scope* %31)
  br label %land.end.3

land.end.3:
  %33 = phi i1 [ false, %land.end.4 ], [ %32, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.40 to i8*), i1 %33)
  %34 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %35 = call i1 @nish.Scope.enter(%struct.Scope* %34)
  %36 = xor i1 %35, true
  br i1 %36, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %37 = load %struct.Scope*, %struct.Scope** %outer.addr, align 8
  %38 = call i1 @nish.Scope.dispose(%struct.Scope* %37)
  %39 = xor i1 %38, true
  br label %land.end.5

land.end.5:
  %40 = phi i1 [ false, %land.end.3 ], [ %39, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.41 to i8*), i1 %40)
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.2, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.2, %struct.Scope** %apart.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj.3, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj.3, %struct.Scope** %around.addr, align 8
  %41 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %42 = call i1 @nish.Scope.enter(%struct.Scope* %41)
  %43 = load %struct.Scope*, %struct.Scope** %apart.addr, align 8
  %44 = call i1 @nish.Scope.enter(%struct.Scope* %43)
  %45 = load %struct.Scope*, %struct.Scope** %apart.addr, align 8
  %46 = call i1 @nish.Scope.dispose(%struct.Scope* %45)
  br i1 %46, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %47 = load %struct.Scope*, %struct.Scope** %apart.addr, align 8
  %48 = call i1 @nish.Scope.leave(%struct.Scope* %47)
  %49 = xor i1 %48, true
  br label %land.end.6

land.end.6:
  %50 = phi i1 [ false, %land.end.5 ], [ %49, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.42 to i8*), i1 %50)
  %51 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %51, %struct.Cx** %d.addr, align 8
  %52 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %53 = call i1 @nish.Scope.leave(%struct.Scope* %52)
  br i1 %53, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %54 = load %struct.Scope*, %struct.Scope** %around.addr, align 8
  %55 = call i1 @nish.Scope.dispose(%struct.Scope* %54)
  br label %land.end.8

land.end.8:
  %56 = phi i1 [ false, %land.end.6 ], [ %55, %land.rhs.8 ]
  br i1 %56, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %57 = load %struct.Cx*, %struct.Cx** %d.addr, align 8
  %58 = getelementptr inbounds %struct.Cx, %struct.Cx* %57, i32 0, i32 1
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %58, align 8, !tbaa !22
  %60 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %59, i32 0, i32 0
  %61 = load %struct.Ref$i32*, %struct.Ref$i32** %60, align 8, !tbaa !36
  %62 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %61)
  %63 = xor i1 %62, true
  br label %land.end.7

land.end.7:
  %64 = phi i1 [ false, %land.end.8 ], [ %63, %land.rhs.7 ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.43 to i8*), i1 %64)
  %65 = call %struct.Cx* @one(%struct.Rt* %rt)
  %66 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %s, %struct.Cx* %65, i32 4)
  store %struct.Handler* %66, %struct.Handler** %h.addr, align 8
  %67 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %68 = call i1 @nish.Handler.fire(%struct.Handler* %67)
  br i1 %68, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %69 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %70 = call i1 @nish.Handler.dispose(%struct.Handler* %69)
  br label %land.end.10

land.end.10:
  %71 = phi i1 [ false, %land.end.7 ], [ %70, %land.rhs.10 ]
  br i1 %71, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %72 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %73 = call i1 @nish.Handler.fire(%struct.Handler* %72)
  %74 = xor i1 %73, true
  br label %land.end.9

land.end.9:
  %75 = phi i1 [ false, %land.end.10 ], [ %74, %land.rhs.9 ]
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.44 to i8*), i1 %75)
  %76 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %76, %struct.Cx** %e.addr, align 8
  %77 = call i8* @nish_alloc_struct(i64 16)
  %78 = bitcast i8* %77 to %struct.Scope*
  call void @nish.Scope.constructor(%struct.Scope* %78, %struct.Rt* %rt)
  store %struct.Scope* %78, %struct.Scope** %held.addr, align 8
  %79 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %80 = load %struct.Scope*, %struct.Scope** %held.addr, align 8
  %81 = getelementptr inbounds %struct.Cx, %struct.Cx* %79, i32 0, i32 6
  store %struct.Scope* %80, %struct.Scope** %81, align 8, !tbaa !18
  %82 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %83 = getelementptr inbounds %struct.Cx, %struct.Cx* %82, i32 0, i32 8
  store i1 true, i1* %83, align 1, !tbaa !20
  %84 = load %struct.Scope*, %struct.Scope** %held.addr, align 8
  %85 = call i1 @nish.Scope.enter(%struct.Scope* %84)
  %86 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %87 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %s, %struct.Cx* %86, i32 4)
  %88 = call i1 @nish.Handler.fire(%struct.Handler* %87)
  %89 = load %struct.Cx*, %struct.Cx** %e.addr, align 8
  %90 = getelementptr inbounds %struct.Cx, %struct.Cx* %89, i32 0, i32 8
  %91 = load i1, i1* %90, align 1, !tbaa !20
  %92 = xor i1 %91, true
  br i1 %92, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %93 = load %struct.Scope*, %struct.Scope** %held.addr, align 8
  %94 = call i1 @nish.Scope.leave(%struct.Scope* %93)
  br label %land.end.12

land.end.12:
  %95 = phi i1 [ false, %land.end.9 ], [ %94, %land.rhs.12 ]
  br i1 %95, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %96 = load %struct.Scope*, %struct.Scope** %held.addr, align 8
  %97 = call i1 @nish.Scope.dispose(%struct.Scope* %96)
  br label %land.end.11

land.end.11:
  %98 = phi i1 [ false, %land.end.12 ], [ %97, %land.rhs.11 ]
  call void @expect(i8* bitcast ({ i64, [48 x i8] }* @.str.45 to i8*), i1 %98)
  %99 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %99, %struct.Cx** %f.addr, align 8
  %100 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %101 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %100, i32 3)
  %102 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %102, %struct.Cx** %g.addr, align 8
  %103 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %104 = getelementptr inbounds %struct.Cx, %struct.Cx* %103, i32 0, i32 6
  %105 = load %struct.Scope*, %struct.Scope** %104, align 8, !tbaa !18
  store %struct.Scope* %105, %struct.Scope** %left.addr, align 8
  %106 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %107 = getelementptr inbounds %struct.Cx, %struct.Cx* %106, i32 0, i32 8
  %108 = load i1, i1* %107, align 1, !tbaa !20
  br i1 %108, label %land.rhs.14, label %land.end.14

land.rhs.14:
  %109 = load %struct.Scope*, %struct.Scope** %left.addr, align 8
  %110 = icmp ne %struct.Scope* %109, null
  br label %land.end.14

land.end.14:
  %111 = phi i1 [ false, %land.end.11 ], [ %110, %land.rhs.14 ]
  br i1 %111, label %land.rhs.13, label %land.end.13

land.rhs.13:
  %112 = load %struct.Scope*, %struct.Scope** %left.addr, align 8
  %113 = call i1 @nish.Scope.leave(%struct.Scope* %112)
  %114 = xor i1 %113, true
  br label %land.end.13

land.end.13:
  %115 = phi i1 [ false, %land.end.14 ], [ %114, %land.rhs.13 ]
  call void @expect(i8* bitcast ({ i64, [47 x i8] }* @.str.46 to i8*), i1 %115)
  %116 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %117 = getelementptr inbounds %struct.Cx, %struct.Cx* %116, i32 0, i32 1
  %118 = load %struct.Signal$i32*, %struct.Signal$i32** %117, align 8, !tbaa !22
  %119 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %118, i32 2)
  %120 = load %struct.Cx*, %struct.Cx** %f.addr, align 8
  %121 = getelementptr inbounds %struct.Cx, %struct.Cx* %120, i32 0, i32 7
  %122 = load i32, i32* %121, align 4, !tbaa !19
  %123 = icmp eq i32 %122, 2
  br i1 %123, label %land.rhs.17, label %land.end.17

land.rhs.17:
  %124 = load %struct.Scope*, %struct.Scope** %left.addr, align 8
  %125 = icmp ne %struct.Scope* %124, null
  br label %land.end.17

land.end.17:
  %126 = phi i1 [ false, %land.end.13 ], [ %125, %land.rhs.17 ]
  br i1 %126, label %land.rhs.16, label %land.end.16

land.rhs.16:
  %127 = load %struct.Scope*, %struct.Scope** %left.addr, align 8
  %128 = call i1 @nish.Scope.dispose(%struct.Scope* %127)
  %129 = xor i1 %128, true
  br label %land.end.16

land.end.16:
  %130 = phi i1 [ false, %land.end.17 ], [ %129, %land.rhs.16 ]
  br i1 %130, label %land.rhs.15, label %land.end.15

land.rhs.15:
  %131 = load %struct.Cx*, %struct.Cx** %g.addr, align 8
  %132 = getelementptr inbounds %struct.Cx, %struct.Cx* %131, i32 0, i32 1
  %133 = load %struct.Signal$i32*, %struct.Signal$i32** %132, align 8, !tbaa !22
  %134 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %133, i32 0, i32 0
  %135 = load %struct.Ref$i32*, %struct.Ref$i32** %134, align 8, !tbaa !36
  %136 = call i1 @nish.Ref$i32.live(%struct.Ref$i32* %135)
  br label %land.end.15

land.end.15:
  %137 = phi i1 [ false, %land.end.16 ], [ %136, %land.rhs.15 ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.47 to i8*), i1 %137)
  ret void
}

define hidden void @writeX(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !23
  %2 = call double @nish.Signal$f64.get(%struct.Signal$f64* %1)
  call void @nish.TextBuf.f64(%struct.TextBuf* %out, double %2)
  ret void
}

define hidden void @writeA(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(64) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !22
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  call void @nish.TextBuf.i32(%struct.TextBuf* %out, i32 %2)
  ret void
}

define internal void @numbers(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %x.addr = alloca %struct.Ref$$TextBuf*, align 8
  %a.addr = alloca %struct.Ref$$TextBuf*, align 8
  %low32.addr = alloca i32, align 4
  %0 = call %struct.Cx* @one(%struct.Rt* %rt)
  store %struct.Cx* %0, %struct.Cx** %c.addr, align 8
  %1 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %2 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %1, i32 2)
  store %struct.Ref$$TextBuf* %2, %struct.Ref$$TextBuf** %x.addr, align 8
  %3 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %4 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %s, %struct.Cx* %3, i32 3)
  store %struct.Ref$$TextBuf* %4, %struct.Ref$$TextBuf** %a.addr, align 8
  store i32 -2147483648, i32* %low32.addr, align 4
  %5 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %5, i32 0, i32 1
  %7 = load %struct.Signal$i32*, %struct.Signal$i32** %6, align 8, !tbaa !22
  %8 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %7, i32 0)
  br i1 %8, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %9 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %10 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %9)
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %10)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call zeroext i1 @nish_str_eq(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.49 to i8*))
  br label %land.end.2

land.end.2:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs.2 ]
  br i1 %15, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %16 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %16, i32 0, i32 1
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %17, align 8, !tbaa !22
  %19 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %18, i32 -7)
  br label %land.end.1

land.end.1:
  %20 = phi i1 [ false, %land.end.2 ], [ %19, %land.rhs.1 ]
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %22 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %21)
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  %26 = call zeroext i1 @nish_str_eq(i8* %25, i8* bitcast ({ i64, [3 x i8] }* @.str.50 to i8*))
  br label %land.end

land.end:
  %27 = phi i1 [ false, %land.end.1 ], [ %26, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.48 to i8*), i1 %27)
  %28 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %29 = getelementptr inbounds %struct.Cx, %struct.Cx* %28, i32 0, i32 1
  %30 = load %struct.Signal$i32*, %struct.Signal$i32** %29, align 8, !tbaa !22
  %31 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %30, i32 2147483647)
  br i1 %31, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %32 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %33 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %32)
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call zeroext i1 @nish_str_eq(i8* %36, i8* bitcast ({ i64, [11 x i8] }* @.str.52 to i8*))
  br label %land.end.5

land.end.5:
  %38 = phi i1 [ false, %land.end ], [ %37, %land.rhs.5 ]
  br i1 %38, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %39 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %39, i32 0, i32 1
  %41 = load %struct.Signal$i32*, %struct.Signal$i32** %40, align 8, !tbaa !22
  %42 = load i32, i32* %low32.addr, align 4
  %43 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %41, i32 %42)
  br label %land.end.4

land.end.4:
  %44 = phi i1 [ false, %land.end.5 ], [ %43, %land.rhs.4 ]
  br i1 %44, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %45 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %46 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %45)
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  %50 = call zeroext i1 @nish_str_eq(i8* %49, i8* bitcast ({ i64, [12 x i8] }* @.str.53 to i8*))
  br label %land.end.3

land.end.3:
  %51 = phi i1 [ false, %land.end.4 ], [ %50, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.51 to i8*), i1 %51)
  %52 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %53 = getelementptr inbounds %struct.Cx, %struct.Cx* %52, i32 0, i32 1
  %54 = load %struct.Signal$i32*, %struct.Signal$i32** %53, align 8, !tbaa !22
  %55 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %54, i32 1000000000)
  br i1 %55, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %56 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %57 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %56)
  %58 = call i64 @nish_arena_mark()
  %59 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %57)
  %60 = call i8* @nish_arena_keep(i64 %58, i8* %59)
  %61 = call zeroext i1 @nish_str_eq(i8* %60, i8* bitcast ({ i64, [11 x i8] }* @.str.55 to i8*))
  br label %land.end.8

land.end.8:
  %62 = phi i1 [ false, %land.end.3 ], [ %61, %land.rhs.8 ]
  br i1 %62, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %63 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %64 = getelementptr inbounds %struct.Cx, %struct.Cx* %63, i32 0, i32 1
  %65 = load %struct.Signal$i32*, %struct.Signal$i32** %64, align 8, !tbaa !22
  %66 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %65, i32 -90210)
  br label %land.end.7

land.end.7:
  %67 = phi i1 [ false, %land.end.8 ], [ %66, %land.rhs.7 ]
  br i1 %67, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %68 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %a.addr, align 8
  %69 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %68)
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  %73 = call zeroext i1 @nish_str_eq(i8* %72, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*))
  br label %land.end.6

land.end.6:
  %74 = phi i1 [ false, %land.end.7 ], [ %73, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.54 to i8*), i1 %74)
  %75 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %76 = getelementptr inbounds %struct.Cx, %struct.Cx* %75, i32 0, i32 2
  %77 = load %struct.Signal$f64*, %struct.Signal$f64** %76, align 8, !tbaa !23
  %78 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %77, double 0x3FB999999999999A)
  br i1 %78, label %land.rhs.13, label %land.end.13

land.rhs.13:
  %79 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %80 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %79)
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  %84 = call zeroext i1 @nish_str_eq(i8* %83, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  br label %land.end.13

land.end.13:
  %85 = phi i1 [ false, %land.end.6 ], [ %84, %land.rhs.13 ]
  br i1 %85, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %86 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %87 = getelementptr inbounds %struct.Cx, %struct.Cx* %86, i32 0, i32 2
  %88 = load %struct.Signal$f64*, %struct.Signal$f64** %87, align 8, !tbaa !23
  %89 = fneg double 0x3FF8000000000000
  %90 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %88, double %89)
  br label %land.end.12

land.end.12:
  %91 = phi i1 [ false, %land.end.13 ], [ %90, %land.rhs.12 ]
  br i1 %91, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %92 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %93 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %92)
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %93)
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  %97 = call zeroext i1 @nish_str_eq(i8* %96, i8* bitcast ({ i64, [5 x i8] }* @.str.59 to i8*))
  br label %land.end.11

land.end.11:
  %98 = phi i1 [ false, %land.end.12 ], [ %97, %land.rhs.11 ]
  br i1 %98, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %99 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %100 = getelementptr inbounds %struct.Cx, %struct.Cx* %99, i32 0, i32 2
  %101 = load %struct.Signal$f64*, %struct.Signal$f64** %100, align 8, !tbaa !23
  %102 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %101, double 0x4008000000000000)
  br label %land.end.10

land.end.10:
  %103 = phi i1 [ false, %land.end.11 ], [ %102, %land.rhs.10 ]
  br i1 %103, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %104 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %105 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %104)
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  %109 = call zeroext i1 @nish_str_eq(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.60 to i8*))
  br label %land.end.9

land.end.9:
  %110 = phi i1 [ false, %land.end.10 ], [ %109, %land.rhs.9 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.57 to i8*), i1 %110)
  %111 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %112 = getelementptr inbounds %struct.Cx, %struct.Cx* %111, i32 0, i32 2
  %113 = load %struct.Signal$f64*, %struct.Signal$f64** %112, align 8, !tbaa !23
  %114 = fdiv double 0x0000000000000000, 0x0000000000000000
  %115 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %113, double %114)
  br i1 %115, label %land.rhs.16, label %land.end.16

land.rhs.16:
  %116 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %117 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %116)
  %118 = call i64 @nish_arena_mark()
  %119 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %117)
  %120 = call i8* @nish_arena_keep(i64 %118, i8* %119)
  %121 = call zeroext i1 @nish_str_eq(i8* %120, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*))
  br label %land.end.16

land.end.16:
  %122 = phi i1 [ false, %land.end.9 ], [ %121, %land.rhs.16 ]
  br i1 %122, label %land.rhs.15, label %land.end.15

land.rhs.15:
  %123 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %124 = getelementptr inbounds %struct.Cx, %struct.Cx* %123, i32 0, i32 2
  %125 = load %struct.Signal$f64*, %struct.Signal$f64** %124, align 8, !tbaa !23
  %126 = fdiv double 0x3FF0000000000000, 0x0000000000000000
  %127 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %125, double %126)
  br label %land.end.15

land.end.15:
  %128 = phi i1 [ false, %land.end.16 ], [ %127, %land.rhs.15 ]
  br i1 %128, label %land.rhs.14, label %land.end.14

land.rhs.14:
  %129 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %130 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %129)
  %131 = call i64 @nish_arena_mark()
  %132 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %130)
  %133 = call i8* @nish_arena_keep(i64 %131, i8* %132)
  %134 = call zeroext i1 @nish_str_eq(i8* %133, i8* bitcast ({ i64, [9 x i8] }* @.str.63 to i8*))
  br label %land.end.14

land.end.14:
  %135 = phi i1 [ false, %land.end.15 ], [ %134, %land.rhs.14 ]
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.61 to i8*), i1 %135)
  %136 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %137 = getelementptr inbounds %struct.Cx, %struct.Cx* %136, i32 0, i32 2
  %138 = load %struct.Signal$f64*, %struct.Signal$f64** %137, align 8, !tbaa !23
  %139 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %138, double 0x7E37E43C8800759C)
  br i1 %139, label %land.rhs.19, label %land.end.19

land.rhs.19:
  %140 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %141 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %140)
  %142 = call i64 @nish_arena_mark()
  %143 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %141)
  %144 = call i8* @nish_arena_keep(i64 %142, i8* %143)
  %145 = call zeroext i1 @nish_str_eq(i8* %144, i8* bitcast ({ i64, [7 x i8] }* @.str.65 to i8*))
  br label %land.end.19

land.end.19:
  %146 = phi i1 [ false, %land.end.14 ], [ %145, %land.rhs.19 ]
  br i1 %146, label %land.rhs.18, label %land.end.18

land.rhs.18:
  %147 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %148 = getelementptr inbounds %struct.Cx, %struct.Cx* %147, i32 0, i32 2
  %149 = load %struct.Signal$f64*, %struct.Signal$f64** %148, align 8, !tbaa !23
  %150 = fneg double 0x01AA74FE1C1E8909
  %151 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %149, double %150)
  br label %land.end.18

land.end.18:
  %152 = phi i1 [ false, %land.end.19 ], [ %151, %land.rhs.18 ]
  br i1 %152, label %land.rhs.17, label %land.end.17

land.rhs.17:
  %153 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %x.addr, align 8
  %154 = call %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* %153)
  %155 = call i64 @nish_arena_mark()
  %156 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %154)
  %157 = call i8* @nish_arena_keep(i64 %155, i8* %156)
  %158 = call zeroext i1 @nish_str_eq(i8* %157, i8* bitcast ({ i64, [24 x i8] }* @.str.66 to i8*))
  br label %land.end.17

land.end.17:
  %159 = phi i1 [ false, %land.end.18 ], [ %158, %land.rhs.17 ]
  call void @expect(i8* bitcast ({ i64, [41 x i8] }* @.str.64 to i8*), i1 %159)
  ret void
}

define internal void @utf8(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %t.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %b.addr = alloca %struct.TextBuf*, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [11 x i8] }* @.str.67 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %t.addr, align 8
  %0 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %1 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %0)
  %2 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %1, i32 0, i32 1
  %3 = load i32, i32* %2, align 4, !tbaa !34
  %4 = icmp eq i32 %3, 10
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %6 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %5)
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call zeroext i1 @nish_str_eq(i8* %9, i8* bitcast ({ i64, [11 x i8] }* @.str.67 to i8*))
  br label %land.end

land.end:
  %11 = phi i1 [ false, %entry ], [ %10, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.68 to i8*), i1 %11)
  %12 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %13 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %12)
  store %struct.TextBuf* %13, %struct.TextBuf** %b.addr, align 8
  %14 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %15 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %14, i32 0)
  %16 = icmp eq i8 %15, 97
  br i1 %16, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %17 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %18 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %17, i32 1)
  %19 = icmp eq i8 %18, 195
  br label %land.end.3

land.end.3:
  %20 = phi i1 [ false, %land.end ], [ %19, %land.rhs.3 ]
  br i1 %20, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %21 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %22 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %21, i32 2)
  %23 = icmp eq i8 %22, 169
  br label %land.end.2

land.end.2:
  %24 = phi i1 [ false, %land.end.3 ], [ %23, %land.rhs.2 ]
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %26 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %25, i32 10)
  %27 = icmp eq i8 %26, 0
  br label %land.end.1

land.end.1:
  %28 = phi i1 [ false, %land.end.2 ], [ %27, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.69 to i8*), i1 %28)
  %29 = load %struct.TextBuf*, %struct.TextBuf** %b.addr, align 8
  %30 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %29, i32 -1)
  %31 = icmp eq i8 %30, 0
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.70 to i8*), i1 %31)
  %32 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %33 = call i1 @nish.Text.splice(%struct.Text* %32, i32 2, i32 3, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %34 = xor i1 %33, true
  call void @expect(i8* bitcast ({ i64, [50 x i8] }* @.str.71 to i8*), i1 %34)
  %35 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %36 = call i1 @nish.Text.splice(%struct.Text* %35, i32 3, i32 5, i8* bitcast ({ i64, [2 x i8] }* @.str.27 to i8*))
  %37 = xor i1 %36, true
  br i1 %37, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %38 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %39 = call i1 @nish.Text.splice(%struct.Text* %38, i32 6, i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.73 to i8*))
  %40 = xor i1 %39, true
  br label %land.end.4

land.end.4:
  %41 = phi i1 [ false, %land.end.1 ], [ %40, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.72 to i8*), i1 %41)
  %42 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %43 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %42)
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call zeroext i1 @nish_str_eq(i8* %46, i8* bitcast ({ i64, [11 x i8] }* @.str.67 to i8*))
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.74 to i8*), i1 %47)
  %48 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %49 = call i1 @nish.Text.splice(%struct.Text* %48, i32 3, i32 6, i8* bitcast ({ i64, [3 x i8] }* @.str.76 to i8*))
  br i1 %49, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %50 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %51 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %50)
  %52 = call i64 @nish_arena_mark()
  %53 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %51)
  %54 = call i8* @nish_arena_keep(i64 %52, i8* %53)
  %55 = call zeroext i1 @nish_str_eq(i8* %54, i8* bitcast ({ i64, [10 x i8] }* @.str.77 to i8*))
  br label %land.end.5

land.end.5:
  %56 = phi i1 [ false, %land.end.4 ], [ %55, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.75 to i8*), i1 %56)
  %57 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %58 = call i1 @nish.Text.splice(%struct.Text* %57, i32 1, i32 3, i8* bitcast ({ i64, [5 x i8] }* @.str.79 to i8*))
  br i1 %58, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %59 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %60 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %59)
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %60)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  %64 = call zeroext i1 @nish_str_eq(i8* %63, i8* bitcast ({ i64, [12 x i8] }* @.str.80 to i8*))
  br label %land.end.6

land.end.6:
  %65 = phi i1 [ false, %land.end.5 ], [ %64, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.78 to i8*), i1 %65)
  %66 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %67 = call i1 @nish.Text.splice(%struct.Text* %66, i32 5, i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.73 to i8*))
  br i1 %67, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %68 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %69 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %68)
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  %73 = call zeroext i1 @nish_str_eq(i8* %72, i8* bitcast ({ i64, [10 x i8] }* @.str.82 to i8*))
  br label %land.end.7

land.end.7:
  %74 = phi i1 [ false, %land.end.6 ], [ %73, %land.rhs.7 ]
  call void @expect(i8* bitcast ({ i64, [11 x i8] }* @.str.81 to i8*), i1 %74)
  %75 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %76 = call i1 @nish.Text.splice(%struct.Text* %75, i32 0, i32 0, i8* bitcast ({ i64, [20 x i8] }* @.str.84 to i8*))
  br i1 %76, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %77 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %78 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %77)
  %79 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %78, i32 0, i32 1
  %80 = load i32, i32* %79, align 4, !tbaa !34
  %81 = icmp eq i32 %80, 28
  br label %land.end.8

land.end.8:
  %82 = phi i1 [ false, %land.end.7 ], [ %81, %land.rhs.8 ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.83 to i8*), i1 %82)
  %83 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %84 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %83)
  %85 = call i64 @nish_arena_mark()
  %86 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %84)
  %87 = call i8* @nish_arena_keep(i64 %85, i8* %86)
  %88 = call zeroext i1 @nish_str_eq(i8* %87, i8* bitcast ({ i64, [29 x i8] }* @.str.86 to i8*))
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.85 to i8*), i1 %88)
  %89 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %90 = call i1 @nish.Text.set(%struct.Text* %89, i8* bitcast ({ i64, [3 x i8] }* @.str.88 to i8*))
  br i1 %90, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %91 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %92 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %91)
  %93 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %92, i32 0, i32 1
  %94 = load i32, i32* %93, align 4, !tbaa !34
  %95 = icmp eq i32 %94, 2
  br label %land.end.10

land.end.10:
  %96 = phi i1 [ false, %land.end.8 ], [ %95, %land.rhs.10 ]
  br i1 %96, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %97 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %98 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %97)
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %98)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call zeroext i1 @nish_str_eq(i8* %101, i8* bitcast ({ i64, [3 x i8] }* @.str.88 to i8*))
  br label %land.end.9

land.end.9:
  %103 = phi i1 [ false, %land.end.10 ], [ %102, %land.rhs.9 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.87 to i8*), i1 %103)
  %104 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %105 = call i1 @nish.Text.set(%struct.Text* %104, i8* bitcast ({ i64, [1 x i8] }* @.str.73 to i8*))
  br i1 %105, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %106 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %107 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %106)
  %108 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %107, i32 0, i32 1
  %109 = load i32, i32* %108, align 4, !tbaa !34
  %110 = icmp eq i32 %109, 0
  br label %land.end.12

land.end.12:
  %111 = phi i1 [ false, %land.end.9 ], [ %110, %land.rhs.12 ]
  br i1 %111, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %112 = load %struct.Text*, %struct.Text** %t.addr, align 8
  %113 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %112)
  %114 = call i64 @nish_arena_mark()
  %115 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %113)
  %116 = call i8* @nish_arena_keep(i64 %114, i8* %115)
  %117 = call zeroext i1 @nish_str_eq(i8* %116, i8* bitcast ({ i64, [1 x i8] }* @.str.73 to i8*))
  br label %land.end.11

land.end.11:
  %118 = phi i1 [ false, %land.end.12 ], [ %117, %land.rhs.11 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.89 to i8*), i1 %118)
  ret void
}

define internal void @closing() #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %sc.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %Text.obj = alloca %struct.Text, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call i32 @nish.Rt.room(%struct.Rt* %2)
  %4 = icmp sgt i32 %3, 0
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.90 to i8*), i1 %4)
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %5)
  store %struct.Scope* %Scope.obj, %struct.Scope** %sc.addr, align 8
  %6 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %7 = call i1 @nish.Rt.close(%struct.Rt* %6)
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = call i1 @nish.Rt.close(%struct.Rt* %8)
  %10 = xor i1 %9, true
  br label %land.end

land.end:
  %11 = phi i1 [ false, %entry ], [ %10, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [15 x i8] }* @.str.91 to i8*), i1 %11)
  %12 = load %struct.Scope*, %struct.Scope** %sc.addr, align 8
  %13 = call i1 @nish.Scope.enter(%struct.Scope* %12)
  %14 = xor i1 %13, true
  br i1 %14, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %15 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %16 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %15, i1 true)
  %17 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %16, i1 false)
  %18 = xor i1 %17, true
  br label %land.end.2

land.end.2:
  %19 = phi i1 [ false, %land.end ], [ %18, %land.rhs.2 ]
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.93 to i8*))
  %21 = call i1 @nish.Text.set(%struct.Text* %Text.obj, i8* bitcast ({ i64, [2 x i8] }* @.str.94 to i8*))
  %22 = xor i1 %21, true
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %land.end.2 ], [ %22, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.92 to i8*), i1 %23)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %other.addr = alloca %struct.Store$$Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [12 x i8] }* @.str.95 to i8*))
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
  %14 = call i8* @nish_alloc_struct(i64 96)
  %15 = bitcast i8* %14 to %struct.Store$$Cx*
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %17 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %18 = call i32 @nish.Rt.addStore(%struct.Rt* %17, i32 2)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %15, %struct.Rt* %16, i32 %18)
  store %struct.Store$$Cx* %15, %struct.Store$$Cx** %other.addr, align 8
  %19 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* %21 to %struct.Store$$Cx**
  %23 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %22, i64 0
  store %struct.Store$$Cx* %19, %struct.Store$$Cx** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %other.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = bitcast i8* %26 to %struct.Store$$Cx**
  %28 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %27, i64 1
  store %struct.Store$$Cx* %24, %struct.Store$$Cx** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %30 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %31 = load %struct.Store$$Cx*, %struct.Store$$Cx** %other.addr, align 8
  call void @kinds(%struct.Rt* %29, %struct.Store$$Cx* %30, %struct.Store$$Cx* %31)
  %32 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %33 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @reads(%struct.Rt* %32, %struct.Store$$Cx* %33)
  %34 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %35 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @floats(%struct.Rt* %34, %struct.Store$$Cx* %35)
  %36 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @oneId(%struct.Rt* %36)
  %37 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %38 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @order(%struct.Rt* %37, %struct.Store$$Cx* %38)
  %39 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %40 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @numbers(%struct.Rt* %39, %struct.Store$$Cx* %40)
  %41 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @utf8(%struct.Rt* %41)
  call void @closing()
  %42 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %43 = call i32 @nish.Suite.done(%struct.Suite* %42)
  ret i32 %43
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
!16 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !14, i64 56, !15, i64 60}
!17 = !{!16, !13, i64 40}
!18 = !{!16, !13, i64 48}
!19 = !{!16, !14, i64 56}
!20 = !{!16, !15, i64 60}
!21 = !{!16, !13, i64 0}
!22 = !{!16, !13, i64 8}
!23 = !{!16, !13, i64 16}
!24 = !{!16, !13, i64 24}
!25 = !{!16, !13, i64 32}
!26 = !{!"Aim", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40}
!27 = !{!26, !13, i64 0}
!28 = !{!26, !13, i64 8}
!29 = !{!26, !13, i64 16}
!30 = !{!26, !13, i64 24}
!31 = !{!26, !13, i64 32}
!32 = !{!26, !13, i64 40}
!33 = !{!"TextBuf", !13, i64 0, !14, i64 8, !15, i64 12}
!34 = !{!33, !14, i64 8}
!35 = !{!"Signal$i32", !13, i64 0}
!36 = !{!35, !13, i64 0}
!37 = !{!"Signal$f64", !13, i64 0}
!38 = !{!37, !13, i64 0}
!39 = !{!"Signal$bool", !13, i64 0}
!40 = !{!39, !13, i64 0}
!41 = !{!"Text", !13, i64 0, !14, i64 8}
!42 = !{!41, !13, i64 0}
!43 = !{i32 8, !"cf-protection-branch", i32 1}
!44 = !{i32 8, !"cf-protection-return", i32 1}
!45 = !{i32 8, !"branch-target-enforcement", i32 1}
!46 = !{i32 8, !"sign-return-address", i32 1}
!47 = !{i32 4, !"probe-stack", !"inline-asm"}
