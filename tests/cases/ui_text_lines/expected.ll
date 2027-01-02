%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1 }
%struct.GlyphAtlas = type { %struct.Font*, %struct.nish_array*, %struct.Coverage*, %struct.Outline*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32, i32 }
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
@nish_const_0_NO_LEAD.data = private unnamed_addr constant [5 x i32] [i32 245, i32 128, i32 128, i32 128, i32 65], align 16
@nish_const_0_NO_LEAD = internal constant %struct.nish_array { i64 5, i64 5, i8* bitcast ([5 x i32]* @nish_const_0_NO_LEAD.data to i8*) }, align 8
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
@.str.48 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a carriage return before a line feed is a space\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\0D\0Ab\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a|b\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"no room is as narrow as the longest word\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aaa hello well-known\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"aaa|hello|well-|known\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"less than none is the same\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and so is what is no number\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"a space in front of a word that does not fit has its own line\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" hello\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"|hello\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a delete shows, and ends no line\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\7Fb\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a#b\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"so does a control character past it\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\C2\85b\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"W\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a line stops growing at a thousand million units\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"one two three four\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a text that fits is not cut\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one two\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"onetwo|three|four\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the last line ends in an ellipsis\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"two\E2\80\A6\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one|two\E2\80\A6\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"which can be within a word\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"onetwo|threef\E2\80\A6\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"a line feed after the last line cuts it too\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one\0Atwo\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"one\E2\80\A6\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"one at the end of it does not\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"one\0A\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"an ellipsis with no room is alone\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E2\80\A6\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"no room is as wide as the ellipsis\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and as wide as that\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a cut text says so\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and not when it fits after all\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nothing was read\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"nor broken\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"AV\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the font has kerning for AV\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the second glyph is nearer by it\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the line is narrower\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a line is as high as the font says\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"its baseline is the ascent\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"A V\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"two lines\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"at 16 pixels each is 18.75 high\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a line starts at its left\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a line past the last starts after every glyph\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and so does one before the first\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a glyph past the last is 0\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"at 0\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"nothing shows at a size of 0\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"nor takes room\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an empty text has no lines\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and no height\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one, two and three bytes\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"e\C3\A9\C3\BC\E2\80\93\E2\80\99\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a glyph the font lacks is glyph 0\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\D0\96b\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"four bytes\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"A\F0\9F\98\80\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a byte of no code point\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"A#B\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a code point cut short\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"#A\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one cut short by the end\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"A#\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one cut short by another\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"#\C3\A9\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"two bytes for a character of one\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"##\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"three bytes for it\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"#\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"four bytes for it\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"half of a pair\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"past the last code point\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a byte that starts none\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the first past those that start four\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"####A\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"AAAAAAAAAA\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a font without an ellipsis gets three dots\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"AA###\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"each as wide as a dot\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a line gap is in the height\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"hhea\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"A\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the font has kerning for BA\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"BA\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a line for each letter\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the second letter starts its line\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"neither line is wider than its letter\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"BABABAB\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a cut line has its letter and three dots\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and the letter is first\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kern\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the patched font is read\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"the font has kerning for a space and an A\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"A B AA-\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"the longest part is measured from its own start\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a line is as high as its font reaches\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"a font that ends over its baseline reaches nothing under it\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"one that starts under its baseline reaches nothing over it\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ui_text_lines\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"the fonts are read\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"one is not\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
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
declare void @nish.Face.constructor(%struct.Face* noundef nonnull noalias align 8 dereferenceable(32) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef align 8 %struct.GlyphAtlas* @nish.Face.atlas(%struct.Face* noundef nonnull align 8 dereferenceable(32) nocapture, double noundef, i32 noundef) #0
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #3
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare void @nish.TextLines.seek(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, double noundef, i32 noundef, i32 noundef, double noundef) #0
declare void @nish.TextLines.place(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, double noundef) #0
declare noundef i32 @nish.TextLines.bytesOf(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(176) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @tableAt(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @write16(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare noundef align 8 %struct.Font* @fixture() #0
declare noundef nonnull align 8 i8* @spell(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(176) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.rows(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
declare noundef i32 @nish.GlyphAtlas.find(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.x(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.y(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.width(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.height(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.left(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare noundef i32 @nish.GlyphAtlas.top(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture, i32 noundef) #3
declare void @nish.GlyphAtlas.clean(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture) #1
declare void @nish.GlyphAtlas.reset(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, double noundef) #0
declare void @nish.GlyphAtlas.blank(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #1
declare noundef i32 @nish.GlyphAtlas.room(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.GlyphAtlas.shelf(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.GlyphAtlas.strip(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef) #0
declare void @nish.GlyphAtlas.copy(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.GlyphAtlas.put(%struct.GlyphAtlas* noundef nonnull align 8 dereferenceable(96) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #1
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
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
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

define internal noundef nonnull align 8 i8* @broken(%struct.Face* noundef nonnull align 8 dereferenceable(32) %face, i8* noundef nonnull noalias readonly align 8 %text, double noundef %room, i32 noundef %most) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call i8* @nish_alloc_struct(i64 176)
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
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store %struct.nish_array* %9, %struct.nish_array** %13, align 8, !tbaa !24
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !25
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !26
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !27
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !28
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !29
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !30
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !31
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %56, align 8, !tbaa !32
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store double 0x0000000000000000, double* %57, align 8, !tbaa !33
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %58, align 4, !tbaa !34
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %59, align 4, !tbaa !35
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %60, align 4, !tbaa !36
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %61, align 4, !tbaa !37
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %62, align 4, !tbaa !38
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 21
  store i32 0, i32* %63, align 4, !tbaa !39
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 22
  store i32 0, i32* %64, align 4, !tbaa !40
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 23
  store i32 0, i32* %65, align 4, !tbaa !41
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 24
  store i32 0, i32* %66, align 4, !tbaa !42
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 25
  store i32 0, i32* %67, align 4, !tbaa !43
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 26
  store i32 1, i32* %68, align 4, !tbaa !44
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 27
  store i1 false, i1* %69, align 1, !tbaa !45
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %70, %struct.Face* %face, i8* %text)
  %71 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %71, double 0x40A0000000000000, double %room, i32 %most)
  %72 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %73 = load %struct.Font*, %struct.Font** %72, align 8, !tbaa !47
  %74 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %75 = call i64 @nish_arena_mark()
  %76 = call i8* @spell(%struct.Font* %73, %struct.TextLines* %74)
  %77 = call i8* @nish_arena_keep(i64 %75, i8* %76)
  ret i8* %77
}

define internal noundef double @wide(%struct.Face* noundef nonnull align 8 dereferenceable(32) %face, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call i8* @nish_alloc_struct(i64 176)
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
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store %struct.nish_array* %9, %struct.nish_array** %13, align 8, !tbaa !24
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !25
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !26
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !27
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !28
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !29
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !30
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !31
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %56, align 8, !tbaa !32
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store double 0x0000000000000000, double* %57, align 8, !tbaa !33
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %58, align 4, !tbaa !34
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %59, align 4, !tbaa !35
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %60, align 4, !tbaa !36
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %61, align 4, !tbaa !37
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %62, align 4, !tbaa !38
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 21
  store i32 0, i32* %63, align 4, !tbaa !39
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 22
  store i32 0, i32* %64, align 4, !tbaa !40
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 23
  store i32 0, i32* %65, align 4, !tbaa !41
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 24
  store i32 0, i32* %66, align 4, !tbaa !42
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 25
  store i32 0, i32* %67, align 4, !tbaa !43
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 26
  store i32 1, i32* %68, align 4, !tbaa !44
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 27
  store i1 false, i1* %69, align 1, !tbaa !45
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %70, %struct.Face* %face, i8* %text)
  %71 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %71, double 0x40A0000000000000, double 0x41DDCD6500000000, i32 0)
  %72 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %73 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %72, i32 0, i32 0
  %74 = load double, double* %73, align 8, !tbaa !7
  ret double %74
}

define internal void @breaks(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %world.addr = alloca double, align 8
  %nought.addr = alloca double, align 8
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
  %41 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), double 0x40F86A0000000000, i32 0)
  %42 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.48 to i8*), i8* %41, i8* bitcast ({ i64, [4 x i8] }* @.str.50 to i8*))
  %43 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [21 x i8] }* @.str.52 to i8*), double 0x0000000000000000, i32 0)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.51 to i8*), i8* %43, i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*))
  %45 = fneg double 0x4014000000000000
  %46 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [21 x i8] }* @.str.52 to i8*), double %45, i32 0)
  %47 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.54 to i8*), i8* %46, i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*))
  store double 0x0000000000000000, double* %nought.addr, align 8
  %48 = load double, double* %nought.addr, align 8
  %49 = load double, double* %nought.addr, align 8
  %50 = fdiv double %48, %49
  %51 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [21 x i8] }* @.str.52 to i8*), double %50, i32 0)
  %52 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.55 to i8*), i8* %51, i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*))
  %53 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.57 to i8*), double 0x0000000000000000, i32 0)
  %54 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [62 x i8] }* @.str.56 to i8*), i8* %53, i8* bitcast ({ i64, [7 x i8] }* @.str.58 to i8*))
  %55 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.60 to i8*), double 0x0000000000000000, i32 0)
  %56 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.59 to i8*), i8* %55, i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*))
  %57 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.63 to i8*), double 0x0000000000000000, i32 0)
  %58 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.62 to i8*), i8* %57, i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*))
  ret void
}

