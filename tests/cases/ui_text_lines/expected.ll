%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array* }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32 }
%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_const_0_LONE.data = private unnamed_addr constant [3 x i32] [i32 65, i32 128, i32 66], align 16
@nish_const_0_LONE = internal constant %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_const_0_LONE.data to i8*) }, align 8
@nish_const_0_SHORT.data = private unnamed_addr constant [2 x i32] [i32 195, i32 65], align 16
@nish_const_0_SHORT = internal constant %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x i32]* @nish_const_0_SHORT.data to i8*) }, align 8
@nish_const_0_ENDED.data = private unnamed_addr constant [3 x i32] [i32 65, i32 226, i32 128], align 16
@nish_const_0_ENDED = internal constant %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_const_0_ENDED.data to i8*) }, align 8
@nish_const_0_LONG_TWO.data = private unnamed_addr constant [2 x i32] [i32 193, i32 129], align 16
@nish_const_0_LONG_TWO = internal constant %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x i32]* @nish_const_0_LONG_TWO.data to i8*) }, align 8
@nish_const_0_LONG_THREE.data = private unnamed_addr constant [3 x i32] [i32 224, i32 129, i32 129], align 16
@nish_const_0_LONG_THREE = internal constant %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_const_0_LONG_THREE.data to i8*) }, align 8
@nish_const_0_LONG_FOUR.data = private unnamed_addr constant [4 x i32] [i32 240, i32 128, i32 129, i32 129], align 16
@nish_const_0_LONG_FOUR = internal constant %struct.nish_array { i64 4, i64 4, i8* bitcast ([4 x i32]* @nish_const_0_LONG_FOUR.data to i8*) }, align 8
@nish_const_0_HALF.data = private unnamed_addr constant [4 x i32] [i32 237, i32 160, i32 128, i32 65], align 16
@nish_const_0_HALF = internal constant %struct.nish_array { i64 4, i64 4, i8* bitcast ([4 x i32]* @nish_const_0_HALF.data to i8*) }, align 8
@nish_const_0_PAST.data = private unnamed_addr constant [5 x i32] [i32 244, i32 144, i32 128, i32 128, i32 65], align 16
@nish_const_0_PAST = internal constant %struct.nish_array { i64 5, i64 5, i8* bitcast ([5 x i32]* @nish_const_0_PAST.data to i8*) }, align 8
@nish_const_0_FIVE.data = private unnamed_addr constant [2 x i32] [i32 248, i32 65], align 16
@nish_const_0_FIVE = internal constant %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x i32]* @nish_const_0_FIVE.data to i8*) }, align 8
@nish_const_0_TWICE.data = private unnamed_addr constant [3 x i32] [i32 195, i32 195, i32 169], align 16
@nish_const_0_TWICE = internal constant %struct.nish_array { i64 3, i64 3, i8* bitcast ([3 x i32]* @nish_const_0_TWICE.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello world\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a text with room is one line\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"helloworld\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a unit less breaks it at the space\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello|world\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"spaces after a word do not need room\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"hello   hello\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"hello\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"hello|hello\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a line breaks as late as it can\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a b c d\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a b c\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"abc|d\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a hyphen in a word ends a line\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"well-known\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"well-kn\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"well-|known\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a hyphen has to fit\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"well\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"well|-|kno|wn\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a hyphen before a word does not\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab -cd\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab -c\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab|-cd\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nor does one of two\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab--cd\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab--c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"ab--c|d\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"nor the last of a word\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab- cd\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab- c\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab-|cd\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"a word that is too long breaks where the line ends\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"abcdef\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"abc|def\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"one glyph is on a line that is too narrow for it\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a|b|c\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a line feed ends a line\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\0A\0Ab\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a||b\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"one at the end adds no line\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a\0A\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a tab is a space\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab\09cd\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab|cd\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"no room is as narrow as the longest word\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aaa hello well-known\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"aaa|hello|well-|known\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"one two three four\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a text that fits is not cut\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one two\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"onetwo|three|four\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the last line ends in an ellipsis\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"two\E2\80\A6\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one|two\E2\80\A6\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"which can be within a word\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"onetwo|threef\E2\80\A6\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a line feed after the last line cuts it too\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one\0Atwo\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"one\E2\80\A6\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"one at the end of it does not\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"one\0A\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"an ellipsis with no room is alone\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E2\80\A6\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"no room is as wide as the ellipsis\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and as wide as that\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a cut text says so\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and not when it fits after all\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nothing was read\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"nor broken\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"AV\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the font has kerning for AV\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the second glyph is nearer by it\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the line is narrower\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a line is as high as the font says\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"its baseline is the ascent\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"A V\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"two lines\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"at 16 pixels each is 18.75 high\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a line starts at its left\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a line past the last starts after every glyph\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and so does one before the first\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a glyph past the last is 0\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"at 0\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"nothing shows at a size of 0\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"nor takes room\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an empty text has no lines\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and no height\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one, two and three bytes\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"e\C3\A9\C3\BC\E2\80\93\E2\80\99\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a glyph the font lacks is glyph 0\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\D0\96b\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a#b\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"four bytes\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"A\F0\9F\98\80\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a byte of no code point\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"A#B\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a code point cut short\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"#A\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one cut short by the end\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"A#\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one cut short by another\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"#\C3\A9\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"two bytes for a character of one\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"##\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"three bytes for it\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"#\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"four bytes for it\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"half of a pair\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"past the last code point\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a byte that starts none\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"AAAAAAAAAA\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a font without an ellipsis gets three dots\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"AA###\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"each as wide as a dot\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a line gap is in the height\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ui_text_lines\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"the fonts are read\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one is not\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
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
declare noundef zeroext i1 @nish.Font.has(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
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
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull readonly align 8 dereferenceable(24) nocapture, double noundef, i32 noundef) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(24), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(24)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, i32 noundef) #0
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture) #3
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(144) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef align 8 %struct.Font* @fixture() #0
declare noundef nonnull align 8 i8* @spell(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(144) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(88) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture, i32 noundef) #3
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(88) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(88) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #1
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
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #6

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

