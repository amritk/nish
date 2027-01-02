%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double, double, double }
%struct.Controls = type { %struct.Ui*, %struct.Store$$Control*, %struct.Controls*, %struct.Looks* }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Axis = type { %struct.Signal$f64*, %struct.UiNode*, double, double, double, double, double, double, double, double, double, double, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Effect = type { %struct.Rt*, i32, i32 }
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
%struct.Control = type { %struct.Signal$$Theme*, %struct.NodeStates*, %struct.Signal$bool*, %struct.Slide*, i32 }
%struct.Slide = type { %struct.Signal$f64*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, double, double, double }
%struct.Cells$$Control$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Control$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"it goes as far as the child is higher than the view\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"0,300\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the child is as wide as the view\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"the wheel scrolls\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0,50\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the child is where the wheel moved it\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and nothing was laid out\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"it stops at the start\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0,0\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a wheel at the start asks for no frame\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one that is too large goes to the end\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"and one at the end asks for no frame either\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a wheel that is no number does nothing\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"by says whether it moved\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a place written before the first frame is kept\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"one past the end becomes the end\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"one that is no number becomes the start\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"one before the start becomes the start\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"the range is the one of the frame that shows it\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a child that shrinks takes the end with it\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"a view with no height shows nothing, and goes nowhere\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and has its place when it is back\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a child that fits does not scroll\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the arrows go a line\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"40,40\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and back\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"Page Down goes most of a view\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"0,87.5\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and Page Up as far back\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"End goes to the end\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and Home to the start\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a key with Ctrl is not for the view\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a view that only goes sideways pages sideways\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"175,0\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the thumb is as long as the part in view\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0 25\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and at the right edge\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"192 6\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"there is none for the side that fits\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"it is at the end when the child is\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the child follows it\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"as far as there is\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and no more once it is let go\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"a thumb is never shorter than what a pointer can take\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the wheel turns the view under it\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"30 0\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"up to its end\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"40 0\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and then the one around it\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"40 30\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"but starts again with the inner one\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"10 30\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"so does a key\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"at the end of the inner one\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"40 160\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"Tab reaches a node that no view shows\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and both views scroll to it\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"60 110\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"no further than it takes\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"80 20\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"one that is in view moves nothing\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"nor does a part that fills the view\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"and one that is larger than the view\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"has its start in view\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a node above goes to the top of the outer view\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"60 190\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a node can be given the focus\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and the view goes sideways to it\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"250,0\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so it does for reveal\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a view that is disposed of does not keep the wheel\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0 30\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"less than half a pixel is nothing to scroll\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and a whole one is\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"End is for the slider with the focus\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and so is Page Down\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"even where the slider goes no further\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the child has the pointer where it shows\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and not where the view cuts it off\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui_scroll_view\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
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
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #1
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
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
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #2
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
declare noundef nonnull align 8 dereferenceable(32) %struct.Controls* @nish.makeControls(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef zeroext i1 @nish.holds(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef align 8) #3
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
declare noundef zeroext i1 @nish.isNode(%struct.UiNode* noundef readonly align 8 nocapture, %struct.UiNode* noundef readonly align 8 nocapture) #4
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
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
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
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef) #0
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Scroll.halt(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef) #0
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.Scroll* @nish.scrollView(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #1
declare void @nish.Controls.constructor(%struct.Controls* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.text(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.button(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.checkbox(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.toggle(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.slider(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.image(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.Looks* @nish.Controls.looks(%struct.Controls* noundef nonnull align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Controls.flips(%struct.Controls* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #2
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #2
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.launch(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #1
declare void @nish.Axis.carry(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Axis.coast(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #1
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #0
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #2
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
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
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #0
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.pixels(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.before(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.edges(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margin(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.inset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.margins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Layout.autoMargins(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef double @nish.Layout.clamp(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Layout.isRow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isBack(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.isOneLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.inFlow(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Layout.alignOf(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Layout.stretches(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #1
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #1
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #1
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #0
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #0
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #1
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #2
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
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #1
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #2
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
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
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
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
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
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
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
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #1
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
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
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #2
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #2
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
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #0
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #2
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #0
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare void @nish.Store$$Control.constructor(%struct.Store$$Control* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Control.node(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Control.computedI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Control.computedF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Control.computedBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Control.computedStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Control.spareText(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Control.act(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Control.effect(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Control.handler(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Control.mine(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Control.repoint(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxI32(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxF64(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxBool(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.setCtxStr(%struct.Store$$Control* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Control* noundef nonnull align 8 dereferenceable(40)) #0
declare noundef zeroext i1 @nish.Store$$Control.updateText(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Control.update(%struct.Store$$Control* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.Looks.constructor(%struct.Looks* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Store$$Control* noundef nonnull align 8 dereferenceable(96), %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8)) #1
declare void @nish.Control.constructor(%struct.Control* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Signal$$Theme* noundef nonnull align 8 dereferenceable(8), %struct.NodeStates* noundef align 8, %struct.Signal$bool* noundef align 8, %struct.Slide* noundef align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Control.isOn(%struct.Control* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Slide.constructor(%struct.Slide* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Signal$f64* noundef nonnull align 8 dereferenceable(8), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef) #1
declare noundef double @nish.Slide.near(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #2
declare noundef double @nish.Slide.share(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #0
declare void @nish.Slide.by(%struct.Slide* noundef nonnull readonly align 8 dereferenceable(56) nocapture, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Control$i32.make(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Control$i32.update(%struct.Cells$$Control$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Control$f64.make(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Control$f64.update(%struct.Cells$$Control$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Control$bool.make(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Control* noundef nonnull align 8 dereferenceable(40), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Control$bool.update(%struct.Cells$$Control$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1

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

define internal noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @rows(%struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, i32 noundef %n) #0 {
entry:
  %page.addr = alloca %struct.UiNode*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %ui)
  store %struct.UiNode* %0, %struct.UiNode** %page.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %ui)
  %5 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %4, i32 20)
  %6 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %3, %struct.UiNode* %5)
  br label %for.inc

for.inc:
  %7 = load i32, i32* %i.addr, align 4
  %8 = add nsw i32 %7, 1
  store i32 %8, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %9 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  ret %struct.UiNode* %9
}

define internal void @press(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture %input, i32 noundef %key) #0 {
entry:
  call void @nish.Input.key(%struct.Input* %input, i32 %key, i32 0, i32 0, i32 1)
  %0 = getelementptr inbounds %struct.Input, %struct.Input* %input, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 1
  %3 = load %struct.Dirty*, %struct.Dirty** %2, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %3)
  ret void
}

define internal noundef nonnull align 8 i8* @at(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %s, i32 0, i32 1
  %1 = load %struct.Signal$f64*, %struct.Signal$f64** %0, align 8, !tbaa !11
  %2 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %1)
  %3 = call i8* @nish_str_from_f64(double %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %s, i32 0, i32 2
  %6 = load %struct.Signal$f64*, %struct.Signal$f64** %5, align 8, !tbaa !12
  %7 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %6)
  %8 = call i8* @nish_str_from_f64(double %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  ret i8* %9
}

define internal void @wheels(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @rows(%struct.Ui* %5, i32 20)
  store %struct.UiNode* %6, %struct.UiNode** %page.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %9 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %7, %struct.UiNode* %8)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %11 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %10, i32 0, i32 0
  %12 = load %struct.UiNode*, %struct.UiNode** %11, align 8, !tbaa !13
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 100)
  %14 = call i8* @nish_alloc_struct(i64 104)
  %15 = bitcast i8* %14 to %struct.Input*
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %15, %struct.Ui* %16)
  store %struct.Input* %15, %struct.Input** %input.addr, align 8
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = getelementptr inbounds %struct.Ui, %struct.Ui* %17, i32 0, i32 1
  %19 = load %struct.Dirty*, %struct.Dirty** %18, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %19)
  %20 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %21 = call double @nish.Scroll.endX(%struct.Scroll* %20)
  %22 = call i8* @nish_str_from_f64(double %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %24 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %25 = call double @nish.Scroll.endY(%struct.Scroll* %24)
  %26 = call i8* @nish_str_from_f64(double %25)
  %27 = call i8* @nish_str_concat(i8* %23, i8* %26)
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.1 to i8*), i8* %27, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %29 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %30 = call double @nish.UiNode.w(%struct.UiNode* %29)
  %31 = fcmp oeq double %30, 0x4069000000000000
  %32 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.3 to i8*), i1 %31)
  %33 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %33, double 0x4024000000000000, double 0x4024000000000000)
  %34 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %34, double 0x0000000000000000, double 0x4049000000000000)
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %37)
  %38 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @at(%struct.Scroll* %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  %42 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.4 to i8*), i8* %41, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %43 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %44 = call double @nish.UiNode.y(%struct.UiNode* %43)
  %45 = fneg double 0x4049000000000000
  %46 = fcmp oeq double %44, %45
  %47 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.6 to i8*), i1 %46)
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %49 = getelementptr inbounds %struct.Ui, %struct.Ui* %48, i32 0, i32 1
  %50 = load %struct.Dirty*, %struct.Dirty** %49, align 8, !tbaa !9
  %51 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %50, i32 0, i32 2
  %52 = load %struct.nish_array*, %struct.nish_array** %51, align 8, !tbaa !15
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !19, !noalias !20, !tbaa !24
  %55 = trunc i64 %54 to i32
  %56 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.7 to i8*), i32 %55, i32 0)
  %57 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %58 = fneg double 0x408F400000000000
  call void @nish.Input.wheel(%struct.Input* %57, double 0x0000000000000000, double %58)
  %59 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @at(%struct.Scroll* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  %63 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.8 to i8*), i8* %62, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %64 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %65 = getelementptr inbounds %struct.Ui, %struct.Ui* %64, i32 0, i32 1
  %66 = load %struct.Dirty*, %struct.Dirty** %65, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %66)
  %67 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %68 = getelementptr inbounds %struct.Ui, %struct.Ui* %67, i32 0, i32 1
  %69 = load %struct.Dirty*, %struct.Dirty** %68, align 8, !tbaa !9
  %70 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %69, i32 0, i32 13
  store i1 false, i1* %70, align 1, !tbaa !25
  %71 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %72 = fneg double 0x4024000000000000
  call void @nish.Input.wheel(%struct.Input* %71, double 0x0000000000000000, double %72)
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = getelementptr inbounds %struct.Ui, %struct.Ui* %73, i32 0, i32 1
  %75 = load %struct.Dirty*, %struct.Dirty** %74, align 8, !tbaa !9
  %76 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %75, i32 0, i32 13
  %77 = load i1, i1* %76, align 1, !tbaa !25
  %78 = xor i1 %77, true
  %79 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.10 to i8*), i1 %78)
  %80 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %80, double 0x0000000000000000, double 0x7E37E43C8800759C)
  %81 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @at(%struct.Scroll* %81)
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.11 to i8*), i8* %84, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = getelementptr inbounds %struct.Ui, %struct.Ui* %86, i32 0, i32 1
  %88 = load %struct.Dirty*, %struct.Dirty** %87, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %88)
  %89 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %90 = getelementptr inbounds %struct.Ui, %struct.Ui* %89, i32 0, i32 1
  %91 = load %struct.Dirty*, %struct.Dirty** %90, align 8, !tbaa !9
  %92 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %91, i32 0, i32 13
  store i1 false, i1* %92, align 1, !tbaa !25
  %93 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %93, double 0x0000000000000000, double 0x4024000000000000)
  %94 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %95 = getelementptr inbounds %struct.Ui, %struct.Ui* %94, i32 0, i32 1
  %96 = load %struct.Dirty*, %struct.Dirty** %95, align 8, !tbaa !9
  %97 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %96, i32 0, i32 13
  %98 = load i1, i1* %97, align 1, !tbaa !25
  %99 = xor i1 %98, true
  %100 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.12 to i8*), i1 %99)
  %101 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %101, double 0xFFF8000000000000, double 0xFFF8000000000000)
  %102 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @at(%struct.Scroll* %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.13 to i8*), i8* %105, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = fneg double 0x4059000000000000
  %109 = call i1 @nish.Scroll.by(%struct.Scroll* %107, double 0x0000000000000000, double %108)
  br i1 %109, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %110 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %111 = call i1 @nish.Scroll.by(%struct.Scroll* %110, double 0x4014000000000000, double 0x0000000000000000)
  %112 = xor i1 %111, true
  br label %land.end.1

land.end.1:
  %113 = phi i1 [ false, %entry ], [ %112, %land.rhs.1 ]
  br i1 %113, label %land.rhs, label %land.end

land.rhs:
  %114 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %115 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %114, i32 0, i32 2
  %116 = load %struct.Signal$f64*, %struct.Signal$f64** %115, align 8, !tbaa !12
  %117 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %116)
  %118 = fcmp oeq double %117, 0x4069000000000000
  br label %land.end

land.end:
  %119 = phi i1 [ false, %land.end.1 ], [ %118, %land.rhs ]
  %120 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.14 to i8*), i1 %119)
  ret void
}

define internal void @writes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @rows(%struct.Ui* %5, i32 20)
  store %struct.UiNode* %6, %struct.UiNode** %page.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %9 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %7, %struct.UiNode* %8)
  store %struct.Scroll* %9, %struct.Scroll** %s.addr, align 8
  %10 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %11 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %10, i32 0, i32 0
  %12 = load %struct.UiNode*, %struct.UiNode** %11, align 8, !tbaa !13
  %13 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %12, i32 100)
  %14 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %15 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %14, i32 0, i32 2
  %16 = load %struct.Signal$f64*, %struct.Signal$f64** %15, align 8, !tbaa !12
  %17 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %16, double 0x405E000000000000)
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = getelementptr inbounds %struct.Ui, %struct.Ui* %18, i32 0, i32 1
  %20 = load %struct.Dirty*, %struct.Dirty** %19, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %20)
  %21 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %22 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %21, i32 0, i32 2
  %23 = load %struct.Signal$f64*, %struct.Signal$f64** %22, align 8, !tbaa !12
  %24 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %23)
  %25 = fcmp oeq double %24, 0x405E000000000000
  br i1 %25, label %land.rhs, label %land.end

land.rhs:
  %26 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %27 = call double @nish.UiNode.y(%struct.UiNode* %26)
  %28 = fneg double 0x405E000000000000
  %29 = fcmp oeq double %27, %28
  br label %land.end

land.end:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs ]
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.15 to i8*), i1 %30)
  %32 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %33 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %32, i32 0, i32 2
  %34 = load %struct.Signal$f64*, %struct.Signal$f64** %33, align 8, !tbaa !12
  %35 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %34, double 0x7E37E43C8800759C)
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = getelementptr inbounds %struct.Ui, %struct.Ui* %36, i32 0, i32 1
  %38 = load %struct.Dirty*, %struct.Dirty** %37, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %38)
  %39 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %40 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %39, i32 0, i32 2
  %41 = load %struct.Signal$f64*, %struct.Signal$f64** %40, align 8, !tbaa !12
  %42 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %41)
  %43 = fcmp oeq double %42, 0x4072C00000000000
  br i1 %43, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %44 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %45 = call double @nish.UiNode.y(%struct.UiNode* %44)
  %46 = fneg double 0x4072C00000000000
  %47 = fcmp oeq double %45, %46
  br label %land.end.1

land.end.1:
  %48 = phi i1 [ false, %land.end ], [ %47, %land.rhs.1 ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.16 to i8*), i1 %48)
  %50 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %51 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %50, i32 0, i32 2
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %51, align 8, !tbaa !12
  %53 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %52, double 0xFFF8000000000000)
  %54 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %55 = getelementptr inbounds %struct.Ui, %struct.Ui* %54, i32 0, i32 1
  %56 = load %struct.Dirty*, %struct.Dirty** %55, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %56)
  %57 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %58 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %57, i32 0, i32 2
  %59 = load %struct.Signal$f64*, %struct.Signal$f64** %58, align 8, !tbaa !12
  %60 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %59)
  %61 = fcmp oeq double %60, 0x0000000000000000
  br i1 %61, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %62 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %63 = call double @nish.UiNode.y(%struct.UiNode* %62)
  %64 = fcmp oeq double %63, 0x0000000000000000
  br label %land.end.2

