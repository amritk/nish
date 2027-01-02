%struct.Graph = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode* }
%struct.Cx = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Name = type { i8*, %struct.UiNode* }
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
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
%struct.Sides = type { double, double, double, double }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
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
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_STORE.data = global [1 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_STORE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Cx*]* @nish_storage_0_STORE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c": got '\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"', want '\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ada\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"gap\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"padding\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"width\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"height\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"font\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"color\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"fill\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"opacity\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"checked\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pressed\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"text\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a binding sets the value at once\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"writing what is there marks nothing\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an i32 length\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"gap:layout padding:layout width:layout height:layout font:layout\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"reaches each node\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a colour\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"color:paint fill:paint\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"reaches both\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"an opacity\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"opacity:paint\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"reaches the node\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a boolean\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"checked:paint pressed:paint\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"reaches both looks\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" l\C3\B6ve\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"an edit of a text\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"text:layout\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"shows it\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ada l\C3\B6ve\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"and the node keeps its bytes after the text is gone\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a second binding of one property wins\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the first one is gone\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"the second follows, and so does another property\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a value set by hand holds\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"until what it follows changes\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"disposing the signal marks nothing\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and the value stays\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a third binding ends the second\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"a bound value past an end that counts as the present one marks nothing\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and asks for no frame\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a length ends at 0\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a size at -1 and an opacity at 1\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and at 0\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a font size ends at 0\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"binding the length that is there marks nothing\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"nor does the colour or the opacity\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor does the look\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and no frame is asked for\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a binding of each kind is made\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and so is a second\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"in the place of the first\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the first i32 is not followed\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor the first f64\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"nor the first boolean, for either look\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"nine\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"nor the first text\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"three\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the second of each is\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and for both looks\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the last one made is first\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one in the middle that ran goes first\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and so does one further on\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and none is lost\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"each graph still has its one Ui\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"setting by hand the text a binding shows marks nothing\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"another one is shown\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"and marks\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"n:layout\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"until the text changes\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"theirs\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a ref of another graph is refused, and the chain goes on\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and sets nothing\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"so is one of an f64\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"of a boolean\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"mine\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and of a text\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a disposed ref is refused\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the first reason is the one kept\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and no refusal leaves a graph node\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the binding there was goes on\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the computed answers\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and the binding made in it is refused\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"while the one before goes on\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"seven\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a computed text is shown\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"and stays when it is disposed in the batch that changes it\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a closed graph binds nothing, and constants still work\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kept\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"disposing the scope\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"ends its bindings\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the last values stay\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"ui_bind_refs\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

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
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$f64* @nish.signal$f64(%struct.Rt* noundef nonnull align 8 dereferenceable(288), double noundef) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$bool* @nish.signal$bool(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext) #2
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #2
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #2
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
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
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

define internal void @each(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %ink.addr = alloca %struct.Signal$i32*, align 8
  %alpha.addr = alloca %struct.Signal$f64*, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %width.addr = alloca %struct.UiNode*, align 8
  %height.addr = alloca %struct.UiNode*, align 8
  %font.addr = alloca %struct.UiNode*, align 8
  %color.addr = alloca %struct.UiNode*, align 8
  %fill.addr = alloca %struct.UiNode*, align 8
  %seen.addr = alloca %struct.UiNode*, align 8
  %checked.addr = alloca %struct.UiNode*, align 8
  %pressed.addr = alloca %struct.UiNode*, align 8
  %text.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %px.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %ink.addr, align 8
  %4 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x3FE0000000000000)
  store %struct.Signal$f64* %4, %struct.Signal$f64** %alpha.addr, align 8
  %5 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %5, %struct.Signal$bool** %on.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %6 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %7)
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %10 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %9, i32 0, i32 0
  %11 = load %struct.Ref$i32*, %struct.Ref$i32** %10, align 8, !tbaa !15
  %12 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %8, %struct.Ref$i32* %11)
  %13 = call %struct.UiNode* @Named.as(%struct.Named* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), %struct.UiNode* %12)
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %15)
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %18 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %17, i32 0, i32 0
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %18, align 8, !tbaa !15
  %20 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %16, %struct.Ref$i32* %19)
  %21 = call %struct.UiNode* @Named.as(%struct.Named* %14, i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), %struct.UiNode* %20)
  %22 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %23)
  %25 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %26 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %25, i32 0, i32 0
  %27 = load %struct.Ref$i32*, %struct.Ref$i32** %26, align 8, !tbaa !15
  %28 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %24, %struct.Ref$i32* %27)
  %29 = call %struct.UiNode* @Named.as(%struct.Named* %22, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), %struct.UiNode* %28)
  store %struct.UiNode* %29, %struct.UiNode** %width.addr, align 8
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %32 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %31)
  %33 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %34 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %33, i32 0, i32 0
  %35 = load %struct.Ref$i32*, %struct.Ref$i32** %34, align 8, !tbaa !15
  %36 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %32, %struct.Ref$i32* %35)
  %37 = call %struct.UiNode* @Named.as(%struct.Named* %30, i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), %struct.UiNode* %36)
  store %struct.UiNode* %37, %struct.UiNode** %height.addr, align 8
  %38 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %39)
  %41 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %42 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %41, i32 0, i32 0
  %43 = load %struct.Ref$i32*, %struct.Ref$i32** %42, align 8, !tbaa !15
  %44 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %40, %struct.Ref$i32* %43)
  %45 = call %struct.UiNode* @Named.as(%struct.Named* %38, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %44)
  store %struct.UiNode* %45, %struct.UiNode** %font.addr, align 8
  %46 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %47)
  %49 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %50 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %49, i32 0, i32 0
  %51 = load %struct.Ref$i32*, %struct.Ref$i32** %50, align 8, !tbaa !15
  %52 = call %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* %48, %struct.Ref$i32* %51)
  %53 = call %struct.UiNode* @Named.as(%struct.Named* %46, i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), %struct.UiNode* %52)
  store %struct.UiNode* %53, %struct.UiNode** %color.addr, align 8
  %54 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %55)
  %57 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %58 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %57, i32 0, i32 0
  %59 = load %struct.Ref$i32*, %struct.Ref$i32** %58, align 8, !tbaa !15
  %60 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %56, %struct.Ref$i32* %59)
  %61 = call %struct.UiNode* @Named.as(%struct.Named* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), %struct.UiNode* %60)
  store %struct.UiNode* %61, %struct.UiNode** %fill.addr, align 8
  %62 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %63)
  %65 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %66 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %65, i32 0, i32 0
  %67 = load %struct.Ref$f64*, %struct.Ref$f64** %66, align 8, !tbaa !17
  %68 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %64, %struct.Ref$f64* %67)
  %69 = call %struct.UiNode* @Named.as(%struct.Named* %62, i8* bitcast ({ i64, [8 x i8] }* @.str.11 to i8*), %struct.UiNode* %68)
  store %struct.UiNode* %69, %struct.UiNode** %seen.addr, align 8
  %70 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %71 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %72 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %71)
  %73 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %74 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %73, i32 0, i32 0
  %75 = load %struct.Ref$bool*, %struct.Ref$bool** %74, align 8, !tbaa !19
  %76 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %72, %struct.Ref$bool* %75)
  %77 = call %struct.UiNode* @Named.as(%struct.Named* %70, i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), %struct.UiNode* %76)
  store %struct.UiNode* %77, %struct.UiNode** %checked.addr, align 8
  %78 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %79 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %80 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %79)
  %81 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %82 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %81, i32 0, i32 0
  %83 = load %struct.Ref$bool*, %struct.Ref$bool** %82, align 8, !tbaa !19
  %84 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %80, %struct.Ref$bool* %83)
  %85 = call %struct.UiNode* @Named.as(%struct.Named* %78, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), %struct.UiNode* %84)
  store %struct.UiNode* %85, %struct.UiNode** %pressed.addr, align 8
  %86 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %87 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %88 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %87, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %89 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %90 = getelementptr inbounds %struct.Text, %struct.Text* %89, i32 0, i32 0
  %91 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %90, align 8, !tbaa !22
  %92 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %88, %struct.Ref$$TextBuf* %91)
  %93 = call %struct.UiNode* @Named.as(%struct.Named* %86, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), %struct.UiNode* %92)
  store %struct.UiNode* %93, %struct.UiNode** %text.addr, align 8
  %94 = load %struct.UiNode*, %struct.UiNode** %width.addr, align 8
  %95 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %94, i32 0, i32 16
  %96 = load i32, i32* %95, align 4, !tbaa !26
  %97 = icmp eq i32 %96, 1
  br i1 %97, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %98 = load %struct.UiNode*, %struct.UiNode** %seen.addr, align 8
  %99 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %98, i32 0, i32 9
  %100 = load double, double* %99, align 8, !tbaa !27
  %101 = fcmp oeq double %100, 0x3FE0000000000000
  br label %land.end.1