define internal noundef nonnull align 8 i8* @broken(%struct.Face* noundef nonnull align 8 dereferenceable(24) %face, i8* noundef nonnull noalias readonly align 8 %text, double noundef %room, i32 noundef %most) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call i8* @nish_alloc_struct(i64 144)
  %1 = bitcast i8* %0 to %struct.TextLines*
  %2 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !9
  %5 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !10
  %6 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !11
  %7 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %7, align 8, !tbaa !12
  %8 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store i1 false, i1* %8, align 1, !tbaa !13
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !25
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %20 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !26
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !27
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !28
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %38 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !29
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_array*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  store i64 0, i64* %42, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  store i8* null, i8** %43, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %40, %struct.nish_array** %44, align 8, !tbaa !30
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 0, i64* %48, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* null, i8** %49, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %50 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %46, %struct.nish_array** %50, align 8, !tbaa !31
  %51 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %51, align 8, !tbaa !32
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store i32 0, i32* %52, align 4, !tbaa !33
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %53, align 4, !tbaa !34
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %54, align 4, !tbaa !35
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %55, align 4, !tbaa !36
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %56, align 4, !tbaa !37
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %57, align 4, !tbaa !38
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %58 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %58, %struct.Face* %face, i8* %text)
  %59 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %59, double 0x40A0000000000000, double %room, i32 %most)
  %60 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %61 = load %struct.Font*, %struct.Font** %60, align 8, !tbaa !40
  %62 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %63 = call i64 @nish_arena_mark()
  %64 = call i8* @spell(%struct.Font* %61, %struct.TextLines* %62)
  %65 = call i8* @nish_arena_keep(i64 %63, i8* %64)
  ret i8* %65
}

define internal noundef double @wide(%struct.Face* noundef nonnull align 8 dereferenceable(24) %face, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call i8* @nish_alloc_struct(i64 144)
  %1 = bitcast i8* %0 to %struct.TextLines*
  %2 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !9
  %5 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !10
  %6 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !11
  %7 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %7, align 8, !tbaa !12
  %8 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store i1 false, i1* %8, align 1, !tbaa !13
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !25
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %20 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !26
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !27
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !28
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %38 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !29
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_array*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  store i64 0, i64* %42, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  store i8* null, i8** %43, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %40, %struct.nish_array** %44, align 8, !tbaa !30
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 0, i64* %48, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* null, i8** %49, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %50 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %46, %struct.nish_array** %50, align 8, !tbaa !31
  %51 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %51, align 8, !tbaa !32
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store i32 0, i32* %52, align 4, !tbaa !33
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %53, align 4, !tbaa !34
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %54, align 4, !tbaa !35
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %55, align 4, !tbaa !36
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %56, align 4, !tbaa !37
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %57, align 4, !tbaa !38
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %58 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %58, %struct.Face* %face, i8* %text)
  %59 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %59, double 0x40A0000000000000, double 0x412E848000000000, i32 0)
  %60 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %60, i32 0, i32 0
  %62 = load double, double* %61, align 8, !tbaa !7
  ret double %62
}

