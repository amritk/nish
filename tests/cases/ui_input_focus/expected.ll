%struct.Seen = type { i8*, %struct.nish_array*, %struct.UiEvent* }
%struct.World = type { %struct.Rt*, %struct.Ui*, %struct.Store$$Seen*, %struct.Input*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.UiNode* }
%struct.Guard = type { %struct.Focus*, %struct.UiNode*, %struct.UiNode* }
%struct.Flip = type { %struct.Signal$bool* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Store$$Seen = type { %struct.Rt*, i32, %struct.Cells$$Seen$i32*, %struct.Cells$$Seen$f64*, %struct.Cells$$Seen$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Seen$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Store$$Guard = type { %struct.Rt*, i32, %struct.Cells$$Guard$i32*, %struct.Cells$$Guard$f64*, %struct.Cells$$Guard$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Guard$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Guard$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Guard$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.Store$$Flip = type { %struct.Rt*, i32, %struct.Cells$$Flip$i32*, %struct.Cells$$Flip$f64*, %struct.Cells$$Flip$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Flip$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Flip$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Flip$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, %struct.UiNode*, %struct.Pace*, double, %struct.Sides*, %struct.Input*, %struct.Handler*, %struct.Handler*, double, double }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
%struct.Sides = type { double, double, double, double }
%struct.Cells$$Binding$$TextBuf$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$$TextBuf$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$$TextBuf = type { %struct.UiNode*, i32, %struct.Ref$$TextBuf*, i1 }
%struct.Cells$$Binding$bool$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$bool$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$bool = type { %struct.UiNode*, i32, %struct.Ref$bool*, i1 }
%struct.Cells$$Binding$f64$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$f64$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$f64 = type { %struct.UiNode*, i32, %struct.Ref$f64*, i1 }
%struct.Cells$$Binding$i32$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Binding$i32$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Binding$i32 = type { %struct.UiNode*, i32, %struct.Ref$i32*, i1 }
%struct.Measured = type { double, double, double }
%struct.Frame = type { %struct.UiNode*, double, double, double, double, double, double, double, double, i32, i32, i32, i32, i1 }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORE.data = global [1 x %struct.Store$$Seen*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Seen*]* @nish_storage_0_STORE.data to i8*) }, align 8
@nish_storage_0_GUARDS.data = global [1 x %struct.Store$$Guard*] zeroinitializer, align 16
@nish_storage_0_GUARDS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Guard*]* @nish_storage_0_GUARDS.data to i8*) }, align 8
@nish_storage_0_PANEL.data = global [1 x %struct.UiNode*] zeroinitializer, align 16
@nish_storage_0_PANEL = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.UiNode*]* @nish_storage_0_PANEL.data to i8*) }, align 8
@nish_storage_0_FLIPS.data = global [1 x %struct.Store$$Flip*] zeroinitializer, align 16
@nish_storage_0_FLIPS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Flip*]* @nish_storage_0_FLIPS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c":click\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c":key\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"id without a node\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"another id\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"?\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"hidden\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a tree with nothing to focus keeps no focus\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"false -\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"Tab goes in tree order and round\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a b c a\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"Shift and Tab goes back\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"c b a c\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"Tab with Ctrl moves nothing\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the release of Tab moves nothing\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a held Tab goes on\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"Shift and Tab with no focus starts at the end\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"late\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"never\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"early\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"twin\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"rest\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"only\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the indices go first, then the tree\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"early late twin rest only early\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and back\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"only rest twin late early only\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a node Tab skips still takes the focus\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and Tab goes on from its place in the tree\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"one that is not drawn is refused\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"so is one with nothing to press\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and one of another tree\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"Tab skips one that is not drawn\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"Enter with no focus does nothing\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a key goes to the node with the focus\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a:key120\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"Enter and Space click it\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a:key13 a:click a:key32 a:click\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a held Enter clicks once\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a:key13\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"Enter with Ctrl is a key and no click\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"Escape takes the focus away\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a:key27 -\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"Enter that moves the focus does not click where it went\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" c\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"nor does Tab go on from there\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"nor Escape take it away\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"an effect that moves the focus leaves it on one node\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a true false\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"a node that is not drawn gets no key and no click\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" b\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"Tab goes on from its place\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"Escape still takes the focus away\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"a key handler that hides the node leaves no click\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" 0\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"Tab with one node stays on it\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"but reaches none when that is not drawn\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"keys and moves of the focus allocate nothing\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a press on a child gives the focus to the node around it\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and its signal says so\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"states made later start as they are\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"the focus is on one node at a time\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a press on nothing takes the focus away\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"from the signal as well\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"keyed\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"indexed\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a press on a node that only takes keys gives them to it\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"and so does one on a node with a tabIndex\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"panel\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a press deep in a node gives it the focus\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and states made after that have it\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a key reaches a node around the one with the focus\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"panel:key120\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"Tab is not ours with Alt or the system key\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a a\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a handler of a press that moves the focus has the last word\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"there is no ring before there is a focus\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the ring is around the node\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"7,17 46x26\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and stays while nothing moves\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"it follows the node in the same frame\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"27,17 46x26\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"and its size\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"27,17 66x36\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"which has no ring when it is 0\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"and Tab\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"to the next node\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"57,17 46x26\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the pointer goes through the ring\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a node that is not drawn has no ring\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and has it back\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"no focus, no ring\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"ui focus\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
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
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(104), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #0
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #1
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #3
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #1
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #1
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #1
declare void @nish.Store$$Seen.constructor(%struct.Store$$Seen* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Seen.node(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Seen.computedI32(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Seen.computedF64(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Seen.computedBool(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Seen.computedStr(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Seen.spareText(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Seen.act(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Seen.effect(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Seen.mine(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Seen.repoint(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxI32(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxF64(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxBool(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Seen.setCtxStr(%struct.Store$$Seen* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Seen* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Seen.updateText(%struct.Store$$Seen* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Seen.update(%struct.Store$$Seen* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Seen$i32.make(%struct.Cells$$Seen$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Seen$i32.update(%struct.Cells$$Seen$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Seen$f64.make(%struct.Cells$$Seen$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Seen$f64.update(%struct.Cells$$Seen$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Seen$bool.make(%struct.Cells$$Seen$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Seen* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Seen$bool.update(%struct.Cells$$Seen$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Store$$Guard.constructor(%struct.Store$$Guard* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Guard.node(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Guard.computedI32(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Guard.computedF64(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Guard.computedBool(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Guard.computedStr(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Guard.spareText(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Guard.act(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Guard.effect(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Guard.handler(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Guard.mine(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Guard.repoint(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Guard* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Guard.setCtxI32(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Guard.setCtxF64(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Guard.setCtxBool(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Guard.setCtxStr(%struct.Store$$Guard* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Guard* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Guard.updateText(%struct.Store$$Guard* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Guard.update(%struct.Store$$Guard* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Guard$i32.make(%struct.Cells$$Guard$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Guard$i32.update(%struct.Cells$$Guard$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Guard$f64.make(%struct.Cells$$Guard$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Guard$f64.update(%struct.Cells$$Guard$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Guard$bool.make(%struct.Cells$$Guard$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Guard* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Guard$bool.update(%struct.Cells$$Guard$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Store$$Flip.constructor(%struct.Store$$Flip* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Flip.node(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Flip.computedI32(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Flip.computedF64(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Flip.computedBool(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Flip.computedStr(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Flip.spareText(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Flip.act(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Flip.effect(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Flip.handler(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Flip.mine(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Flip.repoint(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Flip* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Flip.setCtxI32(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Flip.setCtxF64(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Flip.setCtxBool(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Flip.setCtxStr(%struct.Store$$Flip* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Flip* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Flip.updateText(%struct.Store$$Flip* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Flip.update(%struct.Store$$Flip* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Flip$i32.make(%struct.Cells$$Flip$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Flip$i32.update(%struct.Cells$$Flip$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Flip$f64.make(%struct.Cells$$Flip$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Flip$f64.update(%struct.Cells$$Flip$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Flip$bool.make(%struct.Cells$$Flip$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Flip* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Flip$bool.update(%struct.Cells$$Flip$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #1
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #1
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #3
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #3
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #3
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #3
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #3
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #3
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #1
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #3
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef i64 @nish_arena_used() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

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

define internal void @same(i8* noundef nonnull noalias readonly align 8 %name, i8* noundef nonnull noalias readonly align 8 nocapture %got, i8* noundef nonnull noalias readonly align 8 nocapture %want) #0 {
entry:
  %0 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %got)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %want)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  br label %cond.end

cond.end:
  %6 = phi i8* [ %name, %cond.true ], [ %5, %cond.false ]
  %7 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  call void @expect(i8* %6, i1 %7)
  ret void
}

define internal void @Seen.constructor(%struct.Seen* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %log, %struct.UiEvent* noundef nonnull align 8 dereferenceable(72) %event) #1 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 0
  store i8* %name, i8** %0, align 8, !tbaa !15
  %1 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 1
  store %struct.nish_array* %log, %struct.nish_array** %1, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %this, i32 0, i32 2
  store %struct.UiEvent* %event, %struct.UiEvent** %2, align 8, !tbaa !17
  ret void
}

define hidden void @onClick(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %6
  store i8* %4, i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %14 = add i64 %6, 1
  store i64 %14, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %15 = trunc i64 %14 to i32
  ret void
}

define hidden void @onKey(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !16
  %2 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %5 = getelementptr inbounds %struct.Seen, %struct.Seen* %c, i32 0, i32 2
  %6 = load %struct.UiEvent*, %struct.UiEvent** %5, align 8, !tbaa !17
  %7 = getelementptr inbounds %struct.UiEvent, %struct.UiEvent* %6, i32 0, i32 9
  %8 = load i32, i32* %7, align 4, !tbaa !24
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %4, i8* %9)
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 %12
  store i8* %10, i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %21 = trunc i64 %20 to i32
  ret void
}

define hidden noundef zeroext i1 @updateSeen(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Seen**
  %3 = getelementptr inbounds %struct.Store$$Seen*, %struct.Store$$Seen** %2, i64 0
  %4 = load %struct.Store$$Seen*, %struct.Store$$Seen** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Seen* %4, %struct.Store$$Seen** %store.addr, align 8
  %5 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %6 = icmp ne %struct.Store$$Seen* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %8 = call i1 @nish.Store$$Seen.update(%struct.Store$$Seen* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define internal void @World.constructor(%struct.World* noundef nonnull noalias align 8 dereferenceable(64) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  store %struct.Rt* %1, %struct.Rt** %2, align 8, !tbaa !26
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  store %struct.nish_array* %4, %struct.nish_array** %8, align 8, !tbaa !27
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 5
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !28
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 6
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !29
  %21 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %22 = load %struct.Rt*, %struct.Rt** %21, align 8, !tbaa !26
  %23 = call %struct.Ui* @nish.makeUi(%struct.Rt* %22)
  %24 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  store %struct.Ui* %23, %struct.Ui** %24, align 8, !tbaa !30
  %25 = call i8* @nish_alloc_struct(i64 96)
  %26 = bitcast i8* %25 to %struct.Store$$Seen*
  %27 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %28 = load %struct.Rt*, %struct.Rt** %27, align 8, !tbaa !26
  %29 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %30 = load %struct.Rt*, %struct.Rt** %29, align 8, !tbaa !26
  %31 = call i32 @nish.Rt.addStore(%struct.Rt* %30, i32 1)
  call void @nish.Store$$Seen.constructor(%struct.Store$$Seen* %26, %struct.Rt* %28, i32 %31)
  %32 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  store %struct.Store$$Seen* %26, %struct.Store$$Seen** %32, align 8, !tbaa !31
  %33 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %34 = load %struct.Store$$Seen*, %struct.Store$$Seen** %33, align 8, !tbaa !31
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = bitcast i8* %36 to %struct.Store$$Seen**
  %38 = getelementptr inbounds %struct.Store$$Seen*, %struct.Store$$Seen** %37, i64 0
  store %struct.Store$$Seen* %34, %struct.Store$$Seen** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %39 = call i8* @nish_alloc_struct(i64 104)
  %40 = bitcast i8* %39 to %struct.Input*
  %41 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %42 = load %struct.Ui*, %struct.Ui** %41, align 8, !tbaa !30
  call void @nish.Input.constructor(%struct.Input* %40, %struct.Ui* %42)
  %43 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  store %struct.Input* %40, %struct.Input** %43, align 8, !tbaa !32
  %44 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %45 = load %struct.Ui*, %struct.Ui** %44, align 8, !tbaa !30
  %46 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %45)
  %47 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %46, i32 200)
  %48 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %47, i32 200)
  %49 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 7
  store %struct.UiNode* %48, %struct.UiNode** %49, align 8, !tbaa !33
  ret void
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @World.as(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %node) #1 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 5
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !28
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %6 = icmp eq i64 %3, %5
  br i1 %6, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i8**
  %10 = getelementptr inbounds i8*, i8** %9, i64 %3
  store i8* %name, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = add i64 %3, 1
  store i64 %11, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 6
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8, !tbaa !29
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store.1

push.store.1:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* %21 to %struct.UiNode**
  %23 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %22, i64 %16
  store %struct.UiNode* %node, %struct.UiNode** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %25 = trunc i64 %24 to i32
  ret %struct.UiNode* %node
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @World.box(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %c.addr = alloca %struct.Seen*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Seen*
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !27
  %4 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !30
  %6 = getelementptr inbounds %struct.Ui, %struct.Ui* %5, i32 0, i32 12
  %7 = load %struct.UiEvent*, %struct.UiEvent** %6, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %1, i8* %name, %struct.nish_array* %3, %struct.UiEvent* %7)
  store %struct.Seen* %1, %struct.Seen** %c.addr, align 8
  %8 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %9 = load %struct.Ui*, %struct.Ui** %8, align 8, !tbaa !30
  %10 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %10)
  %12 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %11, i32 %x)
  %13 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %12, i32 %y)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 40)
  %15 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %14, i32 20)
  store %struct.UiNode* %15, %struct.UiNode** %n.addr, align 8
  %16 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %17 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  %18 = load %struct.Store$$Seen*, %struct.Store$$Seen** %17, align 8, !tbaa !31
  %19 = load %struct.Seen*, %struct.Seen** %c.addr, align 8
  %20 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %18, %struct.Seen* %19, i32 1)
  %21 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %16, %struct.Handler* %20)
  %22 = call %struct.UiNode* @World.as(%struct.World* %this, i8* %name, %struct.UiNode* %21)
  ret %struct.UiNode* %22
}

define internal noundef nonnull align 8 i8* @World.at(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this) #2 {
entry:
  %focus.addr = alloca %struct.Focus*, align 8
  %node.addr = alloca %struct.UiNode*, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !32
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !37
  store %struct.Focus* %3, %struct.Focus** %focus.addr, align 8
  %4 = load %struct.Focus*, %struct.Focus** %focus.addr, align 8
  %5 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %4)
  store %struct.UiNode* %5, %struct.UiNode** %node.addr, align 8
  %6 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %7 = icmp eq %struct.UiNode* %6, null
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = load %struct.Focus*, %struct.Focus** %focus.addr, align 8
  %9 = getelementptr inbounds %struct.Focus, %struct.Focus* %8, i32 0, i32 1
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %9, align 8, !tbaa !39
  %11 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %10)
  %12 = icmp eq i32 %11, -1
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %13 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), %cond.true ], [ bitcast ({ i64, [18 x i8] }* @.str.6 to i8*), %cond.false ]
  ret i8* %13

if.end:
  %14 = load %struct.Focus*, %struct.Focus** %focus.addr, align 8
  %15 = getelementptr inbounds %struct.Focus, %struct.Focus* %14, i32 0, i32 1
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %15, align 8, !tbaa !39
  %17 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %19 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %18, i32 0, i32 25
  %20 = load i32, i32* %19, align 4, !tbaa !41
  %21 = icmp ne i32 %17, %20
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*)

if.end.1:
  store i32 0, i32* %i.addr, align 4
  %22 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 6
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !tbaa !29, !nonnull !42, !dereferenceable !43, !align !44
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !28, !nonnull !42, !dereferenceable !43, !align !44
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = trunc i64 %25 to i32
  %36 = icmp slt i32 %34, %35
  br i1 %36, label %land.rhs, label %land.end

land.rhs:
  %37 = load i32, i32* %i.addr, align 4
  %38 = trunc i64 %31 to i32
  %39 = icmp slt i32 %37, %38
  br label %land.end

land.end:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs ]
  br i1 %40, label %for.body, label %for.end

for.body:
  %41 = load i32, i32* %i.addr, align 4
  %42 = sext i32 %41 to i64
  %43 = bitcast i8* %27 to %struct.UiNode**
  %44 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %43, i64 %42
  %45 = load %struct.UiNode*, %struct.UiNode** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %46 = load %struct.UiNode*, %struct.UiNode** %node.addr, align 8
  %47 = icmp eq %struct.UiNode* %45, %46
  br i1 %47, label %if.then.2, label %if.end.2

if.then.2:
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = bitcast i8* %33 to i8**
  %51 = getelementptr inbounds i8*, i8** %50, i64 %49
  %52 = load i8*, i8** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret i8* %52

if.end.2:
  br label %for.inc

for.inc:
  %53 = load i32, i32* %i.addr, align 4
  %54 = add nsw i32 %53, 1
  store i32 %54, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*)
}

define internal noundef nonnull align 8 i8* @World.tabs(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this, i32 noundef %count, i32 noundef %modifiers) #0 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %count
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %6 = load %struct.Input*, %struct.Input** %5, align 8, !tbaa !32
  call void @nish.Input.key(%struct.Input* %6, i32 10, i32 0, i32 %modifiers, i32 1)
  %7 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %8 = call i8* @World.at(%struct.World* %this)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %25 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*) to i64*
  %26 = load i64, i64* %25, align 8
  %27 = sub i64 %24, 1
  %28 = mul i64 %26, %27
  %29 = icmp eq i64 %24, 0
  %30 = select i1 %29, i64 0, i64 %28
  store i64 %30, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %31 = load i64, i64* %join.at, align 8
  %32 = icmp ult i64 %31, %24
  br i1 %32, label %join.sum.body, label %join.copy

join.sum.body:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %31
  %37 = load i8*, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %38 = load i64, i64* %join.total, align 8
  %39 = bitcast i8* %37 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = add i64 %38, %40
  store i64 %41, i64* %join.total, align 8
  %42 = add i64 %31, 1
  store i64 %42, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %43 = load i64, i64* %join.total, align 8
  %44 = icmp ugt i64 %43, 2147483647
  %45 = add i64 %43, 9
  %46 = select i1 %44, i64 4611686018427387904, i64 %45
  %47 = call i8* @nish_alloc_struct(i64 %46)
  %48 = bitcast i8* %47 to i64*
  store i64 %43, i64* %48, align 8
  %49 = getelementptr inbounds i8, i8* %47, i64 8
  store i8* %49, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %50 = load i64, i64* %join.at, align 8
  %51 = icmp ult i64 %50, %24
  br i1 %51, label %join.part, label %join.end

join.part:
  %52 = load i8*, i8** %join.p, align 8
  %53 = icmp eq i64 %50, 0
  %54 = select i1 %53, i64 0, i64 %26
  %55 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %52, i8* %55, i64 %54, i1 false)
  %56 = getelementptr inbounds i8, i8* %52, i64 %54
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = bitcast i8* %58 to i8**
  %60 = getelementptr inbounds i8*, i8** %59, i64 %50
  %61 = load i8*, i8** %60, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %62 = bitcast i8* %61 to i64*
  %63 = load i64, i64* %62, align 8
  %64 = getelementptr inbounds i8, i8* %61, i64 8
  %65 = icmp eq i64 %63, 1
  br i1 %65, label %join.byte, label %join.bulk

join.byte:
  %66 = load i8, i8* %64, align 1
  store i8 %66, i8* %56, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %56, i8* %64, i64 %63, i1 false)
  br label %join.next

join.next:
  %67 = getelementptr inbounds i8, i8* %56, i64 %63
  store i8* %67, i8** %join.p, align 8
  %68 = add i64 %50, 1
  store i64 %68, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %69 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %69, align 1
  ret i8* %47
}

define internal void @World.keys(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this, i32 noundef %count) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %count
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %3 = load %struct.Input*, %struct.Input** %2, align 8, !tbaa !32
  call void @nish.Input.key(%struct.Input* %3, i32 10, i32 0, i32 0, i32 1)
  call void @World.frame(%struct.World* %this)
  %4 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %5 = load %struct.Input*, %struct.Input** %4, align 8, !tbaa !32
  call void @nish.Input.key(%struct.Input* %5, i32 6, i32 13, i32 0, i32 1)
  %6 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %7 = load %struct.Input*, %struct.Input** %6, align 8, !tbaa !32
  call void @nish.Input.key(%struct.Input* %7, i32 1, i32 120, i32 0, i32 1)
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef nonnull align 8 i8* @World.flush(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this) #0 {
entry:
  %all.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !27
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %4 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*) to i64*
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
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 %10
  %16 = load i8*, i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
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
  %34 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %31, i8* %34, i64 %33, i1 false)
  %35 = getelementptr inbounds i8, i8* %31, i64 %33
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %29
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !12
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
  store i8* %26, i8** %all.addr, align 8
  br label %while.cond

while.cond:
  %49 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %50 = load %struct.nish_array*, %struct.nish_array** %49, align 8, !tbaa !27, !nonnull !42, !dereferenceable !43, !align !44
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %53 = trunc i64 %52 to i32
  %54 = icmp sgt i32 %53, 0
  br i1 %54, label %while.body, label %while.end

while.body:
  %55 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %56 = load %struct.nish_array*, %struct.nish_array** %55, align 8, !tbaa !27, !nonnull !42, !dereferenceable !43, !align !44
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %59 = sub i64 %58, 1
  store i64 %59, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !18
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %59
  %64 = load i8*, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %while.cond

while.end:
  %65 = load i8*, i8** %all.addr, align 8
  ret i8* %65
}

define internal noundef nonnull align 8 i8* @World.ring(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this) #0 {
entry:
  %ring.addr = alloca %struct.UiNode*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !32
  %2 = getelementptr inbounds %struct.Input, %struct.Input* %1, i32 0, i32 2
  %3 = load %struct.Focus*, %struct.Focus** %2, align 8, !tbaa !37
  %4 = getelementptr inbounds %struct.Focus, %struct.Focus* %3, i32 0, i32 2
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !45
  store %struct.UiNode* %5, %struct.UiNode** %ring.addr, align 8
  %6 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %7 = icmp eq %struct.UiNode* %6, null
  br i1 %7, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*)

if.end:
  %8 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %9 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %8, i32 0, i32 9
  %10 = load double, double* %9, align 8, !tbaa !46
  %11 = fcmp ogt double %10, 0x0000000000000000
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  %12 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %13 = call double @nish.UiNode.x(%struct.UiNode* %12)
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*))
  %16 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %17 = call double @nish.UiNode.y(%struct.UiNode* %16)
  %18 = call i8* @nish_str_from_f64(double %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %21 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %22 = call double @nish.UiNode.w(%struct.UiNode* %21)
  %23 = call i8* @nish_str_from_f64(double %22)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %26 = load %struct.UiNode*, %struct.UiNode** %ring.addr, align 8
  %27 = call double @nish.UiNode.h(%struct.UiNode* %26)
  %28 = call i8* @nish_str_from_f64(double %27)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %30 = phi i8* [ %29, %cond.true ], [ bitcast ({ i64, [7 x i8] }* @.str.13 to i8*), %cond.false ]
  ret i8* %30
}

define internal void @World.frame(%struct.World* noundef nonnull readonly align 8 dereferenceable(64) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !30
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 1
  %3 = load %struct.Dirty*, %struct.Dirty** %2, align 8, !tbaa !47
  call void @nish.Dirty.frame(%struct.Dirty* %3)
  %4 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %5 = load %struct.Input*, %struct.Input** %4, align 8, !tbaa !32
  %6 = getelementptr inbounds %struct.Input, %struct.Input* %5, i32 0, i32 2
  %7 = load %struct.Focus*, %struct.Focus** %6, align 8, !tbaa !37
  %8 = call i1 @nish.Focus.place(%struct.Focus* %7)
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !30
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 1
  %12 = load %struct.Dirty*, %struct.Dirty** %11, align 8, !tbaa !47
  call void @nish.Dirty.frame(%struct.Dirty* %12)
  br label %if.end

if.end:
  ret void
}

define internal void @checkOrder() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %row.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !30
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %10 = getelementptr inbounds %struct.Input, %struct.Input* %9, i32 0, i32 2
  %11 = load %struct.Focus*, %struct.Focus** %10, align 8, !tbaa !37
  %12 = call i1 @nish.Focus.next(%struct.Focus* %11)
  %13 = select i1 %12, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = call i8* @World.at(%struct.World* %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.14 to i8*), i8* %17, i8* bitcast ({ i64, [8 x i8] }* @.str.17 to i8*))
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %18)
  store %struct.UiNode* %19, %struct.UiNode** %row.addr, align 8
  %20 = load %struct.UiNode*, %struct.UiNode** %row.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  %22 = call %struct.UiNode* @World.box(%struct.World* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  %23 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %20, %struct.UiNode* %22)
  %24 = load %struct.World*, %struct.World** %w.addr, align 8
  %25 = call %struct.UiNode* @World.box(%struct.World* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %23, %struct.UiNode* %25)
  %27 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %28 = load %struct.UiNode*, %struct.UiNode** %row.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.World*, %struct.World** %w.addr, align 8
  %31 = call %struct.UiNode* @World.box(%struct.World* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*), i32 0, i32 50)
  %32 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %31)
  %33 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %34 = load %struct.World*, %struct.World** %w.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %35)
  %37 = call %struct.UiNode* @World.as(%struct.World* %34, i8* bitcast ({ i64, [6 x i8] }* @.str.21 to i8*), %struct.UiNode* %36)
  %38 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %37)
  %39 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %39)
  %40 = load %struct.World*, %struct.World** %w.addr, align 8
  %41 = call i8* @World.tabs(%struct.World* %40, i32 4, i32 0)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.22 to i8*), i8* %41, i8* bitcast ({ i64, [8 x i8] }* @.str.23 to i8*))
  %42 = load %struct.World*, %struct.World** %w.addr, align 8
  %43 = call i8* @World.tabs(%struct.World* %42, i32 4, i32 1)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.24 to i8*), i8* %43, i8* bitcast ({ i64, [8 x i8] }* @.str.25 to i8*))
  %44 = load %struct.World*, %struct.World** %w.addr, align 8
  %45 = call i8* @World.tabs(%struct.World* %44, i32 1, i32 4)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.26 to i8*), i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %46 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %46, i32 10, i32 0, i32 0, i32 3)
  %47 = load %struct.World*, %struct.World** %w.addr, align 8
  %48 = call i8* @World.at(%struct.World* %47)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.27 to i8*), i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %49, i32 10, i32 0, i32 0, i32 2)
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = call i8* @World.at(%struct.World* %50)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.28 to i8*), i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %52 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %53 = getelementptr inbounds %struct.Input, %struct.Input* %52, i32 0, i32 2
  %54 = load %struct.Focus*, %struct.Focus** %53, align 8, !tbaa !37
  call void @nish.Focus.blur(%struct.Focus* %54)
  %55 = load %struct.World*, %struct.World** %w.addr, align 8
  %56 = call i8* @World.tabs(%struct.World* %55, i32 1, i32 1)
  call void @same(i8* bitcast ({ i64, [46 x i8] }* @.str.29 to i8*), i8* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  ret void
}

define internal void @checkIndex() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %late.addr = alloca %struct.UiNode*, align 8
  %never.addr = alloca %struct.UiNode*, align 8
  %early.addr = alloca %struct.UiNode*, align 8
  %twin.addr = alloca %struct.UiNode*, align 8
  %rest.addr = alloca %struct.UiNode*, align 8
  %only.addr = alloca %struct.UiNode*, align 8
  %World.obj.1 = alloca %struct.World, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = call %struct.UiNode* @World.box(%struct.World* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.30 to i8*), i32 0, i32 0)
  %8 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %7, i32 2)
  store %struct.UiNode* %8, %struct.UiNode** %late.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [6 x i8] }* @.str.31 to i8*), i32 50, i32 0)
  %11 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %10, i32 -1)
  store %struct.UiNode* %11, %struct.UiNode** %never.addr, align 8
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = call %struct.UiNode* @World.box(%struct.World* %12, i8* bitcast ({ i64, [6 x i8] }* @.str.32 to i8*), i32 100, i32 0)
  %14 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %13, i32 1)
  store %struct.UiNode* %14, %struct.UiNode** %early.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = call %struct.UiNode* @World.box(%struct.World* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.33 to i8*), i32 0, i32 50)
  %17 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %16, i32 2)
  store %struct.UiNode* %17, %struct.UiNode** %twin.addr, align 8
  %18 = load %struct.World*, %struct.World** %w.addr, align 8
  %19 = call %struct.UiNode* @World.box(%struct.World* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*), i32 50, i32 50)
  store %struct.UiNode* %19, %struct.UiNode** %rest.addr, align 8
  %20 = load %struct.World*, %struct.World** %w.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  %22 = getelementptr inbounds %struct.World, %struct.World* %21, i32 0, i32 1
  %23 = load %struct.Ui*, %struct.Ui** %22, align 8, !tbaa !30
  %24 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %23)
  %25 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %24, i32 0)
  %26 = call %struct.UiNode* @World.as(%struct.World* %20, i8* bitcast ({ i64, [5 x i8] }* @.str.35 to i8*), %struct.UiNode* %25)
  store %struct.UiNode* %26, %struct.UiNode** %only.addr, align 8
  %27 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %28 = load %struct.UiNode*, %struct.UiNode** %late.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %never.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  %32 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %31, %struct.UiNode* %32)
  %34 = load %struct.UiNode*, %struct.UiNode** %twin.addr, align 8
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %34)
  %36 = load %struct.UiNode*, %struct.UiNode** %rest.addr, align 8
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %35, %struct.UiNode* %36)
  %38 = load %struct.UiNode*, %struct.UiNode** %only.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %37, %struct.UiNode* %38)
  %40 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %40)
  %41 = load %struct.World*, %struct.World** %w.addr, align 8
  %42 = call i8* @World.tabs(%struct.World* %41, i32 6, i32 0)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.36 to i8*), i8* %42, i8* bitcast ({ i64, [32 x i8] }* @.str.37 to i8*))
  %43 = load %struct.World*, %struct.World** %w.addr, align 8
  %44 = call i8* @World.tabs(%struct.World* %43, i32 6, i32 1)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), i8* %44, i8* bitcast ({ i64, [31 x i8] }* @.str.39 to i8*))
  %45 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %46 = getelementptr inbounds %struct.Input, %struct.Input* %45, i32 0, i32 2
  %47 = load %struct.Focus*, %struct.Focus** %46, align 8, !tbaa !37
  %48 = load %struct.UiNode*, %struct.UiNode** %never.addr, align 8
  %49 = call i1 @nish.Focus.focus(%struct.Focus* %47, %struct.UiNode* %48)
  br i1 %49, label %land.rhs, label %land.end

land.rhs:
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = call i8* @World.at(%struct.World* %50)
  %52 = call zeroext i1 @nish_str_eq(i8* %51, i8* bitcast ({ i64, [6 x i8] }* @.str.31 to i8*))
  br label %land.end

land.end:
  %53 = phi i1 [ false, %entry ], [ %52, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [39 x i8] }* @.str.40 to i8*), i1 %53)
  %54 = load %struct.World*, %struct.World** %w.addr, align 8
  %55 = call i8* @World.tabs(%struct.World* %54, i32 1, i32 0)
  call void @same(i8* bitcast ({ i64, [43 x i8] }* @.str.41 to i8*), i8* %55, i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*))
  %56 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %57 = getelementptr inbounds %struct.Input, %struct.Input* %56, i32 0, i32 2
  %58 = load %struct.Focus*, %struct.Focus** %57, align 8, !tbaa !37
  %59 = load %struct.UiNode*, %struct.UiNode** %never.addr, align 8
  %60 = call i1 @nish.Focus.focus(%struct.Focus* %58, %struct.UiNode* %59)
  %61 = load %struct.World*, %struct.World** %w.addr, align 8
  %62 = call i8* @World.tabs(%struct.World* %61, i32 1, i32 1)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), i8* %62, i8* bitcast ({ i64, [5 x i8] }* @.str.33 to i8*))
  %63 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %64 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %63, double 0x0000000000000000)
  %65 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %66 = getelementptr inbounds %struct.Input, %struct.Input* %65, i32 0, i32 2
  %67 = load %struct.Focus*, %struct.Focus** %66, align 8, !tbaa !37
  %68 = load %struct.UiNode*, %struct.UiNode** %early.addr, align 8
  %69 = call i1 @nish.Focus.focus(%struct.Focus* %67, %struct.UiNode* %68)
  %70 = xor i1 %69, true
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.42 to i8*), i1 %70)
  %71 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %72 = getelementptr inbounds %struct.Input, %struct.Input* %71, i32 0, i32 2
  %73 = load %struct.Focus*, %struct.Focus** %72, align 8, !tbaa !37
  %74 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %75 = call i1 @nish.Focus.focus(%struct.Focus* %73, %struct.UiNode* %74)
  %76 = xor i1 %75, true
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.43 to i8*), i1 %76)
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %78 = getelementptr inbounds %struct.Input, %struct.Input* %77, i32 0, i32 2
  %79 = load %struct.Focus*, %struct.Focus** %78, align 8, !tbaa !37
  call void @World.constructor(%struct.World* %World.obj.1)
  %80 = call %struct.UiNode* @World.box(%struct.World* %World.obj.1, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i32 0, i32 0)
  %81 = call i1 @nish.Focus.focus(%struct.Focus* %79, %struct.UiNode* %80)
  %82 = xor i1 %81, true
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.44 to i8*), i1 %82)
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %84 = getelementptr inbounds %struct.Input, %struct.Input* %83, i32 0, i32 2
  %85 = load %struct.Focus*, %struct.Focus** %84, align 8, !tbaa !37
  call void @nish.Focus.blur(%struct.Focus* %85)
  %86 = load %struct.World*, %struct.World** %w.addr, align 8
  %87 = call i8* @World.tabs(%struct.World* %86, i32 1, i32 0)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.45 to i8*), i8* %87, i8* bitcast ({ i64, [5 x i8] }* @.str.30 to i8*))
  ret void
}

