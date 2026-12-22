%struct.Graph = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode* }
%struct.Cx = type { %struct.Ui*, %struct.Signal$i32*, %struct.UiNode* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Text = type { %struct.Ref$$TextBuf* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Ui = type { %struct.Rt*, %struct.Dirty*, %struct.Store$$Binding$i32*, %struct.Store$$Binding$f64*, %struct.Store$$Binding$bool*, %struct.Store$$Binding$$TextBuf*, %struct.Ui* }
%struct.UiNode = type { %struct.Ui*, %struct.UiNode*, %struct.nish_array*, %struct.Handler*, i8*, %struct.TextBuf*, %struct.TextBuf*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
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
%struct.Bound = type { i32, %struct.Effect* }
%struct.Dirty = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$i32 = type { %struct.Rt*, i32, %struct.Cells$$Binding$i32$i32*, %struct.Cells$$Binding$i32$f64*, %struct.Cells$$Binding$i32$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$f64 = type { %struct.Rt*, i32, %struct.Cells$$Binding$f64$i32*, %struct.Cells$$Binding$f64$f64*, %struct.Cells$$Binding$f64$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$bool = type { %struct.Rt*, i32, %struct.Cells$$Binding$bool$i32*, %struct.Cells$$Binding$bool$f64*, %struct.Cells$$Binding$bool$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Store$$Binding$$TextBuf = type { %struct.Rt*, i32, %struct.Cells$$Binding$$TextBuf$i32*, %struct.Cells$$Binding$$TextBuf$f64*, %struct.Cells$$Binding$$TextBuf$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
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
%struct.Signal$f64 = type { %struct.Ref$f64* }
%struct.Signal$bool = type { %struct.Ref$bool* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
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
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"flex\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"font\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"color\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"fill\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"opacity\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"checked\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pressed\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"text\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a binding sets the value at once\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"writing what is there marks nothing\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an i32 length\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [77 x i8] } { i64 76, [77 x i8] c"gap:layout padding:layout width:layout height:layout flex:layout font:layout\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"reaches each node\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a colour\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"color:paint fill:paint\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"reaches both\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"an opacity\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"opacity:paint\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"reaches the node\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a boolean\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"checked:paint pressed:paint\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"reaches both looks\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" l\C3\B6ve\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"an edit of a text\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"text:layout\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"shows it\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ada l\C3\B6ve\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"and the node keeps its bytes after the text is gone\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a second binding of one property wins\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the first one is gone\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"the second follows, and so does another property\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a value set by hand holds\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"until what it follows changes\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"disposing the signal marks nothing\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and the value stays\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a third binding ends the second\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"a bound value past an end that counts as the present one marks nothing\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and asks for no frame\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a length ends at 0\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a size at -1 and an opacity at 1\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and at 0\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a font size ends at 0\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"binding the length that is there marks nothing\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"nor does the colour or the opacity\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor does the look\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and no frame is asked for\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a binding of each kind is made\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and so is a second\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"in the place of the first\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the first i32 is not followed\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor the first f64\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"nor the first boolean, for either look\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"nine\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"nor the first text\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"three\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the second of each is\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and for both looks\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the last one made is first\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one in the middle that ran goes first\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and so does one further on\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and none is lost\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"each graph still has its one Ui\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"setting by hand the text a binding shows marks nothing\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"another one is shown\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"and marks\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"n:layout\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"until the text changes\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"theirs\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"a ref of another graph is refused, and the chain goes on\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and sets nothing\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"so is one of an f64\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"of a boolean\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"mine\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and of a text\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a disposed ref is refused\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the first reason is the one kept\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and no refusal leaves a graph node\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the binding there was goes on\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the computed answers\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"and the binding made in it is refused\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"while the one before goes on\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"seven\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"other\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a computed text is shown\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"and stays when it is disposed in the batch that changes it\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a closed graph binds nothing, and constants still work\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kept\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"disposing the scope\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"new\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"ends its bindings\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the last values stay\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"ui_bind_refs\00" }, align 8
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
declare void @nish.Text.constructor(%struct.Text* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.splice(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Text.set(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Text.get(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Text.dispose(%struct.Text* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(56) %struct.Ui* @nish.makeUi(%struct.Rt* noundef nonnull align 8 dereferenceable(288)) #0
declare void @nish.Ui.constructor(%struct.Ui* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), %struct.Ui* noundef align 8) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.row(%struct.Ui* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.column(%struct.Ui* noundef nonnull align 8 dereferenceable(56)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.text(%struct.Ui* noundef nonnull align 8 dereferenceable(56), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.Ui.make(%struct.Ui* noundef nonnull align 8 dereferenceable(56), i1 noundef zeroext) #0
declare void @nish.UiNode.constructor(%struct.UiNode* noundef nonnull noalias align 8 dereferenceable(120) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(56), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.padding(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.width(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.height(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.flex(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.fontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.color(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.background(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.opacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), double noundef) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.checked(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.pressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i1 noundef zeroext) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.text(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.child(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.top(%struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #3
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.onClick(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Handler* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindPadding(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindFlex(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindI32(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.bindBool(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @nish.UiNode.refuse(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef) #2
declare noundef zeroext i1 @nish.UiNode.follows(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i1 noundef zeroext) #2
declare void @nish.UiNode.hold(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16), i1 noundef zeroext) #0
declare void @nish.UiNode.showBytes(%struct.UiNode* noundef nonnull align 8 dereferenceable(120), %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.UiNode.isFixed(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #1
declare noundef nonnull align 8 i8* @nish.UiNode.shown(%struct.UiNode* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Ui* noundef nonnull align 8 dereferenceable(56)) #2
declare noundef nonnull align 8 dereferenceable(120) %struct.UiNode* @Named.as(%struct.Named* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #2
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
declare void @Name.constructor(%struct.Name* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #2
declare void @nish.Bound.constructor(%struct.Bound* noundef nonnull noalias align 8 dereferenceable(16) nocapture, i32 noundef, %struct.Effect* noundef nonnull align 8 dereferenceable(16)) #2
declare void @nish.Dirty.constructor(%struct.Dirty* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #2
declare noundef zeroext i1 @nish.Dirty.content(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #0
declare noundef zeroext i1 @nish.Dirty.size(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #0
declare noundef zeroext i1 @nish.Dirty.paint(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120)) #2
declare void @nish.Dirty.ask(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare void @nish.Dirty.frame(%struct.Dirty* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.Dirty.layout(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Dirty.repaint(%struct.Dirty* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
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
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$$TextBuf$i32.make(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$i32.update(%struct.Cells$$Binding$$TextBuf$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$$TextBuf$f64.make(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$f64.update(%struct.Cells$$Binding$$TextBuf$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$$TextBuf$bool.make(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$$TextBuf* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$$TextBuf$bool.update(%struct.Cells$$Binding$$TextBuf$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$$TextBuf.constructor(%struct.Binding$$TextBuf* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$$TextBuf* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$bool$i32.make(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$i32.update(%struct.Cells$$Binding$bool$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$bool$f64.make(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$f64.update(%struct.Cells$$Binding$bool$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$bool$bool.make(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$bool* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$bool$bool.update(%struct.Cells$$Binding$bool$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$bool.constructor(%struct.Binding$bool* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$f64$i32.make(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$i32.update(%struct.Cells$$Binding$f64$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$f64$f64.make(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$f64.update(%struct.Cells$$Binding$f64$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$f64$bool.make(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$f64* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$f64$bool.update(%struct.Cells$$Binding$f64$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$f64.constructor(%struct.Binding$f64* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Binding$i32$i32.make(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$i32.update(%struct.Cells$$Binding$i32$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Binding$i32$f64.make(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$f64.update(%struct.Cells$$Binding$i32$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Binding$i32$bool.make(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Binding$i32* noundef nonnull align 8 dereferenceable(32), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Binding$i32$bool.update(%struct.Cells$$Binding$i32$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare void @nish.Binding$i32.constructor(%struct.Binding$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.UiNode* noundef nonnull align 8 dereferenceable(120), i32 noundef, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare void @nish.Signal$f64.constructor(%struct.Signal$f64* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$f64* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef double @nish.Signal$f64.get(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef double @nish.Signal$f64.peek(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$f64.set(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Signal$f64.dispose(%struct.Signal$f64* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare void @nish.Signal$bool.constructor(%struct.Signal$bool* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$bool* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef zeroext i1 @nish.Signal$bool.get(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef zeroext i1 @nish.Signal$bool.peek(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #1
declare noundef zeroext i1 @nish.Signal$bool.set(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Signal$bool.dispose(%struct.Signal$bool* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5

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
  %flex.addr = alloca %struct.UiNode*, align 8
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
  %44 = call %struct.UiNode* @nish.UiNode.bindFlex(%struct.UiNode* %40, %struct.Ref$i32* %43)
  %45 = call %struct.UiNode* @Named.as(%struct.Named* %38, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), %struct.UiNode* %44)
  store %struct.UiNode* %45, %struct.UiNode** %flex.addr, align 8
  %46 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %47 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %48 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %47)
  %49 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %50 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %49, i32 0, i32 0
  %51 = load %struct.Ref$i32*, %struct.Ref$i32** %50, align 8, !tbaa !15
  %52 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %48, %struct.Ref$i32* %51)
  %53 = call %struct.UiNode* @Named.as(%struct.Named* %46, i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), %struct.UiNode* %52)
  store %struct.UiNode* %53, %struct.UiNode** %font.addr, align 8
  %54 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %55 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %56 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %55)
  %57 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %58 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %57, i32 0, i32 0
  %59 = load %struct.Ref$i32*, %struct.Ref$i32** %58, align 8, !tbaa !15
  %60 = call %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* %56, %struct.Ref$i32* %59)
  %61 = call %struct.UiNode* @Named.as(%struct.Named* %54, i8* bitcast ({ i64, [6 x i8] }* @.str.10 to i8*), %struct.UiNode* %60)
  store %struct.UiNode* %61, %struct.UiNode** %color.addr, align 8
  %62 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %63 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %64 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %63)
  %65 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %66 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %65, i32 0, i32 0
  %67 = load %struct.Ref$i32*, %struct.Ref$i32** %66, align 8, !tbaa !15
  %68 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %64, %struct.Ref$i32* %67)
  %69 = call %struct.UiNode* @Named.as(%struct.Named* %62, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %struct.UiNode* %68)
  store %struct.UiNode* %69, %struct.UiNode** %fill.addr, align 8
  %70 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %71 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %72 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %71)
  %73 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %74 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %73, i32 0, i32 0
  %75 = load %struct.Ref$f64*, %struct.Ref$f64** %74, align 8, !tbaa !17
  %76 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %72, %struct.Ref$f64* %75)
  %77 = call %struct.UiNode* @Named.as(%struct.Named* %70, i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), %struct.UiNode* %76)
  store %struct.UiNode* %77, %struct.UiNode** %seen.addr, align 8
  %78 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %79 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %80 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %79)
  %81 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %82 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %81, i32 0, i32 0
  %83 = load %struct.Ref$bool*, %struct.Ref$bool** %82, align 8, !tbaa !19
  %84 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %80, %struct.Ref$bool* %83)
  %85 = call %struct.UiNode* @Named.as(%struct.Named* %78, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), %struct.UiNode* %84)
  store %struct.UiNode* %85, %struct.UiNode** %checked.addr, align 8
  %86 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %87 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %88 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %87)
  %89 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %90 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %89, i32 0, i32 0
  %91 = load %struct.Ref$bool*, %struct.Ref$bool** %90, align 8, !tbaa !19
  %92 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %88, %struct.Ref$bool* %91)
  %93 = call %struct.UiNode* @Named.as(%struct.Named* %86, i8* bitcast ({ i64, [8 x i8] }* @.str.14 to i8*), %struct.UiNode* %92)
  store %struct.UiNode* %93, %struct.UiNode** %pressed.addr, align 8
  %94 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %95 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %96 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %95, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %97 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %98 = getelementptr inbounds %struct.Text, %struct.Text* %97, i32 0, i32 0
  %99 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %98, align 8, !tbaa !21
  %100 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %96, %struct.Ref$$TextBuf* %99)
  %101 = call %struct.UiNode* @Named.as(%struct.Named* %94, i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), %struct.UiNode* %100)
  store %struct.UiNode* %101, %struct.UiNode** %text.addr, align 8
  %102 = load %struct.UiNode*, %struct.UiNode** %width.addr, align 8
  %103 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %102, i32 0, i32 13
  %104 = load i32, i32* %103, align 4, !tbaa !26
  %105 = icmp eq i32 %104, 1
  br i1 %105, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %106 = load %struct.UiNode*, %struct.UiNode** %seen.addr, align 8
  %107 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %106, i32 0, i32 8
  %108 = load double, double* %107, align 8, !tbaa !27
  %109 = fcmp oeq double %108, 0x3FE0000000000000
  br label %land.end.1

land.end.1:
  %110 = phi i1 [ false, %entry ], [ %109, %land.rhs.1 ]
  br i1 %110, label %land.rhs, label %land.end

land.rhs:
  %111 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %112 = call i64 @nish_arena_mark()
  %113 = call i8* @nish.UiNode.shown(%struct.UiNode* %111)
  %114 = call i8* @nish_arena_keep(i64 %112, i8* %113)
  %115 = call zeroext i1 @nish_str_eq(i8* %114, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  br label %land.end

land.end:
  %116 = phi i1 [ false, %land.end.1 ], [ %115, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.17 to i8*), i1 %116)
  %117 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %118 = call i8* @Named.frame(%struct.Named* %117)
  %119 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %120 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %119, i32 1)
  %121 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %122 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %121, i32 1)
  %123 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %124 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %123, double 0x3FE0000000000000)
  %125 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %126 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %125, i1 false)
  %127 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %128 = call i1 @nish.Text.set(%struct.Text* %127, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*))
  %129 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %130 = call i64 @nish_arena_mark()
  %131 = call i8* @Named.marked(%struct.Named* %129)
  %132 = call i8* @nish_arena_keep(i64 %130, i8* %131)
  call void @same(i8* bitcast ({ i64, [36 x i8] }* @.str.18 to i8*), i8* %132, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %133 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %134 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %133, i32 2)
  %135 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %136 = call i64 @nish_arena_mark()
  %137 = call i8* @Named.marked(%struct.Named* %135)
  %138 = call i8* @nish_arena_keep(i64 %136, i8* %137)
  call void @same(i8* bitcast ({ i64, [14 x i8] }* @.str.19 to i8*), i8* %138, i8* bitcast ({ i64, [77 x i8] }* @.str.20 to i8*))
  %139 = load %struct.UiNode*, %struct.UiNode** %height.addr, align 8
  %140 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %139, i32 0, i32 14
  %141 = load i32, i32* %140, align 4, !tbaa !28
  %142 = icmp eq i32 %141, 2
  br i1 %142, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %143 = load %struct.UiNode*, %struct.UiNode** %flex.addr, align 8
  %144 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %143, i32 0, i32 15
  %145 = load i32, i32* %144, align 4, !tbaa !29
  %146 = icmp eq i32 %145, 2
  br label %land.end.3

land.end.3:
  %147 = phi i1 [ false, %land.end ], [ %146, %land.rhs.3 ]
  br i1 %147, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %148 = load %struct.UiNode*, %struct.UiNode** %font.addr, align 8
  %149 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %148, i32 0, i32 16
  %150 = load i32, i32* %149, align 4, !tbaa !30
  %151 = icmp eq i32 %150, 2
  br label %land.end.2

land.end.2:
  %152 = phi i1 [ false, %land.end.3 ], [ %151, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.21 to i8*), i1 %152)
  %153 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %154 = call i8* @Named.frame(%struct.Named* %153)
  %155 = load %struct.Signal$i32*, %struct.Signal$i32** %ink.addr, align 8
  %156 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %155, i32 2)
  %157 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %158 = call i64 @nish_arena_mark()
  %159 = call i8* @Named.marked(%struct.Named* %157)
  %160 = call i8* @nish_arena_keep(i64 %158, i8* %159)
  call void @same(i8* bitcast ({ i64, [9 x i8] }* @.str.22 to i8*), i8* %160, i8* bitcast ({ i64, [23 x i8] }* @.str.23 to i8*))
  %161 = load %struct.UiNode*, %struct.UiNode** %color.addr, align 8
  %162 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %161, i32 0, i32 17
  %163 = load i32, i32* %162, align 4, !tbaa !31
  %164 = icmp eq i32 %163, 2
  br i1 %164, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %165 = load %struct.UiNode*, %struct.UiNode** %fill.addr, align 8
  %166 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %165, i32 0, i32 18
  %167 = load i32, i32* %166, align 4, !tbaa !32
  %168 = icmp eq i32 %167, 2
  br label %land.end.4

land.end.4:
  %169 = phi i1 [ false, %land.end.2 ], [ %168, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.24 to i8*), i1 %169)
  %170 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %171 = call i8* @Named.frame(%struct.Named* %170)
  %172 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %173 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %172, double 0x3FD0000000000000)
  %174 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %175 = call i64 @nish_arena_mark()
  %176 = call i8* @Named.marked(%struct.Named* %174)
  %177 = call i8* @nish_arena_keep(i64 %175, i8* %176)
  call void @same(i8* bitcast ({ i64, [11 x i8] }* @.str.25 to i8*), i8* %177, i8* bitcast ({ i64, [14 x i8] }* @.str.26 to i8*))
  %178 = load %struct.UiNode*, %struct.UiNode** %seen.addr, align 8
  %179 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %178, i32 0, i32 8
  %180 = load double, double* %179, align 8, !tbaa !27
  %181 = fcmp oeq double %180, 0x3FD0000000000000
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.27 to i8*), i1 %181)
  %182 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %183 = call i8* @Named.frame(%struct.Named* %182)
  %184 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %185 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %184, i1 true)
  %186 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %187 = call i64 @nish_arena_mark()
  %188 = call i8* @Named.marked(%struct.Named* %186)
  %189 = call i8* @nish_arena_keep(i64 %187, i8* %188)
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.28 to i8*), i8* %189, i8* bitcast ({ i64, [28 x i8] }* @.str.29 to i8*))
  %190 = load %struct.UiNode*, %struct.UiNode** %checked.addr, align 8
  %191 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %190, i32 0, i32 20
  %192 = load i1, i1* %191, align 1, !tbaa !33
  br i1 %192, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %193 = load %struct.UiNode*, %struct.UiNode** %pressed.addr, align 8
  %194 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %193, i32 0, i32 21
  %195 = load i1, i1* %194, align 1, !tbaa !34
  br label %land.end.5

land.end.5:
  %196 = phi i1 [ false, %land.end.4 ], [ %195, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.30 to i8*), i1 %196)
  %197 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %198 = call i8* @Named.frame(%struct.Named* %197)
  %199 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %200 = call i1 @nish.Text.splice(%struct.Text* %199, i32 3, i32 3, i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*))
  %201 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %202 = call i64 @nish_arena_mark()
  %203 = call i8* @Named.marked(%struct.Named* %201)
  %204 = call i8* @nish_arena_keep(i64 %202, i8* %203)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.32 to i8*), i8* %204, i8* bitcast ({ i64, [12 x i8] }* @.str.33 to i8*))
  %205 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %206 = call i64 @nish_arena_mark()
  %207 = call i8* @nish.UiNode.shown(%struct.UiNode* %205)
  %208 = call i8* @nish_arena_keep(i64 %206, i8* %207)
  %209 = call zeroext i1 @nish_str_eq(i8* %208, i8* bitcast ({ i64, [10 x i8] }* @.str.35 to i8*))
  call void @expect(i8* bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), i1 %209)
  %210 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %211 = call i1 @nish.Text.dispose(%struct.Text* %210)
  %212 = load %struct.UiNode*, %struct.UiNode** %text.addr, align 8
  %213 = call i64 @nish_arena_mark()
  %214 = call i8* @nish.UiNode.shown(%struct.UiNode* %212)
  %215 = call i8* @nish_arena_keep(i64 %213, i8* %214)
  %216 = call zeroext i1 @nish_str_eq(i8* %215, i8* bitcast ({ i64, [10 x i8] }* @.str.35 to i8*))
  call void @expect(i8* bitcast ({ i64, [52 x i8] }* @.str.36 to i8*), i1 %216)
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
  %20 = call %struct.UiNode* @Named.as(%struct.Named* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %19)
  store %struct.UiNode* %20, %struct.UiNode** %n.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %22 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %21, i32 0, i32 11
  %23 = load i32, i32* %22, align 4, !tbaa !35
  %24 = icmp eq i32 %23, 2
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %26 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %25, i32 0, i32 10
  %27 = load i32, i32* %26, align 4, !tbaa !36
  %28 = icmp eq i32 %27, 0
  br label %land.end

land.end:
  %29 = phi i1 [ false, %entry ], [ %28, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.38 to i8*), i1 %29)
  %30 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %31 = call i8* @Named.frame(%struct.Named* %30)
  %32 = load %struct.Signal$i32*, %struct.Signal$i32** %first.addr, align 8
  %33 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %32, i32 10)
  %34 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @Named.marked(%struct.Named* %34)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.39 to i8*), i8* %37, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %38 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %39 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %38, i32 20)
  %40 = load %struct.Signal$i32*, %struct.Signal$i32** %other.addr, align 8
  %41 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %40, i32 30)
  %42 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %43 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %42, i32 0, i32 11
  %44 = load i32, i32* %43, align 4, !tbaa !35
  %45 = icmp eq i32 %44, 20
  br i1 %45, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %46 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 12
  %48 = load i32, i32* %47, align 4, !tbaa !37
  %49 = icmp eq i32 %48, 30
  br label %land.end.1

land.end.1:
  %50 = phi i1 [ false, %land.end ], [ %49, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [49 x i8] }* @.str.40 to i8*), i1 %50)
  %51 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %52 = call i8* @Named.frame(%struct.Named* %51)
  %53 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %54 = call %struct.UiNode* @nish.UiNode.gap(%struct.UiNode* %53, i32 5)
  %55 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %56 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %55, i32 0, i32 11
  %57 = load i32, i32* %56, align 4, !tbaa !35
  %58 = icmp eq i32 %57, 5
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.41 to i8*), i1 %58)
  %59 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %60 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %59, i32 21)
  %61 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %62 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %61, i32 0, i32 11
  %63 = load i32, i32* %62, align 4, !tbaa !35
  %64 = icmp eq i32 %63, 21
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.42 to i8*), i1 %64)
  %65 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %66 = call i8* @Named.frame(%struct.Named* %65)
  %67 = load %struct.Signal$i32*, %struct.Signal$i32** %second.addr, align 8
  %68 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %67)
  %69 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @Named.marked(%struct.Named* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.43 to i8*), i8* %72, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %73 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %74 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %73, i32 0, i32 11
  %75 = load i32, i32* %74, align 4, !tbaa !35
  %76 = icmp eq i32 %75, 21
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.44 to i8*), i1 %76)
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
  %20 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %19, i32 0, i32 11
  %21 = load i32, i32* %20, align 4, !tbaa !35
  %22 = icmp eq i32 %21, 3
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.45 to i8*), i1 %22)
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
  %7 = call %struct.UiNode* @Named.as(%struct.Named* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %6)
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
  %22 = call %struct.UiNode* @nish.UiNode.bindFlex(%struct.UiNode* %18, %struct.Ref$i32* %21)
  %23 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %24 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %23, i32 0, i32 0
  %25 = load %struct.Ref$i32*, %struct.Ref$i32** %24, align 8, !tbaa !15
  %26 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %22, %struct.Ref$i32* %25)
  %27 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %28 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %27, i32 0, i32 0
  %29 = load %struct.Ref$i32*, %struct.Ref$i32** %28, align 8, !tbaa !15
  %30 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %26, %struct.Ref$i32* %29)
  %31 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %32 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %31, i32 0, i32 0
  %33 = load %struct.Ref$f64*, %struct.Ref$f64** %32, align 8, !tbaa !17
  %34 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %30, %struct.Ref$f64* %33)
  %35 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @Named.marked(%struct.Named* %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  call void @same(i8* bitcast ({ i64, [71 x i8] }* @.str.46 to i8*), i8* %38, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %39 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %40 = getelementptr inbounds %struct.Ui, %struct.Ui* %39, i32 0, i32 1
  %41 = load %struct.Dirty*, %struct.Dirty** %40, align 8, !tbaa !39
  %42 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %41, i32 0, i32 1
  %43 = load i1, i1* %42, align 1, !tbaa !41
  %44 = xor i1 %43, true
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.47 to i8*), i1 %44)
  %45 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %46 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %45, i32 0, i32 11
  %47 = load i32, i32* %46, align 4, !tbaa !35
  %48 = icmp eq i32 %47, 0
  br i1 %48, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %49 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %50 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %49, i32 0, i32 12
  %51 = load i32, i32* %50, align 4, !tbaa !37
  %52 = icmp eq i32 %51, 0
  br label %land.end.1

land.end.1:
  %53 = phi i1 [ false, %entry ], [ %52, %land.rhs.1 ]
  br i1 %53, label %land.rhs, label %land.end

land.rhs:
  %54 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %55 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %54, i32 0, i32 15
  %56 = load i32, i32* %55, align 4, !tbaa !29
  %57 = icmp eq i32 %56, 0
  br label %land.end

land.end:
  %58 = phi i1 [ false, %land.end.1 ], [ %57, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.48 to i8*), i1 %58)
  %59 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %60 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %59, i32 0, i32 13
  %61 = load i32, i32* %60, align 4, !tbaa !26
  %62 = icmp eq i32 %61, -1
  br i1 %62, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %63 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %64 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %63, i32 0, i32 14
  %65 = load i32, i32* %64, align 4, !tbaa !28
  %66 = icmp eq i32 %65, -1
  br label %land.end.3

land.end.3:
  %67 = phi i1 [ false, %land.end ], [ %66, %land.rhs.3 ]
  br i1 %67, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %68 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %69 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %68, i32 0, i32 8
  %70 = load double, double* %69, align 8, !tbaa !27
  %71 = fcmp oeq double %70, 0x3FF0000000000000
  br label %land.end.2

land.end.2:
  %72 = phi i1 [ false, %land.end.3 ], [ %71, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.49 to i8*), i1 %72)
  %73 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %74 = fneg double 0x3FF0000000000000
  %75 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %73, double %74)
  %76 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %77 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %76, i32 0, i32 8
  %78 = load double, double* %77, align 8, !tbaa !27
  %79 = fcmp oeq double %78, 0x0000000000000000
  call void @expect(i8* bitcast ({ i64, [9 x i8] }* @.str.50 to i8*), i1 %79)
  %80 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %81 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %82 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %81, i32 0, i32 0
  %83 = load %struct.Ref$i32*, %struct.Ref$i32** %82, align 8, !tbaa !15
  %84 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %80, %struct.Ref$i32* %83)
  %85 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %86 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %85, i32 0, i32 16
  %87 = load i32, i32* %86, align 4, !tbaa !30
  %88 = icmp eq i32 %87, 0
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.51 to i8*), i1 %88)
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
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %9)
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
  %22 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %23 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %22, i32 0, i32 0
  %24 = load %struct.Ref$i32*, %struct.Ref$i32** %23, align 8, !tbaa !15
  %25 = call %struct.UiNode* @nish.UiNode.bindFlex(%struct.UiNode* %21, %struct.Ref$i32* %24)
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %auto.addr, align 8
  %27 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %26, i32 0, i32 0
  %28 = load %struct.Ref$i32*, %struct.Ref$i32** %27, align 8, !tbaa !15
  %29 = call %struct.UiNode* @nish.UiNode.bindWidth(%struct.UiNode* %25, %struct.Ref$i32* %28)
  %30 = load %struct.Signal$i32*, %struct.Signal$i32** %auto.addr, align 8
  %31 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %30, i32 0, i32 0
  %32 = load %struct.Ref$i32*, %struct.Ref$i32** %31, align 8, !tbaa !15
  %33 = call %struct.UiNode* @nish.UiNode.bindHeight(%struct.UiNode* %29, %struct.Ref$i32* %32)
  %34 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %35 = load %struct.Signal$i32*, %struct.Signal$i32** %font.addr, align 8
  %36 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %35, i32 0, i32 0
  %37 = load %struct.Ref$i32*, %struct.Ref$i32** %36, align 8, !tbaa !15
  %38 = call %struct.UiNode* @nish.UiNode.bindFontSize(%struct.UiNode* %34, %struct.Ref$i32* %37)
  %39 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @Named.marked(%struct.Named* %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  call void @same(i8* bitcast ({ i64, [47 x i8] }* @.str.52 to i8*), i8* %42, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %43 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %44 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %45 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %44, i32 0, i32 0
  %46 = load %struct.Ref$i32*, %struct.Ref$i32** %45, align 8, !tbaa !15
  %47 = call %struct.UiNode* @nish.UiNode.bindColor(%struct.UiNode* %43, %struct.Ref$i32* %46)
  %48 = load %struct.Signal$i32*, %struct.Signal$i32** %zero.addr, align 8
  %49 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %48, i32 0, i32 0
  %50 = load %struct.Ref$i32*, %struct.Ref$i32** %49, align 8, !tbaa !15
  %51 = call %struct.UiNode* @nish.UiNode.bindBackground(%struct.UiNode* %47, %struct.Ref$i32* %50)
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %one.addr, align 8
  %53 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %52, i32 0, i32 0
  %54 = load %struct.Ref$f64*, %struct.Ref$f64** %53, align 8, !tbaa !17
  %55 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %51, %struct.Ref$f64* %54)
  %56 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @Named.marked(%struct.Named* %56)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.53 to i8*), i8* %59, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %60 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %61 = load %struct.Signal$bool*, %struct.Signal$bool** %off.addr, align 8
  %62 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %61, i32 0, i32 0
  %63 = load %struct.Ref$bool*, %struct.Ref$bool** %62, align 8, !tbaa !19
  %64 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %60, %struct.Ref$bool* %63)
  %65 = load %struct.Signal$bool*, %struct.Signal$bool** %off.addr, align 8
  %66 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %65, i32 0, i32 0
  %67 = load %struct.Ref$bool*, %struct.Ref$bool** %66, align 8, !tbaa !19
  %68 = call %struct.UiNode* @nish.UiNode.bindPressed(%struct.UiNode* %64, %struct.Ref$bool* %67)
  %69 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @Named.marked(%struct.Named* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.54 to i8*), i8* %72, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %73 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %74 = getelementptr inbounds %struct.Ui, %struct.Ui* %73, i32 0, i32 1
  %75 = load %struct.Dirty*, %struct.Dirty** %74, align 8, !tbaa !39
  %76 = getelementptr inbounds %struct.Dirty, %struct.Dirty* %75, i32 0, i32 1
  %77 = load i1, i1* %76, align 1, !tbaa !41
  %78 = xor i1 %77, true
  br i1 %78, label %land.rhs, label %land.end

land.rhs:
  %79 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %80 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %79, i32 0, i32 10
  %81 = load i32, i32* %80, align 4, !tbaa !36
  %82 = icmp eq i32 %81, 0
  br label %land.end

land.end:
  %83 = phi i1 [ false, %entry ], [ %82, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.55 to i8*), i1 %83)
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
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.56 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %5 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %6 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %7 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %6, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %8 = call %struct.UiNode* @Named.as(%struct.Named* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %7)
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
  %28 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %27, align 8, !tbaa !21
  %29 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %25, %struct.Ref$$TextBuf* %28)
  %30 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %31 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %30, i32 0, i32 10
  %32 = load i32, i32* %31, align 4, !tbaa !36
  %33 = icmp eq i32 %32, 0
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %34 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %35 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %34, i32 0, i32 7
  %36 = load %struct.nish_array*, %struct.nish_array** %35, align 8, !tbaa !42
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %39 = trunc i64 %38 to i32
  %40 = icmp eq i32 %39, 5
  br label %land.end

land.end:
  %41 = phi i1 [ false, %entry ], [ %40, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.57 to i8*), i1 %41)
  %42 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 2)
  store %struct.Signal$i32* %42, %struct.Signal$i32** %px2.addr, align 8
  %43 = call %struct.Signal$f64* @nish.signal$f64(%struct.Rt* %rt, double 0x3FD0000000000000)
  store %struct.Signal$f64* %43, %struct.Signal$f64** %alpha2.addr, align 8
  %44 = call %struct.Signal$bool* @nish.signal$bool(%struct.Rt* %rt, i1 false)
  store %struct.Signal$bool* %44, %struct.Signal$bool** %on2.addr, align 8
  call void @nish.Text.constructor(%struct.Text* %Text.obj.1, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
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
  %64 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %63, align 8, !tbaa !21
  %65 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %61, %struct.Ref$$TextBuf* %64)
  %66 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %67 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %66, i32 0, i32 10
  %68 = load i32, i32* %67, align 4, !tbaa !36
  %69 = icmp eq i32 %68, 0
  br i1 %69, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %70 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %71 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %70, i32 0, i32 8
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
  %79 = call zeroext i1 @nish_str_eq(i8* %78, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %land.end.2 ], [ %79, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.59 to i8*), i1 %80)
  %81 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %82 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %81, i32 0, i32 7
  %83 = load %struct.nish_array*, %struct.nish_array** %82, align 8, !tbaa !42
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %86 = trunc i64 %85 to i32
  %87 = icmp eq i32 %86, 5
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.60 to i8*), i1 %87)
  %88 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %89 = call i8* @Named.frame(%struct.Named* %88)
  %90 = load %struct.Signal$i32*, %struct.Signal$i32** %px.addr, align 8
  %91 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %90, i32 9)
  %92 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @Named.marked(%struct.Named* %92)
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.61 to i8*), i8* %95, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %96 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha.addr, align 8
  %97 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %96, double 0x3FE8000000000000)
  %98 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @Named.marked(%struct.Named* %98)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.62 to i8*), i8* %101, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %102 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %103 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %102, i1 true)
  %104 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %105 = call i64 @nish_arena_mark()
  %106 = call i8* @Named.marked(%struct.Named* %104)
  %107 = call i8* @nish_arena_keep(i64 %105, i8* %106)
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.63 to i8*), i8* %107, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %108 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %109 = call i1 @nish.Text.set(%struct.Text* %108, i8* bitcast ({ i64, [5 x i8] }* @.str.64 to i8*))
  %110 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %111 = call i64 @nish_arena_mark()
  %112 = call i8* @Named.marked(%struct.Named* %110)
  %113 = call i8* @nish_arena_keep(i64 %111, i8* %112)
  call void @same(i8* bitcast ({ i64, [19 x i8] }* @.str.65 to i8*), i8* %113, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %114 = load %struct.Signal$i32*, %struct.Signal$i32** %px2.addr, align 8
  %115 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %114, i32 3)
  %116 = load %struct.Signal$f64*, %struct.Signal$f64** %alpha2.addr, align 8
  %117 = call i1 @nish.Signal$f64.set(%struct.Signal$f64* %116, double 0x3FE8000000000000)
  %118 = load %struct.Signal$bool*, %struct.Signal$bool** %on2.addr, align 8
  %119 = call i1 @nish.Signal$bool.set(%struct.Signal$bool* %118, i1 true)
  %120 = load %struct.Text*, %struct.Text** %words2.addr, align 8
  %121 = call i1 @nish.Text.set(%struct.Text* %120, i8* bitcast ({ i64, [6 x i8] }* @.str.66 to i8*))
  %122 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %123 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %122, i32 0, i32 11
  %124 = load i32, i32* %123, align 4, !tbaa !35
  %125 = icmp eq i32 %124, 3
  br i1 %125, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %126 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %127 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %126, i32 0, i32 8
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
  %135 = call zeroext i1 @nish_str_eq(i8* %134, i8* bitcast ({ i64, [6 x i8] }* @.str.66 to i8*))
  br label %land.end.3