define internal void @breaks(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(24) %face) #0 {
entry:
  %world.addr = alloca double, align 8
  %0 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*))
  store double %0, double* %world.addr, align 8
  %1 = load double, double* %world.addr, align 8
  %2 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), double %1, i32 0)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i8* %2, i8* bitcast ({ i64, [11 x i8] }* @.str.2 to i8*))
  %4 = load double, double* %world.addr, align 8
  %5 = fsub double %4, 0x3FF0000000000000
  %6 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), double %5, i32 0)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.3 to i8*), i8* %6, i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*))
  %8 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  %9 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [14 x i8] }* @.str.6 to i8*), double %8, i32 0)
  %10 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.5 to i8*), i8* %9, i8* bitcast ({ i64, [12 x i8] }* @.str.8 to i8*))
  %11 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*))
  %12 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), double %11, i32 0)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.9 to i8*), i8* %12, i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*))
  %14 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.15 to i8*))
  %15 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), double %14, i32 0)
  %16 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.13 to i8*), i8* %15, i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*))
  %17 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  %18 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [11 x i8] }* @.str.14 to i8*), double %17, i32 0)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.17 to i8*), i8* %18, i8* bitcast ({ i64, [14 x i8] }* @.str.19 to i8*))
  %20 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %21 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.21 to i8*), double %20, i32 0)
  %22 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.20 to i8*), i8* %21, i8* bitcast ({ i64, [7 x i8] }* @.str.23 to i8*))
  %23 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.26 to i8*))
  %24 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*), double %23, i32 0)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.24 to i8*), i8* %24, i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*))
  %26 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.30 to i8*))
  %27 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.29 to i8*), double %26, i32 0)
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.28 to i8*), i8* %27, i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*))
  %29 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.34 to i8*))
  %30 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.33 to i8*), double %29, i32 0)
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [51 x i8] }* @.str.32 to i8*), i8* %30, i8* bitcast ({ i64, [8 x i8] }* @.str.35 to i8*))
  %32 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.34 to i8*), double 0x3FF0000000000000, i32 0)
  %33 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.36 to i8*), i8* %32, i8* bitcast ({ i64, [6 x i8] }* @.str.37 to i8*))
  %34 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.39 to i8*), double 0x40F86A0000000000, i32 0)
  %35 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.38 to i8*), i8* %34, i8* bitcast ({ i64, [5 x i8] }* @.str.40 to i8*))
  %36 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.42 to i8*), double 0x40F86A0000000000, i32 0)
  %37 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.41 to i8*), i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.43 to i8*))
  %38 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.46 to i8*))
  %39 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [6 x i8] }* @.str.45 to i8*), double %38, i32 0)
  %40 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.44 to i8*), i8* %39, i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*))
  %41 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [21 x i8] }* @.str.49 to i8*), double 0x0000000000000000, i32 0)
  %42 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.48 to i8*), i8* %41, i8* bitcast ({ i64, [22 x i8] }* @.str.50 to i8*))
  ret void
}

define internal void @cuts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(24) %face) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %lines.addr = alloca %struct.TextLines*, align 8
  store i8* bitcast ({ i64, [19 x i8] }* @.str.51 to i8*), i8** %text.addr, align 8
  %0 = load i8*, i8** %text.addr, align 8
  %1 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.53 to i8*))
  %2 = call i8* @broken(%struct.Face* %face, i8* %0, double %1, i32 3)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.52 to i8*), i8* %2, i8* bitcast ({ i64, [18 x i8] }* @.str.54 to i8*))
  %4 = load i8*, i8** %text.addr, align 8
  %5 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*))
  %6 = call i8* @broken(%struct.Face* %face, i8* %4, double %5, i32 2)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.55 to i8*), i8* %6, i8* bitcast ({ i64, [11 x i8] }* @.str.57 to i8*))
  %8 = load i8*, i8** %text.addr, align 8
  %9 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.53 to i8*))
  %10 = call i8* @broken(%struct.Face* %face, i8* %8, double %9, i32 2)
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.58 to i8*), i8* %10, i8* bitcast ({ i64, [17 x i8] }* @.str.59 to i8*))
  %12 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.61 to i8*), double 0x40F86A0000000000, i32 1)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.60 to i8*), i8* %12, i8* bitcast ({ i64, [7 x i8] }* @.str.62 to i8*))
  %14 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.64 to i8*), double 0x40F86A0000000000, i32 1)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.63 to i8*), i8* %14, i8* bitcast ({ i64, [4 x i8] }* @.str.65 to i8*))
  %16 = load i8*, i8** %text.addr, align 8
  %17 = call i8* @broken(%struct.Face* %face, i8* %16, double 0x3FF0000000000000, i32 1)
  %18 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.66 to i8*), i8* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.67 to i8*))
  %19 = load i8*, i8** %text.addr, align 8
  %20 = call i8* @broken(%struct.Face* %face, i8* %19, double 0x0000000000000000, i32 1)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.68 to i8*), i8* %20, i8* bitcast ({ i64, [4 x i8] }* @.str.67 to i8*))
  %22 = call i8* @nish_alloc_struct(i64 144)
  %23 = bitcast i8* %22 to %struct.TextLines*
  %24 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 0
  store double 0x0000000000000000, double* %24, align 8, !tbaa !7
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 1
  store double 0x0000000000000000, double* %25, align 8, !tbaa !8
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 2
  store double 0x0000000000000000, double* %26, align 8, !tbaa !9
  %27 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 3
  store double 0x0000000000000000, double* %27, align 8, !tbaa !10
  %28 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 4
  store double 0x0000000000000000, double* %28, align 8, !tbaa !11
  %29 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %29, align 8, !tbaa !12
  %30 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 6
  store i1 false, i1* %30, align 1, !tbaa !13
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %36 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 7
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !25
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %42 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 8
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !26
  %43 = call i8* @nish_alloc_struct(i64 24)
  %44 = bitcast i8* %43 to %struct.nish_array*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  store i64 0, i64* %45, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  store i64 0, i64* %46, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  store i8* null, i8** %47, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %48 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 9
  store %struct.nish_array* %44, %struct.nish_array** %48, align 8, !tbaa !27
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_array*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  store i64 0, i64* %51, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  store i64 0, i64* %52, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  store i8* null, i8** %53, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 10
  store %struct.nish_array* %50, %struct.nish_array** %54, align 8, !tbaa !28
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 0, i64* %57, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 0, i64* %58, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* null, i8** %59, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 11
  store %struct.nish_array* %56, %struct.nish_array** %60, align 8, !tbaa !29
  %61 = call i8* @nish_alloc_struct(i64 24)
  %62 = bitcast i8* %61 to %struct.nish_array*
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 0
  store i64 0, i64* %63, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 1
  store i64 0, i64* %64, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 2
  store i8* null, i8** %65, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 12
  store %struct.nish_array* %62, %struct.nish_array** %66, align 8, !tbaa !30
  %67 = call i8* @nish_alloc_struct(i64 24)
  %68 = bitcast i8* %67 to %struct.nish_array*
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  store i64 0, i64* %69, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 1
  store i64 0, i64* %70, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  store i8* null, i8** %71, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %72 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 13
  store %struct.nish_array* %68, %struct.nish_array** %72, align 8, !tbaa !31
  %73 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 14
  store double 0x0000000000000000, double* %73, align 8, !tbaa !32
  %74 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 15
  store i32 0, i32* %74, align 4, !tbaa !33
  %75 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 16
  store i32 0, i32* %75, align 4, !tbaa !34
  %76 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 17
  store i32 0, i32* %76, align 4, !tbaa !35
  %77 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 18
  store i32 0, i32* %77, align 4, !tbaa !36
  %78 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 19
  store i32 0, i32* %78, align 4, !tbaa !37
  %79 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 20
  store i32 0, i32* %79, align 4, !tbaa !38
  store %struct.TextLines* %23, %struct.TextLines** %lines.addr, align 8
  %80 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %81 = load i8*, i8** %text.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %80, %struct.Face* %face, i8* %81)
  %82 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %82, double 0x40A0000000000000, double 0x0000000000000000, i32 1)
  %83 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %84 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %83, i32 0, i32 0
  %85 = load double, double* %84, align 8, !tbaa !7
  %86 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.67 to i8*))
  %87 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.69 to i8*), double %85, double %86)
  %88 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %89 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %88, i32 0, i32 6
  %90 = load i1, i1* %89, align 1, !tbaa !13
  %91 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.70 to i8*), i1 %90, i1 true)
  %92 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %92, double 0x40A0000000000000, double 0x40F86A0000000000, i32 1)
  %93 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %94 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %93, i32 0, i32 6
  %95 = load i1, i1* %94, align 1, !tbaa !13
  %96 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.71 to i8*), i1 %95, i1 false)
  ret void
}