define internal void @checkKeys() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 2
  %8 = load %struct.Store$$Seen*, %struct.Store$$Seen** %7, align 8, !tbaa !31
  store %struct.Store$$Seen* %8, %struct.Store$$Seen** %store.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  %11 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.Seen*
  %14 = load %struct.World*, %struct.World** %w.addr, align 8
  %15 = getelementptr inbounds %struct.World, %struct.World* %14, i32 0, i32 4
  %16 = load %struct.nish_array*, %struct.nish_array** %15, align 8, !tbaa !27
  %17 = load %struct.World*, %struct.World** %w.addr, align 8
  %18 = getelementptr inbounds %struct.World, %struct.World* %17, i32 0, i32 1
  %19 = load %struct.Ui*, %struct.Ui** %18, align 8, !tbaa !30
  %20 = getelementptr inbounds %struct.Ui, %struct.Ui* %19, i32 0, i32 12
  %21 = load %struct.UiEvent*, %struct.UiEvent** %20, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), %struct.nish_array* %16, %struct.UiEvent* %21)
  %22 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %11, %struct.Seen* %13, i32 2)
  %23 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %10, %struct.Handler* %22)
  store %struct.UiNode* %23, %struct.UiNode** %a.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %25 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %24, %struct.UiNode* %25)
  %27 = load %struct.World*, %struct.World** %w.addr, align 8
  %28 = call %struct.UiNode* @World.box(%struct.World* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %26, %struct.UiNode* %28)
  %30 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %30)
  %31 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %31, i32 6, i32 0, i32 0, i32 1)
  %32 = load %struct.World*, %struct.World** %w.addr, align 8
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @World.flush(%struct.World* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.46 to i8*), i8* %35, i8* bitcast ({ i64, [1 x i8] }* @.str.47 to i8*))
  %36 = load %struct.World*, %struct.World** %w.addr, align 8
  %37 = call i8* @World.tabs(%struct.World* %36, i32 1, i32 0)
  %38 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %38, i32 1, i32 120, i32 0, i32 1)
  %39 = load %struct.World*, %struct.World** %w.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @World.flush(%struct.World* %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.48 to i8*), i8* %42, i8* bitcast ({ i64, [9 x i8] }* @.str.49 to i8*))
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %43, i32 6, i32 13, i32 0, i32 1)
  %44 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %44, i32 7, i32 32, i32 0, i32 1)
  %45 = load %struct.World*, %struct.World** %w.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @World.flush(%struct.World* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.50 to i8*), i8* %48, i8* bitcast ({ i64, [32 x i8] }* @.str.51 to i8*))
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %49, i32 6, i32 13, i32 0, i32 2)
  %50 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %50, i32 6, i32 13, i32 0, i32 3)
  %51 = load %struct.World*, %struct.World** %w.addr, align 8
  %52 = call i64 @nish_arena_mark()
  %53 = call i8* @World.flush(%struct.World* %51)
  %54 = call i8* @nish_arena_keep(i64 %52, i8* %53)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.52 to i8*), i8* %54, i8* bitcast ({ i64, [8 x i8] }* @.str.53 to i8*))
  %55 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %55, i32 6, i32 13, i32 4, i32 1)
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @World.flush(%struct.World* %56)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.54 to i8*), i8* %59, i8* bitcast ({ i64, [8 x i8] }* @.str.53 to i8*))
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %60, i32 8, i32 27, i32 0, i32 1)
  %61 = load %struct.World*, %struct.World** %w.addr, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @World.flush(%struct.World* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %66 = load %struct.World*, %struct.World** %w.addr, align 8
  %67 = call i8* @World.at(%struct.World* %66)
  %68 = call i8* @nish_str_concat(i8* %65, i8* %67)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.55 to i8*), i8* %68, i8* bitcast ({ i64, [10 x i8] }* @.str.56 to i8*))
  ret void
}