define internal void @longest(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %letters.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %width.addr = alloca double, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %letters.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 1048576
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %letters.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* bitcast ({ i64, [2 x i8] }* @.str.64 to i8*), i8** %14, align 8, !alias.scope !17, !noalias !16, !tbaa !49
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.nish_array*, %struct.nish_array** %letters.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %22 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.65 to i8*) to i64*
  %23 = load i64, i64* %22, align 8
  %24 = sub i64 %21, 1
  %25 = mul i64 %23, %24
  %26 = icmp eq i64 %21, 0
  %27 = select i1 %26, i64 0, i64 %25
  store i64 %27, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %28 = load i64, i64* %join.at, align 8
  %29 = icmp ult i64 %28, %21
  br i1 %29, label %join.sum.body, label %join.copy

join.sum.body:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %28
  %34 = load i8*, i8** %33, align 8, !alias.scope !17, !noalias !16, !tbaa !49
  %35 = load i64, i64* %join.total, align 8
  %36 = bitcast i8* %34 to i64*
  %37 = load i64, i64* %36, align 8
  %38 = add i64 %35, %37
  store i64 %38, i64* %join.total, align 8
  %39 = add i64 %28, 1
  store i64 %39, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %40 = load i64, i64* %join.total, align 8
  %41 = icmp ugt i64 %40, 2147483647
  %42 = add i64 %40, 9
  %43 = select i1 %41, i64 4611686018427387904, i64 %42
  %44 = call i8* @nish_alloc_struct(i64 %43)
  %45 = bitcast i8* %44 to i64*
  store i64 %40, i64* %45, align 8
  %46 = getelementptr inbounds i8, i8* %44, i64 8
  store i8* %46, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %47 = load i64, i64* %join.at, align 8
  %48 = icmp ult i64 %47, %21
  br i1 %48, label %join.part, label %join.end

join.part:
  %49 = load i8*, i8** %join.p, align 8
  %50 = icmp eq i64 %47, 0
  %51 = select i1 %50, i64 0, i64 %23
  %52 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.65 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %49, i8* %52, i64 %51, i1 false)
  %53 = getelementptr inbounds i8, i8* %49, i64 %51
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %47
  %58 = load i8*, i8** %57, align 8, !alias.scope !17, !noalias !16, !tbaa !49
  %59 = bitcast i8* %58 to i64*
  %60 = load i64, i64* %59, align 8
  %61 = getelementptr inbounds i8, i8* %58, i64 8
  %62 = icmp eq i64 %60, 1
  br i1 %62, label %join.byte, label %join.bulk

join.byte:
  %63 = load i8, i8* %61, align 1
  store i8 %63, i8* %53, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %53, i8* %61, i64 %60, i1 false)
  br label %join.next

join.next:
  %64 = getelementptr inbounds i8, i8* %53, i64 %60
  store i8* %64, i8** %join.p, align 8
  %65 = add i64 %47, 1
  store i64 %65, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %66 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %66, align 1
  %67 = call double @wide(%struct.Face* %face, i8* %44)
  store double %67, double* %width.addr, align 8
  %68 = load double, double* %width.addr, align 8
  %69 = fcmp oge double %68, 0x41CDCD6500000000
  br i1 %69, label %land.rhs, label %land.end

land.rhs:
  %70 = load double, double* %width.addr, align 8
  %71 = fcmp ole double %70, 0x41CDCDE500000000
  br label %land.end

land.end:
  %72 = phi i1 [ false, %join.end ], [ %71, %land.rhs ]
  %73 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.66 to i8*), i1 %72, i1 true)
  ret void
}

define internal void @cuts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %lines.addr = alloca %struct.TextLines*, align 8
  store i8* bitcast ({ i64, [19 x i8] }* @.str.67 to i8*), i8** %text.addr, align 8
  %0 = load i8*, i8** %text.addr, align 8
  %1 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.69 to i8*))
  %2 = call i8* @broken(%struct.Face* %face, i8* %0, double %1, i32 3)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.68 to i8*), i8* %2, i8* bitcast ({ i64, [18 x i8] }* @.str.70 to i8*))
  %4 = load i8*, i8** %text.addr, align 8
  %5 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [7 x i8] }* @.str.72 to i8*))
  %6 = call i8* @broken(%struct.Face* %face, i8* %4, double %5, i32 2)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.71 to i8*), i8* %6, i8* bitcast ({ i64, [11 x i8] }* @.str.73 to i8*))
  %8 = load i8*, i8** %text.addr, align 8
  %9 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.69 to i8*))
  %10 = call i8* @broken(%struct.Face* %face, i8* %8, double %9, i32 2)
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.74 to i8*), i8* %10, i8* bitcast ({ i64, [17 x i8] }* @.str.75 to i8*))
  %12 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.77 to i8*), double 0x40F86A0000000000, i32 1)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [44 x i8] }* @.str.76 to i8*), i8* %12, i8* bitcast ({ i64, [7 x i8] }* @.str.78 to i8*))
  %14 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.80 to i8*), double 0x40F86A0000000000, i32 1)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.79 to i8*), i8* %14, i8* bitcast ({ i64, [4 x i8] }* @.str.81 to i8*))
  %16 = load i8*, i8** %text.addr, align 8
  %17 = call i8* @broken(%struct.Face* %face, i8* %16, double 0x3FF0000000000000, i32 1)
  %18 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.82 to i8*), i8* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.83 to i8*))
  %19 = load i8*, i8** %text.addr, align 8
  %20 = call i8* @broken(%struct.Face* %face, i8* %19, double 0x0000000000000000, i32 1)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.84 to i8*), i8* %20, i8* bitcast ({ i64, [4 x i8] }* @.str.83 to i8*))
  %22 = call i8* @nish_alloc_struct(i64 176)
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
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 0, i64* %32, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 0, i64* %33, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* null, i8** %34, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %35 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 6
  store %struct.nish_array* %31, %struct.nish_array** %35, align 8, !tbaa !24
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_array*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  store i64 0, i64* %38, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  store i64 0, i64* %39, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  store i8* null, i8** %40, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %41 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 7
  store %struct.nish_array* %37, %struct.nish_array** %41, align 8, !tbaa !25
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 0, i64* %44, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 0, i64* %45, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* null, i8** %46, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %47 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 8
  store %struct.nish_array* %43, %struct.nish_array** %47, align 8, !tbaa !26
  %48 = call i8* @nish_alloc_struct(i64 24)
  %49 = bitcast i8* %48 to %struct.nish_array*
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  store i64 0, i64* %50, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 1
  store i64 0, i64* %51, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  store i8* null, i8** %52, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 9
  store %struct.nish_array* %49, %struct.nish_array** %53, align 8, !tbaa !27
  %54 = call i8* @nish_alloc_struct(i64 24)
  %55 = bitcast i8* %54 to %struct.nish_array*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  store i64 0, i64* %56, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  store i64 0, i64* %57, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  store i8* null, i8** %58, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 10
  store %struct.nish_array* %55, %struct.nish_array** %59, align 8, !tbaa !28
  %60 = call i8* @nish_alloc_struct(i64 24)
  %61 = bitcast i8* %60 to %struct.nish_array*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  store i64 0, i64* %62, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 1
  store i64 0, i64* %63, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  store i8* null, i8** %64, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 11
  store %struct.nish_array* %61, %struct.nish_array** %65, align 8, !tbaa !29
  %66 = call i8* @nish_alloc_struct(i64 24)
  %67 = bitcast i8* %66 to %struct.nish_array*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  store i64 0, i64* %68, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 1
  store i64 0, i64* %69, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  store i8* null, i8** %70, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %71 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 12
  store %struct.nish_array* %67, %struct.nish_array** %71, align 8, !tbaa !30
  %72 = call i8* @nish_alloc_struct(i64 24)
  %73 = bitcast i8* %72 to %struct.nish_array*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  store i64 0, i64* %74, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 1
  store i64 0, i64* %75, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  store i8* null, i8** %76, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %77 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 13
  store %struct.nish_array* %73, %struct.nish_array** %77, align 8, !tbaa !31
  %78 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 14
  store double 0x0000000000000000, double* %78, align 8, !tbaa !32
  %79 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 15
  store double 0x0000000000000000, double* %79, align 8, !tbaa !33
  %80 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 16
  store i32 0, i32* %80, align 4, !tbaa !34
  %81 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 17
  store i32 0, i32* %81, align 4, !tbaa !35
  %82 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 18
  store i32 0, i32* %82, align 4, !tbaa !36
  %83 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 19
  store i32 0, i32* %83, align 4, !tbaa !37
  %84 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 20
  store i32 0, i32* %84, align 4, !tbaa !38
  %85 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 21
  store i32 0, i32* %85, align 4, !tbaa !39
  %86 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 22
  store i32 0, i32* %86, align 4, !tbaa !40
  %87 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 23
  store i32 0, i32* %87, align 4, !tbaa !41
  %88 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 24
  store i32 0, i32* %88, align 4, !tbaa !42
  %89 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 25
  store i32 0, i32* %89, align 4, !tbaa !43
  %90 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 26
  store i32 1, i32* %90, align 4, !tbaa !44
  %91 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 27
  store i1 false, i1* %91, align 1, !tbaa !45
  store %struct.TextLines* %23, %struct.TextLines** %lines.addr, align 8
  %92 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %93 = load i8*, i8** %text.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %92, %struct.Face* %face, i8* %93)
  %94 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %94, double 0x40A0000000000000, double 0x0000000000000000, i32 1)
  %95 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %96 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %95, i32 0, i32 0
  %97 = load double, double* %96, align 8, !tbaa !7
  %98 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.83 to i8*))
  %99 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.85 to i8*), double %97, double %98)
  %100 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %101 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %100, i32 0, i32 27
  %102 = load i1, i1* %101, align 1, !tbaa !45
  %103 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.86 to i8*), i1 %102, i1 true)
  %104 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %104, double 0x40A0000000000000, double 0x40F86A0000000000, i32 1)
  %105 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %106 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %105, i32 0, i32 27
  %107 = load i1, i1* %106, align 1, !tbaa !45
  %108 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.87 to i8*), i1 %107, i1 false)
  ret void
}

