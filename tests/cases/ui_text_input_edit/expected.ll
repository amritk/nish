%struct.Passed = type { i32 }
%struct.Outside = type { %struct.Ui*, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Layout*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.nish_array*, i32, i32, double, i1, %struct.UiEvent*, %struct.Routing*, %struct.Face*, %struct.TextLines*, %struct.nish_array*, %struct.Scope*, %struct.Signal$i32*, %struct.Signal$$Theme*, %struct.Ui* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.TextInput = type { %struct.UiNode*, %struct.UiNode*, %struct.Signal$i32*, %struct.Signal$i32*, %struct.Signal$f64*, %struct.Ui*, %struct.Desk*, %struct.Text*, %struct.Signal$i32*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.UiNode*, %struct.Draft*, %struct.Log*, %struct.TextBuf*, double, double, double, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1 }
%struct.World = type { %struct.Suite*, %struct.Ui*, %struct.Input*, %struct.UiNode* }
%struct.Store$$Passed = type { %struct.Rt*, i32, %struct.Cells$$Passed$i32*, %struct.Cells$$Passed$f64*, %struct.Cells$$Passed$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Passed$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Passed$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Passed$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Store$$Outside = type { %struct.Rt*, i32, %struct.Cells$$Outside$i32*, %struct.Cells$$Outside$f64*, %struct.Cells$$Outside$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Outside$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Outside$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Outside$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Input = type { %struct.Ui*, %struct.UiEvent*, %struct.Focus*, %struct.nish_array*, %struct.nish_array*, double, double, %struct.Sides*, double, double, %struct.UiNode*, i32, i1, %struct.UiNode* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, %struct.NodeInput*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, %struct.Face*, %struct.Picture*, i32, i32, i32, i32, i32, i32, i32, i32, i32, double, double, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1 }
%struct.NodeInput = type { %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.Handler*, %struct.NodeStates*, i1, i1, i1, i32 }
%struct.Bound = type { i32, %struct.Effect* }
%struct.Picture = type { %struct.nish_array*, i32, i32, i32 }
%struct.Shape = type { double, double, double, double, double, double, double, double }
%struct.NodeStates = type { %struct.Signal$bool*, %struct.Signal$bool*, %struct.Signal$bool* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.UiEvent = type { double, double, double, double, double, double, i32, i32, i32, i32, i32, i1 }
%struct.Focus = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode*, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.Sides* }
%struct.Sides = type { double, double, double, double }
%struct.TermEvent = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i8*, i32, i32, i32, i32, %struct.nish_array*, i1 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Desk = type { %struct.Ui*, %struct.Desk*, %struct.TextInput*, %struct.GfxWritten*, %struct.TextBuf*, %struct.TextBuf*, i32, i1, i1, %struct.TextInput* }
%struct.Text = type { %struct.Ref$$TextBuf*, i32 }
%struct.Draft = type { %struct.TextBuf*, i32, i1 }
%struct.Log = type { %struct.TextBuf*, %struct.nish_array*, i32, i32, i32, i32, i32 }
%struct.GfxWritten = type { i32, i32, i32, i32 }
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
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Theme.en$Stale = type { i1, %struct.Theme*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_PASSED.data = global [1 x %struct.Store$$Passed*] zeroinitializer, align 16
@nish_storage_0_PASSED = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Passed*]* @nish_storage_0_PASSED.data to i8*) }, align 8
@nish_storage_0_OUTSIDE.data = global [1 x %struct.Store$$Outside*] zeroinitializer, align 16
@nish_storage_0_OUTSIDE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Outside*]* @nish_storage_0_OUTSIDE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"text goes nowhere without the focus\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\98\80\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"what is typed goes to the cursor\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"h\C3\A9\F0\9F\98\80|\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"Left goes over a whole character\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"h\C3\A9|\F0\9F\98\80\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and stops at the start\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"|h\C3\A9\F0\9F\98\80\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"Right goes over a whole character\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"Delete erases the character after\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"h\C3\A9|\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and nothing at the end\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"Backspace erases the one before\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"h|\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and nothing at the start\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"typeText types\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"two words\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"as the keyboard does\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"two words|\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one two, t\C3\ABst(x)  end\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"Home goes to the start\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"|one two, t\C3\ABst(x)  end\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"Ctrl+Right goes over a word\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one| two, t\C3\ABst(x)  end\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and so does Alt+Right\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one two|, t\C3\ABst(x)  end\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and over marks\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one two,| t\C3\ABst(x)  end\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and over a word with other letters\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one two, t\C3\ABst|(x)  end\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"Ctrl+Left goes to the start of a word\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one two, t\C3\ABst(x)  |end\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and over blanks and a mark\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one two, t\C3\ABst(x|)  end\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"Ctrl+Backspace erases a word\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one two, t\C3\ABst(|)  end\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and Ctrl+Delete the one after\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one two, t\C3\ABst(|  end\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"Super+Left goes to the start of the line\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"|one two, t\C3\ABst(  end\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"Alt+Delete erases a word\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"| two, t\C3\ABst(  end\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and so does Alt+Backspace\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c" two, t\C3\ABst(  |\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and Alt+Left goes over one\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c" two, t\C3\ABst|(  \00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello world\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"Shift selects\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"^he|llo world\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"Right goes to the end of a selection\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"he|llo world\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and Left to its start\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"Shift+End selects the rest\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"he^llo world|\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"typing replaces the selection\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hey|\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"Ctrl+A selects all\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"^hey|\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"Backspace erases the selection only\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"undo brings it back selected\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the program can select\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"h|e^y\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and not outside the text\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"o\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"t\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"w\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"undo takes a word back\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"one |\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and then the one before\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and nothing more\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"Ctrl+Y does it again\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and so does Ctrl+Shift+Z\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"one two|\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"what was erased comes back at once\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"typing in two places\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one twxoy|\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"is undone in two steps\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one twxo|\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"where it was typed\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"one tw|o\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"an edit after undo ends what could be done again\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one twz|o\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"undo says whether it did\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a write of the program is shown, with the cursor inside\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"other|\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and is not undone\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"the font\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"was not read\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"one\0Atwo longer\0A\0Aend\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a\0A\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"an empty last line has room in the field\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"so there is nothing to scroll\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a place in the second line\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one\0Atwo l|onger\0A\0Aend\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"Up goes to the end of a shorter line\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one|\0Atwo longer\0A\0Aend\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and Down back to the same column\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"an empty line is a line\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one\0Atwo longer\0A\0Aend|\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"Home goes to the start of the line\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one\0Atwo longer\0A\0A|end\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"Enter breaks the line\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one\0Atwo longer\0A\0A\0A|end\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"Ctrl+Home goes to the start of the text\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"|one\0Atwo longer\0A\0A\0Aend\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"Shift+Down selects a line\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"^one\0A|two longer\0A\0A\0Aend\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"abcdefgh\0Aab\0Aabcdefgh\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"Down twice keeps the column\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"abcdefgh\0Aab\0Aabcdefgh|\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"and one after a move is from where that went\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"abcdefgh\0Aab\0Aab|cdefgh\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"Left and Right\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"an edit\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a move of the host\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"abcdefgh\0Aabx\0Aabcdefgh\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"an undo\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"abcdefgh\0Aabx\0Aab|cdefgh\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"abcdefgh\0Aa\0Aabcdefgh\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and a redo\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one\0Atwo\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"Up from what the same frame put there is from its line\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"one|\0Atwo\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"hello big world\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a click puts the cursor there\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"he|llo big world\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and gives the field the focus\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"Shift and a click select\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"he^llo |big world\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a drag selects\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"hello ^big| world\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"until the button is up\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a double click selects a word\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"hello big ^world|\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and a third the line\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"^hello big world|\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"a press that the window left does not go on when the pointer is back\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"nor with another button\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"though that is the next thing it hears of\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"hello b|ig world\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"Tab goes to the next field\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"which is typed in\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"bc|\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and the other is not\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a|\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"on one line the keys up and down leave the cursor\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a|bc\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and go on to the node it is in\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"the made font\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no font\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"one\0Atwo\0Asix\0Aten\0Aend\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"Page Down goes by what the field shows\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one\0Atwo\0As|ix\0Aten\0Aend\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"with Shift it selects, and stops at the last line\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one\0Atwo\0As^ix\0Aten\0Ae|nd\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"Page Up goes as far back\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"Up in the first line goes to the start\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"|one\0Atwo\0Asix\0Aten\0Aend\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"which the field keeps for itself\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and from there Up goes on\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"Down in the last line goes to the end\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one\0Atwo\0Asix\0Aten\0Aend|\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and from there Down goes on\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a long run of typing can be taken back\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"and one undo leaves the first 256 bytes of it\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"which the next one takes\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and nothing is left\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"one \00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"two \00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"six \00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ten \00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"undo within its bytes has the last changes\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"from the newest back\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"one two |\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and has forgotten the oldest\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"nine\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [101 x i8] } { i64 100, [101 x i8] c"a text that is on its own longer than all of the bytes that undo may take for this field of one line\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a change that is larger than all of it is not kept\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"a text of seventy bytes, which takes more than three quarters of them.\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one that fits is kept, however large\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"without what was before it\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"abcd\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"nor is one of several steps cut short\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"which also leaves nothing before it\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and with no bytes nothing is\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"then or later\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"abcdefghij\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"four words are taken back\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"a step whose text needs a forgotten one is not made again\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and nothing goes to a wrong place\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"|abcdefghij\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"text goes into what the program has just emptied\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and is all there is\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"new|\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n\C3\A9\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"a cursor that is now inside a character moves out of it\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"to its start\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"nx|\C3\A9\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" two\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"the text that is gone has nothing to undo\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" you\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a cursor that was set past the end\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"is at the end for what comes next\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"|hello you!^\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and leaves what can be undone\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"which is all of it\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"hello|\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and one inside a character\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"is before it\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"yz\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"what was just typed can be copied\00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and End goes to where it ends now\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nxyz\C3\A9|\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"longer\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"also when nothing looked at the text before\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"longernxyz\C3\A9|\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a Space that writes one is of the field\00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"and one that does not goes to what it is in\00" }, align 8
@.str.237 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"which leaves the text\00" }, align 8
@.str.238 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"correct \00" }, align 8
@.str.239 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"horse\00" }, align 8
@.str.240 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"undo does not show where the words of a password are\00" }, align 8
@.str.241 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a selection is as high as its text, however high that is\00" }, align 8
@.str.242 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"ui_text_input_edit\00" }, align 8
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
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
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
declare noundef zeroext i1 @nish.typeText(%struct.Ui* noundef nonnull align 8 dereferenceable(160), i8* noundef nonnull noalias readonly align 8) #0
declare noundef align 8 %struct.Font* @fixture() #0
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
declare void @nish.Store$$Passed.constructor(%struct.Store$$Passed* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Passed.node(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Passed.computedI32(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Passed.computedF64(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Passed.computedBool(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Passed.computedStr(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Passed.spareText(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Passed.act(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Passed.effect(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Passed.handler(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Passed.mine(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Passed.repoint(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Passed* noundef nonnull align 8 dereferenceable(4)) #0
declare noundef zeroext i1 @nish.Store$$Passed.setCtxI32(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4)) #0
declare noundef zeroext i1 @nish.Store$$Passed.setCtxF64(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4)) #0
declare noundef zeroext i1 @nish.Store$$Passed.setCtxBool(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4)) #0
declare noundef zeroext i1 @nish.Store$$Passed.setCtxStr(%struct.Store$$Passed* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Passed* noundef nonnull align 8 dereferenceable(4)) #0
declare noundef zeroext i1 @nish.Store$$Passed.updateText(%struct.Store$$Passed* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Passed.update(%struct.Store$$Passed* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Passed$i32.make(%struct.Cells$$Passed$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Passed$i32.update(%struct.Cells$$Passed$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Passed$f64.make(%struct.Cells$$Passed$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Passed$f64.update(%struct.Cells$$Passed$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Passed$bool.make(%struct.Cells$$Passed$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Passed* noundef nonnull align 8 dereferenceable(4), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Passed$bool.update(%struct.Cells$$Passed$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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
declare void @nish.Store$$Outside.constructor(%struct.Store$$Outside* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #1
declare noundef i32 @nish.Store$$Outside.node(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Outside.computedI32(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Outside.computedF64(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Outside.computedBool(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Outside.computedStr(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Outside.spareText(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Store$$Outside.act(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Outside.effect(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Outside.handler(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Outside.mine(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Outside.repoint(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Outside* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Outside.setCtxI32(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Outside.setCtxF64(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Outside.setCtxBool(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Outside.setCtxStr(%struct.Store$$Outside* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Outside* noundef nonnull align 8 dereferenceable(16)) #0
declare noundef zeroext i1 @nish.Store$$Outside.updateText(%struct.Store$$Outside* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Outside.update(%struct.Store$$Outside* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Outside$i32.make(%struct.Cells$$Outside$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Cells$$Outside$i32.update(%struct.Cells$$Outside$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Outside$f64.make(%struct.Cells$$Outside$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #1
declare noundef zeroext i1 @nish.Cells$$Outside$f64.update(%struct.Cells$$Outside$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Outside$bool.make(%struct.Cells$$Outside$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Outside* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Cells$$Outside$bool.update(%struct.Cells$$Outside$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Picture.constructor(%struct.Picture* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #1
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
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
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
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #2
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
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
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.spliceBytes(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Text.wrote(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare void @nish.GfxWritten.take(%struct.GfxWritten* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef i8 @nish.GfxWritten.byte(%struct.GfxWritten* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #2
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
declare void @nish.Routing.rest(%struct.Routing* noundef nonnull align 8 dereferenceable(120) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288)) #1
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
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
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i32 @llvm.fptosi.sat.i32.f64(double) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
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

define internal void @typing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [36 x i8] }* @.str.2 to i8*), %struct.TextInput* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*))
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [33 x i8] }* @.str.9 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*), %struct.TextInput* %5, i8* bitcast ({ i64, [9 x i8] }* @.str.12 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 0)
  call void @World.key(%struct.World* %w, i32 4, i32 0)
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*), %struct.TextInput* %6, i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  call void @World.key(%struct.World* %w, i32 31, i32 0)
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.14 to i8*), %struct.TextInput* %7, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*))
  call void @World.key(%struct.World* %w, i32 31, i32 0)
  %8 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.16 to i8*), %struct.TextInput* %8, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  %9 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [32 x i8] }* @.str.17 to i8*), %struct.TextInput* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.18 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  %10 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.19 to i8*), %struct.TextInput* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %12 = load %struct.Suite*, %struct.Suite** %11, align 8, !tbaa !4
  %13 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %14 = load %struct.Ui*, %struct.Ui** %13, align 8, !tbaa !5
  %15 = call i1 @nish.typeText(%struct.Ui* %14, i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*))
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %12, i8* bitcast ({ i64, [15 x i8] }* @.str.20 to i8*), i1 %15)
  %17 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.22 to i8*), %struct.TextInput* %17, i8* bitcast ({ i64, [11 x i8] }* @.str.23 to i8*))
  ret void
}

define internal void @words(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.24 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.key(%struct.World* %w, i32 26, i32 0)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.25 to i8*), %struct.TextInput* %2, i8* bitcast ({ i64, [24 x i8] }* @.str.26 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 4)
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [28 x i8] }* @.str.27 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [24 x i8] }* @.str.28 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 2)
  %4 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [22 x i8] }* @.str.29 to i8*), %struct.TextInput* %4, i8* bitcast ({ i64, [24 x i8] }* @.str.30 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 4)
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [15 x i8] }* @.str.31 to i8*), %struct.TextInput* %5, i8* bitcast ({ i64, [24 x i8] }* @.str.32 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 4)
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [35 x i8] }* @.str.33 to i8*), %struct.TextInput* %6, i8* bitcast ({ i64, [24 x i8] }* @.str.34 to i8*))
  call void @World.key(%struct.World* %w, i32 27, i32 0)
  call void @World.key(%struct.World* %w, i32 5, i32 4)
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [38 x i8] }* @.str.35 to i8*), %struct.TextInput* %7, i8* bitcast ({ i64, [24 x i8] }* @.str.36 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 4)
  %8 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [27 x i8] }* @.str.37 to i8*), %struct.TextInput* %8, i8* bitcast ({ i64, [24 x i8] }* @.str.38 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 4)
  %9 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.39 to i8*), %struct.TextInput* %9, i8* bitcast ({ i64, [23 x i8] }* @.str.40 to i8*))
  call void @World.key(%struct.World* %w, i32 31, i32 4)
  %10 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [30 x i8] }* @.str.41 to i8*), %struct.TextInput* %10, i8* bitcast ({ i64, [22 x i8] }* @.str.42 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 8)
  %11 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [41 x i8] }* @.str.43 to i8*), %struct.TextInput* %11, i8* bitcast ({ i64, [22 x i8] }* @.str.44 to i8*))
  call void @World.key(%struct.World* %w, i32 31, i32 2)
  %12 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.45 to i8*), %struct.TextInput* %12, i8* bitcast ({ i64, [19 x i8] }* @.str.46 to i8*))
  call void @World.key(%struct.World* %w, i32 27, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 2)
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [26 x i8] }* @.str.47 to i8*), %struct.TextInput* %13, i8* bitcast ({ i64, [16 x i8] }* @.str.48 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 2)
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [27 x i8] }* @.str.49 to i8*), %struct.TextInput* %14, i8* bitcast ({ i64, [16 x i8] }* @.str.50 to i8*))
  ret void
}