define internal void @Guard.constructor(%struct.Guard* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Focus* noundef nonnull align 8 dereferenceable(72) %focus, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %from, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %to) #1 {
entry:
  %0 = getelementptr inbounds %struct.Guard, %struct.Guard* %this, i32 0, i32 0
  store %struct.Focus* %focus, %struct.Focus** %0, align 8, !tbaa !49
  %1 = getelementptr inbounds %struct.Guard, %struct.Guard* %this, i32 0, i32 1
  store %struct.UiNode* %from, %struct.UiNode** %1, align 8, !tbaa !50
  %2 = getelementptr inbounds %struct.Guard, %struct.Guard* %this, i32 0, i32 2
  store %struct.UiNode* %to, %struct.UiNode** %2, align 8, !tbaa !51
  ret void
}

define hidden void @guard(%struct.Guard* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 0
  %1 = load %struct.Focus*, %struct.Focus** %0, align 8, !tbaa !49
  %2 = getelementptr inbounds %struct.Focus, %struct.Focus* %1, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !39
  %4 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %3)
  %5 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 1
  %6 = load %struct.UiNode*, %struct.UiNode** %5, align 8, !tbaa !50
  %7 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %6, i32 0, i32 25
  %8 = load i32, i32* %7, align 4, !tbaa !41
  %9 = icmp eq i32 %4, %8
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 0
  %11 = load %struct.Focus*, %struct.Focus** %10, align 8, !tbaa !49
  %12 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 2
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !51
  %14 = call i1 @nish.Focus.focus(%struct.Focus* %11, %struct.UiNode* %13)
  br label %if.end

