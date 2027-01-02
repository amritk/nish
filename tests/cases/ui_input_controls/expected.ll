%struct.Count = type { double }
%struct.World = type { %struct.Rt*, %struct.Ui*, %struct.Controls*, %struct.Input*, %struct.Named*, %struct.UiNode*, %struct.Store$$Count* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Controls = type { %struct.Ui*, %struct.Store$$Control*, %struct.Controls*, %struct.Looks* }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
%struct.Store$$Count = type { %struct.Rt*, i32, %struct.Cells$$Count$i32*, %struct.Cells$$Count$f64*, %struct.Cells$$Count$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Count$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Count$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Count$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Name = type { i8*, %struct.UiNode* }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Dirty = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Layout*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i1, i1, i1, i1 }
%struct.Layout = type { i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Measured*, %struct.Frame*, double, double, double, double, double, double, double, double, %struct.nish_array*, i32, i32, i32, i1, i1 }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, %struct.UiNode*, %struct.Pace*, double, %struct.Sides*, %struct.Input*, %struct.Handler*, %struct.Handler*, double, double }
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
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Store$$Control = type { %struct.Rt*, i32, %struct.Cells$$Control$i32*, %struct.Cells$$Control$f64*, %struct.Cells$$Control$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Looks = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32*, %struct.Ref$i32* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Control = type { %struct.Signal$$Theme*, %struct.NodeStates*, %struct.Signal$bool*, %struct.Slide*, i32 }
%struct.Slide = type { %struct.Signal$f64*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, double, double, double }
%struct.Cells$$Control$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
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
@nish_storage_0_STORE.data = global [1 x %struct.Store$$Count*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Count*]* @nish_storage_0_STORE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"button\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Save\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"words\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Hello\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"text is a text\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a button changes under the pointer\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a look only paints\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"button:paint\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"one node is painted\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"layout, paint button\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a button changes when it is held\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and goes back to the hovered look\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and to its own\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a click runs its handler\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so do Enter and Space\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"3\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a background bound to the button replaces its looks\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"bare\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Later\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"Tab reaches a button that has no handler yet\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"box\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a checkbox whose scope has ended takes no click\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"false false\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and a button keeps the look it had\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"but runs a handler made outside that scope\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"toggle\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"mark\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"knob\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"the track starts as grey as the edge of a box\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a checkbox starts as its signal\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"false 0 false\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the knob is at the left\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"12\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a click checks it\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"true 1 true\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and colours it\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"its border goes with it\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"its box and its mark are painted\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"box:paint mark:paint\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"Space clears it\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"Enter checks it\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a click moves the knob\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"true 28\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and colours the track\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"Enter moves it back\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the app can write the signal too\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"its border shows again\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a handler of its own decides\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"1 false\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.56 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"slider\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"line\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"rest\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the knob is in the middle\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"82\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"passing over moves nothing\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0.5\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"nor does the right button\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a press moves it there\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0.8\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and the knob with it\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"125\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a drag goes on outside\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0.3\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and stops at the left end\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and at the right one\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a release ends it\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"neither its press nor its Space clicks a node around it\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"which has the clicks beside it\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a value that is no number is the left end\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"10\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the keys go by a step\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"0.6 0.7 0.8 0.7 0.6 1 1 0 0\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"another key does nothing\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a step lays out the slider\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"slider:layout line:layout rest:layout\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a page is ten steps\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"60 50 40\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"no step moves by a hundredth\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"52 50 70\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"an end that is no whole step\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"10 9 6\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and End gets to it\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"10 9\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"between two steps\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"6\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"between two steps, down\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"from above the slider\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"90\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"from below it\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"from no number\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a step longer than the slider\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"10 0\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"ends the wrong way round\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"10 10 10\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a number outside shows at the end\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"7 154\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and no number at the start\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"no room for a drag\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"padded\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"with a padding the knob goes to the pointer\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"gapped\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and with a gap as well\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"tens\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a drag gets to an end that is no whole step\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"which is where it goes from nearer to that than to the step before\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and not from further\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"9\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"image\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"the pixels\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"2x1 67174915 4294901760\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"are copied\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"its own size\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"10,10 2x1\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"too many bytes\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"1x1 67699203\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"too few\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"2x2 67174915\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no size\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0x4 \00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"nor either way\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0x0 \00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"fill stretches\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"10,10 40x40\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a fit only paints\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"image:paint\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"contain shows all of it\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"10,20 40x20\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"cover fills the node\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"-10,10 80x40\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a padding is left free\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0,15 60x30\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"tall\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"contain shows the height of a tall one\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"102,10 4x8\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"cover fills its width\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"100,6 8x16\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"one with no pixels has no shape to keep\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"120,10 8x8\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"no image\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"0,0 0x0\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"one set of controls for each tree\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a click stays in its tree\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"true false\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"in both\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"true true\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"ui controls\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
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
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(32) %struct.Controls* @nish.makeControls(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @nish.Controls.constructor(%struct.Controls* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.text(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.button(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.toggle(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.slider(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.image(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.Looks* @nish.Controls.looks(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.flips(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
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
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #2
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #0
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
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #0
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #2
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
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #2
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #2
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
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #2
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @Named.as(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 i8* @Named.marked(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.frame(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 i8* @Named.list(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #2
declare void @nish.Store$$Count.constructor(%struct.Store$$Count* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Count.node(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Count.computedI32(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Count.computedF64(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Count.computedBool(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Count.computedStr(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Count.spareText(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Count.act(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Count.effect(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Count.handler(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Count.mine(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Count.repoint(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Count* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Count.setCtxI32(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Count.setCtxF64(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Count.setCtxBool(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Count.setCtxStr(%struct.Store$$Count* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Count* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.Store$$Count.updateText(%struct.Store$$Count* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Count.update(%struct.Store$$Count* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Count$i32.make(%struct.Cells$$Count$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Count$i32.update(%struct.Cells$$Count$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Count$f64.make(%struct.Cells$$Count$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Count$f64.update(%struct.Cells$$Count$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Count$bool.make(%struct.Cells$$Count$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Count* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Count$bool.update(%struct.Cells$$Count$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #2
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @Name.constructor(%struct.Name* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #2
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #2
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #2
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #2
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #2
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #0
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #1
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #2
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #2
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #2
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #2
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #1
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare void @nish.Store$$Control.constructor(%struct.Store$$Control* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Control.node(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Control.computedI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Control.computedF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Control.computedBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Control.computedStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Control.spareText(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Control.act(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Control.effect(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Control.handler(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Control.mine(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Control.repoint(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.updateText(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Control.update(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Looks.constructor(%struct.Looks* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Store$$Control* noundef nonnull align 8 dereferenceable(96), %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8)) #2
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Control.constructor(%struct.Control* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8), %struct.NodeStates* noundef align 8, %struct.Signal$bool* noundef align 8, %struct.Slide* noundef align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Control.isOn(%struct.Control* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Slide.constructor(%struct.Slide* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef) #2
declare noundef double @nish.Slide.near(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #1
declare noundef double @nish.Slide.share(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #0
declare void @nish.Slide.by(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Control$i32.make(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Control$i32.update(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Control$f64.make(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Control$f64.update(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Control$bool.make(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Control$bool.update(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare double @nish_floor(double) #4
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare double @llvm.copysign.f64(double, double) #4

define internal void @nish.round.init() nounwind {
entry:
  call void @nish_round_init(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}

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

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @part(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %i) #1 {
entry:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %n, i32 0, i32 2
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !18
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %i, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %n, i32 0, i32 2
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !18
  %10 = sext i32 %i to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %12 to %struct.UiNode**
  %14 = getelementptr inbounds %struct.UiNode*, %struct.UiNode** %13, i64 %10
  %15 = load %struct.UiNode*, %struct.UiNode** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi %struct.UiNode* [ %15, %cond.true ], [ %n, %cond.false ]
  ret %struct.UiNode* %16
}

define hidden void @count(%struct.Count* noundef nonnull align 8 dereferenceable(8) nocapture %c) #2 {
entry:
  %0 = getelementptr inbounds %struct.Count, %struct.Count* %c, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !21
  %2 = fadd double %1, 0x3FF0000000000000
  store double %2, double* %0, align 8, !tbaa !21
  ret void
}

define hidden noundef zeroext i1 @updateCounts(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %store.addr = alloca %struct.Store$$Count*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to %struct.Store$$Count**
  %3 = getelementptr inbounds %struct.Store$$Count*, %struct.Store$$Count** %2, i64 0
  %4 = load %struct.Store$$Count*, %struct.Store$$Count** %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Store$$Count* %4, %struct.Store$$Count** %store.addr, align 8
  %5 = load %struct.Store$$Count*, %struct.Store$$Count** %store.addr, align 8
  %6 = icmp ne %struct.Store$$Count* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Count*, %struct.Store$$Count** %store.addr, align 8
  %8 = call i1 @nish.Store$$Count.update(%struct.Store$$Count* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define internal void @World.constructor(%struct.World* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  store %struct.Rt* %1, %struct.Rt** %2, align 8, !tbaa !23
  %3 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !23
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  %6 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  store %struct.Ui* %5, %struct.Ui** %6, align 8, !tbaa !24
  %7 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !24
  %9 = call %struct.Controls* @nish.makeControls(%struct.Ui* %8)
  %10 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 2
  store %struct.Controls* %9, %struct.Controls** %10, align 8, !tbaa !25
  %11 = call i8* @nish_alloc_struct(i64 104)
  %12 = bitcast i8* %11 to %struct.Input*
  %13 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %14 = load %struct.Ui*, %struct.Ui** %13, align 8, !tbaa !24
  call void @nish.Input.constructor(%struct.Input* %12, %struct.Ui* %14)
  %15 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  store %struct.Input* %12, %struct.Input** %15, align 8, !tbaa !26
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.Named*
  %18 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %19 = load %struct.Ui*, %struct.Ui** %18, align 8, !tbaa !24
  call void @Named.constructor(%struct.Named* %17, %struct.Ui* %19)
  %20 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  store %struct.Named* %17, %struct.Named** %20, align 8, !tbaa !27
  %21 = call i8* @nish_alloc_struct(i64 96)
  %22 = bitcast i8* %21 to %struct.Store$$Count*
  %23 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %24 = load %struct.Rt*, %struct.Rt** %23, align 8, !tbaa !23
  %25 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 0
  %26 = load %struct.Rt*, %struct.Rt** %25, align 8, !tbaa !23
  %27 = call i32 @nish.Rt.addStore(%struct.Rt* %26, i32 1)
  call void @nish.Store$$Count.constructor(%struct.Store$$Count* %22, %struct.Rt* %24, i32 %27)
  %28 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 6
  store %struct.Store$$Count* %22, %struct.Store$$Count** %28, align 8, !tbaa !28
  %29 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 6
  %30 = load %struct.Store$$Count*, %struct.Store$$Count** %29, align 8, !tbaa !28
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to %struct.Store$$Count**
  %34 = getelementptr inbounds %struct.Store$$Count*, %struct.Store$$Count** %33, i64 0
  store %struct.Store$$Count* %30, %struct.Store$$Count** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %35 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %36 = load %struct.Ui*, %struct.Ui** %35, align 8, !tbaa !24
  %37 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %36)
  %38 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %37, i32 400)
  %39 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %38, i32 400)
  %40 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 5
  store %struct.UiNode* %39, %struct.UiNode** %40, align 8, !tbaa !29
  ret void
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @World.put(%struct.World* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name, %struct.UiNode* noundef nonnull align 8 dereferenceable(184) %n, i32 noundef %x, i32 noundef %y) #0 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 5
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !29
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 4
  %3 = load %struct.Named*, %struct.Named** %2, align 8, !tbaa !27
  %4 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %n)
  %5 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %4, i32 %x)
  %6 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %5, i32 %y)
  %7 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* %name, %struct.UiNode* %6)
  %8 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %1, %struct.UiNode* %7)
  ret %struct.UiNode* %n
}

define internal void @World.show(%struct.World* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !24
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 1
  %3 = load %struct.Dirty*, %struct.Dirty** %2, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %3)
  ret void
}

define internal void @World.click(%struct.World* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, double noundef %x, double noundef %y) #0 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !26
  call void @nish.Input.press(%struct.Input* %1, double %x, double %y)
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %3 = load %struct.Input*, %struct.Input** %2, align 8, !tbaa !26
  call void @nish.Input.release(%struct.Input* %3, double %x, double %y)
  ret void
}

define internal void @World.key(%struct.World* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %key) #0 {
entry:
  %0 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !26
  call void @nish.Input.key(%struct.Input* %1, i32 %key, i32 0, i32 0, i32 1)
  %2 = getelementptr inbounds %struct.World, %struct.World* %this, i32 0, i32 3
  %3 = load %struct.Input*, %struct.Input** %2, align 8, !tbaa !26
  call void @nish.Input.key(%struct.Input* %3, i32 %key, i32 0, i32 0, i32 3)
  ret void
}

define internal void @faces() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %c.addr = alloca %struct.Count*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %words.addr = alloca %struct.UiNode*, align 8
  %x.addr = alloca double, align 8
  %y.addr = alloca double, align 8
  %face.addr = alloca i32, align 4
  %hovered.addr = alloca i32, align 4
  %red.addr = alloca %struct.Signal$i32*, align 8
  %bare.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Count*
  %2 = getelementptr inbounds %struct.Count, %struct.Count* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !21
  store %struct.Count* %1, %struct.Count** %c.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = load %struct.World*, %struct.World** %w.addr, align 8
  %5 = getelementptr inbounds %struct.World, %struct.World* %4, i32 0, i32 2
  %6 = load %struct.Controls*, %struct.Controls** %5, align 8, !tbaa !25
  %7 = call %struct.UiNode* @nish.Controls.button(%struct.Controls* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %8 = load %struct.World*, %struct.World** %w.addr, align 8
  %9 = getelementptr inbounds %struct.World, %struct.World* %8, i32 0, i32 6
  %10 = load %struct.Store$$Count*, %struct.Store$$Count** %9, align 8, !tbaa !28
  %11 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %12 = call %struct.Handler* @nish.Store$$Count.handler(%struct.Store$$Count* %10, %struct.Count* %11, i32 1)
  %13 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %7, %struct.Handler* %12)
  %14 = call %struct.UiNode* @World.put(%struct.World* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), %struct.UiNode* %13, i32 10, i32 10)
  store %struct.UiNode* %14, %struct.UiNode** %b.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = load %struct.World*, %struct.World** %w.addr, align 8
  %17 = getelementptr inbounds %struct.World, %struct.World* %16, i32 0, i32 2
  %18 = load %struct.Controls*, %struct.Controls** %17, align 8, !tbaa !25
  %19 = call %struct.UiNode* @nish.Controls.text(%struct.Controls* %18, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %20 = call %struct.UiNode* @World.put(%struct.World* %15, i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %struct.UiNode* %19, i32 10, i32 50)
  store %struct.UiNode* %20, %struct.UiNode** %words.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %21)
  %22 = load %struct.UiNode*, %struct.UiNode** %words.addr, align 8
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @nish.UiNode.shown(%struct.UiNode* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.7 to i8*), i8* %25, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %26 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %27 = call double @nish.UiNode.x(%struct.UiNode* %26)
  %28 = fadd double %27, 0x3FF0000000000000
  store double %28, double* %x.addr, align 8
  %29 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %30 = call double @nish.UiNode.y(%struct.UiNode* %29)
  %31 = fadd double %30, 0x3FF0000000000000
  store double %31, double* %y.addr, align 8
  %32 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 21
  %34 = load i32, i32* %33, align 4, !tbaa !32
  store i32 %34, i32* %face.addr, align 4
  %35 = load %struct.World*, %struct.World** %w.addr, align 8
  %36 = getelementptr inbounds %struct.World, %struct.World* %35, i32 0, i32 3
  %37 = load %struct.Input*, %struct.Input** %36, align 8, !tbaa !26
  %38 = load double, double* %x.addr, align 8
  %39 = load double, double* %y.addr, align 8
  call void @nish.Input.move(%struct.Input* %37, double %38, double %39)
  %40 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %41 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %40, i32 0, i32 21
  %42 = load i32, i32* %41, align 4, !tbaa !32
  store i32 %42, i32* %hovered.addr, align 4
  %43 = load i32, i32* %hovered.addr, align 4
  %44 = load i32, i32* %face.addr, align 4
  %45 = icmp ne i32 %43, %44
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.8 to i8*), i1 %45)
  %46 = load %struct.World*, %struct.World** %w.addr, align 8
  %47 = getelementptr inbounds %struct.World, %struct.World* %46, i32 0, i32 4
  %48 = load %struct.Named*, %struct.Named** %47, align 8, !tbaa !27
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @Named.marked(%struct.Named* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.9 to i8*), i8* %51, i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*))
  %52 = load %struct.World*, %struct.World** %w.addr, align 8
  %53 = getelementptr inbounds %struct.World, %struct.World* %52, i32 0, i32 4
  %54 = load %struct.Named*, %struct.Named** %53, align 8, !tbaa !27
  %55 = call i8* @Named.frame(%struct.Named* %54)
  call void @same(i8* bitcast ({ i64, [20 x i8] }* @.str.11 to i8*), i8* %55, i8* bitcast ({ i64, [21 x i8] }* @.str.12 to i8*))
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  %57 = getelementptr inbounds %struct.World, %struct.World* %56, i32 0, i32 3
  %58 = load %struct.Input*, %struct.Input** %57, align 8, !tbaa !26
  %59 = load double, double* %x.addr, align 8
  %60 = load double, double* %y.addr, align 8
  call void @nish.Input.press(%struct.Input* %58, double %59, double %60)
  %61 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %62 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %61, i32 0, i32 21
  %63 = load i32, i32* %62, align 4, !tbaa !32
  %64 = load i32, i32* %hovered.addr, align 4
  %65 = icmp ne i32 %63, %64
  br i1 %65, label %land.rhs, label %land.end

land.rhs:
  %66 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %67 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %66, i32 0, i32 21
  %68 = load i32, i32* %67, align 4, !tbaa !32
  %69 = load i32, i32* %face.addr, align 4
  %70 = icmp ne i32 %68, %69
  br label %land.end

land.end:
  %71 = phi i1 [ false, %entry ], [ %70, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.13 to i8*), i1 %71)
  %72 = load %struct.World*, %struct.World** %w.addr, align 8
  %73 = getelementptr inbounds %struct.World, %struct.World* %72, i32 0, i32 3
  %74 = load %struct.Input*, %struct.Input** %73, align 8, !tbaa !26
  %75 = load double, double* %x.addr, align 8
  %76 = load double, double* %y.addr, align 8
  call void @nish.Input.release(%struct.Input* %74, double %75, double %76)
  %77 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %78 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %77, i32 0, i32 21
  %79 = load i32, i32* %78, align 4, !tbaa !32
  %80 = load i32, i32* %hovered.addr, align 4
  %81 = icmp eq i32 %79, %80
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.14 to i8*), i1 %81)
  %82 = load %struct.World*, %struct.World** %w.addr, align 8
  %83 = getelementptr inbounds %struct.World, %struct.World* %82, i32 0, i32 3
  %84 = load %struct.Input*, %struct.Input** %83, align 8, !tbaa !26
  call void @nish.Input.leave(%struct.Input* %84)
  %85 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %86 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %85, i32 0, i32 21
  %87 = load i32, i32* %86, align 4, !tbaa !32
  %88 = load i32, i32* %face.addr, align 4
  %89 = icmp eq i32 %87, %88
  call void @expect(i8* bitcast ({ i64, [15 x i8] }* @.str.15 to i8*), i1 %89)
  %90 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %91 = getelementptr inbounds %struct.Count, %struct.Count* %90, i32 0, i32 0
  %92 = load double, double* %91, align 8, !tbaa !21
  %93 = call i8* @nish_str_from_f64(double %92)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.16 to i8*), i8* %93, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  %94 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %94, i32 6)
  %95 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %95, i32 7)
  %96 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %97 = getelementptr inbounds %struct.Count, %struct.Count* %96, i32 0, i32 0
  %98 = load double, double* %97, align 8, !tbaa !21
  %99 = call i8* @nish_str_from_f64(double %98)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.18 to i8*), i8* %99, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %100 = load %struct.World*, %struct.World** %w.addr, align 8
  %101 = getelementptr inbounds %struct.World, %struct.World* %100, i32 0, i32 0
  %102 = load %struct.Rt*, %struct.Rt** %101, align 8, !tbaa !23
  %103 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %102, i32 16711680)
  store %struct.Signal$i32* %103, %struct.Signal$i32** %red.addr, align 8
  %104 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %105 = load %struct.Signal$i32*, %struct.Signal$i32** %red.addr, align 8
  %106 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %105, i32 0, i32 0
  %107 = load %struct.Ref$i32*, %struct.Ref$i32** %106, align 8, !tbaa !34
  %108 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %104, %struct.Ref$i32* %107)
  %109 = load %struct.World*, %struct.World** %w.addr, align 8
  %110 = getelementptr inbounds %struct.World, %struct.World* %109, i32 0, i32 3
  %111 = load %struct.Input*, %struct.Input** %110, align 8, !tbaa !26
  %112 = load double, double* %x.addr, align 8
  %113 = load double, double* %y.addr, align 8
  call void @nish.Input.move(%struct.Input* %111, double %112, double %113)
  %114 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %115 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %114, i32 0, i32 21
  %116 = load i32, i32* %115, align 4, !tbaa !32
  %117 = call i8* @nish_str_from_i32(i32 %116)
  %118 = call i8* @nish_str_from_i32(i32 16711680)
  call void @same(i8* bitcast ({ i64, [52 x i8] }* @.str.20 to i8*), i8* %117, i8* %118)
  %119 = load %struct.World*, %struct.World** %w.addr, align 8
  %120 = load %struct.World*, %struct.World** %w.addr, align 8
  %121 = getelementptr inbounds %struct.World, %struct.World* %120, i32 0, i32 2
  %122 = load %struct.Controls*, %struct.Controls** %121, align 8, !tbaa !25
  %123 = call %struct.UiNode* @nish.Controls.button(%struct.Controls* %122, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %124 = call %struct.UiNode* @World.put(%struct.World* %119, i8* bitcast ({ i64, [5 x i8] }* @.str.21 to i8*), %struct.UiNode* %123, i32 10, i32 90)
  store %struct.UiNode* %124, %struct.UiNode** %bare.addr, align 8
  %125 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %125)
  %126 = load %struct.World*, %struct.World** %w.addr, align 8
  %127 = getelementptr inbounds %struct.World, %struct.World* %126, i32 0, i32 3
  %128 = load %struct.Input*, %struct.Input** %127, align 8, !tbaa !26
  %129 = getelementptr inbounds %struct.Input, %struct.Input* %128, i32 0, i32 2
  %130 = load %struct.Focus*, %struct.Focus** %129, align 8, !tbaa !36
  %131 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %132 = call i1 @nish.Focus.focus(%struct.Focus* %130, %struct.UiNode* %131)
  %133 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %133, i32 10)
  %134 = load %struct.World*, %struct.World** %w.addr, align 8
  %135 = getelementptr inbounds %struct.World, %struct.World* %134, i32 0, i32 3
  %136 = load %struct.Input*, %struct.Input** %135, align 8, !tbaa !26
  %137 = getelementptr inbounds %struct.Input, %struct.Input* %136, i32 0, i32 2
  %138 = load %struct.Focus*, %struct.Focus** %137, align 8, !tbaa !36
  %139 = getelementptr inbounds %struct.Focus, %struct.Focus* %138, i32 0, i32 1
  %140 = load %struct.Signal$i32*, %struct.Signal$i32** %139, align 8, !tbaa !38
  %141 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %140)
  %142 = call i8* @nish_str_from_i32(i32 %141)
  %143 = load %struct.UiNode*, %struct.UiNode** %bare.addr, align 8
  %144 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %143, i32 0, i32 25
  %145 = load i32, i32* %144, align 4, !tbaa !39
  %146 = call i8* @nish_str_from_i32(i32 %145)
  call void @same(i8* bitcast ({ i64, [45 x i8] }* @.str.23 to i8*), i8* %142, i8* %146)
  ret void
}

define internal void @ends() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %c.addr = alloca %struct.Count*, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %handler.addr = alloca %struct.Handler*, align 8
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %face.addr = alloca i32, align 4
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Count*
  %2 = getelementptr inbounds %struct.Count, %struct.Count* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !21
  store %struct.Count* %1, %struct.Count** %c.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !23
  %6 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %5, i1 false)
  store %struct.Signal$bool* %6, %struct.Signal$bool** %on.addr, align 8
  %7 = load %struct.World*, %struct.World** %w.addr, align 8
  %8 = getelementptr inbounds %struct.World, %struct.World* %7, i32 0, i32 6
  %9 = load %struct.Store$$Count*, %struct.Store$$Count** %8, align 8, !tbaa !28
  %10 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %11 = call %struct.Handler* @nish.Store$$Count.handler(%struct.Store$$Count* %9, %struct.Count* %10, i32 1)
  store %struct.Handler* %11, %struct.Handler** %handler.addr, align 8
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = getelementptr inbounds %struct.World, %struct.World* %12, i32 0, i32 0
  %14 = load %struct.Rt*, %struct.Rt** %13, align 8, !tbaa !23
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %14)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %15 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %16 = call i1 @nish.Scope.enter(%struct.Scope* %15)
  %17 = load %struct.World*, %struct.World** %w.addr, align 8
  %18 = load %struct.World*, %struct.World** %w.addr, align 8
  %19 = getelementptr inbounds %struct.World, %struct.World* %18, i32 0, i32 2
  %20 = load %struct.Controls*, %struct.Controls** %19, align 8, !tbaa !25
  %21 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %22 = call %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* %20, %struct.Signal$bool* %21)
  %23 = call %struct.UiNode* @World.put(%struct.World* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*), %struct.UiNode* %22, i32 10, i32 10)
  store %struct.UiNode* %23, %struct.UiNode** %box.addr, align 8
  %24 = load %struct.World*, %struct.World** %w.addr, align 8
  %25 = load %struct.World*, %struct.World** %w.addr, align 8
  %26 = getelementptr inbounds %struct.World, %struct.World* %25, i32 0, i32 2
  %27 = load %struct.Controls*, %struct.Controls** %26, align 8, !tbaa !25
  %28 = call %struct.UiNode* @nish.Controls.button(%struct.Controls* %27, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %29 = load %struct.Handler*, %struct.Handler** %handler.addr, align 8
  %30 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %28, %struct.Handler* %29)
  %31 = call %struct.UiNode* @World.put(%struct.World* %24, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), %struct.UiNode* %30, i32 10, i32 50)
  store %struct.UiNode* %31, %struct.UiNode** %b.addr, align 8
  %32 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %33 = call i1 @nish.Scope.leave(%struct.Scope* %32)
  %34 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %34)
  %35 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %36 = call i1 @nish.Scope.dispose(%struct.Scope* %35)
  %37 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %38 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %37, i32 0, i32 21
  %39 = load i32, i32* %38, align 4, !tbaa !32
  store i32 %39, i32* %face.addr, align 4
  %40 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %40, double 0x402E000000000000, double 0x402E000000000000)
  %41 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %42 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %41)
  %43 = select i1 %42, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %45 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %46 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %45, i32 0, i32 31
  %47 = load i1, i1* %46, align 1, !tbaa !40
  %48 = select i1 %47, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %49 = call i8* @nish_str_concat(i8* %44, i8* %48)
  call void @same(i8* bitcast ({ i64, [48 x i8] }* @.str.25 to i8*), i8* %49, i8* bitcast ({ i64, [12 x i8] }* @.str.29 to i8*))
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = getelementptr inbounds %struct.World, %struct.World* %50, i32 0, i32 3
  %52 = load %struct.Input*, %struct.Input** %51, align 8, !tbaa !26
  %53 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %54 = call double @nish.UiNode.x(%struct.UiNode* %53)
  %55 = fadd double %54, 0x3FF0000000000000
  %56 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %57 = call double @nish.UiNode.y(%struct.UiNode* %56)
  %58 = fadd double %57, 0x3FF0000000000000
  call void @nish.Input.move(%struct.Input* %52, double %55, double %58)
  %59 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %60 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %59, i32 0, i32 21
  %61 = load i32, i32* %60, align 4, !tbaa !32
  %62 = load i32, i32* %face.addr, align 4
  %63 = icmp eq i32 %61, %62
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.30 to i8*), i1 %63)
  %64 = load %struct.World*, %struct.World** %w.addr, align 8
  %65 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %66 = call double @nish.UiNode.x(%struct.UiNode* %65)
  %67 = fadd double %66, 0x3FF0000000000000
  %68 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %69 = call double @nish.UiNode.y(%struct.UiNode* %68)
  %70 = fadd double %69, 0x3FF0000000000000
  call void @World.click(%struct.World* %64, double %67, double %70)
  %71 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %72 = getelementptr inbounds %struct.Count, %struct.Count* %71, i32 0, i32 0
  %73 = load double, double* %72, align 8, !tbaa !21
  %74 = call i8* @nish_str_from_f64(double %73)
  call void @same(i8* bitcast ({ i64, [43 x i8] }* @.str.31 to i8*), i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  ret void
}

define internal void @flips() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %loud.addr = alloca %struct.Signal$bool*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %knob.addr = alloca %struct.UiNode*, align 8
  %face.addr = alloca i32, align 4
  %track.addr = alloca i32, align 4
  %c.addr = alloca %struct.Count*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  %3 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %2, i1 false)
  store %struct.Signal$bool* %3, %struct.Signal$bool** %on.addr, align 8
  %4 = load %struct.World*, %struct.World** %w.addr, align 8
  %5 = getelementptr inbounds %struct.World, %struct.World* %4, i32 0, i32 0
  %6 = load %struct.Rt*, %struct.Rt** %5, align 8, !tbaa !23
  %7 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %6, i1 false)
  store %struct.Signal$bool* %7, %struct.Signal$bool** %loud.addr, align 8
  %8 = load %struct.World*, %struct.World** %w.addr, align 8
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 2
  %11 = load %struct.Controls*, %struct.Controls** %10, align 8, !tbaa !25
  %12 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %13 = call %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* %11, %struct.Signal$bool* %12)
  %14 = call %struct.UiNode* @World.put(%struct.World* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*), %struct.UiNode* %13, i32 10, i32 10)
  store %struct.UiNode* %14, %struct.UiNode** %box.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = load %struct.World*, %struct.World** %w.addr, align 8
  %17 = getelementptr inbounds %struct.World, %struct.World* %16, i32 0, i32 2
  %18 = load %struct.Controls*, %struct.Controls** %17, align 8, !tbaa !25
  %19 = load %struct.Signal$bool*, %struct.Signal$bool** %loud.addr, align 8
  %20 = call %struct.UiNode* @nish.Controls.toggle(%struct.Controls* %18, %struct.Signal$bool* %19)
  %21 = call %struct.UiNode* @World.put(%struct.World* %15, i8* bitcast ({ i64, [7 x i8] }* @.str.32 to i8*), %struct.UiNode* %20, i32 10, i32 50)
  store %struct.UiNode* %21, %struct.UiNode** %knob.addr, align 8
  %22 = load %struct.World*, %struct.World** %w.addr, align 8
  %23 = getelementptr inbounds %struct.World, %struct.World* %22, i32 0, i32 4
  %24 = load %struct.Named*, %struct.Named** %23, align 8, !tbaa !27
  %25 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %26 = call %struct.UiNode* @part(%struct.UiNode* %25, i32 0)
  %27 = call %struct.UiNode* @Named.as(%struct.Named* %24, i8* bitcast ({ i64, [5 x i8] }* @.str.33 to i8*), %struct.UiNode* %26)
  %28 = load %struct.World*, %struct.World** %w.addr, align 8
  %29 = getelementptr inbounds %struct.World, %struct.World* %28, i32 0, i32 4
  %30 = load %struct.Named*, %struct.Named** %29, align 8, !tbaa !27
  %31 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %32 = call %struct.UiNode* @part(%struct.UiNode* %31, i32 0)
  %33 = call %struct.UiNode* @Named.as(%struct.Named* %30, i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*), %struct.UiNode* %32)
  %34 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %34)
  %35 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %36 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %35, i32 0, i32 21
  %37 = load i32, i32* %36, align 4, !tbaa !32
  store i32 %37, i32* %face.addr, align 4
  %38 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %39 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %38, i32 0, i32 21
  %40 = load i32, i32* %39, align 4, !tbaa !32
  store i32 %40, i32* %track.addr, align 4
  %41 = load i32, i32* %track.addr, align 4
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %44 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %43, i32 0, i32 20
  %45 = load i32, i32* %44, align 4, !tbaa !41
  %46 = call i8* @nish_str_from_i32(i32 %45)
  call void @same(i8* bitcast ({ i64, [46 x i8] }* @.str.35 to i8*), i8* %42, i8* %46)
  %47 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %48 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %47)
  %49 = select i1 %48, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %51 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %52 = call %struct.UiNode* @part(%struct.UiNode* %51, i32 0)
  %53 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %52, i32 0, i32 9
  %54 = load double, double* %53, align 8, !tbaa !42
  %55 = call i8* @nish_str_from_f64(double %54)
  %56 = call i8* @nish_str_concat(i8* %50, i8* %55)
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %58 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %59 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %58, i32 0, i32 31
  %60 = load i1, i1* %59, align 1, !tbaa !40
  %61 = select i1 %60, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %62 = call i8* @nish_str_concat(i8* %57, i8* %61)
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.36 to i8*), i8* %62, i8* bitcast ({ i64, [14 x i8] }* @.str.37 to i8*))
  %63 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %64 = call %struct.UiNode* @part(%struct.UiNode* %63, i32 0)
  %65 = call double @nish.UiNode.x(%struct.UiNode* %64)
  %66 = call i8* @nish_str_from_f64(double %65)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.38 to i8*), i8* %66, i8* bitcast ({ i64, [3 x i8] }* @.str.39 to i8*))
  %67 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %67, double 0x402E000000000000, double 0x402E000000000000)
  %68 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %69 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %68)
  %70 = select i1 %69, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %72 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %73 = call %struct.UiNode* @part(%struct.UiNode* %72, i32 0)
  %74 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %73, i32 0, i32 9
  %75 = load double, double* %74, align 8, !tbaa !42
  %76 = call i8* @nish_str_from_f64(double %75)
  %77 = call i8* @nish_str_concat(i8* %71, i8* %76)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %79 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %80 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %79, i32 0, i32 31
  %81 = load i1, i1* %80, align 1, !tbaa !40
  %82 = select i1 %81, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %83 = call i8* @nish_str_concat(i8* %78, i8* %82)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.40 to i8*), i8* %83, i8* bitcast ({ i64, [12 x i8] }* @.str.41 to i8*))
  %84 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %85 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %84, i32 0, i32 21
  %86 = load i32, i32* %85, align 4, !tbaa !32
  %87 = load i32, i32* %face.addr, align 4
  %88 = icmp ne i32 %86, %87
  call void @expect(i8* bitcast ({ i64, [15 x i8] }* @.str.42 to i8*), i1 %88)
  %89 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %90 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %89, i32 0, i32 20
  %91 = load i32, i32* %90, align 4, !tbaa !41
  %92 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %93 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %92, i32 0, i32 21
  %94 = load i32, i32* %93, align 4, !tbaa !32
  %95 = icmp eq i32 %91, %94
  %96 = select i1 %95, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.43 to i8*), i8* %96, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*))
  %97 = load %struct.World*, %struct.World** %w.addr, align 8
  %98 = getelementptr inbounds %struct.World, %struct.World* %97, i32 0, i32 4
  %99 = load %struct.Named*, %struct.Named** %98, align 8, !tbaa !27
  %100 = call i64 @nish_arena_mark()
  %101 = call i8* @Named.marked(%struct.Named* %99)
  %102 = call i8* @nish_arena_keep(i64 %100, i8* %101)
  call void @same(i8* bitcast ({ i64, [33 x i8] }* @.str.44 to i8*), i8* %102, i8* bitcast ({ i64, [21 x i8] }* @.str.45 to i8*))
  %103 = load %struct.World*, %struct.World** %w.addr, align 8
  %104 = getelementptr inbounds %struct.World, %struct.World* %103, i32 0, i32 1
  %105 = load %struct.Ui*, %struct.Ui** %104, align 8, !tbaa !24
  %106 = getelementptr inbounds %struct.Ui, %struct.Ui* %105, i32 0, i32 1
  %107 = load %struct.Dirty*, %struct.Dirty** %106, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %107)
  %108 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %108, i32 7)
  %109 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %110 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %109)
  %111 = select i1 %110, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  call void @same(i8* bitcast ({ i64, [16 x i8] }* @.str.46 to i8*), i8* %111, i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*))
  %112 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %112, i32 6)
  %113 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %114 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %113)
  %115 = select i1 %114, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  call void @same(i8* bitcast ({ i64, [16 x i8] }* @.str.47 to i8*), i8* %115, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*))
  %116 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %116, double 0x4028000000000000, double 0x404A000000000000)
  %117 = load %struct.World*, %struct.World** %w.addr, align 8
  %118 = getelementptr inbounds %struct.World, %struct.World* %117, i32 0, i32 1
  %119 = load %struct.Ui*, %struct.Ui** %118, align 8, !tbaa !24
  %120 = getelementptr inbounds %struct.Ui, %struct.Ui* %119, i32 0, i32 1
  %121 = load %struct.Dirty*, %struct.Dirty** %120, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %121)
  %122 = load %struct.Signal$bool*, %struct.Signal$bool** %loud.addr, align 8
  %123 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %122)
  %124 = select i1 %123, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %126 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %127 = call %struct.UiNode* @part(%struct.UiNode* %126, i32 0)
  %128 = call double @nish.UiNode.x(%struct.UiNode* %127)
  %129 = call i8* @nish_str_from_f64(double %128)
  %130 = call i8* @nish_str_concat(i8* %125, i8* %129)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.48 to i8*), i8* %130, i8* bitcast ({ i64, [8 x i8] }* @.str.49 to i8*))
  %131 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %132 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %131, i32 0, i32 21
  %133 = load i32, i32* %132, align 4, !tbaa !32
  %134 = load i32, i32* %track.addr, align 4
  %135 = icmp ne i32 %133, %134
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.50 to i8*), i1 %135)
  %136 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %136, i32 6)
  %137 = load %struct.Signal$bool*, %struct.Signal$bool** %loud.addr, align 8
  %138 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %137)
  %139 = select i1 %138, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  call void @same(i8* bitcast ({ i64, [20 x i8] }* @.str.51 to i8*), i8* %139, i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*))
  %140 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %141 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %140, i1 false)
  %142 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %143 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %142, i32 0, i32 21
  %144 = load i32, i32* %143, align 4, !tbaa !32
  %145 = load i32, i32* %face.addr, align 4
  %146 = icmp eq i32 %144, %145
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.52 to i8*), i1 %146)
  %147 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %148 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %147, i32 0, i32 20
  %149 = load i32, i32* %148, align 4, !tbaa !41
  %150 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %151 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %150, i32 0, i32 21
  %152 = load i32, i32* %151, align 4, !tbaa !32
  %153 = icmp ne i32 %149, %152
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.53 to i8*), i1 %153)
  %154 = call i8* @nish_alloc_struct(i64 8)
  %155 = bitcast i8* %154 to %struct.Count*
  %156 = getelementptr inbounds %struct.Count, %struct.Count* %155, i32 0, i32 0
  store double 0x0000000000000000, double* %156, align 8, !tbaa !21
  store %struct.Count* %155, %struct.Count** %c.addr, align 8
  %157 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %158 = load %struct.World*, %struct.World** %w.addr, align 8
  %159 = getelementptr inbounds %struct.World, %struct.World* %158, i32 0, i32 6
  %160 = load %struct.Store$$Count*, %struct.Store$$Count** %159, align 8, !tbaa !28
  %161 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %162 = call %struct.Handler* @nish.Store$$Count.handler(%struct.Store$$Count* %160, %struct.Count* %161, i32 1)
  %163 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %157, %struct.Handler* %162)
  %164 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %164, double 0x402E000000000000, double 0x402E000000000000)
  %165 = load %struct.Count*, %struct.Count** %c.addr, align 8
  %166 = getelementptr inbounds %struct.Count, %struct.Count* %165, i32 0, i32 0
  %167 = load double, double* %166, align 8, !tbaa !21
  %168 = call i8* @nish_str_from_f64(double %167)
  %169 = call i8* @nish_str_concat(i8* %168, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %170 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %171 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %170)
  %172 = select i1 %171, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %173 = call i8* @nish_str_concat(i8* %169, i8* %172)
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.54 to i8*), i8* %173, i8* bitcast ({ i64, [8 x i8] }* @.str.55 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @near(double noundef %v) #2 {
entry:
  %0 = fmul double %v, 0x408F400000000000
  %1 = call double @nish_floor(double %0)
  %2 = fsub double %0, %1
  %3 = fcmp oge double %2, 0x3FE0000000000000
  %4 = fadd double %1, 0x3FF0000000000000
  %5 = select i1 %3, double %4, double %1
  %6 = call double @llvm.copysign.f64(double %5, double %0)
  %7 = fdiv double %6, 0x408F400000000000
  %8 = call i8* @nish_str_from_f64(double %7)
  ret i8* %8
}