land.end.1:
  %102 = phi i1 [ false, %entry ], [ %101, %land.rhs.1 ]
  br i1 %102, label %land.rhs, label %land.end

land.rhs:
  %103 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @nish.UiNode.shown(%struct.UiNode* %103)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call zeroext i1 @nish_str_eq(i8* %106, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  br label %land.end

land.end:
  %108 = phi i1 [ false, %land.end.1 ], [ %107, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.16 to i8*), i1 %108)
  %109 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %110 = call i8* @Named.frame(%struct.Named* %109)
  %111 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %112 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %111, i32 1)
  %113 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %114 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %113, i32 1)
  %115 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %116 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %115, double 0x3FE0000000000000)
  %117 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %118 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %117, i1 false)
  %119 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %120 = call i1 @nish.Text.set(%struct.Text* %119, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  %121 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %122 = call i64 @nish_arena_mark()
  %123 = call i8* @Named.marked(%struct.Named* %121)
  %124 = call i8* @nish_arena_keep(i64 %122, i8* %123)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.17 to i8*), i8* %124, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %125 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %126 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %125, i32 2)
  %127 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %128 = call i64 @nish_arena_mark()
  %129 = call i8* @Named.marked(%struct.Named* %127)
  %130 = call i8* @nish_arena_keep(i64 %128, i8* %129)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*), i8* %130, i8* bitcast ({ i64, [65 x i8] }* @.str.19 to i8*))
  %131 = load %struct.UiNode*, %struct.UiNode** %height.addr, align 8
  %132 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %131, i32 0, i32 17
  %133 = load i32, i32* %132, align 4, !tbaa !28
  %134 = icmp eq i32 %133, 2
  br i1 %134, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %135 = load %struct.UiNode*, %struct.UiNode** %font.addr, align 8
  %136 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %135, i32 0, i32 18
  %137 = load i32, i32* %136, align 4, !tbaa !29
  %138 = icmp eq i32 %137, 2
  br label %land.end.2

land.end.2:
  %139 = phi i1 [ false, %land.end ], [ %138, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.20 to i8*), i1 %139)
  %140 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %141 = call i8* @Named.frame(%struct.Named* %140)
  %142 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %143 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %142, i32 2)
  %144 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %145 = call i64 @nish_arena_mark()
  %146 = call i8* @Named.marked(%struct.Named* %144)
  %147 = call i8* @nish_arena_keep(i64 %145, i8* %146)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.21 to i8*), i8* %147, i8* bitcast ({ i64, [23 x i8] }* @.str.22 to i8*))
  %148 = load %struct.UiNode*, %struct.UiNode** %color.addr, align 8
  %149 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %148, i32 0, i32 20
  %150 = load i32, i32* %149, align 4, !tbaa !30
  %151 = icmp eq i32 %150, 2
  br i1 %151, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %152 = load %struct.UiNode*, %struct.UiNode** %fill.addr, align 8
  %153 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %152, i32 0, i32 21
  %154 = load i32, i32* %153, align 4, !tbaa !31
  %155 = icmp eq i32 %154, 2
  br label %land.end.3

land.end.3:
  %156 = phi i1 [ false, %land.end.2 ], [ %155, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.23 to i8*), i1 %156)
  %157 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %158 = call i8* @Named.frame(%struct.Named* %157)
  %159 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %160 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %159, double 0x3FD0000000000000)
  %161 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @Named.marked(%struct.Named* %161)
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  call void @same(i8* bitcast ({ i64, [11 x i8] }* @.str.24 to i8*), i8* %164, i8* bitcast ({ i64, [14 x i8] }* @.str.25 to i8*))
  %165 = load %struct.UiNode*, %struct.UiNode** %seen.addr, align 8
  %166 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %165, i32 0, i32 9
  %167 = load double, double* %166, align 8, !tbaa !27
  %168 = fcmp oeq double %167, 0x3FD0000000000000
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.26 to i8*), i1 %168)
  %169 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %170 = call i8* @Named.frame(%struct.Named* %169)
  %171 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %172 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %171, i1 true)
  %173 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %174 = call i64 @nish_arena_mark()
  %175 = call i8* @Named.marked(%struct.Named* %173)
  %176 = call i8* @nish_arena_keep(i64 %174, i8* %175)
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*), i8* %176, i8* bitcast ({ i64, [28 x i8] }* @.str.28 to i8*))
  %177 = load %struct.UiNode*, %struct.UiNode** %checked.addr, align 8
  %178 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %177, i32 0, i32 31
  %179 = load i1, i1* %178, align 1, !tbaa !32
  br i1 %179, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %180 = load %struct.UiNode*, %struct.UiNode** %pressed.addr, align 8
  %181 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %180, i32 0, i32 32
  %182 = load i1, i1* %181, align 1, !tbaa !33
  br label %land.end.4

land.end.4:
  %183 = phi i1 [ false, %land.end.3 ], [ %182, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.29 to i8*), i1 %183)
  %184 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %185 = call i8* @Named.frame(%struct.Named* %184)
  %186 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %187 = call i1 @nish.Text.splice(%struct.Text* %186, i32 3, i32 3, i8* bitcast ({ i64, [7 x i8] }* @.str.30 to i8*))
  %188 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %189 = call i64 @nish_arena_mark()
  %190 = call i8* @Named.marked(%struct.Named* %188)
  %191 = call i8* @nish_arena_keep(i64 %189, i8* %190)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.31 to i8*), i8* %191, i8* bitcast ({ i64, [12 x i8] }* @.str.32 to i8*))
  %192 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %193 = call i64 @nish_arena_mark()
  %194 = call i8* @nish.UiNode.shown(%struct.UiNode* %192)
  %195 = call i8* @nish_arena_keep(i64 %193, i8* %194)
  %196 = call zeroext i1 @nish_str_eq(i8* %195, i8* bitcast ({ i64, [10 x i8] }* @.str.34 to i8*))
  call void @expect(i8* bitcast ({ i64, [9 x i8] }* @.str.33 to i8*), i1 %196)
  %197 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %198 = call i1 @nish.Text.dispose(%struct.Text* %197)
  %199 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %200 = call i64 @nish_arena_mark()
  %201 = call i8* @nish.UiNode.shown(%struct.UiNode* %199)
  %202 = call i8* @nish_arena_keep(i64 %200, i8* %201)
  %203 = call zeroext i1 @nish_str_eq(i8* %202, i8* bitcast ({ i64, [10 x i8] }* @.str.34 to i8*))
  call void @expect(i8* bitcast ({ i64, [52 x i8] }* @.str.35 to i8*), i1 %203)
  ret void
}

define internal void @again(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %first.addr = alloca %struct.Signal$i32*, align 8
  %second.addr = alloca %struct.Signal$i32*, align 8
  %other.addr = alloca %struct.Signal$i32*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %first.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 2)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %second.addr, align 8
  %4 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 3)
  store %struct.Signal$i32* %4, %struct.Signal$i32** %other.addr, align 8
  %5 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %6)
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %other.addr, align 8
  %9 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %8, i32 0, i32 0
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %9, align 8, !tbaa !15
  %11 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %7, %struct.Ref$i32* %10)
  %12 = load %struct.Signal$i32*, %struct.Signal$i32** %first.addr, align 8
  %13 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %12, i32 0, i32 0
  %14 = load %struct.Ref$i32*, %struct.Ref$i32** %13, align 8, !tbaa !15
  %15 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %11, %struct.Ref$i32* %14)
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %17 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %16, i32 0, i32 0
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %17, align 8, !tbaa !15
  %19 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %15, %struct.Ref$i32* %18)
  %20 = call %struct.UiNode* @Named.as(%struct.Named* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %19)
  store %struct.UiNode* %20, %struct.UiNode** %n.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %22 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %21, i32 0, i32 14
  %23 = load i32, i32* %22, align 4, !tbaa !34
  %24 = icmp eq i32 %23, 2
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %26 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %25, i32 0, i32 11
  %27 = load i32, i32* %26, align 4, !tbaa !35
  %28 = icmp eq i32 %27, 0
  br label %land.end

