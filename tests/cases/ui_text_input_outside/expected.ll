%struct.Keys = type { %struct.Ui*, %struct.Signal$i32* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.GfxWritten = type { i32, i32, i32, i32 }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.TextInput = type { %struct.UiNode*, %struct.UiNode*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$f64*, %struct.Ui*, %struct.Desk*, %struct.Text*, %struct.Signal$i32*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Draft*, %struct.Log*, %struct.TextBuf*, double, double, double, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1 }
%struct.World = type { %struct.Suite*, %struct.Ui*, %struct.Input*, %struct.UiNode* }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$Keys = type { %struct.Rt*, i32, %struct.Cells$$Keys$i32*, %struct.Cells$$Keys$f64*, %struct.Cells$$Keys$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Keys$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Keys$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Keys$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.Picture = type { %struct.nish_array*, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.Sides = type { double, double, double, double }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Desk = type { %struct.Ui*, %struct.Desk*, %struct.TextInput*, %struct.GfxWritten*, %struct.TextBuf*, %struct.TextBuf*, i32, i1, i1, %struct.TextInput* }
%struct.Draft = type { %struct.TextBuf*, i32, i1 }
%struct.Log = type { %struct.TextBuf*, %struct.nish_array*, i32, i32, i32, i32, i32 }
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
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_KEYS.data = global [1 x %struct.Store$$Keys*] zeroinitializer, align 16
@nish_storage_0_KEYS = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Keys*]* @nish_storage_0_KEYS.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E3\81\AB\E3\81\BB\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"what is composed is not in the text yet\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|b\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"it shows at the cursor\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a\E3\81\AB\E3\81\BBb\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"with the cursor where the input method has it\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"its keys are for the input method\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and leave the focus\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a paste waits for no one\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E6\97\A5\E6\9C\AC\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"what it is done with is text\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\E6\97\A5\E6\9C\AC|b\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and nothing is composed\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a\E6\97\A5\E6\9C\ACb\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one undo takes it back\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E3\81\AB\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a composition can be given up\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"which leaves redo as it was\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a selection by the program keeps what was composed\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"^a|b\E3\81\AB\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E3\81\BB\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"undo while something is composed\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"takes back what was composed, and no more\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab\E3\81\AB|\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and redo\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"brings it back\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ab\E3\81\AB\E3\81\BB|\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello world\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a click while something is composed goes where it points\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"abchello |world\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one two\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a composition erases the selection\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"one |\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E6\97\A5\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and goes in its place\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"one \E6\97\A5|\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one undo takes both back\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one ^two|\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and one redo makes both\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" one\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"one that comes to nothing has still erased the selection\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"|c one\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ZZ\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"and undo takes back what came later on its own\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"c one|\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a key of the input method does not reach the program\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"and the first one after it does\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"nor does one while the box of a page composes\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"until it is done\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"or until the program ends it\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"or types over it\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"in the box of a page too\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"on a page a program hears no key for a character\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"in a window it does\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and for a space\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and each is typed once\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab |\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a program can keep the key\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and the character is typed all the same\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c|\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"me\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"pw\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"what is typed before a Tab in one frame is for the first field\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"me|\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and what is typed after it for the next\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"pw|\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a field that loses the focus keeps what was composed\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\E3\81\AB|\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and the next one gets none of it\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a write of the program leaves the composition\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"new\E3\81\BB\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"which goes into the text it wrote\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"new\E3\81\BB|\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and undo stops at that write\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"new|\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"with nothing before it\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"undo from the program\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"takes back what was composed\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"all of it\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the text is what the box has\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ab\E6\97\A5\E6\9C\AC|\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"which is left as it is\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"undo takes back what was typed after\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and then the whole composition\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ab|\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a composition longer than the box is all in the text\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"Q\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and the keys are the field's again\00" }, align 8
@nish_storage_5_GFX_TEXT = external global %struct.nish_array, align 8
@.str.101 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"v\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"Ctrl+V asks the host for the clipboard\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"X\0D\0AY\0AZ\0DW\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a line break in a field of one line is a space\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"X Y Z W|b\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"one undo takes back a paste\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"^a|b\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\EF\BF\BD\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"NUL and control characters are left out\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the ones of two bytes\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab\C2\A9\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a tab stays\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\09b\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"half of a surrogate pair is no character\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nor is a slash in two bytes\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"or in three\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"or in four\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"or one past the last\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"or one that is cut off\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"or a byte that starts none\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a field of several lines keeps them\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"X\0AY\0AZ\0AW|\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"Tab goes on\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [61 x i8] } { i64 60, [61 x i8] c"and what the first field asked for does not come to the next\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"or later\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a paste after a Tab is asked for\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"by the field that has the focus\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"which is the first\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"next\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"what was asked for one text does not come to the next\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"though the field has the focus\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"a field that lost the focus asks for nothing when it has it again\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a paste of 64 KiB is taken\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"whole\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and one of a byte more is not\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"64 KiB can be copied\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\07\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"nothing typed or pasted leaves the selection\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a byte more cannot\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and is not cut then\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"without a selection there is nothing to copy\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"Ctrl+C copies the selection\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"which stays\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one |two^\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the program can put nothing in its place\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"which erases it\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"Ctrl+X copies it\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and erases it\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a program can copy a text\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n\C3\A9\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"which is on the clipboard\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and one of 64 KiB\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"but not one of a byte more\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"which the host is not told of\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"p\C3\A4 ss\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"the host is told that it is a password\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"it shows a star for each character\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"*****\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"and the box of the host has no more\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"*****|\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"nothing of it is copied\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"or cut\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"^p\C3\A4 ss|\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"the cursor of the box is after two characters\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"p\C3\A4| ss\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"and an edit is of the character\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"pa| ss\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"which the box has as it was typed until it is told\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"**|***\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [68 x i8] } { i64 67, [68 x i8] c"two edits and a move before the next frame are where they were made\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"pa\C3\B6b s|s\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a move by a word goes over all of it\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"|pa\C3\B6b ss\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"what is composed is masked too\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"********\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"what was composed when the window closed is in the text\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and is composed no more\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the next window is told of the field\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and what it has\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"whose keys work\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab|\E3\81\AB\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the host is told of a field\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"of one line\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"hello|\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ey\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"an edit of the box is one of the text\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hey|\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and so is a selection\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"h|ey^\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"one that is not in the box is not\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\0Ab\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a line break is a space there too\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ha b|\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and the box gets what the text has\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"late\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"an edit of what the box had before is dropped\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"othe|r\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the host is told when there is none\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"gone\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a field whose text is gone can lose the focus\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\C3\A9123\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the box has a part of a long text\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"from its start\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"which moves with the cursor\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and starts at a character\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"X\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"an edit goes where the box is\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"in the text\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"Y\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a selection longer than the box goes whole\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"a selection almost as long as the box does not fill it again and again\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the box has the end of a longer one\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"Z\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"an edit of it and one after it in the same frame\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"are both\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"and so is one after the program set the cursor past the end\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a\C3\A9\F0\9F\98\80b\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the cursor after two characters\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"true 3 7 8\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"without one it is at the end\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"true 8 8 8\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and never past it\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"ui_text_input_outside\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare void @nish.GfxWritten.take(%struct.GfxWritten* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.GfxWritten.byte(%struct.GfxWritten* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
declare void @nish.gfxListenText(i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.gfxPushComposed(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.gfxPushText(i32 noundef, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.gfxSetClipboard(i8* noundef nonnull noalias readonly align 8) #0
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
declare noundef nonnull align 8 dereferenceable(160) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare void @nish.TextInput.constructor(%struct.TextInput* noundef nonnull noalias align 8 dereferenceable(264) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Desk* noundef nonnull align 8 dereferenceable(64), %struct.Text* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* noundef nonnull align 8 dereferenceable(264)) #0
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.password(%struct.TextInput* noundef nonnull align 8 dereferenceable(264)) #0
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.TextInput.undoBytes(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef) #0
declare void @nish.TextInput.show(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.Text* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.TextInput.undo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.redo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.select(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.TextInput.insert(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextInput.turn(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.redraw(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.sync(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.own(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #1
declare noundef zeroext i1 @nish.TextInput.canWrite(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.put(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextInput.low(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef i32 @nish.TextInput.top(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.type(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextInput.change(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextInput.joins(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextInput.erase(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare void @nish.TextInput.moveTo(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext) #0
declare void @nish.TextInput.compose(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.TextInput.commit(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.endComposing(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #1
declare void @nish.TextInput.holdKeys(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare void @nish.TextInput.stop(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.isStale(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare void @nish.TextInput.refresh(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.draw(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.drawComposing(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.drawUnit(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextInput.unitSize(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.TextInput.composedSize(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef i32 @nish.TextInput.toShown(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare noundef i32 @nish.TextInput.toValue(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare noundef i32 @nish.TextInput.shownCursor(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.TextInput.find(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef, double noundef) #0
declare noundef double @nish.TextInput.lineHigh(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef i32 @nish.TextInput.under(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.TextInput.place(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef double @nish.TextInput.near(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #2
declare noundef double @nish.TextInput.reach(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef, double noundef, double noundef, i32 noundef) #2
declare void @nish.TextInput.slide(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef zeroext i1 @nish.TextInput.go(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.TextInput.canGo(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, double noundef) #2
declare void @nish.TextInput.due(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.strike(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.TextInput.breakLine(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef zeroext i1 @nish.TextInput.command(%struct.TextInput* noundef nonnull align 8 dereferenceable(264), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.TextInput.copy(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture) #0
declare noundef i32 @nish.TextInput.nextTo(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #3
declare void @nish.TextInput.sideways(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @nish.TextInput.lineEnd(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.TextInput.page(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #2
declare noundef zeroext i1 @nish.TextInput.vertical(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i1 noundef zeroext, i32 noundef, i1 noundef zeroext) #0
declare void @nish.TextInput.pickWord(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare void @nish.TextInput.pickLine(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @nish.textInput(%struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Text* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.typeText(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare void @World.constructor(%struct.World* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Suite* noundef nonnull align 8 dereferenceable(32), %struct.Ui* noundef nonnull align 8 dereferenceable(160)) #0
declare void @World.draw(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare noundef nonnull align 8 dereferenceable(264) %struct.TextInput* @World.field(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #0
declare void @World.focus(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @World.is(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.box(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @World.copied(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #0
declare void @World.key(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #0
declare void @World.ctrl(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.chord(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare void @World.mouse(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare void @World.click(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #0
declare void @World.write(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.bytes(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare void @World.type(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.paste(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.compose(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare void @World.edit(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @World.select(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef, i32 noundef) #0
declare void @World.composing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i1 noundef zeroext) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @bytesOf(i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Store$$Keys.constructor(%struct.Store$$Keys* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Keys.node(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Keys.computedI32(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Keys.computedF64(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Keys.computedBool(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Keys.computedStr(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Keys.spareText(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Keys.act(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Keys.effect(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Keys.handler(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Keys.mine(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Keys.repoint(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Keys* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Keys.setCtxI32(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Keys.setCtxF64(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Keys.setCtxBool(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Keys.setCtxStr(%struct.Store$$Keys* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Keys* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Keys.updateText(%struct.Store$$Keys* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Keys.update(%struct.Store$$Keys* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Keys$i32.make(%struct.Cells$$Keys$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Keys$i32.update(%struct.Cells$$Keys$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Keys$f64.make(%struct.Cells$$Keys$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Keys$f64.update(%struct.Cells$$Keys$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Keys$bool.make(%struct.Cells$$Keys$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Keys* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Keys$bool.update(%struct.Cells$$Keys$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #1
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.place(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.round(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef) #1
declare noundef nonnull align 8 dereferenceable(64) %struct.Shape* @nish.Shape.corners(%struct.Shape* noundef nonnull align 8 dereferenceable(64), double noundef, double noundef, double noundef, double noundef) #1
declare void @nish.NodeStates.constructor(%struct.NodeStates* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #1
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
declare void @nish.UiEvent.constructor(%struct.UiEvent* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.pass(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare void @nish.UiEvent.start(%struct.UiEvent* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef) #1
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
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.box(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef nonnull align 8 dereferenceable(32) %struct.Sides* @nish.Sides.of(%struct.Sides* noundef nonnull align 8 dereferenceable(32), %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef zeroext i1 @nish.Sides.has(%struct.Sides* noundef nonnull readonly align 8 dereferenceable(32) nocapture, double noundef, double noundef) #2
declare void @nish.TermEvent.constructor(%struct.TermEvent* noundef nonnull noalias align 8 dereferenceable(80) nocapture, i32 noundef) #1
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Desk.constructor(%struct.Desk* noundef nonnull noalias align 8 dereferenceable(64) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(160), %struct.Desk* noundef align 8) #1
declare noundef align 8 %struct.TextInput* @nish.Desk.now(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare void @nish.Desk.lose(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare void @nish.Desk.leave(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare noundef zeroext i1 @nish.Desk.fits(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Desk.holds(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Desk.listen(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare void @nish.Desk.ask(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #1
declare void @nish.Desk.fill(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Desk.aim(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Desk.area(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.UiNode* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare void @nish.Desk.hear(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture) #0
declare void @nish.Desk.edit(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Desk.move(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Desk.settle(%struct.Desk* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare noundef i32 @nish.Desk.valueAt(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture, i32 noundef) #0
declare noundef i32 @nish.Desk.boxAt(%struct.Desk* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture) #0
declare void @nish.Draft.open(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Draft.put(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture, i8 noundef) #0
declare void @nish.Draft.close(%struct.Draft* noundef nonnull align 8 dereferenceable(16) nocapture) #1
declare void @nish.Log.constructor(%struct.Log* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #1
declare void @nish.Log.clear(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #1
declare noundef i32 @nish.Log.place(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #4
declare noundef i32 @nish.Log.word(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Log.write(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Log.size(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Log.isJoined(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Log.goesOn(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare void @nish.Log.note(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Log.forget(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.Log.lastCost(%struct.Log* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #3
declare void @nish.Log.trim(%struct.Log* noundef nonnull align 8 dereferenceable(40) nocapture) #0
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
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i32 @llvm.fptosi.sat.i32.f64(double) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal noundef nonnull align 8 i8* @shown(%struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture %f) #0 {
entry:
  %0 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %f, i32 0, i32 15
  %1 = load %struct.Draft*, %struct.Draft** %0, align 8, !tbaa !7
  %2 = getelementptr inbounds %struct.Draft, %struct.Draft* %1, i32 0, i32 0
  %3 = load %struct.TextBuf*, %struct.TextBuf** %2, align 8, !tbaa !9
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  ret i8* %6
}

define internal void @composing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i32 3)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [40 x i8] }* @.str.2 to i8*), %struct.TextInput* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  %3 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %4 = load %struct.Suite*, %struct.Suite** %3, align 8, !tbaa !11
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @shown(%struct.TextInput* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %4, i8* bitcast ({ i64, [23 x i8] }* @.str.4 to i8*), i8* %8, i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*))
  %10 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %11 = load %struct.Suite*, %struct.Suite** %10, align 8, !tbaa !11
  %12 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %13 = call i32 @nish.TextInput.shownCursor(%struct.TextInput* %12)
  %14 = call i1 @nish.Suite.eqI32(%struct.Suite* %11, i8* bitcast ({ i64, [46 x i8] }* @.str.6 to i8*), i32 %13, i32 4)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  call void @World.key(%struct.World* %w, i32 8, i32 0)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 10, i32 0)
  %15 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %16 = load %struct.Suite*, %struct.Suite** %15, align 8, !tbaa !11
  %17 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @shown(%struct.TextInput* %17)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %16, i8* bitcast ({ i64, [34 x i8] }* @.str.7 to i8*), i8* %20, i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*))
  %22 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %23 = load %struct.Suite*, %struct.Suite** %22, align 8, !tbaa !11
  %24 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %25 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %24, i32 0, i32 0
  %26 = load %struct.UiNode*, %struct.UiNode** %25, align 8, !tbaa !12
  %27 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %26)
  %28 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %27, i32 0, i32 2
  %29 = load %struct.Signal$bool*, %struct.Signal$bool** %28, align 8, !tbaa !14
  %30 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %29)
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %23, i8* bitcast ({ i64, [20 x i8] }* @.str.8 to i8*), i1 %30)
  call void @World.paste(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %32 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.10 to i8*), %struct.TextInput* %32, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  %33 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.12 to i8*), %struct.TextInput* %33, i8* bitcast ({ i64, [10 x i8] }* @.str.13 to i8*))
  %34 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %35 = load %struct.Suite*, %struct.Suite** %34, align 8, !tbaa !11
  %36 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @shown(%struct.TextInput* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  %40 = call i1 @nish.Suite.eqStr(%struct.Suite* %35, i8* bitcast ({ i64, [24 x i8] }* @.str.14 to i8*), i8* %39, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %41 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.17 to i8*), %struct.TextInput* %41, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0)
  %42 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [30 x i8] }* @.str.20 to i8*), %struct.TextInput* %42, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  %43 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [28 x i8] }* @.str.22 to i8*), %struct.TextInput* %43, i8* bitcast ({ i64, [10 x i8] }* @.str.13 to i8*))
  ret void
}

define internal void @composedAndChanged(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %2, i32 0, i32 1)
  call void @World.draw(%struct.World* %w)
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [51 x i8] }* @.str.23 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*))
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %4, i32 5, i32 5)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*), i32 3)
  %5 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %6 = load %struct.Suite*, %struct.Suite** %5, align 8, !tbaa !11
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %8 = call i1 @nish.TextInput.undo(%struct.TextInput* %7)
  %9 = call i1 @nish.Suite.ok(%struct.Suite* %6, i8* bitcast ({ i64, [33 x i8] }* @.str.26 to i8*), i1 %8)
  %10 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [42 x i8] }* @.str.27 to i8*), %struct.TextInput* %10, i8* bitcast ({ i64, [7 x i8] }* @.str.28 to i8*))
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %12 = load %struct.Suite*, %struct.Suite** %11, align 8, !tbaa !11
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %14 = call i1 @nish.TextInput.redo(%struct.TextInput* %13)
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %12, i8* bitcast ({ i64, [9 x i8] }* @.str.29 to i8*), i1 %14)
  %16 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [15 x i8] }* @.str.30 to i8*), %struct.TextInput* %16, i8* bitcast ({ i64, [10 x i8] }* @.str.31 to i8*))
  ret void
}

define internal void @clickedAway(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %each.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [12 x i8] }* @.str.32 to i8*), i32 0, i32 300)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.key(%struct.World* %w, i32 26, i32 0)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.33 to i8*), i32 3)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %3 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %2, i32 0, i32 1
  %4 = load %struct.UiNode*, %struct.UiNode** %3, align 8, !tbaa !15
  %5 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %4, i32 0, i32 18
  %6 = load i32, i32* %5, align 4, !tbaa !17
  %7 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %6, i32 6)
  %8 = extractvalue { i32, i1 } %7, 0
  %9 = extractvalue { i32, i1 } %7, 1
  br i1 %9, label %ovf.fail, label %ovf.ok

ovf.ok:
  %10 = sdiv i32 %8, 8
  store i32 %10, i32* %each.addr, align 4
  %11 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %12 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %11, i32 0, i32 1
  %13 = load %struct.UiNode*, %struct.UiNode** %12, align 8, !tbaa !15
  %14 = call double @nish.UiNode.x(%struct.UiNode* %13)
  %15 = call i32 @llvm.fptosi.sat.i32.f64(double %14)
  %16 = load i32, i32* %each.addr, align 4
  %17 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %16, i32 9)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 %18)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %23 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 1)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %26 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %27 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %26, i32 0, i32 1
  %28 = load %struct.UiNode*, %struct.UiNode** %27, align 8, !tbaa !15
  %29 = call double @nish.UiNode.y(%struct.UiNode* %28)
  %30 = call i32 @llvm.fptosi.sat.i32.f64(double %29)
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %30, i32 4)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  call void @World.click(%struct.World* %w, i32 %24, i32 %32)
  %34 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [57 x i8] }* @.str.34 to i8*), %struct.TextInput* %34, i8* bitcast ({ i64, [16 x i8] }* @.str.35 to i8*))
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @composedOver(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [8 x i8] }* @.str.36 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %2, i32 4, i32 7)
  call void @World.draw(%struct.World* %w)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [35 x i8] }* @.str.37 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.39 to i8*))
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [22 x i8] }* @.str.40 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [9 x i8] }* @.str.41 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.42 to i8*), %struct.TextInput* %5, i8* bitcast ({ i64, [10 x i8] }* @.str.43 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [24 x i8] }* @.str.44 to i8*), %struct.TextInput* %6, i8* bitcast ({ i64, [9 x i8] }* @.str.41 to i8*))
  %7 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.33 to i8*), i32 30, i32 200)
  store %struct.TextInput* %7, %struct.TextInput** %g.addr, align 8
  %8 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %8)
  %9 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %10 = call i1 @nish.TextInput.insert(%struct.TextInput* %9, i8* bitcast ({ i64, [5 x i8] }* @.str.45 to i8*))
  %11 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %11, i32 0, i32 2)
  call void @World.draw(%struct.World* %w)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0)
  %12 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [57 x i8] }* @.str.46 to i8*), %struct.TextInput* %12, i8* bitcast ({ i64, [7 x i8] }* @.str.47 to i8*))
  %13 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %13, i32 5, i32 5)
  %14 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %15 = call i1 @nish.TextInput.insert(%struct.TextInput* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.48 to i8*))
  %16 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %17 = call i1 @nish.TextInput.undo(%struct.TextInput* %16)
  %18 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [47 x i8] }* @.str.49 to i8*), %struct.TextInput* %18, i8* bitcast ({ i64, [7 x i8] }* @.str.50 to i8*))
  ret void
}

define internal void @Keys.constructor(%struct.Keys* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %heard) #1 {
entry:
  %0 = getelementptr inbounds %struct.Keys, %struct.Keys* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %0, align 8, !tbaa !19
  %1 = getelementptr inbounds %struct.Keys, %struct.Keys* %this, i32 0, i32 1
  store %struct.Signal$i32* %heard, %struct.Signal$i32** %1, align 8, !tbaa !20
  ret void
}

define hidden noundef zeroext i1 @updateKeys(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %store.addr = alloca %struct.Store$$Keys*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_KEYS, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %2 = bitcast i8* %1 to %struct.Store$$Keys**
  %3 = getelementptr inbounds %struct.Store$$Keys*, %struct.Store$$Keys** %2, i64 0
  %4 = load %struct.Store$$Keys*, %struct.Store$$Keys** %3, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  store %struct.Store$$Keys* %4, %struct.Store$$Keys** %store.addr, align 8
  %5 = load %struct.Store$$Keys*, %struct.Store$$Keys** %store.addr, align 8
  %6 = icmp ne %struct.Store$$Keys* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Keys*, %struct.Store$$Keys** %store.addr, align 8
  %8 = call i1 @nish.Store$$Keys.update(%struct.Store$$Keys* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define hidden void @hearKey(%struct.Keys* noundef nonnull readonly align 8 dereferenceable(16) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.Keys, %struct.Keys* %k, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !20
  %2 = getelementptr inbounds %struct.Keys, %struct.Keys* %k, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !20
  %4 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %3)
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 1)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  %8 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 %6)
  %9 = getelementptr inbounds %struct.Keys, %struct.Keys* %k, i32 0, i32 0
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !19
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 12
  %12 = load %struct.UiEvent*, %struct.UiEvent** %11, align 8, !tbaa !33
  call void @nish.UiEvent.pass(%struct.UiEvent* %12)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden void @keepKey(%struct.Keys* noundef nonnull readonly align 8 dereferenceable(16) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.Keys, %struct.Keys* %k, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !20
  %2 = getelementptr inbounds %struct.Keys, %struct.Keys* %k, i32 0, i32 1
  %3 = load %struct.Signal$i32*, %struct.Signal$i32** %2, align 8, !tbaa !20
  %4 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %3)
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 1)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  %8 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 %6)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @heardByProgram(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %heard.addr = alloca %struct.Signal$i32*, align 8
  %keys.addr = alloca %struct.Store$$Keys*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !34
  store %struct.Ui* %1, %struct.Ui** %ui.addr, align 8
  %2 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %2, %struct.TextInput** %f.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = getelementptr inbounds %struct.Ui, %struct.Ui* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !35
  %6 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %5, i32 0)
  store %struct.Signal$i32* %6, %struct.Signal$i32** %heard.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 96)
  %8 = bitcast i8* %7 to %struct.Store$$Keys*
  %9 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %10 = getelementptr inbounds %struct.Ui, %struct.Ui* %9, i32 0, i32 0
  %11 = load %struct.Rt*, %struct.Rt** %10, align 8, !tbaa !35
  %12 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %13 = getelementptr inbounds %struct.Ui, %struct.Ui* %12, i32 0, i32 0
  %14 = load %struct.Rt*, %struct.Rt** %13, align 8, !tbaa !35
  %15 = call i32 @nish.Rt.addStore(%struct.Rt* %14, i32 1)
  call void @nish.Store$$Keys.constructor(%struct.Store$$Keys* %8, %struct.Rt* %11, i32 %15)
  store %struct.Store$$Keys* %8, %struct.Store$$Keys** %keys.addr, align 8
  %16 = load %struct.Store$$Keys*, %struct.Store$$Keys** %keys.addr, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_KEYS, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %19 = bitcast i8* %18 to %struct.Store$$Keys**
  %20 = getelementptr inbounds %struct.Store$$Keys*, %struct.Store$$Keys** %19, i64 0
  store %struct.Store$$Keys* %16, %struct.Store$$Keys** %20, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  %21 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %22 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %21, i32 0, i32 0
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !12
  %24 = load %struct.Store$$Keys*, %struct.Store$$Keys** %keys.addr, align 8
  %25 = call i8* @nish_alloc_struct(i64 16)
  %26 = bitcast i8* %25 to %struct.Keys*
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  call void @Keys.constructor(%struct.Keys* %26, %struct.Ui* %27, %struct.Signal$i32* %28)
  %29 = call %struct.Handler* @nish.Store$$Keys.handler(%struct.Store$$Keys* %24, %struct.Keys* %26, i32 1)
  %30 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %23, %struct.Handler* %29)
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %31)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  call void @World.key(%struct.World* %w, i32 8, i32 0)
  %32 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %33 = load %struct.Suite*, %struct.Suite** %32, align 8, !tbaa !11
  %34 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %35 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %34)
  %36 = call i1 @nish.Suite.eqI32(%struct.Suite* %33, i8* bitcast ({ i64, [53 x i8] }* @.str.51 to i8*), i32 %35, i32 0)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.39 to i8*))
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %37 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %38 = load %struct.Suite*, %struct.Suite** %37, align 8, !tbaa !11
  %39 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %40 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %39)
  %41 = call i1 @nish.Suite.eqI32(%struct.Suite* %38, i8* bitcast ({ i64, [32 x i8] }* @.str.52 to i8*), i32 %40, i32 1)
  call void @World.composing(%struct.World* %w, i1 true)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %42 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %43 = load %struct.Suite*, %struct.Suite** %42, align 8, !tbaa !11
  %44 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %45 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %44)
  %46 = call i1 @nish.Suite.eqI32(%struct.Suite* %43, i8* bitcast ({ i64, [46 x i8] }* @.str.53 to i8*), i32 %45, i32 1)
  call void @World.composing(%struct.World* %w, i1 false)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %47 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %48 = load %struct.Suite*, %struct.Suite** %47, align 8, !tbaa !11
  %49 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %50 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %49)
  %51 = call i1 @nish.Suite.eqI32(%struct.Suite* %48, i8* bitcast ({ i64, [17 x i8] }* @.str.54 to i8*), i32 %50, i32 2)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %52 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %53 = call i1 @nish.TextInput.undo(%struct.TextInput* %52)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %54 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %55 = load %struct.Suite*, %struct.Suite** %54, align 8, !tbaa !11
  %56 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %57 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %56)
  %58 = call i1 @nish.Suite.eqI32(%struct.Suite* %55, i8* bitcast ({ i64, [29 x i8] }* @.str.55 to i8*), i32 %57, i32 3)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %59 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %60 = call i1 @nish.typeText(%struct.Ui* %59, i8* bitcast ({ i64, [4 x i8] }* @.str.39 to i8*))
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %61 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %62 = load %struct.Suite*, %struct.Suite** %61, align 8, !tbaa !11
  %63 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %64 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %63)
  %65 = call i1 @nish.Suite.eqI32(%struct.Suite* %62, i8* bitcast ({ i64, [17 x i8] }* @.str.56 to i8*), i32 %64, i32 4)
  call void @World.composing(%struct.World* %w, i1 true)
  %66 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %67 = call i1 @nish.TextInput.undo(%struct.TextInput* %66)
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  %68 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %69 = load %struct.Suite*, %struct.Suite** %68, align 8, !tbaa !11
  %70 = load %struct.Signal$i32*, %struct.Signal$i32** %heard.addr, align 8
  %71 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %70)
  %72 = call i1 @nish.Suite.eqI32(%struct.Suite* %69, i8* bitcast ({ i64, [25 x i8] }* @.str.57 to i8*), i32 %71, i32 5)
  ret void
}

define internal void @heardInWindow(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %keys.addr = alloca %struct.Store$$Keys*, align 8
  %passed.addr = alloca %struct.Signal$i32*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %kept.addr = alloca %struct.Signal$i32*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !34
  store %struct.Ui* %1, %struct.Ui** %ui.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 96)
  %3 = bitcast i8* %2 to %struct.Store$$Keys*
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = getelementptr inbounds %struct.Ui, %struct.Ui* %4, i32 0, i32 0
  %6 = load %struct.Rt*, %struct.Rt** %5, align 8, !tbaa !35
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = getelementptr inbounds %struct.Ui, %struct.Ui* %7, i32 0, i32 0
  %9 = load %struct.Rt*, %struct.Rt** %8, align 8, !tbaa !35
  %10 = call i32 @nish.Rt.addStore(%struct.Rt* %9, i32 1)
  call void @nish.Store$$Keys.constructor(%struct.Store$$Keys* %3, %struct.Rt* %6, i32 %10)
  store %struct.Store$$Keys* %3, %struct.Store$$Keys** %keys.addr, align 8
  %11 = load %struct.Store$$Keys*, %struct.Store$$Keys** %keys.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_KEYS, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %14 = bitcast i8* %13 to %struct.Store$$Keys**
  %15 = getelementptr inbounds %struct.Store$$Keys*, %struct.Store$$Keys** %14, i64 0
  store %struct.Store$$Keys* %11, %struct.Store$$Keys** %15, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  %16 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %17 = getelementptr inbounds %struct.Ui, %struct.Ui* %16, i32 0, i32 0
  %18 = load %struct.Rt*, %struct.Rt** %17, align 8, !tbaa !35
  %19 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %18, i32 0)
  store %struct.Signal$i32* %19, %struct.Signal$i32** %passed.addr, align 8
  %20 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %20, %struct.TextInput** %f.addr, align 8
  %21 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %22 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %21, i32 0, i32 0
  %23 = load %struct.UiNode*, %struct.UiNode** %22, align 8, !tbaa !12
  %24 = load %struct.Store$$Keys*, %struct.Store$$Keys** %keys.addr, align 8
  %25 = call i8* @nish_alloc_struct(i64 16)
  %26 = bitcast i8* %25 to %struct.Keys*
  %27 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %passed.addr, align 8
  call void @Keys.constructor(%struct.Keys* %26, %struct.Ui* %27, %struct.Signal$i32* %28)
  %29 = call %struct.Handler* @nish.Store$$Keys.handler(%struct.Store$$Keys* %24, %struct.Keys* %26, i32 1)
  %30 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %23, %struct.Handler* %29)
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %31)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*))
  %32 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %33 = load %struct.Suite*, %struct.Suite** %32, align 8, !tbaa !11
  %34 = load %struct.Signal$i32*, %struct.Signal$i32** %passed.addr, align 8
  %35 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %34)
  %36 = call i1 @nish.Suite.eqI32(%struct.Suite* %33, i8* bitcast ({ i64, [49 x i8] }* @.str.59 to i8*), i32 %35, i32 0)
  %37 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %38 = load %struct.Input*, %struct.Input** %37, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %38, i32 1, i32 98, i32 0, i32 1)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.60 to i8*))
  %39 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %40 = load %struct.Suite*, %struct.Suite** %39, align 8, !tbaa !11
  %41 = load %struct.Signal$i32*, %struct.Signal$i32** %passed.addr, align 8
  %42 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %41)
  %43 = call i1 @nish.Suite.eqI32(%struct.Suite* %40, i8* bitcast ({ i64, [20 x i8] }* @.str.61 to i8*), i32 %42, i32 1)
  %44 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %45 = load %struct.Input*, %struct.Input** %44, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %45, i32 7, i32 0, i32 0, i32 1)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.62 to i8*))
  %46 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %47 = load %struct.Suite*, %struct.Suite** %46, align 8, !tbaa !11
  %48 = load %struct.Signal$i32*, %struct.Signal$i32** %passed.addr, align 8
  %49 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %48)
  %50 = call i1 @nish.Suite.eqI32(%struct.Suite* %47, i8* bitcast ({ i64, [16 x i8] }* @.str.63 to i8*), i32 %49, i32 2)
  %51 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.64 to i8*), %struct.TextInput* %51, i8* bitcast ({ i64, [5 x i8] }* @.str.65 to i8*))
  %52 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %53 = getelementptr inbounds %struct.Ui, %struct.Ui* %52, i32 0, i32 0
  %54 = load %struct.Rt*, %struct.Rt** %53, align 8, !tbaa !35
  %55 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %54, i32 0)
  store %struct.Signal$i32* %55, %struct.Signal$i32** %kept.addr, align 8
  %56 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  store %struct.TextInput* %56, %struct.TextInput** %g.addr, align 8
  %57 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %58 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %57, i32 0, i32 0
  %59 = load %struct.UiNode*, %struct.UiNode** %58, align 8, !tbaa !12
  %60 = load %struct.Store$$Keys*, %struct.Store$$Keys** %keys.addr, align 8
  %61 = call i8* @nish_alloc_struct(i64 16)
  %62 = bitcast i8* %61 to %struct.Keys*
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = load %struct.Signal$i32*, %struct.Signal$i32** %kept.addr, align 8
  call void @Keys.constructor(%struct.Keys* %62, %struct.Ui* %63, %struct.Signal$i32* %64)
  %65 = call %struct.Handler* @nish.Store$$Keys.handler(%struct.Store$$Keys* %60, %struct.Keys* %62, i32 2)
  %66 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %59, %struct.Handler* %65)
  %67 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %67)
  %68 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %69 = load %struct.Input*, %struct.Input** %68, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %69, i32 1, i32 99, i32 0, i32 1)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  %70 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %71 = load %struct.Suite*, %struct.Suite** %70, align 8, !tbaa !11
  %72 = load %struct.Signal$i32*, %struct.Signal$i32** %kept.addr, align 8
  %73 = call i32 @nish.Signal$i32.peek(%struct.Signal$i32* %72)
  %74 = call i1 @nish.Suite.eqI32(%struct.Suite* %71, i8* bitcast ({ i64, [27 x i8] }* @.str.67 to i8*), i32 %73, i32 1)
  %75 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [40 x i8] }* @.str.68 to i8*), %struct.TextInput* %75, i8* bitcast ({ i64, [3 x i8] }* @.str.69 to i8*))
  ret void
}

define internal void @typedAtOnce(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  store %struct.TextInput* %1, %struct.TextInput** %g.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  %3 = call %struct.nish_array* @bytesOf(i8* bitcast ({ i64, [3 x i8] }* @.str.70 to i8*))
  %4 = call i1 @nish.gfxPushText(i32 1, i32 0, i32 0, %struct.nish_array* %3, i32 2)
  %5 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %6 = load %struct.Ui*, %struct.Ui** %5, align 8, !tbaa !34
  %7 = getelementptr inbounds %struct.Ui, %struct.Ui* %6, i32 0, i32 13
  %8 = load %struct.Routing*, %struct.Routing** %7, align 8, !tbaa !37
  %9 = getelementptr inbounds %struct.Routing, %struct.Routing* %8, i32 0, i32 11
  %10 = load %struct.Handler*, %struct.Handler** %9, align 8, !tbaa !39
  %11 = icmp eq %struct.Handler* %10, null
  br i1 %11, label %nullish.default, label %chain.next

chain.next:
  %12 = call i1 @nish.Handler.fire(%struct.Handler* %10)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %13 = phi i1 [ %12, %chain.next ], [ false, %nullish.default ]
  %14 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %15 = load %struct.Input*, %struct.Input** %14, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %15, i32 10, i32 0, i32 0, i32 1)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.71 to i8*))
  %16 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [63 x i8] }* @.str.72 to i8*), %struct.TextInput* %16, i8* bitcast ({ i64, [4 x i8] }* @.str.73 to i8*))
  %17 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [40 x i8] }* @.str.74 to i8*), %struct.TextInput* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.75 to i8*))
  ret void
}

define internal void @composedAway(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  store %struct.TextInput* %1, %struct.TextInput** %g.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %3 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %3)
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [53 x i8] }* @.str.76 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.77 to i8*))
  %5 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [33 x i8] }* @.str.78 to i8*), %struct.TextInput* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.79 to i8*))
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %6)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*), i32 3)
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %8 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %7, i32 0, i32 7
  %9 = load %struct.Text*, %struct.Text** %8, align 8, !tbaa !40
  %10 = call i1 @nish.Text.set(%struct.Text* %9, i8* bitcast ({ i64, [4 x i8] }* @.str.80 to i8*))
  call void @World.draw(%struct.World* %w)
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %12 = load %struct.Suite*, %struct.Suite** %11, align 8, !tbaa !11
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @shown(%struct.TextInput* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %12, i8* bitcast ({ i64, [46 x i8] }* @.str.81 to i8*), i8* %16, i8* bitcast ({ i64, [7 x i8] }* @.str.82 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.25 to i8*))
  %18 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.83 to i8*), %struct.TextInput* %18, i8* bitcast ({ i64, [8 x i8] }* @.str.84 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %19 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.85 to i8*), %struct.TextInput* %19, i8* bitcast ({ i64, [5 x i8] }* @.str.86 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %20 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.87 to i8*), %struct.TextInput* %20, i8* bitcast ({ i64, [5 x i8] }* @.str.86 to i8*))
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %21 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %22 = load %struct.Suite*, %struct.Suite** %21, align 8, !tbaa !11
  %23 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %24 = call i1 @nish.TextInput.undo(%struct.TextInput* %23)
  %25 = call i1 @nish.Suite.ok(%struct.Suite* %22, i8* bitcast ({ i64, [22 x i8] }* @.str.88 to i8*), i1 %24)
  %26 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.89 to i8*), %struct.TextInput* %26, i8* bitcast ({ i64, [5 x i8] }* @.str.86 to i8*))
  %27 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %28 = load %struct.Suite*, %struct.Suite** %27, align 8, !tbaa !11
  %29 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @shown(%struct.TextInput* %29)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  %33 = call i1 @nish.Suite.eqStr(%struct.Suite* %28, i8* bitcast ({ i64, [10 x i8] }* @.str.90 to i8*), i8* %32, i8* bitcast ({ i64, [4 x i8] }* @.str.80 to i8*))
  ret void
}

