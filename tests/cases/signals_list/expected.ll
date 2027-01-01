%struct.Row = type { i8* }
%struct.Drop = type { i8* }
%struct.Peek = type { %struct.ListSignal$$Row*, i8*, i1, i32 }
%struct.Maker = type { %struct.Store$$Cx*, %struct.Cx* }
%struct.Cx = type { %struct.Rt*, %struct.ListSignal$$Row*, %struct.ListSignal$str*, %struct.Signal$i32*, %struct.Ref$i32*, %struct.Ref$i32*, i32, i32, %struct.Ref$i32*, i1, i32, i32, i32, i32, i8* }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.ListSignal$$Row = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.nish_array*, %struct.nish_array*, i32, i1 }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.ListSignal$str = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.nish_array*, %struct.nish_array*, i32, i1 }
%struct.Store$$Cx = type { %struct.Rt*, i32, %struct.Cells$$Cx$i32*, %struct.Cells$$Cx$f64*, %struct.Cells$$Cx$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Cx$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Signal$i32 = type { %struct.Ref$i32* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_0_SUITE.data = global [1 x %struct.Suite*] zeroinitializer, align 16
@nish_storage_0_SUITE = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Suite*]* @nish_storage_0_SUITE.data to i8*) }, align 8
@nish_storage_0_APP.data = global [1 x %struct.Store$$Cx*] zeroinitializer, align 16
@nish_storage_0_APP = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.Store$$Cx*]* @nish_storage_0_APP.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"?\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty list\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"push adds at the end\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a1 b2 c3 d4\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"length and count\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"at out of range\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"stamp out of range\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the epoch starts at 0\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"set\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"A\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"C\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"D\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"set gives a new stamp\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"A5 b2 C6 D7\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"set of the same item\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"set of the same item gives a new stamp\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"A5 b8 C6 D7\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"set out of range\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"insert out of range\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"remove out of range\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a refused write moves nothing\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a refused write changes nothing\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"insert first\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"f\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"insert first moves the stamps\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"f5 a1 b2 c3 d4\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"insert in the middle\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"m\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"insert in the middle moves the stamps\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"f5 a1 m6 b2 c3 d4\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"insert takes the length\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"l\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"insert at the length\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"f5 a1 m6 b2 c3 d4 l7\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"remove first\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"remove first moves the stamps\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a1 m6 b2 c3 d4 l7\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"remove in the middle\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"remove in the middle moves the stamps\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a1 m6 c3 d4 l7\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"remove takes the last\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"remove last\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a1 m6 c3 d4\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a removed stamp is not given again\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a1 m6 c3 d4 n11\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"count follows\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"clear\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"clear of an empty list moves nothing\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"clear does not start the stamps again\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"z13\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"abcd\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"retain drops the first and the last\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ad\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"retain moves the stamps\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"b2 c3\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"retain moves the count\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"retain that keeps all\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a dropped stamp is not given again\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"b2 c3 e6\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"retain drops the middle\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"retain in the middle\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"b2 e6\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"retain drops all\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"be\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"retain asks each item once\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"keep reads the whole list\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"keep cannot write the list\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"the list after that\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c3\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the list takes writes again\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"keep disposes the list\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the drop is finished\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"d4\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and nothing after it\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"which keeps the item\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"one read each\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"at follows the list\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"stamp follows the list\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"epoch follows the list\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"log\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"dispose in keep\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"dispose frees the count too\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"its nodes go to the next signals\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"retain while an effect waits\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"an effect of keep can write the list\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"after the drop\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"log6 b2 c3 d4\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"retain that makes an effect\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"an effect made in keep runs at once and cannot write\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the list has the drop alone\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"b2 c3 d4\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"no other signals yet\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the drop finishes after dispose\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the drop leaves their new owner alone\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and a later write is refused\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the last stamps\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a2147483645 b2147483646 c2147483647\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the epoch has not moved\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"one write more\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"B\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the stamps start again\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a1 B4 c3\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the epoch moves\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"and go on\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a1 B4 c3 d5\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the epoch stays\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a drop at the end\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a drop starts them again too\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b1\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"with none given twice\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"b1 c3\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"push starts them again\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a1 b2 c3\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"push moves the epoch\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"insert at the end of the stamps\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"insert starts them again\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"c3 a1 b2\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"retain at the end of the stamps\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"retain starts them again\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"clear moves the epoch\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"clear starts them again\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c2\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a start below 0 is 0\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a1\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a computed over the list\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"it is kept\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"set runs what reads the list\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a1 B5 c3 d4\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"set does not run what reads the count\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"set makes the computed again\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"push runs both\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"an effect over the count and the version runs once\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a refused write runs nothing\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"many writes in a handler run a reader once\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and it sees the last\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"B9 d4 e6 e7\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a computed writes nothing\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the list is as it was\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ada\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"grace\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a list of strings\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a disposed count leaves the list\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"after dispose the strings stay\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"dispose\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"after dispose nothing is written\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"after dispose the items stay\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"after close nothing is written\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"after close the items stay\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"signals_list\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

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
declare noundef i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.Drop* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Row.retain$$Peek(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.Peek* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(8) %struct.Signal$i32* @nish.signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.ListSignal$$Row.retain$$Cx(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Row.retain$$Maker(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.Maker* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #0
declare void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare noundef align 8 %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.Row* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, %struct.Row* noundef nonnull align 8 dereferenceable(8)) #0
declare noundef zeroext i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$$Row.follow(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.ListSignal$$Row.writable(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #3
declare void @nish.ListSignal$$Row.move(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.ListSignal$$Row.cut(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Row.nextStamp(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$$Row.wrote(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare void @nish.ListSignal$str.constructor(%struct.ListSignal$str* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.ListSignal$str.length(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare noundef align 8 i8* @nish.ListSignal$str.at(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$str.stamp(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$str.epoch(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$str.push(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.ListSignal$str.set(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.ListSignal$str.insert(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.ListSignal$str.remove(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare void @nish.ListSignal$str.clear(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.ListSignal$str.dispose(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$str.follow(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.ListSignal$str.writable(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #3
declare void @nish.ListSignal$str.move(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.ListSignal$str.cut(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef i32 @nish.ListSignal$str.nextStamp(%struct.ListSignal$str* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.ListSignal$str.wrote(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.Store$$Cx.constructor(%struct.Store$$Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.node(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Cx.computedF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Store$$Cx.computedBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$$TextBuf* @nish.Store$$Cx.computedStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Store$$Cx.spareText(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Store$$Cx.act(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Cx.mine(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Store$$Cx.repoint(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxI32(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxF64(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxBool(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef zeroext i1 @nish.Store$$Cx.setCtxStr(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Cx* noundef nonnull align 8 dereferenceable(96)) #0
declare noundef zeroext i1 @nish.Store$$Cx.updateText(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Cx.update(%struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$i32* @nish.Cells$$Cx$i32.make(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$i32.update(%struct.Cells$$Cx$i32* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Cx$f64.make(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef, double noundef) #2
declare noundef zeroext i1 @nish.Cells$$Cx$f64.update(%struct.Cells$$Cx$f64* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$bool* @nish.Cells$$Cx$bool.make(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, i32 noundef, %struct.Cx* noundef nonnull align 8 dereferenceable(96), i32 noundef, i1 noundef zeroext) #2
declare noundef zeroext i1 @nish.Cells$$Cx$bool.update(%struct.Cells$$Cx$bool* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #0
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
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(16)) #2
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #0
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
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(288), i32 noundef) #2
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.Signal$i32.constructor(%struct.Signal$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture, %struct.Ref$i32* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Signal$i32.get(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noundef i32 @nish.Signal$i32.peek(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #3
declare noundef zeroext i1 @nish.Signal$i32.set(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Signal$i32.dispose(%struct.Signal$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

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

define internal noundef i32 @bump(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 1000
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

define internal void @Row.constructor(%struct.Row* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name) #2 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %this, i32 0, i32 0
  store i8* %name, i8** %0, align 8, !tbaa !15
  ret void
}

define internal noundef nonnull align 8 i8* @show(%struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture %list) #0 {
entry:
  %out.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %row.addr = alloca %struct.Row*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %list)
  %2 = icmp slt i32 %0, %1
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 1000
  br label %land.end

land.end:
  %5 = phi i1 [ false, %for.cond ], [ %4, %land.rhs ]
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %list, i32 %6)
  store %struct.Row* %7, %struct.Row** %row.addr, align 8
  %8 = load i8*, i8** %out.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), %cond.false ]
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  %13 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %14 = icmp eq %struct.Row* %13, null
  br i1 %14, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %15 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %16 = getelementptr inbounds %struct.Row, %struct.Row* %15, i32 0, i32 0
  %17 = load i8*, i8** %16, align 8, !tbaa !15
  br label %cond.end.1

cond.end.1:
  %18 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), %cond.true.1 ], [ %17, %cond.false.1 ]
  %19 = call i8* @nish_str_concat(i8* %12, i8* %18)
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* %list, i32 %20)
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %19, i8* %22)
  store i8* %23, i8** %out.addr, align 8
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = load i8*, i8** %out.addr, align 8
  ret i8* %26
}

define internal noundef nonnull align 8 i8* @word(%struct.ListSignal$str* noundef nonnull readonly align 8 dereferenceable(40) nocapture %list, i32 noundef %i) #0 {
entry:
  %s.addr = alloca i8*, align 8
  %0 = call i8* @nish.ListSignal$str.at(%struct.ListSignal$str* %list, i32 %i)
  store i8* %0, i8** %s.addr, align 8
  %1 = load i8*, i8** %s.addr, align 8
  %2 = icmp eq i8* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = load i8*, i8** %s.addr, align 8
  br label %cond.end

cond.end:
  %4 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), %cond.true ], [ %3, %cond.false ]
  ret i8* %4
}

define internal void @same(i8* noundef nonnull noalias readonly align 8 %name, %struct.ListSignal$$Row* noundef nonnull readonly align 8 dereferenceable(40) nocapture %list, i8* noundef nonnull noalias readonly align 8 %want) #0 {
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
  %8 = call i8* @show(%struct.ListSignal$$Row* %list)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %7, i8* %name, i8* %8, i8* %want)
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(40) %struct.ListSignal$$Row* @four(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.ListSignal$$Row*
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %1, %struct.Rt* %rt, i32 0)
  store %struct.ListSignal$$Row* %1, %struct.ListSignal$$Row** %list.addr, align 8
  %2 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 8)
  %4 = bitcast i8* %3 to %struct.Row*
  call void @Row.constructor(%struct.Row* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %2, %struct.Row* %4)
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Row*
  call void @Row.constructor(%struct.Row* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %5, %struct.Row* %7)
  %8 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = bitcast i8* %9 to %struct.Row*
  call void @Row.constructor(%struct.Row* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %8, %struct.Row* %10)
  %11 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = bitcast i8* %12 to %struct.Row*
  call void @Row.constructor(%struct.Row* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %11, %struct.Row* %13)
  %14 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  ret %struct.ListSignal$$Row* %14
}

define internal void @reads(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %empty.addr = alloca %struct.ListSignal$$Row*, align 8
  %ListSignal$$Row.obj = alloca %struct.ListSignal$$Row, align 8
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %ListSignal$$Row.obj, %struct.Rt* %rt, i32 0)
  store %struct.ListSignal$$Row* %ListSignal$$Row.obj, %struct.ListSignal$$Row** %empty.addr, align 8
  %0 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %empty.addr, align 8
  %1 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %0)
  %2 = icmp eq i32 %1, 0
  br i1 %2, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %3 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %empty.addr, align 8
  %4 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %3, i32 0, i32 0
  %5 = load %struct.Ref$i32*, %struct.Ref$i32** %4, align 8, !tbaa !19
  %6 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %5)
  %7 = icmp eq i32 %6, 0
  br label %land.end.2

land.end.2:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs.2 ]
  br i1 %8, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %9 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %empty.addr, align 8
  %10 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %9, i32 0)
  %11 = icmp eq %struct.Row* %10, null
  br label %land.end.1

land.end.1:
  %12 = phi i1 [ false, %land.end.2 ], [ %11, %land.rhs.1 ]
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %empty.addr, align 8
  %14 = call i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* %13, i32 0)
  %15 = icmp eq i32 %14, 0
  br label %land.end

land.end:
  %16 = phi i1 [ false, %land.end.1 ], [ %15, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.7 to i8*), i1 %16)
  %17 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %17, %struct.ListSignal$$Row** %list.addr, align 8
  %18 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.8 to i8*), %struct.ListSignal$$Row* %18, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*))
  %19 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %20 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %19)
  %21 = icmp eq i32 %20, 4
  br i1 %21, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %22 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %23 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %22, i32 0, i32 0
  %24 = load %struct.Ref$i32*, %struct.Ref$i32** %23, align 8, !tbaa !19
  %25 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %24)
  %26 = icmp eq i32 %25, 4
  br label %land.end.3

land.end.3:
  %27 = phi i1 [ false, %land.end ], [ %26, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.10 to i8*), i1 %27)
  %28 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %29 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %28, i32 -1)
  %30 = icmp eq %struct.Row* %29, null
  br i1 %30, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %31 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %32 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %31, i32 4)
  %33 = icmp eq %struct.Row* %32, null
  br label %land.end.4

land.end.4:
  %34 = phi i1 [ false, %land.end.3 ], [ %33, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.11 to i8*), i1 %34)
  %35 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %36 = call i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* %35, i32 -1)
  %37 = icmp eq i32 %36, 0
  br i1 %37, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %38 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %39 = call i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* %38, i32 4)
  %40 = icmp eq i32 %39, 0
  br label %land.end.5

land.end.5:
  %41 = phi i1 [ false, %land.end.4 ], [ %40, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [19 x i8] }* @.str.12 to i8*), i1 %41)
  %42 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %43 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %42)
  %44 = icmp eq i32 %43, 0
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.13 to i8*), i1 %44)
  ret void
}

define internal void @writes(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %row.addr = alloca %struct.Row*, align 8
  %before.addr = alloca i32, align 4
  %0 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %0, %struct.ListSignal$$Row** %list.addr, align 8
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Row*
  call void @Row.constructor(%struct.Row* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.15 to i8*))
  %4 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %1, i32 0, %struct.Row* %3)
  br i1 %4, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Row*
  call void @Row.constructor(%struct.Row* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %8 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %5, i32 2, %struct.Row* %7)
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = bitcast i8* %11 to %struct.Row*
  call void @Row.constructor(%struct.Row* %12, i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*))
  %13 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %10, i32 3, %struct.Row* %12)
  br label %land.end

land.end:
  %14 = phi i1 [ false, %land.end.1 ], [ %13, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [4 x i8] }* @.str.14 to i8*), i1 %14)
  %15 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.18 to i8*), %struct.ListSignal$$Row* %15, i8* bitcast ({ i64, [12 x i8] }* @.str.19 to i8*))
  %16 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %17 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %16, i32 1)
  store %struct.Row* %17, %struct.Row** %row.addr, align 8
  %18 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %19 = icmp ne %struct.Row* %18, null
  br i1 %19, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %20 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %21 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %22 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %20, i32 1, %struct.Row* %21)
  br label %land.end.2