define internal void @selecting(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [12 x i8] }* @.str.51 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  call void @World.key(%struct.World* %w, i32 26, i32 0)
  call void @World.key(%struct.World* %w, i32 4, i32 1)
  call void @World.key(%struct.World* %w, i32 4, i32 1)
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [14 x i8] }* @.str.52 to i8*), %struct.TextInput* %2, i8* bitcast ({ i64, [14 x i8] }* @.str.53 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 0)
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [37 x i8] }* @.str.54 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [13 x i8] }* @.str.55 to i8*))
  %4 = or i32 1, 4
  call void @World.key(%struct.World* %w, i32 4, i32 %4)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [22 x i8] }* @.str.56 to i8*), %struct.TextInput* %5, i8* bitcast ({ i64, [13 x i8] }* @.str.55 to i8*))
  call void @World.key(%struct.World* %w, i32 27, i32 1)
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [27 x i8] }* @.str.57 to i8*), %struct.TextInput* %6, i8* bitcast ({ i64, [14 x i8] }* @.str.58 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [30 x i8] }* @.str.60 to i8*), %struct.TextInput* %7, i8* bitcast ({ i64, [5 x i8] }* @.str.61 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %8 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [19 x i8] }* @.str.62 to i8*), %struct.TextInput* %8, i8* bitcast ({ i64, [6 x i8] }* @.str.63 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  %9 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [36 x i8] }* @.str.64 to i8*), %struct.TextInput* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %10 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [29 x i8] }* @.str.66 to i8*), %struct.TextInput* %10, i8* bitcast ({ i64, [6 x i8] }* @.str.63 to i8*))
  %11 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %11, i32 2, i32 1)
  call void @World.draw(%struct.World* %w)
  %12 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.67 to i8*), %struct.TextInput* %12, i8* bitcast ({ i64, [6 x i8] }* @.str.68 to i8*))
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %13, i32 -5, i32 90)
  call void @World.draw(%struct.World* %w)
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.69 to i8*), %struct.TextInput* %14, i8* bitcast ({ i64, [6 x i8] }* @.str.63 to i8*))
  ret void
}

define internal void @undoing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %c.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [7 x i8*], align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 7, i64* %2, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 7, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %4 = bitcast [7 x i8*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.70 to i8*), i8** %7, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %8 = getelementptr inbounds i8*, i8** %6, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.71 to i8*), i8** %8, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %9 = getelementptr inbounds i8*, i8** %6, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i8** %9, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %10 = getelementptr inbounds i8*, i8** %6, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.73 to i8*), i8** %10, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %11 = getelementptr inbounds i8*, i8** %6, i64 4
  store i8* bitcast ({ i64, [2 x i8] }* @.str.74 to i8*), i8** %11, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %12 = getelementptr inbounds i8*, i8** %6, i64 5
  store i8* bitcast ({ i64, [2 x i8] }* @.str.75 to i8*), i8** %12, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %13 = getelementptr inbounds i8*, i8** %6, i64 6
  store i8* bitcast ({ i64, [2 x i8] }* @.str.70 to i8*), i8** %13, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %14 = load i64, i64* %forof.idx, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %17 = icmp ult i64 %14, %16
  br i1 %17, label %forof.body, label %forof.end

forof.body:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 %14
  %22 = load i8*, i8** %21, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store i8* %22, i8** %c.addr, align 8
  %23 = load i8*, i8** %c.addr, align 8
  call void @World.type(%struct.World* %w, i8* %23)
  br label %forof.inc

forof.inc:
  %24 = load i64, i64* %forof.idx, align 8
  %25 = add i64 %24, 1
  store i64 %25, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %26 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.76 to i8*), %struct.TextInput* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.77 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %27 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [24 x i8] }* @.str.78 to i8*), %struct.TextInput* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %28 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [17 x i8] }* @.str.79 to i8*), %struct.TextInput* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %29 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.80 to i8*), %struct.TextInput* %29, i8* bitcast ({ i64, [6 x i8] }* @.str.77 to i8*))
  %30 = or i32 4, 1
  call void @World.chord(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i32 %30)
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.81 to i8*), %struct.TextInput* %31, i8* bitcast ({ i64, [9 x i8] }* @.str.82 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %32 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [35 x i8] }* @.str.83 to i8*), %struct.TextInput* %32, i8* bitcast ({ i64, [9 x i8] }* @.str.82 to i8*))
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.84 to i8*))
  call void @World.key(%struct.World* %w, i32 4, i32 0)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %33 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.85 to i8*), %struct.TextInput* %33, i8* bitcast ({ i64, [11 x i8] }* @.str.86 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %34 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.87 to i8*), %struct.TextInput* %34, i8* bitcast ({ i64, [10 x i8] }* @.str.88 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %35 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [19 x i8] }* @.str.89 to i8*), %struct.TextInput* %35, i8* bitcast ({ i64, [9 x i8] }* @.str.90 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.59 to i8*))
  %36 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [49 x i8] }* @.str.91 to i8*), %struct.TextInput* %36, i8* bitcast ({ i64, [10 x i8] }* @.str.92 to i8*))
  %37 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %38 = load %struct.Suite*, %struct.Suite** %37, align 8, !tbaa !4
  %39 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %40 = call i1 @nish.TextInput.undo(%struct.TextInput* %39)
  br i1 %40, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %41 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %42 = call i1 @nish.TextInput.redo(%struct.TextInput* %41)
  br label %land.end.1

land.end.1:
  %43 = phi i1 [ false, %forof.end ], [ %42, %land.rhs.1 ]
  br i1 %43, label %land.rhs, label %land.end

land.rhs:
  %44 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %45 = call i1 @nish.TextInput.redo(%struct.TextInput* %44)
  %46 = xor i1 %45, true
  br label %land.end

land.end:
  %47 = phi i1 [ false, %land.end.1 ], [ %46, %land.rhs ]
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %38, i8* bitcast ({ i64, [25 x i8] }* @.str.93 to i8*), i1 %47)
  %49 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %50 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %49, i32 0, i32 7
  %51 = load %struct.Text*, %struct.Text** %50, align 8, !tbaa !23
  %52 = call i1 @nish.Text.set(%struct.Text* %51, i8* bitcast ({ i64, [6 x i8] }* @.str.94 to i8*))
  call void @World.draw(%struct.World* %w)
  %53 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [56 x i8] }* @.str.95 to i8*), %struct.TextInput* %53, i8* bitcast ({ i64, [7 x i8] }* @.str.96 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %54 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [18 x i8] }* @.str.97 to i8*), %struct.TextInput* %54, i8* bitcast ({ i64, [7 x i8] }* @.str.96 to i8*))
  ret void
}

define internal void @lines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %face.addr = alloca %struct.Face*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %w.addr = alloca %struct.World*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %ended.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.Font* @fixture()
  store %struct.Font* %0, %struct.Font** %font.addr, align 8
  %1 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %2 = icmp eq %struct.Font* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = call i1 @nish.Suite.fail(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.98 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.99 to i8*))
  ret void