land.end.3:
  %136 = phi i1 [ false, %land.end.4 ], [ %135, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.67 to i8*), i1 %136)
  %137 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %138 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %137, i32 0, i32 20
  %139 = load i1, i1* %138, align 1, !tbaa !33
  br i1 %139, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %140 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %141 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %140, i32 0, i32 21
  %142 = load i1, i1* %141, align 1, !tbaa !34
  br label %land.end.5

land.end.5:
  %143 = phi i1 [ false, %land.end.3 ], [ %142, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.68 to i8*), i1 %143)
  ret void
}

define internal void @Graph.constructor(%struct.Graph* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %0 = call %struct.Ui* @nish.makeUi(%struct.Rt* %rt)
  %1 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  store %struct.Ui* %0, %struct.Ui** %1, align 8, !tbaa !45
  %2 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 1)
  %3 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 1
  store %struct.Signal$i32* %2, %struct.Signal$i32** %3, align 8, !tbaa !46
  %4 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  %5 = load %struct.Ui*, %struct.Ui** %4, align 8, !tbaa !45
  %6 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %5)
  %7 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 1
  %8 = load %struct.Signal$i32*, %struct.Signal$i32** %7, align 8, !tbaa !46
  %9 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %8, i32 0, i32 0
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %9, align 8, !tbaa !15
  %11 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %6, %struct.Ref$i32* %10)
  %12 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 2
  store %struct.UiNode* %11, %struct.UiNode** %12, align 8, !tbaa !47
  ret void
}