define internal void @pageComposing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.composing(%struct.World* %w, i1 true)
  call void @World.edit(%struct.World* %w, i32 2, i32 2, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*))
  call void @World.edit(%struct.World* %w, i32 2, i32 5, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  call void @World.key(%struct.World* %w, i32 6, i32 0)
  call void @World.key(%struct.World* %w, i32 8, i32 0)
  call void @World.edit(%struct.World* %w, i32 2, i32 8, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  call void @World.composing(%struct.World* %w, i1 false)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.91 to i8*), %struct.TextInput* %2, i8* bitcast ({ i64, [10 x i8] }* @.str.92 to i8*))
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.93 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.92 to i8*))
  call void @World.edit(%struct.World* %w, i32 8, i32 8, i8* bitcast ({ i64, [2 x i8] }* @.str.94 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [37 x i8] }* @.str.95 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [10 x i8] }* @.str.92 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [31 x i8] }* @.str.96 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [4 x i8] }* @.str.97 to i8*))
  ret void
}

define internal void @composedTooLong(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %kana.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.composing(%struct.World* %w, i1 true)
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %kana.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 800
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %kana.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 1)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 227, i8* %16, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %18 = trunc i64 %17 to i32
  %19 = load %struct.nish_array*, %struct.nish_array** %kana.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %19, i64 1)
  br label %push.store.1