land.end:
  %29 = phi i1 [ false, %entry ], [ %28, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.37 to i8*), i1 %29)
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = call i8* @Named.frame(%struct.Named* %30)
  %32 = load %struct.Signal$i32*, %struct.Signal$i32** %first.addr, align 8
  %33 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %32, i32 10)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @Named.marked(%struct.Named* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.38 to i8*), i8* %37, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %38 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %39 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %38, i32 20)
  %40 = load %struct.Signal$i32*, %struct.Signal$i32** %other.addr, align 8
  %41 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %40, i32 30)
  %42 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %43 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %42, i32 0, i32 14
  %44 = load i32, i32* %43, align 4, !tbaa !34
  %45 = icmp eq i32 %44, 20
  br i1 %45, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 15
  %48 = load i32, i32* %47, align 4, !tbaa !36
  %49 = icmp eq i32 %48, 30
  br label %land.end.1

land.end.1:
  %50 = phi i1 [ false, %land.end ], [ %49, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.39 to i8*), i1 %50)
  %51 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %52 = call i8* @Named.frame(%struct.Named* %51)
  %53 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %54 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %53, i32 5)
  %55 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %56 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %55, i32 0, i32 14
  %57 = load i32, i32* %56, align 4, !tbaa !34
  %58 = icmp eq i32 %57, 5
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.40 to i8*), i1 %58)
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %60 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %59, i32 21)
  %61 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %62 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %61, i32 0, i32 14
  %63 = load i32, i32* %62, align 4, !tbaa !34
  %64 = icmp eq i32 %63, 21
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.41 to i8*), i1 %64)
  %65 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %66 = call i8* @Named.frame(%struct.Named* %65)
  %67 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %68 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %67)
  %69 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @Named.marked(%struct.Named* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.42 to i8*), i8* %72, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %73 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %74 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %73, i32 0, i32 14
  %75 = load i32, i32* %74, align 4, !tbaa !34
  %76 = icmp eq i32 %75, 21
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.43 to i8*), i1 %76)
  ret void
}

define internal void @thrice(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %first.addr = alloca %struct.Signal$i32*, align 8
  %second.addr = alloca %struct.Signal$i32*, align 8
  %third.addr = alloca %struct.Signal$i32*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %0, %struct.Signal$i32** %first.addr, align 8
  %1 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 2)
  store %struct.Signal$i32* %1, %struct.Signal$i32** %second.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 3)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %third.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  %4 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %3)
  %5 = load %struct.Signal$i32*, %struct.Signal$i32** %first.addr, align 8
  %6 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %5, i32 0, i32 0
  %7 = load %struct.Ref$i32*, %struct.Ref$i32** %6, align 8, !tbaa !15
  %8 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %4, %struct.Ref$i32* %7)
  %9 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %10 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %9, i32 0, i32 0
  %11 = load %struct.Ref$i32*, %struct.Ref$i32** %10, align 8, !tbaa !15
  %12 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %8, %struct.Ref$i32* %11)
  %13 = load %struct.Signal$i32*, %struct.Signal$i32** %third.addr, align 8
  %14 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %13, i32 0, i32 0
  %15 = load %struct.Ref$i32*, %struct.Ref$i32** %14, align 8, !tbaa !15
  %16 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %12, %struct.Ref$i32* %15)
  store %struct.UiNode* %16, %struct.UiNode** %n.addr, align 8
  %17 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %18 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %17, i32 20)
  %19 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %20 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %19, i32 0, i32 14
  %21 = load i32, i32* %20, align 4, !tbaa !34
  %22 = icmp eq i32 %21, 3
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.44 to i8*), i1 %22)
  ret void
}

define internal void @clamped(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %alpha.addr = alloca %struct.Signal$f64*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 -3)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %px.addr, align 8
  %3 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x4000000000000000)
  store %struct.Signal$f64* %3, %struct.Signal$f64** %alpha.addr, align 8
  %4 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = call %struct.UiNode* @Named.as(%struct.Named* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %6)
  store %struct.UiNode* %7, %struct.UiNode** %n.addr, align 8
  %8 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %9 = call i8* @Named.frame(%struct.Named* %8)
  %10 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %12 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %11, i32 0, i32 0
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %12, align 8, !tbaa !15
  %14 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %10, %struct.Ref$i32* %13)
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %16 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %15, i32 0, i32 0
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %16, align 8, !tbaa !15
  %18 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %14, %struct.Ref$i32* %17)
  %19 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %20 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %19, i32 0, i32 0
  %21 = load %struct.Ref$i32*, %struct.Ref$i32** %20, align 8, !tbaa !15
  %22 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %18, %struct.Ref$i32* %21)
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %24 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %23, i32 0, i32 0
  %25 = load %struct.Ref$i32*, %struct.Ref$i32** %24, align 8, !tbaa !15
  %26 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %22, %struct.Ref$i32* %25)
  %27 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %28 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %27, i32 0, i32 0
  %29 = load %struct.Ref$f64*, %struct.Ref$f64** %28, align 8, !tbaa !17
  %30 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %26, %struct.Ref$f64* %29)
  %31 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @Named.marked(%struct.Named* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  call void @same(i8* bitcast ({ i64, [71 x i8] }* @.str.45 to i8*), i8* %34, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %35 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %36 = getelementptr inbounds %struct.Ui, %struct.Ui* %35, i32 0, i32 1
  %37 = load %struct.Dirty*, %struct.Dirty** %36, align 8, !tbaa !38
  %38 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %37, i32 0, i32 13
  %39 = load i1, i1* %38, align 1, !tbaa !40
  %40 = xor i1 %39, true
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.46 to i8*), i1 %40)
  %41 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %42 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %41, i32 0, i32 14
  %43 = load i32, i32* %42, align 4, !tbaa !34
  %44 = icmp eq i32 %43, 0
  br i1 %44, label %land.rhs, label %land.end

land.rhs:
  %45 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %46 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %45, i32 0, i32 15
  %47 = load i32, i32* %46, align 4, !tbaa !36
  %48 = icmp eq i32 %47, 0
  br label %land.end

land.end:
  %49 = phi i1 [ false, %entry ], [ %48, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.47 to i8*), i1 %49)
  %50 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %51 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %50, i32 0, i32 16
  %52 = load i32, i32* %51, align 4, !tbaa !26
  %53 = icmp eq i32 %52, -1
  br i1 %53, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %54 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %55 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %54, i32 0, i32 17
  %56 = load i32, i32* %55, align 4, !tbaa !28
  %57 = icmp eq i32 %56, -1
  br label %land.end.2

land.end.2:
  %58 = phi i1 [ false, %land.end ], [ %57, %land.rhs.2 ]
  br i1 %58, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %59 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %60 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %59, i32 0, i32 9
  %61 = load double, double* %60, align 8, !tbaa !27
  %62 = fcmp oeq double %61, 0x3FF0000000000000
  br label %land.end.1

land.end.1:
  %63 = phi i1 [ false, %land.end.2 ], [ %62, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.48 to i8*), i1 %63)
  %64 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %65 = fneg double 0x3FF0000000000000
  %66 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %64, double %65)
  %67 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %68 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %67, i32 0, i32 9
  %69 = load double, double* %68, align 8, !tbaa !27
  %70 = fcmp oeq double %69, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [9 x i8] }* @.str.49 to i8*), i1 %70)
  %71 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %72 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %73 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %72, i32 0, i32 0
  %74 = load %struct.Ref$i32*, %struct.Ref$i32** %73, align 8, !tbaa !15
  %75 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %71, %struct.Ref$i32* %74)
  %76 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %77 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %76, i32 0, i32 18
  %78 = load i32, i32* %77, align 4, !tbaa !29
  %79 = icmp eq i32 %78, 0
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.50 to i8*), i1 %79)
  ret void
}