if.end:
  %4 = call i8* @nish_alloc_struct(i64 32)
  %5 = bitcast i8* %4 to %struct.Face*
  %6 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %5, %struct.Font* %6)
  store %struct.Face* %5, %struct.Face** %face.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 288)
  %8 = bitcast i8* %7 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %8)
  %9 = call %struct.Ui* @nish.makeUi(%struct.Rt* %8)
  store %struct.Ui* %9, %struct.Ui** %ui.addr, align 8
  %10 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %11 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @nish.Ui.font(%struct.Ui* %10, %struct.Face* %11)
  %12 = call i8* @nish_alloc_struct(i64 32)
  %13 = bitcast i8* %12 to %struct.World*
  %14 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @World.constructor(%struct.World* %13, %struct.Suite* %t, %struct.Ui* %14)
  store %struct.World* %13, %struct.World** %w.addr, align 8
  %15 = load %struct.World*, %struct.World** %w.addr, align 8
  %16 = call %struct.TextInput* @World.field(%struct.World* %15, i8* bitcast ({ i64, [20 x i8] }* @.str.100 to i8*), i32 0, i32 200)
  %17 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %16)
  store %struct.TextInput* %17, %struct.TextInput** %f.addr, align 8
  %18 = load %struct.World*, %struct.World** %w.addr, align 8
  %19 = call %struct.TextInput* @World.field(%struct.World* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.101 to i8*), i32 200, i32 200)
  %20 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %19)
  store %struct.TextInput* %20, %struct.TextInput** %ended.addr, align 8
  %21 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %21)
  %22 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %22)
  %23 = load %struct.TextInput*, %struct.TextInput** %ended.addr, align 8
  %24 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %23, i32 0, i32 0
  %25 = load %struct.UiNode*, %struct.UiNode** %24, align 8, !tbaa !24
  %26 = call double @nish.UiNode.h(%struct.UiNode* %25)
  %27 = load %struct.TextInput*, %struct.TextInput** %ended.addr, align 8
  %28 = call double @nish.TextInput.lineHigh(%struct.TextInput* %27)
  %29 = fmul double 0x4000000000000000, %28
  %30 = fcmp oge double %26, %29
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.102 to i8*), i1 %30)
  %32 = load %struct.TextInput*, %struct.TextInput** %ended.addr, align 8
  %33 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %32, i32 0, i32 22
  %34 = load double, double* %33, align 8, !tbaa !25
  %35 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.103 to i8*), double %34, double 0x0000000000000000)
  %36 = load %struct.World*, %struct.World** %w.addr, align 8
  %37 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %36, %struct.TextInput* %37)
  %38 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %38, i32 9, i32 9)
  %39 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %39)
  %40 = load %struct.World*, %struct.World** %w.addr, align 8
  %41 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %40, i8* bitcast ({ i64, [27 x i8] }* @.str.104 to i8*), %struct.TextInput* %41, i8* bitcast ({ i64, [21 x i8] }* @.str.105 to i8*))
  %42 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %42, i32 2, i32 0)
  %43 = load %struct.World*, %struct.World** %w.addr, align 8
  %44 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %43, i8* bitcast ({ i64, [37 x i8] }* @.str.106 to i8*), %struct.TextInput* %44, i8* bitcast ({ i64, [21 x i8] }* @.str.107 to i8*))
  %45 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %45, i32 3, i32 0)
  %46 = load %struct.World*, %struct.World** %w.addr, align 8
  %47 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %46, i8* bitcast ({ i64, [33 x i8] }* @.str.108 to i8*), %struct.TextInput* %47, i8* bitcast ({ i64, [21 x i8] }* @.str.105 to i8*))
  %48 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %48, i32 3, i32 0)
  %49 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %49, i32 3, i32 0)
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %50, i8* bitcast ({ i64, [24 x i8] }* @.str.109 to i8*), %struct.TextInput* %51, i8* bitcast ({ i64, [21 x i8] }* @.str.110 to i8*))
  %52 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %52, i32 26, i32 0)
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  %54 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %53, i8* bitcast ({ i64, [35 x i8] }* @.str.111 to i8*), %struct.TextInput* %54, i8* bitcast ({ i64, [21 x i8] }* @.str.112 to i8*))
  %55 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %55, i32 6, i32 0)
  %56 = load %struct.World*, %struct.World** %w.addr, align 8
  %57 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %56, i8* bitcast ({ i64, [22 x i8] }* @.str.113 to i8*), %struct.TextInput* %57, i8* bitcast ({ i64, [22 x i8] }* @.str.114 to i8*))
  %58 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %58, i32 26, i32 4)
  %59 = load %struct.World*, %struct.World** %w.addr, align 8
  %60 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %59, i8* bitcast ({ i64, [40 x i8] }* @.str.115 to i8*), %struct.TextInput* %60, i8* bitcast ({ i64, [22 x i8] }* @.str.116 to i8*))
  %61 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %61, i32 3, i32 1)
  %62 = load %struct.World*, %struct.World** %w.addr, align 8
  %63 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %62, i8* bitcast ({ i64, [26 x i8] }* @.str.117 to i8*), %struct.TextInput* %63, i8* bitcast ({ i64, [23 x i8] }* @.str.118 to i8*))
  %64 = load %struct.World*, %struct.World** %w.addr, align 8
  %65 = call %struct.TextInput* @World.field(%struct.World* %64, i8* bitcast ({ i64, [21 x i8] }* @.str.119 to i8*), i32 100, i32 200)
  %66 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %65)
  store %struct.TextInput* %66, %struct.TextInput** %g.addr, align 8
  %67 = load %struct.World*, %struct.World** %w.addr, align 8
  %68 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %67, %struct.TextInput* %68)
  %69 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %69, i32 8, i32 8)
  %70 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %70, i32 3, i32 0)
  %71 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %71, i32 3, i32 0)
  %72 = load %struct.World*, %struct.World** %w.addr, align 8
  %73 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %72, i8* bitcast ({ i64, [28 x i8] }* @.str.120 to i8*), %struct.TextInput* %73, i8* bitcast ({ i64, [22 x i8] }* @.str.121 to i8*))
  %74 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %74, i32 2, i32 0)
  %75 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %75, i32 11, i32 11)
  %76 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.key(%struct.World* %76, i32 3, i32 0)
  %77 = load %struct.World*, %struct.World** %w.addr, align 8
  %78 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %77, i8* bitcast ({ i64, [45 x i8] }* @.str.122 to i8*), %struct.TextInput* %78, i8* bitcast ({ i64, [22 x i8] }* @.str.123 to i8*))
  %79 = load %struct.World*, %struct.World** %w.addr, align 8
  %80 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @columns(%struct.World* %79, %struct.TextInput* %80)
  ret void
}

define internal void @columns(%struct.World* noundef nonnull align 8 dereferenceable(32) %w, %struct.TextInput* noundef nonnull align 8 dereferenceable(264) %g) #0 {
entry:
  %clip.addr = alloca { i32, [2 x i64] }, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %h.addr = alloca %struct.TextInput*, align 8
  %0 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %1 = ptrtoint %struct.TextInput* %g to i64
  %2 = insertvalue { i32, [2 x i64] } %0, i64 %1, 1, 0
  %3 = ptrtoint %struct.World* %w to i64
  %4 = insertvalue { i32, [2 x i64] } %2, i64 %3, 1, 1
  store { i32, [2 x i64] } %4, { i32, [2 x i64] }* %clip.addr, align 8
  %5 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %clip.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [2 x i64] } %5)
  call void @World.key(%struct.World* %w, i32 5, i32 0)
  call void @World.key(%struct.World* %w, i32 4, i32 0)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [15 x i8] }* @.str.124 to i8*), %struct.TextInput* %g, i8* bitcast ({ i64, [22 x i8] }* @.str.123 to i8*))
  %6 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %clip.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [2 x i64] } %6)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.84 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [8 x i8] }* @.str.125 to i8*), %struct.TextInput* %g, i8* bitcast ({ i64, [22 x i8] }* @.str.123 to i8*))
  %7 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %clip.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [2 x i64] } %7)
  call void @World.select(%struct.World* %w, i32 9, i32 9)
  call void @World.select(%struct.World* %w, i32 11, i32 11)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [19 x i8] }* @.str.126 to i8*), %struct.TextInput* %g, i8* bitcast ({ i64, [22 x i8] }* @.str.123 to i8*))
  %8 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %g, i32 0, i32 7
  %9 = load %struct.Text*, %struct.Text** %8, align 8, !tbaa !23
  %10 = call i1 @nish.Text.set(%struct.Text* %9, i8* bitcast ({ i64, [22 x i8] }* @.str.127 to i8*))
  call void @nish.TextInput.select(%struct.TextInput* %g, i32 11, i32 11)
  call void @World.key(%struct.World* %w, i32 31, i32 0)
  %11 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %clip.addr, align 8
  call void @$ref.0.fr0.void.0({ i32, [2 x i64] } %11)
  %12 = call i1 @nish.TextInput.undo(%struct.TextInput* %g)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [8 x i8] }* @.str.128 to i8*), %struct.TextInput* %g, i8* bitcast ({ i64, [23 x i8] }* @.str.129 to i8*))
  %13 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %g, i32 0, i32 7
  %14 = load %struct.Text*, %struct.Text** %13, align 8, !tbaa !23
  %15 = call i1 @nish.Text.set(%struct.Text* %14, i8* bitcast ({ i64, [20 x i8] }* @.str.130 to i8*))
  call void @nish.TextInput.select(%struct.TextInput* %g, i32 10, i32 10)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.131 to i8*))
  %16 = call i1 @nish.TextInput.undo(%struct.TextInput* %g)
  call void @nish.TextInput.select(%struct.TextInput* %g, i32 9, i32 9)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  %17 = call i1 @nish.TextInput.redo(%struct.TextInput* %g)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [11 x i8] }* @.str.132 to i8*), %struct.TextInput* %g, i8* bitcast ({ i64, [22 x i8] }* @.str.123 to i8*))
  %18 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %19 = load %struct.Ui*, %struct.Ui** %18, align 8, !tbaa !5
  %20 = getelementptr inbounds %struct.Ui, %struct.Ui* %19, i32 0, i32 0
  %21 = load %struct.Rt*, %struct.Rt** %20, align 8, !tbaa !27
  store %struct.Rt* %21, %struct.Rt** %rt.addr, align 8
  %22 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 300, i32 400)
  %23 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %22)
  store %struct.TextInput* %23, %struct.TextInput** %h.addr, align 8
  %24 = load %struct.TextInput*, %struct.TextInput** %h.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %24)
  %25 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %25)
  %26 = load %struct.TextInput*, %struct.TextInput** %h.addr, align 8
  %27 = call i1 @nish.TextInput.insert(%struct.TextInput* %26, i8* bitcast ({ i64, [8 x i8] }* @.str.133 to i8*))
  %28 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %29 = load %struct.Input*, %struct.Input** %28, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %29, i32 2, i32 0, i32 0, i32 1)
  %30 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %30)
  call void @World.draw(%struct.World* %w)
  %31 = load %struct.TextInput*, %struct.TextInput** %h.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [55 x i8] }* @.str.134 to i8*), %struct.TextInput* %31, i8* bitcast ({ i64, [9 x i8] }* @.str.135 to i8*))
  ret void
}

define internal void @pointing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %x.addr = alloca i32, align 4
  %y.addr = alloca i32, align 4
  %each.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [16 x i8] }* @.str.136 to i8*), i32 100, i32 300)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  call void @World.draw(%struct.World* %w)
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %2 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %1, i32 0, i32 1
  %3 = load %struct.UiNode*, %struct.UiNode** %2, align 8, !tbaa !29
  %4 = call double @nish.UiNode.x(%struct.UiNode* %3)
  %5 = call i32 @llvm.fptosi.sat.i32.f64(double %4)
  store i32 %5, i32* %x.addr, align 4
  %6 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %7 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %6, i32 0, i32 1
  %8 = load %struct.UiNode*, %struct.UiNode** %7, align 8, !tbaa !29
  %9 = call double @nish.UiNode.y(%struct.UiNode* %8)
  %10 = call i32 @llvm.fptosi.sat.i32.f64(double %9)
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 4)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %12, i32* %y.addr, align 4
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %15 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %14, i32 0, i32 1
  %16 = load %struct.UiNode*, %struct.UiNode** %15, align 8, !tbaa !29
  %17 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %16, i32 0, i32 18
  %18 = load i32, i32* %17, align 4, !tbaa !31
  %19 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %18, i32 6)
  %20 = extractvalue { i32, i1 } %19, 0
  %21 = extractvalue { i32, i1 } %19, 1
  br i1 %21, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %22 = sdiv i32 %20, 8
  store i32 %22, i32* %each.addr, align 4
  %23 = load i32, i32* %x.addr, align 4
  %24 = load i32, i32* %each.addr, align 4
  %25 = mul nsw i32 %24, 2
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %23, i32 %25)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %29 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %27, i32 1)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %32 = load i32, i32* %y.addr, align 4
  call void @World.click(%struct.World* %w, i32 %30, i32 %32)
  %33 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [30 x i8] }* @.str.137 to i8*), %struct.TextInput* %33, i8* bitcast ({ i64, [17 x i8] }* @.str.138 to i8*))
  %34 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %35 = load %struct.Suite*, %struct.Suite** %34, align 8, !tbaa !4
  %36 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %37 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %36, i32 0, i32 0
  %38 = load %struct.UiNode*, %struct.UiNode** %37, align 8, !tbaa !24
  %39 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %38)
  %40 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %39, i32 0, i32 2
  %41 = load %struct.Signal$bool*, %struct.Signal$bool** %40, align 8, !tbaa !33
  %42 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %41)
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %35, i8* bitcast ({ i64, [30 x i8] }* @.str.139 to i8*), i1 %42)
  %44 = load i32, i32* %x.addr, align 4
  %45 = load i32, i32* %each.addr, align 4
  %46 = mul nsw i32 %45, 6
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %44, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %50 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %48, i32 1)
  %51 = extractvalue { i32, i1 } %50, 0
  %52 = extractvalue { i32, i1 } %50, 1
  br i1 %52, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %53 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 1, i32 %51, i32 %53, i32 1)
  %54 = load i32, i32* %x.addr, align 4
  %55 = load i32, i32* %each.addr, align 4
  %56 = mul nsw i32 %55, 6
  %57 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %54, i32 %56)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 1)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  %63 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 3, i32 %61, i32 %63, i32 0)
  %64 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.140 to i8*), %struct.TextInput* %64, i8* bitcast ({ i64, [18 x i8] }* @.str.141 to i8*))
  %65 = load i32, i32* %x.addr, align 4
  %66 = load i32, i32* %each.addr, align 4
  %67 = mul nsw i32 %66, 6
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %65, i32 %67)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  %71 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %69, i32 1)
  %72 = extractvalue { i32, i1 } %71, 0
  %73 = extractvalue { i32, i1 } %71, 1
  br i1 %73, label %ovf.fail, label %ovf.ok.9