land.end.2:
  %23 = phi i1 [ false, %land.end ], [ %22, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.20 to i8*), i1 %23)
  %24 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [39 x i8] }* @.str.21 to i8*), %struct.ListSignal$$Row* %24, i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*))
  %25 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %26 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %25, i32 0, i32 1
  %27 = load %struct.Ref$i32*, %struct.Ref$i32** %26, align 8, !tbaa !20
  %28 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %27)
  store i32 %28, i32* %before.addr, align 4
  %29 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %30 = call i8* @nish_alloc_struct(i64 8)
  %31 = bitcast i8* %30 to %struct.Row*
  call void @Row.constructor(%struct.Row* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %32 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %29, i32 -1, %struct.Row* %31)
  %33 = xor i1 %32, true
  br i1 %33, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %34 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %35 = call i8* @nish_alloc_struct(i64 8)
  %36 = bitcast i8* %35 to %struct.Row*
  call void @Row.constructor(%struct.Row* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %37 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %34, i32 4, %struct.Row* %36)
  %38 = xor i1 %37, true
  br label %land.end.3

land.end.3:
  %39 = phi i1 [ false, %land.end.2 ], [ %38, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.23 to i8*), i1 %39)
  %40 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %41 = call i8* @nish_alloc_struct(i64 8)
  %42 = bitcast i8* %41 to %struct.Row*
  call void @Row.constructor(%struct.Row* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %43 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %40, i32 -1, %struct.Row* %42)
  %44 = xor i1 %43, true
  br i1 %44, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %45 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %46 = call i8* @nish_alloc_struct(i64 8)
  %47 = bitcast i8* %46 to %struct.Row*
  call void @Row.constructor(%struct.Row* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %48 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %45, i32 5, %struct.Row* %47)
  %49 = xor i1 %48, true
  br label %land.end.4

land.end.4:
  %50 = phi i1 [ false, %land.end.3 ], [ %49, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.25 to i8*), i1 %50)
  %51 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %52 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %51, i32 -1)
  %53 = xor i1 %52, true
  br i1 %53, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %54 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %55 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %54, i32 4)
  %56 = xor i1 %55, true
  br label %land.end.5

land.end.5:
  %57 = phi i1 [ false, %land.end.4 ], [ %56, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.26 to i8*), i1 %57)
  %58 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %59 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %58, i32 0, i32 1
  %60 = load %struct.Ref$i32*, %struct.Ref$i32** %59, align 8, !tbaa !20
  %61 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %60)
  %62 = load i32, i32* %before.addr, align 4
  %63 = icmp eq i32 %61, %62
  call void @expect(i8* bitcast ({ i64, [30 x i8] }* @.str.27 to i8*), i1 %63)
  %64 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [32 x i8] }* @.str.28 to i8*), %struct.ListSignal$$Row* %64, i8* bitcast ({ i64, [12 x i8] }* @.str.22 to i8*))
  ret void
}

define internal void @moves(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %cleared.addr = alloca i32, align 4
  %0 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %0, %struct.ListSignal$$Row** %list.addr, align 8
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Row*
  call void @Row.constructor(%struct.Row* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.30 to i8*))
  %4 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %1, i32 0, %struct.Row* %3)
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.29 to i8*), i1 %4)
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.31 to i8*), %struct.ListSignal$$Row* %5, i8* bitcast ({ i64, [15 x i8] }* @.str.32 to i8*))
  %6 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 8)
  %8 = bitcast i8* %7 to %struct.Row*
  call void @Row.constructor(%struct.Row* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.34 to i8*))
  %9 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %6, i32 2, %struct.Row* %8)
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.33 to i8*), i1 %9)
  %10 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.35 to i8*), %struct.ListSignal$$Row* %10, i8* bitcast ({ i64, [18 x i8] }* @.str.36 to i8*))
  %11 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = bitcast i8* %12 to %struct.Row*
  call void @Row.constructor(%struct.Row* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*))
  %14 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %11, i32 6, %struct.Row* %13)
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.37 to i8*), i1 %14)
  %15 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.39 to i8*), %struct.ListSignal$$Row* %15, i8* bitcast ({ i64, [21 x i8] }* @.str.40 to i8*))
  %16 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %17 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %16, i32 0)
  call void @expect(i8* bitcast ({ i64, [13 x i8] }* @.str.41 to i8*), i1 %17)
  %18 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [30 x i8] }* @.str.42 to i8*), %struct.ListSignal$$Row* %18, i8* bitcast ({ i64, [18 x i8] }* @.str.43 to i8*))
  %19 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %20 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %19, i32 2)
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.44 to i8*), i1 %20)
  %21 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.45 to i8*), %struct.ListSignal$$Row* %21, i8* bitcast ({ i64, [15 x i8] }* @.str.46 to i8*))
  %22 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %23 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %22, i32 4)
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.47 to i8*), i1 %23)
  %24 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [12 x i8] }* @.str.48 to i8*), %struct.ListSignal$$Row* %24, i8* bitcast ({ i64, [12 x i8] }* @.str.49 to i8*))
  %25 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %26 = call i8* @nish_alloc_struct(i64 8)
  %27 = bitcast i8* %26 to %struct.Row*
  call void @Row.constructor(%struct.Row* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.50 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %25, %struct.Row* %27)
  %28 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.51 to i8*), %struct.ListSignal$$Row* %28, i8* bitcast ({ i64, [16 x i8] }* @.str.52 to i8*))
  %29 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %30 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %29, i32 0, i32 0
  %31 = load %struct.Ref$i32*, %struct.Ref$i32** %30, align 8, !tbaa !19
  %32 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %31)
  %33 = icmp eq i32 %32, 5
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.53 to i8*), i1 %33)
  %34 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* %34)
  %35 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %36 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %35)
  %37 = icmp eq i32 %36, 0
  br i1 %37, label %land.rhs, label %land.end

land.rhs:
  %38 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %39 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %38, i32 0, i32 0
  %40 = load %struct.Ref$i32*, %struct.Ref$i32** %39, align 8, !tbaa !19
  %41 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %40)
  %42 = icmp eq i32 %41, 0
  br label %land.end

land.end:
  %43 = phi i1 [ false, %entry ], [ %42, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [6 x i8] }* @.str.54 to i8*), i1 %43)
  %44 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %45 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %44, i32 0, i32 1
  %46 = load %struct.Ref$i32*, %struct.Ref$i32** %45, align 8, !tbaa !20
  %47 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %46)
  store i32 %47, i32* %cleared.addr, align 4
  %48 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* %48)
  %49 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %50 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %49, i32 0, i32 1
  %51 = load %struct.Ref$i32*, %struct.Ref$i32** %50, align 8, !tbaa !20
  %52 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %51)
  %53 = load i32, i32* %cleared.addr, align 4
  %54 = icmp eq i32 %52, %53
  br i1 %54, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %55 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %56 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %55, i32 0)
  %57 = xor i1 %56, true
  br label %land.end.1