define internal void @sizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %a.addr = alloca i32, align 4
  %v.addr = alloca i32, align 4
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !47
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 65)
  store i32 %3, i32* %a.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 86)
  store i32 %5, i32* %v.addr, align 4
  %6 = call i8* @nish_alloc_struct(i64 176)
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
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 6
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !24
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 7
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !25
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 8
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !26
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 9
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !27
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 10
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !28
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 11
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !29
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 12
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !30
  %56 = call i8* @nish_alloc_struct(i64 24)
  %57 = bitcast i8* %56 to %struct.nish_array*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  store i64 0, i64* %58, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 1
  store i64 0, i64* %59, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  store i8* null, i8** %60, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 13
  store %struct.nish_array* %57, %struct.nish_array** %61, align 8, !tbaa !31
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 14
  store double 0x0000000000000000, double* %62, align 8, !tbaa !32
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 15
  store double 0x0000000000000000, double* %63, align 8, !tbaa !33
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 16
  store i32 0, i32* %64, align 4, !tbaa !34
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 17
  store i32 0, i32* %65, align 4, !tbaa !35
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 18
  store i32 0, i32* %66, align 4, !tbaa !36
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 19
  store i32 0, i32* %67, align 4, !tbaa !37
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 20
  store i32 0, i32* %68, align 4, !tbaa !38
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 21
  store i32 0, i32* %69, align 4, !tbaa !39
  %70 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 22
  store i32 0, i32* %70, align 4, !tbaa !40
  %71 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 23
  store i32 0, i32* %71, align 4, !tbaa !41
  %72 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 24
  store i32 0, i32* %72, align 4, !tbaa !42
  %73 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 25
  store i32 0, i32* %73, align 4, !tbaa !43
  %74 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 26
  store i32 1, i32* %74, align 4, !tbaa !44
  %75 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 27
  store i1 false, i1* %75, align 1, !tbaa !45
  store %struct.TextLines* %7, %struct.TextLines** %lines.addr, align 8
  %76 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %77 = call i32 @nish.TextLines.count(%struct.TextLines* %76)
  %78 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.88 to i8*), i32 %77, i32 0)
  %79 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %79, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %80 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %81 = call i32 @nish.TextLines.count(%struct.TextLines* %80)
  %82 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.89 to i8*), i32 %81, i32 0)
  %83 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %83, %struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.90 to i8*))
  %84 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %84, double 0x40A0000000000000, double 0x40F86A0000000000, i32 0)
  %85 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %86 = load i32, i32* %a.addr, align 4
  %87 = load i32, i32* %v.addr, align 4
  %88 = call i32 @nish.Font.kern(%struct.Font* %85, i32 %86, i32 %87)
  %89 = icmp slt i32 %88, 0
  %90 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i1 %89, i1 true)
  %91 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %92 = call double @nish.TextLines.x(%struct.TextLines* %91, i32 1)
  %93 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %94 = load i32, i32* %a.addr, align 4
  %95 = call i32 @nish.Font.advance(%struct.Font* %93, i32 %94)
  %96 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %97 = load i32, i32* %a.addr, align 4
  %98 = load i32, i32* %v.addr, align 4
  %99 = call i32 @nish.Font.kern(%struct.Font* %96, i32 %97, i32 %98)
  %100 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %95, i32 %99)
  %101 = extractvalue { i32, i1 } %100, 0
  %102 = extractvalue { i32, i1 } %100, 1
  br i1 %102, label %ovf.fail, label %ovf.ok