if.end:
  ret void
}

define hidden void @jump(%struct.Guard* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 0
  %1 = load %struct.Focus*, %struct.Focus** %0, align 8, !tbaa !49
  %2 = getelementptr inbounds %struct.Guard, %struct.Guard* %c, i32 0, i32 2
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !51
  %4 = call i1 @nish.Focus.focus(%struct.Focus* %1, %struct.UiNode* %3)
  ret void
}

define hidden noundef zeroext i1 @updateGuards(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_GUARDS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Guard**
  %3 = getelementptr inbounds %struct.Store$$Guard*, %struct.Store$$Guard** %2, i64 0
  %4 = load %struct.Store$$Guard*, %struct.Store$$Guard** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$Guard* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Guard.update(%struct.Store$$Guard* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define internal void @checkMoved() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %guards.addr = alloca %struct.Store$$Guard*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.UiNode*, align 8
  %first.addr = alloca %struct.NodeStates*, align 8
  %second.addr = alloca %struct.NodeStates*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 0
  %8 = load %struct.Rt*, %struct.Rt** %7, align 8, !tbaa !26
  store %struct.Rt* %8, %struct.Rt** %rt.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 96)
  %10 = bitcast i8* %9 to %struct.Store$$Guard*
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = call i32 @nish.Rt.addStore(%struct.Rt* %12, i32 2)
  call void @nish.Store$$Guard.constructor(%struct.Store$$Guard* %10, %struct.Rt* %11, i32 %13)
  store %struct.Store$$Guard* %10, %struct.Store$$Guard** %guards.addr, align 8
  %14 = load %struct.Store$$Guard*, %struct.Store$$Guard** %guards.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_GUARDS, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Store$$Guard**
  %18 = getelementptr inbounds %struct.Store$$Guard*, %struct.Store$$Guard** %17, i64 0
  store %struct.Store$$Guard* %14, %struct.Store$$Guard** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load %struct.World*, %struct.World** %w.addr, align 8
  %20 = call %struct.UiNode* @World.box(%struct.World* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  store %struct.UiNode* %20, %struct.UiNode** %a.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  %22 = call %struct.UiNode* @World.box(%struct.World* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  store %struct.UiNode* %22, %struct.UiNode** %b.addr, align 8
  %23 = load %struct.World*, %struct.World** %w.addr, align 8
  %24 = call %struct.UiNode* @World.box(%struct.World* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*), i32 100, i32 0)
  store %struct.UiNode* %24, %struct.UiNode** %c.addr, align 8
  %25 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %26 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %26)
  %28 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %27, %struct.UiNode* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %31 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %30)
  %32 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %33 = load %struct.Store$$Guard*, %struct.Store$$Guard** %guards.addr, align 8
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.Guard*
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %37 = getelementptr inbounds %struct.Input, %struct.Input* %36, i32 0, i32 2
  %38 = load %struct.Focus*, %struct.Focus** %37, align 8, !tbaa !37
  %39 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %40 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  call void @Guard.constructor(%struct.Guard* %35, %struct.Focus* %38, %struct.UiNode* %39, %struct.UiNode* %40)
  %41 = call %struct.Handler* @nish.Store$$Guard.handler(%struct.Store$$Guard* %33, %struct.Guard* %35, i32 2)
  %42 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %32, %struct.Handler* %41)
  %43 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %43)
  %44 = load %struct.World*, %struct.World** %w.addr, align 8
  %45 = call i8* @World.tabs(%struct.World* %44, i32 1, i32 0)
  %46 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %46, i32 6, i32 13, i32 0, i32 1)
  %47 = load %struct.World*, %struct.World** %w.addr, align 8
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @World.flush(%struct.World* %47)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %52 = load %struct.World*, %struct.World** %w.addr, align 8
  %53 = call i8* @World.at(%struct.World* %52)
  %54 = call i8* @nish_str_concat(i8* %51, i8* %53)
  call void @same(i8* bitcast ({ i64, [56 x i8] }* @.str.57 to i8*), i8* %54, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %55 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %56 = getelementptr inbounds %struct.Input, %struct.Input* %55, i32 0, i32 2
  %57 = load %struct.Focus*, %struct.Focus** %56, align 8, !tbaa !37
  %58 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %59 = call i1 @nish.Focus.focus(%struct.Focus* %57, %struct.UiNode* %58)
  %60 = load %struct.World*, %struct.World** %w.addr, align 8
  %61 = call i8* @World.tabs(%struct.World* %60, i32 1, i32 0)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.59 to i8*), i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %62 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %63 = getelementptr inbounds %struct.Input, %struct.Input* %62, i32 0, i32 2
  %64 = load %struct.Focus*, %struct.Focus** %63, align 8, !tbaa !37
  %65 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %66 = call i1 @nish.Focus.focus(%struct.Focus* %64, %struct.UiNode* %65)
  %67 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %67, i32 8, i32 27, i32 0, i32 1)
  %68 = load %struct.World*, %struct.World** %w.addr, align 8
  %69 = call i8* @World.at(%struct.World* %68)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.60 to i8*), i8* %69, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %70 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %71 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %70)
  store %struct.NodeStates* %71, %struct.NodeStates** %first.addr, align 8
  %72 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %73 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %72)
  store %struct.NodeStates* %73, %struct.NodeStates** %second.addr, align 8
  %74 = load %struct.Store$$Guard*, %struct.Store$$Guard** %guards.addr, align 8
  %75 = call i8* @nish_alloc_struct(i64 24)
  %76 = bitcast i8* %75 to %struct.Guard*
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %78 = getelementptr inbounds %struct.Input, %struct.Input* %77, i32 0, i32 2
  %79 = load %struct.Focus*, %struct.Focus** %78, align 8, !tbaa !37
  %80 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %81 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  call void @Guard.constructor(%struct.Guard* %76, %struct.Focus* %79, %struct.UiNode* %80, %struct.UiNode* %81)
  %82 = call %struct.Effect* @nish.Store$$Guard.effect(%struct.Store$$Guard* %74, %struct.Guard* %76, i32 1)
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %84 = getelementptr inbounds %struct.Input, %struct.Input* %83, i32 0, i32 2
  %85 = load %struct.Focus*, %struct.Focus** %84, align 8, !tbaa !37
  %86 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %87 = call i1 @nish.Focus.focus(%struct.Focus* %85, %struct.UiNode* %86)
  %88 = load %struct.World*, %struct.World** %w.addr, align 8
  %89 = call i8* @World.at(%struct.World* %88)
  %90 = call i8* @nish_str_concat(i8* %89, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %91 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %92 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %91, i32 0, i32 2
  %93 = load %struct.Signal$bool*, %struct.Signal$bool** %92, align 8, !tbaa !53
  %94 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %93)
  %95 = select i1 %94, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*)
  %96 = call i8* @nish_str_concat(i8* %90, i8* %95)
  %97 = call i8* @nish_str_concat(i8* %96, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %98 = load %struct.NodeStates*, %struct.NodeStates** %second.addr, align 8
  %99 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %98, i32 0, i32 2
  %100 = load %struct.Signal$bool*, %struct.Signal$bool** %99, align 8, !tbaa !53
  %101 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %100)
  %102 = select i1 %101, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*)
  %103 = call i8* @nish_str_concat(i8* %97, i8* %102)
  call void @same(i8* bitcast ({ i64, [53 x i8] }* @.str.61 to i8*), i8* %103, i8* bitcast ({ i64, [13 x i8] }* @.str.62 to i8*))
  ret void
}