land.end.1:
  %58 = phi i1 [ false, %land.end ], [ %57, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.55 to i8*), i1 %58)
  %59 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %60 = call i8* @nish_alloc_struct(i64 8)
  %61 = bitcast i8* %60 to %struct.Row*
  call void @Row.constructor(%struct.Row* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.56 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %59, %struct.Row* %61)
  %62 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [38 x i8] }* @.str.57 to i8*), %struct.ListSignal$$Row* %62, i8* bitcast ({ i64, [4 x i8] }* @.str.58 to i8*))
  ret void
}

define internal void @Drop.constructor(%struct.Drop* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %names) #2 {
entry:
  %0 = getelementptr inbounds %struct.Drop, %struct.Drop* %this, i32 0, i32 0
  store i8* %names, i8** %0, align 8, !tbaa !22
  ret void
}

define hidden noundef zeroext i1 @notIn(%struct.Drop* noundef nonnull readonly align 8 dereferenceable(8) nocapture %d, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #3 {
entry:
  %0 = getelementptr inbounds %struct.Drop, %struct.Drop* %d, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !22
  %2 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !15
  %4 = call i64 @nish_str_index_of(i8* %1, i8* %3)
  %5 = icmp sge i64 %4, 0
  %6 = xor i1 %5, true
  ret i1 %6
}

define internal noundef zeroext i1 @refuses(%struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) nocapture %list) #0 {
entry:
  %row.addr = alloca %struct.Row*, align 8
  %Drop.obj = alloca %struct.Drop, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Row*
  call void @Row.constructor(%struct.Row* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  store %struct.Row* %1, %struct.Row** %row.addr, align 8
  %2 = load %struct.Row*, %struct.Row** %row.addr, align 8
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %list, %struct.Row* %2)
  call void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* %list)
  %3 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %4 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %list, i32 0, %struct.Row* %3)
  %5 = xor i1 %4, true
  br i1 %5, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %6 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %7 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %list, i32 0, %struct.Row* %6)
  %8 = xor i1 %7, true
  br label %land.end.2

land.end.2:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs.2 ]
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %list, i32 0)
  %11 = xor i1 %10, true
  br label %land.end.1

land.end.1:
  %12 = phi i1 [ false, %land.end.2 ], [ %11, %land.rhs.1 ]
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  call void @Drop.constructor(%struct.Drop* %Drop.obj, i8* bitcast ({ i64, [5 x i8] }* @.str.59 to i8*))
  %13 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %list, %struct.Drop* %Drop.obj, i32 1)
  %14 = icmp eq i32 %13, 0
  br label %land.end

land.end:
  %15 = phi i1 [ false, %land.end.1 ], [ %14, %land.rhs ]
  ret i1 %15
}

define internal void @Peek.constructor(%struct.Peek* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.ListSignal$$Row* noundef nonnull align 8 dereferenceable(40) %list) #2 {
entry:
  %0 = getelementptr inbounds %struct.Peek, %struct.Peek* %this, i32 0, i32 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !24
  %1 = getelementptr inbounds %struct.Peek, %struct.Peek* %this, i32 0, i32 2
  store i1 true, i1* %1, align 1, !tbaa !25
  %2 = getelementptr inbounds %struct.Peek, %struct.Peek* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !26
  %3 = getelementptr inbounds %struct.Peek, %struct.Peek* %this, i32 0, i32 0
  store %struct.ListSignal$$Row* %list, %struct.ListSignal$$Row** %3, align 8, !tbaa !27
  ret void
}

define hidden noundef zeroext i1 @nosy(%struct.Peek* noundef nonnull align 8 dereferenceable(24) nocapture %p, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !26
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 3
  store i32 %2, i32* %3, align 4, !tbaa !26
  %4 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 0
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !27
  %6 = call i8* @show(%struct.ListSignal$$Row* %5)
  %7 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 1
  store i8* %6, i8** %7, align 8, !tbaa !24
  %8 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 0
  %9 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %8, align 8, !tbaa !27
  %10 = call i1 @refuses(%struct.ListSignal$$Row* %9)
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 2
  %12 = load i1, i1* %11, align 1, !tbaa !25
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  %14 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 2
  store i1 %13, i1* %14, align 1, !tbaa !25
  %15 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8, !tbaa !15
  %17 = call zeroext i1 @nish_str_eq(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  ret i1 %17
}

define hidden noundef zeroext i1 @lastOnly(%struct.Peek* noundef nonnull readonly align 8 dereferenceable(24) nocapture %p, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.Peek, %struct.Peek* %p, i32 0, i32 0
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !27
  %2 = call i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* %1)
  %3 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !15
  %5 = call zeroext i1 @nish_str_eq(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  ret i1 %5
}

define internal void @retains(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %Drop.obj = alloca %struct.Drop, align 8
  %before.addr = alloca i32, align 4
  %Drop.obj.1 = alloca %struct.Drop, align 8
  %Drop.obj.2 = alloca %struct.Drop, align 8
  %Drop.obj.3 = alloca %struct.Drop, align 8
  %watched.addr = alloca %struct.ListSignal$$Row*, align 8
  %p.addr = alloca %struct.Peek*, align 8
  %Peek.obj = alloca %struct.Peek, align 8
  %t.addr = alloca %struct.Suite*, align 8
  %gone.addr = alloca %struct.ListSignal$$Row*, align 8
  %Peek.obj.1 = alloca %struct.Peek, align 8
  %0 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %0, %struct.ListSignal$$Row** %list.addr, align 8
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @Drop.constructor(%struct.Drop* %Drop.obj, i8* bitcast ({ i64, [3 x i8] }* @.str.61 to i8*))
  %2 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %1, %struct.Drop* %Drop.obj, i32 1)
  %3 = icmp eq i32 %2, 2
  call void @expect(i8* bitcast ({ i64, [36 x i8] }* @.str.60 to i8*), i1 %3)
  %4 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.62 to i8*), %struct.ListSignal$$Row* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.63 to i8*))
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %6 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %5, i32 0, i32 0
  %7 = load %struct.Ref$i32*, %struct.Ref$i32** %6, align 8, !tbaa !19
  %8 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %7)
  %9 = icmp eq i32 %8, 2
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.64 to i8*), i1 %9)
  %10 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %11 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %10, i32 0, i32 1
  %12 = load %struct.Ref$i32*, %struct.Ref$i32** %11, align 8, !tbaa !20
  %13 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %12)
  store i32 %13, i32* %before.addr, align 4
  %14 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @Drop.constructor(%struct.Drop* %Drop.obj.1, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %15 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %14, %struct.Drop* %Drop.obj.1, i32 1)
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %18 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %17, i32 0, i32 1
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %18, align 8, !tbaa !20
  %20 = call i32 @nish.Ref$i32.peek(%struct.Ref$i32* %19)
  %21 = load i32, i32* %before.addr, align 4
  %22 = icmp eq i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.65 to i8*), i1 %23)
  %24 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %25 = call i8* @nish_alloc_struct(i64 8)
  %26 = bitcast i8* %25 to %struct.Row*
  call void @Row.constructor(%struct.Row* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %24, %struct.Row* %26)
  %27 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [35 x i8] }* @.str.67 to i8*), %struct.ListSignal$$Row* %27, i8* bitcast ({ i64, [9 x i8] }* @.str.68 to i8*))
  %28 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @Drop.constructor(%struct.Drop* %Drop.obj.2, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %29 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %28, %struct.Drop* %Drop.obj.2, i32 1)
  %30 = icmp eq i32 %29, 1
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.69 to i8*), i1 %30)
  %31 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.70 to i8*), %struct.ListSignal$$Row* %31, i8* bitcast ({ i64, [6 x i8] }* @.str.71 to i8*))
  %32 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @Drop.constructor(%struct.Drop* %Drop.obj.3, i8* bitcast ({ i64, [3 x i8] }* @.str.73 to i8*))
  %33 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %32, %struct.Drop* %Drop.obj.3, i32 1)
  %34 = icmp eq i32 %33, 2
  br i1 %34, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %35 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %36 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %35)
  %37 = icmp eq i32 %36, 0
  br label %land.end.1

land.end.1:
  %38 = phi i1 [ false, %land.end ], [ %37, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [17 x i8] }* @.str.72 to i8*), i1 %38)
  %39 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %39, %struct.ListSignal$$Row** %watched.addr, align 8
  %40 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %watched.addr, align 8
  call void @Peek.constructor(%struct.Peek* %Peek.obj, %struct.ListSignal$$Row* %40)
  store %struct.Peek* %Peek.obj, %struct.Peek** %p.addr, align 8
  %41 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %watched.addr, align 8
  %42 = load %struct.Peek*, %struct.Peek** %p.addr, align 8
  %43 = call i32 @nish.ListSignal$$Row.retain$$Peek(%struct.ListSignal$$Row* %41, %struct.Peek* %42, i32 1)
  %44 = icmp eq i32 %43, 3
  br i1 %44, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %45 = load %struct.Peek*, %struct.Peek** %p.addr, align 8
  %46 = getelementptr inbounds %struct.Peek, %struct.Peek* %45, i32 0, i32 3
  %47 = load i32, i32* %46, align 4, !tbaa !26
  %48 = icmp eq i32 %47, 4
  br label %land.end.2

land.end.2:
  %49 = phi i1 [ false, %land.end.1 ], [ %48, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.74 to i8*), i1 %49)
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_SUITE, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = bitcast i8* %51 to %struct.Suite**
  %53 = getelementptr inbounds %struct.Suite*, %struct.Suite** %52, i64 0
  %54 = load %struct.Suite*, %struct.Suite** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.Suite* %54, %struct.Suite** %t.addr, align 8
  %55 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %56 = icmp ne %struct.Suite* %55, null
  br i1 %56, label %if.then, label %if.end

if.then:
  %57 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %58 = load %struct.Peek*, %struct.Peek** %p.addr, align 8
  %59 = getelementptr inbounds %struct.Peek, %struct.Peek* %58, i32 0, i32 1
  %60 = load i8*, i8** %59, align 8, !tbaa !24
  %61 = call i1 @nish.Suite.eqStr(%struct.Suite* %57, i8* bitcast ({ i64, [26 x i8] }* @.str.75 to i8*), i8* %60, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*))
  br label %if.end