ovf.ok:
  %103 = sitofp i32 %101 to double
  %104 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.92 to i8*), double %92, double %103)
  %105 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %106 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %105, i32 0, i32 0
  %107 = load double, double* %106, align 8, !tbaa !7
  %108 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %109 = load i32, i32* %a.addr, align 4
  %110 = call i32 @nish.Font.advance(%struct.Font* %108, i32 %109)
  %111 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %112 = load i32, i32* %a.addr, align 4
  %113 = load i32, i32* %v.addr, align 4
  %114 = call i32 @nish.Font.kern(%struct.Font* %111, i32 %112, i32 %113)
  %115 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %110, i32 %114)
  %116 = extractvalue { i32, i1 } %115, 0
  %117 = extractvalue { i32, i1 } %115, 1
  br i1 %117, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %118 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %119 = load i32, i32* %v.addr, align 4
  %120 = call i32 @nish.Font.advance(%struct.Font* %118, i32 %119)
  %121 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %116, i32 %120)
  %122 = extractvalue { i32, i1 } %121, 0
  %123 = extractvalue { i32, i1 } %121, 1
  br i1 %123, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %124 = sitofp i32 %122 to double
  %125 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.93 to i8*), double %107, double %124)
  %126 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %127 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %126, i32 0, i32 1
  %128 = load double, double* %127, align 8, !tbaa !8
  %129 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.94 to i8*), double %128, double 0x40A2C00000000000)
  %130 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %131 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %130, i32 0, i32 2
  %132 = load double, double* %131, align 8, !tbaa !9
  %133 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.95 to i8*), double %132, double 0x409DB00000000000)
  %134 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %134, %struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.96 to i8*))
  %135 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %135, double 0x4030000000000000, double 0x4014000000000000, i32 0)
  %136 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %137 = call i32 @nish.TextLines.count(%struct.TextLines* %136)
  %138 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.97 to i8*), i32 %137, i32 2)
  %139 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %140 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %139, i32 0, i32 1
  %141 = load double, double* %140, align 8, !tbaa !8
  %142 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.98 to i8*), double %141, double 0x4042C00000000000)
  %143 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %144 = call double @nish.TextLines.x(%struct.TextLines* %143, i32 1)
  %145 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.99 to i8*), double %144, double 0x0000000000000000)
  %146 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %147 = call i32 @nish.TextLines.start(%struct.TextLines* %146, i32 9)
  %148 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.100 to i8*), i32 %147, i32 2)
  %149 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %150 = call i32 @nish.TextLines.start(%struct.TextLines* %149, i32 -1)
  %151 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.101 to i8*), i32 %150, i32 2)
  %152 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %153 = call i32 @nish.TextLines.glyph(%struct.TextLines* %152, i32 2)
  %154 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.102 to i8*), i32 %153, i32 0)
  %155 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %156 = call double @nish.TextLines.x(%struct.TextLines* %155, i32 -1)
  %157 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.103 to i8*), double %156, double 0x0000000000000000)
  %158 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %158, double 0x0000000000000000, double 0x4059000000000000, i32 0)
  %159 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %160 = call i32 @nish.TextLines.count(%struct.TextLines* %159)
  %161 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.104 to i8*), i32 %160, i32 0)
  %162 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %163 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %162, i32 0, i32 0
  %164 = load double, double* %163, align 8, !tbaa !7
  %165 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %166 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %165, i32 0, i32 1
  %167 = load double, double* %166, align 8, !tbaa !8
  %168 = fadd double %164, %167
  %169 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %170 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %169, i32 0, i32 4
  %171 = load double, double* %170, align 8, !tbaa !11
  %172 = fadd double %168, %171
  %173 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.105 to i8*), double %172, double 0x0000000000000000)
  %174 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %174, %struct.Face* %face, i8* bitcast ({ i64, [1 x i8] }* @.str.65 to i8*))
  %175 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %175, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %176 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %177 = call i32 @nish.TextLines.count(%struct.TextLines* %176)
  %178 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.106 to i8*), i32 %177, i32 0)
  %179 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %180 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %179, i32 0, i32 1
  %181 = load double, double* %180, align 8, !tbaa !8
  %182 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.107 to i8*), double %181, double 0x0000000000000000)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @bytes(%struct.Face* noundef nonnull align 8 dereferenceable(32) %face, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %b.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 176)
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
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store %struct.nish_array* %9, %struct.nish_array** %13, align 8, !tbaa !24
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !25
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !26
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !27
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !28
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !29
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !30
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !31
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %56, align 8, !tbaa !32
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store double 0x0000000000000000, double* %57, align 8, !tbaa !33
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %58, align 4, !tbaa !34
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %59, align 4, !tbaa !35
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %60, align 4, !tbaa !36
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %61, align 4, !tbaa !37
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %62, align 4, !tbaa !38
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 21
  store i32 0, i32* %63, align 4, !tbaa !39
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 22
  store i32 0, i32* %64, align 4, !tbaa !40
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 23
  store i32 0, i32* %65, align 4, !tbaa !41
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 24
  store i32 0, i32* %66, align 4, !tbaa !42
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 25
  store i32 0, i32* %67, align 4, !tbaa !43
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 26
  store i32 1, i32* %68, align 4, !tbaa !44
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 27
  store i1 false, i1* %69, align 1, !tbaa !45
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.open(%struct.TextLines* %70, %struct.Face* %face)
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %71 = load i64, i64* %forof.idx, align 8
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %74 = icmp ult i64 %71, %73
  br i1 %74, label %forof.body, label %forof.end

forof.body:
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %77 = bitcast i8* %76 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 %71
  %79 = load i32, i32* %78, align 4, !alias.scope !17, !noalias !16, !tbaa !51
  store i32 %79, i32* %b.addr, align 4
  %80 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %81 = load i32, i32* %b.addr, align 4
  call void @nish.TextLines.byte(%struct.TextLines* %80, i32 %81)
  br label %forof.inc

forof.inc:
  %82 = load i64, i64* %forof.idx, align 8
  %83 = add i64 %82, 1
  store i64 %83, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %84 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.close(%struct.TextLines* %84)
  %85 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %85, double 0x40A0000000000000, double 0x412E848000000000, i32 0)
  %86 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %87 = load %struct.Font*, %struct.Font** %86, align 8, !tbaa !47
  %88 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @spell(%struct.Font* %87, %struct.TextLines* %88)
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  ret i8* %91
}

define internal void @utf8(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face, %struct.Face* noundef nonnull align 8 dereferenceable(32) %wideFace) #0 {
entry:
  %0 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [12 x i8] }* @.str.109 to i8*), double 0x40F86A0000000000, i32 0)
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.108 to i8*), i8* %0, i8* bitcast ({ i64, [12 x i8] }* @.str.109 to i8*))
  %2 = call i8* @broken(%struct.Face* %face, i8* bitcast ({ i64, [5 x i8] }* @.str.111 to i8*), double 0x40F86A0000000000, i32 0)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.110 to i8*), i8* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*))
  %4 = call i8* @broken(%struct.Face* %wideFace, i8* bitcast ({ i64, [6 x i8] }* @.str.113 to i8*), double 0x40F86A0000000000, i32 0)
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.112 to i8*), i8* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.113 to i8*))
  %6 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONE)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.114 to i8*), i8* %6, i8* bitcast ({ i64, [4 x i8] }* @.str.115 to i8*))
  %8 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_SHORT)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.116 to i8*), i8* %8, i8* bitcast ({ i64, [3 x i8] }* @.str.117 to i8*))
  %10 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_ENDED)
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.118 to i8*), i8* %10, i8* bitcast ({ i64, [3 x i8] }* @.str.119 to i8*))
  %12 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_TWICE)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.120 to i8*), i8* %12, i8* bitcast ({ i64, [4 x i8] }* @.str.121 to i8*))
  %14 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_TWO)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.122 to i8*), i8* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.123 to i8*))
  %16 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_THREE)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.124 to i8*), i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.125 to i8*))
  %18 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_LONG_FOUR)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.126 to i8*), i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.125 to i8*))
  %20 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_HALF)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.127 to i8*), i8* %20, i8* bitcast ({ i64, [3 x i8] }* @.str.117 to i8*))
  %22 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_PAST)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.128 to i8*), i8* %22, i8* bitcast ({ i64, [3 x i8] }* @.str.117 to i8*))
  %24 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_FIVE)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.129 to i8*), i8* %24, i8* bitcast ({ i64, [3 x i8] }* @.str.117 to i8*))
  %26 = call i8* @bytes(%struct.Face* %face, %struct.nish_array* @nish_const_0_NO_LEAD)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.130 to i8*), i8* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.131 to i8*))
  ret void
}

