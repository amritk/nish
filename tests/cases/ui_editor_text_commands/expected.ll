%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Selection = type { i32, i32, i32 }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.bool.en$BufferError = type { i1, i1, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"changed\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"same\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Range\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Utf8\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Bytes\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Lines\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"<\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c">\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c": its answer\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"one undo step\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"no undo step\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c": undone\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a letter\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|b\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ax|b\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a text over a selection\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a>bc<d\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\C3\A9|d\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nothing\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"nothing over a selection\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a<b>c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|c\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a paste of lines\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"(\0A\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(\0A|\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a bracket at the end\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"f|\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"(\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"f(|)\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a square one before a blank\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"| a\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"[\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"[|] a\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a curly one before a line break\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"|\0D\0A\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"{\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"{|}\0D\0A\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one before a closing one\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(|)\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"((|))\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"one before a word\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"|a\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(|a\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a closing bracket over its own\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"()|\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a curly one over its own\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"{|}\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"{}|\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a square one over its own\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"[|]\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"[]|\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a closing bracket alone\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(|]\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"()|]\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a quote\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a = |\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a = \22|\22\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a single quote\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"('|')\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a back quote\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"`\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"`|`\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a quote after a word\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"don|\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"don'|\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a quote after an escape\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22\5C|\22\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22\5C\22|\22\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a quote after an escaped backslash\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"'\5C\5C|'\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"'\5C\5C'|\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and after one more\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"'\5C\5C\5C|'\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"'\5C\5C\5C'|'\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a quote after a quote\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\22\22|\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22\22\22|\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a quote over its own\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22a|\22\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22a\22|\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a round pair around a selection\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a <b> c\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a (<b>) c\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a square one from its end\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c">b<\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"[>b<]\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a curly one\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"<b>\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"{<b>}\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"quotes around a selection\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"<b>c\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22<b>\22c\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a closing bracket over a selection\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"(<b>)\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"()|)\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"back over a character\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a\F0\9F\91\8D\F0\9F\8F\BD|b\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"back over a pair\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"back over a square one\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"back over a curly one\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"back over quotes\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\22|\22\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"back over the end of a string\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22a\22|\22b\22\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22a|\22b\22\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"back over an escaped quote\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"back over the end of an empty string\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22\22|\22\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"back between two strings\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\22a.\22|\22b\22\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22a.|\22b\22\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"back over quotes before a bracket\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"(\22|\22)\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"back over half a pair\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"|]\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"back over a closing bracket\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"back over CRLF\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\0D\0A|b\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"back at the start\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"back over a selection\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"(>a\0Ab<)\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"ahead over a character\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a|e\CC\81b\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"ahead leaves a pair\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"|()\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"|)\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"ahead over CRLF\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a|\0D\0Ab\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ahead at the end\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a|\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"ahead over a selection\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a<bc>d\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|d\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a new line\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab|c\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"  \00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab\0A|c\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"it keeps the indent\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"  \09ab|\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"  \09ab\0A  \09|\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"from inside the indent it keeps that much\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"  |  a\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"  \0A  |  a\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"it steps in after {\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" if {|\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\09\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" if {\0A \09|\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"with blanks after the {\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"{  |a\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{  \0A  |a\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"between { and }\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"  {|}\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"  {\0A    |\0A  }\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"between them with CRLF\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"{\0D\0A  |\0D\0A}\0D\0A\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"before } alone\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|}\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\0A|}\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"the last line breaks as the one before it\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\0D\0Ab|\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a\0D\0Ab\0D\0A|\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"in place of a selection\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" {<a\0Ab>c\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" {\0A   |c\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a { of the line before is not counted\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"{\0A|\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"{\0A\0A|\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a step that is no indent\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"{|\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"or is too long\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"         \00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"indent a line\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\0Ab|c\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a\0A  b|c\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"an empty line alone\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"  |\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"indent lines but the empty\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a<b\0A\0Ac>d\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"\09a<b\0A\0A\09c>d\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"not one the selection only reaches\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c">a\0Ab\0A<c\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"  >a\0A  b\0A<c\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"only empty lines\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"<\0A\0A>a\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"by a step that is none\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" x\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"unindent a line\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"    a|\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"  a|\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"by a tab\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\09\09a|\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\09a|\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a tab and no space after it\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\09  a|\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"by what there is\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" a|\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"    \00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"with the cursor in the indent\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" |   a\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"|  a\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"lines with and without\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"<  a\0Ab\0A\09c>\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"<a\0Ab\0Ac>\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"nothing to take\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"comment a line\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"  // a|\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"uncomment it\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"with no space after it\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"//a|\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and one of two\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"//  a|\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"lines at the least indent\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"<    a\0A\0A  b>\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"<  //   a\0A\0A  // b>\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one of them a comment\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"<a\0A// b>\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"// <a\0A// // b>\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"all of them comments\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"<// a\0D\0A \0D\0A  //b>\00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"<a\0D\0A \0D\0A  b>\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a slash is not a comment\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"/ a|\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"// / a|\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a blank line\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"down\00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a|b\0Ac\0Ad\00" }, align 8
@.str.237 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"c\0Aa|b\0Ad\00" }, align 8
@.str.238 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"down to the end\00" }, align 8
@.str.239 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x\0Aa|\0Alast\00" }, align 8
@.str.240 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x\0Alast\0Aa|\00" }, align 8
@.str.241 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"down from the end\00" }, align 8
@.str.242 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\0Ab|\00" }, align 8
@.str.243 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"down, whole lines\00" }, align 8
@.str.244 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"<a\0Ab\0A>c\0Ad\00" }, align 8
@.str.245 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"c\0A<a\0Ab\0A>d\00" }, align 8
@.str.246 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"down, whole lines, to the end\00" }, align 8
@.str.247 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"c\0A>a\0Ab<\00" }, align 8
@.str.248 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"down, CRLF\00" }, align 8
@.str.249 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a|\0D\0Abc\0D\0A\00" }, align 8
@.str.250 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"bc\0D\0Aa|\0D\0A\00" }, align 8
@.str.251 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"down past an empty line\00" }, align 8
@.str.252 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a|\0A\0Ab\00" }, align 8
@.str.253 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\0Aa|\0Ab\00" }, align 8
@.str.254 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"up\00" }, align 8
@.str.255 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\0Ab\0Ac|d\0Ae\00" }, align 8
@.str.256 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\0Ac|d\0Ab\0Ae\00" }, align 8
@.str.257 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"up from the start\00" }, align 8
@.str.258 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"|a\0Ab\00" }, align 8
@.str.259 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"up from the end\00" }, align 8
@.str.260 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a\0Ab<c>\00" }, align 8
@.str.261 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"b<c>\0Aa\00" }, align 8
@.str.262 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"up, whole lines\00" }, align 8
@.str.263 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a\0A<b\0Ac\0A>d\00" }, align 8
@.str.264 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"<b\0Ac\0A>a\0Ad\00" }, align 8
@.str.265 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"up, CRLF\00" }, align 8
@.str.266 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ab\0D\0Ac|\0D\0Ad\00" }, align 8
@.str.267 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"c|\0D\0Aab\0D\0Ad\00" }, align 8
@.str.268 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"duplicate a line\00" }, align 8
@.str.269 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a|b\0Ac\00" }, align 8
@.str.270 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"ab\0Aa|b\0Ac\00" }, align 8
@.str.271 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"the only line\00" }, align 8
@.str.272 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab\0Aa|b\00" }, align 8
@.str.273 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the last line of CRLF\00" }, align 8
@.str.274 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a\0D\0Ab\0D\0Ab|\00" }, align 8
@.str.275 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a line of CRLF\00" }, align 8
@.str.276 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"|a\0D\0Ab\00" }, align 8
@.str.277 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a\0D\0A|a\0D\0Ab\00" }, align 8
@.str.278 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"lines\00" }, align 8
@.str.279 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x\0Aa<b\0Ac>d\0Ae\00" }, align 8
@.str.280 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x\0Aab\0Acd\0Aa<b\0Ac>d\0Ae\00" }, align 8
@.str.281 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"whole lines\00" }, align 8
@.str.282 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"<a\0Ab\0A>c\00" }, align 8
@.str.283 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a\0Ab\0A<a\0Ab\0A>c\00" }, align 8
@.str.284 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"delete a line\00" }, align 8
@.str.285 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"ab\0Ac|d\0Aefg\00" }, align 8
@.str.286 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"ab\0Ae|fg\00" }, align 8
@.str.287 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"the last line\00" }, align 8
@.str.288 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a\0D\0Abc|\00" }, align 8
@.str.289 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"the only one\00" }, align 8
@.str.290 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty text\00" }, align 8
@.str.291 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"an empty last line\00" }, align 8
@.str.292 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab\0A|\00" }, align 8
@.str.293 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"|ab\00" }, align 8
@.str.294 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"delete lines\00" }, align 8
@.str.295 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x\0Aa<b\0Ac>d\0Ay\00" }, align 8
@.str.296 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"x\0Ay|\00" }, align 8
@.str.297 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"delete whole lines\00" }, align 8
@.str.298 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"|c\00" }, align 8
@.str.299 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"delete all lines\00" }, align 8
@.str.300 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"<a\0Ab>\00" }, align 8
@.str.301 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.302 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c": nothing changes\00" }, align 8
@.str.303 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"{}\0A\00" }, align 8
@.str.304 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"no room to type\00" }, align 8
@.str.305 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.306 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"no room for a pair\00" }, align 8
@.str.307 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"no room for a new line\00" }, align 8
@.str.308 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"{}\00" }, align 8
@.str.309 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"no room for two deep indents\00" }, align 8
@.str.310 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"no room for one\00" }, align 8
@.str.311 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no room for an indent\00" }, align 8
@.str.312 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no room for a comment\00" }, align 8
@.str.313 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"no room to move a line\00" }, align 8
@.str.314 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"no room for a copy\00" }, align 8
@.str.315 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no more lines to type\00" }, align 8
@.str.316 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.317 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"no more lines to break\00" }, align 8
@.str.318 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no more lines to copy\00" }, align 8
@.str.319 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no more lines to move\00" }, align 8
@.str.320 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\C3\A9\00" }, align 8
@.str.321 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"not UTF-8\00" }, align 8
@.str.322 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"typing past the end\00" }, align 8
@.str.323 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"typing inside a character\00" }, align 8
@.str.324 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a pair from inside one\00" }, align 8
@.str.325 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a pair to past the end\00" }, align 8
@.str.326 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a new line past the end\00" }, align 8
@.str.327 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a new line inside a character\00" }, align 8
@.str.328 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"erasing past the end\00" }, align 8
@.str.329 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"erasing from before the start\00" }, align 8
@.str.330 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a line break in place of two bytes\00" }, align 8
@.str.331 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"leaves one byte of room\00" }, align 8
@.str.332 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"if (\C3\A9) {\0D\0A  \22a\22 [b]\0A}\0A\0A// end\00" }, align 8
@.str.333 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"every command from every place is made\00" }, align 8
@.str.334 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and allocates nothing\00" }, align 8
@.str.335 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and undone\00" }, align 8
@.str.336 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"ui editor text commands\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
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
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Selection.place(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #2
declare void @nish.Selection.select(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.TextBuffer.length(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextBuffer.boundary(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.text(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.slice(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.load(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextBuffer.begin(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef, double noundef) #2
declare void @nish.TextBuffer.commit(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare void @nish.TextBuffer.endRun(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.TextBuffer.undo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuffer.redo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.held(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.gapSize(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.TextBuffer.fromEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuffer.isRange(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #3
declare { i1, i32, i32 } @nish.TextBuffer.refusal(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuffer.cut(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.deleteLines(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare { i1, i32, i32 } @nish.duplicateLines(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare { i1, i32, i32 } @nish.eraseAhead(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, double noundef) #0
declare { i1, i32, i32 } @nish.eraseBack(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, double noundef) #0
declare { i1, i32, i32 } @nish.indentLines(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.moveLines(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i1 noundef zeroext) #0
declare { i1, i32, i32 } @nish.newLine(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.toggleComment(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef) #0
declare noundef zeroext i1 @nish.unindentLines(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i64 @llvm.smin.i64(i64, i64) #7
declare i64 @llvm.smax.i64(i64, i64) #7
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #7
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #7
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #7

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

define internal noundef nonnull align 8 dereferenceable(184) %struct.TextBuffer* @opened(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %made.addr = alloca %struct.nish_result.$TextBuffer.en$BufferError*, align 8
  %0 = call %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* %text)
  store %struct.nish_result.$TextBuffer.en$BufferError* %0, %struct.nish_result.$TextBuffer.en$BufferError** %made.addr, align 8
  %1 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %made.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i1 false)
  %7 = call i8* @nish_alloc_struct(i64 184)
  %8 = bitcast i8* %7 to %struct.TextBuffer*
  call void @nish.TextBuffer.constructor(%struct.TextBuffer* %8)
  ret %struct.TextBuffer* %8

if.end:
  %9 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %made.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %9, i32 0, i32 1
  %11 = load %struct.TextBuffer*, %struct.TextBuffer** %10, align 8
  ret %struct.TextBuffer* %11
}

define internal noundef nonnull align 8 i8* @nameOf({ i1, i32, i32 } %done) #1 {
entry:
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %error.addr = alloca i32, align 4
  %0 = extractvalue { i1, i32, i32 } %done, 0
  %1 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %done, 1
  %3 = trunc i32 %2 to i1
  %4 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i32, i32 } %done, 2
  %6 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  %11 = load i1, i1* %10, align 1
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i8* [ bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.false ]
  ret i8* %12

if.end:
  %13 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  store i32 %14, i32* %error.addr, align 4
  %15 = load i32, i32* %error.addr, align 4
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)

if.end.1:
  %17 = load i32, i32* %error.addr, align 4
  %18 = icmp eq i32 %17, 1
  br i1 %18, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*)

if.end.2:
  %19 = load i32, i32* %error.addr, align 4
  %20 = icmp eq i32 %19, 2
  br i1 %20, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %21 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %cond.true.1 ], [ bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), %cond.false.1 ]
  ret i8* %21
}

define internal noundef nonnull align 8 i8* @press(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, i32 noundef %key, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.1 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.2 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.3 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.4 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.5 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.6 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.7 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %0 = icmp eq i32 %key, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* %text, double 0x0000000000000000)
  %2 = extractvalue { i1, i32, i32 } %1, 0
  %3 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i32, i32 } %1, 1
  %5 = trunc i32 %4 to i1
  %6 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %5, i1* %6, align 1
  %7 = extractvalue { i1, i32, i32 } %1, 2
  %8 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i32, i32 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  %15 = load i1, i1* %14, align 1
  %16 = zext i1 %15 to i32
  %17 = insertvalue { i1, i32, i32 } %11, i32 %16, 1
  %18 = insertvalue { i1, i32, i32 } %17, i32 %13, 2
  %19 = call i8* @nameOf({ i1, i32, i32 } %18)
  ret i8* %19

if.end:
  %20 = icmp eq i32 %key, 1
  br i1 %20, label %if.then.1, label %if.end.1

if.then.1:
  %21 = call { i1, i32, i32 } @nish.eraseBack(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double 0x0000000000000000)
  %22 = extractvalue { i1, i32, i32 } %21, 0
  %23 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = extractvalue { i1, i32, i32 } %21, 1
  %25 = trunc i32 %24 to i1
  %26 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 1
  store i1 %25, i1* %26, align 1
  %27 = extractvalue { i1, i32, i32 } %21, 2
  %28 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = insertvalue { i1, i32, i32 } undef, i1 %30, 0
  %32 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 2
  %33 = load i32, i32* %32, align 4
  %34 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 1
  %35 = load i1, i1* %34, align 1
  %36 = zext i1 %35 to i32
  %37 = insertvalue { i1, i32, i32 } %31, i32 %36, 1
  %38 = insertvalue { i1, i32, i32 } %37, i32 %33, 2
  %39 = call i8* @nameOf({ i1, i32, i32 } %38)
  ret i8* %39

if.end.1:
  %40 = icmp eq i32 %key, 2
  br i1 %40, label %if.then.2, label %if.end.2

if.then.2:
  %41 = call { i1, i32, i32 } @nish.eraseAhead(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double 0x0000000000000000)
  %42 = extractvalue { i1, i32, i32 } %41, 0
  %43 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = extractvalue { i1, i32, i32 } %41, 1
  %45 = trunc i32 %44 to i1
  %46 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 1
  store i1 %45, i1* %46, align 1
  %47 = extractvalue { i1, i32, i32 } %41, 2
  %48 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 2
  store i32 %47, i32* %48, align 4
  %49 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = insertvalue { i1, i32, i32 } undef, i1 %50, 0
  %52 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 2
  %53 = load i32, i32* %52, align 4
  %54 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 1
  %55 = load i1, i1* %54, align 1
  %56 = zext i1 %55 to i32
  %57 = insertvalue { i1, i32, i32 } %51, i32 %56, 1
  %58 = insertvalue { i1, i32, i32 } %57, i32 %53, 2
  %59 = call i8* @nameOf({ i1, i32, i32 } %58)
  ret i8* %59

if.end.2:
  %60 = icmp eq i32 %key, 3
  br i1 %60, label %if.then.3, label %if.end.3

if.then.3:
  %61 = call { i1, i32, i32 } @nish.newLine(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* %text)
  %62 = extractvalue { i1, i32, i32 } %61, 0
  %63 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 0
  store i1 %62, i1* %63, align 1
  %64 = extractvalue { i1, i32, i32 } %61, 1
  %65 = trunc i32 %64 to i1
  %66 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 1
  store i1 %65, i1* %66, align 1
  %67 = extractvalue { i1, i32, i32 } %61, 2
  %68 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 2
  store i32 %67, i32* %68, align 4
  %69 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 0
  %70 = load i1, i1* %69, align 1
  %71 = insertvalue { i1, i32, i32 } undef, i1 %70, 0
  %72 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 2
  %73 = load i32, i32* %72, align 4
  %74 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 1
  %75 = load i1, i1* %74, align 1
  %76 = zext i1 %75 to i32
  %77 = insertvalue { i1, i32, i32 } %71, i32 %76, 1
  %78 = insertvalue { i1, i32, i32 } %77, i32 %73, 2
  %79 = call i8* @nameOf({ i1, i32, i32 } %78)
  ret i8* %79

if.end.3:
  %80 = icmp eq i32 %key, 4
  br i1 %80, label %if.then.4, label %if.end.4

if.then.4:
  %81 = call { i1, i32, i32 } @nish.indentLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* %text)
  %82 = extractvalue { i1, i32, i32 } %81, 0
  %83 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 0
  store i1 %82, i1* %83, align 1
  %84 = extractvalue { i1, i32, i32 } %81, 1
  %85 = trunc i32 %84 to i1
  %86 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 1
  store i1 %85, i1* %86, align 1
  %87 = extractvalue { i1, i32, i32 } %81, 2
  %88 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 2
  store i32 %87, i32* %88, align 4
  %89 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 0
  %90 = load i1, i1* %89, align 1
  %91 = insertvalue { i1, i32, i32 } undef, i1 %90, 0
  %92 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 2
  %93 = load i32, i32* %92, align 4
  %94 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 1
  %95 = load i1, i1* %94, align 1
  %96 = zext i1 %95 to i32
  %97 = insertvalue { i1, i32, i32 } %91, i32 %96, 1
  %98 = insertvalue { i1, i32, i32 } %97, i32 %93, 2
  %99 = call i8* @nameOf({ i1, i32, i32 } %98)
  ret i8* %99

if.end.4:
  %100 = icmp eq i32 %key, 5
  br i1 %100, label %if.then.5, label %if.end.5

if.then.5:
  %101 = call i1 @nish.unindentLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* %text)
  br i1 %101, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %102 = phi i8* [ bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.false ]
  ret i8* %102

if.end.5:
  %103 = icmp eq i32 %key, 6
  br i1 %103, label %if.then.6, label %if.end.6

if.then.6:
  %104 = call { i1, i32, i32 } @nish.toggleComment(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %105 = extractvalue { i1, i32, i32 } %104, 0
  %106 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = extractvalue { i1, i32, i32 } %104, 1
  %108 = trunc i32 %107 to i1
  %109 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 1
  store i1 %108, i1* %109, align 1
  %110 = extractvalue { i1, i32, i32 } %104, 2
  %111 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 2
  store i32 %110, i32* %111, align 4
  %112 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  %114 = insertvalue { i1, i32, i32 } undef, i1 %113, 0
  %115 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 2
  %116 = load i32, i32* %115, align 4
  %117 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 1
  %118 = load i1, i1* %117, align 1
  %119 = zext i1 %118 to i32
  %120 = insertvalue { i1, i32, i32 } %114, i32 %119, 1
  %121 = insertvalue { i1, i32, i32 } %120, i32 %116, 2
  %122 = call i8* @nameOf({ i1, i32, i32 } %121)
  ret i8* %122

if.end.6:
  %123 = icmp eq i32 %key, 7
  br i1 %123, label %lor.end, label %lor.rhs

lor.rhs:
  %124 = icmp eq i32 %key, 8
  br label %lor.end

lor.end:
  %125 = phi i1 [ true, %if.end.6 ], [ %124, %lor.rhs ]
  br i1 %125, label %if.then.7, label %if.end.7

if.then.7:
  %126 = icmp eq i32 %key, 7
  %127 = call { i1, i32, i32 } @nish.moveLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i1 %126)
  %128 = extractvalue { i1, i32, i32 } %127, 0
  %129 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 0
  store i1 %128, i1* %129, align 1
  %130 = extractvalue { i1, i32, i32 } %127, 1
  %131 = trunc i32 %130 to i1
  %132 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 1
  store i1 %131, i1* %132, align 1
  %133 = extractvalue { i1, i32, i32 } %127, 2
  %134 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 2
  store i32 %133, i32* %134, align 4
  %135 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 0
  %136 = load i1, i1* %135, align 1
  %137 = insertvalue { i1, i32, i32 } undef, i1 %136, 0
  %138 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 2
  %139 = load i32, i32* %138, align 4
  %140 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 1
  %141 = load i1, i1* %140, align 1
  %142 = zext i1 %141 to i32
  %143 = insertvalue { i1, i32, i32 } %137, i32 %142, 1
  %144 = insertvalue { i1, i32, i32 } %143, i32 %139, 2
  %145 = call i8* @nameOf({ i1, i32, i32 } %144)
  ret i8* %145

if.end.7:
  %146 = icmp eq i32 %key, 9
  br i1 %146, label %if.then.8, label %if.end.8

if.then.8:
  %147 = call { i1, i32, i32 } @nish.duplicateLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %148 = extractvalue { i1, i32, i32 } %147, 0
  %149 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 0
  store i1 %148, i1* %149, align 1
  %150 = extractvalue { i1, i32, i32 } %147, 1
  %151 = trunc i32 %150 to i1
  %152 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 1
  store i1 %151, i1* %152, align 1
  %153 = extractvalue { i1, i32, i32 } %147, 2
  %154 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 2
  store i32 %153, i32* %154, align 4
  %155 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 0
  %156 = load i1, i1* %155, align 1
  %157 = insertvalue { i1, i32, i32 } undef, i1 %156, 0
  %158 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 2
  %159 = load i32, i32* %158, align 4
  %160 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 1
  %161 = load i1, i1* %160, align 1
  %162 = zext i1 %161 to i32
  %163 = insertvalue { i1, i32, i32 } %157, i32 %162, 1
  %164 = insertvalue { i1, i32, i32 } %163, i32 %159, 2
  %165 = call i8* @nameOf({ i1, i32, i32 } %164)
  ret i8* %165

if.end.8:
  %166 = call i1 @nish.deleteLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  br i1 %166, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %167 = phi i8* [ bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), %cond.true.1 ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.false.1 ]
  ret i8* %167
}

define internal noundef nonnull align 8 i8* @shown(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture %cursor) #0 {
entry:
  %anchor.addr = alloca i32, align 4
  %head.addr = alloca i32, align 4
  %start.addr = alloca i8*, align 8
  %end.addr = alloca i8*, align 8
  %middle.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Selection, %struct.Selection* %cursor, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  store i32 %1, i32* %anchor.addr, align 4
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %cursor, i32 0, i32 1
  %3 = load i32, i32* %2, align 4, !tbaa !5
  store i32 %3, i32* %head.addr, align 4
  %4 = call i32 @nish.Selection.start(%struct.Selection* %cursor)
  %5 = call i64 @nish_arena_mark()
  %6 = call i8* @nish.TextBuffer.slice(%struct.TextBuffer* %buffer, i32 0, i32 %4)
  %7 = call i8* @nish_arena_keep(i64 %5, i8* %6)
  store i8* %7, i8** %start.addr, align 8
  %8 = call i32 @nish.Selection.end(%struct.Selection* %cursor)
  %9 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @nish.TextBuffer.slice(%struct.TextBuffer* %buffer, i32 %8, i32 %9)
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  store i8* %12, i8** %end.addr, align 8
  %13 = call i1 @nish.Selection.isEmpty(%struct.Selection* %cursor)
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load i8*, i8** %start.addr, align 8
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %16 = load i8*, i8** %end.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %15, i8* %16)
  ret i8* %17

if.end:
  %18 = call i32 @nish.Selection.start(%struct.Selection* %cursor)
  %19 = call i32 @nish.Selection.end(%struct.Selection* %cursor)
  %20 = call i64 @nish_arena_mark()
  %21 = call i8* @nish.TextBuffer.slice(%struct.TextBuffer* %buffer, i32 %18, i32 %19)
  %22 = call i8* @nish_arena_keep(i64 %20, i8* %21)
  store i8* %22, i8** %middle.addr, align 8
  %23 = load i32, i32* %anchor.addr, align 4
  %24 = load i32, i32* %head.addr, align 4
  %25 = icmp slt i32 %23, %24
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  %26 = load i8*, i8** %start.addr, align 8
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %28 = load i8*, i8** %middle.addr, align 8
  %29 = call i8* @nish_str_concat(i8* %27, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %31 = load i8*, i8** %end.addr, align 8
  %32 = call i8* @nish_str_concat(i8* %30, i8* %31)
  br label %cond.end

cond.false:
  %33 = load i8*, i8** %start.addr, align 8
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %35 = load i8*, i8** %middle.addr, align 8
  %36 = call i8* @nish_str_concat(i8* %34, i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %38 = load i8*, i8** %end.addr, align 8
  %39 = call i8* @nish_str_concat(i8* %37, i8* %38)
  br label %cond.end

cond.end:
  %40 = phi i8* [ %32, %cond.true ], [ %39, %cond.false ]
  ret i8* %40
}

define internal void @check(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %name, i8* noundef nonnull noalias readonly align 8 %from, i32 noundef %key, i8* noundef nonnull noalias readonly align 8 %text, i8* noundef nonnull noalias readonly align 8 %to) #0 {
entry:
  %bar.addr = alloca i32, align 4
  %open.addr = alloca i32, align 4
  %close.addr = alloca i32, align 4
  %first.addr = alloca i32, align 4
  %second.addr = alloca i32, align 4
  %rest.addr = alloca i8*, align 8
  %plain.addr = alloca i8*, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %done.addr = alloca i8*, align 8
  %isChanged.addr = alloca i1, align 1
  %0 = call i64 @nish_str_index_of(i8* %from, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  %1 = trunc i64 %0 to i32
  store i32 %1, i32* %bar.addr, align 4
  %2 = call i64 @nish_str_index_of(i8* %from, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %3 = trunc i64 %2 to i32
  store i32 %3, i32* %open.addr, align 4
  %4 = call i64 @nish_str_index_of(i8* %from, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  %5 = trunc i64 %4 to i32
  store i32 %5, i32* %close.addr, align 4
  %6 = load i32, i32* %bar.addr, align 4
  %7 = icmp sge i32 %6, 0
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = load i32, i32* %bar.addr, align 4
  br label %cond.end

cond.false:
  %9 = load i32, i32* %open.addr, align 4
  %10 = load i32, i32* %close.addr, align 4
  %11 = icmp slt i32 %9, %10
  br i1 %11, label %cond.true.1, label %cond.false.1

cond.true.1:
  %12 = load i32, i32* %open.addr, align 4
  br label %cond.end.1

cond.false.1:
  %13 = load i32, i32* %close.addr, align 4
  br label %cond.end.1

cond.end.1:
  %14 = phi i32 [ %12, %cond.true.1 ], [ %13, %cond.false.1 ]
  br label %cond.end

cond.end:
  %15 = phi i32 [ %8, %cond.true ], [ %14, %cond.end.1 ]
  store i32 %15, i32* %first.addr, align 4
  %16 = load i32, i32* %bar.addr, align 4
  %17 = icmp sge i32 %16, 0
  br i1 %17, label %cond.true.2, label %cond.false.2

cond.true.2:
  %18 = load i32, i32* %bar.addr, align 4
  br label %cond.end.2

cond.false.2:
  %19 = load i32, i32* %open.addr, align 4
  %20 = load i32, i32* %close.addr, align 4
  %21 = icmp slt i32 %19, %20
  br i1 %21, label %cond.true.3, label %cond.false.3

cond.true.3:
  %22 = load i32, i32* %close.addr, align 4
  br label %cond.end.3

cond.false.3:
  %23 = load i32, i32* %open.addr, align 4
  br label %cond.end.3

cond.end.3:
  %24 = phi i32 [ %22, %cond.true.3 ], [ %23, %cond.false.3 ]
  %25 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %24, i32 1)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end.2

cond.end.2:
  %28 = phi i32 [ %18, %cond.true.2 ], [ %26, %ovf.ok ]
  store i32 %28, i32* %second.addr, align 4
  %29 = bitcast i8* %from to i64*
  %30 = load i64, i64* %29, align 8
  %31 = load i32, i32* %bar.addr, align 4
  %32 = icmp sge i32 %31, 0
  br i1 %32, label %cond.true.4, label %cond.false.4

cond.true.4:
  %33 = load i32, i32* %second.addr, align 4
  %34 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %33, i32 1)
  %35 = extractvalue { i32, i1 } %34, 0
  %36 = extractvalue { i32, i1 } %34, 1
  br i1 %36, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  br label %cond.end.4

cond.false.4:
  %37 = load i32, i32* %second.addr, align 4
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %37, i32 2)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  br label %cond.end.4

cond.end.4:
  %41 = phi i32 [ %35, %ovf.ok.1 ], [ %39, %ovf.ok.2 ]
  %42 = sext i32 %41 to i64
  %43 = call i64 @llvm.smin.i64(i64 %42, i64 %30)
  %44 = call i64 @llvm.smax.i64(i64 %43, i64 0)
  %45 = bitcast i8* %from to i64*
  %46 = load i64, i64* %45, align 8
  %47 = trunc i64 %46 to i32
  %48 = sext i32 %47 to i64
  %49 = call i64 @llvm.smin.i64(i64 %48, i64 %30)
  %50 = call i64 @llvm.smax.i64(i64 %49, i64 0)
  %51 = call i64 @llvm.smin.i64(i64 %44, i64 %50)
  %52 = call i64 @llvm.smax.i64(i64 %44, i64 %50)
  %53 = sub i64 %52, %51
  %54 = getelementptr inbounds i8, i8* %from, i64 8
  %55 = getelementptr inbounds i8, i8* %54, i64 %51
  %56 = call i8* @nish_str_new(i8* %55, i64 %53)
  store i8* %56, i8** %rest.addr, align 8
  %57 = bitcast i8* %from to i64*
  %58 = load i64, i64* %57, align 8
  %59 = load i32, i32* %first.addr, align 4
  %60 = sext i32 %59 to i64
  %61 = call i64 @llvm.smin.i64(i64 %60, i64 %58)
  %62 = call i64 @llvm.smax.i64(i64 %61, i64 0)
  %63 = call i64 @llvm.smin.i64(i64 0, i64 %62)
  %64 = call i64 @llvm.smax.i64(i64 0, i64 %62)
  %65 = sub i64 %64, %63
  %66 = getelementptr inbounds i8, i8* %from, i64 8
  %67 = getelementptr inbounds i8, i8* %66, i64 %63
  %68 = call i8* @nish_str_new(i8* %67, i64 %65)
  %69 = load i32, i32* %bar.addr, align 4
  %70 = icmp sge i32 %69, 0
  br i1 %70, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %71 = bitcast i8* %from to i64*
  %72 = load i64, i64* %71, align 8
  %73 = load i32, i32* %first.addr, align 4
  %74 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %73, i32 1)
  %75 = extractvalue { i32, i1 } %74, 0
  %76 = extractvalue { i32, i1 } %74, 1
  br i1 %76, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %77 = sext i32 %75 to i64
  %78 = call i64 @llvm.smin.i64(i64 %77, i64 %72)
  %79 = call i64 @llvm.smax.i64(i64 %78, i64 0)
  %80 = load i32, i32* %second.addr, align 4
  %81 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %80, i32 1)
  %82 = extractvalue { i32, i1 } %81, 0
  %83 = extractvalue { i32, i1 } %81, 1
  br i1 %83, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %84 = sext i32 %82 to i64
  %85 = call i64 @llvm.smin.i64(i64 %84, i64 %72)
  %86 = call i64 @llvm.smax.i64(i64 %85, i64 0)
  %87 = call i64 @llvm.smin.i64(i64 %79, i64 %86)
  %88 = call i64 @llvm.smax.i64(i64 %79, i64 %86)
  %89 = sub i64 %88, %87
  %90 = getelementptr inbounds i8, i8* %from, i64 8
  %91 = getelementptr inbounds i8, i8* %90, i64 %87
  %92 = call i8* @nish_str_new(i8* %91, i64 %89)
  br label %cond.end.5

cond.end.5:
  %93 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), %cond.true.5 ], [ %92, %ovf.ok.4 ]
  %94 = call i8* @nish_str_concat(i8* %68, i8* %93)
  %95 = load i8*, i8** %rest.addr, align 8
  %96 = call i8* @nish_str_concat(i8* %94, i8* %95)
  store i8* %96, i8** %plain.addr, align 8
  %97 = load i8*, i8** %plain.addr, align 8
  %98 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %97)
  store %struct.TextBuffer* %98, %struct.TextBuffer** %buffer.addr, align 8
  %99 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %99, align 4, !tbaa !4
  %100 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %100, align 4, !tbaa !5
  %101 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %101, align 4, !tbaa !6
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %102 = load i32, i32* %open.addr, align 4
  %103 = load i32, i32* %close.addr, align 4
  %104 = icmp slt i32 %102, %103
  br i1 %104, label %if.then, label %if.else

if.then:
  %105 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %106 = load i32, i32* %first.addr, align 4
  %107 = load i32, i32* %second.addr, align 4
  call void @nish.Selection.select(%struct.Selection* %105, i32 %106, i32 %107)
  br label %if.end

if.else:
  %108 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %109 = load i32, i32* %second.addr, align 4
  %110 = load i32, i32* %first.addr, align 4
  call void @nish.Selection.select(%struct.Selection* %108, i32 %109, i32 %110)
  br label %if.end

if.end:
  %111 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %112 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %113 = call i8* @press(%struct.TextBuffer* %111, %struct.Selection* %112, i32 %key, i8* %text)
  store i8* %113, i8** %done.addr, align 8
  %114 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %115 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %116 = call i64 @nish_arena_mark()
  %117 = call i8* @shown(%struct.TextBuffer* %114, %struct.Selection* %115)
  %118 = call i8* @nish_arena_keep(i64 %116, i8* %117)
  %119 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %name, i8* %118, i8* %to)
  %120 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %121 = call i64 @nish_arena_mark()
  %122 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %120)
  %123 = call i8* @nish_arena_keep(i64 %121, i8* %122)
  %124 = load i8*, i8** %plain.addr, align 8
  %125 = call zeroext i1 @nish_str_eq(i8* %123, i8* %124)
  %126 = xor i1 %125, true
  store i1 %126, i1* %isChanged.addr, align 1
  %127 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [13 x i8] }* @.str.11 to i8*))
  %128 = load i8*, i8** %done.addr, align 8
  %129 = load i1, i1* %isChanged.addr, align 1
  br i1 %129, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  br label %cond.end.6

cond.end.6:
  %130 = phi i8* [ bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), %cond.true.6 ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.false.6 ]
  %131 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %127, i8* %128, i8* %130)
  %132 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.12 to i8*))
  %133 = load i1, i1* %isChanged.addr, align 1
  br i1 %133, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %134 = phi i8* [ bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), %cond.true.7 ], [ bitcast ({ i64, [13 x i8] }* @.str.14 to i8*), %cond.false.7 ]
  %135 = call i8* @nish_str_concat(i8* %132, i8* %134)
  %136 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %137 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %138 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %136, %struct.Selection* %137)
  %139 = load i1, i1* %isChanged.addr, align 1
  %140 = icmp eq i1 %138, %139
  br i1 %140, label %land.rhs, label %land.end

land.rhs:
  %141 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %142 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %141)
  %143 = xor i1 %142, true
  br label %land.end

land.end:
  %144 = phi i1 [ false, %cond.end.7 ], [ %143, %land.rhs ]
  %145 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %135, i1 %144)
  %146 = load i1, i1* %isChanged.addr, align 1
  br i1 %146, label %if.then.1, label %if.end.1

if.then.1:
  %147 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [9 x i8] }* @.str.15 to i8*))
  %148 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %149 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %150 = call i64 @nish_arena_mark()
  %151 = call i8* @shown(%struct.TextBuffer* %148, %struct.Selection* %149)
  %152 = call i8* @nish_arena_keep(i64 %150, i8* %151)
  %153 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %147, i8* %152, i8* %from)
  br label %if.end.1

if.end.1:
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 1, %cond.end.3 ], [ 0, %cond.true.4 ], [ 0, %cond.false.4 ], [ 0, %cond.false.5 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @checkTyping(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.20 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.21 to i8*), i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.23 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*), i32 0, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.25 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.26 to i8*), i32 0, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.27 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.29 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.30 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.31 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.32 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.35 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.36 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.38 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.39 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.40 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.42 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.43 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.45 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.46 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.47 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.48 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.49 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.50 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.51 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.52 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.53 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.55 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.56 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.58 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.59 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.60 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.50 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.62 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.63 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.64 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.66 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.67 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.69 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.70 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.71 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.72 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.73 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.74 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.75 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.76 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.77 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.79 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.80 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.81 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.82 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.83 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.84 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.85 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.86 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.87 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.88 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.89 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.90 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.91 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.92 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.93 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.94 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.95 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.37 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.96 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.97 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.98 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.99 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.100 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.101 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.102 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.103 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.104 to i8*), i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.50 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.105 to i8*))
  ret void
}

define internal void @checkErasing(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.106 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.107 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.108 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.32 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.109 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.57 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.110 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.53 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.111 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.112 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.113 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.114 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.115 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.116 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.77 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.117 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.118 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.112 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.119 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.120 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.121 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.122 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.123 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.124 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.125 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.126 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.105 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.127 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.128 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.129 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.47 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.47 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.130 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.131 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.44 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.132 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.133 to i8*), i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.134 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.135 to i8*), i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.136 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.137 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.138 to i8*), i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.139 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*), i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.141 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.142 to i8*), i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.143 to i8*))
  ret void
}

define internal void @checkNewLine(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.144 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.145 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.147 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.148 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.149 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.150 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.151 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.152 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.153 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.154 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.155 to i8*), i32 3, i8* bitcast ({ i64, [2 x i8] }* @.str.156 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.157 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.158 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.159 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.160 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.161 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.162 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.163 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.164 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.42 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.165 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.166 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.167 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.168 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.169 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.170 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.171 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.172 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.173 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.174 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.175 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.176 to i8*), i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.177 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.178 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.179 to i8*), i32 3, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.176 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.180 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.179 to i8*), i32 3, i8* bitcast ({ i64, [10 x i8] }* @.str.181 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.176 to i8*))
  ret void
}

define internal void @checkIndent(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.182 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.183 to i8*), i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.184 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.185 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.186 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.187 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.188 to i8*), i32 4, i8* bitcast ({ i64, [2 x i8] }* @.str.156 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.189 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.190 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.191 to i8*), i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.192 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.193 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.194 to i8*), i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.194 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.195 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*), i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.196 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.197 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.198 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.199 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.200 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.201 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.202 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.203 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.204 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.199 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.205 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.206 to i8*), i32 5, i8* bitcast ({ i64, [5 x i8] }* @.str.207 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.208 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.209 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.210 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.211 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.212 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.213 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.214 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*), i32 5, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.195 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.202 to i8*), i32 5, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.202 to i8*))
  ret void
}

define internal void @checkComment(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.215 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.199 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.216 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.217 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.216 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.199 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.218 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.219 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.220 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.221 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.206 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.222 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.223 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.224 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.225 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.226 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.227 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.228 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.229 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.230 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.231 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.232 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.233 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.234 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.186 to i8*), i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.186 to i8*))
  ret void
}

define internal void @checkMoving(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.235 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.236 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.237 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.238 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.239 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.240 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.241 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.242 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.242 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.243 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.244 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.245 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.246 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.191 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.247 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.248 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.249 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.250 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.251 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.252 to i8*), i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.253 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [3 x i8] }* @.str.254 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.255 to i8*), i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.256 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.257 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.258 to i8*), i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.258 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.259 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.260 to i8*), i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.261 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.262 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.263 to i8*), i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.264 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.265 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.266 to i8*), i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.267 to i8*))
  ret void
}

define internal void @checkCopying(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.268 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.269 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.270 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.271 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.272 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.273 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.170 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.274 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.275 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.276 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.277 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.278 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.279 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.280 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.282 to i8*), i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.283 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.284 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.285 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.286 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.287 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.288 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.289 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.145 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.290 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.291 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.292 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.293 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.294 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.295 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.296 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.297 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.282 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.298 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.299 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.300 to i8*), i32 10, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @filled(i8* noundef nonnull noalias readonly align 8 nocapture %first, i32 noundef %length) #0 {
entry:
  %count.addr = alloca i32, align 4
  %bytes.addr = alloca %struct.nish_array*, align 8
  %0 = bitcast i8* %first to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %length, i32 %2)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %4, i32* %count.addr, align 4
  %6 = load i32, i32* %count.addr, align 4
  %7 = icmp sgt i32 %6, 0
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = load i32, i32* %count.addr, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %9 = phi i32 [ %8, %cond.true ], [ 0, %cond.false ]
  %10 = sext i32 %9 to i64
  %11 = icmp ule i64 %10, 2147483647
  br i1 %11, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.301 to i8*))
  unreachable

len.ok:
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 %10, i64* %14, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 %10, i64* %15, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %16 = call i8* @nish_alloc_struct(i64 %10)
  call void @llvm.memset.p0i8.i64(i8* align 8 %16, i8 0, i64 %10, i1 false), !alias.scope !11, !noalias !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %13, %struct.nish_array** %bytes.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %21 = sub i64 %20, 0
  %22 = call i64 @llvm.smax.i64(i64 %21, i64 0)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %25 = bitcast i8* %24 to i8*
  %26 = getelementptr inbounds i8, i8* %25, i64 0
  call void @llvm.memset.p0i8.i64(i8* %26, i8 120, i64 %22, i1 false), !alias.scope !11, !noalias !10
  %27 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %28 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %31 = trunc i64 %30 to i32
  %32 = sext i32 %31 to i64
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %35 = getelementptr inbounds i8, i8* %34, i64 0
  %36 = sub i64 %32, 0
  %37 = call i8* @nish_str_new(i8* %35, i64 %36)
  %38 = call i8* @nish_str_concat(i8* %first, i8* %37)
  ret i8* %38

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef nonnull align 8 i8* @repeated(i8 noundef %byte, i32 noundef %count) #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %0 = icmp sgt i32 %count, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ %count, %cond.true ], [ 0, %cond.false ]
  %2 = sext i32 %1 to i64
  %3 = icmp ule i64 %2, 2147483647
  br i1 %3, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.301 to i8*))
  unreachable

len.ok:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 %2, i64* %6, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 %2, i64* %7, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %8 = call i8* @nish_alloc_struct(i64 %2)
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %2, i1 false), !alias.scope !11, !noalias !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  store %struct.nish_array* %5, %struct.nish_array** %bytes.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %13 = sub i64 %12, 0
  %14 = call i64 @llvm.smax.i64(i64 %13, i64 0)
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %17 = bitcast i8* %16 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 0
  call void @llvm.memset.p0i8.i64(i8* %18, i8 %byte, i64 %14, i1 false), !alias.scope !11, !noalias !10
  %19 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %20 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %23 = trunc i64 %22 to i32
  %24 = sext i32 %23 to i64
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %27 = getelementptr inbounds i8, i8* %26, i64 0
  %28 = sub i64 %24, 0
  %29 = call i8* @nish_str_new(i8* %27, i64 %28)
  ret i8* %29
}

define internal void @refuse(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %name, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, i32 noundef %anchor, i32 noundef %head, i32 noundef %key, i8* noundef nonnull noalias readonly align 8 %text, i8* noundef nonnull noalias readonly align 8 %error) #0 {
entry:
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %before.addr = alloca i8*, align 8
  %isSame.addr = alloca i1, align 1
  %0 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %1, align 4, !tbaa !5
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %2, align 4, !tbaa !6
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %3 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %3, i32 %anchor, i32 %head)
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %buffer)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  store i8* %6, i8** %before.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %8 = call i8* @press(%struct.TextBuffer* %buffer, %struct.Selection* %7, i32 %key, i8* %text)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %name, i8* %8, i8* %error)
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %buffer)
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  %13 = load i8*, i8** %before.addr, align 8
  %14 = call zeroext i1 @nish_str_eq(i8* %12, i8* %13)
  br i1 %14, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %15 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %16 = getelementptr inbounds %struct.Selection, %struct.Selection* %15, i32 0, i32 0
  %17 = load i32, i32* %16, align 4, !tbaa !4
  %18 = icmp eq i32 %17, %anchor
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %21 = getelementptr inbounds %struct.Selection, %struct.Selection* %20, i32 0, i32 1
  %22 = load i32, i32* %21, align 4, !tbaa !5
  %23 = icmp eq i32 %22, %head
  br label %land.end

land.end:
  %24 = phi i1 [ false, %land.end.1 ], [ %23, %land.rhs ]
  store i1 %24, i1* %isSame.addr, align 1
  %25 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [18 x i8] }* @.str.302 to i8*))
  %26 = load i1, i1* %isSame.addr, align 1
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %buffer)
  %28 = xor i1 %27, true
  br label %land.end.2

land.end.2:
  %29 = phi i1 [ false, %land.end ], [ %28, %land.rhs.2 ]
  %30 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %25, i1 %29)
  ret void
}

define internal void @checkRefusals(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %full.addr = alloca %struct.TextBuffer*, align 8
  %deep.addr = alloca %struct.TextBuffer*, align 8
  %blank.addr = alloca %struct.TextBuffer*, align 8
  %tall.addr = alloca %struct.TextBuffer*, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8], align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @filled(i8* bitcast ({ i64, [4 x i8] }* @.str.303 to i8*), i32 1048576)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %full.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.304 to i8*), %struct.TextBuffer* %4, i32 1, i32 1, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.305 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.306 to i8*), %struct.TextBuffer* %5, i32 0, i32 1, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.307 to i8*), %struct.TextBuffer* %6, i32 1, i32 1, i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @repeated(i8 32, i32 600000)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.308 to i8*))
  %11 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %10)
  store %struct.TextBuffer* %11, %struct.TextBuffer** %deep.addr, align 8
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %deep.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.309 to i8*), %struct.TextBuffer* %12, i32 600001, i32 600001, i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @repeated(i8 32, i32 1048576)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %15)
  store %struct.TextBuffer* %16, %struct.TextBuffer** %blank.addr, align 8
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %blank.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.310 to i8*), %struct.TextBuffer* %17, i32 1048576, i32 1048576, i32 3, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.311 to i8*), %struct.TextBuffer* %18, i32 0, i32 4, i32 4, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %19 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.312 to i8*), %struct.TextBuffer* %19, i32 0, i32 4, i32 6, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.313 to i8*), %struct.TextBuffer* %20, i32 4, i32 4, i32 8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %21 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.314 to i8*), %struct.TextBuffer* %21, i32 0, i32 0, i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %22 = sub nsw i32 50000, 1
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @repeated(i8 10, i32 %22)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  %26 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %25)
  store %struct.TextBuffer* %26, %struct.TextBuffer** %tall.addr, align 8
  %27 = load %struct.TextBuffer*, %struct.TextBuffer** %tall.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.315 to i8*), %struct.TextBuffer* %27, i32 0, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.316 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %tall.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.317 to i8*), %struct.TextBuffer* %28, i32 0, i32 0, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %29 = load %struct.TextBuffer*, %struct.TextBuffer** %tall.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.318 to i8*), %struct.TextBuffer* %29, i32 0, i32 0, i32 9, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %tall.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.319 to i8*), %struct.TextBuffer* %30, i32 0, i32 0, i32 7, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*))
  %31 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [4 x i8] }* @.str.320 to i8*))
  store %struct.TextBuffer* %31, %struct.TextBuffer** %buffer.addr, align 8
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %33, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %34, align 8, !alias.scope !10, !noalias !11, !tbaa !16
  %35 = bitcast [1 x i8]* %arr.data to i8*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %35, i8** %36, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %37 = bitcast i8* %35 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 0
  store i8 195, i8* %38, align 1, !alias.scope !11, !noalias !10, !tbaa !19
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !10, !noalias !11, !tbaa !15
  %41 = icmp ule i64 0, 1
  %42 = icmp ule i64 1, %40
  %43 = and i1 %41, %42
  br i1 %43, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 1, i64 %40)
  unreachable

bytes.ok:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !10, !noalias !11, !tbaa !17
  %46 = getelementptr inbounds i8, i8* %45, i64 0
  %47 = sub i64 1, 0
  %48 = call i8* @nish_str_new(i8* %46, i64 %47)
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.321 to i8*), %struct.TextBuffer* %32, i32 0, i32 0, i32 0, i8* %48, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %49 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.322 to i8*), %struct.TextBuffer* %49, i32 9, i32 9, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.305 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.323 to i8*), %struct.TextBuffer* %50, i32 2, i32 2, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.305 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %51 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.324 to i8*), %struct.TextBuffer* %51, i32 0, i32 2, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %52 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.325 to i8*), %struct.TextBuffer* %52, i32 9, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %53 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.326 to i8*), %struct.TextBuffer* %53, i32 0, i32 9, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %54 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.327 to i8*), %struct.TextBuffer* %54, i32 2, i32 3, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.328 to i8*), %struct.TextBuffer* %55, i32 0, i32 9, i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @refuse(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.329 to i8*), %struct.TextBuffer* %56, i32 -1, i32 1, i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %57 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %57, align 4, !tbaa !4
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %58, align 4, !tbaa !5
  %59 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %59, align 4, !tbaa !6
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %60 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %60, i32 3, i32 5)
  %61 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %62 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %63 = call i8* @press(%struct.TextBuffer* %61, %struct.Selection* %62, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*))
  %64 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.330 to i8*), i8* %63, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
  %65 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %66 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %65)
  %67 = sub nsw i32 1048576, 1
  %68 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.331 to i8*), i32 %66, i32 %67)
  ret void
}

define internal noundef i32 @pressAll(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor) #0 {
entry:
  %changes.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %place.addr = alloca i32, align 4
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.1 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.2 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.3 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.4 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.5 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.6 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.7 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.8 = alloca %struct.nish_result.bool.en$BufferError, align 8
  %nish_result.bool.en$BufferError.obj.9 = alloca %struct.nish_result.bool.en$BufferError, align 8
  store i32 0, i32* %changes.addr, align 4
  store i32 0, i32* %at.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %at.addr, align 4
  %1 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  %2 = icmp slt i32 %0, %1
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load i32, i32* %at.addr, align 4
  %4 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %3)
  store i32 %4, i32* %place.addr, align 4
  %5 = load i32, i32* %place.addr, align 4
  %6 = load i32, i32* %place.addr, align 4
  %7 = load i32, i32* %at.addr, align 4
  %8 = and i32 %7, 7
  %9 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %8)
  %10 = extractvalue { i32, i1 } %9, 0
  %11 = extractvalue { i32, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok

ovf.ok:
  %12 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %10)
  call void @nish.Selection.select(%struct.Selection* %cursor, i32 %5, i32 %12)
  %13 = load i32, i32* %changes.addr, align 4
  %14 = call { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*), double 0x0000000000000000)
  %15 = extractvalue { i1, i32, i32 } %14, 0
  %16 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %15, i1* %16, align 1
  %17 = extractvalue { i1, i32, i32 } %14, 1
  %18 = trunc i32 %17 to i1
  %19 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %18, i1* %19, align 1
  %20 = extractvalue { i1, i32, i32 } %14, 2
  %21 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %20, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  br i1 %24, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %25 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %13, i32 %25)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %27, i32* %changes.addr, align 4
  %29 = load i32, i32* %changes.addr, align 4
  %30 = call { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*), double 0x0000000000000000)
  %31 = extractvalue { i1, i32, i32 } %30, 0
  %32 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = extractvalue { i1, i32, i32 } %30, 1
  %34 = trunc i32 %33 to i1
  %35 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 1
  store i1 %34, i1* %35, align 1
  %36 = extractvalue { i1, i32, i32 } %30, 2
  %37 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 2
  store i32 %36, i32* %37, align 4
  %38 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.1, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = call i1 @llvm.expect.i1(i1 %39, i1 true)
  br i1 %40, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %41 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %29, i32 %41)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  br i1 %44, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %43, i32* %changes.addr, align 4
  %45 = load i32, i32* %changes.addr, align 4
  %46 = call { i1, i32, i32 } @nish.eraseBack(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double 0x0000000000000000)
  %47 = extractvalue { i1, i32, i32 } %46, 0
  %48 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 0
  store i1 %47, i1* %48, align 1
  %49 = extractvalue { i1, i32, i32 } %46, 1
  %50 = trunc i32 %49 to i1
  %51 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 1
  store i1 %50, i1* %51, align 1
  %52 = extractvalue { i1, i32, i32 } %46, 2
  %53 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 2
  store i32 %52, i32* %53, align 4
  %54 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.2, i32 0, i32 0
  %55 = load i1, i1* %54, align 1
  %56 = call i1 @llvm.expect.i1(i1 %55, i1 true)
  br i1 %56, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %57 = phi i32 [ 1, %cond.true.2 ], [ 0, %cond.false.2 ]
  %58 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %45, i32 %57)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %59, i32* %changes.addr, align 4
  %61 = load i32, i32* %changes.addr, align 4
  %62 = call { i1, i32, i32 } @nish.eraseAhead(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double 0x0000000000000000)
  %63 = extractvalue { i1, i32, i32 } %62, 0
  %64 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 0
  store i1 %63, i1* %64, align 1
  %65 = extractvalue { i1, i32, i32 } %62, 1
  %66 = trunc i32 %65 to i1
  %67 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 1
  store i1 %66, i1* %67, align 1
  %68 = extractvalue { i1, i32, i32 } %62, 2
  %69 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 2
  store i32 %68, i32* %69, align 4
  %70 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.3, i32 0, i32 0
  %71 = load i1, i1* %70, align 1
  %72 = call i1 @llvm.expect.i1(i1 %71, i1 true)
  br i1 %72, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  br label %cond.end.3

cond.end.3:
  %73 = phi i32 [ 1, %cond.true.3 ], [ 0, %cond.false.3 ]
  %74 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %73)
  %75 = extractvalue { i32, i1 } %74, 0
  %76 = extractvalue { i32, i1 } %74, 1
  br i1 %76, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %75, i32* %changes.addr, align 4
  %77 = load i32, i32* %changes.addr, align 4
  %78 = call { i1, i32, i32 } @nish.newLine(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*))
  %79 = extractvalue { i1, i32, i32 } %78, 0
  %80 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 0
  store i1 %79, i1* %80, align 1
  %81 = extractvalue { i1, i32, i32 } %78, 1
  %82 = trunc i32 %81 to i1
  %83 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 1
  store i1 %82, i1* %83, align 1
  %84 = extractvalue { i1, i32, i32 } %78, 2
  %85 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 2
  store i32 %84, i32* %85, align 4
  %86 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.4, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = call i1 @llvm.expect.i1(i1 %87, i1 true)
  br i1 %88, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  br label %cond.end.4

cond.end.4:
  %89 = phi i32 [ 1, %cond.true.4 ], [ 0, %cond.false.4 ]
  %90 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %77, i32 %89)
  %91 = extractvalue { i32, i1 } %90, 0
  %92 = extractvalue { i32, i1 } %90, 1
  br i1 %92, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %91, i32* %changes.addr, align 4
  %93 = load i32, i32* %changes.addr, align 4
  %94 = call { i1, i32, i32 } @nish.indentLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*))
  %95 = extractvalue { i1, i32, i32 } %94, 0
  %96 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 0
  store i1 %95, i1* %96, align 1
  %97 = extractvalue { i1, i32, i32 } %94, 1
  %98 = trunc i32 %97 to i1
  %99 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 1
  store i1 %98, i1* %99, align 1
  %100 = extractvalue { i1, i32, i32 } %94, 2
  %101 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 2
  store i32 %100, i32* %101, align 4
  %102 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.5, i32 0, i32 0
  %103 = load i1, i1* %102, align 1
  %104 = call i1 @llvm.expect.i1(i1 %103, i1 true)
  br i1 %104, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  br label %cond.end.5

cond.end.5:
  %105 = phi i32 [ 1, %cond.true.5 ], [ 0, %cond.false.5 ]
  %106 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %93, i32 %105)
  %107 = extractvalue { i32, i1 } %106, 0
  %108 = extractvalue { i32, i1 } %106, 1
  br i1 %108, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %107, i32* %changes.addr, align 4
  %109 = load i32, i32* %changes.addr, align 4
  %110 = call { i1, i32, i32 } @nish.toggleComment(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %111 = extractvalue { i1, i32, i32 } %110, 0
  %112 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 0
  store i1 %111, i1* %112, align 1
  %113 = extractvalue { i1, i32, i32 } %110, 1
  %114 = trunc i32 %113 to i1
  %115 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 1
  store i1 %114, i1* %115, align 1
  %116 = extractvalue { i1, i32, i32 } %110, 2
  %117 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 2
  store i32 %116, i32* %117, align 4
  %118 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.6, i32 0, i32 0
  %119 = load i1, i1* %118, align 1
  %120 = call i1 @llvm.expect.i1(i1 %119, i1 true)
  br i1 %120, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  br label %cond.end.6

cond.end.6:
  %121 = phi i32 [ 1, %cond.true.6 ], [ 0, %cond.false.6 ]
  %122 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %109, i32 %121)
  %123 = extractvalue { i32, i1 } %122, 0
  %124 = extractvalue { i32, i1 } %122, 1
  br i1 %124, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i32 %123, i32* %changes.addr, align 4
  %125 = load i32, i32* %changes.addr, align 4
  %126 = call { i1, i32, i32 } @nish.duplicateLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %127 = extractvalue { i1, i32, i32 } %126, 0
  %128 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 0
  store i1 %127, i1* %128, align 1
  %129 = extractvalue { i1, i32, i32 } %126, 1
  %130 = trunc i32 %129 to i1
  %131 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 1
  store i1 %130, i1* %131, align 1
  %132 = extractvalue { i1, i32, i32 } %126, 2
  %133 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 2
  store i32 %132, i32* %133, align 4
  %134 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.7, i32 0, i32 0
  %135 = load i1, i1* %134, align 1
  %136 = call i1 @llvm.expect.i1(i1 %135, i1 true)
  br i1 %136, label %cond.true.7, label %cond.false.7

cond.true.7:
  br label %cond.end.7

cond.false.7:
  br label %cond.end.7

cond.end.7:
  %137 = phi i32 [ 1, %cond.true.7 ], [ 0, %cond.false.7 ]
  %138 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %125, i32 %137)
  %139 = extractvalue { i32, i1 } %138, 0
  %140 = extractvalue { i32, i1 } %138, 1
  br i1 %140, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  store i32 %139, i32* %changes.addr, align 4
  %141 = load i32, i32* %changes.addr, align 4
  %142 = call { i1, i32, i32 } @nish.moveLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i1 false)
  %143 = extractvalue { i1, i32, i32 } %142, 0
  %144 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.8, i32 0, i32 0
  store i1 %143, i1* %144, align 1
  %145 = extractvalue { i1, i32, i32 } %142, 1
  %146 = trunc i32 %145 to i1
  %147 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.8, i32 0, i32 1
  store i1 %146, i1* %147, align 1
  %148 = extractvalue { i1, i32, i32 } %142, 2
  %149 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.8, i32 0, i32 2
  store i32 %148, i32* %149, align 4
  %150 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.8, i32 0, i32 0
  %151 = load i1, i1* %150, align 1
  %152 = call i1 @llvm.expect.i1(i1 %151, i1 true)
  br i1 %152, label %cond.true.8, label %cond.false.8

cond.true.8:
  br label %cond.end.8

cond.false.8:
  br label %cond.end.8

cond.end.8:
  %153 = phi i32 [ 1, %cond.true.8 ], [ 0, %cond.false.8 ]
  %154 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %141, i32 %153)
  %155 = extractvalue { i32, i1 } %154, 0
  %156 = extractvalue { i32, i1 } %154, 1
  br i1 %156, label %ovf.fail, label %ovf.ok.9

ovf.ok.9:
  store i32 %155, i32* %changes.addr, align 4
  %157 = load i32, i32* %changes.addr, align 4
  %158 = call { i1, i32, i32 } @nish.moveLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i1 true)
  %159 = extractvalue { i1, i32, i32 } %158, 0
  %160 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.9, i32 0, i32 0
  store i1 %159, i1* %160, align 1
  %161 = extractvalue { i1, i32, i32 } %158, 1
  %162 = trunc i32 %161 to i1
  %163 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.9, i32 0, i32 1
  store i1 %162, i1* %163, align 1
  %164 = extractvalue { i1, i32, i32 } %158, 2
  %165 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.9, i32 0, i32 2
  store i32 %164, i32* %165, align 4
  %166 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj.9, i32 0, i32 0
  %167 = load i1, i1* %166, align 1
  %168 = call i1 @llvm.expect.i1(i1 %167, i1 true)
  br i1 %168, label %cond.true.9, label %cond.false.9

cond.true.9:
  br label %cond.end.9

cond.false.9:
  br label %cond.end.9

cond.end.9:
  %169 = phi i32 [ 1, %cond.true.9 ], [ 0, %cond.false.9 ]
  %170 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %157, i32 %169)
  %171 = extractvalue { i32, i1 } %170, 0
  %172 = extractvalue { i32, i1 } %170, 1
  br i1 %172, label %ovf.fail, label %ovf.ok.10

ovf.ok.10:
  store i32 %171, i32* %changes.addr, align 4
  %173 = load i32, i32* %changes.addr, align 4
  %174 = call i1 @nish.unindentLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* bitcast ({ i64, [3 x i8] }* @.str.146 to i8*))
  br i1 %174, label %cond.true.10, label %cond.false.10

cond.true.10:
  br label %cond.end.10

cond.false.10:
  br label %cond.end.10

cond.end.10:
  %175 = phi i32 [ 1, %cond.true.10 ], [ 0, %cond.false.10 ]
  %176 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %173, i32 %175)
  %177 = extractvalue { i32, i1 } %176, 0
  %178 = extractvalue { i32, i1 } %176, 1
  br i1 %178, label %ovf.fail, label %ovf.ok.11

ovf.ok.11:
  store i32 %177, i32* %changes.addr, align 4
  %179 = load i32, i32* %changes.addr, align 4
  %180 = call i1 @nish.deleteLines(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  br i1 %180, label %cond.true.11, label %cond.false.11

cond.true.11:
  br label %cond.end.11

cond.false.11:
  br label %cond.end.11

cond.end.11:
  %181 = phi i32 [ 1, %cond.true.11 ], [ 0, %cond.false.11 ]
  %182 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %179, i32 %181)
  %183 = extractvalue { i32, i1 } %182, 0
  %184 = extractvalue { i32, i1 } %182, 1
  br i1 %184, label %ovf.fail, label %ovf.ok.12

ovf.ok.12:
  store i32 %183, i32* %changes.addr, align 4
  br label %while.cond

while.cond:
  %185 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  br i1 %185, label %while.body, label %while.end

while.body:
  %186 = load i32, i32* %changes.addr, align 4
  %187 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %186, i32 1)
  %188 = extractvalue { i32, i1 } %187, 0
  %189 = extractvalue { i32, i1 } %187, 1
  br i1 %189, label %ovf.fail, label %ovf.ok.13

ovf.ok.13:
  store i32 %188, i32* %changes.addr, align 4
  br label %while.cond

while.end:
  br label %for.inc

for.inc:
  %190 = load i32, i32* %at.addr, align 4
  %191 = add nsw i32 %190, 1
  store i32 %191, i32* %at.addr, align 4
  br label %for.cond

for.end:
  %192 = load i32, i32* %changes.addr, align 4
  ret i32 %192

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkArena(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %before.addr = alloca i64, align 8
  %changes.addr = alloca i32, align 4
  %isFree.addr = alloca i1, align 1
  store i8* bitcast ({ i64, [31 x i8] }* @.str.332 to i8*), i8** %text.addr, align 8
  %0 = load i8*, i8** %text.addr, align 8
  %1 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %0)
  store %struct.TextBuffer* %1, %struct.TextBuffer** %buffer.addr, align 8
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !4
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !5
  %4 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %4, align 4, !tbaa !6
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %5 = call i64 @nish_arena_mark()
  store i64 %5, i64* %before.addr, align 8
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %8 = call i32 @pressAll(%struct.TextBuffer* %6, %struct.Selection* %7)
  store i32 %8, i32* %changes.addr, align 4
  %9 = call i64 @nish_arena_mark()
  %10 = load i64, i64* %before.addr, align 8
  %11 = icmp eq i64 %9, %10
  store i1 %11, i1* %isFree.addr, align 1
  %12 = load i32, i32* %changes.addr, align 4
  %13 = load i8*, i8** %text.addr, align 8
  %14 = bitcast i8* %13 to i64*
  %15 = load i64, i64* %14, align 8
  %16 = trunc i64 %15 to i32
  %17 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 20, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok

ovf.ok:
  %20 = icmp sgt i32 %12, %18
  %21 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.333 to i8*), i1 %20)
  %22 = load i1, i1* %isFree.addr, align 1
  %23 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.334 to i8*), i1 %22)
  %24 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = load i8*, i8** %text.addr, align 8
  %29 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.335 to i8*), i8* %27, i8* %28)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [24 x i8] }* @.str.336 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkTyping(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkErasing(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkNewLine(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkIndent(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkComment(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkMoving(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCopying(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRefusals(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkArena(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %10 = call i32 @nish.Suite.done(%struct.Suite* %9)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %10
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
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Selection", !2, i64 0, !2, i64 4, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{!3, !2, i64 8}
!7 = !{!"nish array"}
!8 = !{!"header", !7}
!9 = !{!"elements", !7}
!10 = !{!8}
!11 = !{!9}
!12 = !{!"header i64", !1, i64 0}
!13 = !{!"header ptr", !1, i64 0}
!14 = !{!"array header", !12, i64 0, !12, i64 8, !13, i64 16}
!15 = !{!14, !12, i64 0}
!16 = !{!14, !12, i64 8}
!17 = !{!14, !13, i64 16}
!18 = !{!"element i8", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