define hidden void @hideIt(%struct.Seen* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_) #1 {
entry:
  %panel.addr = alloca %struct.UiNode*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PANEL, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.UiNode**
  %3 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %2, i64 0
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.UiNode* %4, %struct.UiNode** %panel.addr, align 8
  %5 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %6 = icmp ne %struct.UiNode* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %8 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %7, double 0x0000000000000000)
  br label %if.end

if.end:
  ret void
}

define internal void @checkHidden() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %panel.addr = alloca %struct.UiNode*, align 8
  %lone.addr = alloca %struct.World*, align 8
  %World.obj.1 = alloca %struct.World, align 8
  %only.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 2
  %8 = load %struct.Store$$Seen*, %struct.Store$$Seen** %7, align 8, !tbaa !31
  store %struct.Store$$Seen* %8, %struct.Store$$Seen** %store.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 1
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !30
  store %struct.Ui* %11, %struct.Ui** %ui.addr, align 8
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = call %struct.UiNode* @World.box(%struct.World* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  %14 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.Seen*
  %17 = load %struct.World*, %struct.World** %w.addr, align 8
  %18 = getelementptr inbounds %struct.World, %struct.World* %17, i32 0, i32 4
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !27
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = getelementptr inbounds %struct.Ui, %struct.Ui* %20, i32 0, i32 12
  %22 = load %struct.UiEvent*, %struct.UiEvent** %21, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), %struct.nish_array* %19, %struct.UiEvent* %22)
  %23 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %14, %struct.Seen* %16, i32 2)
  %24 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %13, %struct.Handler* %23)
  store %struct.UiNode* %24, %struct.UiNode** %b.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %25)
  %27 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %28 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %26, %struct.UiNode* %27)
  store %struct.UiNode* %28, %struct.UiNode** %panel.addr, align 8
  %29 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %30 = load %struct.World*, %struct.World** %w.addr, align 8
  %31 = call %struct.UiNode* @World.box(%struct.World* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  %32 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %31)
  %33 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %34 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %32, %struct.UiNode* %33)
  %35 = load %struct.World*, %struct.World** %w.addr, align 8
  %36 = call %struct.UiNode* @World.box(%struct.World* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*), i32 100, i32 0)
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %34, %struct.UiNode* %36)
  %38 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %38)
  %39 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %40 = getelementptr inbounds %struct.Input, %struct.Input* %39, i32 0, i32 2
  %41 = load %struct.Focus*, %struct.Focus** %40, align 8, !tbaa !37
  %42 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %43 = call i1 @nish.Focus.focus(%struct.Focus* %41, %struct.UiNode* %42)
  %44 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %45 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %44, double 0x0000000000000000)
  %46 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %46, i32 6, i32 13, i32 0, i32 1)
  %47 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %47, i32 1, i32 120, i32 0, i32 1)
  %48 = load %struct.World*, %struct.World** %w.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @World.flush(%struct.World* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  %54 = call i8* @World.at(%struct.World* %53)
  %55 = call i8* @nish_str_concat(i8* %52, i8* %54)
  call void @same(i8* bitcast ({ i64, [50 x i8] }* @.str.63 to i8*), i8* %55, i8* bitcast ({ i64, [3 x i8] }* @.str.64 to i8*))
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  %57 = call i8* @World.tabs(%struct.World* %56, i32 1, i32 0)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.65 to i8*), i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %58 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %59 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %58, double 0x3FF0000000000000)
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %61 = getelementptr inbounds %struct.Input, %struct.Input* %60, i32 0, i32 2
  %62 = load %struct.Focus*, %struct.Focus** %61, align 8, !tbaa !37
  %63 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %64 = call i1 @nish.Focus.focus(%struct.Focus* %62, %struct.UiNode* %63)
  %65 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %66 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %65, double 0x0000000000000000)
  %67 = load %struct.World*, %struct.World** %w.addr, align 8
  %68 = call i8* @World.tabs(%struct.World* %67, i32 1, i32 1)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.38 to i8*), i8* %68, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %69 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %70 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %69, double 0x3FF0000000000000)
  %71 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %72 = getelementptr inbounds %struct.Input, %struct.Input* %71, i32 0, i32 2
  %73 = load %struct.Focus*, %struct.Focus** %72, align 8, !tbaa !37
  %74 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %75 = call i1 @nish.Focus.focus(%struct.Focus* %73, %struct.UiNode* %74)
  %76 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %77 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %76, double 0x0000000000000000)
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %78, i32 8, i32 27, i32 0, i32 1)
  %79 = load %struct.World*, %struct.World** %w.addr, align 8
  %80 = call i8* @World.at(%struct.World* %79)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.66 to i8*), i8* %80, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %81 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %82 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %81, double 0x3FF0000000000000)
  %83 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %84 = getelementptr inbounds %struct.Input, %struct.Input* %83, i32 0, i32 2
  %85 = load %struct.Focus*, %struct.Focus** %84, align 8, !tbaa !37
  %86 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %87 = call i1 @nish.Focus.focus(%struct.Focus* %85, %struct.UiNode* %86)
  %88 = load %struct.World*, %struct.World** %w.addr, align 8
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @World.flush(%struct.World* %88)
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  %92 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PANEL, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = bitcast i8* %94 to %struct.UiNode**
  %96 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %95, i64 0
  store %struct.UiNode* %92, %struct.UiNode** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %97 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %98 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %99 = call i8* @nish_alloc_struct(i64 24)
  %100 = bitcast i8* %99 to %struct.Seen*
  %101 = load %struct.World*, %struct.World** %w.addr, align 8
  %102 = getelementptr inbounds %struct.World, %struct.World* %101, i32 0, i32 4
  %103 = load %struct.nish_array*, %struct.nish_array** %102, align 8, !tbaa !27
  %104 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %105 = getelementptr inbounds %struct.Ui, %struct.Ui* %104, i32 0, i32 12
  %106 = load %struct.UiEvent*, %struct.UiEvent** %105, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), %struct.nish_array* %103, %struct.UiEvent* %106)
  %107 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %98, %struct.Seen* %100, i32 3)
  %108 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %97, %struct.Handler* %107)
  %109 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %109, i32 6, i32 13, i32 0, i32 1)
  %110 = load %struct.World*, %struct.World** %w.addr, align 8
  %111 = call i64 @nish_arena_mark()
  %112 = call i8* @World.flush(%struct.World* %110)
  %113 = call i8* @nish_arena_keep(i64 %111, i8* %112)
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %115 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %116 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %115, i32 0, i32 9
  %117 = load double, double* %116, align 8, !tbaa !46
  %118 = call i8* @nish_str_from_f64(double %117)
  %119 = call i8* @nish_str_concat(i8* %114, i8* %118)
  call void @same(i8* bitcast ({ i64, [50 x i8] }* @.str.67 to i8*), i8* %119, i8* bitcast ({ i64, [3 x i8] }* @.str.68 to i8*))
  call void @World.constructor(%struct.World* %World.obj.1)
  store %struct.World* %World.obj.1, %struct.World** %lone.addr, align 8
  %120 = load %struct.World*, %struct.World** %lone.addr, align 8
  %121 = call %struct.UiNode* @World.box(%struct.World* %120, i8* bitcast ({ i64, [5 x i8] }* @.str.35 to i8*), i32 0, i32 0)
  store %struct.UiNode* %121, %struct.UiNode** %only.addr, align 8
  %122 = load %struct.World*, %struct.World** %lone.addr, align 8
  %123 = getelementptr inbounds %struct.World, %struct.World* %122, i32 0, i32 7
  %124 = load %struct.UiNode*, %struct.UiNode** %123, align 8, !tbaa !33
  %125 = load %struct.UiNode*, %struct.UiNode** %only.addr, align 8
  %126 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %124, %struct.UiNode* %125)
  %127 = load %struct.World*, %struct.World** %lone.addr, align 8
  call void @World.frame(%struct.World* %127)
  %128 = load %struct.World*, %struct.World** %lone.addr, align 8
  %129 = getelementptr inbounds %struct.World, %struct.World* %128, i32 0, i32 3
  %130 = load %struct.Input*, %struct.Input** %129, align 8, !tbaa !32
  %131 = getelementptr inbounds %struct.Input, %struct.Input* %130, i32 0, i32 2
  %132 = load %struct.Focus*, %struct.Focus** %131, align 8, !tbaa !37
  %133 = load %struct.UiNode*, %struct.UiNode** %only.addr, align 8
  %134 = call i1 @nish.Focus.focus(%struct.Focus* %132, %struct.UiNode* %133)
  %135 = load %struct.World*, %struct.World** %lone.addr, align 8
  %136 = getelementptr inbounds %struct.World, %struct.World* %135, i32 0, i32 3
  %137 = load %struct.Input*, %struct.Input** %136, align 8, !tbaa !32
  %138 = getelementptr inbounds %struct.Input, %struct.Input* %137, i32 0, i32 2
  %139 = load %struct.Focus*, %struct.Focus** %138, align 8, !tbaa !37
  %140 = call i1 @nish.Focus.next(%struct.Focus* %139)
  br i1 %140, label %land.rhs, label %land.end