push.store.1:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %27 = bitcast i8* %26 to i8*
  %28 = getelementptr inbounds i8, i8* %27, i64 %21
  store i8 129, i8* %28, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %30 = trunc i64 %29 to i32
  %31 = load %struct.nish_array*, %struct.nish_array** %kana.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %35 = load i64, i64* %34, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %36 = icmp eq i64 %33, %35
  br i1 %36, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %31, i64 1)
  br label %push.store.2

push.store.2:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 %33
  store i8 130, i8* %40, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %41 = add i64 %33, 1
  store i64 %41, i64* %32, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %42 = trunc i64 %41 to i32
  br label %for.inc

for.inc:
  %43 = load i32, i32* %i.addr, align 4
  %44 = add nsw i32 %43, 1
  store i32 %44, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %45 = load %struct.nish_array*, %struct.nish_array** %kana.addr, align 8
  call void @World.bytes(%struct.World* %w, i32 3, i32 2, i32 2, %struct.nish_array* %45)
  %46 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %47 = load %struct.Suite*, %struct.Suite** %46, align 8, !tbaa !11
  %48 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %49 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %48, i32 0, i32 7
  %50 = load %struct.Text*, %struct.Text** %49, align 8, !tbaa !40
  %51 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %50)
  %52 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %51, i32 0, i32 1
  %53 = load i32, i32* %52, align 4, !tbaa !46
  %54 = call i1 @nish.Suite.eqI32(%struct.Suite* %47, i8* bitcast ({ i64, [53 x i8] }* @.str.98 to i8*), i32 %53, i32 2402)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.99 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %55 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %56 = load %struct.Suite*, %struct.Suite** %55, align 8, !tbaa !11
  %57 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %58 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %57, i32 0, i32 7
  %59 = load %struct.Text*, %struct.Text** %58, align 8, !tbaa !40
  %60 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %59)
  %61 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %60, i32 0, i32 1
  %62 = load i32, i32* %61, align 4, !tbaa !46
  %63 = call i1 @nish.Suite.eqI32(%struct.Suite* %56, i8* bitcast ({ i64, [35 x i8] }* @.str.100 to i8*), i32 %62, i32 2402)
  ret void
}

define internal noundef nonnull align 8 i8* @pasted(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w, %struct.TextInput* noundef nonnull readonly align 8 dereferenceable(264) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #0 {
entry:
  %0 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %f, i32 0, i32 7
  %1 = load %struct.Text*, %struct.Text** %0, align 8, !tbaa !40
  %2 = call i1 @nish.Text.set(%struct.Text* %1, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*))
  call void @World.draw(%struct.World* %w)
  call void @World.bytes(%struct.World* %w, i32 6, i32 0, i32 0, %struct.nish_array* %bytes)
  %3 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %f, i32 0, i32 7
  %4 = load %struct.Text*, %struct.Text** %3, align 8, !tbaa !40
  %5 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %4)
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @nish.TextBuf.toStr(%struct.TextBuf* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  ret i8* %8
}