ovf.ok.9:
  %74 = load i32, i32* %y.addr, align 4
  %75 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %74, i32 1)
  %76 = extractvalue { i32, i1 } %75, 0
  %77 = extractvalue { i32, i1 } %75, 1
  br i1 %77, label %ovf.fail, label %ovf.ok.10

ovf.ok.10:
  call void @World.mouse(%struct.World* %w, i32 1, i32 %72, i32 %76, i32 0)
  %78 = load i32, i32* %x.addr, align 4
  %79 = load i32, i32* %each.addr, align 4
  %80 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %79, i32 9)
  %81 = extractvalue { i32, i1 } %80, 0
  %82 = extractvalue { i32, i1 } %80, 1
  br i1 %82, label %ovf.fail, label %ovf.ok.11

ovf.ok.11:
  %83 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %78, i32 %81)
  %84 = extractvalue { i32, i1 } %83, 0
  %85 = extractvalue { i32, i1 } %83, 1
  br i1 %85, label %ovf.fail, label %ovf.ok.12

ovf.ok.12:
  %86 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %84, i32 1)
  %87 = extractvalue { i32, i1 } %86, 0
  %88 = extractvalue { i32, i1 } %86, 1
  br i1 %88, label %ovf.fail, label %ovf.ok.13

ovf.ok.13:
  %89 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 4, i32 %87, i32 %89, i32 0)
  %90 = load i32, i32* %x.addr, align 4
  %91 = load i32, i32* %each.addr, align 4
  %92 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %91, i32 9)
  %93 = extractvalue { i32, i1 } %92, 0
  %94 = extractvalue { i32, i1 } %92, 1
  br i1 %94, label %ovf.fail, label %ovf.ok.14

ovf.ok.14:
  %95 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %90, i32 %93)
  %96 = extractvalue { i32, i1 } %95, 0
  %97 = extractvalue { i32, i1 } %95, 1
  br i1 %97, label %ovf.fail, label %ovf.ok.15

ovf.ok.15:
  %98 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %96, i32 1)
  %99 = extractvalue { i32, i1 } %98, 0
  %100 = extractvalue { i32, i1 } %98, 1
  br i1 %100, label %ovf.fail, label %ovf.ok.16

ovf.ok.16:
  %101 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 3, i32 %99, i32 %101, i32 0)
  %102 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [15 x i8] }* @.str.142 to i8*), %struct.TextInput* %102, i8* bitcast ({ i64, [18 x i8] }* @.str.143 to i8*))
  %103 = load i32, i32* %x.addr, align 4
  %104 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %103, i32 1)
  %105 = extractvalue { i32, i1 } %104, 0
  %106 = extractvalue { i32, i1 } %104, 1
  br i1 %106, label %ovf.fail, label %ovf.ok.17

ovf.ok.17:
  %107 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 4, i32 %105, i32 %107, i32 0)
  %108 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [23 x i8] }* @.str.144 to i8*), %struct.TextInput* %108, i8* bitcast ({ i64, [18 x i8] }* @.str.143 to i8*))
  %109 = load i32, i32* %x.addr, align 4
  %110 = load i32, i32* %each.addr, align 4
  %111 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %110, i32 11)
  %112 = extractvalue { i32, i1 } %111, 0
  %113 = extractvalue { i32, i1 } %111, 1
  br i1 %113, label %ovf.fail, label %ovf.ok.18

ovf.ok.18:
  %114 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %109, i32 %112)
  %115 = extractvalue { i32, i1 } %114, 0
  %116 = extractvalue { i32, i1 } %114, 1
  br i1 %116, label %ovf.fail, label %ovf.ok.19

ovf.ok.19:
  %117 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %115, i32 1)
  %118 = extractvalue { i32, i1 } %117, 0
  %119 = extractvalue { i32, i1 } %117, 1
  br i1 %119, label %ovf.fail, label %ovf.ok.20

ovf.ok.20:
  %120 = load i32, i32* %y.addr, align 4
  call void @World.click(%struct.World* %w, i32 %118, i32 %120)
  %121 = load i32, i32* %x.addr, align 4
  %122 = load i32, i32* %each.addr, align 4
  %123 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %122, i32 11)
  %124 = extractvalue { i32, i1 } %123, 0
  %125 = extractvalue { i32, i1 } %123, 1
  br i1 %125, label %ovf.fail, label %ovf.ok.21

ovf.ok.21:
  %126 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %121, i32 %124)
  %127 = extractvalue { i32, i1 } %126, 0
  %128 = extractvalue { i32, i1 } %126, 1
  br i1 %128, label %ovf.fail, label %ovf.ok.22

ovf.ok.22:
  %129 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %127, i32 1)
  %130 = extractvalue { i32, i1 } %129, 0
  %131 = extractvalue { i32, i1 } %129, 1
  br i1 %131, label %ovf.fail, label %ovf.ok.23

ovf.ok.23:
  %132 = load i32, i32* %y.addr, align 4
  call void @World.click(%struct.World* %w, i32 %130, i32 %132)
  %133 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [30 x i8] }* @.str.145 to i8*), %struct.TextInput* %133, i8* bitcast ({ i64, [18 x i8] }* @.str.146 to i8*))
  %134 = load i32, i32* %x.addr, align 4
  %135 = load i32, i32* %each.addr, align 4
  %136 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %135, i32 11)
  %137 = extractvalue { i32, i1 } %136, 0
  %138 = extractvalue { i32, i1 } %136, 1
  br i1 %138, label %ovf.fail, label %ovf.ok.24

ovf.ok.24:
  %139 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %134, i32 %137)
  %140 = extractvalue { i32, i1 } %139, 0
  %141 = extractvalue { i32, i1 } %139, 1
  br i1 %141, label %ovf.fail, label %ovf.ok.25

ovf.ok.25:
  %142 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %140, i32 1)
  %143 = extractvalue { i32, i1 } %142, 0
  %144 = extractvalue { i32, i1 } %142, 1
  br i1 %144, label %ovf.fail, label %ovf.ok.26

ovf.ok.26:
  %145 = load i32, i32* %y.addr, align 4
  call void @World.click(%struct.World* %w, i32 %143, i32 %145)
  %146 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.147 to i8*), %struct.TextInput* %146, i8* bitcast ({ i64, [18 x i8] }* @.str.148 to i8*))
  %147 = load i32, i32* %x.addr, align 4
  %148 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %147, i32 1)
  %149 = extractvalue { i32, i1 } %148, 0
  %150 = extractvalue { i32, i1 } %148, 1
  br i1 %150, label %ovf.fail, label %ovf.ok.27

ovf.ok.27:
  %151 = load i32, i32* %y.addr, align 4
  call void @World.click(%struct.World* %w, i32 %149, i32 %151)
  %152 = load i32, i32* %x.addr, align 4
  %153 = load i32, i32* %each.addr, align 4
  %154 = mul nsw i32 %153, 2
  %155 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %152, i32 %154)
  %156 = extractvalue { i32, i1 } %155, 0
  %157 = extractvalue { i32, i1 } %155, 1
  br i1 %157, label %ovf.fail, label %ovf.ok.28

ovf.ok.28:
  %158 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %156, i32 1)
  %159 = extractvalue { i32, i1 } %158, 0
  %160 = extractvalue { i32, i1 } %158, 1
  br i1 %160, label %ovf.fail, label %ovf.ok.29

ovf.ok.29:
  %161 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 1, i32 %159, i32 %161, i32 0)
  %162 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %163 = load %struct.Input*, %struct.Input** %162, align 8, !tbaa !28
  call void @nish.Input.leave(%struct.Input* %163)
  %164 = load i32, i32* %x.addr, align 4
  %165 = load i32, i32* %each.addr, align 4
  %166 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %165, i32 9)
  %167 = extractvalue { i32, i1 } %166, 0
  %168 = extractvalue { i32, i1 } %166, 1
  br i1 %168, label %ovf.fail, label %ovf.ok.30

ovf.ok.30:
  %169 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %164, i32 %167)
  %170 = extractvalue { i32, i1 } %169, 0
  %171 = extractvalue { i32, i1 } %169, 1
  br i1 %171, label %ovf.fail, label %ovf.ok.31

ovf.ok.31:
  %172 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %170, i32 1)
  %173 = extractvalue { i32, i1 } %172, 0
  %174 = extractvalue { i32, i1 } %172, 1
  br i1 %174, label %ovf.fail, label %ovf.ok.32

ovf.ok.32:
  %175 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 4, i32 %173, i32 %175, i32 0)
  %176 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [69 x i8] }* @.str.149 to i8*), %struct.TextInput* %176, i8* bitcast ({ i64, [17 x i8] }* @.str.138 to i8*))
  %177 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %178 = load %struct.Input*, %struct.Input** %177, align 8, !tbaa !28
  %179 = load i32, i32* %x.addr, align 4
  %180 = load i32, i32* %each.addr, align 4
  %181 = mul nsw i32 %180, 4
  %182 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %179, i32 %181)
  %183 = extractvalue { i32, i1 } %182, 0
  %184 = extractvalue { i32, i1 } %182, 1
  br i1 %184, label %ovf.fail, label %ovf.ok.33

ovf.ok.33:
  %185 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %183, i32 1)
  %186 = extractvalue { i32, i1 } %185, 0
  %187 = extractvalue { i32, i1 } %185, 1
  br i1 %187, label %ovf.fail, label %ovf.ok.34

ovf.ok.34:
  %188 = sitofp i32 %186 to double
  %189 = load i32, i32* %y.addr, align 4
  %190 = sitofp i32 %189 to double
  call void @nish.Input.pointer(%struct.Input* %178, double %188, double %190, i32 3, i32 0, i32 1)
  %191 = load i32, i32* %x.addr, align 4
  %192 = load i32, i32* %each.addr, align 4
  %193 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %192, i32 9)
  %194 = extractvalue { i32, i1 } %193, 0
  %195 = extractvalue { i32, i1 } %193, 1
  br i1 %195, label %ovf.fail, label %ovf.ok.35

ovf.ok.35:
  %196 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %191, i32 %194)
  %197 = extractvalue { i32, i1 } %196, 0
  %198 = extractvalue { i32, i1 } %196, 1
  br i1 %198, label %ovf.fail, label %ovf.ok.36

ovf.ok.36:
  %199 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %197, i32 1)
  %200 = extractvalue { i32, i1 } %199, 0
  %201 = extractvalue { i32, i1 } %199, 1
  br i1 %201, label %ovf.fail, label %ovf.ok.37

ovf.ok.37:
  %202 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 4, i32 %200, i32 %202, i32 0)
  %203 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [24 x i8] }* @.str.150 to i8*), %struct.TextInput* %203, i8* bitcast ({ i64, [17 x i8] }* @.str.138 to i8*))
  %204 = load i32, i32* %x.addr, align 4
  %205 = load i32, i32* %each.addr, align 4
  %206 = mul nsw i32 %205, 7
  %207 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %204, i32 %206)
  %208 = extractvalue { i32, i1 } %207, 0
  %209 = extractvalue { i32, i1 } %207, 1
  br i1 %209, label %ovf.fail, label %ovf.ok.38

ovf.ok.38:
  %210 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %208, i32 1)
  %211 = extractvalue { i32, i1 } %210, 0
  %212 = extractvalue { i32, i1 } %210, 1
  br i1 %212, label %ovf.fail, label %ovf.ok.39

ovf.ok.39:
  %213 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 1, i32 %211, i32 %213, i32 0)
  %214 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %215 = load %struct.Input*, %struct.Input** %214, align 8, !tbaa !28
  call void @nish.Input.leave(%struct.Input* %215)
  %216 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %217 = load %struct.Input*, %struct.Input** %216, align 8, !tbaa !28
  %218 = load i32, i32* %x.addr, align 4
  %219 = load i32, i32* %each.addr, align 4
  %220 = mul nsw i32 %219, 4
  %221 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %218, i32 %220)
  %222 = extractvalue { i32, i1 } %221, 0
  %223 = extractvalue { i32, i1 } %221, 1
  br i1 %223, label %ovf.fail, label %ovf.ok.40

ovf.ok.40:
  %224 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %222, i32 1)
  %225 = extractvalue { i32, i1 } %224, 0
  %226 = extractvalue { i32, i1 } %224, 1
  br i1 %226, label %ovf.fail, label %ovf.ok.41