land.end.2:
  %65 = phi i1 [ false, %land.end.1 ], [ %64, %land.rhs.2 ]
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.17 to i8*), i1 %65)
  %67 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %68 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %67, i32 0, i32 1
  %69 = load %struct.Signal$f64*, %struct.Signal$f64** %68, align 8, !tbaa !11
  %70 = fneg double 0x4014000000000000
  %71 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %69, double %70)
  %72 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %73 = getelementptr inbounds %struct.Ui, %struct.Ui* %72, i32 0, i32 1
  %74 = load %struct.Dirty*, %struct.Dirty** %73, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %74)
  %75 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %76 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %75, i32 0, i32 1
  %77 = load %struct.Signal$f64*, %struct.Signal$f64** %76, align 8, !tbaa !11
  %78 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %77)
  %79 = fcmp oeq double %78, 0x0000000000000000
  br i1 %79, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %80 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %81 = call double @nish.UiNode.x(%struct.UiNode* %80)
  %82 = fcmp oeq double %81, 0x0000000000000000
  br label %land.end.3

land.end.3:
  %83 = phi i1 [ false, %land.end.2 ], [ %82, %land.rhs.3 ]
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.18 to i8*), i1 %83)
  %85 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %86 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %85, i32 0, i32 2
  %87 = load %struct.Signal$f64*, %struct.Signal$f64** %86, align 8, !tbaa !12
  %88 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %87, double 0x407F400000000000)
  %89 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %90 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %91 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %90)
  %92 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %91, i32 400)
  %93 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %89, %struct.UiNode* %92)
  %94 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %95 = getelementptr inbounds %struct.Ui, %struct.Ui* %94, i32 0, i32 1
  %96 = load %struct.Dirty*, %struct.Dirty** %95, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %96)
  %97 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %98 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %97, i32 0, i32 2
  %99 = load %struct.Signal$f64*, %struct.Signal$f64** %98, align 8, !tbaa !12
  %100 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %99)
  %101 = fcmp oeq double %100, 0x407F400000000000
  br i1 %101, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %102 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %103 = call double @nish.Scroll.endY(%struct.Scroll* %102)
  %104 = fcmp oeq double %103, 0x4085E00000000000
  br label %land.end.4