define internal noundef zeroext i1 @Graph.before(%struct.Graph* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this, %struct.Graph* noundef nonnull readonly align 8 dereferenceable(24) nocapture %g) #1 {
entry:
  %next.addr = alloca %struct.Ui*, align 8
  %0 = getelementptr inbounds %struct.Graph, %struct.Graph* %this, i32 0, i32 0
  %1 = load %struct.Ui*, %struct.Ui** %0, align 8, !tbaa !45
  %2 = getelementptr inbounds %struct.Ui, %struct.Ui* %1, i32 0, i32 6
  %3 = load %struct.Ui*, %struct.Ui** %2, align 8, !tbaa !48
  store %struct.Ui* %3, %struct.Ui** %next.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %next.addr, align 8
  %5 = icmp ne %struct.Ui* %4, null
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.Ui*, %struct.Ui** %next.addr, align 8
  %7 = getelementptr inbounds %struct.Graph, %struct.Graph* %g, i32 0, i32 0
  %8 = load %struct.Ui*, %struct.Ui** %7, align 8, !tbaa !45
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
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.69 to i8*), i1 %12)
  %13 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %14 = getelementptr inbounds %struct.Graph, %struct.Graph* %13, i32 0, i32 1
  %15 = load %struct.Signal$i32*, %struct.Signal$i32** %14, align 8, !tbaa !46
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
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.70 to i8*), i1 %23)
  %24 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %25 = getelementptr inbounds %struct.Graph, %struct.Graph* %24, i32 0, i32 1
  %26 = load %struct.Signal$i32*, %struct.Signal$i32** %25, align 8, !tbaa !46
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
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.71 to i8*), i1 %34)
  %35 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %36 = getelementptr inbounds %struct.Graph, %struct.Graph* %35, i32 0, i32 1
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %36, align 8, !tbaa !46
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 7)
  %39 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %40 = getelementptr inbounds %struct.Graph, %struct.Graph* %39, i32 0, i32 2
  %41 = load %struct.UiNode*, %struct.UiNode** %40, align 8, !tbaa !47
  %42 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %41, i32 0, i32 11
  %43 = load i32, i32* %42, align 4, !tbaa !35
  %44 = icmp eq i32 %43, 6
  br i1 %44, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %45 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %46 = getelementptr inbounds %struct.Graph, %struct.Graph* %45, i32 0, i32 2
  %47 = load %struct.UiNode*, %struct.UiNode** %46, align 8, !tbaa !47
  %48 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %47, i32 0, i32 11
  %49 = load i32, i32* %48, align 4, !tbaa !35
  %50 = icmp eq i32 %49, 5
  br label %land.end.4