define internal void @slides() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %s.addr = alloca %struct.UiNode*, align 8
  %around.addr = alloca %struct.Count*, align 8
  %none.addr = alloca double, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %key.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i32], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  %3 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %2, double 0x3FE0000000000000)
  store %struct.Signal$f64* %3, %struct.Signal$f64** %v.addr, align 8
  %4 = load %struct.World*, %struct.World** %w.addr, align 8
  %5 = load %struct.World*, %struct.World** %w.addr, align 8
  %6 = getelementptr inbounds %struct.World, %struct.World* %5, i32 0, i32 2
  %7 = load %struct.Controls*, %struct.Controls** %6, align 8, !tbaa !25
  %8 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %9 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %7, %struct.Signal$f64* %8, double 0x0000000000000000, double 0x3FF0000000000000, double 0x3FB999999999999A)
  %10 = call %struct.UiNode* @World.put(%struct.World* %4, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*), %struct.UiNode* %9, i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %s.addr, align 8
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = getelementptr inbounds %struct.World, %struct.World* %11, i32 0, i32 4
  %13 = load %struct.Named*, %struct.Named** %12, align 8, !tbaa !27
  %14 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %15 = call %struct.UiNode* @part(%struct.UiNode* %14, i32 0)
  %16 = call %struct.UiNode* @Named.as(%struct.Named* %13, i8* bitcast ({ i64, [5 x i8] }* @.str.57 to i8*), %struct.UiNode* %15)
  %17 = load %struct.World*, %struct.World** %w.addr, align 8
  %18 = getelementptr inbounds %struct.World, %struct.World* %17, i32 0, i32 4
  %19 = load %struct.Named*, %struct.Named** %18, align 8, !tbaa !27
  %20 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %21 = call %struct.UiNode* @part(%struct.UiNode* %20, i32 1)
  %22 = call %struct.UiNode* @Named.as(%struct.Named* %19, i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*), %struct.UiNode* %21)
  %23 = load %struct.World*, %struct.World** %w.addr, align 8
  %24 = getelementptr inbounds %struct.World, %struct.World* %23, i32 0, i32 4
  %25 = load %struct.Named*, %struct.Named** %24, align 8, !tbaa !27
  %26 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %27 = call %struct.UiNode* @part(%struct.UiNode* %26, i32 2)
  %28 = call %struct.UiNode* @Named.as(%struct.Named* %25, i8* bitcast ({ i64, [5 x i8] }* @.str.58 to i8*), %struct.UiNode* %27)
  %29 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %29)
  %30 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %31 = call %struct.UiNode* @part(%struct.UiNode* %30, i32 1)
  %32 = call double @nish.UiNode.x(%struct.UiNode* %31)
  %33 = call i8* @nish_str_from_f64(double %32)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.59 to i8*), i8* %33, i8* bitcast ({ i64, [3 x i8] }* @.str.60 to i8*))
  %34 = load %struct.World*, %struct.World** %w.addr, align 8
  %35 = getelementptr inbounds %struct.World, %struct.World* %34, i32 0, i32 3
  %36 = load %struct.Input*, %struct.Input** %35, align 8, !tbaa !26
  call void @nish.Input.move(%struct.Input* %36, double 0x4034000000000000, double 0x4034000000000000)
  %37 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %38 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %37)
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @near(double %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.61 to i8*), i8* %41, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*))
  %42 = load %struct.World*, %struct.World** %w.addr, align 8
  %43 = getelementptr inbounds %struct.World, %struct.World* %42, i32 0, i32 3
  %44 = load %struct.Input*, %struct.Input** %43, align 8, !tbaa !26
  call void @nish.Input.pointer(%struct.Input* %44, double 0x4034000000000000, double 0x4034000000000000, i32 3, i32 0, i32 1)
  %45 = load %struct.World*, %struct.World** %w.addr, align 8
  %46 = getelementptr inbounds %struct.World, %struct.World* %45, i32 0, i32 3
  %47 = load %struct.Input*, %struct.Input** %46, align 8, !tbaa !26
  call void @nish.Input.pointer(%struct.Input* %47, double 0x4034000000000000, double 0x4034000000000000, i32 3, i32 0, i32 3)
  %48 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %49 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %48)
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @near(double %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.63 to i8*), i8* %52, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*))
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  %54 = getelementptr inbounds %struct.World, %struct.World* %53, i32 0, i32 3
  %55 = load %struct.Input*, %struct.Input** %54, align 8, !tbaa !26
  call void @nish.Input.pointer(%struct.Input* %55, double 0x4060A00000000000, double 0x4034000000000000, i32 1, i32 0, i32 1)
  %56 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %57 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %56)
  %58 = call i64 @nish_arena_mark()
  %59 = call i8* @near(double %57)
  %60 = call i8* @nish_arena_keep(i64 %58, i8* %59)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.64 to i8*), i8* %60, i8* bitcast ({ i64, [4 x i8] }* @.str.65 to i8*))
  %61 = load %struct.World*, %struct.World** %w.addr, align 8
  %62 = getelementptr inbounds %struct.World, %struct.World* %61, i32 0, i32 1
  %63 = load %struct.Ui*, %struct.Ui** %62, align 8, !tbaa !24
  %64 = getelementptr inbounds %struct.Ui, %struct.Ui* %63, i32 0, i32 1
  %65 = load %struct.Dirty*, %struct.Dirty** %64, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %65)
  %66 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %67 = call %struct.UiNode* @part(%struct.UiNode* %66, i32 1)
  %68 = call double @nish.UiNode.x(%struct.UiNode* %67)
  %69 = call double @nish_floor(double %68)
  %70 = fsub double %68, %69
  %71 = fcmp oge double %70, 0x3FE0000000000000
  %72 = fadd double %69, 0x3FF0000000000000
  %73 = select i1 %71, double %72, double %69
  %74 = call double @llvm.copysign.f64(double %73, double %68)
  %75 = call i8* @nish_str_from_f64(double %74)
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.66 to i8*), i8* %75, i8* bitcast ({ i64, [4 x i8] }* @.str.67 to i8*))
  %76 = load %struct.World*, %struct.World** %w.addr, align 8
  %77 = getelementptr inbounds %struct.World, %struct.World* %76, i32 0, i32 3
  %78 = load %struct.Input*, %struct.Input** %77, align 8, !tbaa !26
  call void @nish.Input.move(%struct.Input* %78, double 0x404E800000000000, double 0x4072C00000000000)
  %79 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %80 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %79)
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @near(double %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.68 to i8*), i8* %83, i8* bitcast ({ i64, [4 x i8] }* @.str.69 to i8*))
  %84 = load %struct.World*, %struct.World** %w.addr, align 8
  %85 = getelementptr inbounds %struct.World, %struct.World* %84, i32 0, i32 3
  %86 = load %struct.Input*, %struct.Input** %85, align 8, !tbaa !26
  %87 = fneg double 0x4049000000000000
  call void @nish.Input.move(%struct.Input* %86, double %87, double 0x4034000000000000)
  %88 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %89 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %88)
  %90 = call i64 @nish_arena_mark()
  %91 = call i8* @near(double %89)
  %92 = call i8* @nish_arena_keep(i64 %90, i8* %91)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.70 to i8*), i8* %92, i8* bitcast ({ i64, [2 x i8] }* @.str.71 to i8*))
  %93 = load %struct.World*, %struct.World** %w.addr, align 8
  %94 = getelementptr inbounds %struct.World, %struct.World* %93, i32 0, i32 3
  %95 = load %struct.Input*, %struct.Input** %94, align 8, !tbaa !26
  call void @nish.Input.move(%struct.Input* %95, double 0x408C200000000000, double 0x4034000000000000)
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %97 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %96)
  %98 = call i64 @nish_arena_mark()
  %99 = call i8* @near(double %97)
  %100 = call i8* @nish_arena_keep(i64 %98, i8* %99)
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.72 to i8*), i8* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  %101 = load %struct.World*, %struct.World** %w.addr, align 8
  %102 = getelementptr inbounds %struct.World, %struct.World* %101, i32 0, i32 3
  %103 = load %struct.Input*, %struct.Input** %102, align 8, !tbaa !26
  call void @nish.Input.release(%struct.Input* %103, double 0x408C200000000000, double 0x4034000000000000)
  %104 = load %struct.World*, %struct.World** %w.addr, align 8
  %105 = getelementptr inbounds %struct.World, %struct.World* %104, i32 0, i32 3
  %106 = load %struct.Input*, %struct.Input** %105, align 8, !tbaa !26
  call void @nish.Input.move(%struct.Input* %106, double 0x4034000000000000, double 0x4034000000000000)
  %107 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %108 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %107)
  %109 = call i64 @nish_arena_mark()
  %110 = call i8* @near(double %108)
  %111 = call i8* @nish_arena_keep(i64 %109, i8* %110)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.73 to i8*), i8* %111, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  %112 = call i8* @nish_alloc_struct(i64 8)
  %113 = bitcast i8* %112 to %struct.Count*
  %114 = getelementptr inbounds %struct.Count, %struct.Count* %113, i32 0, i32 0
  store double 0x0000000000000000, double* %114, align 8, !tbaa !21
  store %struct.Count* %113, %struct.Count** %around.addr, align 8
  %115 = load %struct.World*, %struct.World** %w.addr, align 8
  %116 = getelementptr inbounds %struct.World, %struct.World* %115, i32 0, i32 5
  %117 = load %struct.UiNode*, %struct.UiNode** %116, align 8, !tbaa !29
  %118 = load %struct.World*, %struct.World** %w.addr, align 8
  %119 = getelementptr inbounds %struct.World, %struct.World* %118, i32 0, i32 6
  %120 = load %struct.Store$$Count*, %struct.Store$$Count** %119, align 8, !tbaa !28
  %121 = load %struct.Count*, %struct.Count** %around.addr, align 8
  %122 = call %struct.Handler* @nish.Store$$Count.handler(%struct.Store$$Count* %120, %struct.Count* %121, i32 1)
  %123 = call %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* %117, %struct.Handler* %122)
  %124 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %124, double 0x4034000000000000, double 0x4034000000000000)
  %125 = load %struct.World*, %struct.World** %w.addr, align 8
  %126 = getelementptr inbounds %struct.World, %struct.World* %125, i32 0, i32 3
  %127 = load %struct.Input*, %struct.Input** %126, align 8, !tbaa !26
  %128 = getelementptr inbounds %struct.Input, %struct.Input* %127, i32 0, i32 2
  %129 = load %struct.Focus*, %struct.Focus** %128, align 8, !tbaa !36
  %130 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %131 = call i1 @nish.Focus.focus(%struct.Focus* %129, %struct.UiNode* %130)
  %132 = load %struct.World*, %struct.World** %w.addr, align 8
  %133 = getelementptr inbounds %struct.World, %struct.World* %132, i32 0, i32 3
  %134 = load %struct.Input*, %struct.Input** %133, align 8, !tbaa !26
  call void @nish.Input.key(%struct.Input* %134, i32 1, i32 32, i32 0, i32 1)
  %135 = load %struct.Count*, %struct.Count** %around.addr, align 8
  %136 = getelementptr inbounds %struct.Count, %struct.Count* %135, i32 0, i32 0
  %137 = load double, double* %136, align 8, !tbaa !21
  %138 = call i8* @nish_str_from_f64(double %137)
  call void @same(i8* bitcast ({ i64, [56 x i8] }* @.str.74 to i8*), i8* %138, i8* bitcast ({ i64, [2 x i8] }* @.str.71 to i8*))
  %139 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %139, double 0x4069000000000000, double 0x4069000000000000)
  %140 = load %struct.Count*, %struct.Count** %around.addr, align 8
  %141 = getelementptr inbounds %struct.Count, %struct.Count* %140, i32 0, i32 0
  %142 = load double, double* %141, align 8, !tbaa !21
  %143 = call i8* @nish_str_from_f64(double %142)
  call void @same(i8* bitcast ({ i64, [31 x i8] }* @.str.75 to i8*), i8* %143, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  %144 = load %struct.World*, %struct.World** %w.addr, align 8
  %145 = getelementptr inbounds %struct.World, %struct.World* %144, i32 0, i32 3
  %146 = load %struct.Input*, %struct.Input** %145, align 8, !tbaa !26
  %147 = getelementptr inbounds %struct.Input, %struct.Input* %146, i32 0, i32 2
  %148 = load %struct.Focus*, %struct.Focus** %147, align 8, !tbaa !36
  %149 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %150 = call i1 @nish.Focus.focus(%struct.Focus* %148, %struct.UiNode* %149)
  store double 0x0000000000000000, double* %none.addr, align 8
  %151 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %152 = load double, double* %none.addr, align 8
  %153 = load double, double* %none.addr, align 8
  %154 = fdiv double %152, %153
  %155 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %151, double %154)
  %156 = load %struct.World*, %struct.World** %w.addr, align 8
  %157 = getelementptr inbounds %struct.World, %struct.World* %156, i32 0, i32 1
  %158 = load %struct.Ui*, %struct.Ui** %157, align 8, !tbaa !24
  %159 = getelementptr inbounds %struct.Ui, %struct.Ui* %158, i32 0, i32 1
  %160 = load %struct.Dirty*, %struct.Dirty** %159, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %160)
  %161 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %162 = call %struct.UiNode* @part(%struct.UiNode* %161, i32 1)
  %163 = call double @nish.UiNode.x(%struct.UiNode* %162)
  %164 = call i8* @nish_str_from_f64(double %163)
  call void @same(i8* bitcast ({ i64, [42 x i8] }* @.str.76 to i8*), i8* %164, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %165 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %166 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %165, double 0x3FE0000000000000)
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %167, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %169, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 9, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 9, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %172 = bitcast [9 x i32]* %arr.data to i8*
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %172, i8** %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %174 = bitcast i8* %172 to i32*
  %175 = getelementptr inbounds i32, i32* %174, i64 0
  store i32 4, i32* %175, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %176 = getelementptr inbounds i32, i32* %174, i64 1
  store i32 2, i32* %176, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %177 = getelementptr inbounds i32, i32* %174, i64 2
  store i32 2, i32* %177, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %178 = getelementptr inbounds i32, i32* %174, i64 3
  store i32 5, i32* %178, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %179 = getelementptr inbounds i32, i32* %174, i64 4
  store i32 3, i32* %179, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %180 = getelementptr inbounds i32, i32* %174, i64 5
  store i32 27, i32* %180, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %181 = getelementptr inbounds i32, i32* %174, i64 6
  store i32 4, i32* %181, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %182 = getelementptr inbounds i32, i32* %174, i64 7
  store i32 26, i32* %182, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %183 = getelementptr inbounds i32, i32* %174, i64 8
  store i32 5, i32* %183, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %184 = load i64, i64* %forof.idx, align 8
  %185 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %186 = load i64, i64* %185, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %187 = icmp ult i64 %184, %186
  br i1 %187, label %forof.body, label %forof.end