land.end.4:
  %105 = phi i1 [ false, %land.end.3 ], [ %104, %land.rhs.4 ]
  %106 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.19 to i8*), i1 %105)
  %107 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %108 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %107, i32 0, i32 2
  %109 = load %struct.Signal$f64*, %struct.Signal$f64** %108, align 8, !tbaa !12
  %110 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %109, double 0x4085E00000000000)
  %111 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %112 = getelementptr inbounds %struct.Ui, %struct.Ui* %111, i32 0, i32 1
  %113 = load %struct.Dirty*, %struct.Dirty** %112, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %113)
  %114 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %115 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %114, i32 150)
  %116 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %117 = getelementptr inbounds %struct.Ui, %struct.Ui* %116, i32 0, i32 1
  %118 = load %struct.Dirty*, %struct.Dirty** %117, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %118)
  %119 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %120 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %119, i32 0, i32 2
  %121 = load %struct.Signal$f64*, %struct.Signal$f64** %120, align 8, !tbaa !12
  %122 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %121)
  %123 = fcmp oeq double %122, 0x4049000000000000
  br i1 %123, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %124 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %125 = call double @nish.UiNode.y(%struct.UiNode* %124)
  %126 = fneg double 0x4049000000000000
  %127 = fcmp oeq double %125, %126
  br label %land.end.5

land.end.5:
  %128 = phi i1 [ false, %land.end.4 ], [ %127, %land.rhs.5 ]
  %129 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.20 to i8*), i1 %128)
  %130 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %131 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %130, i32 0, i32 0
  %132 = load %struct.UiNode*, %struct.UiNode** %131, align 8, !tbaa !13
  %133 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %132, i32 0)
  %134 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %135 = getelementptr inbounds %struct.Ui, %struct.Ui* %134, i32 0, i32 1
  %136 = load %struct.Dirty*, %struct.Dirty** %135, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %136)
  %137 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %138 = call double @nish.Scroll.endY(%struct.Scroll* %137)
  %139 = fcmp oeq double %138, 0x0000000000000000
  br i1 %139, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %140 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %141 = call i1 @nish.Scroll.by(%struct.Scroll* %140, double 0x0000000000000000, double 0x4024000000000000)
  %142 = xor i1 %141, true
  br label %land.end.6

land.end.6:
  %143 = phi i1 [ false, %land.end.5 ], [ %142, %land.rhs.6 ]
  %144 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [54 x i8] }* @.str.21 to i8*), i1 %143)
  %145 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %146 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %145, i32 0, i32 0
  %147 = load %struct.UiNode*, %struct.UiNode** %146, align 8, !tbaa !13
  %148 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %147, i32 100)
  %149 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %150 = getelementptr inbounds %struct.Ui, %struct.Ui* %149, i32 0, i32 1
  %151 = load %struct.Dirty*, %struct.Dirty** %150, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %151)
  %152 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %153 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %152, i32 0, i32 2
  %154 = load %struct.Signal$f64*, %struct.Signal$f64** %153, align 8, !tbaa !12
  %155 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %154)
  %156 = fcmp oeq double %155, 0x4049000000000000
  br i1 %156, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %157 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %158 = call double @nish.Scroll.endY(%struct.Scroll* %157)
  %159 = fcmp oeq double %158, 0x4049000000000000
  br label %land.end.7

land.end.7:
  %160 = phi i1 [ false, %land.end.6 ], [ %159, %land.rhs.7 ]
  %161 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.22 to i8*), i1 %160)
  %162 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %163 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %162, i32 80)
  %164 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %165 = getelementptr inbounds %struct.Ui, %struct.Ui* %164, i32 0, i32 1
  %166 = load %struct.Dirty*, %struct.Dirty** %165, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %166)
  %167 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %168 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %167, i32 0, i32 2
  %169 = load %struct.Signal$f64*, %struct.Signal$f64** %168, align 8, !tbaa !12
  %170 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %169)
  %171 = fcmp oeq double %170, 0x0000000000000000
  br i1 %171, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %172 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %173 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %172, i32 0, i32 5
  %174 = load %struct.Axis*, %struct.Axis** %173, align 8, !tbaa !26
  %175 = getelementptr inbounds %struct.Axis, %struct.Axis* %174, i32 0, i32 1
  %176 = load %struct.UiNode*, %struct.UiNode** %175, align 8, !tbaa !28
  %177 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %176, i32 0, i32 9
  %178 = load double, double* %177, align 8, !tbaa !30
  %179 = fcmp oeq double %178, 0x0000000000000000
  br label %land.end.8

land.end.8:
  %180 = phi i1 [ false, %land.end.7 ], [ %179, %land.rhs.8 ]
  %181 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.23 to i8*), i1 %180)
  ret void
}