land.end.4:
  %51 = phi i1 [ false, %land.end.2 ], [ %50, %land.rhs.4 ]
  br i1 %51, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %52 = load %struct.Graph*, %struct.Graph** %c.addr, align 8
  %53 = getelementptr inbounds %struct.Graph, %struct.Graph* %52, i32 0, i32 2
  %54 = load %struct.UiNode*, %struct.UiNode** %53, align 8, !tbaa !47
  %55 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %54, i32 0, i32 11
  %56 = load i32, i32* %55, align 4, !tbaa !35
  %57 = icmp eq i32 %56, 7
  br label %land.end.3

land.end.3:
  %58 = phi i1 [ false, %land.end.4 ], [ %57, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.72 to i8*), i1 %58)
  %59 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %60 = getelementptr inbounds %struct.Graph, %struct.Graph* %59, i32 0, i32 0
  %61 = load %struct.Ui*, %struct.Ui** %60, align 8, !tbaa !45
  %62 = getelementptr inbounds %struct.Ui, %struct.Ui* %61, i32 0, i32 0
  %63 = load %struct.Rt*, %struct.Rt** %62, align 8, !tbaa !49
  %64 = call %struct.Ui* @nish.makeUi(%struct.Rt* %63)
  %65 = load %struct.Graph*, %struct.Graph** %b.addr, align 8
  %66 = getelementptr inbounds %struct.Graph, %struct.Graph* %65, i32 0, i32 0
  %67 = load %struct.Ui*, %struct.Ui** %66, align 8, !tbaa !45
  %68 = icmp eq %struct.Ui* %64, %67
  br i1 %68, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %69 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %70 = getelementptr inbounds %struct.Graph, %struct.Graph* %69, i32 0, i32 0
  %71 = load %struct.Ui*, %struct.Ui** %70, align 8, !tbaa !45
  %72 = getelementptr inbounds %struct.Ui, %struct.Ui* %71, i32 0, i32 0
  %73 = load %struct.Rt*, %struct.Rt** %72, align 8, !tbaa !49
  %74 = call %struct.Ui* @nish.makeUi(%struct.Rt* %73)
  %75 = load %struct.Graph*, %struct.Graph** %a.addr, align 8
  %76 = getelementptr inbounds %struct.Graph, %struct.Graph* %75, i32 0, i32 0
  %77 = load %struct.Ui*, %struct.Ui** %76, align 8, !tbaa !45
  %78 = icmp eq %struct.Ui* %74, %77
  br label %land.end.5