define internal void @dots(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %one.addr = alloca i32, align 4
  %dot.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 176)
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
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 6
  store %struct.nish_array* %9, %struct.nish_array** %13, align 8, !tbaa !24
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 7
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !25
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 8
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !26
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 9
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !27
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 10
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !28
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 11
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !29
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 12
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !30
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 13
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !31
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store double 0x0000000000000000, double* %56, align 8, !tbaa !32
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 15
  store double 0x0000000000000000, double* %57, align 8, !tbaa !33
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 16
  store i32 0, i32* %58, align 4, !tbaa !34
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 17
  store i32 0, i32* %59, align 4, !tbaa !35
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 18
  store i32 0, i32* %60, align 4, !tbaa !36
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 19
  store i32 0, i32* %61, align 4, !tbaa !37
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 20
  store i32 0, i32* %62, align 4, !tbaa !38
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 21
  store i32 0, i32* %63, align 4, !tbaa !39
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 22
  store i32 0, i32* %64, align 4, !tbaa !40
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 23
  store i32 0, i32* %65, align 4, !tbaa !41
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 24
  store i32 0, i32* %66, align 4, !tbaa !42
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 25
  store i32 0, i32* %67, align 4, !tbaa !43
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 26
  store i32 1, i32* %68, align 4, !tbaa !44
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 27
  store i1 false, i1* %69, align 1, !tbaa !45
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %70, %struct.Face* %face, i8* bitcast ({ i64, [11 x i8] }* @.str.132 to i8*))
  %71 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %72 = load %struct.Font*, %struct.Font** %71, align 8, !tbaa !47
  store %struct.Font* %72, %struct.Font** %font.addr, align 8
  %73 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %74 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %75 = call i32 @nish.Font.glyphOf(%struct.Font* %74, i32 65)
  %76 = call i32 @nish.Font.advance(%struct.Font* %73, i32 %75)
  store i32 %76, i32* %one.addr, align 4
  %77 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %78 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %79 = call i32 @nish.Font.glyphOf(%struct.Font* %78, i32 46)
  %80 = call i32 @nish.Font.advance(%struct.Font* %77, i32 %79)
  store i32 %80, i32* %dot.addr, align 4
  %81 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %82 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %83 = getelementptr inbounds %struct.Font, %struct.Font* %82, i32 0, i32 3
  %84 = load i32, i32* %83, align 4, !tbaa !53
  %85 = sitofp i32 %84 to double
  %86 = load i32, i32* %one.addr, align 4
  %87 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %86, i32 2)
  %88 = extractvalue { i32, i1 } %87, 0
  %89 = extractvalue { i32, i1 } %87, 1
  br i1 %89, label %ovf.fail, label %ovf.ok

ovf.ok:
  %90 = load i32, i32* %dot.addr, align 4
  %91 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %90, i32 3)
  %92 = extractvalue { i32, i1 } %91, 0
  %93 = extractvalue { i32, i1 } %91, 1
  br i1 %93, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %94 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %88, i32 %92)
  %95 = extractvalue { i32, i1 } %94, 0
  %96 = extractvalue { i32, i1 } %94, 1
  br i1 %96, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %97 = sitofp i32 %95 to double
  call void @nish.TextLines.fit(%struct.TextLines* %81, double %85, double %97, i32 1)
  %98 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %99 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %100 = call i64 @nish_arena_mark()
  %101 = call i8* @spell(%struct.Font* %98, %struct.TextLines* %99)
  %102 = call i8* @nish_arena_keep(i64 %100, i8* %101)
  %103 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.133 to i8*), i8* %102, i8* bitcast ({ i64, [6 x i8] }* @.str.134 to i8*))
  %104 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %105 = call double @nish.TextLines.x(%struct.TextLines* %104, i32 4)
  %106 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %107 = call double @nish.TextLines.x(%struct.TextLines* %106, i32 3)
  %108 = fsub double %105, %107
  %109 = load i32, i32* %dot.addr, align 4
  %110 = sitofp i32 %109 to double
  %111 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.135 to i8*), double %108, double %110)
  %112 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %113 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %112, i32 0, i32 3
  %114 = load double, double* %113, align 8, !tbaa !10
  %115 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %116 = getelementptr inbounds %struct.Font, %struct.Font* %115, i32 0, i32 4
  %117 = load i32, i32* %116, align 4, !tbaa !54
  %118 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %119 = getelementptr inbounds %struct.Font, %struct.Font* %118, i32 0, i32 5
  %120 = load i32, i32* %119, align 4, !tbaa !55
  %121 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %117, i32 %120)
  %122 = extractvalue { i32, i1 } %121, 0
  %123 = extractvalue { i32, i1 } %121, 1
  br i1 %123, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %124 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %125 = getelementptr inbounds %struct.Font, %struct.Font* %124, i32 0, i32 6
  %126 = load i32, i32* %125, align 4, !tbaa !56
  %127 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %122, i32 %126)
  %128 = extractvalue { i32, i1 } %127, 0
  %129 = extractvalue { i32, i1 } %127, 1
  br i1 %129, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %130 = sitofp i32 %128 to double
  %131 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.136 to i8*), double %114, double %130)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 2, %ovf.ok ], [ 0, %ovf.ok.1 ], [ 1, %ovf.ok.2 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef double @lineOf(i32 noundef %ascent, i32 noundef %descent) #0 {
entry:
  %file.addr = alloca %struct.nish_array*, align 8
  %hhea.addr = alloca i32, align 4
  %read.addr = alloca %struct.nish_result.$Font.str*, align 8
  %lines.addr = alloca %struct.TextLines*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 true, i1 true)
  store %struct.nish_array* %0, %struct.nish_array** %file.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %2 = call i32 @tableAt(%struct.nish_array* %1, i8* bitcast ({ i64, [5 x i8] }* @.str.137 to i8*))
  store i32 %2, i32* %hhea.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %4 = load i32, i32* %hhea.addr, align 4
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 4)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @write16(%struct.nish_array* %3, i32 %6, i32 %ascent)
  %8 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %9 = load i32, i32* %hhea.addr, align 4
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 6)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @write16(%struct.nish_array* %8, i32 %11, i32 %descent)
  %13 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %14 = load i32, i32* %hhea.addr, align 4
  %15 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %14, i32 8)
  %16 = extractvalue { i32, i1 } %15, 0
  %17 = extractvalue { i32, i1 } %15, 1
  br i1 %17, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @write16(%struct.nish_array* %13, i32 %16, i32 0)
  %18 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %19 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %18)
  store %struct.nish_result.$Font.str* %19, %struct.nish_result.$Font.str** %read.addr, align 8
  %20 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %read.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %20, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false)
  br i1 %24, label %if.then, label %if.end

if.then:
  %25 = fneg double 0x3FF0000000000000
  call void @nish_arena_release(i64 %arena.mark)
  ret double %25