define internal void @unchanged(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %zero.addr = alloca %struct.Signal$i32*, align 8
  %auto.addr = alloca %struct.Signal$i32*, align 8
  %font.addr = alloca %struct.Signal$i32*, align 8
  %one.addr = alloca %struct.Signal$f64*, align 8
  %off.addr = alloca %struct.Signal$bool*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 0)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %zero.addr, align 8
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 -1)
  store %struct.Signal$i32* %3, %struct.Signal$i32** %auto.addr, align 8
  %4 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 16)
  store %struct.Signal$i32* %4, %struct.Signal$i32** %font.addr, align 8
  %5 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x3FF0000000000000)
  store %struct.Signal$f64* %5, %struct.Signal$f64** %one.addr, align 8
  %6 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %6, %struct.Signal$bool** %off.addr, align 8
  %7 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %8)
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %9)
  store %struct.UiNode* %10, %struct.UiNode** %n.addr, align 8
  %11 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %12 = call i8* @Named.frame(%struct.Named* %11)
  %13 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %14 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %15 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %14, i32 0, i32 0
  %16 = load %struct.Ref$i32*, %struct.Ref$i32** %15, align 8, !tbaa !15
  %17 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %13, %struct.Ref$i32* %16)
  %18 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %19 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %18, i32 0, i32 0
  %20 = load %struct.Ref$i32*, %struct.Ref$i32** %19, align 8, !tbaa !15
  %21 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %17, %struct.Ref$i32* %20)
  %22 = load %struct.Signal$i32*, %struct.Signal$i32** %auto.addr, align 8
  %23 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %22, i32 0, i32 0
  %24 = load %struct.Ref$i32*, %struct.Ref$i32** %23, align 8, !tbaa !15
  %25 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %21, %struct.Ref$i32* %24)
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %auto.addr, align 8
  %27 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %26, i32 0, i32 0
  %28 = load %struct.Ref$i32*, %struct.Ref$i32** %27, align 8, !tbaa !15
  %29 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %25, %struct.Ref$i32* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %31 = load %struct.Signal$i32*, %struct.Signal$i32** %font.addr, align 8
  %32 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %31, i32 0, i32 0
  %33 = load %struct.Ref$i32*, %struct.Ref$i32** %32, align 8, !tbaa !15
  %34 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %30, %struct.Ref$i32* %33)
  %35 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @Named.marked(%struct.Named* %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  call void @same(i8* bitcast ({ i64, [47 x i8] }* @.str.51 to i8*), i8* %38, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %39 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %40 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %41 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %40, i32 0, i32 0
  %42 = load %struct.Ref$i32*, %struct.Ref$i32** %41, align 8, !tbaa !15
  %43 = call %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* %39, %struct.Ref$i32* %42)
  %44 = load %struct.Signal$i32*, %struct.Signal$i32** %auto.addr, align 8
  %45 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %44, i32 0, i32 0
  %46 = load %struct.Ref$i32*, %struct.Ref$i32** %45, align 8, !tbaa !15
  %47 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %43, %struct.Ref$i32* %46)
  %48 = load %struct.Signal$f64*, %struct.Signal$f64** %one.addr, align 8
  %49 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %48, i32 0, i32 0
  %50 = load %struct.Ref$f64*, %struct.Ref$f64** %49, align 8, !tbaa !17
  %51 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %47, %struct.Ref$f64* %50)
  %52 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @Named.marked(%struct.Named* %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.52 to i8*), i8* %55, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %56 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %57 = load %struct.Signal$bool*, %struct.Signal$bool** %off.addr, align 8
  %58 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %57, i32 0, i32 0
  %59 = load %struct.Ref$bool*, %struct.Ref$bool** %58, align 8, !tbaa !19
  %60 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %56, %struct.Ref$bool* %59)
  %61 = load %struct.Signal$bool*, %struct.Signal$bool** %off.addr, align 8
  %62 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %61, i32 0, i32 0
  %63 = load %struct.Ref$bool*, %struct.Ref$bool** %62, align 8, !tbaa !19
  %64 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %60, %struct.Ref$bool* %63)
  %65 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @Named.marked(%struct.Named* %65)
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.53 to i8*), i8* %68, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %69 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %70 = getelementptr inbounds %struct.Ui, %struct.Ui* %69, i32 0, i32 1
  %71 = load %struct.Dirty*, %struct.Dirty** %70, align 8, !tbaa !38
  %72 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %71, i32 0, i32 13
  %73 = load i1, i1* %72, align 1, !tbaa !40
  %74 = xor i1 %73, true
  br i1 %74, label %land.rhs, label %land.end

land.rhs:
  %75 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %76 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %75, i32 0, i32 11
  %77 = load i32, i32* %76, align 4, !tbaa !35
  %78 = icmp eq i32 %77, 0
  br label %land.end

land.end:
  %79 = phi i1 [ false, %entry ], [ %78, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.54 to i8*), i1 %79)
  ret void
}

define internal void @rebound(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %alpha.addr = alloca %struct.Signal$f64*, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %px2.addr = alloca %struct.Signal$i32*, align 8
  %alpha2.addr = alloca %struct.Signal$f64*, align 8
  %on2.addr = alloca %struct.Signal$bool*, align 8
  %words2.addr = alloca %struct.Text*, align 8
  %Text.obj.1 = alloca %struct.Text, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %px.addr, align 8
  %3 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x3FE0000000000000)
  store %struct.Signal$f64* %3, %struct.Signal$f64** %alpha.addr, align 8
  %4 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %4, %struct.Signal$bool** %on.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.55 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %5 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %6, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %8 = call %struct.UiNode* @Named.as(%struct.Named* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %7)
  store %struct.UiNode* %8, %struct.UiNode** %n.addr, align 8
  %9 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !15
  %13 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %14 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %15 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %14, i32 0, i32 0
  %16 = load %struct.Ref$f64*, %struct.Ref$f64** %15, align 8, !tbaa !17
  %17 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %13, %struct.Ref$f64* %16)
  %18 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %19 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %18, i32 0, i32 0
  %20 = load %struct.Ref$bool*, %struct.Ref$bool** %19, align 8, !tbaa !19
  %21 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %17, %struct.Ref$bool* %20)
  %22 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %23 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %22, i32 0, i32 0
  %24 = load %struct.Ref$bool*, %struct.Ref$bool** %23, align 8, !tbaa !19
  %25 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %21, %struct.Ref$bool* %24)
  %26 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %27 = getelementptr inbounds %struct.Text, %struct.Text* %26, i32 0, i32 0
  %28 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %27, align 8, !tbaa !22
  %29 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %25, %struct.Ref$$TextBuf* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %31 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %30, i32 0, i32 11
  %32 = load i32, i32* %31, align 4, !tbaa !35
  %33 = icmp eq i32 %32, 0
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %35 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %34, i32 0, i32 8
  %36 = load %struct.nish_array*, %struct.nish_array** %35, align 8, !tbaa !41
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !42
  %39 = trunc i64 %38 to i32
  %40 = icmp eq i32 %39, 5
  br label %land.end

land.end:
  %41 = phi i1 [ false, %entry ], [ %40, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.56 to i8*), i1 %41)
  %42 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 2)
  store %struct.Signal$i32* %42, %struct.Signal$i32** %px2.addr, align 8
  %43 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x3FD0000000000000)
  store %struct.Signal$f64* %43, %struct.Signal$f64** %alpha2.addr, align 8
  %44 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %44, %struct.Signal$bool** %on2.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj.1, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*))
  store %struct.Text* %Text.obj.1, %struct.Text** %words2.addr, align 8
  %45 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %46 = load %struct.Signal$i32*, %struct.Signal$i32** %px2.addr, align 8
  %47 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %46, i32 0, i32 0
  %48 = load %struct.Ref$i32*, %struct.Ref$i32** %47, align 8, !tbaa !15
  %49 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %45, %struct.Ref$i32* %48)
  %50 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha2.addr, align 8
  %51 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %50, i32 0, i32 0
  %52 = load %struct.Ref$f64*, %struct.Ref$f64** %51, align 8, !tbaa !17
  %53 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %49, %struct.Ref$f64* %52)
  %54 = load %struct.Signal$bool*, %struct.Signal$bool** %on2.addr, align 8
  %55 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %54, i32 0, i32 0
  %56 = load %struct.Ref$bool*, %struct.Ref$bool** %55, align 8, !tbaa !19
  %57 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %53, %struct.Ref$bool* %56)
  %58 = load %struct.Signal$bool*, %struct.Signal$bool** %on2.addr, align 8
  %59 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %58, i32 0, i32 0
  %60 = load %struct.Ref$bool*, %struct.Ref$bool** %59, align 8, !tbaa !19
  %61 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %57, %struct.Ref$bool* %60)
  %62 = load %struct.Text*, %struct.Text** %words2.addr, align 8
  %63 = getelementptr inbounds %struct.Text, %struct.Text* %62, i32 0, i32 0
  %64 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %63, align 8, !tbaa !22
  %65 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %61, %struct.Ref$$TextBuf* %64)
  %66 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %67 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %66, i32 0, i32 11
  %68 = load i32, i32* %67, align 4, !tbaa !35
  %69 = icmp eq i32 %68, 0
  br i1 %69, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %70 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %71 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %70, i32 0, i32 9
  %72 = load double, double* %71, align 8, !tbaa !27
  %73 = fcmp oeq double %72, 0x3FD0000000000000
  br label %land.end.2