land.end.5:
  %79 = phi i1 [ false, %land.end.3 ], [ %78, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.73 to i8*), i1 %79)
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
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [4 x i8] }* @.str.56 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %2 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %3 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %4 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %3, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %5 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %6 = getelementptr inbounds %struct.Text, %struct.Text* %5, i32 0, i32 0
  %7 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %6, align 8, !tbaa !21
  %8 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %4, %struct.Ref$$TextBuf* %7)
  %9 = call %struct.UiNode* @Named.as(%struct.Named* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %8)
  store %struct.UiNode* %9, %struct.UiNode** %n.addr, align 8
  %10 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %11 = call i8* @Named.frame(%struct.Named* %10)
  %12 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %13 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.56 to i8*))
  %14 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @Named.marked(%struct.Named* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  call void @same(i8* bitcast ({ i64, [55 x i8] }* @.str.74 to i8*), i8* %17, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %18 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %19 = call %struct.UiNode* @nish.UiNode.text(%struct.UiNode* %18, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  %20 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @nish.UiNode.shown(%struct.UiNode* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call zeroext i1 @nish_str_eq(i8* %23, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.75 to i8*), i1 %24)
  %25 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @Named.marked(%struct.Named* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.76 to i8*), i8* %28, i8* bitcast ({ i64, [9 x i8] }* @.str.77 to i8*))
  %29 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %30 = call i8* @Named.frame(%struct.Named* %29)
  %31 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %32 = call i1 @nish.Text.set(%struct.Text* %31, i8* bitcast ({ i64, [6 x i8] }* @.str.66 to i8*))
  %33 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @nish.UiNode.shown(%struct.UiNode* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call zeroext i1 @nish_str_eq(i8* %36, i8* bitcast ({ i64, [6 x i8] }* @.str.66 to i8*))
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.78 to i8*), i1 %37)
  ret void
}

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Ui* noundef nonnull align 8 dereferenceable(56) %ui, %struct.Signal$i32* noundef nonnull align 8 dereferenceable(8) %on) #2 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.UiNode* null, %struct.UiNode** %0, align 8, !tbaa !51
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Ui* %ui, %struct.Ui** %1, align 8, !tbaa !52
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.Signal$i32* %on, %struct.Signal$i32** %2, align 8, !tbaa !53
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
  %10 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %9)
  store %struct.UiNode* %10, %struct.UiNode** %n.addr, align 8
  %11 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %12 = call i8* @Named.frame(%struct.Named* %11)
  %13 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 9)
  store %struct.Signal$i32* %13, %struct.Signal$i32** %gone.addr, align 8
  %14 = load %struct.Signal$i32*, %struct.Signal$i32** %gone.addr, align 8
  %15 = call i1 @nish.Signal$i32.dispose(%struct.Signal$i32* %14)
  %16 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !tbaa !55
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !43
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
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %29, i8* bitcast ({ i64, [7 x i8] }* @.str.79 to i8*))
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
  %38 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %37, i32 0, i32 10
  %39 = load i32, i32* %38, align 4, !tbaa !36
  %40 = icmp eq i32 %39, 1
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load %struct.UiNode*, %struct.UiNode** %theirs.addr, align 8
  %42 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %41, i32 0, i32 12
  %43 = load i32, i32* %42, align 4, !tbaa !37
  %44 = icmp eq i32 %43, 3
  br label %land.end