define internal void @sizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(24) %face) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %a.addr = alloca i32, align 4
  %v.addr = alloca i32, align 4
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !40
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 65)
  store i32 %3, i32* %a.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 86)
  store i32 %5, i32* %v.addr, align 4
  %6 = call i8* @nish_alloc_struct(i64 144)
  %7 = bitcast i8* %6 to %struct.TextLines*
  %8 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 0
  store double 0x0000000000000000, double* %8, align 8, !tbaa !7
  %9 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 1
  store double 0x0000000000000000, double* %9, align 8, !tbaa !8
  %10 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 2
  store double 0x0000000000000000, double* %10, align 8, !tbaa !9
  %11 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 3
  store double 0x0000000000000000, double* %11, align 8, !tbaa !10
  %12 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 4
  store double 0x0000000000000000, double* %12, align 8, !tbaa !11
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %13, align 8, !tbaa !12
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 6
  store i1 false, i1* %14, align 1, !tbaa !13
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %20 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 7
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !25
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 8
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !26
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 9
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !27
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %38 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 10
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !28
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_array*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  store i64 0, i64* %42, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  store i8* null, i8** %43, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 11
  store %struct.nish_array* %40, %struct.nish_array** %44, align 8, !tbaa !29
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 0, i64* %48, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* null, i8** %49, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %50 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 12
  store %struct.nish_array* %46, %struct.nish_array** %50, align 8, !tbaa !30
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 0, i64* %54, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* null, i8** %55, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 13
  store %struct.nish_array* %52, %struct.nish_array** %56, align 8, !tbaa !31
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 14
  store double 0x0000000000000000, double* %57, align 8, !tbaa !32
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 15
  store i32 0, i32* %58, align 4, !tbaa !33
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 16
  store i32 0, i32* %59, align 4, !tbaa !34
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 17
  store i32 0, i32* %60, align 4, !tbaa !35
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 18
  store i32 0, i32* %61, align 4, !tbaa !36
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 19
  store i32 0, i32* %62, align 4, !tbaa !37
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 20
  store i32 0, i32* %63, align 4, !tbaa !38
  store %struct.TextLines* %7, %struct.TextLines** %lines.addr, align 8
  %64 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %65 = call i32 @nish.TextLines.count(%struct.TextLines* %64)
  %66 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.72 to i8*), i32 %65, i32 0)
  %67 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %67, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %68 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %69 = call i32 @nish.TextLines.count(%struct.TextLines* %68)
  %70 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.73 to i8*), i32 %69, i32 0)
  %71 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %71, %struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.74 to i8*))
  %72 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %72, double 0x40A0000000000000, double 0x40F86A0000000000, i32 0)
  %73 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %74 = load i32, i32* %a.addr, align 4
  %75 = load i32, i32* %v.addr, align 4
  %76 = call i32 @nish.Font.kern(%struct.Font* %73, i32 %74, i32 %75)
  %77 = icmp slt i32 %76, 0
  %78 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.75 to i8*), i1 %77, i1 true)
  %79 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %80 = call double @nish.TextLines.x(%struct.TextLines* %79, i32 1)
  %81 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %82 = load i32, i32* %a.addr, align 4
  %83 = call i32 @nish.Font.advance(%struct.Font* %81, i32 %82)
  %84 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %85 = load i32, i32* %a.addr, align 4
  %86 = load i32, i32* %v.addr, align 4
  %87 = call i32 @nish.Font.kern(%struct.Font* %84, i32 %85, i32 %86)
  %88 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %83, i32 %87)
  %89 = extractvalue { i32, i1 } %88, 0
  %90 = extractvalue { i32, i1 } %88, 1
  br i1 %90, label %ovf.fail, label %ovf.ok