if.end:
  %26 = call i8* @nish_alloc_struct(i64 176)
  %27 = bitcast i8* %26 to %struct.TextLines*
  %28 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 0
  store double 0x0000000000000000, double* %28, align 8, !tbaa !7
  %29 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 1
  store double 0x0000000000000000, double* %29, align 8, !tbaa !8
  %30 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 2
  store double 0x0000000000000000, double* %30, align 8, !tbaa !9
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 3
  store double 0x0000000000000000, double* %31, align 8, !tbaa !10
  %32 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 4
  store double 0x0000000000000000, double* %32, align 8, !tbaa !11
  %33 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %33, align 8, !tbaa !12
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_array*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  store i64 0, i64* %36, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 1
  store i64 0, i64* %37, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  store i8* null, i8** %38, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %39 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 6
  store %struct.nish_array* %35, %struct.nish_array** %39, align 8, !tbaa !24
  %40 = call i8* @nish_alloc_struct(i64 24)
  %41 = bitcast i8* %40 to %struct.nish_array*
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  store i64 0, i64* %42, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 1
  store i64 0, i64* %43, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  store i8* null, i8** %44, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %45 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 7
  store %struct.nish_array* %41, %struct.nish_array** %45, align 8, !tbaa !25
  %46 = call i8* @nish_alloc_struct(i64 24)
  %47 = bitcast i8* %46 to %struct.nish_array*
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  store i64 0, i64* %48, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  store i64 0, i64* %49, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  store i8* null, i8** %50, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %51 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 8
  store %struct.nish_array* %47, %struct.nish_array** %51, align 8, !tbaa !26
  %52 = call i8* @nish_alloc_struct(i64 24)
  %53 = bitcast i8* %52 to %struct.nish_array*
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  store i64 0, i64* %54, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 1
  store i64 0, i64* %55, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  store i8* null, i8** %56, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %57 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 9
  store %struct.nish_array* %53, %struct.nish_array** %57, align 8, !tbaa !27
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.nish_array*
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  store i64 0, i64* %60, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 1
  store i64 0, i64* %61, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  store i8* null, i8** %62, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %63 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 10
  store %struct.nish_array* %59, %struct.nish_array** %63, align 8, !tbaa !28
  %64 = call i8* @nish_alloc_struct(i64 24)
  %65 = bitcast i8* %64 to %struct.nish_array*
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  store i64 0, i64* %66, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 1
  store i64 0, i64* %67, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  store i8* null, i8** %68, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 11
  store %struct.nish_array* %65, %struct.nish_array** %69, align 8, !tbaa !29
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_array*
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  store i64 0, i64* %72, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  store i64 0, i64* %73, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  store i8* null, i8** %74, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %75 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 12
  store %struct.nish_array* %71, %struct.nish_array** %75, align 8, !tbaa !30
  %76 = call i8* @nish_alloc_struct(i64 24)
  %77 = bitcast i8* %76 to %struct.nish_array*
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  store i64 0, i64* %78, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 1
  store i64 0, i64* %79, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  store i8* null, i8** %80, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %81 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 13
  store %struct.nish_array* %77, %struct.nish_array** %81, align 8, !tbaa !31
  %82 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 14
  store double 0x0000000000000000, double* %82, align 8, !tbaa !32
  %83 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 15
  store double 0x0000000000000000, double* %83, align 8, !tbaa !33
  %84 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 16
  store i32 0, i32* %84, align 4, !tbaa !34
  %85 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 17
  store i32 0, i32* %85, align 4, !tbaa !35
  %86 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 18
  store i32 0, i32* %86, align 4, !tbaa !36
  %87 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 19
  store i32 0, i32* %87, align 4, !tbaa !37
  %88 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 20
  store i32 0, i32* %88, align 4, !tbaa !38
  %89 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 21
  store i32 0, i32* %89, align 4, !tbaa !39
  %90 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 22
  store i32 0, i32* %90, align 4, !tbaa !40
  %91 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 23
  store i32 0, i32* %91, align 4, !tbaa !41
  %92 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 24
  store i32 0, i32* %92, align 4, !tbaa !42
  %93 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 25
  store i32 0, i32* %93, align 4, !tbaa !43
  %94 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 26
  store i32 1, i32* %94, align 4, !tbaa !44
  %95 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 27
  store i1 false, i1* %95, align 1, !tbaa !45
  store %struct.TextLines* %27, %struct.TextLines** %lines.addr, align 8
  %96 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %97 = call i8* @nish_alloc_struct(i64 32)
  %98 = bitcast i8* %97 to %struct.Face*
  %99 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %read.addr, align 8
  %100 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %99, i32 0, i32 1
  %101 = load %struct.Font*, %struct.Font** %100, align 8
  call void @nish.Face.constructor(%struct.Face* %98, %struct.Font* %101)
  call void @nish.TextLines.read(%struct.TextLines* %96, %struct.Face* %98, i8* bitcast ({ i64, [2 x i8] }* @.str.138 to i8*))
  %102 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %103 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %read.addr, align 8
  %104 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %103, i32 0, i32 1
  %105 = load %struct.Font*, %struct.Font** %104, align 8
  %106 = getelementptr inbounds %struct.Font, %struct.Font* %105, i32 0, i32 3
  %107 = load i32, i32* %106, align 4, !tbaa !53
  %108 = sitofp i32 %107 to double
  call void @nish.TextLines.fit(%struct.TextLines* %102, double %108, double 0x40F86A0000000000, i32 0)
  %109 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %110 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %109, i32 0, i32 3
  %111 = load double, double* %110, align 8, !tbaa !10
  call void @nish_arena_release(i64 %arena.mark)
  ret double %111

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @starts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %b.addr = alloca i32, align 4
  %a.addr = alloca i32, align 4
  %lines.addr = alloca %struct.TextLines*, align 8
  %em.addr = alloca double, align 8
  %room.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !47
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 66)
  store i32 %3, i32* %b.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 65)
  store i32 %5, i32* %a.addr, align 4
  %6 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %7 = load i32, i32* %b.addr, align 4
  %8 = load i32, i32* %a.addr, align 4
  %9 = call i32 @nish.Font.kern(%struct.Font* %6, i32 %7, i32 %8)
  %10 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.139 to i8*), i32 %9, i32 30)
  %11 = call i8* @nish_alloc_struct(i64 176)
  %12 = bitcast i8* %11 to %struct.TextLines*
  %13 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 0
  store double 0x0000000000000000, double* %13, align 8, !tbaa !7
  %14 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 1
  store double 0x0000000000000000, double* %14, align 8, !tbaa !8
  %15 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 2
  store double 0x0000000000000000, double* %15, align 8, !tbaa !9
  %16 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 3
  store double 0x0000000000000000, double* %16, align 8, !tbaa !10
  %17 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 4
  store double 0x0000000000000000, double* %17, align 8, !tbaa !11
  %18 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %18, align 8, !tbaa !12
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %24 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 6
  store %struct.nish_array* %20, %struct.nish_array** %24, align 8, !tbaa !24
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_array*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  store i64 0, i64* %27, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  store i64 0, i64* %28, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  store i8* null, i8** %29, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %30 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 7
  store %struct.nish_array* %26, %struct.nish_array** %30, align 8, !tbaa !25
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %36 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 8
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !26
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %42 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 9
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !27
  %43 = call i8* @nish_alloc_struct(i64 24)
  %44 = bitcast i8* %43 to %struct.nish_array*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  store i64 0, i64* %45, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  store i64 0, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  store i8* null, i8** %47, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %48 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 10
  store %struct.nish_array* %44, %struct.nish_array** %48, align 8, !tbaa !28
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_array*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  store i64 0, i64* %51, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  store i64 0, i64* %52, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  store i8* null, i8** %53, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %54 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 11
  store %struct.nish_array* %50, %struct.nish_array** %54, align 8, !tbaa !29
  %55 = call i8* @nish_alloc_struct(i64 24)
  %56 = bitcast i8* %55 to %struct.nish_array*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 0, i64* %57, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 0, i64* %58, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* null, i8** %59, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %60 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 12
  store %struct.nish_array* %56, %struct.nish_array** %60, align 8, !tbaa !30
  %61 = call i8* @nish_alloc_struct(i64 24)
  %62 = bitcast i8* %61 to %struct.nish_array*
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 0
  store i64 0, i64* %63, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 1
  store i64 0, i64* %64, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 2
  store i8* null, i8** %65, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %66 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 13
  store %struct.nish_array* %62, %struct.nish_array** %66, align 8, !tbaa !31
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 14
  store double 0x0000000000000000, double* %67, align 8, !tbaa !32
  %68 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 15
  store double 0x0000000000000000, double* %68, align 8, !tbaa !33
  %69 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 16
  store i32 0, i32* %69, align 4, !tbaa !34
  %70 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 17
  store i32 0, i32* %70, align 4, !tbaa !35
  %71 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 18
  store i32 0, i32* %71, align 4, !tbaa !36
  %72 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 19
  store i32 0, i32* %72, align 4, !tbaa !37
  %73 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 20
  store i32 0, i32* %73, align 4, !tbaa !38
  %74 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 21
  store i32 0, i32* %74, align 4, !tbaa !39
  %75 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 22
  store i32 0, i32* %75, align 4, !tbaa !40
  %76 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 23
  store i32 0, i32* %76, align 4, !tbaa !41
  %77 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 24
  store i32 0, i32* %77, align 4, !tbaa !42
  %78 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 25
  store i32 0, i32* %78, align 4, !tbaa !43
  %79 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 26
  store i32 1, i32* %79, align 4, !tbaa !44
  %80 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 27
  store i1 false, i1* %80, align 1, !tbaa !45
  store %struct.TextLines* %12, %struct.TextLines** %lines.addr, align 8
  %81 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %82 = getelementptr inbounds %struct.Font, %struct.Font* %81, i32 0, i32 3
  %83 = load i32, i32* %82, align 4, !tbaa !53
  %84 = sitofp i32 %83 to double
  store double %84, double* %em.addr, align 8
  %85 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %85, %struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  %86 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %87 = load double, double* %em.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %86, double %87, double 0x3FF0000000000000, i32 0)
  %88 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %89 = call i32 @nish.TextLines.count(%struct.TextLines* %88)
  %90 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.141 to i8*), i32 %89, i32 2)
  %91 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %92 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %93 = call i32 @nish.TextLines.start(%struct.TextLines* %92, i32 1)
  %94 = call double @nish.TextLines.x(%struct.TextLines* %91, i32 %93)
  %95 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.142 to i8*), double %94, double 0x0000000000000000)
  %96 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %97 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %96, i32 0, i32 0
  %98 = load double, double* %97, align 8, !tbaa !7
  %99 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %100 = load i32, i32* %b.addr, align 4
  %101 = call i32 @nish.Font.advance(%struct.Font* %99, i32 %100)
  %102 = sitofp i32 %101 to double
  %103 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.143 to i8*), double %98, double %102)
  %104 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %105 = load i32, i32* %a.addr, align 4
  %106 = call i32 @nish.Font.advance(%struct.Font* %104, i32 %105)
  %107 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %108 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %109 = call i32 @nish.Font.glyphOf(%struct.Font* %108, i32 46)
  %110 = call i32 @nish.Font.advance(%struct.Font* %107, i32 %109)
  %111 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 3, i32 %110)
  %112 = extractvalue { i32, i1 } %111, 0
  %113 = extractvalue { i32, i1 } %111, 1
  br i1 %113, label %ovf.fail, label %ovf.ok