land.rhs:
  %141 = load %struct.World*, %struct.World** %lone.addr, align 8
  %142 = call i8* @World.at(%struct.World* %141)
  %143 = call zeroext i1 @nish_str_eq(i8* %142, i8* bitcast ({ i64, [5 x i8] }* @.str.35 to i8*))
  br label %land.end

land.end:
  %144 = phi i1 [ false, %entry ], [ %143, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.69 to i8*), i1 %144)
  %145 = load %struct.UiNode*, %struct.UiNode** %only.addr, align 8
  %146 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %145, double 0x0000000000000000)
  %147 = load %struct.World*, %struct.World** %lone.addr, align 8
  %148 = getelementptr inbounds %struct.World, %struct.World* %147, i32 0, i32 3
  %149 = load %struct.Input*, %struct.Input** %148, align 8, !tbaa !32
  %150 = getelementptr inbounds %struct.Input, %struct.Input* %149, i32 0, i32 2
  %151 = load %struct.Focus*, %struct.Focus** %150, align 8, !tbaa !37
  %152 = call i1 @nish.Focus.next(%struct.Focus* %151)
  %153 = xor i1 %152, true
  br i1 %153, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %154 = load %struct.World*, %struct.World** %lone.addr, align 8
  %155 = getelementptr inbounds %struct.World, %struct.World* %154, i32 0, i32 3
  %156 = load %struct.Input*, %struct.Input** %155, align 8, !tbaa !32
  %157 = getelementptr inbounds %struct.Input, %struct.Input* %156, i32 0, i32 2
  %158 = load %struct.Focus*, %struct.Focus** %157, align 8, !tbaa !37
  %159 = call i1 @nish.Focus.previous(%struct.Focus* %158)
  %160 = xor i1 %159, true
  br label %land.end.1

land.end.1:
  %161 = phi i1 [ false, %land.end ], [ %160, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [40 x i8] }* @.str.70 to i8*), i1 %161)
  ret void
}

define internal void @Flip.constructor(%struct.Flip* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8) %on) #1 {
entry:
  %0 = getelementptr inbounds %struct.Flip, %struct.Flip* %this, i32 0, i32 0
  store %struct.Signal$bool* %on, %struct.Signal$bool** %0, align 8, !tbaa !55
  ret void
}

define hidden void @flip(%struct.Flip* noundef nonnull readonly align 8 dereferenceable(8) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Flip, %struct.Flip* %c, i32 0, i32 0
  %1 = load %struct.Signal$bool*, %struct.Signal$bool** %0, align 8, !tbaa !55
  %2 = getelementptr inbounds %struct.Flip, %struct.Flip* %c, i32 0, i32 0
  %3 = load %struct.Signal$bool*, %struct.Signal$bool** %2, align 8, !tbaa !55
  %4 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %3)
  %5 = xor i1 %4, true
  %6 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %1, i1 %5)
  ret void
}

define hidden noundef zeroext i1 @updateFlips(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLIPS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Flip**
  %3 = getelementptr inbounds %struct.Store$$Flip*, %struct.Store$$Flip** %2, i64 0
  %4 = load %struct.Store$$Flip*, %struct.Store$$Flip** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = icmp eq %struct.Store$$Flip* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Flip.update(%struct.Store$$Flip* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define internal void @checkAllocates() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %flips.addr = alloca %struct.Store$$Flip*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %before.addr = alloca i64, align 8
  %after.addr = alloca i64, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 7
  %2 = load %struct.UiNode*, %struct.UiNode** %1, align 8, !tbaa !33
  store %struct.UiNode* %2, %struct.UiNode** %root.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !26
  store %struct.Rt* %5, %struct.Rt** %rt.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 96)
  %7 = bitcast i8* %6 to %struct.Store$$Flip*
  %8 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %9 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %10 = call i32 @nish.Rt.addStore(%struct.Rt* %9, i32 3)
  call void @nish.Store$$Flip.constructor(%struct.Store$$Flip* %7, %struct.Rt* %8, i32 %10)
  store %struct.Store$$Flip* %7, %struct.Store$$Flip** %flips.addr, align 8
  %11 = load %struct.Store$$Flip*, %struct.Store$$Flip** %flips.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_FLIPS, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to %struct.Store$$Flip**
  %15 = getelementptr inbounds %struct.Store$$Flip*, %struct.Store$$Flip** %14, i64 0
  store %struct.Store$$Flip* %11, %struct.Store$$Flip** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %16 = load %struct.Store$$Flip*, %struct.Store$$Flip** %flips.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 8)
  %18 = bitcast i8* %17 to %struct.Flip*
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %20 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %19, i1 false)
  call void @Flip.constructor(%struct.Flip* %18, %struct.Signal$bool* %20)
  %21 = call %struct.Handler* @nish.Store$$Flip.handler(%struct.Store$$Flip* %16, %struct.Flip* %18, i32 1)
  store %struct.Handler* %21, %struct.Handler** %h.addr, align 8
  %22 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %23 = load %struct.World*, %struct.World** %w.addr, align 8
  %24 = call %struct.UiNode* @World.box(%struct.World* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  %25 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %26 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %24, %struct.Handler* %25)
  %27 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %28 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %26, %struct.Handler* %27)
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %28)
  %30 = load %struct.World*, %struct.World** %w.addr, align 8
  %31 = call %struct.UiNode* @World.box(%struct.World* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  %32 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %33 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %31, %struct.Handler* %32)
  %34 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %33)
  %35 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %35)
  %36 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.keys(%struct.World* %36, i32 4)
  %37 = call i64 @nish_arena_used()
  store i64 %37, i64* %before.addr, align 8
  %38 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.keys(%struct.World* %38, i32 1000)
  %39 = call i64 @nish_arena_used()
  store i64 %39, i64* %after.addr, align 8
  %40 = load i64, i64* %after.addr, align 8
  %41 = load i64, i64* %before.addr, align 8
  %42 = icmp eq i64 %40, %41
  call void @expect(i8* bitcast ({ i64, [45 x i8] }* @.str.71 to i8*), i1 %42)
  ret void
}

define internal void @checkPointer() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %label.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %first.addr = alloca %struct.NodeStates*, align 8
  %second.addr = alloca %struct.NodeStates*, align 8
  %keyed.addr = alloca %struct.UiNode*, align 8
  %indexed.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !30
  store %struct.Ui* %8, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = call %struct.UiNode* @World.box(%struct.World* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  store %struct.UiNode* %10, %struct.UiNode** %a.addr, align 8
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %11)
  %13 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %12, i32 10)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 10)
  store %struct.UiNode* %14, %struct.UiNode** %label.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = call %struct.UiNode* @World.box(%struct.World* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  store %struct.UiNode* %16, %struct.UiNode** %b.addr, align 8
  %17 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %18 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %19 = load %struct.UiNode*, %struct.UiNode** %label.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %19)
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %20)
  %22 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %23 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %21, %struct.UiNode* %22)
  %24 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %25 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %24)
  store %struct.NodeStates* %25, %struct.NodeStates** %first.addr, align 8
  %26 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %26)
  %27 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %27, double 0x4014000000000000, double 0x4014000000000000)
  %28 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %28, double 0x4014000000000000, double 0x4014000000000000)
  %29 = load %struct.World*, %struct.World** %w.addr, align 8
  %30 = call i8* @World.at(%struct.World* %29)
  call void @same(i8* bitcast ({ i64, [57 x i8] }* @.str.72 to i8*), i8* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %31 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %32 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %31, i32 0, i32 2
  %33 = load %struct.Signal$bool*, %struct.Signal$bool** %32, align 8, !tbaa !53
  %34 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %33)
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.73 to i8*), i1 %34)
  %35 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %36 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %35)
  store %struct.NodeStates* %36, %struct.NodeStates** %second.addr, align 8
  %37 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %38 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %37)
  %39 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %40 = icmp eq %struct.NodeStates* %38, %39
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.NodeStates*, %struct.NodeStates** %second.addr, align 8
  %42 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %41, i32 0, i32 2
  %43 = load %struct.Signal$bool*, %struct.Signal$bool** %42, align 8, !tbaa !53
  %44 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %43)
  %45 = xor i1 %44, true
  br label %land.end