if.end:
  %62 = load %struct.Peek*, %struct.Peek** %p.addr, align 8
  %63 = getelementptr inbounds %struct.Peek, %struct.Peek* %62, i32 0, i32 2
  %64 = load i1, i1* %63, align 1, !tbaa !25
  call void @expect(i8* bitcast ({ i64, [27 x i8] }* @.str.76 to i8*), i1 %64)
  %65 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %watched.addr, align 8
  call void @same(i8* bitcast ({ i64, [20 x i8] }* @.str.77 to i8*), %struct.ListSignal$$Row* %65, i8* bitcast ({ i64, [3 x i8] }* @.str.78 to i8*))
  %66 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %watched.addr, align 8
  %67 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %66, i32 0)
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.79 to i8*), i1 %67)
  %68 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %68, %struct.ListSignal$$Row** %gone.addr, align 8
  %69 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  %70 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  call void @Peek.constructor(%struct.Peek* %Peek.obj.1, %struct.ListSignal$$Row* %70)
  %71 = call i32 @nish.ListSignal$$Row.retain$$Peek(%struct.ListSignal$$Row* %69, %struct.Peek* %Peek.obj.1, i32 2)
  %72 = icmp eq i32 %71, 3
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.80 to i8*), i1 %72)
  %73 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.81 to i8*), %struct.ListSignal$$Row* %73, i8* bitcast ({ i64, [3 x i8] }* @.str.82 to i8*))
  %74 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  %75 = call i1 @refuses(%struct.ListSignal$$Row* %74)
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.83 to i8*), i1 %75)
  %76 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.84 to i8*), %struct.ListSignal$$Row* %76, i8* bitcast ({ i64, [3 x i8] }* @.str.82 to i8*))
  ret void
}

define hidden noundef i32 @readAt(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !29
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !29
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call %struct.Row* @nish.ListSignal$$Row.at(%struct.ListSignal$$Row* %5, i32 0)
  %7 = icmp eq %struct.Row* %6, null
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  ret i32 %8
}

define hidden noundef i32 @readStamp(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !29
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !29
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i32 @nish.ListSignal$$Row.stamp(%struct.ListSignal$$Row* %5, i32 0)
  ret i32 %6
}

define hidden noundef i32 @readEpoch(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !29
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !29
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %5)
  ret i32 %6
}

define internal void @follows(%struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s, %struct.Cx* noundef nonnull align 8 dereferenceable(96) %c) #0 {
entry:
  %one.addr = alloca %struct.Ref$i32*, align 8
  %two.addr = alloca %struct.Ref$i32*, align 8
  %three.addr = alloca %struct.Ref$i32*, align 8
  %0 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 1)
  store %struct.Ref$i32* %0, %struct.Ref$i32** %one.addr, align 8
  %1 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 2)
  store %struct.Ref$i32* %1, %struct.Ref$i32** %two.addr, align 8
  %2 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 3)
  store %struct.Ref$i32* %2, %struct.Ref$i32** %three.addr, align 8
  %3 = load %struct.Ref$i32*, %struct.Ref$i32** %one.addr, align 8
  %4 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %3)
  %5 = icmp eq i32 %4, 1
  br i1 %5, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %6 = load %struct.Ref$i32*, %struct.Ref$i32** %two.addr, align 8
  %7 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %6)
  %8 = icmp eq i32 %7, 1
  br label %land.end.2

land.end.2:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs.2 ]
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %three.addr, align 8
  %11 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %10)
  %12 = icmp eq i32 %11, 0
  br label %land.end.1

land.end.1:
  %13 = phi i1 [ false, %land.end.2 ], [ %12, %land.rhs.1 ]
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %15 = load i32, i32* %14, align 4, !tbaa !29
  %16 = icmp eq i32 %15, 3
  br label %land.end

land.end:
  %17 = phi i1 [ false, %land.end.1 ], [ %16, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [14 x i8] }* @.str.85 to i8*), i1 %17)
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %19 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %18, align 8, !tbaa !30
  %20 = call i8* @nish_alloc_struct(i64 8)
  %21 = bitcast i8* %20 to %struct.Row*
  call void @Row.constructor(%struct.Row* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.15 to i8*))
  %22 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %19, i32 0, %struct.Row* %21)
  %23 = load %struct.Ref$i32*, %struct.Ref$i32** %one.addr, align 8
  %24 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %23)
  %25 = icmp eq i32 %24, 1
  br i1 %25, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %27 = load i32, i32* %26, align 4, !tbaa !29
  %28 = icmp eq i32 %27, 4
  br label %land.end.3

land.end.3:
  %29 = phi i1 [ false, %land.end ], [ %28, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [20 x i8] }* @.str.86 to i8*), i1 %29)
  %30 = load %struct.Ref$i32*, %struct.Ref$i32** %two.addr, align 8
  %31 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %30)
  %32 = icmp eq i32 %31, 5
  br i1 %32, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %34 = load i32, i32* %33, align 4, !tbaa !29
  %35 = icmp eq i32 %34, 5
  br label %land.end.4

land.end.4:
  %36 = phi i1 [ false, %land.end.3 ], [ %35, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.87 to i8*), i1 %36)
  %37 = load %struct.Ref$i32*, %struct.Ref$i32** %three.addr, align 8
  %38 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %37)
  %39 = icmp eq i32 %38, 0
  br i1 %39, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %41 = load i32, i32* %40, align 4, !tbaa !29
  %42 = icmp eq i32 %41, 6
  br label %land.end.5

land.end.5:
  %43 = phi i1 [ false, %land.end.4 ], [ %42, %land.rhs.5 ]
  call void @expect(i8* bitcast ({ i64, [23 x i8] }* @.str.88 to i8*), i1 %43)
  ret void
}

define hidden void @logDrop(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !31
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = icmp eq i32 %2, 1
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Row*
  call void @Row.constructor(%struct.Row* %7, i8* bitcast ({ i64, [4 x i8] }* @.str.89 to i8*))
  %8 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %5, i32 0, %struct.Row* %7)
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i1 %8, i1* %9, align 1, !tbaa !32
  br label %if.end

if.end:
  ret void
}

define hidden noundef zeroext i1 @markFirst(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %c, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !31
  %2 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %1, i32 1)
  %3 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !15
  %5 = call zeroext i1 @nish_str_eq(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %6 = xor i1 %5, true
  ret i1 %6
}

define internal void @Maker.constructor(%struct.Maker* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %store, %struct.Cx* noundef nonnull align 8 dereferenceable(96) %cx) #2 {
entry:
  %0 = getelementptr inbounds %struct.Maker, %struct.Maker* %this, i32 0, i32 0
  store %struct.Store$$Cx* %store, %struct.Store$$Cx** %0, align 8, !tbaa !34
  %1 = getelementptr inbounds %struct.Maker, %struct.Maker* %this, i32 0, i32 1
  store %struct.Cx* %cx, %struct.Cx** %1, align 8, !tbaa !35
  ret void
}

define hidden void @tryWrites(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !29
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !29
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i1 @refuses(%struct.ListSignal$$Row* %5)
  %7 = xor i1 %6, true
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i1 %7, i1* %8, align 1, !tbaa !32
  ret void
}

define hidden noundef zeroext i1 @makesEffect(%struct.Maker* noundef nonnull readonly align 8 dereferenceable(16) nocapture %m, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !15
  %2 = call zeroext i1 @nish_str_eq(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.Maker, %struct.Maker* %m, i32 0, i32 0
  %4 = load %struct.Store$$Cx*, %struct.Store$$Cx** %3, align 8, !tbaa !34
  %5 = getelementptr inbounds %struct.Maker, %struct.Maker* %m, i32 0, i32 1
  %6 = load %struct.Cx*, %struct.Cx** %5, align 8, !tbaa !35
  %7 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %4, %struct.Cx* %6, i32 2)
  br label %if.end

if.end:
  %8 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8, !tbaa !15
  %10 = call zeroext i1 @nish_str_eq(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %11 = xor i1 %10, true
  ret i1 %11
}

define hidden noundef i32 @sumOther(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %one.addr = alloca %struct.Ref$i32*, align 8
  %two.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %1 = load %struct.Signal$i32*, %struct.Signal$i32** %0, align 8, !tbaa !31
  %2 = call i32 @nish.Signal$i32.get(%struct.Signal$i32* %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  %4 = load i32, i32* %3, align 4, !tbaa !36
  %5 = call i32 @bump(i32 %4)
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 7
  store i32 %5, i32* %6, align 4, !tbaa !36
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !37
  store %struct.Ref$i32* %8, %struct.Ref$i32** %one.addr, align 8
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %9, align 8, !tbaa !38
  store %struct.Ref$i32* %10, %struct.Ref$i32** %two.addr, align 8
  %11 = load %struct.Ref$i32*, %struct.Ref$i32** %one.addr, align 8
  %12 = icmp ne %struct.Ref$i32* %11, null
  br i1 %12, label %land.rhs, label %land.end

land.rhs:
  %13 = load %struct.Ref$i32*, %struct.Ref$i32** %two.addr, align 8
  %14 = icmp ne %struct.Ref$i32* %13, null
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load %struct.Ref$i32*, %struct.Ref$i32** %one.addr, align 8
  %17 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %16)
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %19 = load %struct.Ref$i32*, %struct.Ref$i32** %two.addr, align 8
  %20 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %19)
  %21 = icmp eq i32 %20, 0
  br label %land.end.1

land.end.1:
  %22 = phi i1 [ false, %if.then ], [ %21, %land.rhs.1 ]
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %23 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  ret i32 %23

if.end:
  ret i32 0
}

define internal noundef i32 @readOther(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %total.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 8
  %1 = load %struct.Ref$i32*, %struct.Ref$i32** %0, align 8, !tbaa !39
  store %struct.Ref$i32* %1, %struct.Ref$i32** %total.addr, align 8
  %2 = load %struct.Ref$i32*, %struct.Ref$i32** %total.addr, align 8
  %3 = icmp eq %struct.Ref$i32* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %total.addr, align 8
  %5 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %4)
  br label %cond.end

cond.end:
  %6 = phi i32 [ -1, %cond.true ], [ %5, %cond.false ]
  ret i32 %6
}

define internal noundef zeroext i1 @takes(%struct.Ref$i32* noundef readonly align 8 nocapture %ref, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture %count, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(24) nocapture %version) #3 {
entry:
  %0 = icmp ne %struct.Ref$i32* %ref, null
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %ref, i32 0, i32 1
  %2 = load i32, i32* %1, align 4, !tbaa !41
  %3 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %count, i32 0, i32 1
  %4 = load i32, i32* %3, align 4, !tbaa !41
  %5 = icmp eq i32 %2, %4
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %ref, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !41
  %8 = getelementptr inbounds %struct.Ref$i32, %struct.Ref$i32* %version, i32 0, i32 1
  %9 = load i32, i32* %8, align 4, !tbaa !41
  %10 = icmp eq i32 %7, %9
  br label %lor.end

lor.end:
  %11 = phi i1 [ true, %land.rhs ], [ %10, %lor.rhs ]
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %lor.end ]
  ret i1 %12
}