ovf.ok.41:
  %227 = sitofp i32 %225 to double
  %228 = load i32, i32* %y.addr, align 4
  %229 = sitofp i32 %228 to double
  call void @nish.Input.pointer(%struct.Input* %217, double %227, double %229, i32 3, i32 0, i32 1)
  %230 = load i32, i32* %x.addr, align 4
  %231 = load i32, i32* %each.addr, align 4
  %232 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %231, i32 9)
  %233 = extractvalue { i32, i1 } %232, 0
  %234 = extractvalue { i32, i1 } %232, 1
  br i1 %234, label %ovf.fail, label %ovf.ok.42

ovf.ok.42:
  %235 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %230, i32 %233)
  %236 = extractvalue { i32, i1 } %235, 0
  %237 = extractvalue { i32, i1 } %235, 1
  br i1 %237, label %ovf.fail, label %ovf.ok.43

ovf.ok.43:
  %238 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %236, i32 1)
  %239 = extractvalue { i32, i1 } %238, 0
  %240 = extractvalue { i32, i1 } %238, 1
  br i1 %240, label %ovf.fail, label %ovf.ok.44

ovf.ok.44:
  %241 = load i32, i32* %y.addr, align 4
  call void @World.mouse(%struct.World* %w, i32 4, i32 %239, i32 %241, i32 0)
  %242 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [42 x i8] }* @.str.151 to i8*), %struct.TextInput* %242, i8* bitcast ({ i64, [17 x i8] }* @.str.152 to i8*))
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ], [ 0, %ovf.ok.3 ], [ 0, %ovf.ok.4 ], [ 0, %ovf.ok.5 ], [ 0, %ovf.ok.6 ], [ 0, %ovf.ok.7 ], [ 0, %ovf.ok.8 ], [ 0, %ovf.ok.9 ], [ 2, %ovf.ok.10 ], [ 0, %ovf.ok.11 ], [ 0, %ovf.ok.12 ], [ 2, %ovf.ok.13 ], [ 0, %ovf.ok.14 ], [ 0, %ovf.ok.15 ], [ 0, %ovf.ok.16 ], [ 2, %ovf.ok.17 ], [ 0, %ovf.ok.18 ], [ 0, %ovf.ok.19 ], [ 2, %ovf.ok.20 ], [ 0, %ovf.ok.21 ], [ 0, %ovf.ok.22 ], [ 2, %ovf.ok.23 ], [ 0, %ovf.ok.24 ], [ 0, %ovf.ok.25 ], [ 0, %ovf.ok.26 ], [ 0, %ovf.ok.27 ], [ 0, %ovf.ok.28 ], [ 2, %ovf.ok.29 ], [ 0, %ovf.ok.30 ], [ 0, %ovf.ok.31 ], [ 0, %ovf.ok.32 ], [ 0, %ovf.ok.33 ], [ 2, %ovf.ok.34 ], [ 0, %ovf.ok.35 ], [ 0, %ovf.ok.36 ], [ 0, %ovf.ok.37 ], [ 0, %ovf.ok.38 ], [ 0, %ovf.ok.39 ], [ 0, %ovf.ok.40 ], [ 2, %ovf.ok.41 ], [ 0, %ovf.ok.42 ], [ 0, %ovf.ok.43 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @passing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i32 0, i32 200)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.131 to i8*), i32 100, i32 200)
  store %struct.TextInput* %1, %struct.TextInput** %g.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  call void @World.key(%struct.World* %w, i32 10, i32 0)
  %3 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %4 = load %struct.Suite*, %struct.Suite** %3, align 8, !tbaa !4
  %5 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %6 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %5, i32 0, i32 0
  %7 = load %struct.UiNode*, %struct.UiNode** %6, align 8, !tbaa !24
  %8 = call %struct.NodeStates* @nish.UiNode.states(%struct.UiNode* %7)
  %9 = getelementptr inbounds %struct.NodeStates, %struct.NodeStates* %8, i32 0, i32 2
  %10 = load %struct.Signal$bool*, %struct.Signal$bool** %9, align 8, !tbaa !33
  %11 = call i1 @nish.Signal$bool.get(%struct.Signal$bool* %10)
  %12 = call i1 @nish.Suite.ok(%struct.Suite* %4, i8* bitcast ({ i64, [27 x i8] }* @.str.153 to i8*), i1 %11)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.154 to i8*))
  %13 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [18 x i8] }* @.str.155 to i8*), %struct.TextInput* %13, i8* bitcast ({ i64, [4 x i8] }* @.str.156 to i8*))
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.157 to i8*), %struct.TextInput* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.158 to i8*))
  ret void
}

define hidden noundef zeroext i1 @updatePassed(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PASSED, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %2 = bitcast i8* %1 to %struct.Store$$Passed**
  %3 = getelementptr inbounds %struct.Store$$Passed*, %struct.Store$$Passed** %2, i64 0
  %4 = load %struct.Store$$Passed*, %struct.Store$$Passed** %3, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %5 = icmp eq %struct.Store$$Passed* %4, null
  br i1 %5, label %nullish.default, label %chain.next

chain.next:
  %6 = call i1 @nish.Store$$Passed.update(%struct.Store$$Passed* %4, i32 %n)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i1 [ %6, %chain.next ], [ false, %nullish.default ]
  ret i1 %7
}

define hidden void @countPassed(%struct.Passed* noundef nonnull align 8 dereferenceable(4) nocapture %p) #0 {
entry:
  %0 = getelementptr inbounds %struct.Passed, %struct.Passed* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !35
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %0, align 4, !tbaa !35
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @upAndDown(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %passed.addr = alloca %struct.Passed*, align 8
  %store.addr = alloca %struct.Store$$Passed*, align 8
  %one.addr = alloca %struct.TextInput*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !5
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !27
  store %struct.Rt* %3, %struct.Rt** %rt.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 4)
  %5 = bitcast i8* %4 to %struct.Passed*
  %6 = getelementptr inbounds %struct.Passed, %struct.Passed* %5, i32 0, i32 0
  store i32 0, i32* %6, align 4, !tbaa !35
  store %struct.Passed* %5, %struct.Passed** %passed.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 96)
  %8 = bitcast i8* %7 to %struct.Store$$Passed*
  %9 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call i32 @nish.Rt.addStore(%struct.Rt* %10, i32 1)
  call void @nish.Store$$Passed.constructor(%struct.Store$$Passed* %8, %struct.Rt* %9, i32 %11)
  store %struct.Store$$Passed* %8, %struct.Store$$Passed** %store.addr, align 8
  %12 = load %struct.Store$$Passed*, %struct.Store$$Passed** %store.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_PASSED, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %15 = bitcast i8* %14 to %struct.Store$$Passed**
  %16 = getelementptr inbounds %struct.Store$$Passed*, %struct.Store$$Passed** %15, i64 0
  store %struct.Store$$Passed* %12, %struct.Store$$Passed** %16, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %17 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 3
  %18 = load %struct.UiNode*, %struct.UiNode** %17, align 8, !tbaa !36
  %19 = load %struct.Store$$Passed*, %struct.Store$$Passed** %store.addr, align 8
  %20 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %21 = call %struct.Handler* @nish.Store$$Passed.handler(%struct.Store$$Passed* %19, %struct.Passed* %20, i32 1)
  %22 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %18, %struct.Handler* %21)
  %23 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [4 x i8] }* @.str.159 to i8*), i32 0, i32 200)
  store %struct.TextInput* %23, %struct.TextInput** %one.addr, align 8
  %24 = load %struct.TextInput*, %struct.TextInput** %one.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %24)
  %25 = load %struct.TextInput*, %struct.TextInput** %one.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %25, i32 1, i32 1)
  call void @World.key(%struct.World* %w, i32 2, i32 0)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  call void @World.key(%struct.World* %w, i32 28, i32 0)
  call void @World.key(%struct.World* %w, i32 29, i32 0)
  %26 = load %struct.TextInput*, %struct.TextInput** %one.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [50 x i8] }* @.str.160 to i8*), %struct.TextInput* %26, i8* bitcast ({ i64, [5 x i8] }* @.str.161 to i8*))
  %27 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %28 = load %struct.Suite*, %struct.Suite** %27, align 8, !tbaa !4
  %29 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %30 = getelementptr inbounds %struct.Passed, %struct.Passed* %29, i32 0, i32 0
  %31 = load i32, i32* %30, align 4, !tbaa !35
  %32 = call i1 @nish.Suite.eqI32(%struct.Suite* %28, i8* bitcast ({ i64, [31 x i8] }* @.str.162 to i8*), i32 %31, i32 4)
  %33 = call %struct.Font* @fixture()
  store %struct.Font* %33, %struct.Font** %font.addr, align 8
  %34 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %35 = icmp eq %struct.Font* %34, null
  br i1 %35, label %if.then, label %if.end

if.then:
  %36 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %37 = load %struct.Suite*, %struct.Suite** %36, align 8, !tbaa !4
  %38 = call i1 @nish.Suite.fail(%struct.Suite* %37, i8* bitcast ({ i64, [14 x i8] }* @.str.163 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.164 to i8*))
  ret void

if.end:
  %39 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %40 = load %struct.Ui*, %struct.Ui** %39, align 8, !tbaa !5
  %41 = call i8* @nish_alloc_struct(i64 32)
  %42 = bitcast i8* %41 to %struct.Face*
  %43 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %42, %struct.Font* %43)
  call void @nish.Ui.font(%struct.Ui* %40, %struct.Face* %42)
  %44 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [20 x i8] }* @.str.165 to i8*), i32 100, i32 200)
  %45 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %44)
  store %struct.TextInput* %45, %struct.TextInput** %f.addr, align 8
  %46 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %47 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %46, i32 0, i32 0
  %48 = load %struct.UiNode*, %struct.UiNode** %47, align 8, !tbaa !24
  %49 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %50 = call double @nish.TextInput.lineHigh(%struct.TextInput* %49)
  %51 = fmul double 0x4008000000000000, %50
  %52 = call i32 @llvm.fptosi.sat.i32.f64(double %51)
  %53 = call %struct.UiNode* @nish.UiNode.height(%struct.UiNode* %48, i32 %52)
  %54 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %54)
  %55 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %55, i32 1, i32 1)
  call void @World.draw(%struct.World* %w)
  %56 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %57 = getelementptr inbounds %struct.Passed, %struct.Passed* %56, i32 0, i32 0
  store i32 0, i32* %57, align 4, !tbaa !35
  call void @World.key(%struct.World* %w, i32 29, i32 0)
  %58 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [39 x i8] }* @.str.166 to i8*), %struct.TextInput* %58, i8* bitcast ({ i64, [21 x i8] }* @.str.167 to i8*))
  call void @World.key(%struct.World* %w, i32 29, i32 1)
  %59 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [50 x i8] }* @.str.168 to i8*), %struct.TextInput* %59, i8* bitcast ({ i64, [22 x i8] }* @.str.169 to i8*))
  call void @World.key(%struct.World* %w, i32 28, i32 0)
  %60 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [25 x i8] }* @.str.170 to i8*), %struct.TextInput* %60, i8* bitcast ({ i64, [21 x i8] }* @.str.167 to i8*))
  call void @World.key(%struct.World* %w, i32 28, i32 0)
  call void @World.key(%struct.World* %w, i32 2, i32 0)
  %61 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [39 x i8] }* @.str.171 to i8*), %struct.TextInput* %61, i8* bitcast ({ i64, [21 x i8] }* @.str.172 to i8*))
  %62 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %63 = load %struct.Suite*, %struct.Suite** %62, align 8, !tbaa !4
  %64 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %65 = getelementptr inbounds %struct.Passed, %struct.Passed* %64, i32 0, i32 0
  %66 = load i32, i32* %65, align 4, !tbaa !35
  %67 = call i1 @nish.Suite.eqI32(%struct.Suite* %63, i8* bitcast ({ i64, [33 x i8] }* @.str.173 to i8*), i32 %66, i32 0)
  call void @World.key(%struct.World* %w, i32 2, i32 0)
  %68 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %69 = load %struct.Suite*, %struct.Suite** %68, align 8, !tbaa !4
  %70 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %71 = getelementptr inbounds %struct.Passed, %struct.Passed* %70, i32 0, i32 0
  %72 = load i32, i32* %71, align 4, !tbaa !35
  %73 = call i1 @nish.Suite.eqI32(%struct.Suite* %69, i8* bitcast ({ i64, [26 x i8] }* @.str.174 to i8*), i32 %72, i32 1)
  %74 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %74, i32 17, i32 17)
  call void @World.draw(%struct.World* %w)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  %75 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [38 x i8] }* @.str.175 to i8*), %struct.TextInput* %75, i8* bitcast ({ i64, [21 x i8] }* @.str.176 to i8*))
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  %76 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %77 = load %struct.Suite*, %struct.Suite** %76, align 8, !tbaa !4
  %78 = load %struct.Passed*, %struct.Passed** %passed.addr, align 8
  %79 = getelementptr inbounds %struct.Passed, %struct.Passed* %78, i32 0, i32 0
  %80 = load i32, i32* %79, align 4, !tbaa !35
  %81 = call i1 @nish.Suite.eqI32(%struct.Suite* %77, i8* bitcast ({ i64, [28 x i8] }* @.str.177 to i8*), i32 %80, i32 2)
  ret void
}