ovf.ok:
  %91 = sitofp i32 %89 to double
  %92 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.76 to i8*), double %80, double %91)
  %93 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %94 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %93, i32 0, i32 0
  %95 = load double, double* %94, align 8, !tbaa !7
  %96 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %97 = load i32, i32* %a.addr, align 4
  %98 = call i32 @nish.Font.advance(%struct.Font* %96, i32 %97)
  %99 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %100 = load i32, i32* %a.addr, align 4
  %101 = load i32, i32* %v.addr, align 4
  %102 = call i32 @nish.Font.kern(%struct.Font* %99, i32 %100, i32 %101)
  %103 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %98, i32 %102)
  %104 = extractvalue { i32, i1 } %103, 0
  %105 = extractvalue { i32, i1 } %103, 1
  br i1 %105, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %106 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %107 = load i32, i32* %v.addr, align 4
  %108 = call i32 @nish.Font.advance(%struct.Font* %106, i32 %107)
  %109 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %104, i32 %108)
  %110 = extractvalue { i32, i1 } %109, 0
  %111 = extractvalue { i32, i1 } %109, 1
  br i1 %111, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %112 = sitofp i32 %110 to double
  %113 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.77 to i8*), double %95, double %112)
  %114 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %115 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %114, i32 0, i32 1
  %116 = load double, double* %115, align 8, !tbaa !8
  %117 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.78 to i8*), double %116, double 0x40A2C00000000000)
  %118 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %119 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %118, i32 0, i32 2
  %120 = load double, double* %119, align 8, !tbaa !9
  %121 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.79 to i8*), double %120, double 0x409DB00000000000)
  %122 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %122, %struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.80 to i8*))
  %123 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %123, double 0x4030000000000000, double 0x4014000000000000, i32 0)
  %124 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %125 = call i32 @nish.TextLines.count(%struct.TextLines* %124)
  %126 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.81 to i8*), i32 %125, i32 2)
  %127 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %128 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %127, i32 0, i32 1
  %129 = load double, double* %128, align 8, !tbaa !8
  %130 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.82 to i8*), double %129, double 0x4042C00000000000)
  %131 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %132 = call double @nish.TextLines.x(%struct.TextLines* %131, i32 1)
  %133 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.83 to i8*), double %132, double 0x0000000000000000)
  %134 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %135 = call i32 @nish.TextLines.start(%struct.TextLines* %134, i32 9)
  %136 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.84 to i8*), i32 %135, i32 2)
  %137 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %138 = call i32 @nish.TextLines.start(%struct.TextLines* %137, i32 -1)
  %139 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.85 to i8*), i32 %138, i32 2)
  %140 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %141 = call i32 @nish.TextLines.glyph(%struct.TextLines* %140, i32 2)
  %142 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.86 to i8*), i32 %141, i32 0)
  %143 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %144 = call double @nish.TextLines.x(%struct.TextLines* %143, i32 -1)
  %145 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.87 to i8*), double %144, double 0x0000000000000000)
  %146 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %146, double 0x0000000000000000, double 0x4059000000000000, i32 0)
  %147 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %148 = call i32 @nish.TextLines.count(%struct.TextLines* %147)
  %149 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.88 to i8*), i32 %148, i32 0)
  %150 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %151 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %150, i32 0, i32 0
  %152 = load double, double* %151, align 8, !tbaa !7
  %153 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %154 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %153, i32 0, i32 1
  %155 = load double, double* %154, align 8, !tbaa !8
  %156 = fadd double %152, %155
  %157 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %158 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %157, i32 0, i32 4
  %159 = load double, double* %158, align 8, !tbaa !11
  %160 = fadd double %156, %159
  %161 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.89 to i8*), double %160, double 0x0000000000000000)
  %162 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %162, %struct.Face* %face, i8* bitcast ({ i64, [1 x i8] }* @.str.90 to i8*))
  %163 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %163, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %164 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %165 = call i32 @nish.TextLines.count(%struct.TextLines* %164)
  %166 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.91 to i8*), i32 %165, i32 0)
  %167 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %168 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %167, i32 0, i32 1
  %169 = load double, double* %168, align 8, !tbaa !8
  %170 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.92 to i8*), double %169, double 0x0000000000000000)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @bytes(%struct.Face* noundef nonnull align 8 dereferenceable(24) %face, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %b.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 144)
  %1 = bitcast i8* %0 to %struct.TextLines*
  %2 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !9
  %5 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !10
  %6 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !11
  %7 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %7, align 8, !tbaa !12
  %8 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store i1 false, i1* %8, align 1, !tbaa !13
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !25
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %20 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !26
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !27
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !28
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %38 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !29
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_array*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  store i64 0, i64* %42, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  store i8* null, i8** %43, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %40, %struct.nish_array** %44, align 8, !tbaa !30
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 0, i64* %48, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* null, i8** %49, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %50 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %46, %struct.nish_array** %50, align 8, !tbaa !31
  %51 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %51, align 8, !tbaa !32
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store i32 0, i32* %52, align 4, !tbaa !33
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %53, align 4, !tbaa !34
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %54, align 4, !tbaa !35
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %55, align 4, !tbaa !36
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %56, align 4, !tbaa !37
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %57, align 4, !tbaa !38
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %58 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.open(%struct.TextLines* %58, %struct.Face* %face)
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %59 = load i64, i64* %forof.idx, align 8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %62 = icmp ult i64 %59, %61
  br i1 %62, label %forof.body, label %forof.end