define hidden noundef zeroext i1 @reuse(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c, %struct.Row* noundef nonnull readonly align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %count.addr = alloca %struct.Ref$i32*, align 8
  %version.addr = alloca %struct.Ref$i32*, align 8
  %none.addr = alloca i32, align 4
  %one.addr = alloca %struct.Ref$i32*, align 8
  %two.addr = alloca %struct.Ref$i32*, align 8
  %0 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !15
  %2 = call zeroext i1 @nish_str_eq(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %4 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %3, align 8, !tbaa !30
  %5 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %4, i32 0, i32 0
  %6 = load %struct.Ref$i32*, %struct.Ref$i32** %5, align 8, !tbaa !19
  store %struct.Ref$i32* %6, %struct.Ref$i32** %count.addr, align 8
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %8 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %7, align 8, !tbaa !30
  %9 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %8, i32 0, i32 1
  %10 = load %struct.Ref$i32*, %struct.Ref$i32** %9, align 8, !tbaa !20
  store %struct.Ref$i32* %10, %struct.Ref$i32** %version.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %12 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %11, align 8, !tbaa !30
  %13 = call i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* %12)
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.90 to i8*), i1 %13)
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %15 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %14, align 8, !tbaa !30
  %16 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %15, i32 0, i32 0
  %17 = load %struct.Ref$i32*, %struct.Ref$i32** %16, align 8, !tbaa !19
  %18 = call i1 @nish.Ref$i32.dispose(%struct.Ref$i32* %17)
  %19 = xor i1 %18, true
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i1 %19)
  store i32 0, i32* %none.addr, align 4
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %21 = load %struct.Rt*, %struct.Rt** %20, align 8, !tbaa !42
  %22 = load i32, i32* %none.addr, align 4
  %23 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %21, i32 %22)
  %24 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %23, i32 0, i32 0
  %25 = load %struct.Ref$i32*, %struct.Ref$i32** %24, align 8, !tbaa !44
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  store %struct.Ref$i32* %25, %struct.Ref$i32** %26, align 8, !tbaa !37
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %28 = load %struct.Rt*, %struct.Rt** %27, align 8, !tbaa !42
  %29 = load i32, i32* %none.addr, align 4
  %30 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %28, i32 %29)
  %31 = getelementptr inbounds %struct.Signal$i32, %struct.Signal$i32* %30, i32 0, i32 0
  %32 = load %struct.Ref$i32*, %struct.Ref$i32** %31, align 8, !tbaa !44
  %33 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  store %struct.Ref$i32* %32, %struct.Ref$i32** %33, align 8, !tbaa !38
  %34 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 4
  %35 = load %struct.Ref$i32*, %struct.Ref$i32** %34, align 8, !tbaa !37
  store %struct.Ref$i32* %35, %struct.Ref$i32** %one.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 5
  %37 = load %struct.Ref$i32*, %struct.Ref$i32** %36, align 8, !tbaa !38
  store %struct.Ref$i32* %37, %struct.Ref$i32** %two.addr, align 8
  %38 = load %struct.Ref$i32*, %struct.Ref$i32** %one.addr, align 8
  %39 = load %struct.Ref$i32*, %struct.Ref$i32** %count.addr, align 8
  %40 = load %struct.Ref$i32*, %struct.Ref$i32** %version.addr, align 8
  %41 = call i1 @takes(%struct.Ref$i32* %38, %struct.Ref$i32* %39, %struct.Ref$i32* %40)
  br i1 %41, label %land.rhs, label %land.end

land.rhs:
  %42 = load %struct.Ref$i32*, %struct.Ref$i32** %two.addr, align 8
  %43 = load %struct.Ref$i32*, %struct.Ref$i32** %count.addr, align 8
  %44 = load %struct.Ref$i32*, %struct.Ref$i32** %version.addr, align 8
  %45 = call i1 @takes(%struct.Ref$i32* %42, %struct.Ref$i32* %43, %struct.Ref$i32* %44)
  br label %land.end

land.end:
  %46 = phi i1 [ false, %if.then ], [ %45, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.92 to i8*), i1 %46)
  %47 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 3
  %48 = load %struct.Signal$i32*, %struct.Signal$i32** %47, align 8, !tbaa !31
  %49 = call i1 @nish.Signal$i32.set(%struct.Signal$i32* %48, i32 1)
  %50 = call i32 @readOther(%struct.Cx* %c)
  br label %if.end

if.end:
  %51 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  %52 = load i8*, i8** %51, align 8, !tbaa !15
  %53 = call zeroext i1 @nish_str_eq(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  ret i1 %53
}

define internal void @effectsOfKeep(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Store$$Cx* noundef nonnull align 8 dereferenceable(96) %s) #0 {
entry:
  %c.addr = alloca %struct.Cx*, align 8
  %made.addr = alloca %struct.Cx*, align 8
  %Maker.obj = alloca %struct.Maker, align 8
  %freed.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 96)
  %1 = bitcast i8* %0 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %1, %struct.Rt* %rt)
  store %struct.Cx* %1, %struct.Cx** %c.addr, align 8
  %2 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %2, i32 1)
  %4 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %4, i32 0, i32 1
  %6 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %5, align 8, !tbaa !30
  %7 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %8 = call i32 @nish.ListSignal$$Row.retain$$Cx(%struct.ListSignal$$Row* %6, %struct.Cx* %7, i32 1)
  %9 = icmp eq i32 %8, 1
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.93 to i8*), i1 %9)
  %10 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %10, i32 0, i32 9
  %12 = load i1, i1* %11, align 1, !tbaa !32
  call void @expect(i8* bitcast ({ i64, [37 x i8] }* @.str.94 to i8*), i1 %12)
  %13 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %13, i32 0, i32 1
  %15 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %14, align 8, !tbaa !30
  call void @same(i8* bitcast ({ i64, [15 x i8] }* @.str.95 to i8*), %struct.ListSignal$$Row* %15, i8* bitcast ({ i64, [14 x i8] }* @.str.96 to i8*))
  %16 = call i8* @nish_alloc_struct(i64 96)
  %17 = bitcast i8* %16 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %17, %struct.Rt* %rt)
  store %struct.Cx* %17, %struct.Cx** %made.addr, align 8
  %18 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %18, i32 0, i32 9
  store i1 true, i1* %19, align 1, !tbaa !32
  %20 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  %21 = getelementptr inbounds %struct.Cx, %struct.Cx* %20, i32 0, i32 1
  %22 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %21, align 8, !tbaa !30
  %23 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  call void @Maker.constructor(%struct.Maker* %Maker.obj, %struct.Store$$Cx* %s, %struct.Cx* %23)
  %24 = call i32 @nish.ListSignal$$Row.retain$$Maker(%struct.ListSignal$$Row* %22, %struct.Maker* %Maker.obj, i32 1)
  %25 = icmp eq i32 %24, 1
  call void @expect(i8* bitcast ({ i64, [28 x i8] }* @.str.97 to i8*), i1 %25)
  %26 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  %27 = getelementptr inbounds %struct.Cx, %struct.Cx* %26, i32 0, i32 6
  %28 = load i32, i32* %27, align 4, !tbaa !29
  %29 = icmp eq i32 %28, 1
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  %31 = getelementptr inbounds %struct.Cx, %struct.Cx* %30, i32 0, i32 9
  %32 = load i1, i1* %31, align 1, !tbaa !32
  %33 = xor i1 %32, true
  br label %land.end

land.end:
  %34 = phi i1 [ false, %entry ], [ %33, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [53 x i8] }* @.str.98 to i8*), i1 %34)
  %35 = load %struct.Cx*, %struct.Cx** %made.addr, align 8
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %35, i32 0, i32 1
  %37 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %36, align 8, !tbaa !30
  call void @same(i8* bitcast ({ i64, [28 x i8] }* @.str.99 to i8*), %struct.ListSignal$$Row* %37, i8* bitcast ({ i64, [9 x i8] }* @.str.100 to i8*))
  %38 = call i8* @nish_alloc_struct(i64 96)
  %39 = bitcast i8* %38 to %struct.Cx*
  call void @Cx.constructor(%struct.Cx* %39, %struct.Rt* %rt)
  store %struct.Cx* %39, %struct.Cx** %freed.addr, align 8
  %40 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %41 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %42 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %41, i32 4)
  %43 = getelementptr inbounds %struct.Cx, %struct.Cx* %40, i32 0, i32 8
  store %struct.Ref$i32* %42, %struct.Ref$i32** %43, align 8, !tbaa !39
  %44 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %45 = call i32 @readOther(%struct.Cx* %44)
  %46 = icmp eq i32 %45, 0
  br i1 %46, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %47 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %48 = getelementptr inbounds %struct.Cx, %struct.Cx* %47, i32 0, i32 7
  %49 = load i32, i32* %48, align 4, !tbaa !36
  %50 = icmp eq i32 %49, 1
  br label %land.end.1

land.end.1:
  %51 = phi i1 [ false, %land.end ], [ %50, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.101 to i8*), i1 %51)
  %52 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %53 = getelementptr inbounds %struct.Cx, %struct.Cx* %52, i32 0, i32 1
  %54 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %53, align 8, !tbaa !30
  %55 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %56 = call i32 @nish.ListSignal$$Row.retain$$Cx(%struct.ListSignal$$Row* %54, %struct.Cx* %55, i32 2)
  %57 = icmp eq i32 %56, 3
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.102 to i8*), i1 %57)
  %58 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %59 = call i32 @readOther(%struct.Cx* %58)
  %60 = icmp eq i32 %59, 1
  br i1 %60, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %61 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %62 = getelementptr inbounds %struct.Cx, %struct.Cx* %61, i32 0, i32 7
  %63 = load i32, i32* %62, align 4, !tbaa !36
  %64 = icmp eq i32 %63, 2
  br label %land.end.2

land.end.2:
  %65 = phi i1 [ false, %land.end.1 ], [ %64, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.103 to i8*), i1 %65)
  %66 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %67 = getelementptr inbounds %struct.Cx, %struct.Cx* %66, i32 0, i32 1
  %68 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %67, align 8, !tbaa !30
  %69 = call i8* @nish_alloc_struct(i64 8)
  %70 = bitcast i8* %69 to %struct.Row*
  call void @Row.constructor(%struct.Row* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %68, %struct.Row* %70)
  %71 = load %struct.Cx*, %struct.Cx** %freed.addr, align 8
  %72 = getelementptr inbounds %struct.Cx, %struct.Cx* %71, i32 0, i32 1
  %73 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %72, align 8, !tbaa !30
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.104 to i8*), %struct.ListSignal$$Row* %73, i8* bitcast ({ i64, [3 x i8] }* @.str.82 to i8*))
  ret void
}