land.end.2:
  %74 = phi i1 [ false, %land.end ], [ %73, %land.rhs.2 ]
  br i1 %74, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %75 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @nish.UiNode.shown(%struct.UiNode* %75)
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  %79 = call zeroext i1 @nish_str_eq(i8* %78, i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*))
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %land.end.2 ], [ %79, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.58 to i8*), i1 %80)
  %81 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %82 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %81, i32 0, i32 8
  %83 = load %struct.nish_array*, %struct.nish_array** %82, align 8, !tbaa !41
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !42
  %86 = trunc i64 %85 to i32
  %87 = icmp eq i32 %86, 5
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.59 to i8*), i1 %87)
  %88 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %89 = call i8* @Named.frame(%struct.Named* %88)
  %90 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %91 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %90, i32 9)
  %92 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @Named.marked(%struct.Named* %92)
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.60 to i8*), i8* %95, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %97 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %96, double 0x3FE8000000000000)
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @Named.marked(%struct.Named* %98)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.61 to i8*), i8* %101, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %102 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %103 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %102, i1 true)
  %104 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %105 = call i64 @nish_arena_mark()
  %106 = call i8* @Named.marked(%struct.Named* %104)
  %107 = call i8* @nish_arena_keep(i64 %105, i8* %106)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.62 to i8*), i8* %107, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %108 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %109 = call i1 @nish.Text.set(%struct.Text* %108, i8* bitcast ({ i64, [5 x i8] }* @.str.63 to i8*))
  %110 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %111 = call i64 @nish_arena_mark()
  %112 = call i8* @Named.marked(%struct.Named* %110)
  %113 = call i8* @nish_arena_keep(i64 %111, i8* %112)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.64 to i8*), i8* %113, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %114 = load %struct.Signal$i32*, %struct.Signal$i32** %px2.addr, align 8
  %115 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %114, i32 3)
  %116 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha2.addr, align 8
  %117 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %116, double 0x3FE8000000000000)
  %118 = load %struct.Signal$bool*, %struct.Signal$bool** %on2.addr, align 8
  %119 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %118, i1 true)
  %120 = load %struct.Text*, %struct.Text** %words2.addr, align 8
  %121 = call i1 @nish.Text.set(%struct.Text* %120, i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*))
  %122 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %123 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %122, i32 0, i32 14
  %124 = load i32, i32* %123, align 4, !tbaa !34
  %125 = icmp eq i32 %124, 3
  br i1 %125, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %126 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %127 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %126, i32 0, i32 9
  %128 = load double, double* %127, align 8, !tbaa !27
  %129 = fcmp oeq double %128, 0x3FE8000000000000
  br label %land.end.4

land.end.4:
  %130 = phi i1 [ false, %land.end.1 ], [ %129, %land.rhs.4 ]
  br i1 %130, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %131 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %132 = call i64 @nish_arena_mark()
  %133 = call i8* @nish.UiNode.shown(%struct.UiNode* %131)
  %134 = call i8* @nish_arena_keep(i64 %132, i8* %133)
  %135 = call zeroext i1 @nish_str_eq(i8* %134, i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*))
  br label %land.end.3

land.end.3:
  %136 = phi i1 [ false, %land.end.4 ], [ %135, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.66 to i8*), i1 %136)
  %137 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %138 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %137, i32 0, i32 31
  %139 = load i1, i1* %138, align 1, !tbaa !32
  br i1 %139, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %140 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %141 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %140, i32 0, i32 32
  %142 = load i1, i1* %141, align 1, !tbaa !33
  br label %land.end.5

land.end.5:
  %143 = phi i1 [ false, %land.end.3 ], [ %142, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.67 to i8*), i1 %143)
  ret void
}

define internal void @Graph.constructor(%struct.Graph* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  %1 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  store %struct.Ui* %0, %struct.Ui** %1, align 8, !tbaa !44
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %3 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 1
  store %struct.Signal$i32* %2, %struct.Signal$i32** %3, align 8, !tbaa !45
  %4 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !44
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 1
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !45
  %9 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %8, i32 0, i32 0
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %9, align 8, !tbaa !15
  %11 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %6, %struct.Ref$i32* %10)
  %12 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 2
  store %struct.UiNode* %11, %struct.UiNode** %12, align 8, !tbaa !46
  ret void
}

define internal noundef zeroext i1 @Graph.before(%struct.Graph* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this, %struct.Graph* noundef nonnull readonly align 8 dereferenceable(24) nocapture %g) #1 {
entry:
  %next.addr = alloca %struct.Ui*, align 8
  %0 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !44
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 20
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !47
  store %struct.Ui* %3, %struct.Ui** %next.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %next.addr, align 8
  %5 = icmp ne %struct.Ui* %4, null
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.Ui*, %struct.Ui** %next.addr, align 8
  %7 = getelementptr inbounds %struct.Graph, %struct.Graph* %g, i32 0, i32 0
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !44
  %9 = icmp eq %struct.Ui* %6, %8
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  ret i1 %10
}

define internal void @graphs() #0 {
entry:
  %a.addr = alloca %struct.Graph*, align 8
  %Graph.obj = alloca %struct.Graph, align 8
  %b.addr = alloca %struct.Graph*, align 8
  %Graph.obj.1 = alloca %struct.Graph, align 8
  %c.addr = alloca %struct.Graph*, align 8
  %Graph.obj.2 = alloca %struct.Graph, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  call void @Graph.constructor(%struct.Graph* %Graph.obj, %struct.Rt* %1)
  store %struct.Graph* %Graph.obj, %struct.Graph** %a.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 288)
  %3 = bitcast i8* %2 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %3)
  call void @Graph.constructor(%struct.Graph* %Graph.obj.1, %struct.Rt* %3)
  store %struct.Graph* %Graph.obj.1, %struct.Graph** %b.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 288)
  %5 = bitcast i8* %4 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %5)
  call void @Graph.constructor(%struct.Graph* %Graph.obj.2, %struct.Rt* %5)
  store %struct.Graph* %Graph.obj.2, %struct.Graph** %c.addr, align 8
  %6 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %7 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %8 = call i1 @Graph.before(%struct.Graph* %6, %struct.Graph* %7)
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %10 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %11 = call i1 @Graph.before(%struct.Graph* %9, %struct.Graph* %10)
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.68 to i8*), i1 %12)
  %13 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %14 = getelementptr inbounds %struct.Graph, %struct.Graph* %13, i32 0, i32 1
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !45
  %16 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %15, i32 5)
  %17 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %18 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %19 = call i1 @Graph.before(%struct.Graph* %17, %struct.Graph* %18)
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %21 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %22 = call i1 @Graph.before(%struct.Graph* %20, %struct.Graph* %21)
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %land.end ], [ %22, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.69 to i8*), i1 %23)
  %24 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %25 = getelementptr inbounds %struct.Graph, %struct.Graph* %24, i32 0, i32 1
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %25, align 8, !tbaa !45
  %27 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %26, i32 6)
  %28 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %29 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %30 = call i1 @Graph.before(%struct.Graph* %28, %struct.Graph* %29)
  br i1 %30, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %31 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %32 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %33 = call i1 @Graph.before(%struct.Graph* %31, %struct.Graph* %32)
  br label %land.end.2

land.end.2:
  %34 = phi i1 [ false, %land.end.1 ], [ %33, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.70 to i8*), i1 %34)
  %35 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Graph, %struct.Graph* %35, i32 0, i32 1
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %36, align 8, !tbaa !45
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 7)
  %39 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %40 = getelementptr inbounds %struct.Graph, %struct.Graph* %39, i32 0, i32 2
  %41 = load %struct.UiNode*, %struct.UiNode** %40, align 8, !tbaa !46
  %42 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %41, i32 0, i32 14
  %43 = load i32, i32* %42, align 4, !tbaa !34
  %44 = icmp eq i32 %43, 6
  br i1 %44, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %45 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %46 = getelementptr inbounds %struct.Graph, %struct.Graph* %45, i32 0, i32 2
  %47 = load %struct.UiNode*, %struct.UiNode** %46, align 8, !tbaa !46
  %48 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %47, i32 0, i32 14
  %49 = load i32, i32* %48, align 4, !tbaa !34
  %50 = icmp eq i32 %49, 5
  br label %land.end.4