forof.body:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %65 = bitcast i8* %64 to i32*
  %66 = getelementptr inbounds i32, i32* %65, i64 %59
  %67 = load i32, i32* %66, align 4, !alias.scope !18, !noalias !17, !tbaa !42
  store i32 %67, i32* %b.addr, align 4
  %68 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %69 = load i32, i32* %b.addr, align 4
  call void @nish.TextLines.byte(%struct.TextLines* %68, i32 %69)
  br label %forof.inc

forof.inc:
  %70 = load i64, i64* %forof.idx, align 8
  %71 = add i64 %70, 1
  store i64 %71, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %72 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.close(%struct.TextLines* %72)
  %73 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %73, double 0x40A0000000000000, double 0x412E848000000000, i32 0)
  %74 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %75 = load %struct.Font*, %struct.Font** %74, align 8, !tbaa !40
  %76 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %77 = call i64 @nish_arena_mark()
  %78 = call i8* @spell(%struct.Font* %75, %struct.TextLines* %76)
  %79 = call i8* @nish_arena_keep(i64 %77, i8* %78)
  ret i8* %79
}

define internal void @utf8(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(24) %face, %struct.Face* noundef nonnull align 8 dereferenceable(24) %wideFace) #0 {
entry:
  %0 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [12 x i8] }* @.str.94 to i8*), double 0x40F86A0000000000, i32 0)
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.93 to i8*), i8* %0, i8* bitcast ({ i64, [12 x i8] }* @.str.94 to i8*))
  %2 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.96 to i8*), double 0x40F86A0000000000, i32 0)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.95 to i8*), i8* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.97 to i8*))
  %4 = call i8* @broken(%struct.Face* %wideFace, i8* bitcast ({ i64, [6 x i8] }* @.str.99 to i8*), double 0x40F86A0000000000, i32 0)
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.98 to i8*), i8* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.99 to i8*))
  %6 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONE)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.100 to i8*), i8* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.101 to i8*))
  %8 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_SHORT)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.102 to i8*), i8* %8, i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*))
  %10 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_ENDED)
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.104 to i8*), i8* %10, i8* bitcast ({ i64, [3 x i8] }* @.str.105 to i8*))
  %12 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_TWICE)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.106 to i8*), i8* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.107 to i8*))
  %14 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_TWO)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.108 to i8*), i8* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.109 to i8*))
  %16 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_THREE)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.110 to i8*), i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.111 to i8*))
  %18 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_FOUR)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.112 to i8*), i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.111 to i8*))
  %20 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_HALF)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.113 to i8*), i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*))
  %22 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_PAST)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.114 to i8*), i8* %22, i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*))
  %24 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_FIVE)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.115 to i8*), i8* %24, i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*))
  ret void
}