land.end:
  %46 = phi i1 [ false, %entry ], [ %45, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.74 to i8*), i1 %46)
  %47 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %47, double 0x404B800000000000, double 0x4014000000000000)
  %48 = load %struct.NodeStates*, %struct.NodeStates** %first.addr, align 8
  %49 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %48, i32 0, i32 2
  %50 = load %struct.Signal$bool*, %struct.Signal$bool** %49, align 8, !tbaa !53
  %51 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %53 = load %struct.NodeStates*, %struct.NodeStates** %second.addr, align 8
  %54 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %53, i32 0, i32 2
  %55 = load %struct.Signal$bool*, %struct.Signal$bool** %54, align 8, !tbaa !53
  %56 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %55)
  br label %land.end.1

land.end.1:
  %57 = phi i1 [ false, %land.end ], [ %56, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.75 to i8*), i1 %57)
  %58 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %58, double 0x404B800000000000, double 0x4014000000000000)
  %59 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %59, double 0x4062C00000000000, double 0x4062C00000000000)
  %60 = load %struct.World*, %struct.World** %w.addr, align 8
  %61 = call i8* @World.at(%struct.World* %60)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.76 to i8*), i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %62 = load %struct.NodeStates*, %struct.NodeStates** %second.addr, align 8
  %63 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %62, i32 0, i32 2
  %64 = load %struct.Signal$bool*, %struct.Signal$bool** %63, align 8, !tbaa !53
  %65 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %64)
  %66 = xor i1 %65, true
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.77 to i8*), i1 %66)
  %67 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %67, double 0x4062C00000000000, double 0x4062C00000000000)
  %68 = load %struct.World*, %struct.World** %w.addr, align 8
  %69 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %70 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %69)
  %71 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %70)
  %72 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %71, i32 0)
  %73 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %72, i32 50)
  %74 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %73, i32 40)
  %75 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %74, i32 20)
  %76 = call %struct.UiNode* @World.as(%struct.World* %68, i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*), %struct.UiNode* %75)
  store %struct.UiNode* %76, %struct.UiNode** %keyed.addr, align 8
  %77 = load %struct.World*, %struct.World** %w.addr, align 8
  %78 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %79 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %78)
  %80 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %79)
  %81 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %80, i32 50)
  %82 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %81, i32 50)
  %83 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %82, i32 40)
  %84 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %83, i32 20)
  %85 = call %struct.UiNode* @World.as(%struct.World* %77, i8* bitcast ({ i64, [8 x i8] }* @.str.79 to i8*), %struct.UiNode* %84)
  store %struct.UiNode* %85, %struct.UiNode** %indexed.addr, align 8
  %86 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %87 = load %struct.UiNode*, %struct.UiNode** %keyed.addr, align 8
  %88 = load %struct.World*, %struct.World** %w.addr, align 8
  %89 = getelementptr inbounds %struct.World, %struct.World* %88, i32 0, i32 2
  %90 = load %struct.Store$$Seen*, %struct.Store$$Seen** %89, align 8, !tbaa !31
  %91 = call i8* @nish_alloc_struct(i64 24)
  %92 = bitcast i8* %91 to %struct.Seen*
  %93 = load %struct.World*, %struct.World** %w.addr, align 8
  %94 = getelementptr inbounds %struct.World, %struct.World* %93, i32 0, i32 4
  %95 = load %struct.nish_array*, %struct.nish_array** %94, align 8, !tbaa !27
  %96 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %97 = getelementptr inbounds %struct.Ui, %struct.Ui* %96, i32 0, i32 12
  %98 = load %struct.UiEvent*, %struct.UiEvent** %97, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %92, i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*), %struct.nish_array* %95, %struct.UiEvent* %98)
  %99 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %90, %struct.Seen* %92, i32 2)
  %100 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %87, %struct.Handler* %99)
  %101 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %86, %struct.UiNode* %100)
  %102 = load %struct.UiNode*, %struct.UiNode** %indexed.addr, align 8
  %103 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %102, i32 -1)
  %104 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %101, %struct.UiNode* %103)
  %105 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %105)
  %106 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %106, double 0x4014000000000000, double 0x404B800000000000)
  %107 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %107, double 0x4014000000000000, double 0x404B800000000000)
  %108 = load %struct.World*, %struct.World** %w.addr, align 8
  %109 = call i8* @World.at(%struct.World* %108)
  call void @same(i8* bitcast ({ i64, [56 x i8] }* @.str.80 to i8*), i8* %109, i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*))
  %110 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %110, double 0x404B800000000000, double 0x404B800000000000)
  %111 = load %struct.World*, %struct.World** %w.addr, align 8
  %112 = call i8* @World.at(%struct.World* %111)
  call void @same(i8* bitcast ({ i64, [42 x i8] }* @.str.81 to i8*), i8* %112, i8* bitcast ({ i64, [8 x i8] }* @.str.79 to i8*))
  ret void
}

define internal void @checkAround() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %log.addr = alloca %struct.nish_array*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %store.addr = alloca %struct.Store$$Seen*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %panel.addr = alloca %struct.UiNode*, align 8
  %leaf.addr = alloca %struct.UiNode*, align 8
  %guards.addr = alloca %struct.Store$$Guard*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 4
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !27
  store %struct.nish_array* %5, %struct.nish_array** %log.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = getelementptr inbounds %struct.World, %struct.World* %6, i32 0, i32 7
  %8 = load %struct.UiNode*, %struct.UiNode** %7, align 8, !tbaa !33
  store %struct.UiNode* %8, %struct.UiNode** %root.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 0
  %11 = load %struct.Rt*, %struct.Rt** %10, align 8, !tbaa !26
  store %struct.Rt* %11, %struct.Rt** %rt.addr, align 8
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = getelementptr inbounds %struct.World, %struct.World* %12, i32 0, i32 2
  %14 = load %struct.Store$$Seen*, %struct.Store$$Seen** %13, align 8, !tbaa !31
  store %struct.Store$$Seen* %14, %struct.Store$$Seen** %store.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = getelementptr inbounds %struct.World, %struct.World* %15, i32 0, i32 1
  %17 = load %struct.Ui*, %struct.Ui** %16, align 8, !tbaa !30
  store %struct.Ui* %17, %struct.Ui** %ui.addr, align 8
  %18 = load %struct.World*, %struct.World** %w.addr, align 8
  %19 = call %struct.UiNode* @World.box(%struct.World* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 0, i32 0)
  store %struct.UiNode* %19, %struct.UiNode** %a.addr, align 8
  %20 = load %struct.World*, %struct.World** %w.addr, align 8
  %21 = call %struct.UiNode* @World.box(%struct.World* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 50, i32 0)
  store %struct.UiNode* %21, %struct.UiNode** %b.addr, align 8
  %22 = load %struct.World*, %struct.World** %w.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %23)
  %25 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %24, i32 200)
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 100)
  %27 = call %struct.UiNode* @World.as(%struct.World* %22, i8* bitcast ({ i64, [6 x i8] }* @.str.82 to i8*), %struct.UiNode* %26)
  store %struct.UiNode* %27, %struct.UiNode** %panel.addr, align 8
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %29 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %28)
  %30 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %29, i32 10)
  %31 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %30, i32 10)
  store %struct.UiNode* %31, %struct.UiNode** %leaf.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %33 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %34 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %35)
  %37 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %38 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %37)
  %39 = load %struct.UiNode*, %struct.UiNode** %leaf.addr, align 8
  %40 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %38, %struct.UiNode* %39)
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %40)
  %42 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %34, %struct.UiNode* %41)
  %43 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %42)
  %44 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %45 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %43, %struct.UiNode* %44)
  %46 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %32, %struct.UiNode* %45)
  %47 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %47)
  %48 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %48, double 0x4014000000000000, double 0x4014000000000000)
  %49 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.release(%struct.Input* %49, double 0x4014000000000000, double 0x4014000000000000)
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = call i8* @World.at(%struct.World* %50)
  call void @same(i8* bitcast ({ i64, [42 x i8] }* @.str.83 to i8*), i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %52 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %53 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %52)
  %54 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %53, i32 0, i32 2
  %55 = load %struct.Signal$bool*, %struct.Signal$bool** %54, align 8, !tbaa !53
  %56 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %55)
  br i1 %56, label %land.rhs, label %land.end

land.rhs:
  %57 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %58 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %57)
  %59 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %58, i32 0, i32 2
  %60 = load %struct.Signal$bool*, %struct.Signal$bool** %59, align 8, !tbaa !53
  %61 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %60)
  %62 = xor i1 %61, true
  br label %land.end

land.end:
  %63 = phi i1 [ false, %entry ], [ %62, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.84 to i8*), i1 %63)
  %64 = load %struct.World*, %struct.World** %w.addr, align 8
  %65 = call i64 @nish_arena_mark()
  %66 = call i8* @World.flush(%struct.World* %64)
  %67 = call i8* @nish_arena_keep(i64 %65, i8* %66)
  %68 = load %struct.UiNode*, %struct.UiNode** %panel.addr, align 8
  %69 = load %struct.Store$$Seen*, %struct.Store$$Seen** %store.addr, align 8
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.Seen*
  %72 = load %struct.nish_array*, %struct.nish_array** %log.addr, align 8
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = getelementptr inbounds %struct.Ui, %struct.Ui* %73, i32 0, i32 12
  %75 = load %struct.UiEvent*, %struct.UiEvent** %74, align 8, !tbaa !35
  call void @Seen.constructor(%struct.Seen* %71, i8* bitcast ({ i64, [6 x i8] }* @.str.82 to i8*), %struct.nish_array* %72, %struct.UiEvent* %75)
  %76 = call %struct.Handler* @nish.Store$$Seen.handler(%struct.Store$$Seen* %69, %struct.Seen* %71, i32 2)
  %77 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %68, %struct.Handler* %76)
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %78, i32 1, i32 120, i32 0, i32 1)
  %79 = load %struct.World*, %struct.World** %w.addr, align 8
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @World.flush(%struct.World* %79)
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  call void @same(i8* bitcast ({ i64, [51 x i8] }* @.str.85 to i8*), i8* %82, i8* bitcast ({ i64, [13 x i8] }* @.str.86 to i8*))
  %83 = load %struct.World*, %struct.World** %w.addr, align 8
  %84 = call i8* @World.tabs(%struct.World* %83, i32 1, i32 2)
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %86 = load %struct.World*, %struct.World** %w.addr, align 8
  %87 = call i8* @World.tabs(%struct.World* %86, i32 1, i32 8)
  %88 = call i8* @nish_str_concat(i8* %85, i8* %87)
  call void @same(i8* bitcast ({ i64, [43 x i8] }* @.str.87 to i8*), i8* %88, i8* bitcast ({ i64, [4 x i8] }* @.str.88 to i8*))
  %89 = call i8* @nish_alloc_struct(i64 96)
  %90 = bitcast i8* %89 to %struct.Store$$Guard*
  %91 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %92 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %93 = call i32 @nish.Rt.addStore(%struct.Rt* %92, i32 2)
  call void @nish.Store$$Guard.constructor(%struct.Store$$Guard* %90, %struct.Rt* %91, i32 %93)
  store %struct.Store$$Guard* %90, %struct.Store$$Guard** %guards.addr, align 8
  %94 = load %struct.Store$$Guard*, %struct.Store$$Guard** %guards.addr, align 8
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_GUARDS, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %97 = bitcast i8* %96 to %struct.Store$$Guard**
  %98 = getelementptr inbounds %struct.Store$$Guard*, %struct.Store$$Guard** %97, i64 0
  store %struct.Store$$Guard* %94, %struct.Store$$Guard** %98, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %99 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %100 = load %struct.Store$$Guard*, %struct.Store$$Guard** %guards.addr, align 8
  %101 = call i8* @nish_alloc_struct(i64 24)
  %102 = bitcast i8* %101 to %struct.Guard*
  %103 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %104 = getelementptr inbounds %struct.Input, %struct.Input* %103, i32 0, i32 2
  %105 = load %struct.Focus*, %struct.Focus** %104, align 8, !tbaa !37
  %106 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %107 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  call void @Guard.constructor(%struct.Guard* %102, %struct.Focus* %105, %struct.UiNode* %106, %struct.UiNode* %107)
  %108 = call %struct.Handler* @nish.Store$$Guard.handler(%struct.Store$$Guard* %100, %struct.Guard* %102, i32 2)
  %109 = call %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* %99, %struct.Handler* %108)
  %110 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %110, double 0x4014000000000000, double 0x4014000000000000)
  %111 = load %struct.World*, %struct.World** %w.addr, align 8
  %112 = call i8* @World.at(%struct.World* %111)
  call void @same(i8* bitcast ({ i64, [60 x i8] }* @.str.89 to i8*), i8* %112, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  ret void
}