define internal void @pasting(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %asked.addr = alloca i32, align 4
  %lost.addr = alloca i8*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [7 x i8], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [6 x i8], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i8], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i8], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i8], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [3 x i8], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [4 x i8], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [4 x i8], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [4 x i8], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [3 x i8], align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  %2 = sext i32 14 to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %5 = bitcast i8* %4 to i32*
  %6 = getelementptr inbounds i32, i32* %5, i64 %2
  %7 = load i32, i32* %6, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %7, i32* %asked.addr, align 4
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.101 to i8*))
  %8 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %9 = load %struct.Suite*, %struct.Suite** %8, align 8, !tbaa !11
  %10 = sext i32 14 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %10
  %15 = load i32, i32* %14, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %16 = load i32, i32* %asked.addr, align 4
  %17 = icmp ne i32 %15, %16
  %18 = call i1 @nish.Suite.ok(%struct.Suite* %9, i8* bitcast ({ i64, [39 x i8] }* @.str.102 to i8*), i1 %17)
  %19 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %19, i32 0, i32 1)
  call void @World.draw(%struct.World* %w)
  call void @World.paste(%struct.World* %w, i8* bitcast ({ i64, [9 x i8] }* @.str.103 to i8*))
  %20 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [47 x i8] }* @.str.104 to i8*), %struct.TextInput* %20, i8* bitcast ({ i64, [10 x i8] }* @.str.105 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %21 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [28 x i8] }* @.str.106 to i8*), %struct.TextInput* %21, i8* bitcast ({ i64, [5 x i8] }* @.str.107 to i8*))
  store i8* bitcast ({ i64, [4 x i8] }* @.str.108 to i8*), i8** %lost.addr, align 8
  %22 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %23 = load %struct.Suite*, %struct.Suite** %22, align 8, !tbaa !11
  %24 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 7, i64* %25, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 7, i64* %26, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %27 = bitcast [7 x i8]* %arr.data to i8*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %27, i8** %28, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %29 = bitcast i8* %27 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 0
  store i8 97, i8* %30, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %31 = getelementptr inbounds i8, i8* %29, i64 1
  store i8 0, i8* %31, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %32 = getelementptr inbounds i8, i8* %29, i64 2
  store i8 98, i8* %32, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %33 = getelementptr inbounds i8, i8* %29, i64 3
  store i8 7, i8* %33, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %34 = getelementptr inbounds i8, i8* %29, i64 4
  store i8 27, i8* %34, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %35 = getelementptr inbounds i8, i8* %29, i64 5
  store i8 127, i8* %35, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %36 = getelementptr inbounds i8, i8* %29, i64 6
  store i8 99, i8* %36, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %37 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %24, %struct.nish_array* %arr.hdr)
  %38 = call i1 @nish.Suite.eqStr(%struct.Suite* %23, i8* bitcast ({ i64, [40 x i8] }* @.str.109 to i8*), i8* %37, i8* bitcast ({ i64, [4 x i8] }* @.str.33 to i8*))
  %39 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %40 = load %struct.Suite*, %struct.Suite** %39, align 8, !tbaa !11
  %41 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 6, i64* %42, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 6, i64* %43, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %44 = bitcast [6 x i8]* %arr.data.1 to i8*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %46 = bitcast i8* %44 to i8*
  %47 = getelementptr inbounds i8, i8* %46, i64 0
  store i8 97, i8* %47, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %48 = getelementptr inbounds i8, i8* %46, i64 1
  store i8 194, i8* %48, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %49 = getelementptr inbounds i8, i8* %46, i64 2
  store i8 133, i8* %49, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %50 = getelementptr inbounds i8, i8* %46, i64 3
  store i8 98, i8* %50, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %51 = getelementptr inbounds i8, i8* %46, i64 4
  store i8 194, i8* %51, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %52 = getelementptr inbounds i8, i8* %46, i64 5
  store i8 169, i8* %52, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %53 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %41, %struct.nish_array* %arr.hdr.1)
  %54 = call i1 @nish.Suite.eqStr(%struct.Suite* %40, i8* bitcast ({ i64, [26 x i8] }* @.str.110 to i8*), i8* %53, i8* bitcast ({ i64, [5 x i8] }* @.str.111 to i8*))
  %55 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %56 = load %struct.Suite*, %struct.Suite** %55, align 8, !tbaa !11
  %57 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %58, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %59, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %60 = bitcast [3 x i8]* %arr.data.2 to i8*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %60, i8** %61, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %62 = bitcast i8* %60 to i8*
  %63 = getelementptr inbounds i8, i8* %62, i64 0
  store i8 97, i8* %63, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %64 = getelementptr inbounds i8, i8* %62, i64 1
  store i8 9, i8* %64, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %65 = getelementptr inbounds i8, i8* %62, i64 2
  store i8 98, i8* %65, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %66 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %57, %struct.nish_array* %arr.hdr.2)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %56, i8* bitcast ({ i64, [12 x i8] }* @.str.112 to i8*), i8* %66, i8* bitcast ({ i64, [4 x i8] }* @.str.113 to i8*))
  %68 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %69 = load %struct.Suite*, %struct.Suite** %68, align 8, !tbaa !11
  %70 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %71, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %72, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %73 = bitcast [5 x i8]* %arr.data.3 to i8*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %73, i8** %74, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %75 = bitcast i8* %73 to i8*
  %76 = getelementptr inbounds i8, i8* %75, i64 0
  store i8 97, i8* %76, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %77 = getelementptr inbounds i8, i8* %75, i64 1
  store i8 237, i8* %77, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %78 = getelementptr inbounds i8, i8* %75, i64 2
  store i8 160, i8* %78, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %79 = getelementptr inbounds i8, i8* %75, i64 3
  store i8 128, i8* %79, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %80 = getelementptr inbounds i8, i8* %75, i64 4
  store i8 98, i8* %80, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %81 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %70, %struct.nish_array* %arr.hdr.3)
  %82 = load i8*, i8** %lost.addr, align 8
  %83 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*), i8* %82)
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [2 x i8] }* @.str.60 to i8*))
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %69, i8* bitcast ({ i64, [41 x i8] }* @.str.114 to i8*), i8* %81, i8* %84)
  %86 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %87 = load %struct.Suite*, %struct.Suite** %86, align 8, !tbaa !11
  %88 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %89, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %90, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %91 = bitcast [2 x i8]* %arr.data.4 to i8*
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %91, i8** %92, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %93 = bitcast i8* %91 to i8*
  %94 = getelementptr inbounds i8, i8* %93, i64 0
  store i8 192, i8* %94, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %95 = getelementptr inbounds i8, i8* %93, i64 1
  store i8 175, i8* %95, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %96 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %88, %struct.nish_array* %arr.hdr.4)
  %97 = load i8*, i8** %lost.addr, align 8
  %98 = call i1 @nish.Suite.eqStr(%struct.Suite* %87, i8* bitcast ({ i64, [28 x i8] }* @.str.115 to i8*), i8* %96, i8* %97)
  %99 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %100 = load %struct.Suite*, %struct.Suite** %99, align 8, !tbaa !11
  %101 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 3, i64* %102, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 3, i64* %103, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %104 = bitcast [3 x i8]* %arr.data.5 to i8*
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %104, i8** %105, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %106 = bitcast i8* %104 to i8*
  %107 = getelementptr inbounds i8, i8* %106, i64 0
  store i8 224, i8* %107, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %108 = getelementptr inbounds i8, i8* %106, i64 1
  store i8 128, i8* %108, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %109 = getelementptr inbounds i8, i8* %106, i64 2
  store i8 175, i8* %109, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %110 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %101, %struct.nish_array* %arr.hdr.5)
  %111 = load i8*, i8** %lost.addr, align 8
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %100, i8* bitcast ({ i64, [12 x i8] }* @.str.116 to i8*), i8* %110, i8* %111)
  %113 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %114 = load %struct.Suite*, %struct.Suite** %113, align 8, !tbaa !11
  %115 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 4, i64* %116, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 4, i64* %117, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %118 = bitcast [4 x i8]* %arr.data.6 to i8*
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %120 = bitcast i8* %118 to i8*
  %121 = getelementptr inbounds i8, i8* %120, i64 0
  store i8 240, i8* %121, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %122 = getelementptr inbounds i8, i8* %120, i64 1
  store i8 128, i8* %122, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %123 = getelementptr inbounds i8, i8* %120, i64 2
  store i8 128, i8* %123, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %124 = getelementptr inbounds i8, i8* %120, i64 3
  store i8 175, i8* %124, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %125 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %115, %struct.nish_array* %arr.hdr.6)
  %126 = load i8*, i8** %lost.addr, align 8
  %127 = call i1 @nish.Suite.eqStr(%struct.Suite* %114, i8* bitcast ({ i64, [11 x i8] }* @.str.117 to i8*), i8* %125, i8* %126)
  %128 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %129 = load %struct.Suite*, %struct.Suite** %128, align 8, !tbaa !11
  %130 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 4, i64* %131, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 4, i64* %132, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %133 = bitcast [4 x i8]* %arr.data.7 to i8*
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %133, i8** %134, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %135 = bitcast i8* %133 to i8*
  %136 = getelementptr inbounds i8, i8* %135, i64 0
  store i8 244, i8* %136, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %137 = getelementptr inbounds i8, i8* %135, i64 1
  store i8 144, i8* %137, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %138 = getelementptr inbounds i8, i8* %135, i64 2
  store i8 128, i8* %138, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %139 = getelementptr inbounds i8, i8* %135, i64 3
  store i8 128, i8* %139, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %140 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %130, %struct.nish_array* %arr.hdr.7)
  %141 = load i8*, i8** %lost.addr, align 8
  %142 = call i1 @nish.Suite.eqStr(%struct.Suite* %129, i8* bitcast ({ i64, [21 x i8] }* @.str.118 to i8*), i8* %140, i8* %141)
  %143 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %144 = load %struct.Suite*, %struct.Suite** %143, align 8, !tbaa !11
  %145 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 4, i64* %146, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 4, i64* %147, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %148 = bitcast [4 x i8]* %arr.data.8 to i8*
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %148, i8** %149, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %150 = bitcast i8* %148 to i8*
  %151 = getelementptr inbounds i8, i8* %150, i64 0
  store i8 97, i8* %151, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %152 = getelementptr inbounds i8, i8* %150, i64 1
  store i8 240, i8* %152, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %153 = getelementptr inbounds i8, i8* %150, i64 2
  store i8 159, i8* %153, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %154 = getelementptr inbounds i8, i8* %150, i64 3
  store i8 152, i8* %154, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %155 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %145, %struct.nish_array* %arr.hdr.8)
  %156 = load i8*, i8** %lost.addr, align 8
  %157 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*), i8* %156)
  %158 = call i1 @nish.Suite.eqStr(%struct.Suite* %144, i8* bitcast ({ i64, [23 x i8] }* @.str.119 to i8*), i8* %155, i8* %157)
  %159 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %160 = load %struct.Suite*, %struct.Suite** %159, align 8, !tbaa !11
  %161 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 3, i64* %162, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 3, i64* %163, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %164 = bitcast [3 x i8]* %arr.data.9 to i8*
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %164, i8** %165, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %166 = bitcast i8* %164 to i8*
  %167 = getelementptr inbounds i8, i8* %166, i64 0
  store i8 97, i8* %167, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %168 = getelementptr inbounds i8, i8* %166, i64 1
  store i8 128, i8* %168, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %169 = getelementptr inbounds i8, i8* %166, i64 2
  store i8 255, i8* %169, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %170 = call i8* @pasted(%struct.World* %w, %struct.TextInput* %161, %struct.nish_array* %arr.hdr.9)
  %171 = load i8*, i8** %lost.addr, align 8
  %172 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*), i8* %171)
  %173 = load i8*, i8** %lost.addr, align 8
  %174 = call i8* @nish_str_concat(i8* %172, i8* %173)
  %175 = call i1 @nish.Suite.eqStr(%struct.Suite* %160, i8* bitcast ({ i64, [27 x i8] }* @.str.120 to i8*), i8* %170, i8* %174)
  %176 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  %177 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %176)
  store %struct.TextInput* %177, %struct.TextInput** %g.addr, align 8
  %178 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %178)
  call void @World.paste(%struct.World* %w, i8* bitcast ({ i64, [9 x i8] }* @.str.103 to i8*))
  %179 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [36 x i8] }* @.str.121 to i8*), %struct.TextInput* %179, i8* bitcast ({ i64, [9 x i8] }* @.str.122 to i8*))
  ret void
}

define internal void @pastedAway(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %asks.addr = alloca i32, align 4
  %shown.addr = alloca i32, align 4
  %again.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %1 = load %struct.Suite*, %struct.Suite** %0, align 8, !tbaa !11
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %2, %struct.TextInput** %f.addr, align 8
  %3 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  store %struct.TextInput* %3, %struct.TextInput** %g.addr, align 8
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %4)
  %5 = sext i32 14 to i64
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %5
  %10 = load i32, i32* %9, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %10, i32* %asks.addr, align 4
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %12 = load %struct.Input*, %struct.Input** %11, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %12, i32 1, i32 118, i32 4, i32 1)
  call void @World.key(%struct.World* %w, i32 10, i32 0)
  %13 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %14 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %15 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %14, i32 0, i32 0
  %16 = load %struct.UiNode*, %struct.UiNode** %15, align 8, !tbaa !12
  %17 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %16)
  %18 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %17, i32 0, i32 2
  %19 = load %struct.Signal$bool*, %struct.Signal$bool** %18, align 8, !tbaa !14
  %20 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %19)
  %21 = call i1 @nish.Suite.ok(%struct.Suite* %13, i8* bitcast ({ i64, [12 x i8] }* @.str.123 to i8*), i1 %20)
  %22 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %23 = sext i32 14 to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %23
  %28 = load i32, i32* %27, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %29 = load i32, i32* %asks.addr, align 4
  %30 = call i1 @nish.Suite.eqI32(%struct.Suite* %22, i8* bitcast ({ i64, [61 x i8] }* @.str.124 to i8*), i32 %28, i32 %29)
  call void @World.draw(%struct.World* %w)
  %31 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %32 = sext i32 14 to i64
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %35 = bitcast i8* %34 to i32*
  %36 = getelementptr inbounds i32, i32* %35, i64 %32
  %37 = load i32, i32* %36, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %38 = load i32, i32* %asks.addr, align 4
  %39 = call i1 @nish.Suite.eqI32(%struct.Suite* %31, i8* bitcast ({ i64, [9 x i8] }* @.str.125 to i8*), i32 %37, i32 %38)
  %40 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %41 = load %struct.Input*, %struct.Input** %40, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %41, i32 10, i32 0, i32 1, i32 1)
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.101 to i8*))
  %42 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %43 = sext i32 14 to i64
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %49 = load i32, i32* %asks.addr, align 4
  %50 = icmp ne i32 %48, %49
  %51 = call i1 @nish.Suite.ok(%struct.Suite* %42, i8* bitcast ({ i64, [33 x i8] }* @.str.126 to i8*), i1 %50)
  %52 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %53 = sext i32 17 to i64
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %56 = bitcast i8* %55 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 %53
  %58 = load i32, i32* %57, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %59 = sext i32 0 to i64
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %62 = bitcast i8* %61 to i32*
  %63 = getelementptr inbounds i32, i32* %62, i64 %59
  %64 = load i32, i32* %63, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %65 = call i1 @nish.Suite.eqI32(%struct.Suite* %52, i8* bitcast ({ i64, [32 x i8] }* @.str.127 to i8*), i32 %58, i32 %64)
  %66 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %67 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %68 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %67, i32 0, i32 0
  %69 = load %struct.UiNode*, %struct.UiNode** %68, align 8, !tbaa !12
  %70 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %69)
  %71 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %70, i32 0, i32 2
  %72 = load %struct.Signal$bool*, %struct.Signal$bool** %71, align 8, !tbaa !14
  %73 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %72)
  %74 = call i1 @nish.Suite.ok(%struct.Suite* %66, i8* bitcast ({ i64, [19 x i8] }* @.str.128 to i8*), i1 %73)
  %75 = sext i32 14 to i64
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %78 = bitcast i8* %77 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %75
  %80 = load i32, i32* %79, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %80, i32* %shown.addr, align 4
  %81 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %82 = load %struct.Input*, %struct.Input** %81, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %82, i32 1, i32 118, i32 4, i32 1)
  %83 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %84 = call i8* @nish_alloc_struct(i64 16)
  %85 = bitcast i8* %84 to %struct.Text*
  %86 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %87 = load %struct.Ui*, %struct.Ui** %86, align 8, !tbaa !34
  %88 = getelementptr inbounds %struct.Ui, %struct.Ui* %87, i32 0, i32 0
  %89 = load %struct.Rt*, %struct.Rt** %88, align 8, !tbaa !35
  call void @nish.Text.constructor(%struct.Text* %85, %struct.Rt* %89, i8* bitcast ({ i64, [5 x i8] }* @.str.129 to i8*))
  call void @nish.TextInput.show(%struct.TextInput* %83, %struct.Text* %85)
  call void @World.draw(%struct.World* %w)
  %90 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %91 = sext i32 14 to i64
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %94 = bitcast i8* %93 to i32*
  %95 = getelementptr inbounds i32, i32* %94, i64 %91
  %96 = load i32, i32* %95, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %97 = load i32, i32* %shown.addr, align 4
  %98 = call i1 @nish.Suite.eqI32(%struct.Suite* %90, i8* bitcast ({ i64, [54 x i8] }* @.str.130 to i8*), i32 %96, i32 %97)
  %99 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %100 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %101 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %100, i32 0, i32 0
  %102 = load %struct.UiNode*, %struct.UiNode** %101, align 8, !tbaa !12
  %103 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %102)
  %104 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %103, i32 0, i32 2
  %105 = load %struct.Signal$bool*, %struct.Signal$bool** %104, align 8, !tbaa !14
  %106 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %105)
  %107 = call i1 @nish.Suite.ok(%struct.Suite* %99, i8* bitcast ({ i64, [31 x i8] }* @.str.131 to i8*), i1 %106)
  %108 = sext i32 14 to i64
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %110 = load i8*, i8** %109, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %111 = bitcast i8* %110 to i32*
  %112 = getelementptr inbounds i32, i32* %111, i64 %108
  %113 = load i32, i32* %112, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %113, i32* %again.addr, align 4
  %114 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %115 = load %struct.Input*, %struct.Input** %114, align 8, !tbaa !36
  call void @nish.Input.key(%struct.Input* %115, i32 1, i32 118, i32 4, i32 1)
  %116 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %117 = load %struct.Input*, %struct.Input** %116, align 8, !tbaa !36
  %118 = getelementptr inbounds %struct.Input, %struct.Input* %117, i32 0, i32 2
  %119 = load %struct.Focus*, %struct.Focus** %118, align 8, !tbaa !50
  call void @nish.Focus.blur(%struct.Focus* %119)
  call void @World.draw(%struct.World* %w)
  %120 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %120)
  %121 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %122 = sext i32 14 to i64
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %125 = bitcast i8* %124 to i32*
  %126 = getelementptr inbounds i32, i32* %125, i64 %122
  %127 = load i32, i32* %126, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %128 = load i32, i32* %again.addr, align 4
  %129 = call i1 @nish.Suite.eqI32(%struct.Suite* %121, i8* bitcast ({ i64, [66 x i8] }* @.str.132 to i8*), i32 %127, i32 %128)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @filled(i32 noundef %count) #1 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  store %struct.nish_array* %1, %struct.nish_array** %bytes.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, %count
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 1)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 120, i8* %16, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %18 = trunc i64 %17 to i32
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  ret %struct.nish_array* %21
}