land.end.4:
  %51 = phi i1 [ false, %land.end.2 ], [ %50, %land.rhs.4 ]
  br i1 %51, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %52 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %53 = getelementptr inbounds %struct.Graph, %struct.Graph* %52, i32 0, i32 2
  %54 = load %struct.UiNode*, %struct.UiNode** %53, align 8, !tbaa !46
  %55 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %54, i32 0, i32 14
  %56 = load i32, i32* %55, align 4, !tbaa !34
  %57 = icmp eq i32 %56, 7
  br label %land.end.3

land.end.3:
  %58 = phi i1 [ false, %land.end.4 ], [ %57, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.71 to i8*), i1 %58)
  %59 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %60 = getelementptr inbounds %struct.Graph, %struct.Graph* %59, i32 0, i32 0
  %61 = load %struct.Ui*, %struct.Ui** %60, align 8, !tbaa !44
  %62 = getelementptr inbounds %struct.Ui, %struct.Ui* %61, i32 0, i32 0
  %63 = load %struct.Rt*, %struct.Rt** %62, align 8, !tbaa !48
  %64 = call %struct.Ui* @nish.makeUi(%struct.Rt* %63)
  %65 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %66 = getelementptr inbounds %struct.Graph, %struct.Graph* %65, i32 0, i32 0
  %67 = load %struct.Ui*, %struct.Ui** %66, align 8, !tbaa !44
  %68 = icmp eq %struct.Ui* %64, %67
  br i1 %68, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %69 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %70 = getelementptr inbounds %struct.Graph, %struct.Graph* %69, i32 0, i32 0
  %71 = load %struct.Ui*, %struct.Ui** %70, align 8, !tbaa !44
  %72 = getelementptr inbounds %struct.Ui, %struct.Ui* %71, i32 0, i32 0
  %73 = load %struct.Rt*, %struct.Rt** %72, align 8, !tbaa !48
  %74 = call %struct.Ui* @nish.makeUi(%struct.Rt* %73)
  %75 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %76 = getelementptr inbounds %struct.Graph, %struct.Graph* %75, i32 0, i32 0
  %77 = load %struct.Ui*, %struct.Ui** %76, align 8, !tbaa !44
  %78 = icmp eq %struct.Ui* %74, %77
  br label %land.end.5

land.end.5:
  %79 = phi i1 [ false, %land.end.3 ], [ %78, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.72 to i8*), i1 %79)
  ret void
}

define internal void @byHand(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.55 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %5 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %6 = getelementptr inbounds %struct.Text, %struct.Text* %5, i32 0, i32 0
  %7 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %6, align 8, !tbaa !22
  %8 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %4, %struct.Ref$$TextBuf* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %n.addr, align 8
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = call i8* @Named.frame(%struct.Named* %10)
  %12 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.55 to i8*))
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @Named.marked(%struct.Named* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  call void @same(i8* bitcast ({ i64, [55 x i8] }* @.str.73 to i8*), i8* %17, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %18 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %18, i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*))
  %20 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @nish.UiNode.shown(%struct.UiNode* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call zeroext i1 @nish_str_eq(i8* %23, i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*))
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.74 to i8*), i1 %24)
  %25 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @Named.marked(%struct.Named* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.75 to i8*), i8* %28, i8* bitcast ({ i64, [9 x i8] }* @.str.76 to i8*))
  %29 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %30 = call i8* @Named.frame(%struct.Named* %29)
  %31 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %32 = call i1 @nish.Text.set(%struct.Text* %31, i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*))
  %33 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @nish.UiNode.shown(%struct.UiNode* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call zeroext i1 @nish_str_eq(i8* %36, i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*))
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.77 to i8*), i1 %37)
  ret void
}

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %on) #2 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.UiNode* null, %struct.UiNode** %0, align 8, !tbaa !50
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %1, align 8, !tbaa !51
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %on, %struct.Signal$i32** %2, align 8, !tbaa !52
  ret void
}

define internal void @refused(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %gone.addr = alloca %struct.Signal$i32*, align 8
  %nodes.addr = alloca i32, align 4
  %foreign.addr = alloca %struct.Rt*, align 8
  %px.addr = alloca %struct.Signal$i32*, align 8
  %half.addr = alloca %struct.Signal$f64*, align 8
  %on.addr = alloca %struct.Signal$bool*, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %theirs.addr = alloca %struct.UiNode*, align 8
  %a.addr = alloca %struct.UiNode*, align 8
  %b.addr = alloca %struct.UiNode*, align 8
  %c.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 8)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %gap.addr, align 8
  %3 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %7 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %6, i32 0, i32 0
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !15
  %9 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %5, %struct.Ref$i32* %8)
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %9)
  store %struct.UiNode* %10, %struct.UiNode** %n.addr, align 8
  %11 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %12 = call i8* @Named.frame(%struct.Named* %11)
  %13 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 9)
  store %struct.Signal$i32* %13, %struct.Signal$i32** %gone.addr, align 8
  %14 = load %struct.Signal$i32*, %struct.Signal$i32** %gone.addr, align 8
  %15 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %14)
  %16 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !tbaa !54
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !42
  %20 = trunc i64 %19 to i32
  store i32 %20, i32* %nodes.addr, align 4
  %21 = call i8* @nish_alloc_struct(i64 288)
  %22 = bitcast i8* %21 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %22)
  store %struct.Rt* %22, %struct.Rt** %foreign.addr, align 8
  %23 = load %struct.Rt*, %struct.Rt** %foreign.addr, align 8
  %24 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %23, i32 5)
  store %struct.Signal$i32* %24, %struct.Signal$i32** %px.addr, align 8
  %25 = load %struct.Rt*, %struct.Rt** %foreign.addr, align 8
  %26 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %25, double 0x3FE0000000000000)
  store %struct.Signal$f64* %26, %struct.Signal$f64** %half.addr, align 8
  %27 = load %struct.Rt*, %struct.Rt** %foreign.addr, align 8
  %28 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %27, i1 true)
  store %struct.Signal$bool* %28, %struct.Signal$bool** %on.addr, align 8
  %29 = load %struct.Rt*, %struct.Rt** %foreign.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %29, i8* bitcast ({ i64, [7 x i8] }* @.str.78 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %30)
  %32 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %33 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %32, i32 0, i32 0
  %34 = load %struct.Ref$i32*, %struct.Ref$i32** %33, align 8, !tbaa !15
  %35 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %31, %struct.Ref$i32* %34)
  %36 = call %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* %35, i32 3)
  store %struct.UiNode* %36, %struct.UiNode** %theirs.addr, align 8
  %37 = load %struct.UiNode*, %struct.UiNode** %theirs.addr, align 8
  %38 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %37, i32 0, i32 11
  %39 = load i32, i32* %38, align 4, !tbaa !35
  %40 = icmp eq i32 %39, 1
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.UiNode*, %struct.UiNode** %theirs.addr, align 8
  %42 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %41, i32 0, i32 15
  %43 = load i32, i32* %42, align 4, !tbaa !36
  %44 = icmp eq i32 %43, 3
  br label %land.end

land.end:
  %45 = phi i1 [ false, %entry ], [ %44, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [57 x i8] }* @.str.79 to i8*), i1 %45)
  %46 = load %struct.UiNode*, %struct.UiNode** %theirs.addr, align 8
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 14
  %48 = load i32, i32* %47, align 4, !tbaa !34
  %49 = icmp eq i32 %48, 0
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.80 to i8*), i1 %49)
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %50)
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %half.addr, align 8
  %53 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %52, i32 0, i32 0
  %54 = load %struct.Ref$f64*, %struct.Ref$f64** %53, align 8, !tbaa !17
  %55 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %51, %struct.Ref$f64* %54)
  store %struct.UiNode* %55, %struct.UiNode** %a.addr, align 8
  %56 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %57 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %56, i32 0, i32 11
  %58 = load i32, i32* %57, align 4, !tbaa !35
  %59 = icmp eq i32 %58, 1
  br i1 %59, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %60 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %61 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %60, i32 0, i32 9
  %62 = load double, double* %61, align 8, !tbaa !27
  %63 = fcmp oeq double %62, 0x3FF0000000000000
  br label %land.end.1

land.end.1:
  %64 = phi i1 [ false, %land.end ], [ %63, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.81 to i8*), i1 %64)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %65)
  %67 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %68 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %67, i32 0, i32 0
  %69 = load %struct.Ref$bool*, %struct.Ref$bool** %68, align 8, !tbaa !19
  %70 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %66, %struct.Ref$bool* %69)
  store %struct.UiNode* %70, %struct.UiNode** %b.addr, align 8
  %71 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %72 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %71, i32 0, i32 11
  %73 = load i32, i32* %72, align 4, !tbaa !35
  %74 = icmp eq i32 %73, 1
  br i1 %74, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %75 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %76 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %75, i32 0, i32 31
  %77 = load i1, i1* %76, align 1, !tbaa !32
  %78 = xor i1 %77, true
  br label %land.end.2