land.end:
  %45 = phi i1 [ false, %entry ], [ %44, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [57 x i8] }* @.str.80 to i8*), i1 %45)
  %46 = load %struct.UiNode*, %struct.UiNode** %theirs.addr, align 8
  %47 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %46, i32 0, i32 11
  %48 = load i32, i32* %47, align 4, !tbaa !35
  %49 = icmp eq i32 %48, 0
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.81 to i8*), i1 %49)
  %50 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %51 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %50)
  %52 = load %struct.Signal$f64*, %struct.Signal$f64** %half.addr, align 8
  %53 = getelementptr inbounds %struct.Signal$f64, %struct.Signal$f64* %52, i32 0, i32 0
  %54 = load %struct.Ref$f64*, %struct.Ref$f64** %53, align 8, !tbaa !17
  %55 = call %struct.UiNode* @nish.UiNode.bindOpacity(%struct.UiNode* %51, %struct.Ref$f64* %54)
  store %struct.UiNode* %55, %struct.UiNode** %a.addr, align 8
  %56 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %57 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %56, i32 0, i32 10
  %58 = load i32, i32* %57, align 4, !tbaa !36
  %59 = icmp eq i32 %58, 1
  br i1 %59, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %60 = load %struct.UiNode*, %struct.UiNode** %a.addr, align 8
  %61 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %60, i32 0, i32 8
  %62 = load double, double* %61, align 8, !tbaa !27
  %63 = fcmp oeq double %62, 0x3FF0000000000000
  br label %land.end.1