define internal void @capped(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %t.addr = alloca %struct.Suite*, align 8
  %most.addr = alloca %struct.nish_array*, align 8
  %copies.addr = alloca i32, align 4
  %before.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  %2 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %3 = load %struct.Suite*, %struct.Suite** %2, align 8, !tbaa !11
  store %struct.Suite* %3, %struct.Suite** %t.addr, align 8
  %4 = call %struct.nish_array* @filled(i32 65536)
  store %struct.nish_array* %4, %struct.nish_array** %most.addr, align 8
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %most.addr, align 8
  %7 = call i1 @nish.gfxPushText(i32 6, i32 0, i32 0, %struct.nish_array* %6, i32 65536)
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %5, i8* bitcast ({ i64, [27 x i8] }* @.str.133 to i8*), i1 %7)
  %9 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %10 = load %struct.Ui*, %struct.Ui** %9, align 8, !tbaa !34
  %11 = getelementptr inbounds %struct.Ui, %struct.Ui* %10, i32 0, i32 13
  %12 = load %struct.Routing*, %struct.Routing** %11, align 8, !tbaa !37
  %13 = getelementptr inbounds %struct.Routing, %struct.Routing* %12, i32 0, i32 11
  %14 = load %struct.Handler*, %struct.Handler** %13, align 8, !tbaa !39
  %15 = icmp eq %struct.Handler* %14, null
  br i1 %15, label %nullish.default, label %chain.next

chain.next:
  %16 = call i1 @nish.Handler.fire(%struct.Handler* %14)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %17 = phi i1 [ %16, %chain.next ], [ false, %nullish.default ]
  call void @World.draw(%struct.World* %w)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %20 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %19, i32 0, i32 7
  %21 = load %struct.Text*, %struct.Text** %20, align 8, !tbaa !40
  %22 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %21)
  %23 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %22, i32 0, i32 1
  %24 = load i32, i32* %23, align 4, !tbaa !46
  %25 = call i1 @nish.Suite.eqI32(%struct.Suite* %18, i8* bitcast ({ i64, [6 x i8] }* @.str.134 to i8*), i32 %24, i32 65536)
  %26 = load %struct.nish_array*, %struct.nish_array** %most.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  %30 = load i64, i64* %29, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %31 = icmp eq i64 %28, %30
  br i1 %31, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %26, i64 1)
  br label %push.store

push.store:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %34 = bitcast i8* %33 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %28
  store i8 120, i8* %35, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %36 = add i64 %28, 1
  store i64 %36, i64* %27, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %37 = trunc i64 %36 to i32
  %38 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %most.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %most.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %43 = trunc i64 %42 to i32
  %44 = call i1 @nish.gfxPushText(i32 6, i32 0, i32 0, %struct.nish_array* %39, i32 %43)
  %45 = xor i1 %44, true
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %38, i8* bitcast ({ i64, [30 x i8] }* @.str.135 to i8*), i1 %45)
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*))
  %47 = sext i32 12 to i64
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %50 = bitcast i8* %49 to i32*
  %51 = getelementptr inbounds i32, i32* %50, i64 %47
  %52 = load i32, i32* %51, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %52, i32* %copies.addr, align 4
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  %53 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %54 = sext i32 12 to i64
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %57 = bitcast i8* %56 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 %54
  %59 = load i32, i32* %58, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %60 = load i32, i32* %copies.addr, align 4
  %61 = icmp ne i32 %59, %60
  %62 = call i1 @nish.Suite.ok(%struct.Suite* %53, i8* bitcast ({ i64, [21 x i8] }* @.str.136 to i8*), i1 %61)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*))
  call void @World.paste(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*))
  call void @World.paste(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.137 to i8*))
  %63 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %64 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %65 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %64, i32 0, i32 7
  %66 = load %struct.Text*, %struct.Text** %65, align 8, !tbaa !40
  %67 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %66)
  %68 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %67, i32 0, i32 1
  %69 = load i32, i32* %68, align 4, !tbaa !46
  %70 = call i1 @nish.Suite.eqI32(%struct.Suite* %63, i8* bitcast ({ i64, [45 x i8] }* @.str.138 to i8*), i32 %69, i32 65536)
  call void @World.key(%struct.World* %w, i32 26, i32 0)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.21 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*))
  %71 = sext i32 12 to i64
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %74 = bitcast i8* %73 to i32*
  %75 = getelementptr inbounds i32, i32* %74, i64 %71
  %76 = load i32, i32* %75, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %76, i32* %before.addr, align 4
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %77 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %78 = sext i32 12 to i64
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %81 = bitcast i8* %80 to i32*
  %82 = getelementptr inbounds i32, i32* %81, i64 %78
  %83 = load i32, i32* %82, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %84 = load i32, i32* %before.addr, align 4
  %85 = call i1 @nish.Suite.eqI32(%struct.Suite* %77, i8* bitcast ({ i64, [19 x i8] }* @.str.139 to i8*), i32 %83, i32 %84)
  %86 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %87 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %88 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %87, i32 0, i32 7
  %89 = load %struct.Text*, %struct.Text** %88, align 8, !tbaa !40
  %90 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %89)
  %91 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %90, i32 0, i32 1
  %92 = load i32, i32* %91, align 4, !tbaa !46
  %93 = add nsw i32 65536, 1
  %94 = call i1 @nish.Suite.eqI32(%struct.Suite* %86, i8* bitcast ({ i64, [20 x i8] }* @.str.140 to i8*), i32 %92, i32 %93)
  ret void
}

define internal void @copying(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %copies.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [8 x i8] }* @.str.36 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  %2 = sext i32 12 to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %5 = bitcast i8* %4 to i32*
  %6 = getelementptr inbounds i32, i32* %5, i64 %2
  %7 = load i32, i32* %6, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %7, i32* %copies.addr, align 4
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  %8 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %9 = load %struct.Suite*, %struct.Suite** %8, align 8, !tbaa !11
  %10 = sext i32 12 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %10
  %15 = load i32, i32* %14, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %16 = load i32, i32* %copies.addr, align 4
  %17 = call i1 @nish.Suite.eqI32(%struct.Suite* %9, i8* bitcast ({ i64, [45 x i8] }* @.str.141 to i8*), i32 %15, i32 %16)
  %18 = or i32 1, 4
  call void @World.key(%struct.World* %w, i32 5, i32 %18)
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  %19 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %20 = load %struct.Suite*, %struct.Suite** %19, align 8, !tbaa !11
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @World.copied(%struct.World* %w)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %20, i8* bitcast ({ i64, [28 x i8] }* @.str.142 to i8*), i8* %23, i8* bitcast ({ i64, [4 x i8] }* @.str.143 to i8*))
  %25 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [12 x i8] }* @.str.144 to i8*), %struct.TextInput* %25, i8* bitcast ({ i64, [10 x i8] }* @.str.145 to i8*))
  %26 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %27 = load %struct.Suite*, %struct.Suite** %26, align 8, !tbaa !11
  %28 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %29 = call i1 @nish.TextInput.insert(%struct.TextInput* %28, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*))
  %30 = call i1 @nish.Suite.ok(%struct.Suite* %27, i8* bitcast ({ i64, [41 x i8] }* @.str.146 to i8*), i1 %29)
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [16 x i8] }* @.str.147 to i8*), %struct.TextInput* %31, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %32 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %33 = load %struct.Suite*, %struct.Suite** %32, align 8, !tbaa !11
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @World.copied(%struct.World* %w)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call i1 @nish.Suite.eqStr(%struct.Suite* %33, i8* bitcast ({ i64, [17 x i8] }* @.str.148 to i8*), i8* %36, i8* bitcast ({ i64, [4 x i8] }* @.str.143 to i8*))
  %38 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [14 x i8] }* @.str.149 to i8*), %struct.TextInput* %38, i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*))
  ret void
}

define internal void @programCopies(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %copies.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %1 = load %struct.Suite*, %struct.Suite** %0, align 8, !tbaa !11
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = call i1 @nish.gfxSetClipboard(i8* bitcast ({ i64, [4 x i8] }* @.str.151 to i8*))
  %4 = call i1 @nish.Suite.ok(%struct.Suite* %2, i8* bitcast ({ i64, [26 x i8] }* @.str.150 to i8*), i1 %3)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @World.copied(%struct.World* %w)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %5, i8* bitcast ({ i64, [26 x i8] }* @.str.152 to i8*), i8* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.151 to i8*))
  %10 = call %struct.nish_array* @filled(i32 65536)
  store %struct.nish_array* %10, %struct.nish_array** %bytes.addr, align 8
  %11 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %13 = sext i32 65536 to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %16 = icmp ule i64 0, %13
  %17 = icmp ule i64 %13, %15
  %18 = and i1 %16, %17
  br i1 %18, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 %13, i64 %15)
  unreachable

bytes.ok:
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %21 = getelementptr inbounds i8, i8* %20, i64 0
  %22 = sub i64 %13, 0
  %23 = call i8* @nish_str_new(i8* %21, i64 %22)
  %24 = call i1 @nish.gfxSetClipboard(i8* %23)
  %25 = call i1 @nish.Suite.ok(%struct.Suite* %11, i8* bitcast ({ i64, [18 x i8] }* @.str.153 to i8*), i1 %24)
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = sext i32 13 to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %30 = bitcast i8* %29 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %27
  %32 = load i32, i32* %31, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %33 = call i1 @nish.Suite.eqI32(%struct.Suite* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.134 to i8*), i32 %32, i32 65536)
  %34 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  %38 = load i64, i64* %37, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %39 = icmp eq i64 %36, %38
  br i1 %39, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %34, i64 1)
  br label %push.store

push.store:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %42 = bitcast i8* %41 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 %36
  store i8 120, i8* %43, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %44 = add i64 %36, 1
  store i64 %44, i64* %35, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %45 = trunc i64 %44 to i32
  %46 = sext i32 12 to i64
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %49 = bitcast i8* %48 to i32*
  %50 = getelementptr inbounds i32, i32* %49, i64 %46
  %51 = load i32, i32* %50, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %51, i32* %copies.addr, align 4
  %52 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %57 = trunc i64 %56 to i32
  %58 = sext i32 %57 to i64
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %61 = getelementptr inbounds i8, i8* %60, i64 0
  %62 = sub i64 %58, 0
  %63 = call i8* @nish_str_new(i8* %61, i64 %62)
  %64 = call i1 @nish.gfxSetClipboard(i8* %63)
  %65 = xor i1 %64, true
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %52, i8* bitcast ({ i64, [27 x i8] }* @.str.154 to i8*), i1 %65)
  %67 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %68 = sext i32 12 to i64
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %71 = bitcast i8* %70 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %68
  %73 = load i32, i32* %72, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %74 = load i32, i32* %copies.addr, align 4
  %75 = call i1 @nish.Suite.eqI32(%struct.Suite* %67, i8* bitcast ({ i64, [30 x i8] }* @.str.155 to i8*), i32 %73, i32 %74)
  ret void
}

define internal void @secret(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %copies.addr = alloca i32, align 4
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [7 x i8] }* @.str.156 to i8*), i32 0, i32 200)
  %1 = call %struct.TextInput* @nish.TextInput.password(%struct.TextInput* %0)
  store %struct.TextInput* %1, %struct.TextInput** %f.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  %3 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %4 = load %struct.Suite*, %struct.Suite** %3, align 8, !tbaa !11
  %5 = sext i32 2 to i64
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %5
  %10 = load i32, i32* %9, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %11 = call i1 @nish.Suite.eqI32(%struct.Suite* %4, i8* bitcast ({ i64, [39 x i8] }* @.str.157 to i8*), i32 %10, i32 1)
  %12 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %13 = load %struct.Suite*, %struct.Suite** %12, align 8, !tbaa !11
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @shown(%struct.TextInput* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i1 @nish.Suite.eqStr(%struct.Suite* %13, i8* bitcast ({ i64, [35 x i8] }* @.str.158 to i8*), i8* %17, i8* bitcast ({ i64, [6 x i8] }* @.str.159 to i8*))
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [36 x i8] }* @.str.160 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.161 to i8*))
  %19 = sext i32 12 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %24, i32* %copies.addr, align 4
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %25 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %26 = load %struct.Suite*, %struct.Suite** %25, align 8, !tbaa !11
  %27 = sext i32 12 to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %30 = bitcast i8* %29 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %27
  %32 = load i32, i32* %31, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %33 = load i32, i32* %copies.addr, align 4
  %34 = call i1 @nish.Suite.eqI32(%struct.Suite* %26, i8* bitcast ({ i64, [24 x i8] }* @.str.162 to i8*), i32 %32, i32 %33)
  %35 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [7 x i8] }* @.str.163 to i8*), %struct.TextInput* %35, i8* bitcast ({ i64, [9 x i8] }* @.str.164 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.select(%struct.World* %w, i32 2, i32 2)
  %36 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [46 x i8] }* @.str.165 to i8*), %struct.TextInput* %36, i8* bitcast ({ i64, [8 x i8] }* @.str.166 to i8*))
  call void @World.edit(%struct.World* %w, i32 1, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*))
  %37 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [32 x i8] }* @.str.167 to i8*), %struct.TextInput* %37, i8* bitcast ({ i64, [7 x i8] }* @.str.168 to i8*))
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [51 x i8] }* @.str.169 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.170 to i8*))
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %38, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %39, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %40 = bitcast [2 x i8]* %arr.data to i8*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %40, i8** %41, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %42 = bitcast i8* %40 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 0
  store i8 195, i8* %43, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %44 = getelementptr inbounds i8, i8* %42, i64 1
  store i8 182, i8* %44, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %45 = call i1 @nish.gfxPushText(i32 3, i32 2, i32 2, %struct.nish_array* %arr.hdr, i32 2)
  %46 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %47 = load %struct.Ui*, %struct.Ui** %46, align 8, !tbaa !34
  %48 = getelementptr inbounds %struct.Ui, %struct.Ui* %47, i32 0, i32 13
  %49 = load %struct.Routing*, %struct.Routing** %48, align 8, !tbaa !37
  %50 = getelementptr inbounds %struct.Routing, %struct.Routing* %49, i32 0, i32 11
  %51 = load %struct.Handler*, %struct.Handler** %50, align 8, !tbaa !39
  %52 = icmp eq %struct.Handler* %51, null
  br i1 %52, label %nullish.default, label %chain.next