forof.body:
  %188 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %189 = load i8*, i8** %188, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %190 = bitcast i8* %189 to i32*
  %191 = getelementptr inbounds i32, i32* %190, i64 %184
  %192 = load i32, i32* %191, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i32 %192, i32* %key.addr, align 4
  %193 = load %struct.World*, %struct.World** %w.addr, align 8
  %194 = load i32, i32* %key.addr, align 4
  call void @World.key(%struct.World* %193, i32 %194)
  %195 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %196 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %197 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %196)
  %198 = call i64 @nish_arena_mark()
  %199 = call i8* @near(double %197)
  %200 = call i8* @nish_arena_keep(i64 %198, i8* %199)
  %201 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %195, i64 0, i32 0
  %202 = load i64, i64* %201, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %195, i64 0, i32 1
  %204 = load i64, i64* %203, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %205 = icmp eq i64 %202, %204
  br i1 %205, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %195, i64 8)
  br label %push.store

push.store:
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %195, i64 0, i32 2
  %207 = load i8*, i8** %206, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %208 = bitcast i8* %207 to i8**
  %209 = getelementptr inbounds i8*, i8** %208, i64 %202
  store i8* %200, i8** %209, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %210 = add i64 %202, 1
  store i64 %210, i64* %201, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %211 = trunc i64 %210 to i32
  br label %forof.inc