define internal void @dots(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(24) %face) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %one.addr = alloca i32, align 4
  %dot.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 144)
  %1 = bitcast i8* %0 to %struct.TextLines*
  %2 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 0
  store double 0x0000000000000000, double* %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 1
  store double 0x0000000000000000, double* %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 2
  store double 0x0000000000000000, double* %4, align 8, !tbaa !9
  %5 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 3
  store double 0x0000000000000000, double* %5, align 8, !tbaa !10
  %6 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 4
  store double 0x0000000000000000, double* %6, align 8, !tbaa !11
  %7 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %7, align 8, !tbaa !12
  %8 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store i1 false, i1* %8, align 1, !tbaa !13
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_array*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %10, %struct.nish_array** %14, align 8, !tbaa !25
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %20 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %16, %struct.nish_array** %20, align 8, !tbaa !26
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = bitcast i8* %21 to %struct.nish_array*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  store i64 0, i64* %24, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  store i8* null, i8** %25, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %26 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8, !tbaa !27
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %28, %struct.nish_array** %32, align 8, !tbaa !28
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 0, i64* %36, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* null, i8** %37, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %38 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %34, %struct.nish_array** %38, align 8, !tbaa !29
  %39 = call i8* @nish_alloc_struct(i64 24)
  %40 = bitcast i8* %39 to %struct.nish_array*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  store i64 0, i64* %42, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  store i8* null, i8** %43, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %40, %struct.nish_array** %44, align 8, !tbaa !30
  %45 = call i8* @nish_alloc_struct(i64 24)
  %46 = bitcast i8* %45 to %struct.nish_array*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  store i64 0, i64* %48, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  store i8* null, i8** %49, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %50 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %46, %struct.nish_array** %50, align 8, !tbaa !31
  %51 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %51, align 8, !tbaa !32
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store i32 0, i32* %52, align 4, !tbaa !33
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %53, align 4, !tbaa !34
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %54, align 4, !tbaa !35
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %55, align 4, !tbaa !36
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %56, align 4, !tbaa !37
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %57, align 4, !tbaa !38
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %58 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %58, %struct.Face* %face, i8* bitcast ({ i64, [11 x i8] }* @.str.116 to i8*))
  %59 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %60 = load %struct.Font*, %struct.Font** %59, align 8, !tbaa !40
  store %struct.Font* %60, %struct.Font** %font.addr, align 8
  %61 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %62 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %63 = call i32 @nish.Font.glyphOf(%struct.Font* %62, i32 65)
  %64 = call i32 @nish.Font.advance(%struct.Font* %61, i32 %63)
  store i32 %64, i32* %one.addr, align 4
  %65 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %66 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %67 = call i32 @nish.Font.glyphOf(%struct.Font* %66, i32 46)
  %68 = call i32 @nish.Font.advance(%struct.Font* %65, i32 %67)
  store i32 %68, i32* %dot.addr, align 4
  %69 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %71 = getelementptr inbounds %struct.Font, %struct.Font* %70, i32 0, i32 3
  %72 = load i32, i32* %71, align 4, !tbaa !44
  %73 = sitofp i32 %72 to double
  %74 = load i32, i32* %one.addr, align 4
  %75 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %74, i32 2)
  %76 = extractvalue { i32, i1 } %75, 0
  %77 = extractvalue { i32, i1 } %75, 1
  br i1 %77, label %ovf.fail, label %ovf.ok

ovf.ok:
  %78 = load i32, i32* %dot.addr, align 4
  %79 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %78, i32 3)
  %80 = extractvalue { i32, i1 } %79, 0
  %81 = extractvalue { i32, i1 } %79, 1
  br i1 %81, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %82 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %76, i32 %80)
  %83 = extractvalue { i32, i1 } %82, 0
  %84 = extractvalue { i32, i1 } %82, 1
  br i1 %84, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %85 = sitofp i32 %83 to double
  call void @nish.TextLines.fit(%struct.TextLines* %69, double %73, double %85, i32 1)
  %86 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %87 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %88 = call i64 @nish_arena_mark()
  %89 = call i8* @spell(%struct.Font* %86, %struct.TextLines* %87)
  %90 = call i8* @nish_arena_keep(i64 %88, i8* %89)
  %91 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.117 to i8*), i8* %90, i8* bitcast ({ i64, [6 x i8] }* @.str.118 to i8*))
  %92 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %93 = call double @nish.TextLines.x(%struct.TextLines* %92, i32 4)
  %94 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %95 = call double @nish.TextLines.x(%struct.TextLines* %94, i32 3)
  %96 = fsub double %93, %95
  %97 = load i32, i32* %dot.addr, align 4
  %98 = sitofp i32 %97 to double
  %99 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.119 to i8*), double %96, double %98)
  %100 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %101 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %100, i32 0, i32 3
  %102 = load double, double* %101, align 8, !tbaa !10
  %103 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %104 = getelementptr inbounds %struct.Font, %struct.Font* %103, i32 0, i32 4
  %105 = load i32, i32* %104, align 4, !tbaa !45
  %106 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %107 = getelementptr inbounds %struct.Font, %struct.Font* %106, i32 0, i32 5
  %108 = load i32, i32* %107, align 4, !tbaa !46
  %109 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %105, i32 %108)
  %110 = extractvalue { i32, i1 } %109, 0
  %111 = extractvalue { i32, i1 } %109, 1
  br i1 %111, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %112 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %113 = getelementptr inbounds %struct.Font, %struct.Font* %112, i32 0, i32 6
  %114 = load i32, i32* %113, align 4, !tbaa !47
  %115 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %110, i32 %114)
  %116 = extractvalue { i32, i1 } %115, 0
  %117 = extractvalue { i32, i1 } %115, 1
  br i1 %117, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %118 = sitofp i32 %116 to double
  %119 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.120 to i8*), double %102, double %118)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 1, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %font.addr = alloca %struct.Font*, align 8
  %made.addr = alloca %struct.nish_result.$Font.str*, align 8
  %face.addr = alloca %struct.Face*, align 8
  %other.addr = alloca %struct.Face*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [14 x i8] }* @.str.121 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = call %struct.Font* @fixture()
  store %struct.Font* %0, %struct.Font** %font.addr, align 8
  %1 = call %struct.nish_array* @madeFont(i1 true, i1 true)
  %2 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %1)
  store %struct.nish_result.$Font.str* %2, %struct.nish_result.$Font.str** %made.addr, align 8
  %3 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %4 = icmp eq %struct.Font* %3, null
  br i1 %4, label %lor.end, label %lor.rhs