define internal void @keys(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @rows(%struct.Ui* %5, i32 20)
  %7 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %6, i32 500)
  store %struct.UiNode* %7, %struct.UiNode** %page.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %10 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %8, %struct.UiNode* %9)
  store %struct.Scroll* %10, %struct.Scroll** %s.addr, align 8
  %11 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %12 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %11, i32 0, i32 0
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !13
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 100)
  %15 = call i8* @nish_alloc_struct(i64 104)
  %16 = bitcast i8* %15 to %struct.Input*
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %16, %struct.Ui* %17)
  store %struct.Input* %16, %struct.Input** %input.addr, align 8
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = getelementptr inbounds %struct.Ui, %struct.Ui* %18, i32 0, i32 1
  %20 = load %struct.Dirty*, %struct.Dirty** %19, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %20)
  %21 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %22 = getelementptr inbounds %struct.Input, %struct.Input* %21, i32 0, i32 2
  %23 = load %struct.Focus*, %struct.Focus** %22, align 8, !tbaa !31
  %24 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %25 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %24, i32 0, i32 0
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !13
  %27 = call i1 @nish.Focus.focus(%struct.Focus* %23, %struct.UiNode* %26)
  %28 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %28, i32 3)
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %29, i32 4)
  %30 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @at(%struct.Scroll* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.24 to i8*), i8* %33, i8* bitcast ({ i64, [6 x i8] }* @.str.25 to i8*))
  %35 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %35, i32 2)
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %36, i32 5)
  %37 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @at(%struct.Scroll* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.26 to i8*), i8* %40, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %42, i32 29)
  %43 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @at(%struct.Scroll* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.27 to i8*), i8* %46, i8* bitcast ({ i64, [7 x i8] }* @.str.28 to i8*))
  %48 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %48, i32 28)
  %49 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @at(%struct.Scroll* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  %53 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.29 to i8*), i8* %52, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %54 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %54, i32 27)
  %55 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %56 = call i64 @nish_arena_mark()
  %57 = call i8* @at(%struct.Scroll* %55)
  %58 = call i8* @nish_arena_keep(i64 %56, i8* %57)
  %59 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.30 to i8*), i8* %58, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %60 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %60, i32 26)
  %61 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @at(%struct.Scroll* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.31 to i8*), i8* %64, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %66 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.key(%struct.Input* %66, i32 3, i32 0, i32 4, i32 1)
  %67 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @at(%struct.Scroll* %67)
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  %71 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.32 to i8*), i8* %70, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %72 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %73 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %72, i32 100)
  %74 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %75 = getelementptr inbounds %struct.Ui, %struct.Ui* %74, i32 0, i32 1
  %76 = load %struct.Dirty*, %struct.Dirty** %75, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %76)
  %77 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %77, i32 29)
  %78 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @at(%struct.Scroll* %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.33 to i8*), i8* %81, i8* bitcast ({ i64, [6 x i8] }* @.str.34 to i8*))
  ret void
}

define internal void @thumbs(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %thumb.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @rows(%struct.Ui* %6, i32 20)
  %8 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %5, %struct.UiNode* %7)
  store %struct.Scroll* %8, %struct.Scroll** %s.addr, align 8
  %9 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %10 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %9, i32 0, i32 0
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !13
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 100)
  %13 = call i8* @nish_alloc_struct(i64 104)
  %14 = bitcast i8* %13 to %struct.Input*
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %14, %struct.Ui* %15)
  store %struct.Input* %14, %struct.Input** %input.addr, align 8
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = getelementptr inbounds %struct.Ui, %struct.Ui* %16, i32 0, i32 1
  %18 = load %struct.Dirty*, %struct.Dirty** %17, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %18)
  %19 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %20 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %19, i32 0, i32 5
  %21 = load %struct.Axis*, %struct.Axis** %20, align 8, !tbaa !26
  %22 = getelementptr inbounds %struct.Axis, %struct.Axis* %21, i32 0, i32 1
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !28
  store %struct.UiNode* %23, %struct.UiNode** %thumb.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %25 = call double @nish.UiNode.y(%struct.UiNode* %24)
  %26 = call i8* @nish_str_from_f64(double %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %28 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %29 = call double @nish.UiNode.h(%struct.UiNode* %28)
  %30 = call i8* @nish_str_from_f64(double %29)
  %31 = call i8* @nish_str_concat(i8* %27, i8* %30)
  %32 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.35 to i8*), i8* %31, i8* bitcast ({ i64, [5 x i8] }* @.str.37 to i8*))
  %33 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %34 = call double @nish.UiNode.x(%struct.UiNode* %33)
  %35 = call i8* @nish_str_from_f64(double %34)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %37 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %38 = call double @nish.UiNode.w(%struct.UiNode* %37)
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %36, i8* %39)
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.38 to i8*), i8* %40, i8* bitcast ({ i64, [6 x i8] }* @.str.39 to i8*))
  %42 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %43 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %42, i32 0, i32 4
  %44 = load %struct.Axis*, %struct.Axis** %43, align 8, !tbaa !32
  %45 = getelementptr inbounds %struct.Axis, %struct.Axis* %44, i32 0, i32 1
  %46 = load %struct.UiNode*, %struct.UiNode** %45, align 8, !tbaa !28
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 9
  %48 = load double, double* %47, align 8, !tbaa !30
  %49 = fcmp oeq double %48, 0x0000000000000000
  %50 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.40 to i8*), i1 %49)
  %51 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %52 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %51, i32 0, i32 2
  %53 = load %struct.Signal$f64*, %struct.Signal$f64** %52, align 8, !tbaa !12
  %54 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %53, double 0x4072C00000000000)
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = getelementptr inbounds %struct.Ui, %struct.Ui* %55, i32 0, i32 1
  %57 = load %struct.Dirty*, %struct.Dirty** %56, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %57)
  %58 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %59 = call double @nish.UiNode.y(%struct.UiNode* %58)
  %60 = fcmp oeq double %59, 0x4052C00000000000
  %61 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.41 to i8*), i1 %60)
  %62 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %62, double 0x4068600000000000, double 0x4054000000000000)
  %63 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.press(%struct.Input* %63, double 0x4068600000000000, double 0x4054000000000000)
  %64 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %64, double 0x4068600000000000, double 0x404B800000000000)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = getelementptr inbounds %struct.Ui, %struct.Ui* %65, i32 0, i32 1
  %67 = load %struct.Dirty*, %struct.Dirty** %66, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %67)
  %68 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %69 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %68, i32 0, i32 2
  %70 = load %struct.Signal$f64*, %struct.Signal$f64** %69, align 8, !tbaa !12
  %71 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %70)
  %72 = fcmp oeq double %71, 0x4069000000000000
  br i1 %72, label %land.rhs, label %land.end

land.rhs:
  %73 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %74 = call double @nish.UiNode.y(%struct.UiNode* %73)
  %75 = fcmp oeq double %74, 0x4049000000000000
  br label %land.end

land.end:
  %76 = phi i1 [ false, %entry ], [ %75, %land.rhs ]
  %77 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.42 to i8*), i1 %76)
  %78 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %79 = fneg double 0x407F400000000000
  call void @nish.Input.move(%struct.Input* %78, double 0x4049000000000000, double %79)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = getelementptr inbounds %struct.Ui, %struct.Ui* %80, i32 0, i32 1
  %82 = load %struct.Dirty*, %struct.Dirty** %81, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %82)
  %83 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %84 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %83, i32 0, i32 2
  %85 = load %struct.Signal$f64*, %struct.Signal$f64** %84, align 8, !tbaa !12
  %86 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %85)
  %87 = fcmp oeq double %86, 0x0000000000000000
  br i1 %87, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %88 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %89 = call double @nish.UiNode.y(%struct.UiNode* %88)
  %90 = fcmp oeq double %89, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %91 = phi i1 [ false, %land.end ], [ %90, %land.rhs.1 ]
  %92 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.43 to i8*), i1 %91)
  %93 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %94 = fneg double 0x407F400000000000
  call void @nish.Input.release(%struct.Input* %93, double 0x4049000000000000, double %94)
  %95 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %95, double 0x4068600000000000, double 0x4056800000000000)
  %96 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %97 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %96, i32 0, i32 2
  %98 = load %struct.Signal$f64*, %struct.Signal$f64** %97, align 8, !tbaa !12
  %99 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %98)
  %100 = fcmp oeq double %99, 0x0000000000000000
  %101 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.44 to i8*), i1 %100)
  %102 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %103 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %102, i32 0, i32 3
  %104 = load %struct.UiNode*, %struct.UiNode** %103, align 8, !tbaa !33
  %105 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %104, i32 1000000)
  %106 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %107 = getelementptr inbounds %struct.Ui, %struct.Ui* %106, i32 0, i32 1
  %108 = load %struct.Dirty*, %struct.Dirty** %107, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %108)
  %109 = load %struct.UiNode*, %struct.UiNode** %thumb.addr, align 8
  %110 = call double @nish.UiNode.h(%struct.UiNode* %109)
  %111 = fcmp oeq double %110, 0x4038000000000000
  %112 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [54 x i8] }* @.str.45 to i8*), i1 %111)
  ret void
}