land.end.2:
  %79 = phi i1 [ false, %land.end.1 ], [ %78, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.82 to i8*), i1 %79)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %80, i8* bitcast ({ i64, [5 x i8] }* @.str.83 to i8*))
  %82 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %83 = getelementptr inbounds %struct.Text, %struct.Text* %82, i32 0, i32 0
  %84 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %83, align 8, !tbaa !22
  %85 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %81, %struct.Ref$$TextBuf* %84)
  store %struct.UiNode* %85, %struct.UiNode** %c.addr, align 8
  %86 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %87 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %86, i32 0, i32 11
  %88 = load i32, i32* %87, align 4, !tbaa !35
  %89 = icmp eq i32 %88, 1
  br i1 %89, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %90 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @nish.UiNode.shown(%struct.UiNode* %90)
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call zeroext i1 @nish_str_eq(i8* %93, i8* bitcast ({ i64, [5 x i8] }* @.str.83 to i8*))
  br label %land.end.3

land.end.3:
  %95 = phi i1 [ false, %land.end.2 ], [ %94, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.84 to i8*), i1 %95)
  %96 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %97 = load %struct.Signal$i32*, %struct.Signal$i32** %gone.addr, align 8
  %98 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %97, i32 0, i32 0
  %99 = load %struct.Ref$i32*, %struct.Ref$i32** %98, align 8, !tbaa !15
  %100 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %96, %struct.Ref$i32* %99)
  %101 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %102 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %101, i32 0, i32 11
  %103 = load i32, i32* %102, align 4, !tbaa !35
  %104 = icmp eq i32 %103, 1
  br i1 %104, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %105 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %106 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %105, i32 0, i32 14
  %107 = load i32, i32* %106, align 4, !tbaa !34
  %108 = icmp eq i32 %107, 8
  br label %land.end.4

land.end.4:
  %109 = phi i1 [ false, %land.end.3 ], [ %108, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.85 to i8*), i1 %109)
  %110 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %111 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %112 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %111)
  %113 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %114 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %113, i32 0, i32 11
  %115 = load i32, i32* %114, align 4, !tbaa !35
  %116 = icmp eq i32 %115, 1
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.86 to i8*), i1 %116)
  %117 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %118 = load %struct.nish_array*, %struct.nish_array** %117, align 8, !tbaa !54
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !42
  %121 = trunc i64 %120 to i32
  %122 = load i32, i32* %nodes.addr, align 4
  %123 = icmp eq i32 %121, %122
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.87 to i8*), i1 %123)
  %124 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %125 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %124, i32 11)
  %126 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %127 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %126, i32 0, i32 14
  %128 = load i32, i32* %127, align 4, !tbaa !34
  %129 = icmp eq i32 %128, 11
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.88 to i8*), i1 %129)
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
  %6 = icmp ne %struct.Store$$Cx* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %8 = call i1 @nish.Store$$Cx.update(%struct.Store$$Cx* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define hidden noundef i32 @bindsInside(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !50
  store %struct.UiNode* %1, %struct.UiNode** %n.addr, align 8
  %2 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %3 = icmp ne %struct.UiNode* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !52
  %7 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %6, i32 0, i32 0
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !15
  %9 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %4, %struct.Ref$i32* %8)
  br label %if.end

if.end:
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %10, align 8, !tbaa !52
  %12 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %11)
  ret i32 %12
}

define internal void @busy(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %before.addr = alloca %struct.Signal$i32*, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %store.addr = alloca %struct.Store$$Cx*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 4)
  store %struct.Signal$i32* %1, %struct.Signal$i32** %before.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.Cx*
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 7)
  call void @Cx.constructor(%struct.Cx* %3, %struct.Ui* %4, %struct.Signal$i32* %5)
  store %struct.Cx* %3, %struct.Cx** %c.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 96)
  %7 = bitcast i8* %6 to %struct.Store$$Cx*
  %8 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %7, %struct.Rt* %rt, i32 %8)
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %store.addr, align 8
  %9 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = bitcast i8* %11 to %struct.Store$$Cx**
  %13 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %12, i64 0
  store %struct.Store$$Cx* %9, %struct.Store$$Cx** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %15 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %14)
  %16 = load %struct.Signal$i32*, %struct.Signal$i32** %before.addr, align 8
  %17 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %16, i32 0, i32 0
  %18 = load %struct.Ref$i32*, %struct.Ref$i32** %17, align 8, !tbaa !15
  %19 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %15, %struct.Ref$i32* %18)
  store %struct.UiNode* %19, %struct.UiNode** %n.addr, align 8
  %20 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %22 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 2
  store %struct.UiNode* %21, %struct.UiNode** %22, align 8, !tbaa !50
  %23 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %23, %struct.Cx* %24, i32 1)
  %26 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %25)
  %27 = icmp eq i32 %26, 7
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.89 to i8*), i1 %27)
  %28 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %29 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %28, i32 0, i32 11
  %30 = load i32, i32* %29, align 4, !tbaa !35
  %31 = icmp eq i32 %30, 2
  br i1 %31, label %land.rhs, label %land.end

land.rhs:
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 14
  %34 = load i32, i32* %33, align 4, !tbaa !34
  %35 = icmp eq i32 %34, 4
  br label %land.end

land.end:
  %36 = phi i1 [ false, %entry ], [ %35, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.90 to i8*), i1 %36)
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %before.addr, align 8
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 6)
  %39 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %40 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %39, i32 0, i32 14
  %41 = load i32, i32* %40, align 4, !tbaa !34
  %42 = icmp eq i32 %41, 6
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.91 to i8*), i1 %42)
  ret void
}

define hidden void @say(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !52
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 7
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.92 to i8*), %cond.true ], [ bitcast ({ i64, [6 x i8] }* @.str.93 to i8*), %cond.false ]
  call void @nish.TextBuf.str(%struct.TextBuf* %out, i8* %4)
  ret void
}

define internal void @swapped(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %store.addr = alloca %struct.Store$$Cx*, align 8
  %words.addr = alloca %struct.Ref$$TextBuf*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Cx*
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  %3 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 7)
  call void @Cx.constructor(%struct.Cx* %1, %struct.Ui* %2, %struct.Signal$i32* %3)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 96)
  %5 = bitcast i8* %4 to %struct.Store$$Cx*
  %6 = call i32 @nish.Rt.addStore(%struct.Rt* %rt, i32 1)
  call void @nish.Store$$Cx.constructor(%struct.Store$$Cx* %5, %struct.Rt* %rt, i32 %6)
  store %struct.Store$$Cx* %5, %struct.Store$$Cx** %store.addr, align 8
  %7 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_STORE, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to %struct.Store$$Cx**
  %11 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %10, i64 0
  store %struct.Store$$Cx* %7, %struct.Store$$Cx** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %12, %struct.Cx* %13, i32 1)
  store %struct.Ref$$TextBuf* %14, %struct.Ref$$TextBuf** %words.addr, align 8
  %15 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %15, i32 0, i32 0
  %17 = load %struct.Ui*, %struct.Ui** %16, align 8, !tbaa !51
  %18 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %17, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %19 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %words.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %18, %struct.Ref$$TextBuf* %19)
  store %struct.UiNode* %20, %struct.UiNode** %n.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @nish.UiNode.shown(%struct.UiNode* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call zeroext i1 @nish_str_eq(i8* %24, i8* bitcast ({ i64, [6 x i8] }* @.str.92 to i8*))
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.94 to i8*), i1 %25)
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 1
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %27, align 8, !tbaa !52
  %29 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %28, i32 8)
  %30 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %words.addr, align 8
  %31 = call %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* %30)
  %32 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %words.addr, align 8
  %33 = call i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* %32)
  %34 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %36 = call %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* %34, %struct.Cx* %35, i32 1)
  call void @nish.Rt.end(%struct.Rt* %rt)
  %37 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @nish.UiNode.shown(%struct.UiNode* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @same(i8* bitcast ({ i64, [59 x i8] }* @.str.95 to i8*), i8* %40, i8* bitcast ({ i64, [6 x i8] }* @.str.92 to i8*))
  ret void
}