chain.next:
  %53 = call i1 @nish.Handler.fire(%struct.Handler* %51)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %54 = phi i1 [ %53, %chain.next ], [ false, %nullish.default ]
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %55, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %56, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %57 = bitcast [1 x i8]* %arr.data.1 to i8*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %57, i8** %58, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %59 = bitcast i8* %57 to i8*
  %60 = getelementptr inbounds i8, i8* %59, i64 0
  store i8 98, i8* %60, align 1, !alias.scope !25, !noalias !24, !tbaa !44
  %61 = call i1 @nish.gfxPushText(i32 3, i32 4, i32 4, %struct.nish_array* %arr.hdr.1, i32 1)
  %62 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %63 = load %struct.Ui*, %struct.Ui** %62, align 8, !tbaa !34
  %64 = getelementptr inbounds %struct.Ui, %struct.Ui* %63, i32 0, i32 13
  %65 = load %struct.Routing*, %struct.Routing** %64, align 8, !tbaa !37
  %66 = getelementptr inbounds %struct.Routing, %struct.Routing* %65, i32 0, i32 11
  %67 = load %struct.Handler*, %struct.Handler** %66, align 8, !tbaa !39
  %68 = icmp eq %struct.Handler* %67, null
  br i1 %68, label %nullish.default.1, label %chain.next.1

chain.next.1:
  %69 = call i1 @nish.Handler.fire(%struct.Handler* %67)
  br label %nullish.end.1

nullish.default.1:
  br label %nullish.end.1

nullish.end.1:
  %70 = phi i1 [ %69, %chain.next.1 ], [ false, %nullish.default.1 ]
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %71, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %72, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %73, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %74 = call i1 @nish.gfxPushText(i32 4, i32 7, i32 7, %struct.nish_array* %arr.hdr.2, i32 0)
  %75 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %76 = load %struct.Ui*, %struct.Ui** %75, align 8, !tbaa !34
  %77 = getelementptr inbounds %struct.Ui, %struct.Ui* %76, i32 0, i32 13
  %78 = load %struct.Routing*, %struct.Routing** %77, align 8, !tbaa !37
  %79 = getelementptr inbounds %struct.Routing, %struct.Routing* %78, i32 0, i32 11
  %80 = load %struct.Handler*, %struct.Handler** %79, align 8, !tbaa !39
  %81 = icmp eq %struct.Handler* %80, null
  br i1 %81, label %nullish.default.2, label %chain.next.2

chain.next.2:
  %82 = call i1 @nish.Handler.fire(%struct.Handler* %80)
  br label %nullish.end.2

nullish.default.2:
  br label %nullish.end.2

nullish.end.2:
  %83 = phi i1 [ %82, %chain.next.2 ], [ false, %nullish.default.2 ]
  call void @World.draw(%struct.World* %w)
  %84 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [68 x i8] }* @.str.171 to i8*), %struct.TextInput* %84, i8* bitcast ({ i64, [10 x i8] }* @.str.172 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 4)
  %85 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [37 x i8] }* @.str.173 to i8*), %struct.TextInput* %85, i8* bitcast ({ i64, [10 x i8] }* @.str.174 to i8*))
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  %86 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %87 = load %struct.Suite*, %struct.Suite** %86, align 8, !tbaa !11
  %88 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @shown(%struct.TextInput* %88)
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  %92 = call i1 @nish.Suite.eqStr(%struct.Suite* %87, i8* bitcast ({ i64, [31 x i8] }* @.str.175 to i8*), i8* %91, i8* bitcast ({ i64, [9 x i8] }* @.str.176 to i8*))
  ret void
}

define internal void @reopened(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %1 = load %struct.Suite*, %struct.Suite** %0, align 8, !tbaa !11
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %2, %struct.TextInput** %f.addr, align 8
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %3)
  call void @World.compose(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.18 to i8*), i32 3)
  call void @nish.gfxListenText(i1 false, i1 false, i1 false)
  call void @World.draw(%struct.World* %w)
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [56 x i8] }* @.str.177 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [7 x i8] }* @.str.28 to i8*))
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %7 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %6, i32 0, i32 44
  %8 = load i1, i1* %7, align 1, !tbaa !51
  %9 = xor i1 %8, true
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %11 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %10, i32 0, i32 17
  %12 = load %struct.TextBuf*, %struct.TextBuf** %11, align 8, !tbaa !52
  %13 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %12, i32 0, i32 1
  %14 = load i32, i32* %13, align 4, !tbaa !46
  %15 = icmp eq i32 %14, 0
  br label %land.end

land.end:
  %16 = phi i1 [ false, %entry ], [ %15, %land.rhs ]
  %17 = call i1 @nish.Suite.ok(%struct.Suite* %5, i8* bitcast ({ i64, [24 x i8] }* @.str.178 to i8*), i1 %16)
  call void @World.draw(%struct.World* %w)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = sext i32 0 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %25 = icmp ne i32 %24, 0
  %26 = call i1 @nish.Suite.ok(%struct.Suite* %18, i8* bitcast ({ i64, [37 x i8] }* @.str.179 to i8*), i1 %25)
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [16 x i8] }* @.str.180 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.28 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  %27 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [16 x i8] }* @.str.181 to i8*), %struct.TextInput* %27, i8* bitcast ({ i64, [7 x i8] }* @.str.182 to i8*))
  ret void
}

define internal void @boxed(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %late.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %1 = load %struct.Suite*, %struct.Suite** %0, align 8, !tbaa !11
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !34
  %4 = getelementptr inbounds %struct.Ui, %struct.Ui* %3, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !35
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %5)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %6 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %7 = call i1 @nish.Scope.enter(%struct.Scope* %6)
  %8 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [6 x i8] }* @.str.183 to i8*), i32 0, i32 200)
  store %struct.TextInput* %8, %struct.TextInput** %f.addr, align 8
  %9 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %10 = call i1 @nish.Scope.leave(%struct.Scope* %9)
  %11 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %11)
  %12 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %13 = sext i32 0 to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %13
  %18 = load i32, i32* %17, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %19 = icmp ne i32 %18, 0
  %20 = call i1 @nish.Suite.ok(%struct.Suite* %12, i8* bitcast ({ i64, [28 x i8] }* @.str.184 to i8*), i1 %19)
  %21 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %22 = sext i32 1 to i64
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %22
  %27 = load i32, i32* %26, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %28 = call i1 @nish.Suite.eqI32(%struct.Suite* %21, i8* bitcast ({ i64, [12 x i8] }* @.str.185 to i8*), i32 %27, i32 1)
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [16 x i8] }* @.str.180 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.186 to i8*))
  call void @World.edit(%struct.World* %w, i32 1, i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.187 to i8*))
  %29 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [38 x i8] }* @.str.188 to i8*), %struct.TextInput* %29, i8* bitcast ({ i64, [5 x i8] }* @.str.189 to i8*))
  call void @World.select(%struct.World* %w, i32 3, i32 1)
  %30 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [22 x i8] }* @.str.190 to i8*), %struct.TextInput* %30, i8* bitcast ({ i64, [6 x i8] }* @.str.191 to i8*))
  call void @World.edit(%struct.World* %w, i32 2, i32 9, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  call void @World.edit(%struct.World* %w, i32 3, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  call void @World.edit(%struct.World* %w, i32 -1, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  call void @World.select(%struct.World* %w, i32 0, i32 9)
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.192 to i8*), %struct.TextInput* %31, i8* bitcast ({ i64, [6 x i8] }* @.str.191 to i8*))
  call void @World.edit(%struct.World* %w, i32 1, i32 3, i8* bitcast ({ i64, [4 x i8] }* @.str.193 to i8*))
  %32 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.194 to i8*), %struct.TextInput* %32, i8* bitcast ({ i64, [6 x i8] }* @.str.195 to i8*))
  call void @World.box(%struct.World* %w, i8* bitcast ({ i64, [35 x i8] }* @.str.196 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.195 to i8*))
  %33 = call %struct.nish_array* @bytesOf(i8* bitcast ({ i64, [5 x i8] }* @.str.197 to i8*))
  store %struct.nish_array* %33, %struct.nish_array** %late.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %late.addr, align 8
  %35 = call i1 @nish.gfxPushText(i32 3, i32 0, i32 0, %struct.nish_array* %34, i32 4)
  %36 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %37 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %36, i32 0, i32 7
  %38 = load %struct.Text*, %struct.Text** %37, align 8, !tbaa !40
  %39 = call i1 @nish.Text.set(%struct.Text* %38, i8* bitcast ({ i64, [6 x i8] }* @.str.198 to i8*))
  call void @World.draw(%struct.World* %w)
  %40 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %41 = load %struct.Ui*, %struct.Ui** %40, align 8, !tbaa !34
  %42 = getelementptr inbounds %struct.Ui, %struct.Ui* %41, i32 0, i32 13
  %43 = load %struct.Routing*, %struct.Routing** %42, align 8, !tbaa !37
  %44 = getelementptr inbounds %struct.Routing, %struct.Routing* %43, i32 0, i32 11
  %45 = load %struct.Handler*, %struct.Handler** %44, align 8, !tbaa !39
  %46 = icmp eq %struct.Handler* %45, null
  br i1 %46, label %nullish.default, label %chain.next

chain.next:
  %47 = call i1 @nish.Handler.fire(%struct.Handler* %45)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %48 = phi i1 [ %47, %chain.next ], [ false, %nullish.default ]
  call void @World.draw(%struct.World* %w)
  %49 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [46 x i8] }* @.str.199 to i8*), %struct.TextInput* %49, i8* bitcast ({ i64, [7 x i8] }* @.str.200 to i8*))
  %50 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %51 = call i1 @nish.Scope.dispose(%struct.Scope* %50)
  call void @World.draw(%struct.World* %w)
  %52 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %53 = sext i32 0 to i64
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %56 = bitcast i8* %55 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 %53
  %58 = load i32, i32* %57, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %59 = call i1 @nish.Suite.eqI32(%struct.Suite* %52, i8* bitcast ({ i64, [36 x i8] }* @.str.201 to i8*), i32 %58, i32 0)
  ret void
}

define internal void @textDisposed(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %scope.addr = alloca %struct.Scope*, align 8
  %Scope.obj = alloca %struct.Scope, align 8
  %text.addr = alloca %struct.Text*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !34
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !35
  call void @nish.Scope.constructor(%struct.Scope* %Scope.obj, %struct.Rt* %3)
  store %struct.Scope* %Scope.obj, %struct.Scope** %scope.addr, align 8
  %4 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %5 = call i1 @nish.Scope.enter(%struct.Scope* %4)
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.Text*
  %8 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %9 = load %struct.Ui*, %struct.Ui** %8, align 8, !tbaa !34
  %10 = getelementptr inbounds %struct.Ui, %struct.Ui* %9, i32 0, i32 0
  %11 = load %struct.Rt*, %struct.Rt** %10, align 8, !tbaa !35
  call void @nish.Text.constructor(%struct.Text* %7, %struct.Rt* %11, i8* bitcast ({ i64, [5 x i8] }* @.str.202 to i8*))
  store %struct.Text* %7, %struct.Text** %text.addr, align 8
  %12 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %13 = call i1 @nish.Scope.leave(%struct.Scope* %12)
  %14 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %15 = load %struct.Ui*, %struct.Ui** %14, align 8, !tbaa !34
  %16 = load %struct.Text*, %struct.Text** %text.addr, align 8
  %17 = call %struct.TextInput* @nish.textInput(%struct.Ui* %15, %struct.Text* %16)
  store %struct.TextInput* %17, %struct.TextInput** %f.addr, align 8
  %18 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 3
  %19 = load %struct.UiNode*, %struct.UiNode** %18, align 8, !tbaa !53
  %20 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %21 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %20, i32 0, i32 0
  %22 = load %struct.UiNode*, %struct.UiNode** %21, align 8, !tbaa !12
  %23 = call %struct.UiNode* @nish.UiNode.absolute(%struct.UiNode* %22)
  %24 = call %struct.UiNode* @nish.UiNode.left(%struct.UiNode* %23, i32 0)
  %25 = call %struct.UiNode* @nish.UiNode.top(%struct.UiNode* %24, i32 0)
  %26 = call %struct.UiNode* @nish.UiNode.width(%struct.UiNode* %25, i32 200)
  %27 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %19, %struct.UiNode* %26)
  %28 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %28)
  %29 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %30 = call i1 @nish.Scope.dispose(%struct.Scope* %29)
  %31 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %32 = load %struct.Input*, %struct.Input** %31, align 8, !tbaa !36
  %33 = getelementptr inbounds %struct.Input, %struct.Input* %32, i32 0, i32 2
  %34 = load %struct.Focus*, %struct.Focus** %33, align 8, !tbaa !50
  call void @nish.Focus.blur(%struct.Focus* %34)
  call void @World.draw(%struct.World* %w)
  %35 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %36 = load %struct.Suite*, %struct.Suite** %35, align 8, !tbaa !11
  %37 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %38 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %37, i32 0, i32 0
  %39 = load %struct.UiNode*, %struct.UiNode** %38, align 8, !tbaa !12
  %40 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %39)
  %41 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %40, i32 0, i32 2
  %42 = load %struct.Signal$bool*, %struct.Signal$bool** %41, align 8, !tbaa !14
  %43 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %42)
  %44 = xor i1 %43, true
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %36, i8* bitcast ({ i64, [46 x i8] }* @.str.203 to i8*), i1 %44)
  ret void
}

define internal void @windowed(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %long.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %from.addr = alloca i32, align 4
  %g.addr = alloca %struct.TextInput*, align 8
  %fills.addr = alloca i32, align 4
  %rt.addr = alloca %struct.Rt*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %1 = load %struct.Suite*, %struct.Suite** %0, align 8, !tbaa !11
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 0, i32 200)
  store %struct.TextInput* %2, %struct.TextInput** %f.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %long.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 1000
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !24, !noalias !25, !tbaa !42
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %8, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* bitcast ({ i64, [6 x i8] }* @.str.204 to i8*), i8** %17, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %23 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %22, i32 0, i32 7
  %24 = load %struct.Text*, %struct.Text** %23, align 8, !tbaa !40
  %25 = load %struct.nish_array*, %struct.nish_array** %long.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %28 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*) to i64*
  %29 = load i64, i64* %28, align 8
  %30 = sub i64 %27, 1
  %31 = mul i64 %29, %30
  %32 = icmp eq i64 %27, 0
  %33 = select i1 %32, i64 0, i64 %31
  store i64 %33, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %34 = load i64, i64* %join.at, align 8
  %35 = icmp ult i64 %34, %27
  br i1 %35, label %join.sum.body, label %join.copy

join.sum.body:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %34
  %40 = load i8*, i8** %39, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  %41 = load i64, i64* %join.total, align 8
  %42 = bitcast i8* %40 to i64*
  %43 = load i64, i64* %42, align 8
  %44 = add i64 %41, %43
  store i64 %44, i64* %join.total, align 8
  %45 = add i64 %34, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %46 = load i64, i64* %join.total, align 8
  %47 = icmp ugt i64 %46, 2147483647
  %48 = add i64 %46, 9
  %49 = select i1 %47, i64 4611686018427387904, i64 %48
  %50 = call i8* @nish_alloc_struct(i64 %49)
  %51 = bitcast i8* %50 to i64*
  store i64 %46, i64* %51, align 8
  %52 = getelementptr inbounds i8, i8* %50, i64 8
  store i8* %52, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %53 = load i64, i64* %join.at, align 8
  %54 = icmp ult i64 %53, %27
  br i1 %54, label %join.part, label %join.end