define internal void @longRun(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 400)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %1)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 300
  br i1 %3, label %for.body, label %for.end

for.body:
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  br label %for.inc

for.inc:
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %4, 1
  store i32 %5, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %6 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %7 = load %struct.Suite*, %struct.Suite** %6, align 8, !tbaa !4
  %8 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %9 = call i1 @nish.TextInput.undo(%struct.TextInput* %8)
  %10 = call i1 @nish.Suite.ok(%struct.Suite* %7, i8* bitcast ({ i64, [39 x i8] }* @.str.178 to i8*), i1 %9)
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %12 = load %struct.Suite*, %struct.Suite** %11, align 8, !tbaa !4
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %14 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %13, i32 0, i32 7
  %15 = load %struct.Text*, %struct.Text** %14, align 8, !tbaa !23
  %16 = getelementptr inbounds %struct.Text, %struct.Text* %15, i32 0, i32 0
  %17 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %16, align 8, !tbaa !38
  %18 = call %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* %17)
  %19 = getelementptr inbounds %struct.TextBuf, %struct.TextBuf* %18, i32 0, i32 1
  %20 = load i32, i32* %19, align 4, !tbaa !40
  %21 = call i1 @nish.Suite.eqI32(%struct.Suite* %12, i8* bitcast ({ i64, [46 x i8] }* @.str.179 to i8*), i32 %20, i32 256)
  %22 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %23 = load %struct.Suite*, %struct.Suite** %22, align 8, !tbaa !4
  %24 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %25 = call i1 @nish.TextInput.undo(%struct.TextInput* %24)
  %26 = call i1 @nish.Suite.ok(%struct.Suite* %23, i8* bitcast ({ i64, [25 x i8] }* @.str.180 to i8*), i1 %25)
  %27 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [20 x i8] }* @.str.181 to i8*), %struct.TextInput* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret void
}

define internal void @bounding(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 400)
  %1 = call %struct.TextInput* @nish.TextInput.undoBytes(%struct.TextInput* %0, i32 128)
  store %struct.TextInput* %1, %struct.TextInput** %f.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.182 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.183 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.184 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.185 to i8*))
  %3 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %4 = load %struct.Suite*, %struct.Suite** %3, align 8, !tbaa !4
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %6 = call i1 @nish.TextInput.undo(%struct.TextInput* %5)
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %8 = call i1 @nish.TextInput.undo(%struct.TextInput* %7)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  %10 = call i1 @nish.Suite.ok(%struct.Suite* %4, i8* bitcast ({ i64, [43 x i8] }* @.str.186 to i8*), i1 %9)
  %11 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [21 x i8] }* @.str.187 to i8*), %struct.TextInput* %11, i8* bitcast ({ i64, [10 x i8] }* @.str.188 to i8*))
  %12 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %13 = load %struct.Suite*, %struct.Suite** %12, align 8, !tbaa !4
  %14 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %15 = call i1 @nish.TextInput.undo(%struct.TextInput* %14)
  %16 = xor i1 %15, true
  %17 = call i1 @nish.Suite.ok(%struct.Suite* %13, i8* bitcast ({ i64, [29 x i8] }* @.str.189 to i8*), i1 %16)
  %18 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %19 = call i1 @nish.TextInput.insert(%struct.TextInput* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.190 to i8*))
  %20 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %21 = call i1 @nish.TextInput.insert(%struct.TextInput* %20, i8* bitcast ({ i64, [101 x i8] }* @.str.191 to i8*))
  %22 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %23 = load %struct.Suite*, %struct.Suite** %22, align 8, !tbaa !4
  %24 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %25 = call i1 @nish.TextInput.undo(%struct.TextInput* %24)
  %26 = xor i1 %25, true
  %27 = call i1 @nish.Suite.ok(%struct.Suite* %23, i8* bitcast ({ i64, [51 x i8] }* @.str.192 to i8*), i1 %26)
  %28 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %29 = call i1 @nish.TextInput.insert(%struct.TextInput* %28, i8* bitcast ({ i64, [5 x i8] }* @.str.182 to i8*))
  %30 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %31 = call i1 @nish.TextInput.insert(%struct.TextInput* %30, i8* bitcast ({ i64, [71 x i8] }* @.str.193 to i8*))
  %32 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %33 = load %struct.Suite*, %struct.Suite** %32, align 8, !tbaa !4
  %34 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %35 = call i1 @nish.TextInput.undo(%struct.TextInput* %34)
  %36 = call i1 @nish.Suite.ok(%struct.Suite* %33, i8* bitcast ({ i64, [37 x i8] }* @.str.194 to i8*), i1 %35)
  %37 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %38 = load %struct.Suite*, %struct.Suite** %37, align 8, !tbaa !4
  %39 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %40 = call i1 @nish.TextInput.undo(%struct.TextInput* %39)
  %41 = xor i1 %40, true
  %42 = call i1 @nish.Suite.ok(%struct.Suite* %38, i8* bitcast ({ i64, [27 x i8] }* @.str.195 to i8*), i1 %41)
  %43 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %44 = call i1 @nish.TextInput.insert(%struct.TextInput* %43, i8* bitcast ({ i64, [5 x i8] }* @.str.196 to i8*))
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  call void @World.key(%struct.World* %w, i32 11, i32 0)
  %45 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %46 = load %struct.Suite*, %struct.Suite** %45, align 8, !tbaa !4
  %47 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %48 = call i1 @nish.TextInput.undo(%struct.TextInput* %47)
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %46, i8* bitcast ({ i64, [38 x i8] }* @.str.197 to i8*), i1 %48)
  %50 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %51 = load %struct.Suite*, %struct.Suite** %50, align 8, !tbaa !4
  %52 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %53 = call i1 @nish.TextInput.undo(%struct.TextInput* %52)
  %54 = xor i1 %53, true
  %55 = call i1 @nish.Suite.ok(%struct.Suite* %51, i8* bitcast ({ i64, [36 x i8] }* @.str.198 to i8*), i1 %54)
  %56 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %57 = call i1 @nish.TextInput.insert(%struct.TextInput* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %58 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %59 = call %struct.TextInput* @nish.TextInput.undoBytes(%struct.TextInput* %58, i32 0)
  %60 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %61 = load %struct.Suite*, %struct.Suite** %60, align 8, !tbaa !4
  %62 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %63 = call i1 @nish.TextInput.undo(%struct.TextInput* %62)
  %64 = xor i1 %63, true
  %65 = call i1 @nish.Suite.ok(%struct.Suite* %61, i8* bitcast ({ i64, [29 x i8] }* @.str.199 to i8*), i1 %64)
  %66 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %67 = call i1 @nish.TextInput.insert(%struct.TextInput* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.131 to i8*))
  %68 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %69 = load %struct.Suite*, %struct.Suite** %68, align 8, !tbaa !4
  %70 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %71 = call i1 @nish.TextInput.undo(%struct.TextInput* %70)
  %72 = xor i1 %71, true
  %73 = call i1 @nish.Suite.ok(%struct.Suite* %69, i8* bitcast ({ i64, [14 x i8] }* @.str.200 to i8*), i1 %72)
  %74 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [11 x i8] }* @.str.201 to i8*), i32 30, i32 400)
  store %struct.TextInput* %74, %struct.TextInput** %g.addr, align 8
  %75 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %75)
  call void @World.key(%struct.World* %w, i32 26, i32 0)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.182 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.183 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.184 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [5 x i8] }* @.str.185 to i8*))
  %76 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %77 = load %struct.Suite*, %struct.Suite** %76, align 8, !tbaa !4
  %78 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %79 = call i1 @nish.TextInput.undo(%struct.TextInput* %78)
  br i1 %79, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %80 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %81 = call i1 @nish.TextInput.undo(%struct.TextInput* %80)
  br label %land.end.3

land.end.3:
  %82 = phi i1 [ false, %land.end ], [ %81, %land.rhs.3 ]
  br i1 %82, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %83 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %84 = call i1 @nish.TextInput.undo(%struct.TextInput* %83)
  br label %land.end.2

land.end.2:
  %85 = phi i1 [ false, %land.end.3 ], [ %84, %land.rhs.2 ]
  br i1 %85, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %86 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %87 = call i1 @nish.TextInput.undo(%struct.TextInput* %86)
  br label %land.end.1

land.end.1:
  %88 = phi i1 [ false, %land.end.2 ], [ %87, %land.rhs.1 ]
  %89 = call i1 @nish.Suite.ok(%struct.Suite* %77, i8* bitcast ({ i64, [26 x i8] }* @.str.202 to i8*), i1 %88)
  %90 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %91 = call %struct.TextInput* @nish.TextInput.undoBytes(%struct.TextInput* %90, i32 128)
  %92 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %93 = load %struct.Suite*, %struct.Suite** %92, align 8, !tbaa !4
  %94 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %95 = call i1 @nish.TextInput.redo(%struct.TextInput* %94)
  %96 = xor i1 %95, true
  %97 = call i1 @nish.Suite.ok(%struct.Suite* %93, i8* bitcast ({ i64, [58 x i8] }* @.str.203 to i8*), i1 %96)
  %98 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.204 to i8*), %struct.TextInput* %98, i8* bitcast ({ i64, [12 x i8] }* @.str.205 to i8*))
  ret void
}

define internal void @writing(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %g.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [6 x i8] }* @.str.206 to i8*), i32 0, i32 400)
  store %struct.TextInput* %0, %struct.TextInput** %f.addr, align 8
  %1 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %2 = load %struct.Ui*, %struct.Ui** %1, align 8, !tbaa !5
  %3 = getelementptr inbounds %struct.Ui, %struct.Ui* %2, i32 0, i32 0
  %4 = load %struct.Rt*, %struct.Rt** %3, align 8, !tbaa !27
  store %struct.Rt* %4, %struct.Rt** %rt.addr, align 8
  %5 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %5)
  %6 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %6)
  %7 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %8 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %7, i32 0, i32 7
  %9 = load %struct.Text*, %struct.Text** %8, align 8, !tbaa !23
  %10 = call i1 @nish.Text.set(%struct.Text* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %11 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %12 = load %struct.Suite*, %struct.Suite** %11, align 8, !tbaa !4
  %13 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %14 = call i1 @nish.TextInput.insert(%struct.TextInput* %13, i8* bitcast ({ i64, [4 x i8] }* @.str.208 to i8*))
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %12, i8* bitcast ({ i64, [49 x i8] }* @.str.207 to i8*), i1 %14)
  %16 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %16)
  call void @World.draw(%struct.World* %w)
  %17 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [20 x i8] }* @.str.209 to i8*), %struct.TextInput* %17, i8* bitcast ({ i64, [5 x i8] }* @.str.210 to i8*))
  %18 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %18, i32 2, i32 2)
  call void @World.draw(%struct.World* %w)
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %19)
  %20 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %21 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %20, i32 0, i32 7
  %22 = load %struct.Text*, %struct.Text** %21, align 8, !tbaa !23
  %23 = call i1 @nish.Text.set(%struct.Text* %22, i8* bitcast ({ i64, [4 x i8] }* @.str.211 to i8*))
  %24 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %25 = load %struct.Suite*, %struct.Suite** %24, align 8, !tbaa !4
  %26 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %27 = call i1 @nish.TextInput.insert(%struct.TextInput* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.84 to i8*))
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %25, i8* bitcast ({ i64, [56 x i8] }* @.str.212 to i8*), i1 %27)
  %29 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %29)
  call void @World.draw(%struct.World* %w)
  %30 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [13 x i8] }* @.str.213 to i8*), %struct.TextInput* %30, i8* bitcast ({ i64, [6 x i8] }* @.str.214 to i8*))
  %31 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %32 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %31, i32 0, i32 7
  %33 = load %struct.Text*, %struct.Text** %32, align 8, !tbaa !23
  %34 = call i1 @nish.Text.set(%struct.Text* %33, i8* bitcast ({ i64, [4 x i8] }* @.str.215 to i8*))
  %35 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %36 = call i1 @nish.TextInput.insert(%struct.TextInput* %35, i8* bitcast ({ i64, [5 x i8] }* @.str.216 to i8*))
  call void @World.draw(%struct.World* %w)
  %37 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %38 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %37, i32 0, i32 7
  %39 = load %struct.Text*, %struct.Text** %38, align 8, !tbaa !23
  %40 = call i1 @nish.Text.dispose(%struct.Text* %39)
  %41 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %42 = load %struct.Suite*, %struct.Suite** %41, align 8, !tbaa !4
  %43 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %44 = call i1 @nish.TextInput.undo(%struct.TextInput* %43)
  %45 = xor i1 %44, true
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %42, i8* bitcast ({ i64, [42 x i8] }* @.str.217 to i8*), i1 %45)
  %47 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [6 x i8] }* @.str.206 to i8*), i32 100, i32 400)
  store %struct.TextInput* %47, %struct.TextInput** %g.addr, align 8
  %48 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %48)
  %49 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %50 = call i1 @nish.TextInput.insert(%struct.TextInput* %49, i8* bitcast ({ i64, [5 x i8] }* @.str.218 to i8*))
  %51 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %51)
  %52 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %53 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %52, i32 0, i32 2
  %54 = load %struct.Signal$i32*, %struct.Signal$i32** %53, align 8, !tbaa !41
  %55 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %54, i32 90)
  %56 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %57 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %56, i32 0, i32 3
  %58 = load %struct.Signal$i32*, %struct.Signal$i32** %57, align 8, !tbaa !42
  %59 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %58, i32 90)
  %60 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %61 = load %struct.Suite*, %struct.Suite** %60, align 8, !tbaa !4
  %62 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %63 = call i1 @nish.TextInput.insert(%struct.TextInput* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.220 to i8*))
  %64 = call i1 @nish.Suite.ok(%struct.Suite* %61, i8* bitcast ({ i64, [35 x i8] }* @.str.219 to i8*), i1 %63)
  %65 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %66 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %65, i32 0, i32 2
  %67 = load %struct.Signal$i32*, %struct.Signal$i32** %66, align 8, !tbaa !41
  %68 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %67, i32 -7)
  %69 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %70 = load %struct.Input*, %struct.Input** %69, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %70, i32 5, i32 0, i32 1, i32 1)
  %71 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %71)
  call void @World.draw(%struct.World* %w)
  %72 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.221 to i8*), %struct.TextInput* %72, i8* bitcast ({ i64, [13 x i8] }* @.str.222 to i8*))
  %73 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %74 = load %struct.Suite*, %struct.Suite** %73, align 8, !tbaa !4
  %75 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %76 = call i1 @nish.TextInput.undo(%struct.TextInput* %75)
  br i1 %76, label %land.rhs, label %land.end