forof.inc:
  %212 = load i64, i64* %forof.idx, align 8
  %213 = add i64 %212, 1
  store i64 %213, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %214 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %214, i64 0, i32 0
  %216 = load i64, i64* %215, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %217 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*) to i64*
  %218 = load i64, i64* %217, align 8
  %219 = sub i64 %216, 1
  %220 = mul i64 %218, %219
  %221 = icmp eq i64 %216, 0
  %222 = select i1 %221, i64 0, i64 %220
  store i64 %222, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %223 = load i64, i64* %join.at, align 8
  %224 = icmp ult i64 %223, %216
  br i1 %224, label %join.sum.body, label %join.copy

join.sum.body:
  %225 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %214, i64 0, i32 2
  %226 = load i8*, i8** %225, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %227 = bitcast i8* %226 to i8**
  %228 = getelementptr inbounds i8*, i8** %227, i64 %223
  %229 = load i8*, i8** %228, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %230 = load i64, i64* %join.total, align 8
  %231 = bitcast i8* %229 to i64*
  %232 = load i64, i64* %231, align 8
  %233 = add i64 %230, %232
  store i64 %233, i64* %join.total, align 8
  %234 = add i64 %223, 1
  store i64 %234, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %235 = load i64, i64* %join.total, align 8
  %236 = icmp ugt i64 %235, 2147483647
  %237 = add i64 %235, 9
  %238 = select i1 %236, i64 4611686018427387904, i64 %237
  %239 = call i8* @nish_alloc_struct(i64 %238)
  %240 = bitcast i8* %239 to i64*
  store i64 %235, i64* %240, align 8
  %241 = getelementptr inbounds i8, i8* %239, i64 8
  store i8* %241, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %242 = load i64, i64* %join.at, align 8
  %243 = icmp ult i64 %242, %216
  br i1 %243, label %join.part, label %join.end