ovf.ok:
  %114 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %106, i32 %112)
  %115 = extractvalue { i32, i1 } %114, 0
  %116 = extractvalue { i32, i1 } %114, 1
  br i1 %116, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %115, i32* %room.addr, align 4
  %117 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %117, %struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.144 to i8*))
  %118 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %119 = load double, double* %em.addr, align 8
  %120 = load i32, i32* %room.addr, align 4
  %121 = sitofp i32 %120 to double
  call void @nish.TextLines.fit(%struct.TextLines* %118, double %119, double %121, i32 2)
  %122 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %123 = call i32 @nish.TextLines.start(%struct.TextLines* %122, i32 2)
  %124 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %125 = call i32 @nish.TextLines.start(%struct.TextLines* %124, i32 1)
  %126 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %123, i32 %125)
  %127 = extractvalue { i32, i1 } %126, 0
  %128 = extractvalue { i32, i1 } %126, 1
  br i1 %128, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %129 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.145 to i8*), i32 %127, i32 4)
  %130 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %131 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %132 = call i32 @nish.TextLines.start(%struct.TextLines* %131, i32 1)
  %133 = call i32 @nish.TextLines.glyph(%struct.TextLines* %130, i32 %132)
  %134 = load i32, i32* %a.addr, align 4
  %135 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.146 to i8*), i32 %133, i32 %134)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ], [ 1, %ovf.ok.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @spaced(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %file.addr = alloca %struct.nish_array*, align 8
  %pair.addr = alloca i32, align 4
  %made.addr = alloca %struct.nish_result.$Font.str*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call %struct.nish_array* @madeFont(i1 true, i1 true)
  store %struct.nish_array* %0, %struct.nish_array** %file.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %2 = call i32 @tableAt(%struct.nish_array* %1, i8* bitcast ({ i64, [5 x i8] }* @.str.147 to i8*))
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 64)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %4, i32* %pair.addr, align 4
  %6 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %7 = load i32, i32* %pair.addr, align 4
  call void @write16(%struct.nish_array* %6, i32 %7, i32 0)
  %8 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %9 = load i32, i32* %pair.addr, align 4
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 2)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @write16(%struct.nish_array* %8, i32 %11, i32 1)
  %13 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %14 = load i32, i32* %pair.addr, align 4
  %15 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %14, i32 4)
  %16 = extractvalue { i32, i1 } %15, 0
  %17 = extractvalue { i32, i1 } %15, 1
  br i1 %17, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @write16(%struct.nish_array* %13, i32 %16, i32 40)
  %18 = load %struct.nish_array*, %struct.nish_array** %file.addr, align 8
  %19 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %18)
  store %struct.nish_result.$Font.str* %19, %struct.nish_result.$Font.str** %made.addr, align 8
  %20 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %20, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false)
  br i1 %24, label %if.then, label %if.end

if.then:
  %25 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %25, i32 0, i32 2
  %27 = load i8*, i8** %26, align 8
  %28 = call i1 @nish.Suite.fail(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.148 to i8*), i8* %27)
  ret void