define internal void @closed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 4)
  store %struct.Signal$i32* %1, %struct.Signal$i32** %gap.addr, align 8
  %2 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %2)
  %4 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %5 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %4, i32 0, i32 0
  %6 = load %struct.Ref$i32*, %struct.Ref$i32** %5, align 8, !tbaa !15
  %7 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %3, %struct.Ref$i32* %6)
  store %struct.UiNode* %7, %struct.UiNode** %n.addr, align 8
  %8 = call i1 @nish.Rt.close(%struct.Rt* %rt)
  %9 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !15
  %13 = call %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %14 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %13, i32 3)
  %15 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %16 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %15, i32 0, i32 11
  %17 = load i32, i32* %16, align 4, !tbaa !35
  %18 = icmp eq i32 %17, 1
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %20 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %19, i32 0, i32 16
  %21 = load i32, i32* %20, align 4, !tbaa !26
  %22 = icmp eq i32 %21, 3
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.96 to i8*), i1 %23)
  ret void
}

define internal void @scoped(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %tree.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %gap.addr = alloca %struct.Signal$i32*, align 8
  %words.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %n.addr = alloca %struct.UiNode*, align 8
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  store %struct.Ui* %0, %struct.Ui** %ui.addr, align 8
  %1 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %1)
  store %struct.Named* %Named.obj, %struct.Named** %tree.addr, align 8
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 8)
  store %struct.Signal$i32* %2, %struct.Signal$i32** %gap.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [5 x i8] }* @.str.97 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %3 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.36 to i8*), %struct.UiNode* %5)
  store %struct.UiNode* %6, %struct.UiNode** %n.addr, align 8
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %rt)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %7 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %8 = call i1 @nish.Scope.enter(%struct.Scope* %7)
  %9 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %10 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %11 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %10, i32 0, i32 0
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !15
  %13 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %9, %struct.Ref$i32* %12)
  %14 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %15 = getelementptr inbounds %struct.Text, %struct.Text* %14, i32 0, i32 0
  %16 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %15, align 8, !tbaa !22
  %17 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %13, %struct.Ref$$TextBuf* %16)
  %18 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %19 = call i1 @nish.Scope.leave(%struct.Scope* %18)
  %20 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %21 = call i8* @Named.frame(%struct.Named* %20)
  %22 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %23 = call i1 @nish.Scope.dispose(%struct.Scope* %22)
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.98 to i8*), i1 %23)
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %25 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %24, i32 40)
  %26 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %27 = call i1 @nish.Text.set(%struct.Text* %26, i8* bitcast ({ i64, [4 x i8] }* @.str.99 to i8*))
  %28 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %29 = call i64 @nish_arena_mark()
  %30 = call i8* @Named.marked(%struct.Named* %28)
  %31 = call i8* @nish_arena_keep(i64 %29, i8* %30)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.100 to i8*), i8* %31, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 14
  %34 = load i32, i32* %33, align 4, !tbaa !34
  %35 = icmp eq i32 %34, 8
  br i1 %35, label %land.rhs, label %land.end

land.rhs:
  %36 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @nish.UiNode.shown(%struct.UiNode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  %40 = call zeroext i1 @nish_str_eq(i8* %39, i8* bitcast ({ i64, [5 x i8] }* @.str.97 to i8*))
  br label %land.end

land.end:
  %41 = phi i1 [ false, %entry ], [ %40, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.101 to i8*), i1 %41)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [13 x i8] }* @.str.102 to i8*))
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
  call void @each(%struct.Rt* %8)
  %9 = call i8* @nish_alloc_struct(i64 288)
  %10 = bitcast i8* %9 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %10)
  call void @again(%struct.Rt* %10)
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  call void @thrice(%struct.Rt* %12)
  %13 = call i8* @nish_alloc_struct(i64 288)
  %14 = bitcast i8* %13 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %14)
  call void @clamped(%struct.Rt* %14)
  %15 = call i8* @nish_alloc_struct(i64 288)
  %16 = bitcast i8* %15 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %16)
  call void @unchanged(%struct.Rt* %16)
  %17 = call i8* @nish_alloc_struct(i64 288)
  %18 = bitcast i8* %17 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %18)
  call void @rebound(%struct.Rt* %18)
  call void @graphs()
  %19 = call i8* @nish_alloc_struct(i64 288)
  %20 = bitcast i8* %19 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %20)
  call void @byHand(%struct.Rt* %20)
  %21 = call i8* @nish_alloc_struct(i64 288)
  %22 = bitcast i8* %21 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %22)
  call void @refused(%struct.Rt* %22)
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  call void @busy(%struct.Rt* %24)
  %25 = call i8* @nish_alloc_struct(i64 288)
  %26 = bitcast i8* %25 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %26)
  call void @swapped(%struct.Rt* %26)
  %27 = call i8* @nish_alloc_struct(i64 288)
  %28 = bitcast i8* %27 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %28)
  call void @closed(%struct.Rt* %28)
  %29 = call i8* @nish_alloc_struct(i64 288)
  %30 = bitcast i8* %29 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %30)
  call void @scoped(%struct.Rt* %30)
  %31 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %32 = call i32 @nish.Suite.done(%struct.Suite* %31)
  ret i32 %32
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

!llvm.module.flags = !{!55, !56, !57, !58, !59}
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
!14 = !{!"Signal$i32", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{!"Signal$f64", !13, i64 0}
!17 = !{!16, !13, i64 0}
!18 = !{!"Signal$bool", !13, i64 0}
!19 = !{!18, !13, i64 0}
!20 = !{!"i32", !6, i64 0}
!21 = !{!"Text", !13, i64 0, !20, i64 8}
!22 = !{!21, !13, i64 0}
!23 = !{!"double", !6, i64 0}
!24 = !{!"i1", !6, i64 0}
!25 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !23, i64 72, !20, i64 80, !20, i64 84, !13, i64 88, !13, i64 96, !20, i64 104, !20, i64 108, !20, i64 112, !20, i64 116, !20, i64 120, !20, i64 124, !20, i64 128, !20, i64 132, !20, i64 136, !23, i64 144, !23, i64 152, !20, i64 160, !20, i64 164, !20, i64 168, !20, i64 172, !24, i64 176, !24, i64 177, !24, i64 178, !24, i64 179, !24, i64 180, !24, i64 181}
!26 = !{!25, !20, i64 112}
!27 = !{!25, !23, i64 72}
!28 = !{!25, !20, i64 116}
!29 = !{!25, !20, i64 120}
!30 = !{!25, !20, i64 128}
!31 = !{!25, !20, i64 132}
!32 = !{!25, !24, i64 178}
!33 = !{!25, !24, i64 179}
!34 = !{!25, !20, i64 104}
!35 = !{!25, !20, i64 84}
!36 = !{!25, !20, i64 108}
!37 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !20, i64 64, !20, i64 68, !23, i64 72, !24, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152}
!38 = !{!37, !13, i64 8}
!39 = !{!"Dirty", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !23, i64 80, !23, i64 88, !20, i64 96, !24, i64 100, !24, i64 101, !24, i64 102, !24, i64 103}
!40 = !{!39, !24, i64 100}
!41 = !{!25, !13, i64 64}
!42 = !{!9, !7, i64 0}
!43 = !{!"Graph", !13, i64 0, !13, i64 8, !13, i64 16}
!44 = !{!43, !13, i64 0}
!45 = !{!43, !13, i64 8}
!46 = !{!43, !13, i64 16}
!47 = !{!37, !13, i64 152}
!48 = !{!37, !13, i64 0}
!49 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16}
!50 = !{!49, !13, i64 16}
!51 = !{!49, !13, i64 0}
!52 = !{!49, !13, i64 8}
!53 = !{!"Rt", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152, !13, i64 160, !13, i64 168, !13, i64 176, !13, i64 184, !13, i64 192, !13, i64 200, !13, i64 208, !13, i64 216, !13, i64 224, !20, i64 232, !20, i64 236, !20, i64 240, !20, i64 244, !20, i64 248, !20, i64 252, !20, i64 256, !20, i64 260, !20, i64 264, !20, i64 268, !20, i64 272, !20, i64 276, !24, i64 280, !24, i64 281}
!54 = !{!53, !13, i64 0}
!55 = !{i32 8, !"cf-protection-branch", i32 1}
!56 = !{i32 8, !"cf-protection-return", i32 1}
!57 = !{i32 8, !"branch-target-enforcement", i32 1}
!58 = !{i32 8, !"sign-return-address", i32 1}
!59 = !{i32 4, !"probe-stack", !"inline-asm"}