join.part:
  %244 = load i8*, i8** %join.p, align 8
  %245 = icmp eq i64 %242, 0
  %246 = select i1 %245, i64 0, i64 %218
  %247 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %244, i8* %247, i64 %246, i1 false)
  %248 = getelementptr inbounds i8, i8* %244, i64 %246
  %249 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %214, i64 0, i32 2
  %250 = load i8*, i8** %249, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %251 = bitcast i8* %250 to i8**
  %252 = getelementptr inbounds i8*, i8** %251, i64 %242
  %253 = load i8*, i8** %252, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %254 = bitcast i8* %253 to i64*
  %255 = load i64, i64* %254, align 8
  %256 = getelementptr inbounds i8, i8* %253, i64 8
  %257 = icmp eq i64 %255, 1
  br i1 %257, label %join.byte, label %join.bulk

join.byte:
  %258 = load i8, i8* %256, align 1
  store i8 %258, i8* %248, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %248, i8* %256, i64 %255, i1 false)
  br label %join.next

join.next:
  %259 = getelementptr inbounds i8, i8* %248, i64 %255
  store i8* %259, i8** %join.p, align 8
  %260 = add i64 %242, 1
  store i64 %260, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %261 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %261, align 1
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.78 to i8*), i8* %239, i8* bitcast ({ i64, [28 x i8] }* @.str.79 to i8*))
  %262 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %262, i32 1)
  %263 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %264 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %263)
  %265 = call i64 @nish_arena_mark()
  %266 = call i8* @near(double %264)
  %267 = call i8* @nish_arena_keep(i64 %265, i8* %266)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.80 to i8*), i8* %267, i8* bitcast ({ i64, [2 x i8] }* @.str.71 to i8*))
  %268 = load %struct.World*, %struct.World** %w.addr, align 8
  %269 = getelementptr inbounds %struct.World, %struct.World* %268, i32 0, i32 1
  %270 = load %struct.Ui*, %struct.Ui** %269, align 8, !tbaa !24
  %271 = getelementptr inbounds %struct.Ui, %struct.Ui* %270, i32 0, i32 1
  %272 = load %struct.Dirty*, %struct.Dirty** %271, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %272)
  %273 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %273, i32 4)
  %274 = load %struct.World*, %struct.World** %w.addr, align 8
  %275 = getelementptr inbounds %struct.World, %struct.World* %274, i32 0, i32 4
  %276 = load %struct.Named*, %struct.Named** %275, align 8, !tbaa !27
  %277 = call i64 @nish_arena_mark()
  %278 = call i8* @Named.marked(%struct.Named* %276)
  %279 = call i8* @nish_arena_keep(i64 %277, i8* %278)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.81 to i8*), i8* %279, i8* bitcast ({ i64, [38 x i8] }* @.str.82 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @steps(double noundef %from, double noundef %min, double noundef %max, double noundef %step, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %keys) #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %s.addr = alloca %struct.UiNode*, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %key.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  %3 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %2, double %from)
  store %struct.Signal$f64* %3, %struct.Signal$f64** %v.addr, align 8
  %4 = load %struct.World*, %struct.World** %w.addr, align 8
  %5 = load %struct.World*, %struct.World** %w.addr, align 8
  %6 = getelementptr inbounds %struct.World, %struct.World* %5, i32 0, i32 2
  %7 = load %struct.Controls*, %struct.Controls** %6, align 8, !tbaa !25
  %8 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %9 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %7, %struct.Signal$f64* %8, double %min, double %max, double %step)
  %10 = call %struct.UiNode* @World.put(%struct.World* %4, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*), %struct.UiNode* %9, i32 10, i32 10)
  store %struct.UiNode* %10, %struct.UiNode** %s.addr, align 8
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %11)
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = getelementptr inbounds %struct.World, %struct.World* %12, i32 0, i32 3
  %14 = load %struct.Input*, %struct.Input** %13, align 8, !tbaa !26
  %15 = getelementptr inbounds %struct.Input, %struct.Input* %14, i32 0, i32 2
  %16 = load %struct.Focus*, %struct.Focus** %15, align 8, !tbaa !36
  %17 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %18 = call i1 @nish.Focus.focus(%struct.Focus* %16, %struct.UiNode* %17)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %22 = load i64, i64* %forof.idx, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %25 = icmp ult i64 %22, %24
  br i1 %25, label %forof.body, label %forof.end

forof.body:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = bitcast i8* %27 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %22
  %30 = load i32, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i32 %30, i32* %key.addr, align 4
  %31 = load %struct.World*, %struct.World** %w.addr, align 8
  %32 = load i32, i32* %key.addr, align 4
  call void @World.key(%struct.World* %31, i32 %32)
  %33 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %34 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %35 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %34)
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @near(double %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %43 = icmp eq i64 %40, %42
  br i1 %43, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %33, i64 8)
  br label %push.store

push.store:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  store i8* %38, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %48 = add i64 %40, 1
  store i64 %48, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %49 = trunc i64 %48 to i32
  br label %forof.inc

forof.inc:
  %50 = load i64, i64* %forof.idx, align 8
  %51 = add i64 %50, 1
  store i64 %51, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %52 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %55 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*) to i64*
  %56 = load i64, i64* %55, align 8
  %57 = sub i64 %54, 1
  %58 = mul i64 %56, %57
  %59 = icmp eq i64 %54, 0
  %60 = select i1 %59, i64 0, i64 %58
  store i64 %60, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %61 = load i64, i64* %join.at, align 8
  %62 = icmp ult i64 %61, %54
  br i1 %62, label %join.sum.body, label %join.copy

join.sum.body:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %61
  %67 = load i8*, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %68 = load i64, i64* %join.total, align 8
  %69 = bitcast i8* %67 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = add i64 %68, %70
  store i64 %71, i64* %join.total, align 8
  %72 = add i64 %61, 1
  store i64 %72, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %73 = load i64, i64* %join.total, align 8
  %74 = icmp ugt i64 %73, 2147483647
  %75 = add i64 %73, 9
  %76 = select i1 %74, i64 4611686018427387904, i64 %75
  %77 = call i8* @nish_alloc_struct(i64 %76)
  %78 = bitcast i8* %77 to i64*
  store i64 %73, i64* %78, align 8
  %79 = getelementptr inbounds i8, i8* %77, i64 8
  store i8* %79, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %80 = load i64, i64* %join.at, align 8
  %81 = icmp ult i64 %80, %54
  br i1 %81, label %join.part, label %join.end

join.part:
  %82 = load i8*, i8** %join.p, align 8
  %83 = icmp eq i64 %80, 0
  %84 = select i1 %83, i64 0, i64 %56
  %85 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %82, i8* %85, i64 %84, i1 false)
  %86 = getelementptr inbounds i8, i8* %82, i64 %84
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %80
  %91 = load i8*, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %92 = bitcast i8* %91 to i64*
  %93 = load i64, i64* %92, align 8
  %94 = getelementptr inbounds i8, i8* %91, i64 8
  %95 = icmp eq i64 %93, 1
  br i1 %95, label %join.byte, label %join.bulk

join.byte:
  %96 = load i8, i8* %94, align 1
  store i8 %96, i8* %86, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %86, i8* %94, i64 %93, i1 false)
  br label %join.next

join.next:
  %97 = getelementptr inbounds i8, i8* %86, i64 %93
  store i8* %97, i8** %join.p, align 8
  %98 = add i64 %80, 1
  store i64 %98, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %99 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %99, align 1
  ret i8* %77
}