define internal void @nested(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %inner.addr = alloca %struct.Scroll*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @rows(%struct.Ui* %6, i32 5)
  %8 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %5, %struct.UiNode* %7)
  store %struct.Scroll* %8, %struct.Scroll** %inner.addr, align 8
  %9 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %10 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %9, i32 0, i32 0
  %11 = load %struct.UiNode*, %struct.UiNode** %10, align 8, !tbaa !13
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 60)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %16 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %15, i32 0, i32 0
  %17 = load %struct.UiNode*, %struct.UiNode** %16, align 8, !tbaa !13
  %18 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %17)
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %20 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %19)
  %21 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %20, i32 200)
  %22 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %18, %struct.UiNode* %21)
  store %struct.UiNode* %22, %struct.UiNode** %page.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %25 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %23, %struct.UiNode* %24)
  store %struct.Scroll* %25, %struct.Scroll** %outer.addr, align 8
  %26 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %27 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %26, i32 0, i32 0
  %28 = load %struct.UiNode*, %struct.UiNode** %27, align 8, !tbaa !13
  %29 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %28, i32 100)
  %30 = call i8* @nish_alloc_struct(i64 104)
  %31 = bitcast i8* %30 to %struct.Input*
  %32 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %31, %struct.Ui* %32)
  store %struct.Input* %31, %struct.Input** %input.addr, align 8
  %33 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %34 = getelementptr inbounds %struct.Ui, %struct.Ui* %33, i32 0, i32 1
  %35 = load %struct.Dirty*, %struct.Dirty** %34, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %35)
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %36, double 0x4024000000000000, double 0x4024000000000000)
  %37 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %37, double 0x0000000000000000, double 0x403E000000000000)
  %38 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %39 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %38, i32 0, i32 2
  %40 = load %struct.Signal$f64*, %struct.Signal$f64** %39, align 8, !tbaa !12
  %41 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %40)
  %42 = call i8* @nish_str_from_f64(double %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %44 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !12
  %47 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %46)
  %48 = call i8* @nish_str_from_f64(double %47)
  %49 = call i8* @nish_str_concat(i8* %43, i8* %48)
  %50 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.46 to i8*), i8* %49, i8* bitcast ({ i64, [5 x i8] }* @.str.47 to i8*))
  %51 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %51, double 0x0000000000000000, double 0x403E000000000000)
  %52 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !12
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  %56 = call i8* @nish_str_from_f64(double %55)
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %58 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %59 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %58, i32 0, i32 2
  %60 = load %struct.Signal$f64*, %struct.Signal$f64** %59, align 8, !tbaa !12
  %61 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %60)
  %62 = call i8* @nish_str_from_f64(double %61)
  %63 = call i8* @nish_str_concat(i8* %57, i8* %62)
  %64 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.48 to i8*), i8* %63, i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*))
  %65 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %65, double 0x0000000000000000, double 0x403E000000000000)
  %66 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %67 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %66, i32 0, i32 2
  %68 = load %struct.Signal$f64*, %struct.Signal$f64** %67, align 8, !tbaa !12
  %69 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %68)
  %70 = call i8* @nish_str_from_f64(double %69)
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %72 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %73 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %72, i32 0, i32 2
  %74 = load %struct.Signal$f64*, %struct.Signal$f64** %73, align 8, !tbaa !12
  %75 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %74)
  %76 = call i8* @nish_str_from_f64(double %75)
  %77 = call i8* @nish_str_concat(i8* %71, i8* %76)
  %78 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.50 to i8*), i8* %77, i8* bitcast ({ i64, [6 x i8] }* @.str.51 to i8*))
  %79 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %80 = fneg double 0x403E000000000000
  call void @nish.Input.wheel(%struct.Input* %79, double 0x0000000000000000, double %80)
  %81 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %82 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %81, i32 0, i32 2
  %83 = load %struct.Signal$f64*, %struct.Signal$f64** %82, align 8, !tbaa !12
  %84 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %83)
  %85 = call i8* @nish_str_from_f64(double %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %87 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %88 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %87, i32 0, i32 2
  %89 = load %struct.Signal$f64*, %struct.Signal$f64** %88, align 8, !tbaa !12
  %90 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %89)
  %91 = call i8* @nish_str_from_f64(double %90)
  %92 = call i8* @nish_str_concat(i8* %86, i8* %91)
  %93 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.52 to i8*), i8* %92, i8* bitcast ({ i64, [6 x i8] }* @.str.53 to i8*))
  %94 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %95 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %94, i32 0, i32 2
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %95, align 8, !tbaa !12
  %97 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %96, double 0x0000000000000000)
  %98 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %99 = getelementptr inbounds %struct.Ui, %struct.Ui* %98, i32 0, i32 1
  %100 = load %struct.Dirty*, %struct.Dirty** %99, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %100)
  %101 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %102 = getelementptr inbounds %struct.Input, %struct.Input* %101, i32 0, i32 2
  %103 = load %struct.Focus*, %struct.Focus** %102, align 8, !tbaa !31
  %104 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %105 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %104, i32 0, i32 0
  %106 = load %struct.UiNode*, %struct.UiNode** %105, align 8, !tbaa !13
  %107 = call i1 @nish.Focus.focus(%struct.Focus* %103, %struct.UiNode* %106)
  %108 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %108, i32 27)
  %109 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %110 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %109, i32 0, i32 2
  %111 = load %struct.Signal$f64*, %struct.Signal$f64** %110, align 8, !tbaa !12
  %112 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %111)
  %113 = call i8* @nish_str_from_f64(double %112)
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %115 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %116 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %115, i32 0, i32 2
  %117 = load %struct.Signal$f64*, %struct.Signal$f64** %116, align 8, !tbaa !12
  %118 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %117)
  %119 = call i8* @nish_str_from_f64(double %118)
  %120 = call i8* @nish_str_concat(i8* %114, i8* %119)
  %121 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.54 to i8*), i8* %120, i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*))
  %122 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %122, i32 27)
  %123 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %124 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %123, i32 0, i32 2
  %125 = load %struct.Signal$f64*, %struct.Signal$f64** %124, align 8, !tbaa !12
  %126 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %125)
  %127 = call i8* @nish_str_from_f64(double %126)
  %128 = call i8* @nish_str_concat(i8* %127, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %129 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %130 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %129, i32 0, i32 2
  %131 = load %struct.Signal$f64*, %struct.Signal$f64** %130, align 8, !tbaa !12
  %132 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %131)
  %133 = call i8* @nish_str_from_f64(double %132)
  %134 = call i8* @nish_str_concat(i8* %128, i8* %133)
  %135 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.55 to i8*), i8* %134, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*))
  ret void
}