define internal noundef nonnull align 8 dereferenceable(40) %struct.ListSignal$$Row* @nearEnd(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.ListSignal$$Row*
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %1, %struct.Rt* %rt, i32 2147483645)
  store %struct.ListSignal$$Row* %1, %struct.ListSignal$$Row** %list.addr, align 8
  %2 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 8)
  %4 = bitcast i8* %3 to %struct.Row*
  call void @Row.constructor(%struct.Row* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %2, %struct.Row* %4)
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Row*
  call void @Row.constructor(%struct.Row* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %5, %struct.Row* %7)
  %8 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  ret %struct.ListSignal$$Row* %8
}

define internal void @renumbers(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %ListSignal$$Row.obj = alloca %struct.ListSignal$$Row, align 8
  %short.addr = alloca %struct.ListSignal$$Row*, align 8
  %added.addr = alloca %struct.ListSignal$$Row*, align 8
  %put.addr = alloca %struct.ListSignal$$Row*, align 8
  %kept.addr = alloca %struct.ListSignal$$Row*, align 8
  %Drop.obj = alloca %struct.Drop, align 8
  %none.addr = alloca %struct.ListSignal$$Row*, align 8
  %odd.addr = alloca %struct.ListSignal$$Row*, align 8
  %ListSignal$$Row.obj.1 = alloca %struct.ListSignal$$Row, align 8
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %ListSignal$$Row.obj, %struct.Rt* %rt, i32 2147483644)
  store %struct.ListSignal$$Row* %ListSignal$$Row.obj, %struct.ListSignal$$Row** %list.addr, align 8
  %0 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 8)
  %2 = bitcast i8* %1 to %struct.Row*
  call void @Row.constructor(%struct.Row* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %0, %struct.Row* %2)
  %3 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = bitcast i8* %4 to %struct.Row*
  call void @Row.constructor(%struct.Row* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %3, %struct.Row* %5)
  %6 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 8)
  %8 = bitcast i8* %7 to %struct.Row*
  call void @Row.constructor(%struct.Row* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %6, %struct.Row* %8)
  %9 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [16 x i8] }* @.str.105 to i8*), %struct.ListSignal$$Row* %9, i8* bitcast ({ i64, [36 x i8] }* @.str.106 to i8*))
  %10 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %11 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %10)
  %12 = icmp eq i32 %11, 0
  call void @expect(i8* bitcast ({ i64, [24 x i8] }* @.str.107 to i8*), i1 %12)
  %13 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 8)
  %15 = bitcast i8* %14 to %struct.Row*
  call void @Row.constructor(%struct.Row* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.109 to i8*))
  %16 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %13, i32 1, %struct.Row* %15)
  call void @expect(i8* bitcast ({ i64, [15 x i8] }* @.str.108 to i8*), i1 %16)
  %17 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.110 to i8*), %struct.ListSignal$$Row* %17, i8* bitcast ({ i64, [9 x i8] }* @.str.111 to i8*))
  %18 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %19 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %18)
  %20 = icmp eq i32 %19, 1
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.112 to i8*), i1 %20)
  %21 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 8)
  %23 = bitcast i8* %22 to %struct.Row*
  call void @Row.constructor(%struct.Row* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %21, %struct.Row* %23)
  %24 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @same(i8* bitcast ({ i64, [10 x i8] }* @.str.113 to i8*), %struct.ListSignal$$Row* %24, i8* bitcast ({ i64, [12 x i8] }* @.str.114 to i8*))
  %25 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %26 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %25)
  %27 = icmp eq i32 %26, 1
  call void @expect(i8* bitcast ({ i64, [16 x i8] }* @.str.115 to i8*), i1 %27)
  %28 = call %struct.ListSignal$$Row* @nearEnd(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %28, %struct.ListSignal$$Row** %short.addr, align 8
  %29 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %short.addr, align 8
  %30 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %29, i32 0)
  br i1 %30, label %land.rhs, label %land.end

land.rhs:
  %31 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %short.addr, align 8
  %32 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %31)
  %33 = icmp eq i32 %32, 1
  br label %land.end

land.end:
  %34 = phi i1 [ false, %entry ], [ %33, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.116 to i8*), i1 %34)
  %35 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %short.addr, align 8
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.117 to i8*), %struct.ListSignal$$Row* %35, i8* bitcast ({ i64, [3 x i8] }* @.str.118 to i8*))
  %36 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %short.addr, align 8
  %37 = call i8* @nish_alloc_struct(i64 8)
  %38 = bitcast i8* %37 to %struct.Row*
  call void @Row.constructor(%struct.Row* %38, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %36, %struct.Row* %38)
  %39 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %short.addr, align 8
  call void @same(i8* bitcast ({ i64, [22 x i8] }* @.str.119 to i8*), %struct.ListSignal$$Row* %39, i8* bitcast ({ i64, [6 x i8] }* @.str.120 to i8*))
  %40 = call %struct.ListSignal$$Row* @nearEnd(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %40, %struct.ListSignal$$Row** %added.addr, align 8
  %41 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %added.addr, align 8
  %42 = call i8* @nish_alloc_struct(i64 8)
  %43 = bitcast i8* %42 to %struct.Row*
  call void @Row.constructor(%struct.Row* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %41, %struct.Row* %43)
  %44 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %added.addr, align 8
  call void @same(i8* bitcast ({ i64, [23 x i8] }* @.str.121 to i8*), %struct.ListSignal$$Row* %44, i8* bitcast ({ i64, [9 x i8] }* @.str.122 to i8*))
  %45 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %added.addr, align 8
  %46 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %45)
  %47 = icmp eq i32 %46, 1
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.123 to i8*), i1 %47)
  %48 = call %struct.ListSignal$$Row* @nearEnd(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %48, %struct.ListSignal$$Row** %put.addr, align 8
  %49 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %put.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 8)
  %51 = bitcast i8* %50 to %struct.Row*
  call void @Row.constructor(%struct.Row* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %52 = call i1 @nish.ListSignal$$Row.insert(%struct.ListSignal$$Row* %49, i32 0, %struct.Row* %51)
  br i1 %52, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %53 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %put.addr, align 8
  %54 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %53)
  %55 = icmp eq i32 %54, 1
  br label %land.end.1

land.end.1:
  %56 = phi i1 [ false, %land.end ], [ %55, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.124 to i8*), i1 %56)
  %57 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %put.addr, align 8
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.125 to i8*), %struct.ListSignal$$Row* %57, i8* bitcast ({ i64, [9 x i8] }* @.str.126 to i8*))
  %58 = call %struct.ListSignal$$Row* @nearEnd(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %58, %struct.ListSignal$$Row** %kept.addr, align 8
  %59 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %kept.addr, align 8
  call void @Drop.constructor(%struct.Drop* %Drop.obj, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %60 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %59, %struct.Drop* %Drop.obj, i32 1)
  %61 = icmp eq i32 %60, 1
  br i1 %61, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %62 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %kept.addr, align 8
  %63 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %62)
  %64 = icmp eq i32 %63, 1
  br label %land.end.2

land.end.2:
  %65 = phi i1 [ false, %land.end.1 ], [ %64, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [32 x i8] }* @.str.127 to i8*), i1 %65)
  %66 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %kept.addr, align 8
  call void @same(i8* bitcast ({ i64, [25 x i8] }* @.str.128 to i8*), %struct.ListSignal$$Row* %66, i8* bitcast ({ i64, [3 x i8] }* @.str.118 to i8*))
  %67 = call %struct.ListSignal$$Row* @nearEnd(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %67, %struct.ListSignal$$Row** %none.addr, align 8
  %68 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %none.addr, align 8
  call void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* %68)
  %69 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %none.addr, align 8
  %70 = call i32 @nish.ListSignal$$Row.epoch(%struct.ListSignal$$Row* %69)
  %71 = icmp eq i32 %70, 1
  call void @expect(i8* bitcast ({ i64, [22 x i8] }* @.str.129 to i8*), i1 %71)
  %72 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %none.addr, align 8
  %73 = call i8* @nish_alloc_struct(i64 8)
  %74 = bitcast i8* %73 to %struct.Row*
  call void @Row.constructor(%struct.Row* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %72, %struct.Row* %74)
  %75 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %none.addr, align 8
  call void @same(i8* bitcast ({ i64, [24 x i8] }* @.str.130 to i8*), %struct.ListSignal$$Row* %75, i8* bitcast ({ i64, [3 x i8] }* @.str.131 to i8*))
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %ListSignal$$Row.obj.1, %struct.Rt* %rt, i32 -5)
  store %struct.ListSignal$$Row* %ListSignal$$Row.obj.1, %struct.ListSignal$$Row** %odd.addr, align 8
  %76 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %odd.addr, align 8
  %77 = call i8* @nish_alloc_struct(i64 8)
  %78 = bitcast i8* %77 to %struct.Row*
  call void @Row.constructor(%struct.Row* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %76, %struct.Row* %78)
  %79 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %odd.addr, align 8
  call void @same(i8* bitcast ({ i64, [21 x i8] }* @.str.132 to i8*), %struct.ListSignal$$Row* %79, i8* bitcast ({ i64, [3 x i8] }* @.str.133 to i8*))
  ret void
}

define internal void @Cx.constructor(%struct.Cx* noundef nonnull noalias align 8 dereferenceable(96) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt) #0 {
entry:
  %none.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 4
  store %struct.Ref$i32* null, %struct.Ref$i32** %0, align 8, !tbaa !37
  %1 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 5
  store %struct.Ref$i32* null, %struct.Ref$i32** %1, align 8, !tbaa !38
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 6
  store i32 0, i32* %2, align 4, !tbaa !29
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !36
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 8
  store %struct.Ref$i32* null, %struct.Ref$i32** %4, align 8, !tbaa !39
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 9
  store i1 false, i1* %5, align 1, !tbaa !32
  %6 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 10
  store i32 0, i32* %6, align 4, !tbaa !45
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 11
  store i32 0, i32* %7, align 4, !tbaa !46
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 12
  store i32 0, i32* %8, align 4, !tbaa !47
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 13
  store i32 0, i32* %9, align 4, !tbaa !48
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 14
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %10, align 8, !tbaa !49
  %11 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %11, align 8, !tbaa !42
  %12 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 1
  store %struct.ListSignal$$Row* %12, %struct.ListSignal$$Row** %13, align 8, !tbaa !30
  %14 = call i8* @nish_alloc_struct(i64 40)
  %15 = bitcast i8* %14 to %struct.ListSignal$str*
  call void @nish.ListSignal$str.constructor(%struct.ListSignal$str* %15, %struct.Rt* %rt, i32 0)
  %16 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 2
  store %struct.ListSignal$str* %15, %struct.ListSignal$str** %16, align 8, !tbaa !50
  store i32 0, i32* %none.addr, align 4
  %17 = load i32, i32* %none.addr, align 4
  %18 = call %struct.Signal$i32* @nish.signal$i32(%struct.Rt* %rt, i32 %17)
  %19 = getelementptr inbounds %struct.Cx, %struct.Cx* %this, i32 0, i32 3
  store %struct.Signal$i32* %18, %struct.Signal$i32** %19, align 8, !tbaa !31
  ret void
}