lor.rhs:
  %5 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = xor i1 %7, true
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 false)
  br label %lor.end

lor.end:
  %10 = phi i1 [ true, %entry ], [ %9, %lor.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %12 = call i1 @nish.Suite.fail(%struct.Suite* %11, i8* bitcast ({ i64, [19 x i8] }* @.str.122 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.123 to i8*))
  %13 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %14 = call i32 @nish.Suite.done(%struct.Suite* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %14

if.end:
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.Face*
  %17 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %16, %struct.Font* %17)
  store %struct.Face* %16, %struct.Face** %face.addr, align 8
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.Face*
  %20 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %20, i32 0, i32 1
  %22 = load %struct.Font*, %struct.Font** %21, align 8
  call void @nish.Face.constructor(%struct.Face* %19, %struct.Font* %22)
  store %struct.Face* %19, %struct.Face** %other.addr, align 8
  %23 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %24 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @breaks(%struct.Suite* %23, %struct.Face* %24)
  %25 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %26 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @cuts(%struct.Suite* %25, %struct.Face* %26)
  %27 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %28 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @sizes(%struct.Suite* %27, %struct.Face* %28)
  %29 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %30 = load %struct.Face*, %struct.Face** %face.addr, align 8
  %31 = load %struct.Face*, %struct.Face** %other.addr, align 8
  call void @utf8(%struct.Suite* %29, %struct.Face* %30, %struct.Face* %31)
  %32 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %33 = load %struct.Face*, %struct.Face** %other.addr, align 8
  call void @dots(%struct.Suite* %32, %struct.Face* %33)
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %35 = call i32 @nish.Suite.done(%struct.Suite* %34)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %35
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
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!48, !49, !50, !51, !52}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"TextLines", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !4, i64 48, !3, i64 56, !3, i64 64, !3, i64 72, !3, i64 80, !3, i64 88, !3, i64 96, !3, i64 104, !2, i64 112, !5, i64 120, !5, i64 124, !5, i64 128, !5, i64 132, !5, i64 136, !5, i64 140}
!7 = !{!6, !2, i64 0}
!8 = !{!6, !2, i64 8}
!9 = !{!6, !2, i64 16}
!10 = !{!6, !2, i64 24}
!11 = !{!6, !2, i64 32}
!12 = !{!6, !3, i64 40}
!13 = !{!6, !4, i64 48}
!14 = !{!"nish array"}
!15 = !{!"header", !14}
!16 = !{!"elements", !14}
!17 = !{!15}
!18 = !{!16}
!19 = !{!"header i64", !1, i64 0}
!20 = !{!"header ptr", !1, i64 0}
!21 = !{!"array header", !19, i64 0, !19, i64 8, !20, i64 16}
!22 = !{!21, !19, i64 0}
!23 = !{!21, !19, i64 8}
!24 = !{!21, !20, i64 16}
!25 = !{!6, !3, i64 56}
!26 = !{!6, !3, i64 64}
!27 = !{!6, !3, i64 72}
!28 = !{!6, !3, i64 80}
!29 = !{!6, !3, i64 88}
!30 = !{!6, !3, i64 96}
!31 = !{!6, !3, i64 104}
!32 = !{!6, !2, i64 112}
!33 = !{!6, !5, i64 120}
!34 = !{!6, !5, i64 124}
!35 = !{!6, !5, i64 128}
!36 = !{!6, !5, i64 132}
!37 = !{!6, !5, i64 136}
!38 = !{!6, !5, i64 140}
!39 = !{!"Face", !3, i64 0, !3, i64 8, !3, i64 16}
!40 = !{!39, !3, i64 0}
!41 = !{!"element i32", !1, i64 0}
!42 = !{!41, !41, i64 0}
!43 = !{!"Font", !3, i64 0, !3, i64 8, !3, i64 16, !5, i64 24, !5, i64 28, !5, i64 32, !5, i64 36, !5, i64 40, !5, i64 44, !5, i64 48, !5, i64 52, !5, i64 56, !5, i64 60, !5, i64 64, !4, i64 68, !4, i64 69, !4, i64 70}
!44 = !{!43, !5, i64 24}
!45 = !{!43, !5, i64 28}
!46 = !{!43, !5, i64 32}
!47 = !{!43, !5, i64 36}
!48 = !{i32 8, !"cf-protection-branch", i32 1}
!49 = !{i32 8, !"cf-protection-return", i32 1}
!50 = !{i32 8, !"branch-target-enforcement", i32 1}
!51 = !{i32 8, !"sign-return-address", i32 1}
!52 = !{i32 4, !"probe-stack", !"inline-asm"}