join.part:
  %55 = load i8*, i8** %join.p, align 8
  %56 = icmp eq i64 %53, 0
  %57 = select i1 %56, i64 0, i64 %29
  %58 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %55, i8* %58, i64 %57, i1 false)
  %59 = getelementptr inbounds i8, i8* %55, i64 %57
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %53
  %64 = load i8*, i8** %63, align 8, !alias.scope !25, !noalias !24, !tbaa !31
  %65 = bitcast i8* %64 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = getelementptr inbounds i8, i8* %64, i64 8
  %68 = icmp eq i64 %66, 1
  br i1 %68, label %join.byte, label %join.bulk

join.byte:
  %69 = load i8, i8* %67, align 1
  store i8 %69, i8* %59, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %59, i8* %67, i64 %66, i1 false)
  br label %join.next

join.next:
  %70 = getelementptr inbounds i8, i8* %59, i64 %66
  store i8* %70, i8** %join.p, align 8
  %71 = add i64 %53, 1
  store i64 %71, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %72 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %72, align 1
  %73 = call i1 @nish.Text.set(%struct.Text* %24, i8* %50)
  %74 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %74)
  call void @World.key(%struct.World* %w, i32 26, i32 4)
  %75 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %76 = sext i32 8 to i64
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %79 = bitcast i8* %78 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 %76
  %81 = load i32, i32* %80, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %82 = icmp sle i32 %81, 1792
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %75, i8* bitcast ({ i64, [34 x i8] }* @.str.205 to i8*), i1 %82)
  %84 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %85 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %86 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %85, i32 0, i32 6
  %87 = load %struct.Desk*, %struct.Desk** %86, align 8, !tbaa !54
  %88 = getelementptr inbounds %struct.Desk, %struct.Desk* %87, i32 0, i32 6
  %89 = load i32, i32* %88, align 4, !tbaa !56
  %90 = call i1 @nish.Suite.eqI32(%struct.Suite* %84, i8* bitcast ({ i64, [15 x i8] }* @.str.206 to i8*), i32 %89, i32 0)
  %91 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %91, i32 2500, i32 2500)
  call void @World.draw(%struct.World* %w)
  %92 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %93 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %92, i32 0, i32 6
  %94 = load %struct.Desk*, %struct.Desk** %93, align 8, !tbaa !54
  %95 = getelementptr inbounds %struct.Desk, %struct.Desk* %94, i32 0, i32 6
  %96 = load i32, i32* %95, align 4, !tbaa !56
  store i32 %96, i32* %from.addr, align 4
  %97 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %98 = load i32, i32* %from.addr, align 4
  %99 = icmp sgt i32 %98, 0
  br i1 %99, label %land.rhs, label %land.end

land.rhs:
  %100 = load i32, i32* %from.addr, align 4
  %101 = icmp slt i32 %100, 2500
  br label %land.end

land.end:
  %102 = phi i1 [ false, %join.end ], [ %101, %land.rhs ]
  %103 = call i1 @nish.Suite.ok(%struct.Suite* %97, i8* bitcast ({ i64, [28 x i8] }* @.str.207 to i8*), i1 %102)
  %104 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %105 = load i32, i32* %from.addr, align 4
  %106 = srem i32 %105, 5
  %107 = icmp ne i32 %106, 1
  %108 = call i1 @nish.Suite.ok(%struct.Suite* %104, i8* bitcast ({ i64, [26 x i8] }* @.str.208 to i8*), i1 %107)
  %109 = load i32, i32* %from.addr, align 4
  %110 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 2500, i32 %109)
  %111 = extractvalue { i32, i1 } %110, 0
  %112 = extractvalue { i32, i1 } %110, 1
  br i1 %112, label %ovf.fail, label %ovf.ok

ovf.ok:
  %113 = load i32, i32* %from.addr, align 4
  %114 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 2500, i32 %113)
  %115 = extractvalue { i32, i1 } %114, 0
  %116 = extractvalue { i32, i1 } %114, 1
  br i1 %116, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @World.edit(%struct.World* %w, i32 %111, i32 %115, i8* bitcast ({ i64, [2 x i8] }* @.str.209 to i8*))
  %117 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %118 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %119 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %118, i32 0, i32 2
  %120 = load %struct.Signal$i32*, %struct.Signal$i32** %119, align 8, !tbaa !57
  %121 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %120)
  %122 = call i1 @nish.Suite.eqI32(%struct.Suite* %117, i8* bitcast ({ i64, [30 x i8] }* @.str.210 to i8*), i32 %121, i32 2501)
  %123 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %124 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %125 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %124, i32 0, i32 7
  %126 = load %struct.Text*, %struct.Text** %125, align 8, !tbaa !40
  %127 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %126)
  %128 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %127, i32 2500)
  %129 = zext i8 %128 to i32
  %130 = call i1 @nish.Suite.eqI32(%struct.Suite* %123, i8* bitcast ({ i64, [12 x i8] }* @.str.211 to i8*), i32 %129, i32 88)
  %131 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %131, i32 100, i32 4900)
  call void @World.draw(%struct.World* %w)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.212 to i8*))
  %132 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %133 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %134 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %133, i32 0, i32 7
  %135 = load %struct.Text*, %struct.Text** %134, align 8, !tbaa !40
  %136 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %135)
  %137 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %136, i32 0, i32 1
  %138 = load i32, i32* %137, align 4, !tbaa !46
  %139 = call i1 @nish.Suite.eqI32(%struct.Suite* %132, i8* bitcast ({ i64, [43 x i8] }* @.str.213 to i8*), i32 %138, i32 202)
  %140 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.19 to i8*), i32 100, i32 200)
  store %struct.TextInput* %140, %struct.TextInput** %g.addr, align 8
  %141 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %142 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %141, i32 0, i32 7
  %143 = load %struct.Text*, %struct.Text** %142, align 8, !tbaa !40
  %144 = call %struct.nish_array* @filled(i32 5000)
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %144, i64 0, i32 0
  %146 = load i64, i64* %145, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %147 = icmp ule i64 0, 5000
  %148 = icmp ule i64 5000, %146
  %149 = and i1 %147, %148
  br i1 %149, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 5000, i64 %146)
  unreachable

bytes.ok:
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %144, i64 0, i32 2
  %151 = load i8*, i8** %150, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %152 = getelementptr inbounds i8, i8* %151, i64 0
  %153 = sub i64 5000, 0
  %154 = call i8* @nish_str_new(i8* %152, i64 %153)
  %155 = call i1 @nish.Text.set(%struct.Text* %143, i8* %154)
  %156 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %156)
  %157 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %157, i32 1000, i32 2750)
  call void @World.draw(%struct.World* %w)
  %158 = sext i32 7 to i64
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %160 = load i8*, i8** %159, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %161 = bitcast i8* %160 to i32*
  %162 = getelementptr inbounds i32, i32* %161, i64 %158
  %163 = load i32, i32* %162, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  store i32 %163, i32* %fills.addr, align 4
  call void @World.draw(%struct.World* %w)
  call void @World.draw(%struct.World* %w)
  %164 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %165 = sext i32 7 to i64
  %166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %167 = load i8*, i8** %166, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %168 = bitcast i8* %167 to i32*
  %169 = getelementptr inbounds i32, i32* %168, i64 %165
  %170 = load i32, i32* %169, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %171 = load i32, i32* %fills.addr, align 4
  %172 = call i1 @nish.Suite.eqI32(%struct.Suite* %164, i8* bitcast ({ i64, [71 x i8] }* @.str.214 to i8*), i32 %170, i32 %171)
  %173 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %173, i32 100, i32 4900)
  call void @World.draw(%struct.World* %w)
  %174 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %175 = sext i32 9 to i64
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %177 = load i8*, i8** %176, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %178 = bitcast i8* %177 to i32*
  %179 = getelementptr inbounds i32, i32* %178, i64 %175
  %180 = load i32, i32* %179, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %181 = call i1 @nish.Suite.eqI32(%struct.Suite* %174, i8* bitcast ({ i64, [36 x i8] }* @.str.215 to i8*), i32 %180, i32 0)
  %182 = sext i32 10 to i64
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %184 = load i8*, i8** %183, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %185 = bitcast i8* %184 to i32*
  %186 = getelementptr inbounds i32, i32* %185, i64 %182
  %187 = load i32, i32* %186, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %188 = call %struct.nish_array* @bytesOf(i8* bitcast ({ i64, [2 x i8] }* @.str.212 to i8*))
  %189 = call i1 @nish.gfxPushText(i32 3, i32 0, i32 %187, %struct.nish_array* %188, i32 1)
  %190 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %191 = load %struct.Ui*, %struct.Ui** %190, align 8, !tbaa !34
  %192 = getelementptr inbounds %struct.Ui, %struct.Ui* %191, i32 0, i32 13
  %193 = load %struct.Routing*, %struct.Routing** %192, align 8, !tbaa !37
  %194 = getelementptr inbounds %struct.Routing, %struct.Routing* %193, i32 0, i32 11
  %195 = load %struct.Handler*, %struct.Handler** %194, align 8, !tbaa !39
  %196 = icmp eq %struct.Handler* %195, null
  br i1 %196, label %nullish.default, label %chain.next

chain.next:
  %197 = call i1 @nish.Handler.fire(%struct.Handler* %195)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %198 = phi i1 [ %197, %chain.next ], [ false, %nullish.default ]
  call void @World.edit(%struct.World* %w, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.216 to i8*))
  %199 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %200 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %201 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %200, i32 0, i32 7
  %202 = load %struct.Text*, %struct.Text** %201, align 8, !tbaa !40
  %203 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %202)
  %204 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %203, i32 0, i32 1
  %205 = load i32, i32* %204, align 4, !tbaa !46
  %206 = call i1 @nish.Suite.eqI32(%struct.Suite* %199, i8* bitcast ({ i64, [49 x i8] }* @.str.217 to i8*), i32 %205, i32 202)
  %207 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %208 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %209 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %208, i32 0, i32 7
  %210 = load %struct.Text*, %struct.Text** %209, align 8, !tbaa !40
  %211 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %210)
  %212 = call i8 @nish.TextBuf.byte(%struct.TextBuf* %211, i32 101)
  %213 = zext i8 %212 to i32
  %214 = call i1 @nish.Suite.eqI32(%struct.Suite* %207, i8* bitcast ({ i64, [9 x i8] }* @.str.218 to i8*), i32 %213, i32 90)
  %215 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %216 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %215, i32 0, i32 7
  %217 = load %struct.Text*, %struct.Text** %216, align 8, !tbaa !40
  %218 = call %struct.nish_array* @filled(i32 5000)
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %218, i64 0, i32 0
  %220 = load i64, i64* %219, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %221 = icmp ule i64 0, 5000
  %222 = icmp ule i64 5000, %220
  %223 = and i1 %221, %222
  br i1 %223, label %bytes.ok.1, label %bytes.fail.1

bytes.fail.1:
  call void @nish_panic_slice(i64 0, i64 5000, i64 %220)
  unreachable

bytes.ok.1:
  %224 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %218, i64 0, i32 2
  %225 = load i8*, i8** %224, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %226 = getelementptr inbounds i8, i8* %225, i64 0
  %227 = sub i64 5000, 0
  %228 = call i8* @nish_str_new(i8* %226, i64 %227)
  %229 = call i1 @nish.Text.set(%struct.Text* %217, i8* %228)
  %230 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %230, i32 100, i32 4900)
  call void @World.draw(%struct.World* %w)
  %231 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %232 = load %struct.Ui*, %struct.Ui** %231, align 8, !tbaa !34
  %233 = getelementptr inbounds %struct.Ui, %struct.Ui* %232, i32 0, i32 0
  %234 = load %struct.Rt*, %struct.Rt** %233, align 8, !tbaa !35
  store %struct.Rt* %234, %struct.Rt** %rt.addr, align 8
  %235 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %235)
  %236 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %237 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %236, i32 0, i32 2
  %238 = load %struct.Signal$i32*, %struct.Signal$i32** %237, align 8, !tbaa !57
  %239 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %238, i32 90000)
  %240 = sext i32 10 to i64
  %241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_5_GFX_TEXT, i64 0, i32 2
  %242 = load i8*, i8** %241, align 8, !alias.scope !24, !noalias !25, !tbaa !29
  %243 = bitcast i8* %242 to i32*
  %244 = getelementptr inbounds i32, i32* %243, i64 %240
  %245 = load i32, i32* %244, align 4, !alias.scope !25, !noalias !24, !tbaa !48
  %246 = call %struct.nish_array* @bytesOf(i8* bitcast ({ i64, [2 x i8] }* @.str.212 to i8*))
  %247 = call i1 @nish.gfxPushText(i32 3, i32 0, i32 %245, %struct.nish_array* %246, i32 1)
  %248 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %249 = load %struct.Ui*, %struct.Ui** %248, align 8, !tbaa !34
  %250 = getelementptr inbounds %struct.Ui, %struct.Ui* %249, i32 0, i32 13
  %251 = load %struct.Routing*, %struct.Routing** %250, align 8, !tbaa !37
  %252 = getelementptr inbounds %struct.Routing, %struct.Routing* %251, i32 0, i32 11
  %253 = load %struct.Handler*, %struct.Handler** %252, align 8, !tbaa !39
  %254 = icmp eq %struct.Handler* %253, null
  br i1 %254, label %nullish.default.1, label %chain.next.1

chain.next.1:
  %255 = call i1 @nish.Handler.fire(%struct.Handler* %253)
  br label %nullish.end.1

nullish.default.1:
  br label %nullish.end.1