if.end:
  %29 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %30 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %29, i32 0, i32 1
  %31 = load %struct.Font*, %struct.Font** %30, align 8
  store %struct.Font* %31, %struct.Font** %font.addr, align 8
  %32 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %33 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %34 = call i32 @nish.Font.glyphOf(%struct.Font* %33, i32 32)
  %35 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %36 = call i32 @nish.Font.glyphOf(%struct.Font* %35, i32 65)
  %37 = call i32 @nish.Font.kern(%struct.Font* %32, i32 %34, i32 %36)
  %38 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.149 to i8*), i32 %37, i32 40)
  %39 = call i8* @nish_alloc_struct(i64 176)
  %40 = bitcast i8* %39 to %struct.TextLines*
  %41 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 0
  store double 0x0000000000000000, double* %41, align 8, !tbaa !7
  %42 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 1
  store double 0x0000000000000000, double* %42, align 8, !tbaa !8
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 2
  store double 0x0000000000000000, double* %43, align 8, !tbaa !9
  %44 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 3
  store double 0x0000000000000000, double* %44, align 8, !tbaa !10
  %45 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 4
  store double 0x0000000000000000, double* %45, align 8, !tbaa !11
  %46 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 5
  store %struct.Face* null, %struct.Face** %46, align 8, !tbaa !12
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 0, i64* %49, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 0, i64* %50, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* null, i8** %51, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 6
  store %struct.nish_array* %48, %struct.nish_array** %52, align 8, !tbaa !24
  %53 = call i8* @nish_alloc_struct(i64 24)
  %54 = bitcast i8* %53 to %struct.nish_array*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  store i64 0, i64* %55, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 1
  store i64 0, i64* %56, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  store i8* null, i8** %57, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 7
  store %struct.nish_array* %54, %struct.nish_array** %58, align 8, !tbaa !25
  %59 = call i8* @nish_alloc_struct(i64 24)
  %60 = bitcast i8* %59 to %struct.nish_array*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  store i64 0, i64* %61, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 1
  store i64 0, i64* %62, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  store i8* null, i8** %63, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 8
  store %struct.nish_array* %60, %struct.nish_array** %64, align 8, !tbaa !26
  %65 = call i8* @nish_alloc_struct(i64 24)
  %66 = bitcast i8* %65 to %struct.nish_array*
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  store i64 0, i64* %67, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  store i64 0, i64* %68, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  store i8* null, i8** %69, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %70 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 9
  store %struct.nish_array* %66, %struct.nish_array** %70, align 8, !tbaa !27
  %71 = call i8* @nish_alloc_struct(i64 24)
  %72 = bitcast i8* %71 to %struct.nish_array*
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  store i64 0, i64* %73, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 1
  store i64 0, i64* %74, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  store i8* null, i8** %75, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %76 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 10
  store %struct.nish_array* %72, %struct.nish_array** %76, align 8, !tbaa !28
  %77 = call i8* @nish_alloc_struct(i64 24)
  %78 = bitcast i8* %77 to %struct.nish_array*
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  store i64 0, i64* %79, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 1
  store i64 0, i64* %80, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  store i8* null, i8** %81, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %82 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 11
  store %struct.nish_array* %78, %struct.nish_array** %82, align 8, !tbaa !29
  %83 = call i8* @nish_alloc_struct(i64 24)
  %84 = bitcast i8* %83 to %struct.nish_array*
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  store i64 0, i64* %85, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 1
  store i64 0, i64* %86, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  store i8* null, i8** %87, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %88 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 12
  store %struct.nish_array* %84, %struct.nish_array** %88, align 8, !tbaa !30
  %89 = call i8* @nish_alloc_struct(i64 24)
  %90 = bitcast i8* %89 to %struct.nish_array*
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  store i64 0, i64* %91, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 1
  store i64 0, i64* %92, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  store i8* null, i8** %93, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %94 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 13
  store %struct.nish_array* %90, %struct.nish_array** %94, align 8, !tbaa !31
  %95 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 14
  store double 0x0000000000000000, double* %95, align 8, !tbaa !32
  %96 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 15
  store double 0x0000000000000000, double* %96, align 8, !tbaa !33
  %97 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 16
  store i32 0, i32* %97, align 4, !tbaa !34
  %98 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 17
  store i32 0, i32* %98, align 4, !tbaa !35
  %99 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 18
  store i32 0, i32* %99, align 4, !tbaa !36
  %100 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 19
  store i32 0, i32* %100, align 4, !tbaa !37
  %101 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 20
  store i32 0, i32* %101, align 4, !tbaa !38
  %102 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 21
  store i32 0, i32* %102, align 4, !tbaa !39
  %103 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 22
  store i32 0, i32* %103, align 4, !tbaa !40
  %104 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 23
  store i32 0, i32* %104, align 4, !tbaa !41
  %105 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 24
  store i32 0, i32* %105, align 4, !tbaa !42
  %106 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 25
  store i32 0, i32* %106, align 4, !tbaa !43
  %107 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 26
  store i32 1, i32* %107, align 4, !tbaa !44
  %108 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 27
  store i1 false, i1* %108, align 1, !tbaa !45
  store %struct.TextLines* %40, %struct.TextLines** %lines.addr, align 8
  %109 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %110 = call i8* @nish_alloc_struct(i64 32)
  %111 = bitcast i8* %110 to %struct.Face*
  %112 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %111, %struct.Font* %112)
  call void @nish.TextLines.read(%struct.TextLines* %109, %struct.Face* %111, i8* bitcast ({ i64, [8 x i8] }* @.str.150 to i8*))
  %113 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %114 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %115 = getelementptr inbounds %struct.Font, %struct.Font* %114, i32 0, i32 3
  %116 = load i32, i32* %115, align 4, !tbaa !53
  %117 = sitofp i32 %116 to double
  call void @nish.TextLines.fit(%struct.TextLines* %113, double %117, double 0x0000000000000000, i32 0)
  %118 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %119 = call i32 @nish.TextLines.count(%struct.TextLines* %118)
  %120 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.151 to i8*), i32 %119, i32 3)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @reaches(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call double @lineOf(i32 700, i32 -300)
  %1 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.152 to i8*), double %0, double 0x408F400000000000)
  %2 = call double @lineOf(i32 700, i32 300)
  %3 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [60 x i8] }* @.str.153 to i8*), double %2, double 0x4085E00000000000)
  %4 = call double @lineOf(i32 -700, i32 -300)
  %5 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [59 x i8] }* @.str.154 to i8*), double %4, double 0x4072C00000000000)
  ret void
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
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [14 x i8] }* @.str.155 to i8*))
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
  %12 = call i1 @nish.Suite.fail(%struct.Suite* %11, i8* bitcast ({ i64, [19 x i8] }* @.str.156 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.157 to i8*))
  %13 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %14 = call i32 @nish.Suite.done(%struct.Suite* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %14

if.end:
  %15 = call i8* @nish_alloc_struct(i64 32)
  %16 = bitcast i8* %15 to %struct.Face*
  %17 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %16, %struct.Font* %17)
  store %struct.Face* %16, %struct.Face** %face.addr, align 8
  %18 = call i8* @nish_alloc_struct(i64 32)
  %19 = bitcast i8* %18 to %struct.Face*
  %20 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %made.addr, align 8
  %21 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %20, i32 0, i32 1
  %22 = load %struct.Font*, %struct.Font** %21, align 8
  call void @nish.Face.constructor(%struct.Face* %19, %struct.Font* %22)
  store %struct.Face* %19, %struct.Face** %other.addr, align 8
  %23 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %24 = load %struct.Face*, %struct.Face** %other.addr, align 8
  call void @starts(%struct.Suite* %23, %struct.Face* %24)
  %25 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @spaced(%struct.Suite* %25)
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @breaks(%struct.Suite* %26, %struct.Face* %27)
  %28 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %29 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @longest(%struct.Suite* %28, %struct.Face* %29)
  %30 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %31 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @cuts(%struct.Suite* %30, %struct.Face* %31)
  %32 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %33 = load %struct.Face*, %struct.Face** %face.addr, align 8
  call void @sizes(%struct.Suite* %32, %struct.Face* %33)
  %34 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %35 = load %struct.Face*, %struct.Face** %face.addr, align 8
  %36 = load %struct.Face*, %struct.Face** %other.addr, align 8
  call void @utf8(%struct.Suite* %34, %struct.Face* %35, %struct.Face* %36)
  %37 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %38 = load %struct.Face*, %struct.Face** %other.addr, align 8
  call void @dots(%struct.Suite* %37, %struct.Face* %38)
  %39 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @reaches(%struct.Suite* %39)
  %40 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %41 = call i32 @nish.Suite.done(%struct.Suite* %40)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %41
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

!llvm.module.flags = !{!57, !58, !59, !60, !61}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"i32", !1, i64 0}
!5 = !{!"i1", !1, i64 0}
!6 = !{!"TextLines", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !3, i64 48, !3, i64 56, !3, i64 64, !3, i64 72, !3, i64 80, !3, i64 88, !3, i64 96, !3, i64 104, !2, i64 112, !2, i64 120, !4, i64 128, !4, i64 132, !4, i64 136, !4, i64 140, !4, i64 144, !4, i64 148, !4, i64 152, !4, i64 156, !4, i64 160, !4, i64 164, !4, i64 168, !5, i64 172}
!7 = !{!6, !2, i64 0}
!8 = !{!6, !2, i64 8}
!9 = !{!6, !2, i64 16}
!10 = !{!6, !2, i64 24}
!11 = !{!6, !2, i64 32}
!12 = !{!6, !3, i64 40}
!13 = !{!"nish array"}
!14 = !{!"header", !13}
!15 = !{!"elements", !13}
!16 = !{!14}
!17 = !{!15}
!18 = !{!"header i64", !1, i64 0}
!19 = !{!"header ptr", !1, i64 0}
!20 = !{!"array header", !18, i64 0, !18, i64 8, !19, i64 16}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 8}
!23 = !{!20, !19, i64 16}
!24 = !{!6, !3, i64 48}
!25 = !{!6, !3, i64 56}
!26 = !{!6, !3, i64 64}
!27 = !{!6, !3, i64 72}
!28 = !{!6, !3, i64 80}
!29 = !{!6, !3, i64 88}
!30 = !{!6, !3, i64 96}
!31 = !{!6, !3, i64 104}
!32 = !{!6, !2, i64 112}
!33 = !{!6, !2, i64 120}
!34 = !{!6, !4, i64 128}
!35 = !{!6, !4, i64 132}
!36 = !{!6, !4, i64 136}
!37 = !{!6, !4, i64 140}
!38 = !{!6, !4, i64 144}
!39 = !{!6, !4, i64 148}
!40 = !{!6, !4, i64 152}
!41 = !{!6, !4, i64 156}
!42 = !{!6, !4, i64 160}
!43 = !{!6, !4, i64 164}
!44 = !{!6, !4, i64 168}
!45 = !{!6, !5, i64 172}
!46 = !{!"Face", !3, i64 0, !3, i64 8, !3, i64 16, !4, i64 24, !4, i64 28}
!47 = !{!46, !3, i64 0}
!48 = !{!"element ptr", !1, i64 0}
!49 = !{!48, !48, i64 0}
!50 = !{!"element i32", !1, i64 0}
!51 = !{!50, !50, i64 0}
!52 = !{!"Font", !3, i64 0, !3, i64 8, !3, i64 16, !4, i64 24, !4, i64 28, !4, i64 32, !4, i64 36, !4, i64 40, !4, i64 44, !4, i64 48, !4, i64 52, !4, i64 56, !4, i64 60, !4, i64 64, !5, i64 68, !5, i64 69, !5, i64 70}
!53 = !{!52, !4, i64 24}
!54 = !{!52, !4, i64 28}
!55 = !{!52, !4, i64 32}
!56 = !{!52, !4, i64 36}
!57 = !{i32 8, !"cf-protection-branch", i32 1}
!58 = !{i32 8, !"cf-protection-return", i32 1}
!59 = !{i32 8, !"branch-target-enforcement", i32 1}
!60 = !{i32 8, !"sign-return-address", i32 1}
!61 = !{i32 4, !"probe-stack", !"inline-asm"}