land.end.1:
  %64 = phi i1 [ false, %land.end ], [ %63, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.82 to i8*), i1 %64)
  %65 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %66 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %65)
  %67 = load %struct.Signal$bool*, %struct.Signal$bool** %on.addr, align 8
  %68 = getelementptr inbounds %struct.Signal$bool, %struct.Signal$bool* %67, i32 0, i32 0
  %69 = load %struct.Ref$bool*, %struct.Ref$bool** %68, align 8, !tbaa !19
  %70 = call %struct.UiNode* @nish.UiNode.bindChecked(%struct.UiNode* %66, %struct.Ref$bool* %69)
  store %struct.UiNode* %70, %struct.UiNode** %b.addr, align 8
  %71 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %72 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %71, i32 0, i32 10
  %73 = load i32, i32* %72, align 4, !tbaa !36
  %74 = icmp eq i32 %73, 1
  br i1 %74, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %75 = load %struct.UiNode*, %struct.UiNode** %b.addr, align 8
  %76 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %75, i32 0, i32 20
  %77 = load i1, i1* %76, align 1, !tbaa !33
  %78 = xor i1 %77, true
  br label %land.end.2

land.end.2:
  %79 = phi i1 [ false, %land.end.1 ], [ %78, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.83 to i8*), i1 %79)
  %80 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %81 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %80, i8* bitcast ({ i64, [5 x i8] }* @.str.84 to i8*))
  %82 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %83 = getelementptr inbounds %struct.Text, %struct.Text* %82, i32 0, i32 0
  %84 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %83, align 8, !tbaa !21
  %85 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %81, %struct.Ref$$TextBuf* %84)
  store %struct.UiNode* %85, %struct.UiNode** %c.addr, align 8
  %86 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %87 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %86, i32 0, i32 10
  %88 = load i32, i32* %87, align 4, !tbaa !36
  %89 = icmp eq i32 %88, 1
  br i1 %89, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %90 = load %struct.UiNode*, %struct.UiNode** %c.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @nish.UiNode.shown(%struct.UiNode* %90)
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call zeroext i1 @nish_str_eq(i8* %93, i8* bitcast ({ i64, [5 x i8] }* @.str.84 to i8*))
  br label %land.end.3

land.end.3:
  %95 = phi i1 [ false, %land.end.2 ], [ %94, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.85 to i8*), i1 %95)
  %96 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %97 = load %struct.Signal$i32*, %struct.Signal$i32** %gone.addr, align 8
  %98 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %97, i32 0, i32 0
  %99 = load %struct.Ref$i32*, %struct.Ref$i32** %98, align 8, !tbaa !15
  %100 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %96, %struct.Ref$i32* %99)
  %101 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %102 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %101, i32 0, i32 10
  %103 = load i32, i32* %102, align 4, !tbaa !36
  %104 = icmp eq i32 %103, 1
  br i1 %104, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %105 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %106 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %105, i32 0, i32 11
  %107 = load i32, i32* %106, align 4, !tbaa !35
  %108 = icmp eq i32 %107, 8
  br label %land.end.4

land.end.4:
  %109 = phi i1 [ false, %land.end.3 ], [ %108, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.86 to i8*), i1 %109)
  %110 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %111 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %112 = call %struct.UiNode* @nish.UiNode.child(%struct.UiNode* %110, %struct.UiNode* %111)
  %113 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %114 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %113, i32 0, i32 10
  %115 = load i32, i32* %114, align 4, !tbaa !36
  %116 = icmp eq i32 %115, 1
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.87 to i8*), i1 %116)
  %117 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %118 = load %struct.nish_array*, %struct.nish_array** %117, align 8, !tbaa !55
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !43
  %121 = trunc i64 %120 to i32
  %122 = load i32, i32* %nodes.addr, align 4
  %123 = icmp eq i32 %121, %122
  call void @expect(i8* bitcast ({ i64, [35 x i8] }* @.str.88 to i8*), i1 %123)
  %124 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %125 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %124, i32 11)
  %126 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %127 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %126, i32 0, i32 11
  %128 = load i32, i32* %127, align 4, !tbaa !35
  %129 = icmp eq i32 %128, 11
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.89 to i8*), i1 %129)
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
  %1 = load %struct.UiNode*, %struct.UiNode** %0, align 8, !tbaa !51
  store %struct.UiNode* %1, %struct.UiNode** %n.addr, align 8
  %2 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %3 = icmp ne %struct.UiNode* %2, null
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %6 = load %struct.Signal$i32*, %struct.Signal$i32** %5, align 8, !tbaa !53
  %7 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %6, i32 0, i32 0
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !15
  %9 = call %struct.UiNode* @nish.UiNode.bindGap(%struct.UiNode* %4, %struct.Ref$i32* %8)
  br label %if.end

if.end:
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %11 = load %struct.Signal$i32*, %struct.Signal$i32** %10, align 8, !tbaa !53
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
  store %struct.UiNode* %21, %struct.UiNode** %22, align 8, !tbaa !51
  %23 = load %struct.Store$$Cx*, %struct.Store$$Cx** %store.addr, align 8
  %24 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %25 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %23, %struct.Cx* %24, i32 1)
  %26 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %25)
  %27 = icmp eq i32 %26, 7
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.90 to i8*), i1 %27)
  %28 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %29 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %28, i32 0, i32 10
  %30 = load i32, i32* %29, align 4, !tbaa !36
  %31 = icmp eq i32 %30, 2
  br i1 %31, label %land.rhs, label %land.end

land.rhs:
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 11
  %34 = load i32, i32* %33, align 4, !tbaa !35
  %35 = icmp eq i32 %34, 4
  br label %land.end

land.end:
  %36 = phi i1 [ false, %entry ], [ %35, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.91 to i8*), i1 %36)
  %37 = load %struct.Signal$i32*, %struct.Signal$i32** %before.addr, align 8
  %38 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %37, i32 6)
  %39 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %40 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %39, i32 0, i32 11
  %41 = load i32, i32* %40, align 4, !tbaa !35
  %42 = icmp eq i32 %41, 6
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.92 to i8*), i1 %42)
  ret void
}

