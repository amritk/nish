%struct.Line = type { %struct.Row*, %struct.TextInput* }
%struct.Built = type { %struct.nish_array* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.TextInput = type { %struct.UiNode*, %struct.UiNode*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$f64*, %struct.Ui*, %struct.Desk*, %struct.Text*, %struct.Signal$i32*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Draft*, %struct.Log*, %struct.TextBuf*, double, double, double, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1 }
%struct.Row = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, double }
%struct.Named = type { %struct.Ui*, %struct.nish_array* }
%struct.World = type { %struct.Suite*, %struct.Ui*, %struct.Input*, %struct.UiNode* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.Scroll = type { %struct.UiNode*, %struct.Signal$f64*, %struct.Signal$f64*, %struct.UiNode*, %struct.Axis*, %struct.Axis*, %struct.Handler*, double, double, double }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.VirtualList = type { %struct.UiNode*, %struct.Scroll*, %struct.Signal$i32*, %struct.nish_array*, %struct.Scope*, double, %struct.Heights*, double, i32, i32, i32, i32, i32, i32 }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.Sides = type { double, double, double, double }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Name = type { i8*, %struct.UiNode* }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Heights = type { double, %struct.nish_array*, i32 }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Desk = type { %struct.Ui*, %struct.Desk*, %struct.TextInput*, %struct.GfxWritten*, %struct.TextBuf*, %struct.TextBuf*, i32, i1, i1, %struct.TextInput* }
%struct.Draft = type { %struct.TextBuf*, i32, i1 }
%struct.Log = type { %struct.TextBuf*, %struct.nish_array*, i32, i32, i32, i32, i32 }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.GfxWritten = type { i32, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Axis = type { %struct.Signal$f64*, %struct.UiNode*, double, double, double, double, double, double, double, double, double, double, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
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
%struct.Routing = type { i1, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Handler*, %struct.UiNode*, %struct.Pace*, double, %struct.Sides*, %struct.Input*, %struct.Handler*, %struct.Handler*, double, double }
%struct.Signal$$Theme = type { %struct.Ref$$Theme* }
%struct.Ref$$Theme = type { %struct.Rt*, i32, i32, %struct.Theme* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.Pace = type { double, double, double, double, double, i1, double, double }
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
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_BUILT.data = global [1 x %struct.Built*] zeroinitializer, align 16
@nish_storage_0_BUILT = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Built*]* @nish_storage_0_BUILT.data to i8*) }, align 8
@nish_storage_0_TEXTS.data = global [40 x %struct.Text*] zeroinitializer, align 16
@nish_storage_0_TEXTS = internal global %struct.nish_array { i64 40, i64 40, i8* bitcast ([40 x %struct.Text*]* @nish_storage_0_TEXTS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"one two three\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"page\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"field\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"view\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"body\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"label\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"caret\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"tint\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"middle\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"last\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a frame after nothing\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"layout, paint\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a move of the cursor\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"layout field view, paint caret\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a selection\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"layout field view tint, paint caret\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a move that scrolls\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"layout field view, paint tint caret body middle last label\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a move to where it is\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"an undo of nothing\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a letter marks\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"field:layout view:layout body:layout label:layout\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a letter\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"layout field view body label, paint caret\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a write of the program\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"layout field view body label, paint\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"it starts at the top\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the focus brings the field into the view\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"it can be scrolled away\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a key brings it back\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so does what is typed\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the field has Home and End, not the view\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"an arrow that it has no use for goes to the view\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"written\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a write of the program shows the cursor too\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"but scrolls nothing without the focus\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"item \00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the second row has a field\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the field writes the text of its item\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"item 1!\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"which has nothing of a composition\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"the composition goes into the item it was for\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"item 1!ab\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"which has no letter of the first\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the cursor is at its end\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the list has the focus\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"?\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"what is typed goes nowhere\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"and the item from before cannot be undone in it\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"one row shows the item, as it was left\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"1: item 1!ab\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one two\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a finger that lands takes no focus\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"and the host is told that it is on a field\00" }, align 8
@nish_storage_1_GFX_TEXT = external global %struct.nish_array, align 8
@.str.64 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a tap does\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and puts the cursor\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"on|e two\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the finger is off the field\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a finger that moves scrolls the page\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"and neither moves the cursor nor selects\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"|one two\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a finger beside the field is on none\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a long text of one row, wider than its field\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a finger across the row scrolls it\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and leaves the cursor\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"|a long text of one row, wider than its field\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"it stays there\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a key that changes nothing scrolls nothing\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"ui_text_input_frames\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(288) nocapture) #2
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #0
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture) #1
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(288) nocapture) #2
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #2
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #2
declare noundef zeroext i1 @nish.Text.spliceBytes(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Text.wrote(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Suite.pass(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noundef zeroext i1 @nish.Suite.fail(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare void @nish.Suite.skip(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noundef zeroext i1 @nish.Suite.ok(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Suite.eqBool(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Suite.eqI32(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Suite.eqI64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i64 noundef, i64 noundef) #2
declare noundef zeroext i1 @nish.Suite.eqF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Suite.nearF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Suite.eqStr(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noundef zeroext i1 @nish.Suite.contains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noundef zeroext i1 @nish.Suite.containsAll(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #2
declare noundef zeroext i1 @nish.Suite.eqLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #2
declare noundef i32 @nish.Suite.done(%struct.Suite* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare noundef zeroext i1 @nish.isNode(%struct.UiNode* noundef readonly align 8 nocapture, %struct.UiNode* noundef readonly align 8 nocapture) #4
declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #2
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(184) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexCol(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexRowReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexColReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexNowrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.flexWrapReverse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.justifyEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.itemsBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentBetween(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentAround(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.contentEvenly(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStretch(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfStart(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfEnd(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfCenter(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.selfBaseline(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.grow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.basisAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.widthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.heightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minWidthAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.minHeightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxWidthNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxHeightNone(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.aspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.gapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.paddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.border(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.borderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.margin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginLeftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginTopAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginRightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.marginBottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.relative(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.left(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.leftAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.right(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rightAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bottomAuto(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.font(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Face* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.maxLines(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.rounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.shift(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.clip(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.fit(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.UiNode.imageBox(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.Shape* noundef nonnull align 8 dereferenceable(64)) #0
declare noundef double @nish.UiNode.inset(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef double @nish.UiNode.edge(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i8* noundef nonnull noalias readonly align 8) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.topmost(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #3
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerDown(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerUp(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onPointerMove(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onWheel(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onDrag(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onReveal(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.onText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.pointerEvents(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.tabIndex(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.inputs(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(80) %struct.NodeInput* @nish.UiNode.slots(%struct.UiNode* noundef nonnull align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFlow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWrap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindJustify(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindItems(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindContent(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindSelf(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGrow(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindShrink(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasis(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBasisPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMinHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxWidthPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMaxHeightPct(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAspectRatio(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapX(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindGapY(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPaddingBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorder(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBorderBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMargin(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindMarginBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindLeft(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindTop(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRight(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBottom(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindRounded(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindF64(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.take(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.isAbsolute(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.UiNode.put(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.own(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.either(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, double noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.outer(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.inner(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #0
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #2
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.x(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.y(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.w(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef double @nish.UiNode.h(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.UiNode.glyphs(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i8 @nish.UiNode.glyph(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef align 8 %struct.TextLines* @nish.UiNode.lines(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #2
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(80) %struct.Scroll* @nish.scrollView(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.TextInput.constructor(%struct.TextInput* noundef nonnull noalias align 8 dereferenceable(264) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Desk* noundef nonnull align 8 dereferenceable(64), %struct.Text* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* noundef nonnull align 8 dereferenceable(264)) #2
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.password(%struct.TextInput* noundef nonnull align 8 dereferenceable(264)) #2
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.undoBytes(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef) #2
declare void @nish.TextInput.show(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.Text* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.TextInput.undo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.redo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.select(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.TextInput.insert(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.TextInput.turn(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.redraw(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.sync(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.own(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.canWrite(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare void @nish.TextInput.put(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.TextInput.low(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef i32 @nish.TextInput.top(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef zeroext i1 @nish.TextInput.type(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextInput.change(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextInput.joins(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextInput.erase(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare void @nish.TextInput.moveTo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext) #2
declare void @nish.TextInput.compose(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextInput.commit(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.endComposing(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.holdKeys(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.stop(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.isStale(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare void @nish.TextInput.refresh(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.draw(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.drawComposing(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.drawUnit(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.TextInput.unitSize(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.TextInput.composedSize(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef i32 @nish.TextInput.toShown(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextInput.toValue(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextInput.shownCursor(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.find(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef double @nish.TextInput.lineHigh(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef i32 @nish.TextInput.under(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.TextInput.place(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef double @nish.TextInput.near(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #1
declare noundef double @nish.TextInput.reach(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef, double noundef, double noundef, i32 noundef) #1
declare void @nish.TextInput.slide(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.go(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.TextInput.canGo(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #1
declare void @nish.TextInput.due(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.strike(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.TextInput.breakLine(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.command(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.TextInput.copy(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #2
declare noundef i32 @nish.TextInput.nextTo(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #3
declare void @nish.TextInput.sideways(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef i32 @nish.TextInput.lineEnd(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext) #2
declare noundef i32 @nish.TextInput.page(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef zeroext i1 @nish.TextInput.vertical(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext, i32 noundef, i1 noundef zeroext) #2
declare void @nish.TextInput.pickWord(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare void @nish.TextInput.pickLine(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.textInput(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Text* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(88) %struct.VirtualList* @nish.virtualList(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i32 noundef) #2
declare void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @Named.as(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef nonnull align 8 i8* @Named.marked(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 i8* @Named.frame(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 i8* @Named.list(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #2
declare void @World.constructor(%struct.World* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Suite* noundef nonnull align 8 dereferenceable(32), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare void @World.draw(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @World.field(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #2
declare void @World.focus(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @World.is(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.box(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #2
declare noundef nonnull align 8 i8* @World.copied(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #2
declare void @World.key(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #2
declare void @World.ctrl(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.chord(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare void @World.mouse(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @World.click(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #2
declare void @World.write(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.bytes(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #2
declare void @World.type(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.paste(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.compose(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare void @World.edit(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #2
declare void @World.select(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #2
declare void @World.composing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(160) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #2
declare noundef align 8 %struct.Scope* @nish.Ui.enterOwner(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare void @nish.Ui.reveal(%struct.Ui* noundef nonnull readonly align 8 dereferenceable(160) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.Ui.focusSignal(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$$Theme* @nish.Ui.theme(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare void @nish.Ui.followFocus(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.Ui.font(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.image(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i32 noundef, i32 noundef) #2
declare void @nish.Ui.viewport(%struct.Ui* noundef nonnull align 8 dereferenceable(160) nocapture, i32 noundef, i32 noundef, double noundef) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #2
declare void @nish.Scroll.constructor(%struct.Scroll* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef double @nish.Scroll.endX(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare noundef double @nish.Scroll.endY(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #1
declare noundef zeroext i1 @nish.Scroll.by(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef) #2
declare void @nish.Scroll.show(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Scroll.halt(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare void @nish.Scroll.tall(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture, double noundef) #2
declare void @nish.Scroll.fit(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare void @nish.Scroll.place(%struct.Scroll* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare void @nish.VirtualList.constructor(%struct.VirtualList* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8), i32 noundef, i1 noundef zeroext, i32 noundef) #2
declare noundef i32 @nish.VirtualList.first(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.VirtualList.last(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare void @nish.VirtualList.scrollToIndex(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #2
declare void @nish.VirtualList.aim(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #2
declare noundef i32 @nish.VirtualList.items(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #1
declare noundef double @nish.VirtualList.startOf(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.VirtualList.rowAt(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, double noundef, i32 noundef) #3
declare void @nish.VirtualList.place(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #2
declare noundef i32 @nish.VirtualList.need(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.VirtualList.grow(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.VirtualList.sort(%struct.VirtualList* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #2
declare void @nish.VirtualList.point(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.VirtualList.measure(%struct.VirtualList* noundef nonnull align 8 dereferenceable(88) nocapture) #2
declare void @nish.Input.constructor(%struct.Input* noundef nonnull noalias align 8 dereferenceable(104), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef align 8 %struct.UiNode* @nish.Input.hit(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.take(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.TermEvent* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare void @nish.Input.move(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.press(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.release(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.pointer(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.Input.touch(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, i32 noundef, double noundef, double noundef, i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Input.tick(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Input.wheel(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.key(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.Input.leave(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Input.drop(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Input.pull(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef, double noundef) #2
declare void @nish.Input.drag(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef, double noundef, i32 noundef) #0
declare void @nish.Input.dragTo(%struct.Input* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef, double noundef, i32 noundef) #2
declare void @nish.Input.capture(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #2
declare void @nish.Input.begin(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8) #2
declare void @nish.Input.hover(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #2
declare void @nish.Input.hold(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8) #2
declare void @nish.Input.mark(%struct.Input* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef align 8, %struct.UiNode* noundef align 8, i1 noundef zeroext) #2
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #0
declare void @nish.Focus.constructor(%struct.Focus* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #2
declare noundef align 8 %struct.UiNode* @nish.Focus.node(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Focus.focus(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Focus.blur(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.next(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.previous(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare void @nish.Focus.take(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #2
declare noundef zeroext i1 @nish.Focus.place(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Focus.step(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, i1 noundef zeroext) #2
declare noundef align 8 %struct.UiNode* @nish.Focus.nearest(%struct.Focus* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef readonly align 8 nocapture, i1 noundef zeroext) #1
declare void @nish.Focus.moveTo(%struct.Focus* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.UiNode* noundef align 8) #2
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #1
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare void @Name.constructor(%struct.Name* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.Heights.constructor(%struct.Heights* noundef nonnull noalias align 8 dereferenceable(24) nocapture, double noundef) #0
declare noundef double @nish.Heights.at(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #3
declare noundef i32 @nish.Heights.find(%struct.Heights* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Heights.put(%struct.Heights* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, double noundef) #2
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare void @nish.Desk.constructor(%struct.Desk* noundef nonnull noalias align 8 dereferenceable(64) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Desk* noundef align 8) #0
declare noundef align 8 %struct.TextInput* @nish.Desk.now(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #1
declare void @nish.Desk.lose(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.Desk.leave(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.Desk.fits(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Desk.holds(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Desk.listen(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture) #2
declare void @nish.Desk.ask(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.Desk.fill(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Desk.aim(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Desk.area(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Desk.hear(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture) #2
declare void @nish.Desk.edit(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Desk.move(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Desk.settle(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef i32 @nish.Desk.valueAt(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #2
declare noundef i32 @nish.Desk.boxAt(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.Draft.open(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.Draft.put(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #2
declare void @nish.Draft.close(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.Log.constructor(%struct.Log* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #0
declare void @nish.Log.clear(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.Log.place(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #4
declare noundef i32 @nish.Log.word(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Log.write(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Log.size(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Log.isJoined(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Log.goesOn(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #1
declare void @nish.Log.note(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Log.forget(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare noundef i32 @nish.Log.lastCost(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #3
declare void @nish.Log.trim(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #0
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8 noundef) #0
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #2
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #2
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, double noundef) #2
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #2
declare noundef zeroext i1 @nish.TextBuf.spliceBytes(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.GfxWritten.take(%struct.GfxWritten* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare noundef i8 @nish.GfxWritten.byte(%struct.GfxWritten* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Axis.constructor(%struct.Axis* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), i1 noundef zeroext) #2
declare noundef double @nish.Axis.near(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare noundef double @nish.Axis.now(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #1
declare noundef zeroext i1 @nish.Axis.canGo(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Axis.go(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Axis.mark(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Axis.grab(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.follow(%struct.Axis* noundef nonnull readonly align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Axis.launch(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #0
declare void @nish.Axis.carry(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #2
declare noundef zeroext i1 @nish.Axis.coast(%struct.Axis* noundef nonnull align 8 dereferenceable(104) nocapture, double noundef) #2
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #2
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #0
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #2
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #1
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #2
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #2
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #1
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #2
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #2
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #2
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #3
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #2
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #2
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #0
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #0
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #0
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #1
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #0
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #2
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #0
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #2
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(104) nocapture, %struct.Layout* noundef nonnull align 8 dereferenceable(168)) #0
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Dirty.shift(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare void @nish.Dirty.afterLayout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #0
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #0
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare noundef double @nish.Dirty.tall(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.Dirty.settle(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull align 8 dereferenceable(104) nocapture) #2
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(104) nocapture) #2
declare void @nish.Layout.constructor(%struct.Layout* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #0
declare noundef i32 @nish.Layout.add(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef double @nish.Layout.length(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.put(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.Layout.choice(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.choose(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Layout.isSeen(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isFixed(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isApart(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.resize(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.box(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.forget(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Layout.isLaidOut(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.isDone(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Layout.begin(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Layout.run(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare void @nish.Layout.shift(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Layout.inside(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.tall(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef double @nish.Layout.got(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Layout.keep(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #0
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
declare noundef nonnull align 8 dereferenceable(96) %struct.Frame* @nish.Layout.enter(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef) #0
declare void @nish.Layout.leave(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef double @nish.Layout.widthIn(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef double @nish.Layout.fit(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef) #0
declare noundef double @nish.Layout.byRatio(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.contentHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef) #0
declare noundef double @nish.Layout.heightAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Layout.answerWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.Layout.answerHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef, double noundef) #2
declare void @nish.Layout.drain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture) #2
declare void @nish.Layout.advance(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.ask(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, double noundef) #2
declare noundef double @nish.Layout.imageHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, double noundef) #1
declare noundef double @nish.Layout.imageWidth(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare void @nish.Layout.sumWidths(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare void @nish.Layout.sumColumns(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare noundef double @nish.Layout.share(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.givenHeight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.flow(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare noundef zeroext i1 @nish.Layout.sizeItems(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare noundef double @nish.Layout.itemWidth(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Layout.sizeItem(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.within(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.leastOf(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare noundef double @nish.Layout.lineLimit(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.breakLines(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.endLine(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Layout.lineEnd(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Layout.flexLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Layout.flexLine(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef double @nish.Layout.weight(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.sizeAcross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture) #2
declare noundef double @nish.Layout.itemHeight(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Layout.isOnBaseline(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Layout.isFirm(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i1 noundef zeroext) #1
declare void @nish.Layout.findShared(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare noundef double @nish.Layout.sizeLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.spread(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Layout.alignLines(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext, double noundef) #2
declare void @nish.Layout.alignMain(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #2
declare void @nish.Layout.alignCross(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #2
declare noundef double @nish.Layout.offset(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, double noundef, i1 noundef zeroext) #4
declare void @nish.Layout.findBaseline(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.settleAll(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull align 8 dereferenceable(96) nocapture, i1 noundef zeroext) #2
declare void @nish.Layout.settle(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Layout.settleAbsolute(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i1 noundef zeroext) #0
declare void @nish.Layout.sizeApart(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef double @nish.Layout.between(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, double noundef) #1
declare noundef double @nish.Layout.absoluteAt(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.Frame* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, double noundef, double noundef) #0
declare void @nish.Layout.sizeTop(%struct.Layout* noundef nonnull align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #2
declare void @nish.Layout.snapAll(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #2
declare void @nish.Layout.snap(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), double noundef, double noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Layout.snapped(%struct.Layout* noundef nonnull readonly align 8 dereferenceable(168) nocapture, double noundef) #1
declare void @nish.Store$$Binding$i32.constructor(%struct.Store$$Binding$i32* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$i32.node(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$i32.computedI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$i32.computedF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$i32.computedBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$i32.computedStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$i32.spareText(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$i32.act(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$i32.effect(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$i32.handler(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$i32.mine(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$i32.repoint(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxI32(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxF64(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxBool(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.setCtxStr(%struct.Store$$Binding$i32* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.updateText(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$i32.update(%struct.Store$$Binding$i32* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.Store$$Binding$f64.constructor(%struct.Store$$Binding$f64* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$f64.node(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$f64.computedI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$f64.computedF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$f64.computedBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$f64.computedStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$f64.spareText(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$f64.act(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$f64.effect(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$f64.handler(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$f64.mine(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$f64.repoint(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxI32(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxF64(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxBool(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.setCtxStr(%struct.Store$$Binding$f64* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.updateText(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$f64.update(%struct.Store$$Binding$f64* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.Store$$Binding$bool.constructor(%struct.Store$$Binding$bool* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$bool.node(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$bool.computedI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$bool.computedF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$bool.computedBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$bool.computedStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$bool.spareText(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$bool.act(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$bool.effect(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$bool.handler(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$bool.mine(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$bool.repoint(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxI32(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxF64(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxBool(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.setCtxStr(%struct.Store$$Binding$bool* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.updateText(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$bool.update(%struct.Store$$Binding$bool* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.Store$$Binding$$TextBuf.constructor(%struct.Store$$Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$$TextBuf.node(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Binding$$TextBuf.computedI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Binding$$TextBuf.computedF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Binding$$TextBuf.computedBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Binding$$TextBuf.computedStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Binding$$TextBuf.spareText(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Binding$$TextBuf.act(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Binding$$TextBuf.effect(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Binding$$TextBuf.handler(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.mine(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.repoint(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxI32(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxF64(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxBool(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.setCtxStr(%struct.Store$$Binding$$TextBuf* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32)) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.updateText(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Binding$$TextBuf.update(%struct.Store$$Binding$$TextBuf* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #2
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.Signal$$Theme.constructor(%struct.Signal$$Theme* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$$Theme* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.get(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Signal$$Theme.peek(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$$Theme.set(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #2
declare noundef zeroext i1 @nish.Signal$$Theme.dispose(%struct.Signal$$Theme* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare void @nish.Ref$$Theme.constructor(%struct.Ref$$Theme* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.Theme* noundef nonnull align 8 dereferenceable(184)) #0
declare noundef zeroext i1 @nish.Ref$$Theme.live(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.get(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(184) %struct.Theme* @nish.Ref$$Theme.peek(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.en$Stale* @nish.Ref$$Theme.read(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$$Theme.dispose(%struct.Ref$$Theme* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #0
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #2
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Pace.land(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Pace.forget(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare noundef zeroext i1 @nish.Pace.isAway(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.move(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Pace.lift(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Pace.isAlong(%struct.Pace* noundef nonnull readonly align 8 dereferenceable(64) nocapture, double noundef, double noundef) #1
declare void @nish.Pace.keep(%struct.Pace* noundef nonnull align 8 dereferenceable(64) nocapture, double noundef, double noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #2
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.Frame.constructor(%struct.Frame* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(184)) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #6
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal void @Line.constructor(%struct.Line* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Row* noundef nonnull align 8 dereferenceable(32) %row, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) %field) #0 {
entry:
  %0 = getelementptr inbounds %struct.Line, %struct.Line* %this, i32 0, i32 0
  store %struct.Row* %row, %struct.Row** %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.Line, %struct.Line* %this, i32 0, i32 1
  store %struct.TextInput* %field, %struct.TextInput** %1, align 8, !tbaa !5
  ret void
}

define internal noundef align 8 %struct.Text* @textAt(i32 noundef %i) #1 {
entry:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = icmp slt i32 %i, 40
  br label %land.end

land.end:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs ]
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = sext i32 %i to i64
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TEXTS, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %6 = bitcast i8* %5 to %struct.Text**
  %7 = getelementptr inbounds %struct.Text*, %struct.Text** %6, i64 %3
  %8 = load %struct.Text*, %struct.Text** %7, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %9 = phi %struct.Text* [ %8, %cond.true ], [ null, %cond.false ]
  ret %struct.Text* %9
}

define internal void @turnRows() #2 {
entry:
  %built.addr = alloca %struct.Built*, align 8
  %line.addr = alloca %struct.Line*, align 8
  %forof.idx = alloca i64, align 8
  %text.addr = alloca %struct.Text*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_BUILT, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = bitcast i8* %1 to %struct.Built**
  %3 = getelementptr inbounds %struct.Built*, %struct.Built** %2, i64 0
  %4 = load %struct.Built*, %struct.Built** %3, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Built* %4, %struct.Built** %built.addr, align 8
  %5 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %6 = icmp eq %struct.Built* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %7 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %8 = getelementptr inbounds %struct.Built, %struct.Built* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !18
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %10 = load i64, i64* %forof.idx, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %13 = icmp ult i64 %10, %12
  br i1 %13, label %forof.body, label %forof.end

forof.body:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %16 = bitcast i8* %15 to %struct.Line**
  %17 = getelementptr inbounds %struct.Line*, %struct.Line** %16, i64 %10
  %18 = load %struct.Line*, %struct.Line** %17, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Line* %18, %struct.Line** %line.addr, align 8
  %19 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %20 = getelementptr inbounds %struct.Line, %struct.Line* %19, i32 0, i32 0
  %21 = load %struct.Row*, %struct.Row** %20, align 8, !tbaa !4
  %22 = getelementptr inbounds %struct.Row, %struct.Row* %21, i32 0, i32 1
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !22
  %24 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %23)
  %25 = call %struct.Text* @textAt(i32 %24)
  store %struct.Text* %25, %struct.Text** %text.addr, align 8
  %26 = load %struct.Text*, %struct.Text** %text.addr, align 8
  %27 = icmp ne %struct.Text* %26, null
  br i1 %27, label %land.rhs, label %land.end

land.rhs:
  %28 = load %struct.Text*, %struct.Text** %text.addr, align 8
  %29 = getelementptr inbounds %struct.Text, %struct.Text* %28, i32 0, i32 0
  %30 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %29, align 8, !tbaa !25
  %31 = getelementptr inbounds %struct.Ref$$TextBuf, %struct.Ref$$TextBuf* %30, i32 0, i32 1
  %32 = load i32, i32* %31, align 4, !tbaa !27
  %33 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %34 = getelementptr inbounds %struct.Line, %struct.Line* %33, i32 0, i32 1
  %35 = load %struct.TextInput*, %struct.TextInput** %34, align 8, !tbaa !5
  %36 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %35, i32 0, i32 7
  %37 = load %struct.Text*, %struct.Text** %36, align 8, !tbaa !30
  %38 = getelementptr inbounds %struct.Text, %struct.Text* %37, i32 0, i32 0
  %39 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %38, align 8, !tbaa !25
  %40 = getelementptr inbounds %struct.Ref$$TextBuf, %struct.Ref$$TextBuf* %39, i32 0, i32 1
  %41 = load i32, i32* %40, align 4, !tbaa !27
  %42 = icmp ne i32 %32, %41
  br label %land.end

land.end:
  %43 = phi i1 [ false, %forof.body ], [ %42, %land.rhs ]
  br i1 %43, label %if.then.1, label %if.end.1

if.then.1:
  %44 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %45 = getelementptr inbounds %struct.Line, %struct.Line* %44, i32 0, i32 1
  %46 = load %struct.TextInput*, %struct.TextInput** %45, align 8, !tbaa !5
  %47 = load %struct.Text*, %struct.Text** %text.addr, align 8
  call void @nish.TextInput.show(%struct.TextInput* %46, %struct.Text* %47)
  br label %if.end.1

if.end.1:
  br label %forof.inc

forof.inc:
  %48 = load i64, i64* %forof.idx, align 8
  %49 = add i64 %48, 1
  store i64 %49, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret void
}

define hidden noundef nonnull align 8 dereferenceable(184) %struct.UiNode* @buildRow(%struct.Row* noundef nonnull align 8 dereferenceable(32) %row) #2 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %box.addr = alloca %struct.UiNode*, align 8
  %field.addr = alloca %struct.TextInput*, align 8
  %line.addr = alloca %struct.Line*, align 8
  %built.addr = alloca %struct.Built*, align 8
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !31
  store %struct.Ui* %1, %struct.Ui** %ui.addr, align 8
  %2 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %3 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %2)
  store %struct.UiNode* %3, %struct.UiNode** %box.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.Text*
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = getelementptr inbounds %struct.Ui, %struct.Ui* %7, i32 0, i32 0
  %9 = load %struct.Rt*, %struct.Rt** %8, align 8, !tbaa !33
  call void @nish.Text.constructor(%struct.Text* %6, %struct.Rt* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %10 = call %struct.TextInput* @nish.textInput(%struct.Ui* %4, %struct.Text* %6)
  store %struct.TextInput* %10, %struct.TextInput** %field.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.Line*
  %13 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  call void @Line.constructor(%struct.Line* %12, %struct.Row* %row, %struct.TextInput* %13)
  store %struct.Line* %12, %struct.Line** %line.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_BUILT, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %16 = bitcast i8* %15 to %struct.Built**
  %17 = getelementptr inbounds %struct.Built*, %struct.Built** %16, i64 0
  %18 = load %struct.Built*, %struct.Built** %17, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Built* %18, %struct.Built** %built.addr, align 8
  %19 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %20 = icmp ne %struct.Built* %19, null
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %22 = getelementptr inbounds %struct.Built, %struct.Built* %21, i32 0, i32 0
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !tbaa !18
  %24 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !9, !noalias !10, !tbaa !34
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %32 = bitcast i8* %31 to %struct.Line**
  %33 = getelementptr inbounds %struct.Line*, %struct.Line** %32, i64 %26
  store %struct.Line* %24, %struct.Line** %33, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %35 = trunc i64 %34 to i32
  br label %if.end

if.end:
  %36 = load %struct.UiNode*, %struct.UiNode** %box.addr, align 8
  %37 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  %38 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %37, i32 0, i32 0
  %39 = load %struct.UiNode*, %struct.UiNode** %38, align 8, !tbaa !35
  %40 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %39, i32 100)
  %41 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %36, %struct.UiNode* %40)
  ret %struct.UiNode* %41
}

define internal noundef nonnull align 8 i8* @spellItem(i32 noundef %i) #2 {
entry:
  %shown.addr = alloca i8*, align 8
  %rows.addr = alloca i32, align 4
  %built.addr = alloca %struct.Built*, align 8
  %line.addr = alloca %struct.Line*, align 8
  %forof.idx = alloca i64, align 8
  store i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8** %shown.addr, align 8
  store i32 0, i32* %rows.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_BUILT, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = bitcast i8* %1 to %struct.Built**
  %3 = getelementptr inbounds %struct.Built*, %struct.Built** %2, i64 0
  %4 = load %struct.Built*, %struct.Built** %3, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Built* %4, %struct.Built** %built.addr, align 8
  %5 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %6 = icmp ne %struct.Built* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %8 = getelementptr inbounds %struct.Built, %struct.Built* %7, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !18
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %10 = load i64, i64* %forof.idx, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %13 = icmp ult i64 %10, %12
  br i1 %13, label %forof.body, label %forof.end

forof.body:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %16 = bitcast i8* %15 to %struct.Line**
  %17 = getelementptr inbounds %struct.Line*, %struct.Line** %16, i64 %10
  %18 = load %struct.Line*, %struct.Line** %17, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Line* %18, %struct.Line** %line.addr, align 8
  %19 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %20 = getelementptr inbounds %struct.Line, %struct.Line* %19, i32 0, i32 0
  %21 = load %struct.Row*, %struct.Row** %20, align 8, !tbaa !4
  %22 = getelementptr inbounds %struct.Row, %struct.Row* %21, i32 0, i32 1
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %22, align 8, !tbaa !22
  %24 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %23)
  %25 = icmp eq i32 %24, %i
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load %struct.Line*, %struct.Line** %line.addr, align 8
  %27 = getelementptr inbounds %struct.Line, %struct.Line* %26, i32 0, i32 1
  %28 = load %struct.TextInput*, %struct.TextInput** %27, align 8, !tbaa !5
  %29 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %28, i32 0, i32 15
  %30 = load %struct.Draft*, %struct.Draft** %29, align 8, !tbaa !36
  %31 = getelementptr inbounds %struct.Draft, %struct.Draft* %30, i32 0, i32 0
  %32 = load %struct.TextBuf*, %struct.TextBuf** %31, align 8, !tbaa !38
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  store i8* %35, i8** %shown.addr, align 8
  %36 = load i32, i32* %rows.addr, align 4
  %37 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 1)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %38, i32* %rows.addr, align 4
  br label %if.end.1

if.end.1:
  br label %forof.inc

forof.inc:
  %40 = load i64, i64* %forof.idx, align 8
  %41 = add i64 %40, 1
  store i64 %41, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %if.end

if.end:
  %42 = load i32, i32* %rows.addr, align 4
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %45 = load i8*, i8** %shown.addr, align 8
  %46 = call i8* @nish_str_concat(i8* %44, i8* %45)
  ret i8* %46

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @spell(%struct.Text* noundef readonly align 8 nocapture %text) #2 {
entry:
  %0 = icmp eq %struct.Text* %text, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Text, %struct.Text* %text, i32 0, i32 0
  %2 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %1, align 8, !tbaa !25
  %3 = call %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* %2)
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i8* [ %6, %chain.next ], [ bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), %nullish.default ]
  ret i8* %7
}

define internal void @redone(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #2 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %other.addr = alloca %struct.TextInput*, align 8
  %named.addr = alloca %struct.Named*, align 8
  %Named.obj = alloca %struct.Named, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %2)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = call %struct.TextInput* @World.field(%struct.World* %3, i8* bitcast ({ i64, [14 x i8] }* @.str.3 to i8*), i32 0, i32 60)
  store %struct.TextInput* %4, %struct.TextInput** %f.addr, align 8
  %5 = load %struct.World*, %struct.World** %w.addr, align 8
  %6 = call %struct.TextInput* @World.field(%struct.World* %5, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i32 40, i32 60)
  store %struct.TextInput* %6, %struct.TextInput** %other.addr, align 8
  %7 = load %struct.World*, %struct.World** %w.addr, align 8
  %8 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %7, %struct.TextInput* %8)
  %9 = load %struct.World*, %struct.World** %w.addr, align 8
  %10 = getelementptr inbounds %struct.World, %struct.World* %9, i32 0, i32 1
  %11 = load %struct.Ui*, %struct.Ui** %10, align 8, !tbaa !40
  call void @Named.constructor(%struct.Named* %Named.obj, %struct.Ui* %11)
  store %struct.Named* %Named.obj, %struct.Named** %named.addr, align 8
  %12 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %13 = load %struct.World*, %struct.World** %w.addr, align 8
  %14 = getelementptr inbounds %struct.World, %struct.World* %13, i32 0, i32 3
  %15 = load %struct.UiNode*, %struct.UiNode** %14, align 8, !tbaa !41
  %16 = call %struct.UiNode* @Named.as(%struct.Named* %12, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %struct.UiNode* %15)
  %17 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %18 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %19 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %18, i32 0, i32 0
  %20 = load %struct.UiNode*, %struct.UiNode** %19, align 8, !tbaa !35
  %21 = call %struct.UiNode* @Named.as(%struct.Named* %17, i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), %struct.UiNode* %20)
  %22 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %23 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %24 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %23, i32 0, i32 9
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !42
  %26 = call %struct.UiNode* @Named.as(%struct.Named* %22, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %struct.UiNode* %25)
  %27 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %28 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %29 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %28, i32 0, i32 10
  %30 = load %struct.UiNode*, %struct.UiNode** %29, align 8, !tbaa !43
  %31 = call %struct.UiNode* @Named.as(%struct.Named* %27, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %30)
  %32 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %33 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %34 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %33, i32 0, i32 1
  %35 = load %struct.UiNode*, %struct.UiNode** %34, align 8, !tbaa !44
  %36 = call %struct.UiNode* @Named.as(%struct.Named* %32, i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), %struct.UiNode* %35)
  %37 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %38 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %39 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %38, i32 0, i32 11
  %40 = load %struct.UiNode*, %struct.UiNode** %39, align 8, !tbaa !45
  %41 = call %struct.UiNode* @Named.as(%struct.Named* %37, i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*), %struct.UiNode* %40)
  %42 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %43 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %44 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %43, i32 0, i32 12
  %45 = load %struct.UiNode*, %struct.UiNode** %44, align 8, !tbaa !46
  %46 = call %struct.UiNode* @Named.as(%struct.Named* %42, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.UiNode* %45)
  %47 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %48 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %49 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %48, i32 0, i32 13
  %50 = load %struct.UiNode*, %struct.UiNode** %49, align 8, !tbaa !47
  %51 = call %struct.UiNode* @Named.as(%struct.Named* %47, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), %struct.UiNode* %50)
  %52 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %53 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %54 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %53, i32 0, i32 14
  %55 = load %struct.UiNode*, %struct.UiNode** %54, align 8, !tbaa !48
  %56 = call %struct.UiNode* @Named.as(%struct.Named* %52, i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), %struct.UiNode* %55)
  %57 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %58 = load %struct.TextInput*, %struct.TextInput** %other.addr, align 8
  %59 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %58, i32 0, i32 0
  %60 = load %struct.UiNode*, %struct.UiNode** %59, align 8, !tbaa !35
  %61 = call %struct.UiNode* @Named.as(%struct.Named* %57, i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), %struct.UiNode* %60)
  %62 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %63 = call i8* @Named.frame(%struct.Named* %62)
  %64 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.14 to i8*), i8* %63, i8* bitcast ({ i64, [14 x i8] }* @.str.15 to i8*))
  %65 = load %struct.World*, %struct.World** %w.addr, align 8
  %66 = getelementptr inbounds %struct.World, %struct.World* %65, i32 0, i32 2
  %67 = load %struct.Input*, %struct.Input** %66, align 8, !tbaa !49
  call void @nish.Input.key(%struct.Input* %67, i32 5, i32 0, i32 0, i32 1)
  %68 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %69 = call i8* @Named.frame(%struct.Named* %68)
  %70 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.16 to i8*), i8* %69, i8* bitcast ({ i64, [31 x i8] }* @.str.17 to i8*))
  %71 = load %struct.World*, %struct.World** %w.addr, align 8
  %72 = getelementptr inbounds %struct.World, %struct.World* %71, i32 0, i32 2
  %73 = load %struct.Input*, %struct.Input** %72, align 8, !tbaa !49
  call void @nish.Input.key(%struct.Input* %73, i32 5, i32 0, i32 1, i32 1)
  %74 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %75 = call i8* @Named.frame(%struct.Named* %74)
  %76 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.18 to i8*), i8* %75, i8* bitcast ({ i64, [36 x i8] }* @.str.19 to i8*))
  %77 = load %struct.World*, %struct.World** %w.addr, align 8
  %78 = getelementptr inbounds %struct.World, %struct.World* %77, i32 0, i32 2
  %79 = load %struct.Input*, %struct.Input** %78, align 8, !tbaa !49
  call void @nish.Input.key(%struct.Input* %79, i32 26, i32 0, i32 0, i32 1)
  %80 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %81 = call i8* @Named.frame(%struct.Named* %80)
  %82 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.20 to i8*), i8* %81, i8* bitcast ({ i64, [59 x i8] }* @.str.21 to i8*))
  %83 = load %struct.World*, %struct.World** %w.addr, align 8
  %84 = getelementptr inbounds %struct.World, %struct.World* %83, i32 0, i32 2
  %85 = load %struct.Input*, %struct.Input** %84, align 8, !tbaa !49
  call void @nish.Input.key(%struct.Input* %85, i32 26, i32 0, i32 0, i32 1)
  %86 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %87 = call i8* @Named.frame(%struct.Named* %86)
  %88 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.22 to i8*), i8* %87, i8* bitcast ({ i64, [14 x i8] }* @.str.15 to i8*))
  %89 = load %struct.World*, %struct.World** %w.addr, align 8
  %90 = getelementptr inbounds %struct.World, %struct.World* %89, i32 0, i32 2
  %91 = load %struct.Input*, %struct.Input** %90, align 8, !tbaa !49
  call void @nish.Input.key(%struct.Input* %91, i32 1, i32 122, i32 4, i32 1)
  %92 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %93 = call i8* @Named.frame(%struct.Named* %92)
  %94 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.23 to i8*), i8* %93, i8* bitcast ({ i64, [14 x i8] }* @.str.15 to i8*))
  %95 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %96 = call i1 @nish.TextInput.insert(%struct.TextInput* %95, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %97 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %98 = call i64 @nish_arena_mark()
  %99 = call i8* @Named.marked(%struct.Named* %97)
  %100 = call i8* @nish_arena_keep(i64 %98, i8* %99)
  %101 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.25 to i8*), i8* %100, i8* bitcast ({ i64, [50 x i8] }* @.str.26 to i8*))
  %102 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %103 = call i8* @Named.frame(%struct.Named* %102)
  %104 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.27 to i8*), i8* %103, i8* bitcast ({ i64, [42 x i8] }* @.str.28 to i8*))
  %105 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %106 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %105, i32 0, i32 7
  %107 = load %struct.Text*, %struct.Text** %106, align 8, !tbaa !30
  %108 = call i1 @nish.Text.set(%struct.Text* %107, i8* bitcast ({ i64, [4 x i8] }* @.str.29 to i8*))
  %109 = load %struct.Named*, %struct.Named** %named.addr, align 8
  %110 = call i8* @Named.frame(%struct.Named* %109)
  %111 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.30 to i8*), i8* %110, i8* bitcast ({ i64, [36 x i8] }* @.str.31 to i8*))
  ret void
}

define internal void @scrolled(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #2 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %at.addr = alloca double, align 8
  %was.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %2)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !40
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  store %struct.UiNode* %7, %struct.UiNode** %page.addr, align 8
  %8 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %9)
  %11 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %10, i32 10)
  %12 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %11, i32 80)
  %13 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %12, double 0x0000000000000000)
  %14 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %8, %struct.UiNode* %13)
  %15 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.Text*
  %18 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %19 = getelementptr inbounds %struct.Ui, %struct.Ui* %18, i32 0, i32 0
  %20 = load %struct.Rt*, %struct.Rt** %19, align 8, !tbaa !33
  call void @nish.Text.constructor(%struct.Text* %17, %struct.Rt* %20, i8* bitcast ({ i64, [4 x i8] }* @.str.32 to i8*))
  %21 = call %struct.TextInput* @nish.textInput(%struct.Ui* %15, %struct.Text* %17)
  store %struct.TextInput* %21, %struct.TextInput** %f.addr, align 8
  %22 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %23 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %24 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !35
  %26 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %25, i32 100)
  %27 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %26, double 0x0000000000000000)
  %28 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %27)
  %29 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %30 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %31 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %30)
  %32 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %31, i32 10)
  %33 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %32, i32 300)
  %34 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %33, double 0x0000000000000000)
  %35 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %29, %struct.UiNode* %34)
  %36 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %37 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %38 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %36, %struct.UiNode* %37)
  store %struct.Scroll* %38, %struct.Scroll** %s.addr, align 8
  %39 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %40 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %39, i32 0, i32 0
  %41 = load %struct.UiNode*, %struct.UiNode** %40, align 8, !tbaa !51
  %42 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %41, i32 200)
  %43 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %42, i32 60)
  %44 = load %struct.World*, %struct.World** %w.addr, align 8
  %45 = getelementptr inbounds %struct.World, %struct.World* %44, i32 0, i32 3
  %46 = load %struct.UiNode*, %struct.UiNode** %45, align 8, !tbaa !41
  %47 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %48 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %47, i32 0, i32 0
  %49 = load %struct.UiNode*, %struct.UiNode** %48, align 8, !tbaa !51
  %50 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %46, %struct.UiNode* %49)
  %51 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %51)
  %52 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %53 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %52, i32 0, i32 2
  %54 = load %struct.Signal$f64*, %struct.Signal$f64** %53, align 8, !tbaa !52
  %55 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %54)
  %56 = fcmp oeq double %55, 0x0000000000000000
  %57 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.33 to i8*), i1 %56)
  %58 = load %struct.World*, %struct.World** %w.addr, align 8
  %59 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %58, %struct.TextInput* %59)
  %60 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %61 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %60, i32 0, i32 2
  %62 = load %struct.Signal$f64*, %struct.Signal$f64** %61, align 8, !tbaa !52
  %63 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %62)
  store double %63, double* %at.addr, align 8
  %64 = load double, double* %at.addr, align 8
  %65 = fcmp ogt double %64, 0x0000000000000000
  br i1 %65, label %land.rhs, label %land.end

land.rhs:
  %66 = load double, double* %at.addr, align 8
  %67 = fcmp olt double %66, 0x4054000000000000
  br label %land.end

land.end:
  %68 = phi i1 [ false, %entry ], [ %67, %land.rhs ]
  %69 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.34 to i8*), i1 %68)
  %70 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %71 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %70, i32 0, i32 2
  %72 = load %struct.Signal$f64*, %struct.Signal$f64** %71, align 8, !tbaa !52
  %73 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %72, double 0x4069000000000000)
  %74 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %74)
  %75 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %76 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %75, i32 0, i32 2
  %77 = load %struct.Signal$f64*, %struct.Signal$f64** %76, align 8, !tbaa !52
  %78 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %77)
  %79 = fcmp oeq double %78, 0x4069000000000000
  %80 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.35 to i8*), i1 %79)
  %81 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %81, i32 5, i32 0)
  %82 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %83 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %82, i32 0, i32 2
  %84 = load %struct.Signal$f64*, %struct.Signal$f64** %83, align 8, !tbaa !52
  %85 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %84)
  %86 = fcmp ogt double %85, 0x0000000000000000
  br i1 %86, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %87 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %88 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %87, i32 0, i32 2
  %89 = load %struct.Signal$f64*, %struct.Signal$f64** %88, align 8, !tbaa !52
  %90 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %89)
  %91 = fcmp ole double %90, 0x4056800000000000
  br label %land.end.1

land.end.1:
  %92 = phi i1 [ false, %land.end ], [ %91, %land.rhs.1 ]
  %93 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i1 %92)
  %94 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %95 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %94, i32 0, i32 2
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %95, align 8, !tbaa !52
  %97 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %96, double 0x0000000000000000)
  %98 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %98)
  %99 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.type(%struct.World* %99, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %100 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %101 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %100, i32 0, i32 2
  %102 = load %struct.Signal$f64*, %struct.Signal$f64** %101, align 8, !tbaa !52
  %103 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %102)
  %104 = fcmp ogt double %103, 0x0000000000000000
  br i1 %104, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %105 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %106 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %105, i32 0, i32 2
  %107 = load %struct.Signal$f64*, %struct.Signal$f64** %106, align 8, !tbaa !52
  %108 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %107)
  %109 = fcmp ole double %108, 0x4056800000000000
  br label %land.end.2

land.end.2:
  %110 = phi i1 [ false, %land.end.1 ], [ %109, %land.rhs.2 ]
  %111 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.37 to i8*), i1 %110)
  %112 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %113 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %112, i32 0, i32 2
  %114 = load %struct.Signal$f64*, %struct.Signal$f64** %113, align 8, !tbaa !52
  %115 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %114)
  store double %115, double* %was.addr, align 8
  %116 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %116, i32 26, i32 0)
  %117 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %117, i32 27, i32 0)
  %118 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %119 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %118, i32 0, i32 2
  %120 = load %struct.Signal$f64*, %struct.Signal$f64** %119, align 8, !tbaa !52
  %121 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %120)
  %122 = load double, double* %was.addr, align 8
  %123 = fcmp oeq double %121, %122
  br i1 %123, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %124 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %125 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %124, i32 0, i32 2
  %126 = load %struct.Signal$i32*, %struct.Signal$i32** %125, align 8, !tbaa !53
  %127 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %126)
  %128 = icmp eq i32 %127, 4
  br label %land.end.3

land.end.3:
  %129 = phi i1 [ false, %land.end.2 ], [ %128, %land.rhs.3 ]
  %130 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.38 to i8*), i1 %129)
  %131 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %131, i32 3, i32 0)
  %132 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %133 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %132, i32 0, i32 2
  %134 = load %struct.Signal$f64*, %struct.Signal$f64** %133, align 8, !tbaa !52
  %135 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %134)
  %136 = load double, double* %was.addr, align 8
  %137 = fcmp ogt double %135, %136
  %138 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.39 to i8*), i1 %137)
  %139 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %140 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %139, i32 0, i32 2
  %141 = load %struct.Signal$f64*, %struct.Signal$f64** %140, align 8, !tbaa !52
  %142 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %141, double 0x4069000000000000)
  %143 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %143)
  %144 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %145 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %144, i32 0, i32 7
  %146 = load %struct.Text*, %struct.Text** %145, align 8, !tbaa !30
  %147 = call i1 @nish.Text.set(%struct.Text* %146, i8* bitcast ({ i64, [8 x i8] }* @.str.40 to i8*))
  %148 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %148)
  %149 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %150 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %149, i32 0, i32 2
  %151 = load %struct.Signal$f64*, %struct.Signal$f64** %150, align 8, !tbaa !52
  %152 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %151)
  %153 = fcmp ole double %152, 0x4056800000000000
  %154 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.41 to i8*), i1 %153)
  %155 = load %struct.World*, %struct.World** %w.addr, align 8
  %156 = getelementptr inbounds %struct.World, %struct.World* %155, i32 0, i32 2
  %157 = load %struct.Input*, %struct.Input** %156, align 8, !tbaa !49
  %158 = getelementptr inbounds %struct.Input, %struct.Input* %157, i32 0, i32 2
  %159 = load %struct.Focus*, %struct.Focus** %158, align 8, !tbaa !55
  call void @nish.Focus.blur(%struct.Focus* %159)
  %160 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %161 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %160, i32 0, i32 2
  %162 = load %struct.Signal$f64*, %struct.Signal$f64** %161, align 8, !tbaa !52
  %163 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %162, double 0x4069000000000000)
  %164 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %164)
  %165 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %166 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %165, i32 0, i32 7
  %167 = load %struct.Text*, %struct.Text** %166, align 8, !tbaa !30
  %168 = call i1 @nish.Text.set(%struct.Text* %167, i8* bitcast ({ i64, [6 x i8] }* @.str.42 to i8*))
  %169 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %169)
  %170 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %171 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %170, i32 0, i32 2
  %172 = load %struct.Signal$f64*, %struct.Signal$f64** %171, align 8, !tbaa !52
  %173 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %172)
  %174 = fcmp oeq double %173, 0x4069000000000000
  %175 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.43 to i8*), i1 %174)
  ret void
}

define internal void @listed(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #2 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %built.addr = alloca %struct.Built*, align 8
  %i.addr = alloca i32, align 4
  %count.addr = alloca %struct.Signal$i32*, align 8
  %list.addr = alloca %struct.VirtualList*, align 8
  %pattern.6197.addr = alloca %struct.Line*, align 8
  %field.addr = alloca %struct.TextInput*, align 8
  %now.addr = alloca i8*, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %3 = call %struct.Ui* @nish.makeUi(%struct.Rt* %2)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %3)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %4 = load %struct.World*, %struct.World** %w.addr, align 8
  %5 = getelementptr inbounds %struct.World, %struct.World* %4, i32 0, i32 1
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !40
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 8)
  %8 = bitcast i8* %7 to %struct.Built*
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !9, !noalias !10, !tbaa !34
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %14 = getelementptr inbounds %struct.Built, %struct.Built* %8, i32 0, i32 0
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !18
  store %struct.Built* %8, %struct.Built** %built.addr, align 8
  %15 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_BUILT, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %18 = bitcast i8* %17 to %struct.Built**
  %19 = getelementptr inbounds %struct.Built*, %struct.Built** %18, i64 0
  store %struct.Built* %15, %struct.Built** %19, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, 40
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load i32, i32* %i.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = call i8* @nish_alloc_struct(i64 16)
  %25 = bitcast i8* %24 to %struct.Text*
  %26 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %27 = load i32, i32* %i.addr, align 4
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.44 to i8*), i8* %28)
  call void @nish.Text.constructor(%struct.Text* %25, %struct.Rt* %26, i8* %29)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TEXTS, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %32 = bitcast i8* %31 to %struct.Text**
  %33 = getelementptr inbounds %struct.Text*, %struct.Text** %32, i64 %23
  store %struct.Text* %25, %struct.Text** %33, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %36 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %37 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %36, i32 40)
  store %struct.Signal$i32* %37, %struct.Signal$i32** %count.addr, align 8
  %38 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %39 = load %struct.Signal$i32*, %struct.Signal$i32** %count.addr, align 8
  %40 = call %struct.VirtualList* @nish.virtualList(%struct.Ui* %38, %struct.Signal$i32* %39, i32 20, i32 1)
  store %struct.VirtualList* %40, %struct.VirtualList** %list.addr, align 8
  %41 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %42 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %41, i32 0, i32 0
  %43 = load %struct.UiNode*, %struct.UiNode** %42, align 8, !tbaa !57
  %44 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %43, i32 200)
  %45 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %44, i32 100)
  %46 = load %struct.World*, %struct.World** %w.addr, align 8
  %47 = getelementptr inbounds %struct.World, %struct.World* %46, i32 0, i32 3
  %48 = load %struct.UiNode*, %struct.UiNode** %47, align 8, !tbaa !41
  %49 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %50 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %49, i32 0, i32 0
  %51 = load %struct.UiNode*, %struct.UiNode** %50, align 8, !tbaa !57
  %52 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %48, %struct.UiNode* %51)
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %53)
  call void @turnRows()
  %54 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %54)
  %55 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %56 = getelementptr inbounds %struct.Built, %struct.Built* %55, i32 0, i32 0
  %57 = load %struct.nish_array*, %struct.nish_array** %56, align 8, !tbaa !18
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !9, !noalias !10, !tbaa !19
  %60 = trunc i64 %59 to i32
  %61 = icmp slt i32 %60, 2
  br i1 %61, label %if.then, label %if.end

if.then:
  %62 = call i1 @nish.Suite.fail(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.45 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  ret void

if.end:
  %63 = load %struct.Built*, %struct.Built** %built.addr, align 8
  %64 = getelementptr inbounds %struct.Built, %struct.Built* %63, i32 0, i32 0
  %65 = load %struct.nish_array*, %struct.nish_array** %64, align 8, !tbaa !18
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %68 = bitcast i8* %67 to %struct.Line**
  %69 = getelementptr inbounds %struct.Line*, %struct.Line** %68, i64 1
  %70 = load %struct.Line*, %struct.Line** %69, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  store %struct.Line* %70, %struct.Line** %pattern.6197.addr, align 8
  %71 = load %struct.Line*, %struct.Line** %pattern.6197.addr, align 8
  %72 = getelementptr inbounds %struct.Line, %struct.Line* %71, i32 0, i32 1
  %73 = load %struct.TextInput*, %struct.TextInput** %72, align 8, !tbaa !5
  store %struct.TextInput* %73, %struct.TextInput** %field.addr, align 8
  %74 = load %struct.World*, %struct.World** %w.addr, align 8
  %75 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  call void @World.focus(%struct.World* %74, %struct.TextInput* %75)
  %76 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.type(%struct.World* %76, i8* bitcast ({ i64, [2 x i8] }* @.str.46 to i8*))
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TEXTS, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %79 = bitcast i8* %78 to %struct.Text**
  %80 = getelementptr inbounds %struct.Text*, %struct.Text** %79, i64 1
  %81 = load %struct.Text*, %struct.Text** %80, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  %82 = call i8* @spell(%struct.Text* %81)
  %83 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.47 to i8*), i8* %82, i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*))
  %84 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.compose(%struct.World* %84, i8* bitcast ({ i64, [3 x i8] }* @.str.49 to i8*), i32 2)
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TEXTS, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %87 = bitcast i8* %86 to %struct.Text**
  %88 = getelementptr inbounds %struct.Text*, %struct.Text** %87, i64 1
  %89 = load %struct.Text*, %struct.Text** %88, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  %90 = call i8* @spell(%struct.Text* %89)
  %91 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.50 to i8*), i8* %90, i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*))
  %92 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %93 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %92, i32 0, i32 1
  %94 = load %struct.Scroll*, %struct.Scroll** %93, align 8, !tbaa !58
  %95 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %94, i32 0, i32 2
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %95, align 8, !tbaa !52
  %97 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %96, double 0x4079000000000000)
  %98 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %98)
  call void @turnRows()
  %99 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %99)
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_TEXTS, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %102 = bitcast i8* %101 to %struct.Text**
  %103 = getelementptr inbounds %struct.Text*, %struct.Text** %102, i64 1
  %104 = load %struct.Text*, %struct.Text** %103, align 8, !alias.scope !10, !noalias !9, !tbaa !16
  %105 = call i8* @spell(%struct.Text* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.51 to i8*), i8* %105, i8* bitcast ({ i64, [10 x i8] }* @.str.52 to i8*))
  %107 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  %108 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %107, i32 0, i32 7
  %109 = load %struct.Text*, %struct.Text** %108, align 8, !tbaa !30
  %110 = call i8* @spell(%struct.Text* %109)
  store i8* %110, i8** %now.addr, align 8
  %111 = load i8*, i8** %now.addr, align 8
  %112 = call zeroext i1 @nish_str_at(i8* %111, i64 0, i8* bitcast ({ i64, [6 x i8] }* @.str.44 to i8*))
  br i1 %112, label %land.rhs, label %land.end

land.rhs:
  %113 = load i8*, i8** %now.addr, align 8
  %114 = call i64 @nish_str_index_of(i8* %113, i8* bitcast ({ i64, [2 x i8] }* @.str.46 to i8*))
  %115 = icmp sge i64 %114, 0
  %116 = xor i1 %115, true
  br label %land.end

land.end:
  %117 = phi i1 [ false, %if.end ], [ %116, %land.rhs ]
  %118 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.53 to i8*), i1 %117)
  %119 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  %120 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %119, i32 0, i32 2
  %121 = load %struct.Signal$i32*, %struct.Signal$i32** %120, align 8, !tbaa !53
  %122 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %121)
  %123 = load i8*, i8** %now.addr, align 8
  %124 = bitcast i8* %123 to i64*
  %125 = load i64, i64* %124, align 8
  %126 = trunc i64 %125 to i32
  %127 = icmp eq i32 %122, %126
  %128 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.54 to i8*), i1 %127)
  %129 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %130 = getelementptr inbounds %struct.Ui, %struct.Ui* %129, i32 0, i32 13
  %131 = load %struct.Routing*, %struct.Routing** %130, align 8, !tbaa !59
  %132 = getelementptr inbounds %struct.Routing, %struct.Routing* %131, i32 0, i32 3
  %133 = load %struct.UiNode*, %struct.UiNode** %132, align 8, !tbaa !61
  %134 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %135 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %134, i32 0, i32 0
  %136 = load %struct.UiNode*, %struct.UiNode** %135, align 8, !tbaa !57
  %137 = call i1 @nish.isNode(%struct.UiNode* %133, %struct.UiNode* %136)
  %138 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.55 to i8*), i1 %137)
  %139 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.type(%struct.World* %139, i8* bitcast ({ i64, [2 x i8] }* @.str.56 to i8*))
  %140 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  %141 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %140, i32 0, i32 7
  %142 = load %struct.Text*, %struct.Text** %141, align 8, !tbaa !30
  %143 = call i8* @spell(%struct.Text* %142)
  %144 = load i8*, i8** %now.addr, align 8
  %145 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.57 to i8*), i8* %143, i8* %144)
  %146 = load %struct.TextInput*, %struct.TextInput** %field.addr, align 8
  %147 = call i1 @nish.TextInput.undo(%struct.TextInput* %146)
  %148 = xor i1 %147, true
  %149 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.58 to i8*), i1 %148)
  %150 = load %struct.VirtualList*, %struct.VirtualList** %list.addr, align 8
  %151 = getelementptr inbounds %struct.VirtualList, %struct.VirtualList* %150, i32 0, i32 1
  %152 = load %struct.Scroll*, %struct.Scroll** %151, align 8, !tbaa !58
  %153 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %152, i32 0, i32 2
  %154 = load %struct.Signal$f64*, %struct.Signal$f64** %153, align 8, !tbaa !52
  %155 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %154, double 0x0000000000000000)
  %156 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %156)
  call void @turnRows()
  %157 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %157)
  %158 = call i64 @nish_arena_mark()
  %159 = call i8* @spellItem(i32 1)
  %160 = call i8* @nish_arena_keep(i64 %158, i8* %159)
  %161 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.59 to i8*), i8* %160, i8* bitcast ({ i64, [13 x i8] }* @.str.60 to i8*))
  ret void
}

define internal void @swipe(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w, double noundef %from, double noundef %to, double noundef %now) #2 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %1 = load %struct.Input*, %struct.Input** %0, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %1, i32 1, double 0x4034000000000000, double %from, i32 1, double %now)
  call void @World.draw(%struct.World* %w)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp sle i32 %2, 5
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %5 = load %struct.Input*, %struct.Input** %4, align 8, !tbaa !49
  %6 = fsub double %to, %from
  %7 = load i32, i32* %i.addr, align 4
  %8 = sitofp i32 %7 to double
  %9 = fmul double %6, %8
  %10 = fdiv double %9, 0x4014000000000000
  %11 = fadd double %from, %10
  %12 = load i32, i32* %i.addr, align 4
  %13 = sitofp i32 %12 to double
  %14 = fmul double %13, 0x4059000000000000
  %15 = fadd double %now, %14
  call void @nish.Input.touch(%struct.Input* %5, i32 1, double 0x4034000000000000, double %11, i32 4, double %15)
  call void @World.draw(%struct.World* %w)
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %18 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %19 = load %struct.Input*, %struct.Input** %18, align 8, !tbaa !49
  %20 = fadd double %now, 0x408C200000000000
  call void @nish.Input.touch(%struct.Input* %19, i32 1, double 0x4034000000000000, double %to, i32 3, double %20)
  call void @World.draw(%struct.World* %w)
  ret void
}

define internal void @tapped(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #2 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %page.addr = alloca %struct.UiNode*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %s.addr = alloca %struct.Scroll*, align 8
  %x.addr = alloca double, align 8
  %y.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %2)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = getelementptr inbounds %struct.World, %struct.World* %3, i32 0, i32 1
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !40
  store %struct.Ui* %5, %struct.Ui** %ui.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.column(%struct.Ui* %6)
  store %struct.UiNode* %7, %struct.UiNode** %page.addr, align 8
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.Text*
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %12 = getelementptr inbounds %struct.Ui, %struct.Ui* %11, i32 0, i32 0
  %13 = load %struct.Rt*, %struct.Rt** %12, align 8, !tbaa !33
  call void @nish.Text.constructor(%struct.Text* %10, %struct.Rt* %13, i8* bitcast ({ i64, [8 x i8] }* @.str.61 to i8*))
  %14 = call %struct.TextInput* @nish.textInput(%struct.Ui* %8, %struct.Text* %10)
  store %struct.TextInput* %14, %struct.TextInput** %f.addr, align 8
  %15 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %16 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %17 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %16, i32 0, i32 0
  %18 = load %struct.UiNode*, %struct.UiNode** %17, align 8, !tbaa !35
  %19 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %18, i32 150)
  %20 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %19, double 0x0000000000000000)
  %21 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %15, %struct.UiNode* %20)
  %22 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %23 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %24 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %23)
  %25 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %24, i32 10)
  %26 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %25, i32 300)
  %27 = call %struct.UiNode* @nish.UiNode.shrink(%struct.UiNode* %26, double 0x0000000000000000)
  %28 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %22, %struct.UiNode* %27)
  %29 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %30 = load %struct.UiNode*, %struct.UiNode** %page.addr, align 8
  %31 = call %struct.Scroll* @nish.scrollView(%struct.Ui* %29, %struct.UiNode* %30)
  store %struct.Scroll* %31, %struct.Scroll** %s.addr, align 8
  %32 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %33 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %32, i32 0, i32 0
  %34 = load %struct.UiNode*, %struct.UiNode** %33, align 8, !tbaa !51
  %35 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %34, i32 200)
  %36 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %35, i32 60)
  %37 = load %struct.World*, %struct.World** %w.addr, align 8
  %38 = getelementptr inbounds %struct.World, %struct.World* %37, i32 0, i32 3
  %39 = load %struct.UiNode*, %struct.UiNode** %38, align 8, !tbaa !41
  %40 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %41 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %40, i32 0, i32 0
  %42 = load %struct.UiNode*, %struct.UiNode** %41, align 8, !tbaa !51
  %43 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %39, %struct.UiNode* %42)
  %44 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %44)
  %45 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %46 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %45, i32 0, i32 9
  %47 = load %struct.UiNode*, %struct.UiNode** %46, align 8, !tbaa !42
  %48 = call double @nish.UiNode.x(%struct.UiNode* %47)
  %49 = fadd double %48, 0x4038000000000000
  store double %49, double* %x.addr, align 8
  %50 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %51 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %50, i32 0, i32 9
  %52 = load %struct.UiNode*, %struct.UiNode** %51, align 8, !tbaa !42
  %53 = call double @nish.UiNode.y(%struct.UiNode* %52)
  %54 = fadd double %53, 0x4014000000000000
  store double %54, double* %y.addr, align 8
  %55 = load %struct.World*, %struct.World** %w.addr, align 8
  %56 = getelementptr inbounds %struct.World, %struct.World* %55, i32 0, i32 2
  %57 = load %struct.Input*, %struct.Input** %56, align 8, !tbaa !49
  %58 = load double, double* %x.addr, align 8
  %59 = load double, double* %y.addr, align 8
  call void @nish.Input.touch(%struct.Input* %57, i32 1, double %58, double %59, i32 1, double 0x0000000000000000)
  %60 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %60)
  %61 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %62 = getelementptr inbounds %struct.Ui, %struct.Ui* %61, i32 0, i32 13
  %63 = load %struct.Routing*, %struct.Routing** %62, align 8, !tbaa !59
  %64 = getelementptr inbounds %struct.Routing, %struct.Routing* %63, i32 0, i32 3
  %65 = load %struct.UiNode*, %struct.UiNode** %64, align 8, !tbaa !61
  %66 = icmp eq %struct.UiNode* %65, null
  %67 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.62 to i8*), i1 %66)
  %68 = sext i32 16 to i64
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_TEXT, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %71 = bitcast i8* %70 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %68
  %73 = load i32, i32* %72, align 4, !alias.scope !10, !noalias !9, !tbaa !63
  %74 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.63 to i8*), i32 %73, i32 1)
  %75 = load %struct.World*, %struct.World** %w.addr, align 8
  %76 = getelementptr inbounds %struct.World, %struct.World* %75, i32 0, i32 2
  %77 = load %struct.Input*, %struct.Input** %76, align 8, !tbaa !49
  %78 = load double, double* %x.addr, align 8
  %79 = load double, double* %y.addr, align 8
  call void @nish.Input.touch(%struct.Input* %77, i32 1, double %78, double %79, i32 3, double 0x4049000000000000)
  %80 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %80)
  %81 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %82 = getelementptr inbounds %struct.Ui, %struct.Ui* %81, i32 0, i32 13
  %83 = load %struct.Routing*, %struct.Routing** %82, align 8, !tbaa !59
  %84 = getelementptr inbounds %struct.Routing, %struct.Routing* %83, i32 0, i32 3
  %85 = load %struct.UiNode*, %struct.UiNode** %84, align 8, !tbaa !61
  %86 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %87 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %86, i32 0, i32 0
  %88 = load %struct.UiNode*, %struct.UiNode** %87, align 8, !tbaa !35
  %89 = call i1 @nish.isNode(%struct.UiNode* %85, %struct.UiNode* %88)
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.64 to i8*), i1 %89)
  %91 = load %struct.World*, %struct.World** %w.addr, align 8
  %92 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %91, i8* bitcast ({ i64, [20 x i8] }* @.str.65 to i8*), %struct.TextInput* %92, i8* bitcast ({ i64, [9 x i8] }* @.str.66 to i8*))
  %93 = sext i32 16 to i64
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_TEXT, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %96 = bitcast i8* %95 to i32*
  %97 = getelementptr inbounds i32, i32* %96, i64 %93
  %98 = load i32, i32* %97, align 4, !alias.scope !10, !noalias !9, !tbaa !63
  %99 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.67 to i8*), i32 %98, i32 0)
  %100 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %100, i32 26, i32 0)
  %101 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @swipe(%struct.World* %101, double 0x4039000000000000, double 0x4014000000000000, double 0x408F400000000000)
  %102 = load %struct.Scroll*, %struct.Scroll** %s.addr, align 8
  %103 = getelementptr inbounds %struct.Scroll, %struct.Scroll* %102, i32 0, i32 2
  %104 = load %struct.Signal$f64*, %struct.Signal$f64** %103, align 8, !tbaa !52
  %105 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %104)
  %106 = fcmp ogt double %105, 0x0000000000000000
  %107 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.68 to i8*), i1 %106)
  %108 = load %struct.World*, %struct.World** %w.addr, align 8
  %109 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %108, i8* bitcast ({ i64, [41 x i8] }* @.str.69 to i8*), %struct.TextInput* %109, i8* bitcast ({ i64, [9 x i8] }* @.str.70 to i8*))
  %110 = load %struct.World*, %struct.World** %w.addr, align 8
  %111 = getelementptr inbounds %struct.World, %struct.World* %110, i32 0, i32 2
  %112 = load %struct.Input*, %struct.Input** %111, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %112, i32 1, double 0x4014000000000000, double 0x404B800000000000, i32 1, double 0x40A7700000000000)
  %113 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %113)
  %114 = sext i32 16 to i64
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_1_GFX_TEXT, i64 0, i32 2
  %116 = load i8*, i8** %115, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %117 = bitcast i8* %116 to i32*
  %118 = getelementptr inbounds i32, i32* %117, i64 %114
  %119 = load i32, i32* %118, align 4, !alias.scope !10, !noalias !9, !tbaa !63
  %120 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.71 to i8*), i32 %119, i32 0)
  %121 = load %struct.World*, %struct.World** %w.addr, align 8
  %122 = getelementptr inbounds %struct.World, %struct.World* %121, i32 0, i32 2
  %123 = load %struct.Input*, %struct.Input** %122, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %123, i32 1, double 0x4014000000000000, double 0x404B800000000000, i32 3, double 0x40A7D40000000000)
  ret void
}

define internal void @pulled(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #2 {
entry:
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %at.addr = alloca double, align 8
  %0 = call i8* @nish_alloc_struct(i64 288)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  %2 = call %struct.Ui* @nish.makeUi(%struct.Rt* %1)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %2)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %3 = load %struct.World*, %struct.World** %w.addr, align 8
  %4 = call %struct.TextInput* @World.field(%struct.World* %3, i8* bitcast ({ i64, [45 x i8] }* @.str.72 to i8*), i32 0, i32 60)
  store %struct.TextInput* %4, %struct.TextInput** %f.addr, align 8
  %5 = load %struct.World*, %struct.World** %w.addr, align 8
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %5, %struct.TextInput* %6)
  %7 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %7, i32 26, i32 0)
  %8 = load %struct.World*, %struct.World** %w.addr, align 8
  %9 = getelementptr inbounds %struct.World, %struct.World* %8, i32 0, i32 2
  %10 = load %struct.Input*, %struct.Input** %9, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %10, i32 1, double 0x4049000000000000, double 0x4020000000000000, i32 1, double 0x0000000000000000)
  %11 = load %struct.World*, %struct.World** %w.addr, align 8
  %12 = getelementptr inbounds %struct.World, %struct.World* %11, i32 0, i32 2
  %13 = load %struct.Input*, %struct.Input** %12, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %13, i32 1, double 0x403E000000000000, double 0x4020000000000000, i32 4, double 0x4059000000000000)
  %14 = load %struct.World*, %struct.World** %w.addr, align 8
  %15 = getelementptr inbounds %struct.World, %struct.World* %14, i32 0, i32 2
  %16 = load %struct.Input*, %struct.Input** %15, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %16, i32 1, double 0x4024000000000000, double 0x4020000000000000, i32 4, double 0x4069000000000000)
  %17 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %17)
  %18 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %19 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %18, i32 0, i32 4
  %20 = load %struct.Signal$f64*, %struct.Signal$f64** %19, align 8, !tbaa !64
  %21 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %20)
  store double %21, double* %at.addr, align 8
  %22 = load double, double* %at.addr, align 8
  %23 = fcmp ogt double %22, 0x0000000000000000
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.73 to i8*), i1 %23)
  %25 = load %struct.World*, %struct.World** %w.addr, align 8
  %26 = getelementptr inbounds %struct.World, %struct.World* %25, i32 0, i32 2
  %27 = load %struct.Input*, %struct.Input** %26, align 8, !tbaa !49
  call void @nish.Input.touch(%struct.Input* %27, i32 1, double 0x4024000000000000, double 0x4020000000000000, i32 3, double 0x4097700000000000)
  %28 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %28)
  %29 = load %struct.World*, %struct.World** %w.addr, align 8
  %30 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %29, i8* bitcast ({ i64, [22 x i8] }* @.str.74 to i8*), %struct.TextInput* %30, i8* bitcast ({ i64, [46 x i8] }* @.str.75 to i8*))
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %32 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %31, i32 0, i32 4
  %33 = load %struct.Signal$f64*, %struct.Signal$f64** %32, align 8, !tbaa !64
  %34 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %33)
  %35 = load double, double* %at.addr, align 8
  %36 = fcmp oeq double %34, %35
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.76 to i8*), i1 %36)
  %38 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %38, i32 6, i32 0)
  %39 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %40 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %39, i32 0, i32 4
  %41 = load %struct.Signal$f64*, %struct.Signal$f64** %40, align 8, !tbaa !64
  %42 = call double @nish.Signal$f64.peek(%struct.Signal$f64* %41)
  %43 = load double, double* %at.addr, align 8
  %44 = fcmp oeq double %42, %43
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.77 to i8*), i1 %44)
  ret void
}

define noundef i32 @nish_main() #2 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [21 x i8] }* @.str.78 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @redone(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @scrolled(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @listed(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @tapped(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @pulled(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  ret i32 %8
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!65, !66, !67, !68, !69}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Line", !2, i64 0, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!"nish array"}
!7 = !{!"header", !6}
!8 = !{!"elements", !6}
!9 = !{!7}
!10 = !{!8}
!11 = !{!"header i64", !1, i64 0}
!12 = !{!"header ptr", !1, i64 0}
!13 = !{!"array header", !11, i64 0, !11, i64 8, !12, i64 16}
!14 = !{!13, !12, i64 16}
!15 = !{!"element ptr", !1, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"Built", !2, i64 0}
!18 = !{!17, !2, i64 0}
!19 = !{!13, !11, i64 0}
!20 = !{!"double", !1, i64 0}
!21 = !{!"Row", !2, i64 0, !2, i64 8, !2, i64 16, !20, i64 24}
!22 = !{!21, !2, i64 8}
!23 = !{!"i32", !1, i64 0}
!24 = !{!"Text", !2, i64 0, !23, i64 8}
!25 = !{!24, !2, i64 0}
!26 = !{!"Ref$$TextBuf", !2, i64 0, !23, i64 8, !23, i64 12, !2, i64 16}
!27 = !{!26, !23, i64 8}
!28 = !{!"i1", !1, i64 0}
!29 = !{!"TextInput", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !20, i64 144, !20, i64 152, !20, i64 160, !20, i64 168, !20, i64 176, !23, i64 184, !23, i64 188, !23, i64 192, !23, i64 196, !23, i64 200, !23, i64 204, !23, i64 208, !23, i64 212, !23, i64 216, !23, i64 220, !23, i64 224, !23, i64 228, !23, i64 232, !23, i64 236, !23, i64 240, !23, i64 244, !23, i64 248, !28, i64 252, !28, i64 253, !28, i64 254, !28, i64 255, !28, i64 256, !28, i64 257, !28, i64 258, !28, i64 259, !28, i64 260, !28, i64 261}
!30 = !{!29, !2, i64 56}
!31 = !{!21, !2, i64 0}
!32 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !23, i64 64, !23, i64 68, !20, i64 72, !28, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!33 = !{!32, !2, i64 0}
!34 = !{!13, !11, i64 8}
!35 = !{!29, !2, i64 0}
!36 = !{!29, !2, i64 120}
!37 = !{!"Draft", !2, i64 0, !23, i64 8, !28, i64 12}
!38 = !{!37, !2, i64 0}
!39 = !{!"World", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24}
!40 = !{!39, !2, i64 8}
!41 = !{!39, !2, i64 24}
!42 = !{!29, !2, i64 72}
!43 = !{!29, !2, i64 80}
!44 = !{!29, !2, i64 8}
!45 = !{!29, !2, i64 88}
!46 = !{!29, !2, i64 96}
!47 = !{!29, !2, i64 104}
!48 = !{!29, !2, i64 112}
!49 = !{!39, !2, i64 16}
!50 = !{!"Scroll", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !20, i64 56, !20, i64 64, !20, i64 72}
!51 = !{!50, !2, i64 0}
!52 = !{!50, !2, i64 16}
!53 = !{!29, !2, i64 16}
!54 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !20, i64 40, !20, i64 48, !2, i64 56, !20, i64 64, !20, i64 72, !2, i64 80, !23, i64 88, !28, i64 92, !2, i64 96}
!55 = !{!54, !2, i64 16}
!56 = !{!"VirtualList", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !20, i64 40, !2, i64 48, !20, i64 56, !23, i64 64, !23, i64 68, !23, i64 72, !23, i64 76, !23, i64 80, !23, i64 84}
!57 = !{!56, !2, i64 0}
!58 = !{!56, !2, i64 8}
!59 = !{!32, !2, i64 96}
!60 = !{!"Routing", !28, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !20, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !20, i64 104, !20, i64 112}
!61 = !{!60, !2, i64 24}
!62 = !{!"element i32", !1, i64 0}
!63 = !{!62, !62, i64 0}
!64 = !{!29, !2, i64 32}
!65 = !{i32 8, !"cf-protection-branch", i32 1}
!66 = !{i32 8, !"cf-protection-return", i32 1}
!67 = !{i32 8, !"branch-target-enforcement", i32 1}
!68 = !{i32 8, !"sign-return-address", i32 1}
!69 = !{i32 4, !"probe-stack", !"inline-asm"}