define hidden noundef zeroext i1 @update(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %_rt, i32 noundef %n) #0 {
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

define hidden noundef i32 @total(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %1 = load i32, i32* %0, align 4, !tbaa !45
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  store i32 %2, i32* %3, align 4, !tbaa !45
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %5)
  ret i32 %6
}

define hidden void @onList(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %1 = load i32, i32* %0, align 4, !tbaa !46
  %2 = call i32 @bump(i32 %1)
  %3 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  store i32 %2, i32* %3, align 4, !tbaa !46
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i8* @show(%struct.ListSignal$$Row* %5)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  store i8* %6, i8** %7, align 8, !tbaa !49
  ret void
}

define hidden void @onCount(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !30
  %2 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %1, i32 0, i32 0
  %3 = load %struct.Ref$i32*, %struct.Ref$i32** %2, align 8, !tbaa !19
  %4 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %3)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %6 = load i32, i32* %5, align 4, !tbaa !47
  %7 = call i32 @bump(i32 %6)
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  store i32 %7, i32* %8, align 4, !tbaa !47
  ret void
}

define hidden void @onBoth(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !30
  %2 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %1, i32 0, i32 0
  %3 = load %struct.Ref$i32*, %struct.Ref$i32** %2, align 8, !tbaa !19
  %4 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %3)
  %5 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %6 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %5, align 8, !tbaa !30
  %7 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %6, i32 0, i32 1
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 8, !tbaa !20
  %9 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %8)
  %10 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %11 = load i32, i32* %10, align 4, !tbaa !48
  %12 = call i32 @bump(i32 %11)
  %13 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  store i32 %12, i32* %13, align 4, !tbaa !48
  ret void
}

define hidden void @many(%struct.Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %Drop.obj = alloca %struct.Drop, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !30
  %2 = call i8* @nish_alloc_struct(i64 8)
  %3 = bitcast i8* %2 to %struct.Row*
  call void @Row.constructor(%struct.Row* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %1, %struct.Row* %3)
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i1 @nish.ListSignal$$Row.remove(%struct.ListSignal$$Row* %5, i32 0)
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %8 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %7, align 8, !tbaa !30
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = bitcast i8* %9 to %struct.Row*
  call void @Row.constructor(%struct.Row* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.109 to i8*))
  %11 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %8, i32 0, %struct.Row* %10)
  %12 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %13 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %12, align 8, !tbaa !30
  call void @Drop.constructor(%struct.Drop* %Drop.obj, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %14 = call i32 @nish.ListSignal$$Row.retain$$Drop(%struct.ListSignal$$Row* %13, %struct.Drop* %Drop.obj, i32 1)
  ret void
}

define hidden noundef i32 @writer(%struct.Cx* noundef nonnull align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %ListSignal$$Row.obj = alloca %struct.ListSignal$$Row, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !30
  %2 = call i1 @refuses(%struct.ListSignal$$Row* %1)
  %3 = xor i1 %2, true
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %5 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %4, align 8, !tbaa !30
  %6 = call i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* %5)
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %entry ], [ %6, %lor.rhs ]
  %8 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  store i1 %7, i1* %8, align 1, !tbaa !32
  %9 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 0
  %10 = load %struct.Rt*, %struct.Rt** %9, align 8, !tbaa !42
  call void @nish.ListSignal$$Row.constructor(%struct.ListSignal$$Row* %ListSignal$$Row.obj, %struct.Rt* %10, i32 0)
  %11 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %ListSignal$$Row.obj)
  ret i32 %11
}

define internal void @reruns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(288) nocapture %rt, %struct.Store$$Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %s, %struct.Cx* noundef nonnull align 8 dereferenceable(96) %c) #0 {
entry:
  %sum.addr = alloca %struct.Ref$i32*, align 8
  %h.addr = alloca %struct.Handler*, align 8
  %0 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 5)
  store %struct.Ref$i32* %0, %struct.Ref$i32** %sum.addr, align 8
  %1 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 3)
  %2 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 4)
  %3 = call %struct.Effect* @nish.Store$$Cx.effect(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 5)
  %4 = load %struct.Ref$i32*, %struct.Ref$i32** %sum.addr, align 8
  %5 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %4)
  %6 = icmp eq i32 %5, 4
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %8 = load i32, i32* %7, align 4, !tbaa !45
  %9 = icmp eq i32 %8, 1
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [25 x i8] }* @.str.134 to i8*), i1 %10)
  %11 = load %struct.Ref$i32*, %struct.Ref$i32** %sum.addr, align 8
  %12 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %11)
  %13 = icmp eq i32 %12, 4
  br i1 %13, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %14 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %15 = load i32, i32* %14, align 4, !tbaa !45
  %16 = icmp eq i32 %15, 1
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %land.end ], [ %16, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [11 x i8] }* @.str.135 to i8*), i1 %17)
  %18 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %19 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %18, align 8, !tbaa !30
  %20 = call i8* @nish_alloc_struct(i64 8)
  %21 = bitcast i8* %20 to %struct.Row*
  call void @Row.constructor(%struct.Row* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.109 to i8*))
  %22 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %19, i32 1, %struct.Row* %21)
  %23 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %24 = load i32, i32* %23, align 4, !tbaa !46
  %25 = icmp eq i32 %24, 2
  br i1 %25, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %26 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  %27 = load i8*, i8** %26, align 8, !tbaa !49
  %28 = call zeroext i1 @nish_str_eq(i8* %27, i8* bitcast ({ i64, [12 x i8] }* @.str.137 to i8*))
  br label %land.end.2

land.end.2:
  %29 = phi i1 [ false, %land.end.1 ], [ %28, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.136 to i8*), i1 %29)
  %30 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %31 = load i32, i32* %30, align 4, !tbaa !47
  %32 = icmp eq i32 %31, 1
  call void @expect(i8* bitcast ({ i64, [38 x i8] }* @.str.138 to i8*), i1 %32)
  %33 = load %struct.Ref$i32*, %struct.Ref$i32** %sum.addr, align 8
  %34 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %33)
  %35 = icmp eq i32 %34, 4
  br i1 %35, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %36 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 10
  %37 = load i32, i32* %36, align 4, !tbaa !45
  %38 = icmp eq i32 %37, 2
  br label %land.end.3

land.end.3:
  %39 = phi i1 [ false, %land.end.2 ], [ %38, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.139 to i8*), i1 %39)
  %40 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %41 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %40, align 8, !tbaa !30
  %42 = call i8* @nish_alloc_struct(i64 8)
  %43 = bitcast i8* %42 to %struct.Row*
  call void @Row.constructor(%struct.Row* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*))
  call void @nish.ListSignal$$Row.push(%struct.ListSignal$$Row* %41, %struct.Row* %43)
  %44 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %45 = load i32, i32* %44, align 4, !tbaa !46
  %46 = icmp eq i32 %45, 3
  br i1 %46, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %47 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %48 = load i32, i32* %47, align 4, !tbaa !47
  %49 = icmp eq i32 %48, 2
  br label %land.end.5

land.end.5:
  %50 = phi i1 [ false, %land.end.3 ], [ %49, %land.rhs.5 ]
  br i1 %50, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %51 = load %struct.Ref$i32*, %struct.Ref$i32** %sum.addr, align 8
  %52 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %51)
  %53 = icmp eq i32 %52, 5
  br label %land.end.4

land.end.4:
  %54 = phi i1 [ false, %land.end.5 ], [ %53, %land.rhs.4 ]
  call void @expect(i8* bitcast ({ i64, [15 x i8] }* @.str.140 to i8*), i1 %54)
  %55 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %56 = load i32, i32* %55, align 4, !tbaa !48
  %57 = icmp eq i32 %56, 3
  call void @expect(i8* bitcast ({ i64, [51 x i8] }* @.str.141 to i8*), i1 %57)
  %58 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %59 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %58, align 8, !tbaa !30
  %60 = call i8* @nish_alloc_struct(i64 8)
  %61 = bitcast i8* %60 to %struct.Row*
  call void @Row.constructor(%struct.Row* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %62 = call i1 @nish.ListSignal$$Row.set(%struct.ListSignal$$Row* %59, i32 9, %struct.Row* %61)
  %63 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %64 = load i32, i32* %63, align 4, !tbaa !46
  %65 = icmp eq i32 %64, 3
  br i1 %65, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %66 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %67 = load i32, i32* %66, align 4, !tbaa !48
  %68 = icmp eq i32 %67, 3
  br label %land.end.6

land.end.6:
  %69 = phi i1 [ false, %land.end.4 ], [ %68, %land.rhs.6 ]
  call void @expect(i8* bitcast ({ i64, [29 x i8] }* @.str.142 to i8*), i1 %69)
  %70 = call %struct.Handler* @nish.Store$$Cx.handler(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 6)
  store %struct.Handler* %70, %struct.Handler** %h.addr, align 8
  %71 = load %struct.Handler*, %struct.Handler** %h.addr, align 8
  %72 = call i1 @nish.Handler.fire(%struct.Handler* %71)
  %73 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %74 = load i32, i32* %73, align 4, !tbaa !46
  %75 = icmp eq i32 %74, 4
  br i1 %75, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %76 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 12
  %77 = load i32, i32* %76, align 4, !tbaa !47
  %78 = icmp eq i32 %77, 3
  br label %land.end.8

land.end.8:
  %79 = phi i1 [ false, %land.end.6 ], [ %78, %land.rhs.8 ]
  br i1 %79, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %80 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 13
  %81 = load i32, i32* %80, align 4, !tbaa !48
  %82 = icmp eq i32 %81, 4
  br label %land.end.7

land.end.7:
  %83 = phi i1 [ false, %land.end.8 ], [ %82, %land.rhs.7 ]
  call void @expect(i8* bitcast ({ i64, [43 x i8] }* @.str.143 to i8*), i1 %83)
  %84 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 14
  %85 = load i8*, i8** %84, align 8, !tbaa !49
  %86 = call zeroext i1 @nish_str_eq(i8* %85, i8* bitcast ({ i64, [12 x i8] }* @.str.145 to i8*))
  call void @expect(i8* bitcast ({ i64, [21 x i8] }* @.str.144 to i8*), i1 %86)
  %87 = call %struct.Ref$i32* @nish.Store$$Cx.computedI32(%struct.Store$$Cx* %s, %struct.Cx* %c, i32 6)
  %88 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %87)
  %89 = icmp eq i32 %88, 0
  br i1 %89, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %90 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 9
  %91 = load i1, i1* %90, align 1, !tbaa !32
  %92 = xor i1 %91, true
  br label %land.end.10

land.end.10:
  %93 = phi i1 [ false, %land.end.7 ], [ %92, %land.rhs.10 ]
  br i1 %93, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %94 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %95 = load i32, i32* %94, align 4, !tbaa !46
  %96 = icmp eq i32 %95, 4
  br label %land.end.9