define internal void @edges() #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [3 x i32], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i32], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x i32], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [1 x i32], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x i32], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x i32], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x i32], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x i32], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [2 x i32], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [3 x i32], align 8
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %v.addr = alloca %struct.Signal$f64*, align 8
  %s.addr = alloca %struct.UiNode*, align 8
  %p.addr = alloca %struct.UiNode*, align 8
  %knob.addr = alloca %struct.UiNode*, align 8
  %at.addr = alloca double, align 8
  %g.addr = alloca %struct.UiNode*, align 8
  %dot.addr = alloca %struct.UiNode*, align 8
  %to.addr = alloca double, align 8
  %tens.addr = alloca %struct.Signal$f64*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 28, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 29, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 29, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %8 = call i8* @steps(double 0x4049000000000000, double 0x0000000000000000, double 0x4059000000000000, double 0x3FF0000000000000, %struct.nish_array* %arr.hdr)
  call void @same(i8* bitcast ({ i64, [20 x i8] }* @.str.83 to i8*), i8* %8, i8* bitcast ({ i64, [9 x i8] }* @.str.84 to i8*))
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %11 = bitcast [3 x i32]* %arr.data.1 to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = bitcast i8* %11 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 0
  store i32 4, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %15 = getelementptr inbounds i32, i32* %13, i64 1
  store i32 5, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %16 = getelementptr inbounds i32, i32* %13, i64 2
  store i32 28, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %17 = call i8* @steps(double 0x4049000000000000, double 0x0000000000000000, double 0x4069000000000000, double 0x0000000000000000, %struct.nish_array* %arr.hdr.1)
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.85 to i8*), i8* %17, i8* bitcast ({ i64, [9 x i8] }* @.str.86 to i8*))
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %20 = bitcast [3 x i32]* %arr.data.2 to i8*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %20, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* %20 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 0
  store i32 4, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %24 = getelementptr inbounds i32, i32* %22, i64 1
  store i32 5, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %25 = getelementptr inbounds i32, i32* %22, i64 2
  store i32 5, i32* %25, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %26 = call i8* @steps(double 0x4022000000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x4008000000000000, %struct.nish_array* %arr.hdr.2)
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.87 to i8*), i8* %26, i8* bitcast ({ i64, [7 x i8] }* @.str.88 to i8*))
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %29 = bitcast [2 x i32]* %arr.data.3 to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = bitcast i8* %29 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 0
  store i32 27, i32* %32, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %33 = getelementptr inbounds i32, i32* %31, i64 1
  store i32 5, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %34 = call i8* @steps(double 0x0000000000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x4008000000000000, %struct.nish_array* %arr.hdr.3)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.89 to i8*), i8* %34, i8* bitcast ({ i64, [5 x i8] }* @.str.90 to i8*))
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 1, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 1, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %37 = bitcast [1 x i32]* %arr.data.4 to i8*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %37, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = bitcast i8* %37 to i32*
  %40 = getelementptr inbounds i32, i32* %39, i64 0
  store i32 4, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %41 = call i8* @steps(double 0x4010000000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x4008000000000000, %struct.nish_array* %arr.hdr.4)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.91 to i8*), i8* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.92 to i8*))
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 1, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 1, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %44 = bitcast [1 x i32]* %arr.data.5 to i8*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* %44 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 0
  store i32 5, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %48 = call i8* @steps(double 0x4010000000000000, double 0x0000000000000000, double 0x4024000000000000, double 0x4008000000000000, %struct.nish_array* %arr.hdr.5)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.93 to i8*), i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*))
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %51 = bitcast [1 x i32]* %arr.data.6 to i8*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %51, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = bitcast i8* %51 to i32*
  %54 = getelementptr inbounds i32, i32* %53, i64 0
  store i32 5, i32* %54, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %55 = call i8* @steps(double 0x407F400000000000, double 0x0000000000000000, double 0x4059000000000000, double 0x4024000000000000, %struct.nish_array* %arr.hdr.6)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.94 to i8*), i8* %55, i8* bitcast ({ i64, [3 x i8] }* @.str.95 to i8*))
  %56 = fneg double 0x407F400000000000
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %59 = bitcast [1 x i32]* %arr.data.7 to i8*
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %59, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = bitcast i8* %59 to i32*
  %62 = getelementptr inbounds i32, i32* %61, i64 0
  store i32 4, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %63 = call i8* @steps(double %56, double 0x0000000000000000, double 0x4059000000000000, double 0x4024000000000000, %struct.nish_array* %arr.hdr.7)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.96 to i8*), i8* %63, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %64 = fdiv double 0x0000000000000000, 0x0000000000000000
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %67 = bitcast [1 x i32]* %arr.data.8 to i8*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* %67 to i32*
  %70 = getelementptr inbounds i32, i32* %69, i64 0
  store i32 4, i32* %70, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %71 = call i8* @steps(double %64, double 0x0000000000000000, double 0x4059000000000000, double 0x4024000000000000, %struct.nish_array* %arr.hdr.8)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.97 to i8*), i8* %71, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %72 = fdiv double 0x3FF0000000000000, 0x0000000000000000
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %75 = bitcast [2 x i32]* %arr.data.9 to i8*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %75, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %77 = bitcast i8* %75 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 0
  store i32 4, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %79 = getelementptr inbounds i32, i32* %77, i64 1
  store i32 5, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %80 = call i8* @steps(double 0x4014000000000000, double 0x0000000000000000, double 0x4024000000000000, double %72, %struct.nish_array* %arr.hdr.9)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.98 to i8*), i8* %80, i8* bitcast ({ i64, [5 x i8] }* @.str.99 to i8*))
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 3, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 3, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %83 = bitcast [3 x i32]* %arr.data.10 to i8*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %83, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = bitcast i8* %83 to i32*
  %86 = getelementptr inbounds i32, i32* %85, i64 0
  store i32 4, i32* %86, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %87 = getelementptr inbounds i32, i32* %85, i64 1
  store i32 27, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %88 = getelementptr inbounds i32, i32* %85, i64 2
  store i32 5, i32* %88, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  %89 = call i8* @steps(double 0x4014000000000000, double 0x4024000000000000, double 0x0000000000000000, double 0x3FF0000000000000, %struct.nish_array* %arr.hdr.10)
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.100 to i8*), i8* %89, i8* bitcast ({ i64, [9 x i8] }* @.str.101 to i8*))
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %90 = load %struct.World*, %struct.World** %w.addr, align 8
  %91 = getelementptr inbounds %struct.World, %struct.World* %90, i32 0, i32 0
  %92 = load %struct.Rt*, %struct.Rt** %91, align 8, !tbaa !23
  %93 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %92, double 0x0000000000000000)
  store %struct.Signal$f64* %93, %struct.Signal$f64** %v.addr, align 8
  %94 = load %struct.World*, %struct.World** %w.addr, align 8
  %95 = load %struct.World*, %struct.World** %w.addr, align 8
  %96 = getelementptr inbounds %struct.World, %struct.World* %95, i32 0, i32 2
  %97 = load %struct.Controls*, %struct.Controls** %96, align 8, !tbaa !25
  %98 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %99 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %97, %struct.Signal$f64* %98, double 0x0000000000000000, double 0x3FF0000000000000, double 0x0000000000000000)
  %100 = call %struct.UiNode* @World.put(%struct.World* %94, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*), %struct.UiNode* %99, i32 10, i32 10)
  store %struct.UiNode* %100, %struct.UiNode** %s.addr, align 8
  %101 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %101)
  %102 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %103 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %102, double 0x401C000000000000)
  %104 = load %struct.World*, %struct.World** %w.addr, align 8
  %105 = getelementptr inbounds %struct.World, %struct.World* %104, i32 0, i32 1
  %106 = load %struct.Ui*, %struct.Ui** %105, align 8, !tbaa !24
  %107 = getelementptr inbounds %struct.Ui, %struct.Ui* %106, i32 0, i32 1
  %108 = load %struct.Dirty*, %struct.Dirty** %107, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %108)
  %109 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %110 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %109)
  %111 = call i8* @nish_str_from_f64(double %110)
  %112 = call i8* @nish_str_concat(i8* %111, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %113 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %114 = call %struct.UiNode* @part(%struct.UiNode* %113, i32 1)
  %115 = call double @nish.UiNode.x(%struct.UiNode* %114)
  %116 = call i8* @nish_str_from_f64(double %115)
  %117 = call i8* @nish_str_concat(i8* %112, i8* %116)
  call void @same(i8* bitcast ({ i64, [34 x i8] }* @.str.102 to i8*), i8* %117, i8* bitcast ({ i64, [6 x i8] }* @.str.103 to i8*))
  %118 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %119 = fdiv double 0x0000000000000000, 0x0000000000000000
  %120 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %118, double %119)
  %121 = load %struct.World*, %struct.World** %w.addr, align 8
  %122 = getelementptr inbounds %struct.World, %struct.World* %121, i32 0, i32 1
  %123 = load %struct.Ui*, %struct.Ui** %122, align 8, !tbaa !24
  %124 = getelementptr inbounds %struct.Ui, %struct.Ui* %123, i32 0, i32 1
  %125 = load %struct.Dirty*, %struct.Dirty** %124, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %125)
  %126 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %127 = call %struct.UiNode* @part(%struct.UiNode* %126, i32 1)
  %128 = call double @nish.UiNode.x(%struct.UiNode* %127)
  %129 = call i8* @nish_str_from_f64(double %128)
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.104 to i8*), i8* %129, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %130 = load %struct.UiNode*, %struct.UiNode** %s.addr, align 8
  %131 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %130, i32 16)
  %132 = load %struct.World*, %struct.World** %w.addr, align 8
  %133 = getelementptr inbounds %struct.World, %struct.World* %132, i32 0, i32 1
  %134 = load %struct.Ui*, %struct.Ui** %133, align 8, !tbaa !24
  %135 = getelementptr inbounds %struct.Ui, %struct.Ui* %134, i32 0, i32 1
  %136 = load %struct.Dirty*, %struct.Dirty** %135, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %136)
  %137 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %138 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %137, double 0x3FE0000000000000)
  %139 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %139, double 0x4028000000000000, double 0x4028000000000000)
  %140 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %141 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %140)
  %142 = call i64 @nish_arena_mark()
  %143 = call i8* @near(double %141)
  %144 = call i8* @nish_arena_keep(i64 %142, i8* %143)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.105 to i8*), i8* %144, i8* bitcast ({ i64, [4 x i8] }* @.str.62 to i8*))
  %145 = load %struct.World*, %struct.World** %w.addr, align 8
  %146 = load %struct.World*, %struct.World** %w.addr, align 8
  %147 = getelementptr inbounds %struct.World, %struct.World* %146, i32 0, i32 2
  %148 = load %struct.Controls*, %struct.Controls** %147, align 8, !tbaa !25
  %149 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %150 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %148, %struct.Signal$f64* %149, double 0x0000000000000000, double 0x3FF0000000000000, double 0x0000000000000000)
  %151 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %150, i32 20)
  %152 = call %struct.UiNode* @World.put(%struct.World* %145, i8* bitcast ({ i64, [7 x i8] }* @.str.106 to i8*), %struct.UiNode* %151, i32 10, i32 100)
  store %struct.UiNode* %152, %struct.UiNode** %p.addr, align 8
  %153 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %153)
  %154 = load %struct.UiNode*, %struct.UiNode** %p.addr, align 8
  %155 = call %struct.UiNode* @part(%struct.UiNode* %154, i32 1)
  store %struct.UiNode* %155, %struct.UiNode** %knob.addr, align 8
  %156 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %157 = call double @nish.UiNode.x(%struct.UiNode* %156)
  %158 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %159 = call double @nish.UiNode.w(%struct.UiNode* %158)
  %160 = fdiv double %159, 0x4000000000000000
  %161 = fadd double %157, %160
  store double %161, double* %at.addr, align 8
  %162 = load %struct.World*, %struct.World** %w.addr, align 8
  %163 = load double, double* %at.addr, align 8
  %164 = fsub double %163, 0x4034000000000000
  call void @World.click(%struct.World* %162, double %164, double 0x405E000000000000)
  %165 = load %struct.World*, %struct.World** %w.addr, align 8
  %166 = getelementptr inbounds %struct.World, %struct.World* %165, i32 0, i32 1
  %167 = load %struct.Ui*, %struct.Ui** %166, align 8, !tbaa !24
  %168 = getelementptr inbounds %struct.Ui, %struct.Ui* %167, i32 0, i32 1
  %169 = load %struct.Dirty*, %struct.Dirty** %168, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %169)
  %170 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %171 = call double @nish.UiNode.x(%struct.UiNode* %170)
  %172 = load %struct.UiNode*, %struct.UiNode** %knob.addr, align 8
  %173 = call double @nish.UiNode.w(%struct.UiNode* %172)
  %174 = fdiv double %173, 0x4000000000000000
  %175 = fadd double %171, %174
  %176 = call i64 @nish_arena_mark()
  %177 = call i8* @near(double %175)
  %178 = call i8* @nish_arena_keep(i64 %176, i8* %177)
  %179 = load double, double* %at.addr, align 8
  %180 = fsub double %179, 0x4034000000000000
  %181 = call i64 @nish_arena_mark()
  %182 = call i8* @near(double %180)
  %183 = call i8* @nish_arena_keep(i64 %181, i8* %182)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.107 to i8*), i8* %178, i8* %183)
  %184 = load %struct.World*, %struct.World** %w.addr, align 8
  %185 = load %struct.World*, %struct.World** %w.addr, align 8
  %186 = getelementptr inbounds %struct.World, %struct.World* %185, i32 0, i32 2
  %187 = load %struct.Controls*, %struct.Controls** %186, align 8, !tbaa !25
  %188 = load %struct.Signal$f64*, %struct.Signal$f64** %v.addr, align 8
  %189 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %187, %struct.Signal$f64* %188, double 0x0000000000000000, double 0x3FF0000000000000, double 0x0000000000000000)
  %190 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %189, i32 8)
  %191 = call %struct.UiNode* @World.put(%struct.World* %184, i8* bitcast ({ i64, [7 x i8] }* @.str.108 to i8*), %struct.UiNode* %190, i32 10, i32 150)
  store %struct.UiNode* %191, %struct.UiNode** %g.addr, align 8
  %192 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %192)
  %193 = load %struct.UiNode*, %struct.UiNode** %g.addr, align 8
  %194 = call %struct.UiNode* @part(%struct.UiNode* %193, i32 1)
  store %struct.UiNode* %194, %struct.UiNode** %dot.addr, align 8
  %195 = load %struct.UiNode*, %struct.UiNode** %dot.addr, align 8
  %196 = call double @nish.UiNode.x(%struct.UiNode* %195)
  %197 = load %struct.UiNode*, %struct.UiNode** %dot.addr, align 8
  %198 = call double @nish.UiNode.w(%struct.UiNode* %197)
  %199 = fdiv double %198, 0x4000000000000000
  %200 = fadd double %196, %199
  %201 = fsub double %200, 0x4034000000000000
  store double %201, double* %to.addr, align 8
  %202 = load %struct.World*, %struct.World** %w.addr, align 8
  %203 = load double, double* %to.addr, align 8
  call void @World.click(%struct.World* %202, double %203, double 0x4064000000000000)
  %204 = load %struct.World*, %struct.World** %w.addr, align 8
  %205 = getelementptr inbounds %struct.World, %struct.World* %204, i32 0, i32 1
  %206 = load %struct.Ui*, %struct.Ui** %205, align 8, !tbaa !24
  %207 = getelementptr inbounds %struct.Ui, %struct.Ui* %206, i32 0, i32 1
  %208 = load %struct.Dirty*, %struct.Dirty** %207, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %208)
  %209 = load %struct.UiNode*, %struct.UiNode** %dot.addr, align 8
  %210 = call double @nish.UiNode.x(%struct.UiNode* %209)
  %211 = load %struct.UiNode*, %struct.UiNode** %dot.addr, align 8
  %212 = call double @nish.UiNode.w(%struct.UiNode* %211)
  %213 = fdiv double %212, 0x4000000000000000
  %214 = fadd double %210, %213
  %215 = call i64 @nish_arena_mark()
  %216 = call i8* @near(double %214)
  %217 = call i8* @nish_arena_keep(i64 %215, i8* %216)
  %218 = load double, double* %to.addr, align 8
  %219 = call i64 @nish_arena_mark()
  %220 = call i8* @near(double %218)
  %221 = call i8* @nish_arena_keep(i64 %219, i8* %220)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.109 to i8*), i8* %217, i8* %221)
  %222 = load %struct.World*, %struct.World** %w.addr, align 8
  %223 = getelementptr inbounds %struct.World, %struct.World* %222, i32 0, i32 0
  %224 = load %struct.Rt*, %struct.Rt** %223, align 8, !tbaa !23
  %225 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %224, double 0x0000000000000000)
  store %struct.Signal$f64* %225, %struct.Signal$f64** %tens.addr, align 8
  %226 = load %struct.World*, %struct.World** %w.addr, align 8
  %227 = load %struct.World*, %struct.World** %w.addr, align 8
  %228 = getelementptr inbounds %struct.World, %struct.World* %227, i32 0, i32 2
  %229 = load %struct.Controls*, %struct.Controls** %228, align 8, !tbaa !25
  %230 = load %struct.Signal$f64*, %struct.Signal$f64** %tens.addr, align 8
  %231 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %229, %struct.Signal$f64* %230, double 0x0000000000000000, double 0x4024000000000000, double 0x4008000000000000)
  %232 = call %struct.UiNode* @World.put(%struct.World* %226, i8* bitcast ({ i64, [5 x i8] }* @.str.110 to i8*), %struct.UiNode* %231, i32 10, i32 200)
  %233 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %233)
  %234 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %234, double 0x4065000000000000, double 0x4069A00000000000)
  %235 = load %struct.Signal$f64*, %struct.Signal$f64** %tens.addr, align 8
  %236 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %235)
  %237 = call i64 @nish_arena_mark()
  %238 = call i8* @near(double %236)
  %239 = call i8* @nish_arena_keep(i64 %237, i8* %238)
  call void @same(i8* bitcast ({ i64, [44 x i8] }* @.str.111 to i8*), i8* %239, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %240 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %240, double 0x4063800000000000, double 0x4069A00000000000)
  %241 = load %struct.Signal$f64*, %struct.Signal$f64** %tens.addr, align 8
  %242 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %241)
  %243 = call i64 @nish_arena_mark()
  %244 = call i8* @near(double %242)
  %245 = call i8* @nish_arena_keep(i64 %243, i8* %244)
  call void @same(i8* bitcast ({ i64, [67 x i8] }* @.str.112 to i8*), i8* %245, i8* bitcast ({ i64, [3 x i8] }* @.str.77 to i8*))
  %246 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.click(%struct.World* %246, double 0x4063000000000000, double 0x4069A00000000000)
  %247 = load %struct.Signal$f64*, %struct.Signal$f64** %tens.addr, align 8
  %248 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %247)
  %249 = call i64 @nish_arena_mark()
  %250 = call i8* @near(double %248)
  %251 = call i8* @nish_arena_keep(i64 %249, i8* %250)
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.113 to i8*), i8* %251, i8* bitcast ({ i64, [2 x i8] }* @.str.114 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @box(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #0 {
entry:
  %at.addr = alloca %struct.Shape*, align 8
  %0 = call i8* @nish_alloc_struct(i64 64)
  %1 = bitcast i8* %0 to %struct.Shape*
  %2 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !47
  %3 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !48
  %4 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !49
  %5 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !50
  %6 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !51
  %7 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 5
  store double 0x0000000000000000, double* %7, align 8, !tbaa !52
  %8 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 6
  store double 0x0000000000000000, double* %8, align 8, !tbaa !53
  %9 = getelementptr inbounds %struct.Shape, %struct.Shape* %1, i32 0, i32 7
  store double 0x0000000000000000, double* %9, align 8, !tbaa !54
  %10 = call %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* %n, %struct.Shape* %1)
  store %struct.Shape* %10, %struct.Shape** %at.addr, align 8
  %11 = load %struct.Shape*, %struct.Shape** %at.addr, align 8
  %12 = getelementptr inbounds %struct.Shape, %struct.Shape* %11, i32 0, i32 0
  %13 = load double, double* %12, align 8, !tbaa !47
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.115 to i8*))
  %16 = load %struct.Shape*, %struct.Shape** %at.addr, align 8
  %17 = getelementptr inbounds %struct.Shape, %struct.Shape* %16, i32 0, i32 1
  %18 = load double, double* %17, align 8, !tbaa !48
  %19 = call i8* @nish_str_from_f64(double %18)
  %20 = call i8* @nish_str_concat(i8* %15, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %22 = load %struct.Shape*, %struct.Shape** %at.addr, align 8
  %23 = getelementptr inbounds %struct.Shape, %struct.Shape* %22, i32 0, i32 2
  %24 = load double, double* %23, align 8, !tbaa !49
  %25 = call i8* @nish_str_from_f64(double %24)
  %26 = call i8* @nish_str_concat(i8* %21, i8* %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.116 to i8*))
  %28 = load %struct.Shape*, %struct.Shape** %at.addr, align 8
  %29 = getelementptr inbounds %struct.Shape, %struct.Shape* %28, i32 0, i32 3
  %30 = load double, double* %29, align 8, !tbaa !50
  %31 = call i8* @nish_str_from_f64(double %30)
  %32 = call i8* @nish_str_concat(i8* %27, i8* %31)
  ret i8* %32
}