define internal void @reveals(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %far.addr = alloca %struct.UiNode*, align 8
  %inner.addr = alloca %struct.Scroll*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %outer.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %6, i32 20)
  %8 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %7, i32 0)
  store %struct.UiNode* %8, %struct.UiNode** %far.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %10)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %12)
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 100)
  %15 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %11, %struct.UiNode* %14)
  %16 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %17 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %16)
  %18 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %9, %struct.UiNode* %17)
  store %struct.Scroll* %18, %struct.Scroll** %inner.addr, align 8
  %19 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %20 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %19, i32 0, i32 0
  %21 = load %struct.UiNode*, %struct.UiNode** %20, align 8, !tbaa !13
  %22 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %21, i32 60)
  %23 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %22, i32 -1)
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %25 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %24)
  %26 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %27 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %26)
  %28 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %27, i32 150)
  %29 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %25, %struct.UiNode* %28)
  %30 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %31 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %30, i32 0, i32 0
  %32 = load %struct.UiNode*, %struct.UiNode** %31, align 8, !tbaa !13
  %33 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %32)
  %34 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %35 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %34)
  %36 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %35, i32 200)
  %37 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %33, %struct.UiNode* %36)
  store %struct.UiNode* %37, %struct.UiNode** %page.addr, align 8
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %40 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %38, %struct.UiNode* %39)
  store %struct.Scroll* %40, %struct.Scroll** %outer.addr, align 8
  %41 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %42 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %41, i32 0, i32 0
  %43 = load %struct.UiNode*, %struct.UiNode** %42, align 8, !tbaa !13
  %44 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %43, i32 100)
  %45 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %44, i32 -1)
  %46 = call i8* @nish_alloc_struct(i64 104)
  %47 = bitcast i8* %46 to %struct.Input*
  %48 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %47, %struct.Ui* %48)
  store %struct.Input* %47, %struct.Input** %input.addr, align 8
  %49 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %50 = getelementptr inbounds %struct.Ui, %struct.Ui* %49, i32 0, i32 1
  %51 = load %struct.Dirty*, %struct.Dirty** %50, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %51)
  %52 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %52, i32 10)
  %53 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %54 = getelementptr inbounds %struct.Input, %struct.Input* %53, i32 0, i32 2
  %55 = load %struct.Focus*, %struct.Focus** %54, align 8, !tbaa !31
  %56 = call %struct.UiNode* @nish.Focus.node(%struct.Focus* %55)
  %57 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %58 = call i1 @nish.isNode(%struct.UiNode* %56, %struct.UiNode* %57)
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.57 to i8*), i1 %58)
  %60 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %61 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %60, i32 0, i32 2
  %62 = load %struct.Signal$f64*, %struct.Signal$f64** %61, align 8, !tbaa !12
  %63 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %62)
  %64 = call i8* @nish_str_from_f64(double %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %66 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %67 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %66, i32 0, i32 2
  %68 = load %struct.Signal$f64*, %struct.Signal$f64** %67, align 8, !tbaa !12
  %69 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %68)
  %70 = call i8* @nish_str_from_f64(double %69)
  %71 = call i8* @nish_str_concat(i8* %65, i8* %70)
  %72 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.58 to i8*), i8* %71, i8* bitcast ({ i64, [7 x i8] }* @.str.59 to i8*))
  %73 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %74 = call double @nish.UiNode.y(%struct.UiNode* %73)
  %75 = call i8* @nish_str_from_f64(double %74)
  %76 = call i8* @nish_str_concat(i8* %75, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %77 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %78 = call double @nish.UiNode.h(%struct.UiNode* %77)
  %79 = call i8* @nish_str_from_f64(double %78)
  %80 = call i8* @nish_str_concat(i8* %76, i8* %79)
  %81 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.60 to i8*), i8* %80, i8* bitcast ({ i64, [6 x i8] }* @.str.61 to i8*))
  %82 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %83 = getelementptr inbounds %struct.Ui, %struct.Ui* %82, i32 0, i32 1
  %84 = load %struct.Dirty*, %struct.Dirty** %83, align 8, !tbaa !9
  %85 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %84, i32 0, i32 13
  store i1 false, i1* %85, align 1, !tbaa !25
  %86 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %87 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  call void @nish.Ui.reveal(%struct.Ui* %86, %struct.UiNode* %87)
  %88 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %89 = getelementptr inbounds %struct.Ui, %struct.Ui* %88, i32 0, i32 1
  %90 = load %struct.Dirty*, %struct.Dirty** %89, align 8, !tbaa !9
  %91 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %90, i32 0, i32 13
  %92 = load i1, i1* %91, align 1, !tbaa !25
  %93 = xor i1 %92, true
  %94 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.62 to i8*), i1 %93)
  %95 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  call void @nish.Scroll.show(%struct.Scroll* %95, double 0x0000000000000000, double 0x0000000000000000, double 0x4069000000000000, double 0x408F400000000000)
  %96 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %97 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %96, i32 0, i32 2
  %98 = load %struct.Signal$f64*, %struct.Signal$f64** %97, align 8, !tbaa !12
  %99 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %98)
  %100 = fcmp oeq double %99, 0x405B800000000000
  %101 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.63 to i8*), i1 %100)
  %102 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  call void @nish.Scroll.show(%struct.Scroll* %102, double 0x0000000000000000, double 0x4034000000000000, double 0x4069000000000000, double 0x4069000000000000)
  %103 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %104 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %103, i32 0, i32 2
  %105 = load %struct.Signal$f64*, %struct.Signal$f64** %104, align 8, !tbaa !12
  %106 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %105)
  %107 = fcmp oeq double %106, 0x405B800000000000
  %108 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.64 to i8*), i1 %107)
  %109 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  call void @nish.Scroll.show(%struct.Scroll* %109, double 0x0000000000000000, double 0x4072C00000000000, double 0x4069000000000000, double 0x4069000000000000)
  %110 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %111 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %110, i32 0, i32 2
  %112 = load %struct.Signal$f64*, %struct.Signal$f64** %111, align 8, !tbaa !12
  %113 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %112)
  %114 = fcmp oeq double %113, 0x4072C00000000000
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.65 to i8*), i1 %114)
  %116 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %117 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %116, i32 0, i32 2
  %118 = load %struct.Signal$f64*, %struct.Signal$f64** %117, align 8, !tbaa !12
  %119 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %118, double 0x0000000000000000)
  %120 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %121 = getelementptr inbounds %struct.Ui, %struct.Ui* %120, i32 0, i32 1
  %122 = load %struct.Dirty*, %struct.Dirty** %121, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %122)
  %123 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %124 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  call void @nish.Ui.reveal(%struct.Ui* %123, %struct.UiNode* %124)
  %125 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %126 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %125, i32 0, i32 2
  %127 = load %struct.Signal$f64*, %struct.Signal$f64** %126, align 8, !tbaa !12
  %128 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %127)
  %129 = call i8* @nish_str_from_f64(double %128)
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %131 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %132 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %131, i32 0, i32 2
  %133 = load %struct.Signal$f64*, %struct.Signal$f64** %132, align 8, !tbaa !12
  %134 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %133)
  %135 = call i8* @nish_str_from_f64(double %134)
  %136 = call i8* @nish_str_concat(i8* %130, i8* %135)
  %137 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.66 to i8*), i8* %136, i8* bitcast ({ i64, [7 x i8] }* @.str.67 to i8*))
  ret void
}