land.end.9:
  %97 = phi i1 [ false, %land.end.10 ], [ %96, %land.rhs.9 ]
  call void @expect(i8* bitcast ({ i64, [26 x i8] }* @.str.146 to i8*), i1 %97)
  %98 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %99 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %98, align 8, !tbaa !30
  call void @same(i8* bitcast ({ i64, [26 x i8] }* @.str.147 to i8*), %struct.ListSignal$$Row* %99, i8* bitcast ({ i64, [12 x i8] }* @.str.145 to i8*))
  ret void
}

define internal void @ends(%struct.Rt* noundef nonnull align 8 dereferenceable(288) %rt, %struct.Cx* noundef nonnull readonly align 8 dereferenceable(96) nocapture %c) #0 {
entry:
  %list.addr = alloca %struct.ListSignal$$Row*, align 8
  %words.addr = alloca %struct.ListSignal$str*, align 8
  %before.addr = alloca i32, align 4
  %gone.addr = alloca %struct.ListSignal$$Row*, align 8
  %open.addr = alloca %struct.ListSignal$$Row*, align 8
  %0 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 1
  %1 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %0, align 8, !tbaa !30
  store %struct.ListSignal$$Row* %1, %struct.ListSignal$$Row** %list.addr, align 8
  %2 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 2
  %3 = load %struct.ListSignal$str*, %struct.ListSignal$str** %2, align 8, !tbaa !50
  store %struct.ListSignal$str* %3, %struct.ListSignal$str** %words.addr, align 8
  %4 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  call void @nish.ListSignal$str.push(%struct.ListSignal$str* %4, i8* bitcast ({ i64, [4 x i8] }* @.str.148 to i8*))
  %5 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  call void @nish.ListSignal$str.push(%struct.ListSignal$str* %5, i8* bitcast ({ i64, [6 x i8] }* @.str.149 to i8*))
  %6 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  %7 = call i8* @word(%struct.ListSignal$str* %6, i32 1)
  %8 = call zeroext i1 @nish_str_eq(i8* %7, i8* bitcast ({ i64, [6 x i8] }* @.str.149 to i8*))
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  %10 = call i32 @nish.ListSignal$str.stamp(%struct.ListSignal$str* %9, i32 1)
  %11 = icmp eq i32 %10, 2
  br label %land.end

land.end:
  %12 = phi i1 [ false, %entry ], [ %11, %land.rhs ]
  call void @expect(i8* bitcast ({ i64, [18 x i8] }* @.str.150 to i8*), i1 %12)
  %13 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %14 = getelementptr inbounds %struct.ListSignal$$Row, %struct.ListSignal$$Row* %13, i32 0, i32 0
  %15 = load %struct.Ref$i32*, %struct.Ref$i32** %14, align 8, !tbaa !19
  %16 = call i1 @nish.Ref$i32.dispose(%struct.Ref$i32* %15)
  %17 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %18 = load i32, i32* %17, align 4, !tbaa !46
  store i32 %18, i32* %before.addr, align 4
  %19 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  call void @nish.ListSignal$$Row.clear(%struct.ListSignal$$Row* %19)
  %20 = getelementptr inbounds %struct.Cx, %struct.Cx* %c, i32 0, i32 11
  %21 = load i32, i32* %20, align 4, !tbaa !46
  %22 = load i32, i32* %before.addr, align 4
  %23 = call i32 @bump(i32 %22)
  %24 = icmp eq i32 %21, %23
  br i1 %24, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %25 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %list.addr, align 8
  %26 = call i32 @nish.ListSignal$$Row.length(%struct.ListSignal$$Row* %25)
  %27 = icmp eq i32 %26, 0
  br label %land.end.1

land.end.1:
  %28 = phi i1 [ false, %land.end ], [ %27, %land.rhs.1 ]
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.151 to i8*), i1 %28)
  %29 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  %30 = call i1 @nish.ListSignal$str.dispose(%struct.ListSignal$str* %29)
  %31 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  %32 = call i32 @nish.ListSignal$str.length(%struct.ListSignal$str* %31)
  %33 = icmp eq i32 %32, 2
  br i1 %33, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %34 = load %struct.ListSignal$str*, %struct.ListSignal$str** %words.addr, align 8
  %35 = call i8* @word(%struct.ListSignal$str* %34, i32 0)
  %36 = call zeroext i1 @nish_str_eq(i8* %35, i8* bitcast ({ i64, [4 x i8] }* @.str.148 to i8*))
  br label %land.end.2

land.end.2:
  %37 = phi i1 [ false, %land.end.1 ], [ %36, %land.rhs.2 ]
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.152 to i8*), i1 %37)
  %38 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %38, %struct.ListSignal$$Row** %gone.addr, align 8
  %39 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  %40 = call i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* %39)
  br i1 %40, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %41 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  %42 = call i1 @nish.ListSignal$$Row.dispose(%struct.ListSignal$$Row* %41)
  %43 = xor i1 %42, true
  br label %land.end.3

land.end.3:
  %44 = phi i1 [ false, %land.end.2 ], [ %43, %land.rhs.3 ]
  call void @expect(i8* bitcast ({ i64, [8 x i8] }* @.str.153 to i8*), i1 %44)
  %45 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  %46 = call i1 @refuses(%struct.ListSignal$$Row* %45)
  call void @expect(i8* bitcast ({ i64, [33 x i8] }* @.str.154 to i8*), i1 %46)
  %47 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %gone.addr, align 8
  call void @same(i8* bitcast ({ i64, [29 x i8] }* @.str.155 to i8*), %struct.ListSignal$$Row* %47, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*))
  %48 = call %struct.ListSignal$$Row* @four(%struct.Rt* %rt)
  store %struct.ListSignal$$Row* %48, %struct.ListSignal$$Row** %open.addr, align 8
  %49 = call i1 @nish.Rt.close(%struct.Rt* %rt)
  %50 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %open.addr, align 8
  %51 = call i1 @refuses(%struct.ListSignal$$Row* %50)
  call void @expect(i8* bitcast ({ i64, [31 x i8] }* @.str.156 to i8*), i1 %51)
  %52 = load %struct.ListSignal$$Row*, %struct.ListSignal$$Row** %open.addr, align 8
  call void @same(i8* bitcast ({ i64, [27 x i8] }* @.str.157 to i8*), %struct.ListSignal$$Row* %52, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*))
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %rt.addr = alloca %struct.Rt*, align 8
  %s.addr = alloca %struct.Store$$Cx*, align 8
  %c.addr = alloca %struct.Cx*, align 8
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Suite*
  call void @nish.Suite.constructor(%struct.Suite* %1, i8* bitcast ({ i64, [13 x i8] }* @.str.158 to i8*))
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
  %14 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_0_APP, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to %struct.Store$$Cx**
  %18 = getelementptr inbounds %struct.Store$$Cx*, %struct.Store$$Cx** %17, i64 0
  store %struct.Store$$Cx* %14, %struct.Store$$Cx** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @reads(%struct.Rt* %19)
  %20 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @writes(%struct.Rt* %20)
  %21 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @moves(%struct.Rt* %21)
  %22 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @retains(%struct.Rt* %22)
  %23 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @renumbers(%struct.Rt* %23)
  %24 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %25 = call i8* @nish_alloc_struct(i64 96)
  %26 = bitcast i8* %25 to %struct.Cx*
  %27 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Cx.constructor(%struct.Cx* %26, %struct.Rt* %27)
  call void @follows(%struct.Store$$Cx* %24, %struct.Cx* %26)
  %28 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %29 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  call void @effectsOfKeep(%struct.Rt* %28, %struct.Store$$Cx* %29)
  %30 = call i8* @nish_alloc_struct(i64 96)
  %31 = bitcast i8* %30 to %struct.Cx*
  %32 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Cx.constructor(%struct.Cx* %31, %struct.Rt* %32)
  store %struct.Cx* %31, %struct.Cx** %c.addr, align 8
  %33 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %34 = load %struct.Store$$Cx*, %struct.Store$$Cx** %s.addr, align 8
  %35 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  call void @reruns(%struct.Rt* %33, %struct.Store$$Cx* %34, %struct.Cx* %35)
  %36 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %37 = load %struct.Cx*, %struct.Cx** %c.addr, align 8
  call void @ends(%struct.Rt* %36, %struct.Cx* %37)
  %38 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %39 = call i32 @nish.Suite.done(%struct.Suite* %38)
  ret i32 %39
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

!llvm.module.flags = !{!51, !52, !53, !54, !55}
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
!14 = !{!"Row", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"i1", !6, i64 0}
!18 = !{!"ListSignal$$Row", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !16, i64 32, !17, i64 36}
!19 = !{!18, !13, i64 0}
!20 = !{!18, !13, i64 8}
!21 = !{!"Drop", !13, i64 0}
!22 = !{!21, !13, i64 0}
!23 = !{!"Peek", !13, i64 0, !13, i64 8, !17, i64 16, !16, i64 20}
!24 = !{!23, !13, i64 8}
!25 = !{!23, !17, i64 16}
!26 = !{!23, !16, i64 20}
!27 = !{!23, !13, i64 0}
!28 = !{!"Cx", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !13, i64 40, !16, i64 48, !16, i64 52, !13, i64 56, !17, i64 64, !16, i64 68, !16, i64 72, !16, i64 76, !16, i64 80, !13, i64 88}
!29 = !{!28, !16, i64 48}
!30 = !{!28, !13, i64 8}
!31 = !{!28, !13, i64 24}
!32 = !{!28, !17, i64 64}
!33 = !{!"Maker", !13, i64 0, !13, i64 8}
!34 = !{!33, !13, i64 0}
!35 = !{!33, !13, i64 8}
!36 = !{!28, !16, i64 52}
!37 = !{!28, !13, i64 32}
!38 = !{!28, !13, i64 40}
!39 = !{!28, !13, i64 56}
!40 = !{!"Ref$i32", !13, i64 0, !16, i64 8, !16, i64 12, !16, i64 16}
!41 = !{!40, !16, i64 8}
!42 = !{!28, !13, i64 0}
!43 = !{!"Signal$i32", !13, i64 0}
!44 = !{!43, !13, i64 0}
!45 = !{!28, !16, i64 68}
!46 = !{!28, !16, i64 72}
!47 = !{!28, !16, i64 76}
!48 = !{!28, !16, i64 80}
!49 = !{!28, !13, i64 88}
!50 = !{!28, !13, i64 16}
!51 = !{i32 8, !"cf-protection-branch", i32 1}
!52 = !{i32 8, !"cf-protection-return", i32 1}
!53 = !{i32 8, !"branch-target-enforcement", i32 1}
!54 = !{i32 8, !"sign-return-address", i32 1}
!55 = !{i32 4, !"probe-stack", !"inline-asm"}