define internal noundef nonnull align 8 i8* @pixels(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture %n) #0 {
entry:
  %picture.addr = alloca %struct.Picture*, align 8
  %found.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %p.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %n, i32 0, i32 13
  %1 = load %struct.Picture*, %struct.Picture** %0, align 8, !tbaa !55
  store %struct.Picture* %1, %struct.Picture** %picture.addr, align 8
  %2 = load %struct.Picture*, %struct.Picture** %picture.addr, align 8
  %3 = icmp eq %struct.Picture* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.117 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %found.addr, align 8
  %7 = load %struct.Picture*, %struct.Picture** %picture.addr, align 8
  %8 = getelementptr inbounds %struct.Picture, %struct.Picture* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !57
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %10 = load i64, i64* %forof.idx, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %13 = icmp ult i64 %10, %12
  br i1 %13, label %forof.body, label %forof.end

forof.body:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %10
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !45
  store i32 %18, i32* %p.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %found.addr, align 8
  %20 = load i32, i32* %p.addr, align 4
  %21 = zext i32 %20 to i64
  %22 = call i8* @nish_str_from_u64(i64 %21)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %27 = icmp eq i64 %24, %26
  br i1 %27, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 8)
  br label %push.store

push.store:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = bitcast i8* %29 to i8**
  %31 = getelementptr inbounds i8*, i8** %30, i64 %24
  store i8* %22, i8** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %32 = add i64 %24, 1
  store i64 %32, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %33 = trunc i64 %32 to i32
  br label %forof.inc

forof.inc:
  %34 = load i64, i64* %forof.idx, align 8
  %35 = add i64 %34, 1
  store i64 %35, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %36 = load %struct.Picture*, %struct.Picture** %picture.addr, align 8
  %37 = getelementptr inbounds %struct.Picture, %struct.Picture* %36, i32 0, i32 1
  %38 = load i32, i32* %37, align 4, !tbaa !58
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.116 to i8*))
  %41 = load %struct.Picture*, %struct.Picture** %picture.addr, align 8
  %42 = getelementptr inbounds %struct.Picture, %struct.Picture* %41, i32 0, i32 2
  %43 = load i32, i32* %42, align 4, !tbaa !59
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* %40, i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %47 = load %struct.nish_array*, %struct.nish_array** %found.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %50 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*) to i64*
  %51 = load i64, i64* %50, align 8
  %52 = sub i64 %49, 1
  %53 = mul i64 %51, %52
  %54 = icmp eq i64 %49, 0
  %55 = select i1 %54, i64 0, i64 %53
  store i64 %55, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %56 = load i64, i64* %join.at, align 8
  %57 = icmp ult i64 %56, %49
  br i1 %57, label %join.sum.body, label %join.copy

join.sum.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %56
  %62 = load i8*, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %63 = load i64, i64* %join.total, align 8
  %64 = bitcast i8* %62 to i64*
  %65 = load i64, i64* %64, align 8
  %66 = add i64 %63, %65
  store i64 %66, i64* %join.total, align 8
  %67 = add i64 %56, 1
  store i64 %67, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %68 = load i64, i64* %join.total, align 8
  %69 = icmp ugt i64 %68, 2147483647
  %70 = add i64 %68, 9
  %71 = select i1 %69, i64 4611686018427387904, i64 %70
  %72 = call i8* @nish_alloc_struct(i64 %71)
  %73 = bitcast i8* %72 to i64*
  store i64 %68, i64* %73, align 8
  %74 = getelementptr inbounds i8, i8* %72, i64 8
  store i8* %74, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %75 = load i64, i64* %join.at, align 8
  %76 = icmp ult i64 %75, %49
  br i1 %76, label %join.part, label %join.end

join.part:
  %77 = load i8*, i8** %join.p, align 8
  %78 = icmp eq i64 %75, 0
  %79 = select i1 %78, i64 0, i64 %51
  %80 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %80, i64 %79, i1 false)
  %81 = getelementptr inbounds i8, i8* %77, i64 %79
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = bitcast i8* %83 to i8**
  %85 = getelementptr inbounds i8*, i8** %84, i64 %75
  %86 = load i8*, i8** %85, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %87 = bitcast i8* %86 to i64*
  %88 = load i64, i64* %87, align 8
  %89 = getelementptr inbounds i8, i8* %86, i64 8
  %90 = icmp eq i64 %88, 1
  br i1 %90, label %join.byte, label %join.bulk

join.byte:
  %91 = load i8, i8* %89, align 1
  store i8 %91, i8* %81, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %81, i8* %89, i64 %88, i1 false)
  br label %join.next

join.next:
  %92 = getelementptr inbounds i8, i8* %81, i64 %88
  store i8* %92, i8** %join.p, align 8
  %93 = add i64 %75, 1
  store i64 %93, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %94 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %94, align 1
  %95 = call i8* @nish_str_concat(i8* %46, i8* %72)
  ret i8* %95
}

define internal void @images() #0 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %make.addr = alloca %struct.Controls*, align 8
  %rgba.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [8 x i8], align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i8], align 8
  %tall.addr = alloca %struct.UiNode*, align 8
  %none.addr = alloca %struct.UiNode*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %0 = load %struct.World*, %struct.World** %w.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 2
  %2 = load %struct.Controls*, %struct.Controls** %1, align 8, !tbaa !25
  store %struct.Controls* %2, %struct.Controls** %make.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 8, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 8, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %5 = bitcast [8 x i8]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = bitcast i8* %5 to i8*
  %8 = getelementptr inbounds i8, i8* %7, i64 0
  store i8 1, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %9 = getelementptr inbounds i8, i8* %7, i64 1
  store i8 2, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %10 = getelementptr inbounds i8, i8* %7, i64 2
  store i8 3, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %11 = getelementptr inbounds i8, i8* %7, i64 3
  store i8 4, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %12 = getelementptr inbounds i8, i8* %7, i64 4
  store i8 255, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %13 = getelementptr inbounds i8, i8* %7, i64 5
  store i8 0, i8* %13, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %14 = getelementptr inbounds i8, i8* %7, i64 6
  store i8 0, i8* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %15 = getelementptr inbounds i8, i8* %7, i64 7
  store i8 255, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %rgba.addr, align 8
  %16 = load %struct.World*, %struct.World** %w.addr, align 8
  %17 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %19 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %17, %struct.nish_array* %18, i32 2, i32 1)
  %20 = call %struct.UiNode* @World.put(%struct.World* %16, i8* bitcast ({ i64, [6 x i8] }* @.str.118 to i8*), %struct.UiNode* %19, i32 10, i32 10)
  store %struct.UiNode* %20, %struct.UiNode** %n.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.show(%struct.World* %21)
  %22 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @pixels(%struct.UiNode* %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  call void @same(i8* bitcast ({ i64, [11 x i8] }* @.str.119 to i8*), i8* %25, i8* bitcast ({ i64, [24 x i8] }* @.str.120 to i8*))
  %26 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %29 = trunc i64 %28 to i32
  %30 = icmp sgt i32 %29, 0
  br i1 %30, label %if.then, label %if.end

if.then:
  %31 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = bitcast i8* %33 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 0
  store i8 9, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  br label %if.end

if.end:
  %36 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @pixels(%struct.UiNode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  call void @same(i8* bitcast ({ i64, [11 x i8] }* @.str.121 to i8*), i8* %39, i8* bitcast ({ i64, [24 x i8] }* @.str.120 to i8*))
  %40 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @box(%struct.UiNode* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  call void @same(i8* bitcast ({ i64, [13 x i8] }* @.str.122 to i8*), i8* %43, i8* bitcast ({ i64, [10 x i8] }* @.str.123 to i8*))
  %44 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %45 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %46 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %44, %struct.nish_array* %45, i32 1, i32 1)
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @pixels(%struct.UiNode* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.124 to i8*), i8* %49, i8* bitcast ({ i64, [13 x i8] }* @.str.125 to i8*))
  %50 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !19
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %53 = bitcast [5 x i8]* %arr.data.1 to i8*
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %53, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = bitcast i8* %53 to i8*
  %56 = getelementptr inbounds i8, i8* %55, i64 0
  store i8 1, i8* %56, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %57 = getelementptr inbounds i8, i8* %55, i64 1
  store i8 2, i8* %57, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %58 = getelementptr inbounds i8, i8* %55, i64 2
  store i8 3, i8* %58, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %59 = getelementptr inbounds i8, i8* %55, i64 3
  store i8 4, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %60 = getelementptr inbounds i8, i8* %55, i64 4
  store i8 5, i8* %60, align 1, !alias.scope !4, !noalias !3, !tbaa !61
  %61 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %50, %struct.nish_array* %arr.hdr.1, i32 2, i32 2)
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @pixels(%struct.UiNode* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  call void @same(i8* bitcast ({ i64, [8 x i8] }* @.str.126 to i8*), i8* %64, i8* bitcast ({ i64, [13 x i8] }* @.str.127 to i8*))
  %65 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %66 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %67 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %65, %struct.nish_array* %66, i32 -1, i32 4)
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @pixels(%struct.UiNode* %67)
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  call void @same(i8* bitcast ({ i64, [8 x i8] }* @.str.128 to i8*), i8* %70, i8* bitcast ({ i64, [5 x i8] }* @.str.129 to i8*))
  %71 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %72 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %73 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %71, %struct.nish_array* %72, i32 -1, i32 -2)
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @pixels(%struct.UiNode* %73)
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.130 to i8*), i8* %76, i8* bitcast ({ i64, [5 x i8] }* @.str.131 to i8*))
  %77 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %78 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %77, i32 40)
  %79 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %78, i32 40)
  %80 = load %struct.World*, %struct.World** %w.addr, align 8
  %81 = getelementptr inbounds %struct.World, %struct.World* %80, i32 0, i32 1
  %82 = load %struct.Ui*, %struct.Ui** %81, align 8, !tbaa !24
  %83 = getelementptr inbounds %struct.Ui, %struct.Ui* %82, i32 0, i32 1
  %84 = load %struct.Dirty*, %struct.Dirty** %83, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %84)
  %85 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %86 = call i64 @nish_arena_mark()
  %87 = call i8* @box(%struct.UiNode* %85)
  %88 = call i8* @nish_arena_keep(i64 %86, i8* %87)
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.132 to i8*), i8* %88, i8* bitcast ({ i64, [12 x i8] }* @.str.133 to i8*))
  %89 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %90 = call %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* %89, i32 1)
  %91 = load %struct.World*, %struct.World** %w.addr, align 8
  %92 = getelementptr inbounds %struct.World, %struct.World* %91, i32 0, i32 4
  %93 = load %struct.Named*, %struct.Named** %92, align 8, !tbaa !27
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @Named.marked(%struct.Named* %93)
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.134 to i8*), i8* %96, i8* bitcast ({ i64, [12 x i8] }* @.str.135 to i8*))
  %97 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %98 = call i64 @nish_arena_mark()
  %99 = call i8* @box(%struct.UiNode* %97)
  %100 = call i8* @nish_arena_keep(i64 %98, i8* %99)
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.136 to i8*), i8* %100, i8* bitcast ({ i64, [12 x i8] }* @.str.137 to i8*))
  %101 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %102 = call %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* %101, i32 2)
  %103 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @box(%struct.UiNode* %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.138 to i8*), i8* %106, i8* bitcast ({ i64, [13 x i8] }* @.str.139 to i8*))
  %107 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %108 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %107, i32 5)
  %109 = load %struct.World*, %struct.World** %w.addr, align 8
  %110 = getelementptr inbounds %struct.World, %struct.World* %109, i32 0, i32 1
  %111 = load %struct.Ui*, %struct.Ui** %110, align 8, !tbaa !24
  %112 = getelementptr inbounds %struct.Ui, %struct.Ui* %111, i32 0, i32 1
  %113 = load %struct.Dirty*, %struct.Dirty** %112, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %113)
  %114 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %115 = call i64 @nish_arena_mark()
  %116 = call i8* @box(%struct.UiNode* %114)
  %117 = call i8* @nish_arena_keep(i64 %115, i8* %116)
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.140 to i8*), i8* %117, i8* bitcast ({ i64, [11 x i8] }* @.str.141 to i8*))
  %118 = load %struct.World*, %struct.World** %w.addr, align 8
  %119 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %120 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %121 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %119, %struct.nish_array* %120, i32 1, i32 2)
  %122 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %121, i32 8)
  %123 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %122, i32 8)
  %124 = call %struct.UiNode* @World.put(%struct.World* %118, i8* bitcast ({ i64, [5 x i8] }* @.str.142 to i8*), %struct.UiNode* %123, i32 100, i32 10)
  store %struct.UiNode* %124, %struct.UiNode** %tall.addr, align 8
  %125 = load %struct.World*, %struct.World** %w.addr, align 8
  %126 = getelementptr inbounds %struct.World, %struct.World* %125, i32 0, i32 1
  %127 = load %struct.Ui*, %struct.Ui** %126, align 8, !tbaa !24
  %128 = getelementptr inbounds %struct.Ui, %struct.Ui* %127, i32 0, i32 1
  %129 = load %struct.Dirty*, %struct.Dirty** %128, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %129)
  %130 = load %struct.UiNode*, %struct.UiNode** %tall.addr, align 8
  %131 = call %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* %130, i32 1)
  %132 = load %struct.UiNode*, %struct.UiNode** %tall.addr, align 8
  %133 = call i64 @nish_arena_mark()
  %134 = call i8* @box(%struct.UiNode* %132)
  %135 = call i8* @nish_arena_keep(i64 %133, i8* %134)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.143 to i8*), i8* %135, i8* bitcast ({ i64, [11 x i8] }* @.str.144 to i8*))
  %136 = load %struct.UiNode*, %struct.UiNode** %tall.addr, align 8
  %137 = call %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* %136, i32 2)
  %138 = load %struct.UiNode*, %struct.UiNode** %tall.addr, align 8
  %139 = call i64 @nish_arena_mark()
  %140 = call i8* @box(%struct.UiNode* %138)
  %141 = call i8* @nish_arena_keep(i64 %139, i8* %140)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.145 to i8*), i8* %141, i8* bitcast ({ i64, [11 x i8] }* @.str.146 to i8*))
  %142 = load %struct.World*, %struct.World** %w.addr, align 8
  %143 = load %struct.Controls*, %struct.Controls** %make.addr, align 8
  %144 = load %struct.nish_array*, %struct.nish_array** %rgba.addr, align 8
  %145 = call %struct.UiNode* @nish.Controls.image(%struct.Controls* %143, %struct.nish_array* %144, i32 0, i32 2)
  %146 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %145, i32 8)
  %147 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %146, i32 8)
  %148 = call %struct.UiNode* @World.put(%struct.World* %142, i8* bitcast ({ i64, [5 x i8] }* @.str.117 to i8*), %struct.UiNode* %147, i32 120, i32 10)
  %149 = call %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* %148, i32 1)
  store %struct.UiNode* %149, %struct.UiNode** %none.addr, align 8
  %150 = load %struct.World*, %struct.World** %w.addr, align 8
  %151 = getelementptr inbounds %struct.World, %struct.World* %150, i32 0, i32 1
  %152 = load %struct.Ui*, %struct.Ui** %151, align 8, !tbaa !24
  %153 = getelementptr inbounds %struct.Ui, %struct.Ui* %152, i32 0, i32 1
  %154 = load %struct.Dirty*, %struct.Dirty** %153, align 8, !tbaa !31
  call void @nish.Dirty.frame(%struct.Dirty* %154)
  %155 = load %struct.UiNode*, %struct.UiNode** %none.addr, align 8
  %156 = call i64 @nish_arena_mark()
  %157 = call i8* @box(%struct.UiNode* %155)
  %158 = call i8* @nish_arena_keep(i64 %156, i8* %157)
  call void @same(i8* bitcast ({ i64, [40 x i8] }* @.str.147 to i8*), i8* %158, i8* bitcast ({ i64, [11 x i8] }* @.str.148 to i8*))
  %159 = load %struct.World*, %struct.World** %w.addr, align 8
  %160 = getelementptr inbounds %struct.World, %struct.World* %159, i32 0, i32 1
  %161 = load %struct.Ui*, %struct.Ui** %160, align 8, !tbaa !24
  %162 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %161, i8* bitcast ({ i64, [2 x i8] }* @.str.116 to i8*))
  %163 = call i64 @nish_arena_mark()
  %164 = call i8* @box(%struct.UiNode* %162)
  %165 = call i8* @nish_arena_keep(i64 %163, i8* %164)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.149 to i8*), i8* %165, i8* bitcast ({ i64, [8 x i8] }* @.str.150 to i8*))
  ret void
}