nullish.end.1:
  %256 = phi i1 [ %255, %chain.next.1 ], [ false, %nullish.default.1 ]
  %257 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %257)
  call void @World.draw(%struct.World* %w)
  %258 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %259 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %260 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %259, i32 0, i32 7
  %261 = load %struct.Text*, %struct.Text** %260, align 8, !tbaa !40
  %262 = call %struct.TextBuf* @nish.Text.get(%struct.Text* %261)
  %263 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %262, i32 0, i32 1
  %264 = load i32, i32* %263, align 4, !tbaa !46
  %265 = call i1 @nish.Suite.eqI32(%struct.Suite* %258, i8* bitcast ({ i64, [60 x i8] }* @.str.219 to i8*), i32 %264, i32 101)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @counted(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %said.addr = alloca %struct.GfxWritten*, align 8
  %text.addr = alloca %struct.nish_array*, align 8
  %read.addr = alloca { i32, [2 x i64] }, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.GfxWritten*
  %2 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !59
  %3 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !60
  %4 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !61
  %5 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %1, i32 0, i32 3
  store i32 0, i32* %5, align 4, !tbaa !62
  store %struct.GfxWritten* %1, %struct.GfxWritten** %said.addr, align 8
  %6 = call %struct.nish_array* @bytesOf(i8* bitcast ({ i64, [9 x i8] }* @.str.220 to i8*))
  store %struct.nish_array* %6, %struct.nish_array** %text.addr, align 8
  %7 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %8 = load %struct.nish_array*, %struct.nish_array** %text.addr, align 8
  %9 = ptrtoint %struct.nish_array* %8 to i64
  %10 = insertvalue { i32, [2 x i64] } %7, i64 %9, 1, 0
  %11 = load %struct.GfxWritten*, %struct.GfxWritten** %said.addr, align 8
  %12 = ptrtoint %struct.GfxWritten* %11 to i64
  %13 = insertvalue { i32, [2 x i64] } %10, i64 %12, 1, 1
  store { i32, [2 x i64] } %13, { i32, [2 x i64] }* %read.addr, align 8
  %14 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %read.addr, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @$ref.0.fr2.i32.i32.str.0({ i32, [2 x i64] } %14, i32 2, i32 1)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.221 to i8*), i8* %17, i8* bitcast ({ i64, [11 x i8] }* @.str.222 to i8*))
  %19 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %read.addr, align 8
  %20 = call i64 @nish_arena_mark()
  %21 = call i8* @$ref.0.fr2.i32.i32.str.0({ i32, [2 x i64] } %19, i32 -1, i32 -1)
  %22 = call i8* @nish_arena_keep(i64 %20, i8* %21)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.223 to i8*), i8* %22, i8* bitcast ({ i64, [11 x i8] }* @.str.224 to i8*))
  %24 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %read.addr, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @$ref.0.fr2.i32.i32.str.0({ i32, [2 x i64] } %24, i32 90, i32 2000000000)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.225 to i8*), i8* %27, i8* bitcast ({ i64, [11 x i8] }* @.str.224 to i8*))
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %World.obj = alloca %struct.World, align 8
  %World.obj.1 = alloca %struct.World, align 8
  %World.obj.2 = alloca %struct.World, align 8
  %World.obj.3 = alloca %struct.World, align 8
  %World.obj.4 = alloca %struct.World, align 8
  %World.obj.5 = alloca %struct.World, align 8
  %World.obj.6 = alloca %struct.World, align 8
  %World.obj.7 = alloca %struct.World, align 8
  %World.obj.8 = alloca %struct.World, align 8
  %World.obj.9 = alloca %struct.World, align 8
  %World.obj.10 = alloca %struct.World, align 8
  %World.obj.11 = alloca %struct.World, align 8
  %World.obj.12 = alloca %struct.World, align 8
  %World.obj.13 = alloca %struct.World, align 8
  %World.obj.14 = alloca %struct.World, align 8
  %World.obj.15 = alloca %struct.World, align 8
  %World.obj.16 = alloca %struct.World, align 8
  %World.obj.17 = alloca %struct.World, align 8
  %World.obj.18 = alloca %struct.World, align 8
  %World.obj.19 = alloca %struct.World, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [22 x i8] }* @.str.226 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 288)
  %4 = bitcast i8* %3 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %4)
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %2, %struct.Ui* %5)
  call void @composing(%struct.World* %World.obj)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 288)
  %8 = bitcast i8* %7 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %8)
  %9 = call %struct.Ui* @nish.makeUi(%struct.Rt* %8)
  call void @World.constructor(%struct.World* %World.obj.1, %struct.Suite* %6, %struct.Ui* %9)
  call void @composedAndChanged(%struct.World* %World.obj.1)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  %13 = call %struct.Ui* @nish.makeUi(%struct.Rt* %12)
  call void @World.constructor(%struct.World* %World.obj.2, %struct.Suite* %10, %struct.Ui* %13)
  call void @clickedAway(%struct.World* %World.obj.2)
  %14 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 288)
  %16 = bitcast i8* %15 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %16)
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @World.constructor(%struct.World* %World.obj.3, %struct.Suite* %14, %struct.Ui* %17)
  call void @composedOver(%struct.World* %World.obj.3)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 288)
  %20 = bitcast i8* %19 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %20)
  %21 = call %struct.Ui* @nish.makeUi(%struct.Rt* %20)
  call void @World.constructor(%struct.World* %World.obj.4, %struct.Suite* %18, %struct.Ui* %21)
  call void @typedAtOnce(%struct.World* %World.obj.4)
  %22 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  %25 = call %struct.Ui* @nish.makeUi(%struct.Rt* %24)
  call void @World.constructor(%struct.World* %World.obj.5, %struct.Suite* %22, %struct.Ui* %25)
  call void @composedAway(%struct.World* %World.obj.5)
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = call i8* @nish_alloc_struct(i64 288)
  %28 = bitcast i8* %27 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %28)
  %29 = call %struct.Ui* @nish.makeUi(%struct.Rt* %28)
  call void @World.constructor(%struct.World* %World.obj.6, %struct.Suite* %26, %struct.Ui* %29)
  call void @heardByProgram(%struct.World* %World.obj.6)
  %30 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %31 = call i8* @nish_alloc_struct(i64 288)
  %32 = bitcast i8* %31 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %32)
  %33 = call %struct.Ui* @nish.makeUi(%struct.Rt* %32)
  call void @World.constructor(%struct.World* %World.obj.7, %struct.Suite* %30, %struct.Ui* %33)
  call void @heardInWindow(%struct.World* %World.obj.7)
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %35 = call i8* @nish_alloc_struct(i64 288)
  %36 = bitcast i8* %35 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %36)
  %37 = call %struct.Ui* @nish.makeUi(%struct.Rt* %36)
  call void @World.constructor(%struct.World* %World.obj.8, %struct.Suite* %34, %struct.Ui* %37)
  call void @composedTooLong(%struct.World* %World.obj.8)
  %38 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %39 = call i8* @nish_alloc_struct(i64 288)
  %40 = bitcast i8* %39 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %40)
  %41 = call %struct.Ui* @nish.makeUi(%struct.Rt* %40)
  call void @World.constructor(%struct.World* %World.obj.9, %struct.Suite* %38, %struct.Ui* %41)
  call void @pageComposing(%struct.World* %World.obj.9)
  %42 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %43 = call i8* @nish_alloc_struct(i64 288)
  %44 = bitcast i8* %43 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %44)
  %45 = call %struct.Ui* @nish.makeUi(%struct.Rt* %44)
  call void @World.constructor(%struct.World* %World.obj.10, %struct.Suite* %42, %struct.Ui* %45)
  call void @pasting(%struct.World* %World.obj.10)
  %46 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %47 = call i8* @nish_alloc_struct(i64 288)
  %48 = bitcast i8* %47 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %48)
  %49 = call %struct.Ui* @nish.makeUi(%struct.Rt* %48)
  call void @World.constructor(%struct.World* %World.obj.11, %struct.Suite* %46, %struct.Ui* %49)
  call void @pastedAway(%struct.World* %World.obj.11)
  %50 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %51 = call i8* @nish_alloc_struct(i64 288)
  %52 = bitcast i8* %51 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %52)
  %53 = call %struct.Ui* @nish.makeUi(%struct.Rt* %52)
  call void @World.constructor(%struct.World* %World.obj.12, %struct.Suite* %50, %struct.Ui* %53)
  call void @capped(%struct.World* %World.obj.12)
  %54 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %55 = call i8* @nish_alloc_struct(i64 288)
  %56 = bitcast i8* %55 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %56)
  %57 = call %struct.Ui* @nish.makeUi(%struct.Rt* %56)
  call void @World.constructor(%struct.World* %World.obj.13, %struct.Suite* %54, %struct.Ui* %57)
  call void @copying(%struct.World* %World.obj.13)
  %58 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %59 = call i8* @nish_alloc_struct(i64 288)
  %60 = bitcast i8* %59 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %60)
  %61 = call %struct.Ui* @nish.makeUi(%struct.Rt* %60)
  call void @World.constructor(%struct.World* %World.obj.14, %struct.Suite* %58, %struct.Ui* %61)
  call void @programCopies(%struct.World* %World.obj.14)
  %62 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %63 = call i8* @nish_alloc_struct(i64 288)
  %64 = bitcast i8* %63 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %64)
  %65 = call %struct.Ui* @nish.makeUi(%struct.Rt* %64)
  call void @World.constructor(%struct.World* %World.obj.15, %struct.Suite* %62, %struct.Ui* %65)
  call void @secret(%struct.World* %World.obj.15)
  %66 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %67 = call i8* @nish_alloc_struct(i64 288)
  %68 = bitcast i8* %67 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %68)
  %69 = call %struct.Ui* @nish.makeUi(%struct.Rt* %68)
  call void @World.constructor(%struct.World* %World.obj.16, %struct.Suite* %66, %struct.Ui* %69)
  call void @reopened(%struct.World* %World.obj.16)
  %70 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %71 = call i8* @nish_alloc_struct(i64 288)
  %72 = bitcast i8* %71 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %72)
  %73 = call %struct.Ui* @nish.makeUi(%struct.Rt* %72)
  call void @World.constructor(%struct.World* %World.obj.17, %struct.Suite* %70, %struct.Ui* %73)
  call void @boxed(%struct.World* %World.obj.17)
  %74 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %75 = call i8* @nish_alloc_struct(i64 288)
  %76 = bitcast i8* %75 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %76)
  %77 = call %struct.Ui* @nish.makeUi(%struct.Rt* %76)
  call void @World.constructor(%struct.World* %World.obj.18, %struct.Suite* %74, %struct.Ui* %77)
  call void @textDisposed(%struct.World* %World.obj.18)
  %78 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %79 = call i8* @nish_alloc_struct(i64 288)
  %80 = bitcast i8* %79 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %80)
  %81 = call %struct.Ui* @nish.makeUi(%struct.Rt* %80)
  call void @World.constructor(%struct.World* %World.obj.19, %struct.Suite* %78, %struct.Ui* %81)
  call void @windowed(%struct.World* %World.obj.19)
  %82 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @counted(%struct.Suite* %82)
  %83 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %84 = call i32 @nish.Suite.done(%struct.Suite* %83)
  ret i32 %84
}

define internal noundef nonnull align 8 i8* @counted$arrow0(i32 noundef %start, i32 noundef %count, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %text, %struct.GfxWritten* noundef nonnull align 8 dereferenceable(16) nocapture %said) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %text, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !24, !noalias !25, !tbaa !41
  %2 = trunc i64 %1 to i32
  %3 = call i1 @nish.gfxPushComposed(%struct.nish_array* %text, i32 %2, i32 %start, i32 %count)
  call void @nish.GfxWritten.take(%struct.GfxWritten* %said)
  %4 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %said, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !59
  %6 = icmp eq i32 %5, 2
  %7 = select i1 %6, i8* bitcast ({ i64, [5 x i8] }* @.str.227 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.228 to i8*)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.62 to i8*))
  %9 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %said, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !60
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.62 to i8*))
  %14 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %said, i32 0, i32 2
  %15 = load i32, i32* %14, align 4, !tbaa !61
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %13, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.62 to i8*))
  %19 = getelementptr inbounds %struct.GfxWritten, %struct.GfxWritten* %said, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !62
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* %18, i8* %21)
  ret i8* %22
}

define internal noundef nonnull align 8 i8* @$ref.0.fr2.i32.i32.str.0({ i32, [2 x i64] } %$env, i32 noundef %$a0, i32 noundef %$a1) #0 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.nish_array*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.GfxWritten*
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @counted$arrow0(i32 %$a0, i32 %$a1, %struct.nish_array* %1, %struct.GfxWritten* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  ret i8* %6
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
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!63, !64, !65, !66, !67}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"double", !1, i64 0}
!4 = !{!"i32", !1, i64 0}
!5 = !{!"i1", !1, i64 0}
!6 = !{!"TextInput", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !3, i64 144, !3, i64 152, !3, i64 160, !3, i64 168, !3, i64 176, !4, i64 184, !4, i64 188, !4, i64 192, !4, i64 196, !4, i64 200, !4, i64 204, !4, i64 208, !4, i64 212, !4, i64 216, !4, i64 220, !4, i64 224, !4, i64 228, !4, i64 232, !4, i64 236, !4, i64 240, !4, i64 244, !4, i64 248, !5, i64 252, !5, i64 253, !5, i64 254, !5, i64 255, !5, i64 256, !5, i64 257, !5, i64 258, !5, i64 259, !5, i64 260, !5, i64 261}
!7 = !{!6, !2, i64 120}
!8 = !{!"Draft", !2, i64 0, !4, i64 8, !5, i64 12}
!9 = !{!8, !2, i64 0}
!10 = !{!"World", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24}
!11 = !{!10, !2, i64 0}
!12 = !{!6, !2, i64 0}
!13 = !{!"NodeStates", !2, i64 0, !2, i64 8, !2, i64 16}
!14 = !{!13, !2, i64 16}
!15 = !{!6, !2, i64 8}
!16 = !{!"UiNode", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !3, i64 72, !4, i64 80, !4, i64 84, !2, i64 88, !2, i64 96, !4, i64 104, !4, i64 108, !4, i64 112, !4, i64 116, !4, i64 120, !4, i64 124, !4, i64 128, !4, i64 132, !4, i64 136, !3, i64 144, !3, i64 152, !4, i64 160, !4, i64 164, !4, i64 168, !4, i64 172, !5, i64 176, !5, i64 177, !5, i64 178, !5, i64 179, !5, i64 180, !5, i64 181}
!17 = !{!16, !4, i64 120}
!18 = !{!"Keys", !2, i64 0, !2, i64 8}
!19 = !{!18, !2, i64 0}
!20 = !{!18, !2, i64 8}
!21 = !{!"nish array"}
!22 = !{!"header", !21}
!23 = !{!"elements", !21}
!24 = !{!22}
!25 = !{!23}
!26 = !{!"header i64", !1, i64 0}
!27 = !{!"header ptr", !1, i64 0}
!28 = !{!"array header", !26, i64 0, !26, i64 8, !27, i64 16}
!29 = !{!28, !27, i64 16}
!30 = !{!"element ptr", !1, i64 0}
!31 = !{!30, !30, i64 0}
!32 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !4, i64 64, !4, i64 68, !3, i64 72, !5, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!33 = !{!32, !2, i64 88}
!34 = !{!10, !2, i64 8}
!35 = !{!32, !2, i64 0}
!36 = !{!10, !2, i64 16}
!37 = !{!32, !2, i64 96}
!38 = !{!"Routing", !5, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !3, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !3, i64 104, !3, i64 112}
!39 = !{!38, !2, i64 88}
!40 = !{!6, !2, i64 56}
!41 = !{!28, !26, i64 0}
!42 = !{!28, !26, i64 8}
!43 = !{!"element i8", !1, i64 0}
!44 = !{!43, !43, i64 0}
!45 = !{!"TextBuf", !2, i64 0, !4, i64 8, !5, i64 12}
!46 = !{!45, !4, i64 8}
!47 = !{!"element i32", !1, i64 0}
!48 = !{!47, !47, i64 0}
!49 = !{!"Input", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !3, i64 48, !2, i64 56, !3, i64 64, !3, i64 72, !2, i64 80, !4, i64 88, !5, i64 92, !2, i64 96}
!50 = !{!49, !2, i64 16}
!51 = !{!6, !5, i64 256}
!52 = !{!6, !2, i64 136}
!53 = !{!10, !2, i64 24}
!54 = !{!6, !2, i64 48}
!55 = !{!"Desk", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !4, i64 48, !5, i64 52, !5, i64 53, !2, i64 56}
!56 = !{!55, !4, i64 48}
!57 = !{!6, !2, i64 16}
!58 = !{!"GfxWritten", !4, i64 0, !4, i64 4, !4, i64 8, !4, i64 12}
!59 = !{!58, !4, i64 0}
!60 = !{!58, !4, i64 4}
!61 = !{!58, !4, i64 8}
!62 = !{!58, !4, i64 12}
!63 = !{i32 8, !"cf-protection-branch", i32 1}
!64 = !{i32 8, !"cf-protection-return", i32 1}
!65 = !{i32 8, !"branch-target-enforcement", i32 1}
!66 = !{i32 8, !"sign-return-address", i32 1}
!67 = !{i32 4, !"probe-stack", !"inline-asm"}