define hidden void @say(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(24) nocapture %c, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !53
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 7
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.93 to i8*), %cond.true ], [ bitcast ({ i64, [6 x i8] }* @.str.94 to i8*), %cond.false ]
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
  %17 = load %struct.Ui*, %struct.Ui** %16, align 8, !tbaa !52
  %18 = call %struct.UiNode* @nish.Ui.text(%struct.Ui* %17, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %19 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %words.addr, align 8
  %20 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %18, %struct.Ref$$TextBuf* %19)
  store %struct.UiNode* %20, %struct.UiNode** %n.addr, align 8
  %21 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @nish.UiNode.shown(%struct.UiNode* %21)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call zeroext i1 @nish_str_eq(i8* %24, i8* bitcast ({ i64, [6 x i8] }* @.str.93 to i8*))
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.95 to i8*), i1 %25)
  call void @nish.Rt.begin(%struct.Rt* %rt)
  %26 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 1
  %28 = load %struct.Signal$i32*, %struct.Signal$i32** %27, align 8, !tbaa !53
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
  call void @same(i8* bitcast ({ i64, [59 x i8] }* @.str.96 to i8*), i8* %40, i8* bitcast ({ i64, [6 x i8] }* @.str.93 to i8*))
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
  %16 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %15, i32 0, i32 10
  %17 = load i32, i32* %16, align 4, !tbaa !36
  %18 = icmp eq i32 %17, 1
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %20 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %19, i32 0, i32 13
  %21 = load i32, i32* %20, align 4, !tbaa !26
  %22 = icmp eq i32 %21, 3
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [55 x i8] }* @.str.97 to i8*), i1 %23)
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
  call void @nish.Text.constructor(%struct.Text* %Text.obj, %struct.Rt* %rt, i8* bitcast ({ i64, [5 x i8] }* @.str.98 to i8*))
  store %struct.Text* %Text.obj, %struct.Text** %words.addr, align 8
  %3 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %4 = load %struct.Ui*, %struct.Ui** %ui.addr, align 8
  %5 = call %struct.UiNode* @nish.Ui.row(%struct.Ui* %4)
  %6 = call %struct.UiNode* @Named.as(%struct.Named* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), %struct.UiNode* %5)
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
  %16 = load %struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** %15, align 8, !tbaa !21
  %17 = call %struct.UiNode* @nish.UiNode.bindText(%struct.UiNode* %13, %struct.Ref$$TextBuf* %16)
  %18 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %19 = call i1 @nish.Scope.leave(%struct.Scope* %18)
  %20 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %21 = call i8* @Named.frame(%struct.Named* %20)
  %22 = load %struct.Scope*, %struct.Scope** %scope.addr, align 8
  %23 = call i1 @nish.Scope.dispose(%struct.Scope* %22)
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.99 to i8*), i1 %23)
  %24 = load %struct.Signal$i32*, %struct.Signal$i32** %gap.addr, align 8
  %25 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %24, i32 40)
  %26 = load %struct.Text*, %struct.Text** %words.addr, align 8
  %27 = call i1 @nish.Text.set(%struct.Text* %26, i8* bitcast ({ i64, [4 x i8] }* @.str.100 to i8*))
  %28 = load %struct.Named*, %struct.Named** %tree.addr, align 8
  %29 = call i64 @nish_arena_mark()
  %30 = call i8* @Named.marked(%struct.Named* %28)
  %31 = call i8* @nish_arena_keep(i64 %29, i8* %30)
  call void @same(i8* bitcast ({ i64, [18 x i8] }* @.str.101 to i8*), i8* %31, i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*))
  %32 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %33 = getelementptr inbounds %struct.UiNode, %struct.UiNode* %32, i32 0, i32 11
  %34 = load i32, i32* %33, align 4, !tbaa !35
  %35 = icmp eq i32 %34, 8
  br i1 %35, label %land.rhs, label %land.end

land.rhs:
  %36 = load %struct.UiNode*, %struct.UiNode** %n.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @nish.UiNode.shown(%struct.UiNode* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  %40 = call zeroext i1 @nish_str_eq(i8* %39, i8* bitcast ({ i64, [5 x i8] }* @.str.98 to i8*))
  br label %land.end

land.end:
  %41 = phi i1 [ false, %entry ], [ %40, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.102 to i8*), i1 %41)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [13 x i8] }* @.str.103 to i8*))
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
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!14 = !{!"Signal$i32", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{!"Signal$f64", !13, i64 0}
!17 = !{!16, !13, i64 0}
!18 = !{!"Signal$bool", !13, i64 0}
!19 = !{!18, !13, i64 0}
!20 = !{!"Text", !13, i64 0}
!21 = !{!20, !13, i64 0}
!22 = !{!"double", !6, i64 0}
!23 = !{!"i32", !6, i64 0}
!24 = !{!"i1", !6, i64 0}
!25 = !{!"UiNode", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !22, i64 64, !23, i64 72, !23, i64 76, !23, i64 80, !23, i64 84, !23, i64 88, !23, i64 92, !23, i64 96, !23, i64 100, !23, i64 104, !23, i64 108, !24, i64 112, !24, i64 113, !24, i64 114}
!26 = !{!25, !23, i64 88}
!27 = !{!25, !22, i64 64}
!28 = !{!25, !23, i64 92}
!29 = !{!25, !23, i64 96}
!30 = !{!25, !23, i64 100}
!31 = !{!25, !23, i64 104}
!32 = !{!25, !23, i64 108}
!33 = !{!25, !24, i64 113}
!34 = !{!25, !24, i64 114}
!35 = !{!25, !23, i64 80}
!36 = !{!25, !23, i64 76}
!37 = !{!25, !23, i64 84}
!38 = !{!"Ui", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48}
!39 = !{!38, !13, i64 8}
!40 = !{!"Dirty", !23, i64 0, !24, i64 4, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32}
!41 = !{!40, !24, i64 4}
!42 = !{!25, !13, i64 56}
!43 = !{!9, !7, i64 0}
!44 = !{!"Graph", !13, i64 0, !13, i64 8, !13, i64 16}
!45 = !{!44, !13, i64 0}
!46 = !{!44, !13, i64 8}
!47 = !{!44, !13, i64 16}
!48 = !{!38, !13, i64 48}
!49 = !{!38, !13, i64 0}
!50 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16}
!51 = !{!50, !13, i64 16}
!52 = !{!50, !13, i64 0}
!53 = !{!50, !13, i64 8}
!54 = !{!"Rt", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !13, i64 48, !13, i64 56, !13, i64 64, !13, i64 72, !13, i64 80, !13, i64 88, !13, i64 96, !13, i64 104, !13, i64 112, !13, i64 120, !13, i64 128, !13, i64 136, !13, i64 144, !13, i64 152, !13, i64 160, !13, i64 168, !13, i64 176, !13, i64 184, !13, i64 192, !13, i64 200, !13, i64 208, !13, i64 216, !13, i64 224, !23, i64 232, !23, i64 236, !23, i64 240, !23, i64 244, !23, i64 248, !23, i64 252, !23, i64 256, !23, i64 260, !23, i64 264, !23, i64 268, !23, i64 272, !23, i64 276, !24, i64 280, !24, i64 281}
!55 = !{!54, !13, i64 0}
!56 = !{i32 8, !"cf-protection-branch", i32 1}
!57 = !{i32 8, !"cf-protection-return", i32 1}
!58 = !{i32 8, !"branch-target-enforcement", i32 1}
!59 = !{i32 8, !"sign-return-address", i32 1}
!60 = !{i32 4, !"probe-stack", !"inline-asm"}