land.rhs:
  %77 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %78 = call i1 @nish.TextInput.undo(%struct.TextInput* %77)
  br label %land.end

land.end:
  %79 = phi i1 [ false, %entry ], [ %78, %land.rhs ]
  %80 = call i1 @nish.Suite.ok(%struct.Suite* %74, i8* bitcast ({ i64, [30 x i8] }* @.str.223 to i8*), i1 %79)
  call void @World.draw(%struct.World* %w)
  %81 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [19 x i8] }* @.str.224 to i8*), %struct.TextInput* %81, i8* bitcast ({ i64, [7 x i8] }* @.str.225 to i8*))
  %82 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %83 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %82, i32 0, i32 7
  %84 = load %struct.Text*, %struct.Text** %83, align 8, !tbaa !23
  %85 = call i1 @nish.Text.set(%struct.Text* %84, i8* bitcast ({ i64, [4 x i8] }* @.str.211 to i8*))
  call void @World.draw(%struct.World* %w)
  %86 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %87 = call i1 @nish.TextInput.insert(%struct.TextInput* %86, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %88 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %88)
  %89 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %89, i32 0, i32 0)
  %90 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %91 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %90, i32 0, i32 2
  %92 = load %struct.Signal$i32*, %struct.Signal$i32** %91, align 8, !tbaa !41
  %93 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %92, i32 2)
  %94 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %95 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %94, i32 0, i32 3
  %96 = load %struct.Signal$i32*, %struct.Signal$i32** %95, align 8, !tbaa !42
  %97 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %96, i32 2)
  %98 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %99 = load %struct.Suite*, %struct.Suite** %98, align 8, !tbaa !4
  %100 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %101 = call i1 @nish.TextInput.insert(%struct.TextInput* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.84 to i8*))
  %102 = call i1 @nish.Suite.ok(%struct.Suite* %99, i8* bitcast ({ i64, [27 x i8] }* @.str.226 to i8*), i1 %101)
  %103 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %103)
  call void @World.draw(%struct.World* %w)
  %104 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [13 x i8] }* @.str.227 to i8*), %struct.TextInput* %104, i8* bitcast ({ i64, [6 x i8] }* @.str.214 to i8*))
  %105 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %105)
  %106 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %107 = call i1 @nish.TextInput.insert(%struct.TextInput* %106, i8* bitcast ({ i64, [3 x i8] }* @.str.228 to i8*))
  %108 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %109 = load %struct.Input*, %struct.Input** %108, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %109, i32 5, i32 0, i32 1, i32 1)
  %110 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %111 = load %struct.Input*, %struct.Input** %110, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %111, i32 1, i32 99, i32 4, i32 1)
  %112 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %113 = load %struct.Input*, %struct.Input** %112, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %113, i32 27, i32 0, i32 0, i32 1)
  %114 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %114)
  call void @World.draw(%struct.World* %w)
  %115 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %116 = load %struct.Suite*, %struct.Suite** %115, align 8, !tbaa !4
  %117 = call i64 @nish_arena_mark()
  %118 = call i8* @World.copied(%struct.World* %w)
  %119 = call i8* @nish_arena_keep(i64 %117, i8* %118)
  %120 = call i1 @nish.Suite.eqStr(%struct.Suite* %116, i8* bitcast ({ i64, [34 x i8] }* @.str.229 to i8*), i8* %119, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %121 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [34 x i8] }* @.str.230 to i8*), %struct.TextInput* %121, i8* bitcast ({ i64, [8 x i8] }* @.str.231 to i8*))
  %122 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %122, i32 0, i32 0)
  %123 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.begin(%struct.Rt* %123)
  %124 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  %125 = call i1 @nish.TextInput.insert(%struct.TextInput* %124, i8* bitcast ({ i64, [7 x i8] }* @.str.232 to i8*))
  %126 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 2
  %127 = load %struct.Input*, %struct.Input** %126, align 8, !tbaa !28
  call void @nish.Input.key(%struct.Input* %127, i32 27, i32 0, i32 0, i32 1)
  %128 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @nish.Rt.end(%struct.Rt* %128)
  call void @World.draw(%struct.World* %w)
  %129 = load %struct.TextInput*, %struct.TextInput** %g.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [44 x i8] }* @.str.233 to i8*), %struct.TextInput* %129, i8* bitcast ({ i64, [14 x i8] }* @.str.234 to i8*))
  ret void
}

define internal void @Outside.constructor(%struct.Outside* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(160) %ui) #1 {
entry:
  %0 = getelementptr inbounds %struct.Outside, %struct.Outside* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !44
  %1 = getelementptr inbounds %struct.Outside, %struct.Outside* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %1, align 8, !tbaa !45
  ret void
}

define hidden noundef zeroext i1 @updateOutside(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
entry:
  %store.addr = alloca %struct.Store$$Outside*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_OUTSIDE, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %2 = bitcast i8* %1 to %struct.Store$$Outside**
  %3 = getelementptr inbounds %struct.Store$$Outside*, %struct.Store$$Outside** %2, i64 0
  %4 = load %struct.Store$$Outside*, %struct.Store$$Outside** %3, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store %struct.Store$$Outside* %4, %struct.Store$$Outside** %store.addr, align 8
  %5 = load %struct.Store$$Outside*, %struct.Store$$Outside** %store.addr, align 8
  %6 = icmp ne %struct.Store$$Outside* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Store$$Outside*, %struct.Store$$Outside** %store.addr, align 8
  %8 = call i1 @nish.Store$$Outside.update(%struct.Store$$Outside* %7, i32 %n)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  ret i1 %9
}

define hidden void @hearOutside(%struct.Outside* noundef nonnull align 8 dereferenceable(16) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Outside, %struct.Outside* %o, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !44
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %0, align 4, !tbaa !44
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @spaces(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %ui.addr = alloca %struct.Ui*, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %store.addr = alloca %struct.Store$$Outside*, align 8
  %outside.addr = alloca %struct.Outside*, align 8
  %0 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 1
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !5
  store %struct.Ui* %1, %struct.Ui** %ui.addr, align 8
  %2 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i32 0, i32 200)
  store %struct.TextInput* %2, %struct.TextInput** %f.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 96)
  %4 = bitcast i8* %3 to %struct.Store$$Outside*
  %5 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %6 = getelementptr inbounds %struct.Ui, %struct.Ui* %5, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !27
  %8 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %9 = getelementptr inbounds %struct.Ui, %struct.Ui* %8, i32 0, i32 0
  %10 = load %struct.Rt*, %struct.Rt** %9, align 8, !tbaa !27
  %11 = call i32 @nish.Rt.addStore(%struct.Rt* %10, i32 2)
  call void @nish.Store$$Outside.constructor(%struct.Store$$Outside* %4, %struct.Rt* %7, i32 %11)
  store %struct.Store$$Outside* %4, %struct.Store$$Outside** %store.addr, align 8
  %12 = load %struct.Store$$Outside*, %struct.Store$$Outside** %store.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_OUTSIDE, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %15 = bitcast i8* %14 to %struct.Store$$Outside**
  %16 = getelementptr inbounds %struct.Store$$Outside*, %struct.Store$$Outside** %15, i64 0
  store %struct.Store$$Outside* %12, %struct.Store$$Outside** %16, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %17 = call i8* @nish_alloc_struct(i64 16)
  %18 = bitcast i8* %17 to %struct.Outside*
  %19 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @Outside.constructor(%struct.Outside* %18, %struct.Ui* %19)
  store %struct.Outside* %18, %struct.Outside** %outside.addr, align 8
  %20 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 3
  %21 = load %struct.UiNode*, %struct.UiNode** %20, align 8, !tbaa !36
  %22 = load %struct.Store$$Outside*, %struct.Store$$Outside** %store.addr, align 8
  %23 = load %struct.Outside*, %struct.Outside** %outside.addr, align 8
  %24 = call %struct.Handler* @nish.Store$$Outside.handler(%struct.Store$$Outside* %22, %struct.Outside* %23, i32 1)
  %25 = call %struct.UiNode* @nish.UiNode.onKey(%struct.UiNode* %21, %struct.Handler* %24)
  %26 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %26)
  call void @World.key(%struct.World* %w, i32 7, i32 0)
  call void @World.key(%struct.World* %w, i32 7, i32 1)
  %27 = or i32 4, 2
  call void @World.key(%struct.World* %w, i32 7, i32 %27)
  %28 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %29 = load %struct.Suite*, %struct.Suite** %28, align 8, !tbaa !4
  %30 = load %struct.Outside*, %struct.Outside** %outside.addr, align 8
  %31 = getelementptr inbounds %struct.Outside, %struct.Outside* %30, i32 0, i32 1
  %32 = load i32, i32* %31, align 4, !tbaa !44
  %33 = call i1 @nish.Suite.eqI32(%struct.Suite* %29, i8* bitcast ({ i64, [40 x i8] }* @.str.235 to i8*), i32 %32, i32 0)
  call void @World.key(%struct.World* %w, i32 7, i32 4)
  call void @World.key(%struct.World* %w, i32 7, i32 2)
  call void @World.key(%struct.World* %w, i32 7, i32 8)
  %34 = getelementptr inbounds %struct.World, %struct.World* %w, i32 0, i32 0
  %35 = load %struct.Suite*, %struct.Suite** %34, align 8, !tbaa !4
  %36 = load %struct.Outside*, %struct.Outside** %outside.addr, align 8
  %37 = getelementptr inbounds %struct.Outside, %struct.Outside* %36, i32 0, i32 1
  %38 = load i32, i32* %37, align 4, !tbaa !44
  %39 = call i1 @nish.Suite.eqI32(%struct.Suite* %35, i8* bitcast ({ i64, [44 x i8] }* @.str.236 to i8*), i32 %38, i32 3)
  %40 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [22 x i8] }* @.str.237 to i8*), %struct.TextInput* %40, i8* bitcast ({ i64, [3 x i8] }* @.str.158 to i8*))
  ret void
}

define internal void @password(%struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  %f.addr = alloca %struct.TextInput*, align 8
  %0 = call %struct.TextInput* @World.field(%struct.World* %w, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 400)
  %1 = call %struct.TextInput* @nish.TextInput.password(%struct.TextInput* %0)
  store %struct.TextInput* %1, %struct.TextInput** %f.addr, align 8
  %2 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %w, %struct.TextInput* %2)
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [9 x i8] }* @.str.238 to i8*))
  call void @World.type(%struct.World* %w, i8* bitcast ({ i64, [6 x i8] }* @.str.239 to i8*))
  call void @World.ctrl(%struct.World* %w, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*))
  %3 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.is(%struct.World* %w, i8* bitcast ({ i64, [53 x i8] }* @.str.240 to i8*), %struct.TextInput* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  ret void
}