define internal void @sideways(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %far.addr = alloca %struct.UiNode*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %6, i32 50)
  %8 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %7, i32 20)
  %9 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %8, i32 0)
  store %struct.UiNode* %9, %struct.UiNode** %far.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %10)
  %12 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %11, i32 600)
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %13)
  %15 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %14, i32 400)
  %16 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %15, i32 20)
  %17 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %12, %struct.UiNode* %16)
  %18 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %18)
  store %struct.UiNode* %19, %struct.UiNode** %page.addr, align 8
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %22 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %20, %struct.UiNode* %21)
  store %struct.Scroll* %22, %struct.Scroll** %s.addr, align 8
  %23 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %24 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !13
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 100)
  %27 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %26, i32 -1)
  %28 = call i8* @nish_alloc_struct(i64 104)
  %29 = bitcast i8* %28 to %struct.Input*
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %29, %struct.Ui* %30)
  store %struct.Input* %29, %struct.Input** %input.addr, align 8
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = getelementptr inbounds %struct.Ui, %struct.Ui* %31, i32 0, i32 1
  %33 = load %struct.Dirty*, %struct.Dirty** %32, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %33)
  %34 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %35 = getelementptr inbounds %struct.Input, %struct.Input* %34, i32 0, i32 2
  %36 = load %struct.Focus*, %struct.Focus** %35, align 8, !tbaa !31
  %37 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  %38 = call i1 @nish.Focus.focus(%struct.Focus* %36, %struct.UiNode* %37)
  %39 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.68 to i8*), i1 %38)
  %40 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @at(%struct.Scroll* %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.69 to i8*), i8* %43, i8* bitcast ({ i64, [6 x i8] }* @.str.70 to i8*))
  %45 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %46 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %45, i32 0, i32 1
  %47 = load %struct.Signal$f64*, %struct.Signal$f64** %46, align 8, !tbaa !11
  %48 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %47, double 0x0000000000000000)
  %49 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %50 = getelementptr inbounds %struct.Ui, %struct.Ui* %49, i32 0, i32 1
  %51 = load %struct.Dirty*, %struct.Dirty** %50, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %51)
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = load %struct.UiNode*, %struct.UiNode** %far.addr, align 8
  call void @nish.Ui.reveal(%struct.Ui* %52, %struct.UiNode* %53)
  %54 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @at(%struct.Scroll* %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  %58 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.71 to i8*), i8* %57, i8* bitcast ({ i64, [6 x i8] }* @.str.70 to i8*))
  ret void
}

define internal void @disposals(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %inner.addr = alloca %struct.Scroll*, align 8
  %outer.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %5)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %6 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %7 = call i1 @nish.Scope.enter(%struct.Scope* %6)
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @rows(%struct.Ui* %9, i32 20)
  %11 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %8, %struct.UiNode* %10)
  store %struct.Scroll* %11, %struct.Scroll** %inner.addr, align 8
  %12 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %13 = call i1 @nish.Scope.leave(%struct.Scope* %12)
  %14 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %15 = call i1 @nish.Scope.dispose(%struct.Scope* %14)
  %16 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %17 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %16, i32 0, i32 0
  %18 = load %struct.UiNode*, %struct.UiNode** %17, align 8, !tbaa !13
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 60)
  %20 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %21 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %22 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %21)
  %23 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %24 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !13
  %26 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %25)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %27)
  %29 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %28, i32 200)
  %30 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %26, %struct.UiNode* %29)
  %31 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %20, %struct.UiNode* %30)
  store %struct.Scroll* %31, %struct.Scroll** %outer.addr, align 8
  %32 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %33 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %32, i32 0, i32 0
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !tbaa !13
  %35 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %34, i32 100)
  %36 = call i8* @nish_alloc_struct(i64 104)
  %37 = bitcast i8* %36 to %struct.Input*
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %37, %struct.Ui* %38)
  store %struct.Input* %37, %struct.Input** %input.addr, align 8
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %41)
  %42 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.move(%struct.Input* %42, double 0x4024000000000000, double 0x4024000000000000)
  %43 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @nish.Input.wheel(%struct.Input* %43, double 0x0000000000000000, double 0x403E000000000000)
  %44 = load %struct.Scroll*, %struct.Scroll** %inner.addr, align 8
  %45 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %44, i32 0, i32 2
  %46 = load %struct.Signal$f64*, %struct.Signal$f64** %45, align 8, !tbaa !12
  %47 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %46)
  %48 = call i8* @nish_str_from_f64(double %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*))
  %50 = load %struct.Scroll*, %struct.Scroll** %outer.addr, align 8
  %51 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %50, i32 0, i32 2
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %51, align 8, !tbaa !12
  %53 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %52)
  %54 = call i8* @nish_str_from_f64(double %53)
  %55 = call i8* @nish_str_concat(i8* %49, i8* %54)
  %56 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.72 to i8*), i8* %55, i8* bitcast ({ i64, [5 x i8] }* @.str.73 to i8*))
  ret void
}

define internal void @fractions(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  store %struct.Ui* %2, %struct.Ui** %ui.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %3, i32 200, i32 200, double 0x3FF0000000000000)
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %4, %struct.UiNode* %6)
  store %struct.Scroll* %7, %struct.Scroll** %s.addr, align 8
  %8 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %9 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %8, i32 0, i32 0
  %10 = load %struct.UiNode*, %struct.UiNode** %9, align 8, !tbaa !13
  %11 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %10, i32 100)
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = getelementptr inbounds %struct.Ui, %struct.Ui* %12, i32 0, i32 1
  %14 = load %struct.Dirty*, %struct.Dirty** %13, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %14)
  %15 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  call void @nish.Scroll.tall(%struct.Scroll* %15, double 0x4059133333333333)
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = getelementptr inbounds %struct.Ui, %struct.Ui* %16, i32 0, i32 1
  %18 = load %struct.Dirty*, %struct.Dirty** %17, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %18)
  %19 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %20 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %19, i32 0, i32 5
  %21 = load %struct.Axis*, %struct.Axis** %20, align 8, !tbaa !26
  %22 = getelementptr inbounds %struct.Axis, %struct.Axis* %21, i32 0, i32 2
  %23 = load double, double* %22, align 8, !tbaa !34
  %24 = fcmp oeq double %23, 0x0000000000000000
  %25 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.74 to i8*), i1 %24)
  %26 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  call void @nish.Scroll.tall(%struct.Scroll* %26, double 0x4059400000000000)
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = getelementptr inbounds %struct.Ui, %struct.Ui* %27, i32 0, i32 1
  %29 = load %struct.Dirty*, %struct.Dirty** %28, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %29)
  %30 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %31 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %30, i32 0, i32 5
  %32 = load %struct.Axis*, %struct.Axis** %31, align 8, !tbaa !26
  %33 = getelementptr inbounds %struct.Axis, %struct.Axis* %32, i32 0, i32 2
  %34 = load double, double* %33, align 8, !tbaa !34
  %35 = fcmp oeq double %34, 0x3FF0000000000000
  %36 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.75 to i8*), i1 %35)
  ret void
}

define internal void @controls(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %half.addr = alloca double, align 8
  %volume.addr = alloca %struct.Signal$f64*, align 8
  %slider.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 100, double 0x3FF0000000000000)
  store double 0x3FE0000000000000, double* %half.addr, align 8
  %5 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %6 = load double, double* %half.addr, align 8
  %7 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %5, double %6)
  store %struct.Signal$f64* %7, %struct.Signal$f64** %volume.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.Controls* @nish.makeControls(%struct.Ui* %8)
  %10 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %11 = call %struct.UiNode* @nish.Controls.slider(%struct.Controls* %9, %struct.Signal$f64* %10, double 0x0000000000000000, double 0x3FF0000000000000, double 0x3FB999999999999A)
  store %struct.UiNode* %11, %struct.UiNode** %slider.addr, align 8
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %14 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %13)
  %15 = load %struct.UiNode*, %struct.UiNode** %slider.addr, align 8
  %16 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %14, %struct.UiNode* %15)
  %17 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %18 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %17)
  %19 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %18, i32 500)
  %20 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %16, %struct.UiNode* %19)
  %21 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %12, %struct.UiNode* %20)
  store %struct.Scroll* %21, %struct.Scroll** %s.addr, align 8
  %22 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %23 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %22, i32 0, i32 0
  %24 = load %struct.UiNode*, %struct.UiNode** %23, align 8, !tbaa !13
  %25 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %24, i32 100)
  %26 = call i8* @nish_alloc_struct(i64 104)
  %27 = bitcast i8* %26 to %struct.Input*
  %28 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %27, %struct.Ui* %28)
  store %struct.Input* %27, %struct.Input** %input.addr, align 8
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = getelementptr inbounds %struct.Ui, %struct.Ui* %29, i32 0, i32 1
  %31 = load %struct.Dirty*, %struct.Dirty** %30, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %31)
  %32 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %33 = getelementptr inbounds %struct.Input, %struct.Input* %32, i32 0, i32 2
  %34 = load %struct.Focus*, %struct.Focus** %33, align 8, !tbaa !31
  %35 = load %struct.UiNode*, %struct.UiNode** %slider.addr, align 8
  %36 = call i1 @nish.Focus.focus(%struct.Focus* %34, %struct.UiNode* %35)
  %37 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %37, i32 27)
  %38 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %39 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %38)
  %40 = fcmp oeq double %39, 0x3FF0000000000000
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %42 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %41, i32 0, i32 2
  %43 = load %struct.Signal$f64*, %struct.Signal$f64** %42, align 8, !tbaa !12
  %44 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %43)
  %45 = fcmp oeq double %44, 0x0000000000000000
  br label %land.end