define internal void @two() #0 {
entry:
  %a.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %b.addr = alloca %struct.World*, align 8
  %World.obj.1 = alloca %struct.World, align 8
  %inA.addr = alloca %struct.Signal$bool*, align 8
  %inB.addr = alloca %struct.Signal$bool*, align 8
  call void @World.constructor(%struct.World* %World.obj)
  store %struct.World* %World.obj, %struct.World** %a.addr, align 8
  call void @World.constructor(%struct.World* %World.obj.1)
  store %struct.World* %World.obj.1, %struct.World** %b.addr, align 8
  %0 = load %struct.World*, %struct.World** %a.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 8, !tbaa !23
  %3 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %2, i1 false)
  store %struct.Signal$bool* %3, %struct.Signal$bool** %inA.addr, align 8
  %4 = load %struct.World*, %struct.World** %b.addr, align 8
  %5 = getelementptr inbounds %struct.World, %struct.World* %4, i32 0, i32 0
  %6 = load %struct.Rt*, %struct.Rt** %5, align 8, !tbaa !23
  %7 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %6, i1 false)
  store %struct.Signal$bool* %7, %struct.Signal$bool** %inB.addr, align 8
  %8 = load %struct.World*, %struct.World** %a.addr, align 8
  %9 = load %struct.World*, %struct.World** %a.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 2
  %11 = load %struct.Controls*, %struct.Controls** %10, align 8, !tbaa !25
  %12 = load %struct.Signal$bool*, %struct.Signal$bool** %inA.addr, align 8
  %13 = call %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* %11, %struct.Signal$bool* %12)
  %14 = call %struct.UiNode* @World.put(%struct.World* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*), %struct.UiNode* %13, i32 10, i32 10)
  %15 = load %struct.World*, %struct.World** %b.addr, align 8
  %16 = load %struct.World*, %struct.World** %b.addr, align 8
  %17 = getelementptr inbounds %struct.World, %struct.World* %16, i32 0, i32 2
  %18 = load %struct.Controls*, %struct.Controls** %17, align 8, !tbaa !25
  %19 = load %struct.Signal$bool*, %struct.Signal$bool** %inB.addr, align 8
  %20 = call %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* %18, %struct.Signal$bool* %19)
  %21 = call %struct.UiNode* @World.put(%struct.World* %15, i8* bitcast ({ i64, [4 x i8] }* @.str.24 to i8*), %struct.UiNode* %20, i32 10, i32 10)
  %22 = load %struct.World*, %struct.World** %a.addr, align 8
  call void @World.show(%struct.World* %22)
  %23 = load %struct.World*, %struct.World** %b.addr, align 8
  call void @World.show(%struct.World* %23)
  %24 = load %struct.World*, %struct.World** %a.addr, align 8
  %25 = getelementptr inbounds %struct.World, %struct.World* %24, i32 0, i32 1
  %26 = load %struct.Ui*, %struct.Ui** %25, align 8, !tbaa !24
  %27 = call %struct.Controls* @nish.makeControls(%struct.Ui* %26)
  %28 = load %struct.World*, %struct.World** %a.addr, align 8
  %29 = getelementptr inbounds %struct.World, %struct.World* %28, i32 0, i32 2
  %30 = load %struct.Controls*, %struct.Controls** %29, align 8, !tbaa !25
  %31 = icmp eq %struct.Controls* %27, %30
  br i1 %31, label %land.rhs, label %land.end

land.rhs:
  %32 = load %struct.World*, %struct.World** %b.addr, align 8
  %33 = getelementptr inbounds %struct.World, %struct.World* %32, i32 0, i32 1
  %34 = load %struct.Ui*, %struct.Ui** %33, align 8, !tbaa !24
  %35 = call %struct.Controls* @nish.makeControls(%struct.Ui* %34)
  %36 = load %struct.World*, %struct.World** %b.addr, align 8
  %37 = getelementptr inbounds %struct.World, %struct.World* %36, i32 0, i32 2
  %38 = load %struct.Controls*, %struct.Controls** %37, align 8, !tbaa !25
  %39 = icmp eq %struct.Controls* %35, %38
  br label %land.end

land.end:
  %40 = phi i1 [ false, %entry ], [ %39, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [34 x i8] }* @.str.151 to i8*), i1 %40)
  %41 = load %struct.World*, %struct.World** %a.addr, align 8
  call void @World.click(%struct.World* %41, double 0x402E000000000000, double 0x402E000000000000)
  %42 = load %struct.Signal$bool*, %struct.Signal$bool** %inA.addr, align 8
  %43 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %42)
  %44 = select i1 %43, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %46 = load %struct.Signal$bool*, %struct.Signal$bool** %inB.addr, align 8
  %47 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %46)
  %48 = select i1 %47, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %49 = call i8* @nish_str_concat(i8* %45, i8* %48)
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.152 to i8*), i8* %49, i8* bitcast ({ i64, [11 x i8] }* @.str.153 to i8*))
  %50 = load %struct.World*, %struct.World** %b.addr, align 8
  call void @World.click(%struct.World* %50, double 0x402E000000000000, double 0x402E000000000000)
  %51 = load %struct.Signal$bool*, %struct.Signal$bool** %inA.addr, align 8
  %52 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %51)
  %53 = select i1 %52, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %54 = call i8* @nish_str_concat(i8* %53, i8* bitcast ({ i64, [2 x i8] }* @.str.28 to i8*))
  %55 = load %struct.Signal$bool*, %struct.Signal$bool** %inB.addr, align 8
  %56 = call i1 @nish.Signal$bool.peek(%struct.Signal$bool* %55)
  %57 = select i1 %56, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.27 to i8*)
  %58 = call i8* @nish_str_concat(i8* %54, i8* %57)
  call void @same(i8* bitcast ({ i64, [8 x i8] }* @.str.154 to i8*), i8* %58, i8* bitcast ({ i64, [10 x i8] }* @.str.155 to i8*))
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [12 x i8] }* @.str.156 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = bitcast i8* %4 to %struct.Suite**
  %6 = getelementptr inbounds %struct.Suite*, %struct.Suite** %5, i64 0
  store %struct.Suite* %2, %struct.Suite** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  call void @faces()
  call void @ends()
  call void @flips()
  call void @slides()
  call void @edges()
  call void @images()
  call void @two()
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
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!62, !63, !64, !65, !66}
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
!14 = !{!"double", !6, i64 0}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"i1", !6, i64 0}
!17 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !14, i64 72, !15, i64 80, !15, i64 84, !13, i64 88, !13, i64 96, !15, i64 104, !15, i64 108, !15, i64 112, !15, i64 116, !15, i64 120, !15, i64 124, !15, i64 128, !15, i64 132, !15, i64 136, !14, i64 144, !14, i64 152, !15, i64 160, !15, i64 164, !15, i64 168, !15, i64 172, !16, i64 176, !16, i64 177, !16, i64 178, !16, i64 179, !16, i64 180, !16, i64 181}
!18 = !{!17, !13, i64 16}
!19 = !{!9, !7, i64 0}
!20 = !{!"Count", !14, i64 0}
!21 = !{!20, !14, i64 0}
!22 = !{!"World", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48}
!23 = !{!22, !13, i64 0}
!24 = !{!22, !13, i64 8}
!25 = !{!22, !13, i64 16}
!26 = !{!22, !13, i64 24}
!27 = !{!22, !13, i64 32}
!28 = !{!22, !13, i64 48}
!29 = !{!22, !13, i64 40}
!30 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !15, i64 64, !15, i64 68, !14, i64 72, !16, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!31 = !{!30, !13, i64 8}
!32 = !{!17, !15, i64 132}
!33 = !{!"Signal$i32", !13, i64 0}
!34 = !{!33, !13, i64 0}
!35 = !{!"Input", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !14, i64 40, !14, i64 48, !13, i64 56, !14, i64 64, !14, i64 72, !13, i64 80, !15, i64 88, !16, i64 92, !13, i64 96}
!36 = !{!35, !13, i64 16}
!37 = !{!"Focus", !13, i64 0, !13, i64 8, !13, i64 16, !15, i64 24, !15, i64 28, !15, i64 32, !15, i64 36, !15, i64 40, !13, i64 48, !13, i64 56, !13, i64 64}
!38 = !{!37, !13, i64 8}
!39 = !{!17, !15, i64 160}
!40 = !{!17, !16, i64 178}
!41 = !{!17, !15, i64 128}
!42 = !{!17, !14, i64 72}
!43 = !{!9, !7, i64 8}
!44 = !{!"element i32", !6, i64 0}
!45 = !{!44, !44, i64 0}
!46 = !{!"Shape", !14, i64 0, !14, i64 8, !14, i64 16, !14, i64 24, !14, i64 32, !14, i64 40, !14, i64 48, !14, i64 56}
!47 = !{!46, !14, i64 0}
!48 = !{!46, !14, i64 8}
!49 = !{!46, !14, i64 16}
!50 = !{!46, !14, i64 24}
!51 = !{!46, !14, i64 32}
!52 = !{!46, !14, i64 40}
!53 = !{!46, !14, i64 48}
!54 = !{!46, !14, i64 56}
!55 = !{!17, !13, i64 96}
!56 = !{!"Picture", !13, i64 0, !15, i64 8, !15, i64 12, !15, i64 16}
!57 = !{!56, !13, i64 0}
!58 = !{!56, !15, i64 8}
!59 = !{!56, !15, i64 12}
!60 = !{!"element i8", !6, i64 0}
!61 = !{!60, !60, i64 0}
!62 = !{i32 8, !"cf-protection-branch", i32 1}
!63 = !{i32 8, !"cf-protection-return", i32 1}
!64 = !{i32 8, !"branch-target-enforcement", i32 1}
!65 = !{i32 8, !"sign-return-address", i32 1}
!66 = !{i32 4, !"probe-stack", !"inline-asm"}