define internal void @checkRing() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %input.addr = alloca %struct.Input*, align 8
  %root.addr = alloca %struct.UiNode*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %at.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 3
  %2 = load %struct.Input*, %struct.Input** %1, align 8, !tbaa !32
  store %struct.Input* %2, %struct.Input** %input.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 7
  %5 = load %struct.UiNode*, %struct.UiNode** %4, align 8, !tbaa !33
  store %struct.UiNode* %5, %struct.UiNode** %root.addr, align 8
  %6 = load %struct.World*, %struct.World** %w.addr, align 8
  %7 = call %struct.UiNode* @World.box(%struct.World* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i32 10, i32 20)
  store %struct.UiNode* %7, %struct.UiNode** %a.addr, align 8
  %8 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %9 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %10 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %8, %struct.UiNode* %9)
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = call %struct.UiNode* @World.box(%struct.World* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i32 60, i32 20)
  %13 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %10, %struct.UiNode* %12)
  %14 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %14)
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @World.ring(%struct.World* %15)
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  call void @same(i8* bitcast ({ i64, [41 x i8] }* @.str.90 to i8*), i8* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*))
  %19 = load %struct.World*, %struct.World** %w.addr, align 8
  %20 = call i8* @World.tabs(%struct.World* %19, i32 1, i32 0)
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %21)
  %22 = load %struct.World*, %struct.World** %w.addr, align 8
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @World.ring(%struct.World* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i8* %25, i8* bitcast ({ i64, [11 x i8] }* @.str.92 to i8*))
  %26 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %27 = getelementptr inbounds %struct.Input, %struct.Input* %26, i32 0, i32 2
  %28 = load %struct.Focus*, %struct.Focus** %27, align 8, !tbaa !37
  %29 = call i1 @nish.Focus.place(%struct.Focus* %28)
  %30 = xor i1 %29, true
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.93 to i8*), i1 %30)
  %31 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %32 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %31, i32 30)
  %33 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %33)
  %34 = load %struct.World*, %struct.World** %w.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @World.ring(%struct.World* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.94 to i8*), i8* %37, i8* bitcast ({ i64, [12 x i8] }* @.str.95 to i8*))
  %38 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %39 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %38, i32 60)
  %40 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %39, i32 30)
  %41 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %41)
  %42 = load %struct.World*, %struct.World** %w.addr, align 8
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @World.ring(%struct.World* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  call void @same(i8* bitcast ({ i64, [13 x i8] }* @.str.96 to i8*), i8* %45, i8* bitcast ({ i64, [12 x i8] }* @.str.97 to i8*))
  %46 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %47 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %46, i32 0)
  %48 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %48)
  %49 = load %struct.World*, %struct.World** %w.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @World.ring(%struct.World* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.98 to i8*), i8* %52, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %53 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %54 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %53, i32 40)
  %55 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %54, i32 20)
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %56)
  %57 = load %struct.World*, %struct.World** %w.addr, align 8
  %58 = call i8* @World.tabs(%struct.World* %57, i32 1, i32 0)
  call void @same(i8* bitcast ({ i64, [8 x i8] }* @.str.99 to i8*), i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %59 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %59)
  %60 = load %struct.World*, %struct.World** %w.addr, align 8
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @World.ring(%struct.World* %60)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  call void @same(i8* bitcast ({ i64, [17 x i8] }* @.str.100 to i8*), i8* %63, i8* bitcast ({ i64, [12 x i8] }* @.str.101 to i8*))
  %64 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %65 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %64, double 0x404D000000000000, double 0x4032000000000000)
  store %struct.UiNode* %65, %struct.UiNode** %at.addr, align 8
  %66 = load %struct.UiNode*, %struct.UiNode** %at.addr, align 8
  %67 = icmp eq %struct.UiNode* %66, null
  br i1 %67, label %lor.end, label %lor.rhs

lor.rhs:
  %68 = load %struct.UiNode*, %struct.UiNode** %at.addr, align 8
  %69 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %70 = icmp eq %struct.UiNode* %68, %69
  br label %lor.end

lor.end:
  %71 = phi i1 [ true, %entry ], [ %70, %lor.rhs ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.102 to i8*), i1 %71)
  %72 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %73 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %72, double 0x0000000000000000)
  %74 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %74)
  %75 = load %struct.World*, %struct.World** %w.addr, align 8
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @World.ring(%struct.World* %75)
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  call void @same(i8* bitcast ({ i64, [37 x i8] }* @.str.103 to i8*), i8* %78, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %79 = load %struct.UiNode*, %struct.UiNode** %root.addr, align 8
  %80 = call %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* %79, double 0x3FF0000000000000)
  %81 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %81)
  %82 = load %struct.World*, %struct.World** %w.addr, align 8
  %83 = call i64 @nish_arena_mark()
  %84 = call i8* @World.ring(%struct.World* %82)
  %85 = call i8* @nish_arena_keep(i64 %83, i8* %84)
  call void @same(i8* bitcast ({ i64, [16 x i8] }* @.str.104 to i8*), i8* %85, i8* bitcast ({ i64, [12 x i8] }* @.str.101 to i8*))
  %86 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %87 = getelementptr inbounds %struct.Input, %struct.Input* %86, i32 0, i32 2
  %88 = load %struct.Focus*, %struct.Focus** %87, align 8, !tbaa !37
  call void @nish.Focus.blur(%struct.Focus* %88)
  %89 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.frame(%struct.World* %89)
  %90 = load %struct.World*, %struct.World** %w.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @World.ring(%struct.World* %90)
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.105 to i8*), i8* %93, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [9 x i8] }* @.str.106 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @checkOrder()
  call void @checkIndex()
  call void @checkKeys()
  call void @checkMoved()
  call void @checkHidden()
  call void @checkAllocates()
  call void @checkPointer()
  call void @checkAround()
  call void @checkRing()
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
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!56, !57, !58, !59, !60}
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
!14 = !{!"Seen", !13, i64 0, !13, i64 8, !13, i64 16}
!15 = !{!14, !13, i64 0}
!16 = !{!14, !13, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!9, !7, i64 0}
!19 = !{!9, !7, i64 8}
!20 = !{!"double", !6, i64 0}
!21 = !{!"i32", !6, i64 0}
!22 = !{!"i1", !6, i64 0}
!23 = !{!"UiEvent", !20, i64 0, !20, i64 8, !20, i64 16, !20, i64 24, !20, i64 32, !20, i64 40, !21, i64 48, !21, i64 52, !21, i64 56, !21, i64 60, !21, i64 64, !22, i64 68}
!24 = !{!23, !21, i64 60}
!25 = !{!"World", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56}
!26 = !{!25, !13, i64 0}
!27 = !{!25, !13, i64 32}
!28 = !{!25, !13, i64 40}
!29 = !{!25, !13, i64 48}
!30 = !{!25, !13, i64 8}
!31 = !{!25, !13, i64 16}
!32 = !{!25, !13, i64 24}
!33 = !{!25, !13, i64 56}
!34 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !21, i64 64, !21, i64 68, !20, i64 72, !22, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!35 = !{!34, !13, i64 88}
!36 = !{!"Input", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !20, i64 40, !20, i64 48, !13, i64 56, !20, i64 64, !20, i64 72, !13, i64 80, !21, i64 88, !22, i64 92, !13, i64 96}
!37 = !{!36, !13, i64 16}
!38 = !{!"Focus", !13, i64 0, !13, i64 8, !13, i64 16, !21, i64 24, !21, i64 28, !21, i64 32, !21, i64 36, !21, i64 40, !13, i64 48, !13, i64 56, !13, i64 64}
!39 = !{!38, !13, i64 8}
!40 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !20, i64 72, !21, i64 80, !21, i64 84, !13, i64 88, !13, i64 96, !21, i64 104, !21, i64 108, !21, i64 112, !21, i64 116, !21, i64 120, !21, i64 124, !21, i64 128, !21, i64 132, !21, i64 136, !20, i64 144, !20, i64 152, !21, i64 160, !21, i64 164, !21, i64 168, !21, i64 172, !22, i64 176, !22, i64 177, !22, i64 178, !22, i64 179, !22, i64 180, !22, i64 181}
!41 = !{!40, !21, i64 160}
!42 = !{}
!43 = !{i64 24}
!44 = !{i64 8}
!45 = !{!38, !13, i64 16}
!46 = !{!40, !20, i64 72}
!47 = !{!34, !13, i64 8}
!48 = !{!"Guard", !13, i64 0, !13, i64 8, !13, i64 16}
!49 = !{!48, !13, i64 0}
!50 = !{!48, !13, i64 8}
!51 = !{!48, !13, i64 16}
!52 = !{!"NodeStates", !13, i64 0, !13, i64 8, !13, i64 16}
!53 = !{!52, !13, i64 16}
!54 = !{!"Flip", !13, i64 0}
!55 = !{!54, !13, i64 0}
!56 = !{i32 8, !"cf-protection-branch", i32 1}
!57 = !{i32 8, !"cf-protection-return", i32 1}
!58 = !{i32 8, !"branch-target-enforcement", i32 1}
!59 = !{i32 8, !"sign-return-address", i32 1}
!60 = !{i32 4, !"probe-stack", !"inline-asm"}