land.end:
  %46 = phi i1 [ false, %entry ], [ %45, %land.rhs ]
  %47 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.76 to i8*), i1 %46)
  %48 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %48, i32 29)
  %49 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %50 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %49)
  %51 = fcmp olt double %50, 0x3FF0000000000000
  br i1 %51, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %52 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !12
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  %56 = fcmp oeq double %55, 0x0000000000000000
  br label %land.end.1

land.end.1:
  %57 = phi i1 [ false, %land.end ], [ %56, %land.rhs.1 ]
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.77 to i8*), i1 %57)
  %59 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %60 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %59, double 0x0000000000000000)
  %61 = load %struct.Input*, %struct.Input** %input.addr, align 8
  call void @press(%struct.Input* %61, i32 29)
  %62 = load %struct.Signal$f64*, %struct.Signal$f64** %volume.addr, align 8
  %63 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %62)
  %64 = fcmp oeq double %63, 0x0000000000000000
  br i1 %64, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %65 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %66 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %65, i32 0, i32 2
  %67 = load %struct.Signal$f64*, %struct.Signal$f64** %66, align 8, !tbaa !12
  %68 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %67)
  %69 = fcmp oeq double %68, 0x0000000000000000
  br label %land.end.2

land.end.2:
  %70 = phi i1 [ false, %land.end.1 ], [ %69, %land.rhs.2 ]
  %71 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.78 to i8*), i1 %70)
  ret void
}

define internal void @cuts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %input.addr = alloca %struct.Input*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  store %struct.Ui* %3, %struct.Ui** %ui.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Ui.viewport(%struct.Ui* %4, i32 200, i32 200, double 0x3FF0000000000000)
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @rows(%struct.Ui* %5, i32 20)
  %7 = call %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* %6, i32 0)
  store %struct.UiNode* %7, %struct.UiNode** %page.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %10 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %8, %struct.UiNode* %9)
  store %struct.Scroll* %10, %struct.Scroll** %s.addr, align 8
  %11 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %12 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %11, i32 0, i32 0
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !13
  %14 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %13, i32 100)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %15)
  %17 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %16, i32 200)
  %18 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %18, i32 0, i32 0
  %20 = load %struct.UiNode*, %struct.UiNode** %19, align 8, !tbaa !13
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %17, %struct.UiNode* %20)
  %22 = call i8* @nish_alloc_struct(i64 104)
  %23 = bitcast i8* %22 to %struct.Input*
  %24 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @nish.Input.constructor(%struct.Input* %23, %struct.Ui* %24)
  store %struct.Input* %23, %struct.Input** %input.addr, align 8
  %25 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %26 = getelementptr inbounds %struct.Ui, %struct.Ui* %25, i32 0, i32 1
  %27 = load %struct.Dirty*, %struct.Dirty** %26, align 8, !tbaa !9
  call void @nish.Dirty.frame(%struct.Dirty* %27)
  %28 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %29 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %30 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %29, double 0x4024000000000000, double 0x4058C00000000000)
  %31 = call i1 @nish.holds(%struct.UiNode* %28, %struct.UiNode* %30)
  %32 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.79 to i8*), i1 %31)
  %33 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %34 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %33, i32 0, i32 0
  %35 = load %struct.UiNode*, %struct.UiNode** %34, align 8, !tbaa !13
  %36 = load %struct.Input*, %struct.Input** %input.addr, align 8
  %37 = call %struct.UiNode* @nish.Input.hit(%struct.Input* %36, double 0x4024000000000000, double 0x4059400000000000)
  %38 = call i1 @nish.holds(%struct.UiNode* %35, %struct.UiNode* %37)
  %39 = xor i1 %38, true
  %40 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.80 to i8*), i1 %39)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [15 x i8] }* @.str.81 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @wheels(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @writes(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @keys(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @thumbs(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @nested(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @reveals(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @sideways(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @disposals(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @fractions(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @controls(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @cuts(%struct.Suite* %10)
  %11 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %12 = call i32 @nish.Suite.done(%struct.Suite* %11)
  ret i32 %12
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!35, !36, !37, !38, !39}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"double", !1, i64 0}
!4 = !{!"i32", !1, i64 0}
!5 = !{!"i1", !1, i64 0}
!6 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !3, i64 48, !2, i64 56, !3, i64 64, !3, i64 72, !2, i64 80, !4, i64 88, !5, i64 92, !2, i64 96}
!7 = !{!6, !2, i64 0}
!8 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !4, i64 64, !4, i64 68, !3, i64 72, !5, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!9 = !{!8, !2, i64 8}
!10 = !{!"Scroll", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !3, i64 56, !3, i64 64, !3, i64 72}
!11 = !{!10, !2, i64 8}
!12 = !{!10, !2, i64 16}
!13 = !{!10, !2, i64 0}
!14 = !{!"Dirty", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !3, i64 80, !3, i64 88, !4, i64 96, !5, i64 100, !5, i64 101, !5, i64 102, !5, i64 103}
!15 = !{!14, !2, i64 16}
!16 = !{!"nish array"}
!17 = !{!"header", !16}
!18 = !{!"elements", !16}
!19 = !{!17}
!20 = !{!18}
!21 = !{!"header i64", !1, i64 0}
!22 = !{!"header ptr", !1, i64 0}
!23 = !{!"array header", !21, i64 0, !21, i64 8, !22, i64 16}
!24 = !{!23, !21, i64 0}
!25 = !{!14, !5, i64 100}
!26 = !{!10, !2, i64 40}
!27 = !{!"Axis", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 24, !3, i64 32, !3, i64 40, !3, i64 48, !3, i64 56, !3, i64 64, !3, i64 72, !3, i64 80, !3, i64 88, !5, i64 96}
!28 = !{!27, !2, i64 8}
!29 = !{!"UiNode", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !3, i64 72, !4, i64 80, !4, i64 84, !2, i64 88, !2, i64 96, !4, i64 104, !4, i64 108, !4, i64 112, !4, i64 116, !4, i64 120, !4, i64 124, !4, i64 128, !4, i64 132, !4, i64 136, !3, i64 144, !3, i64 152, !4, i64 160, !4, i64 164, !4, i64 168, !4, i64 172, !5, i64 176, !5, i64 177, !5, i64 178, !5, i64 179, !5, i64 180, !5, i64 181}
!30 = !{!29, !3, i64 72}
!31 = !{!6, !2, i64 16}
!32 = !{!10, !2, i64 32}
!33 = !{!10, !2, i64 24}
!34 = !{!27, !3, i64 16}
!35 = !{i32 8, !"cf-protection-branch", i32 1}
!36 = !{i32 8, !"cf-protection-return", i32 1}
!37 = !{i32 8, !"branch-target-enforcement", i32 1}
!38 = !{i32 8, !"sign-return-address", i32 1}
!39 = !{i32 4, !"probe-stack", !"inline-asm"}