define internal void @tall(%struct.Suite* noundef nonnull align 8 dereferenceable(32) %t) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %ui.addr = alloca %struct.Ui*, align 8
  %w.addr = alloca %struct.World*, align 8
  %World.obj = alloca %struct.World, align 8
  %f.addr = alloca %struct.TextInput*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = call %struct.Font* @fixture()
  store %struct.Font* %0, %struct.Font** %font.addr, align 8
  %1 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %2 = icmp eq %struct.Font* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = call i1 @nish.Suite.fail(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.98 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.99 to i8*))
  ret void

if.end:
  %4 = call i8* @nish_alloc_struct(i64 288)
  %5 = bitcast i8* %4 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %5)
  %6 = call %struct.Ui* @nish.makeUi(%struct.Rt* %5)
  store %struct.Ui* %6, %struct.Ui** %ui.addr, align 8
  %7 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %8 = call i8* @nish_alloc_struct(i64 32)
  %9 = bitcast i8* %8 to %struct.Face*
  %10 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %9, %struct.Font* %10)
  call void @nish.Ui.font(%struct.Ui* %7, %struct.Face* %9)
  %11 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %t, %struct.Ui* %11)
  store %struct.World* %World.obj, %struct.World** %w.addr, align 8
  %12 = load %struct.World*, %struct.World** %w.addr, align 8
  %13 = call %struct.TextInput* @World.field(%struct.World* %12, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 0, i32 400)
  %14 = call %struct.TextInput* @nish.TextInput.multiline(%struct.TextInput* %13)
  store %struct.TextInput* %14, %struct.TextInput** %f.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 70000, i64* %17, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 70000, i64* %18, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %19 = call i8* @nish_alloc_struct(i64 70000)
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  store %struct.nish_array* %16, %struct.nish_array** %bytes.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %21 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %26 = load i32, i32* %i.addr, align 4
  %27 = trunc i64 %23 to i32
  %28 = icmp slt i32 %26, %27
  br i1 %28, label %for.body, label %for.end

for.body:
  %29 = load i32, i32* %i.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = bitcast i8* %25 to i8*
  %32 = getelementptr inbounds i8, i8* %31, i64 %30
  store i8 10, i8* %32, align 1, !alias.scope !10, !noalias !9, !tbaa !47
  br label %for.inc

for.inc:
  %33 = load i32, i32* %i.addr, align 4
  %34 = add nsw i32 %33, 1
  store i32 %34, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %35 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %36 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %35, i32 0, i32 7
  %37 = load %struct.Text*, %struct.Text** %36, align 8, !tbaa !23
  %38 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %42 = trunc i64 %41 to i32
  %43 = sext i32 %42 to i64
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %46 = getelementptr inbounds i8, i8* %45, i64 0
  %47 = sub i64 %43, 0
  %48 = call i8* @nish_str_new(i8* %46, i64 %47)
  %49 = call i1 @nish.Text.set(%struct.Text* %37, i8* %48)
  %50 = load %struct.World*, %struct.World** %w.addr, align 8
  %51 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @World.focus(%struct.World* %50, %struct.TextInput* %51)
  %52 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  call void @nish.TextInput.select(%struct.TextInput* %52, i32 0, i32 70000)
  %53 = load %struct.World*, %struct.World** %w.addr, align 8
  call void @World.draw(%struct.World* %53)
  %54 = load %struct.World*, %struct.World** %w.addr, align 8
  %55 = getelementptr inbounds %struct.World, %struct.World* %54, i32 0, i32 0
  %56 = load %struct.Suite*, %struct.Suite** %55, align 8, !tbaa !4
  %57 = load %struct.TextInput*, %struct.TextInput** %f.addr, align 8
  %58 = getelementptr inbounds %struct.TextInput, %struct.TextInput* %57, i32 0, i32 13
  %59 = load %struct.UiNode*, %struct.UiNode** %58, align 8, !tbaa !48
  %60 = call double @nish.UiNode.h(%struct.UiNode* %59)
  %61 = fcmp ogt double %60, 0x412E848000000000
  %62 = call i1 @nish.Suite.ok(%struct.Suite* %56, i8* bitcast ({ i64, [57 x i8] }* @.str.241 to i8*), i1 %61)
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
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [19 x i8] }* @.str.242 to i8*))
  store %struct.Suite* %1, %struct.Suite** %t.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 288)
  %4 = bitcast i8* %3 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %4)
  %5 = call %struct.Ui* @nish.makeUi(%struct.Rt* %4)
  call void @World.constructor(%struct.World* %World.obj, %struct.Suite* %2, %struct.Ui* %5)
  call void @typing(%struct.World* %World.obj)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 288)
  %8 = bitcast i8* %7 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %8)
  %9 = call %struct.Ui* @nish.makeUi(%struct.Rt* %8)
  call void @World.constructor(%struct.World* %World.obj.1, %struct.Suite* %6, %struct.Ui* %9)
  call void @words(%struct.World* %World.obj.1)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 288)
  %12 = bitcast i8* %11 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %12)
  %13 = call %struct.Ui* @nish.makeUi(%struct.Rt* %12)
  call void @World.constructor(%struct.World* %World.obj.2, %struct.Suite* %10, %struct.Ui* %13)
  call void @selecting(%struct.World* %World.obj.2)
  %14 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 288)
  %16 = bitcast i8* %15 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %16)
  %17 = call %struct.Ui* @nish.makeUi(%struct.Rt* %16)
  call void @World.constructor(%struct.World* %World.obj.3, %struct.Suite* %14, %struct.Ui* %17)
  call void @undoing(%struct.World* %World.obj.3)
  %18 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 288)
  %20 = bitcast i8* %19 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %20)
  %21 = call %struct.Ui* @nish.makeUi(%struct.Rt* %20)
  call void @World.constructor(%struct.World* %World.obj.4, %struct.Suite* %18, %struct.Ui* %21)
  call void @bounding(%struct.World* %World.obj.4)
  %22 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %23 = call i8* @nish_alloc_struct(i64 288)
  %24 = bitcast i8* %23 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %24)
  %25 = call %struct.Ui* @nish.makeUi(%struct.Rt* %24)
  call void @World.constructor(%struct.World* %World.obj.5, %struct.Suite* %22, %struct.Ui* %25)
  call void @writing(%struct.World* %World.obj.5)
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = call i8* @nish_alloc_struct(i64 288)
  %28 = bitcast i8* %27 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %28)
  %29 = call %struct.Ui* @nish.makeUi(%struct.Rt* %28)
  call void @World.constructor(%struct.World* %World.obj.6, %struct.Suite* %26, %struct.Ui* %29)
  call void @spaces(%struct.World* %World.obj.6)
  %30 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %31 = call i8* @nish_alloc_struct(i64 288)
  %32 = bitcast i8* %31 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %32)
  %33 = call %struct.Ui* @nish.makeUi(%struct.Rt* %32)
  call void @World.constructor(%struct.World* %World.obj.7, %struct.Suite* %30, %struct.Ui* %33)
  call void @password(%struct.World* %World.obj.7)
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @tall(%struct.Suite* %34)
  %35 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @lines(%struct.Suite* %35)
  %36 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %37 = call i8* @nish_alloc_struct(i64 288)
  %38 = bitcast i8* %37 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %38)
  %39 = call %struct.Ui* @nish.makeUi(%struct.Rt* %38)
  call void @World.constructor(%struct.World* %World.obj.8, %struct.Suite* %36, %struct.Ui* %39)
  call void @pointing(%struct.World* %World.obj.8)
  %40 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %41 = call i8* @nish_alloc_struct(i64 288)
  %42 = bitcast i8* %41 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %42)
  %43 = call %struct.Ui* @nish.makeUi(%struct.Rt* %42)
  call void @World.constructor(%struct.World* %World.obj.9, %struct.Suite* %40, %struct.Ui* %43)
  call void @passing(%struct.World* %World.obj.9)
  %44 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %45 = call i8* @nish_alloc_struct(i64 288)
  %46 = bitcast i8* %45 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %46)
  %47 = call %struct.Ui* @nish.makeUi(%struct.Rt* %46)
  call void @World.constructor(%struct.World* %World.obj.10, %struct.Suite* %44, %struct.Ui* %47)
  call void @upAndDown(%struct.World* %World.obj.10)
  %48 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %49 = call i8* @nish_alloc_struct(i64 288)
  %50 = bitcast i8* %49 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %50)
  %51 = call %struct.Ui* @nish.makeUi(%struct.Rt* %50)
  call void @World.constructor(%struct.World* %World.obj.11, %struct.Suite* %48, %struct.Ui* %51)
  call void @longRun(%struct.World* %World.obj.11)
  %52 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %53 = call i32 @nish.Suite.done(%struct.Suite* %52)
  ret i32 %53
}

define internal void @columns$arrow0(%struct.TextInput* noundef nonnull align 8 dereferenceable(264) nocapture %g, %struct.World* noundef nonnull readonly align 8 dereferenceable(32) nocapture %w) #0 {
entry:
  call void @nish.TextInput.select(%struct.TextInput* %g, i32 8, i32 8)
  call void @World.key(%struct.World* %w, i32 3, i32 0)
  ret void
}

define internal void @$ref.0.fr0.void.0({ i32, [2 x i64] } %$env) #0 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.TextInput*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.World*
  call void @columns$arrow0(%struct.TextInput* %1, %struct.World* %3)
  ret void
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

!llvm.module.flags = !{!49, !50, !51, !52, !53}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"World", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24}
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
!14 = !{!13, !11, i64 0}
!15 = !{!13, !11, i64 8}
!16 = !{!13, !12, i64 16}
!17 = !{!"element ptr", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"double", !1, i64 0}
!20 = !{!"i32", !1, i64 0}
!21 = !{!"i1", !1, i64 0}
!22 = !{!"TextInput", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !2, i64 72, !2, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !19, i64 144, !19, i64 152, !19, i64 160, !19, i64 168, !19, i64 176, !20, i64 184, !20, i64 188, !20, i64 192, !20, i64 196, !20, i64 200, !20, i64 204, !20, i64 208, !20, i64 212, !20, i64 216, !20, i64 220, !20, i64 224, !20, i64 228, !20, i64 232, !20, i64 236, !20, i64 240, !20, i64 244, !20, i64 248, !21, i64 252, !21, i64 253, !21, i64 254, !21, i64 255, !21, i64 256, !21, i64 257, !21, i64 258, !21, i64 259, !21, i64 260, !21, i64 261}
!23 = !{!22, !2, i64 56}
!24 = !{!22, !2, i64 0}
!25 = !{!22, !19, i64 176}
!26 = !{!"Ui", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !20, i64 64, !20, i64 68, !19, i64 72, !21, i64 80, !2, i64 88, !2, i64 96, !2, i64 104, !2, i64 112, !2, i64 120, !2, i64 128, !2, i64 136, !2, i64 144, !2, i64 152}
!27 = !{!26, !2, i64 0}
!28 = !{!3, !2, i64 16}
!29 = !{!22, !2, i64 8}
!30 = !{!"UiNode", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !2, i64 40, !2, i64 48, !2, i64 56, !2, i64 64, !19, i64 72, !20, i64 80, !20, i64 84, !2, i64 88, !2, i64 96, !20, i64 104, !20, i64 108, !20, i64 112, !20, i64 116, !20, i64 120, !20, i64 124, !20, i64 128, !20, i64 132, !20, i64 136, !19, i64 144, !19, i64 152, !20, i64 160, !20, i64 164, !20, i64 168, !20, i64 172, !21, i64 176, !21, i64 177, !21, i64 178, !21, i64 179, !21, i64 180, !21, i64 181}
!31 = !{!30, !20, i64 120}
!32 = !{!"NodeStates", !2, i64 0, !2, i64 8, !2, i64 16}
!33 = !{!32, !2, i64 16}
!34 = !{!"Passed", !20, i64 0}
!35 = !{!34, !20, i64 0}
!36 = !{!3, !2, i64 24}
!37 = !{!"Text", !2, i64 0, !20, i64 8}
!38 = !{!37, !2, i64 0}
!39 = !{!"TextBuf", !2, i64 0, !20, i64 8, !21, i64 12}
!40 = !{!39, !20, i64 8}
!41 = !{!22, !2, i64 16}
!42 = !{!22, !2, i64 24}
!43 = !{!"Outside", !2, i64 0, !20, i64 8}
!44 = !{!43, !20, i64 8}
!45 = !{!43, !2, i64 0}
!46 = !{!"element i8", !1, i64 0}
!47 = !{!46, !46, i64 0}
!48 = !{!22, !2, i64 104}
!49 = !{i32 8, !"cf-protection-branch", i32 1}
!50 = !{i32 8, !"cf-protection-return", i32 1}
!51 = !{i32 8, !"branch-target-enforcement", i32 1}
!52 = !{i32 8, !"sign-return-address", i32 1}
!53 = !{i32 4, !"probe-stack", !"inline-asm"}
