%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Face = type { %struct.Font*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.TextLines = type { double, double, double, double, double, %struct.Face*, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, double, i32, i32, i32, i32, i32, i32 }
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
declare void @nish.TextLines.read(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32), i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextLines.open(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull align 8 dereferenceable(32)) #0
declare void @nish.TextLines.byte(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TextLines.isFor(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Face* noundef nonnull readonly align 8 dereferenceable(32) nocapture, i32 noundef) #3
declare noundef i8 @nish.TextLines.held(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.overhang(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #3
declare void @nish.TextLines.close(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare void @nish.TextLines.fit(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, double noundef, double noundef, i32 noundef) #0
declare noundef i32 @nish.TextLines.count(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #3
declare noundef i32 @nish.TextLines.start(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.glyph(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare noundef double @nish.TextLines.x(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare void @nish.TextLines.expect(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.TextLines.add(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.TextLines.drop(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture) #0
declare noundef zeroext i1 @nish.TextLines.breaks(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextLines.after(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #3
declare noundef i32 @nish.TextLines.line(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef, double noundef) #1
declare noundef i32 @nish.TextLines.narrowest(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextLines.tail(%struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare void @nish.TextLines.show(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, i32 noundef) #0
declare void @nish.TextLines.cut(%struct.TextLines* noundef nonnull align 8 dereferenceable(152) nocapture, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, double noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @tableAt(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @write16(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare noundef align 8 %struct.Font* @fixture() #0
declare noundef nonnull align 8 i8* @spell(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextLines* noundef nonnull readonly align 8 dereferenceable(152) nocapture) #0
declare void @nish.GlyphAtlas.constructor(%struct.GlyphAtlas* noundef nonnull noalias align 8 dereferenceable(96) nocapture, %struct.Font* noundef nonnull align 8 dereferenceable(72), double noundef) #1
declare noundef double @nish.GlyphAtlas.size(%struct.GlyphAtlas* noundef nonnull readonly align 8 dereferenceable(96) nocapture) #3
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
  %0 = call i8* @nish_alloc_struct(i64 152)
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
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 0, i64* %54, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* null, i8** %55, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store %struct.nish_array* %52, %struct.nish_array** %56, align 8, !tbaa !32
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
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %64 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %64, %struct.Face* %face, i8* %text)
  %65 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %65, double 0x40A0000000000000, double %room, i32 %most)
  %66 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %67 = load %struct.Font*, %struct.Font** %66, align 8, !tbaa !41
  %68 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @spell(%struct.Font* %67, %struct.TextLines* %68)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  ret i8* %71
}

define internal noundef double @wide(%struct.Face* noundef nonnull align 8 dereferenceable(32) %face, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = call i8* @nish_alloc_struct(i64 152)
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
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 0, i64* %54, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* null, i8** %55, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store %struct.nish_array* %52, %struct.nish_array** %56, align 8, !tbaa !32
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
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %64 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %64, %struct.Face* %face, i8* %text)
  %65 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %65, double 0x40A0000000000000, double 0x41DDCD6500000000, i32 0)
  %66 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %66, i32 0, i32 0
  %68 = load double, double* %67, align 8, !tbaa !7
  ret double %68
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
  store i64 0, i64* %0, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !17, !noalias !18, !tbaa !24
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
  %7 = load i64, i64* %6, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* bitcast ({ i64, [2 x i8] }* @.str.64 to i8*), i8** %14, align 8, !alias.scope !18, !noalias !17, !tbaa !43
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !17, !noalias !18, !tbaa !22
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
  %21 = load i64, i64* %20, align 8, !alias.scope !17, !noalias !18, !tbaa !22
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
  %31 = load i8*, i8** %30, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %28
  %34 = load i8*, i8** %33, align 8, !alias.scope !18, !noalias !17, !tbaa !43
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
  %55 = load i8*, i8** %54, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %47
  %58 = load i8*, i8** %57, align 8, !alias.scope !18, !noalias !17, !tbaa !43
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
  %22 = call i8* @nish_alloc_struct(i64 152)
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
  %73 = call i8* @nish_alloc_struct(i64 24)
  %74 = bitcast i8* %73 to %struct.nish_array*
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 0
  store i64 0, i64* %75, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 1
  store i64 0, i64* %76, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 2
  store i8* null, i8** %77, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %78 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %23, i32 0, i32 14
  store %struct.nish_array* %74, %struct.nish_array** %78, align 8, !tbaa !32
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
  store %struct.TextLines* %23, %struct.TextLines** %lines.addr, align 8
  %86 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %87 = load i8*, i8** %text.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %86, %struct.Face* %face, i8* %87)
  %88 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %88, double 0x40A0000000000000, double 0x0000000000000000, i32 1)
  %89 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %90 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %89, i32 0, i32 0
  %91 = load double, double* %90, align 8, !tbaa !7
  %92 = call double @wide(%struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.83 to i8*))
  %93 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.85 to i8*), double %91, double %92)
  %94 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %95 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %94, i32 0, i32 6
  %96 = load i1, i1* %95, align 1, !tbaa !13
  %97 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.86 to i8*), i1 %96, i1 true)
  %98 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %98, double 0x40A0000000000000, double 0x40F86A0000000000, i32 1)
  %99 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %100 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %99, i32 0, i32 6
  %101 = load i1, i1* %100, align 1, !tbaa !13
  %102 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.87 to i8*), i1 %101, i1 false)
  ret void
}

define internal void @sizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.Face* noundef nonnull align 8 dereferenceable(32) %face) #0 {
entry:
  %font.addr = alloca %struct.Font*, align 8
  %a.addr = alloca i32, align 4
  %v.addr = alloca i32, align 4
  %lines.addr = alloca %struct.TextLines*, align 8
  %0 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !41
  store %struct.Font* %1, %struct.Font** %font.addr, align 8
  %2 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %3 = call i32 @nish.Font.glyphOf(%struct.Font* %2, i32 65)
  store i32 %3, i32* %a.addr, align 4
  %4 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %5 = call i32 @nish.Font.glyphOf(%struct.Font* %4, i32 86)
  store i32 %5, i32* %v.addr, align 4
  %6 = call i8* @nish_alloc_struct(i64 152)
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
  %57 = call i8* @nish_alloc_struct(i64 24)
  %58 = bitcast i8* %57 to %struct.nish_array*
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  store i64 0, i64* %59, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 1
  store i64 0, i64* %60, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  store i8* null, i8** %61, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %62 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %7, i32 0, i32 14
  store %struct.nish_array* %58, %struct.nish_array** %62, align 8, !tbaa !32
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
  store %struct.TextLines* %7, %struct.TextLines** %lines.addr, align 8
  %70 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %71 = call i32 @nish.TextLines.count(%struct.TextLines* %70)
  %72 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.88 to i8*), i32 %71, i32 0)
  %73 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %73, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %74 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %75 = call i32 @nish.TextLines.count(%struct.TextLines* %74)
  %76 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.89 to i8*), i32 %75, i32 0)
  %77 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %77, %struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.90 to i8*))
  %78 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %78, double 0x40A0000000000000, double 0x40F86A0000000000, i32 0)
  %79 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %80 = load i32, i32* %a.addr, align 4
  %81 = load i32, i32* %v.addr, align 4
  %82 = call i32 @nish.Font.kern(%struct.Font* %79, i32 %80, i32 %81)
  %83 = icmp slt i32 %82, 0
  %84 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i1 %83, i1 true)
  %85 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %86 = call double @nish.TextLines.x(%struct.TextLines* %85, i32 1)
  %87 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %88 = load i32, i32* %a.addr, align 4
  %89 = call i32 @nish.Font.advance(%struct.Font* %87, i32 %88)
  %90 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %91 = load i32, i32* %a.addr, align 4
  %92 = load i32, i32* %v.addr, align 4
  %93 = call i32 @nish.Font.kern(%struct.Font* %90, i32 %91, i32 %92)
  %94 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %89, i32 %93)
  %95 = extractvalue { i32, i1 } %94, 0
  %96 = extractvalue { i32, i1 } %94, 1
  br i1 %96, label %ovf.fail, label %ovf.ok

ovf.ok:
  %97 = sitofp i32 %95 to double
  %98 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.92 to i8*), double %86, double %97)
  %99 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %100 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %99, i32 0, i32 0
  %101 = load double, double* %100, align 8, !tbaa !7
  %102 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %103 = load i32, i32* %a.addr, align 4
  %104 = call i32 @nish.Font.advance(%struct.Font* %102, i32 %103)
  %105 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %106 = load i32, i32* %a.addr, align 4
  %107 = load i32, i32* %v.addr, align 4
  %108 = call i32 @nish.Font.kern(%struct.Font* %105, i32 %106, i32 %107)
  %109 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %104, i32 %108)
  %110 = extractvalue { i32, i1 } %109, 0
  %111 = extractvalue { i32, i1 } %109, 1
  br i1 %111, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %112 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %113 = load i32, i32* %v.addr, align 4
  %114 = call i32 @nish.Font.advance(%struct.Font* %112, i32 %113)
  %115 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %110, i32 %114)
  %116 = extractvalue { i32, i1 } %115, 0
  %117 = extractvalue { i32, i1 } %115, 1
  br i1 %117, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %118 = sitofp i32 %116 to double
  %119 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.93 to i8*), double %101, double %118)
  %120 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %121 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %120, i32 0, i32 1
  %122 = load double, double* %121, align 8, !tbaa !8
  %123 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.94 to i8*), double %122, double 0x40A2C00000000000)
  %124 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %125 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %124, i32 0, i32 2
  %126 = load double, double* %125, align 8, !tbaa !9
  %127 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.95 to i8*), double %126, double 0x409DB00000000000)
  %128 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %128, %struct.Face* %face, i8* bitcast ({ i64, [4 x i8] }* @.str.96 to i8*))
  %129 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %129, double 0x4030000000000000, double 0x4014000000000000, i32 0)
  %130 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %131 = call i32 @nish.TextLines.count(%struct.TextLines* %130)
  %132 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.97 to i8*), i32 %131, i32 2)
  %133 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %134 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %133, i32 0, i32 1
  %135 = load double, double* %134, align 8, !tbaa !8
  %136 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.98 to i8*), double %135, double 0x4042C00000000000)
  %137 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %138 = call double @nish.TextLines.x(%struct.TextLines* %137, i32 1)
  %139 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.99 to i8*), double %138, double 0x0000000000000000)
  %140 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %141 = call i32 @nish.TextLines.start(%struct.TextLines* %140, i32 9)
  %142 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.100 to i8*), i32 %141, i32 2)
  %143 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %144 = call i32 @nish.TextLines.start(%struct.TextLines* %143, i32 -1)
  %145 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.101 to i8*), i32 %144, i32 2)
  %146 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %147 = call i32 @nish.TextLines.glyph(%struct.TextLines* %146, i32 2)
  %148 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.102 to i8*), i32 %147, i32 0)
  %149 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %150 = call double @nish.TextLines.x(%struct.TextLines* %149, i32 -1)
  %151 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.103 to i8*), double %150, double 0x0000000000000000)
  %152 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %152, double 0x0000000000000000, double 0x4059000000000000, i32 0)
  %153 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %154 = call i32 @nish.TextLines.count(%struct.TextLines* %153)
  %155 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.104 to i8*), i32 %154, i32 0)
  %156 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %157 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %156, i32 0, i32 0
  %158 = load double, double* %157, align 8, !tbaa !7
  %159 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %160 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %159, i32 0, i32 1
  %161 = load double, double* %160, align 8, !tbaa !8
  %162 = fadd double %158, %161
  %163 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %164 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %163, i32 0, i32 4
  %165 = load double, double* %164, align 8, !tbaa !11
  %166 = fadd double %162, %165
  %167 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.105 to i8*), double %166, double 0x0000000000000000)
  %168 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %168, %struct.Face* %face, i8* bitcast ({ i64, [1 x i8] }* @.str.65 to i8*))
  %169 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %169, double 0x4030000000000000, double 0x4059000000000000, i32 0)
  %170 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %171 = call i32 @nish.TextLines.count(%struct.TextLines* %170)
  %172 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.106 to i8*), i32 %171, i32 0)
  %173 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %174 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %173, i32 0, i32 1
  %175 = load double, double* %174, align 8, !tbaa !8
  %176 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.107 to i8*), double %175, double 0x0000000000000000)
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
  %0 = call i8* @nish_alloc_struct(i64 152)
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
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 0, i64* %54, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* null, i8** %55, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store %struct.nish_array* %52, %struct.nish_array** %56, align 8, !tbaa !32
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
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %64 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.open(%struct.TextLines* %64, %struct.Face* %face)
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %65 = load i64, i64* %forof.idx, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %68 = icmp ult i64 %65, %67
  br i1 %68, label %forof.body, label %forof.end

forof.body:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %71 = bitcast i8* %70 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %65
  %73 = load i32, i32* %72, align 4, !alias.scope !18, !noalias !17, !tbaa !45
  store i32 %73, i32* %b.addr, align 4
  %74 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %75 = load i32, i32* %b.addr, align 4
  call void @nish.TextLines.byte(%struct.TextLines* %74, i32 %75)
  br label %forof.inc

forof.inc:
  %76 = load i64, i64* %forof.idx, align 8
  %77 = add i64 %76, 1
  store i64 %77, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %78 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.close(%struct.TextLines* %78)
  %79 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %79, double 0x40A0000000000000, double 0x412E848000000000, i32 0)
  %80 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %81 = load %struct.Font*, %struct.Font** %80, align 8, !tbaa !41
  %82 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %83 = call i64 @nish_arena_mark()
  %84 = call i8* @spell(%struct.Font* %81, %struct.TextLines* %82)
  %85 = call i8* @nish_arena_keep(i64 %83, i8* %84)
  ret i8* %85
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
  %0 = call i8* @nish_alloc_struct(i64 152)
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
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 0, i64* %54, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* null, i8** %55, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %56 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %1, i32 0, i32 14
  store %struct.nish_array* %52, %struct.nish_array** %56, align 8, !tbaa !32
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
  store %struct.TextLines* %1, %struct.TextLines** %lines.addr, align 8
  %64 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %64, %struct.Face* %face, i8* bitcast ({ i64, [11 x i8] }* @.str.132 to i8*))
  %65 = getelementptr inbounds %struct.Face, %struct.Face* %face, i32 0, i32 0
  %66 = load %struct.Font*, %struct.Font** %65, align 8, !tbaa !41
  store %struct.Font* %66, %struct.Font** %font.addr, align 8
  %67 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %68 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %69 = call i32 @nish.Font.glyphOf(%struct.Font* %68, i32 65)
  %70 = call i32 @nish.Font.advance(%struct.Font* %67, i32 %69)
  store i32 %70, i32* %one.addr, align 4
  %71 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %72 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %73 = call i32 @nish.Font.glyphOf(%struct.Font* %72, i32 46)
  %74 = call i32 @nish.Font.advance(%struct.Font* %71, i32 %73)
  store i32 %74, i32* %dot.addr, align 4
  %75 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %76 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %77 = getelementptr inbounds %struct.Font, %struct.Font* %76, i32 0, i32 3
  %78 = load i32, i32* %77, align 4, !tbaa !47
  %79 = sitofp i32 %78 to double
  %80 = load i32, i32* %one.addr, align 4
  %81 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %80, i32 2)
  %82 = extractvalue { i32, i1 } %81, 0
  %83 = extractvalue { i32, i1 } %81, 1
  br i1 %83, label %ovf.fail, label %ovf.ok

ovf.ok:
  %84 = load i32, i32* %dot.addr, align 4
  %85 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %84, i32 3)
  %86 = extractvalue { i32, i1 } %85, 0
  %87 = extractvalue { i32, i1 } %85, 1
  br i1 %87, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %88 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %82, i32 %86)
  %89 = extractvalue { i32, i1 } %88, 0
  %90 = extractvalue { i32, i1 } %88, 1
  br i1 %90, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %91 = sitofp i32 %89 to double
  call void @nish.TextLines.fit(%struct.TextLines* %75, double %79, double %91, i32 1)
  %92 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %93 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @spell(%struct.Font* %92, %struct.TextLines* %93)
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  %97 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.133 to i8*), i8* %96, i8* bitcast ({ i64, [6 x i8] }* @.str.134 to i8*))
  %98 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %99 = call double @nish.TextLines.x(%struct.TextLines* %98, i32 4)
  %100 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %101 = call double @nish.TextLines.x(%struct.TextLines* %100, i32 3)
  %102 = fsub double %99, %101
  %103 = load i32, i32* %dot.addr, align 4
  %104 = sitofp i32 %103 to double
  %105 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.135 to i8*), double %102, double %104)
  %106 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %107 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %106, i32 0, i32 3
  %108 = load double, double* %107, align 8, !tbaa !10
  %109 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %110 = getelementptr inbounds %struct.Font, %struct.Font* %109, i32 0, i32 4
  %111 = load i32, i32* %110, align 4, !tbaa !48
  %112 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %113 = getelementptr inbounds %struct.Font, %struct.Font* %112, i32 0, i32 5
  %114 = load i32, i32* %113, align 4, !tbaa !49
  %115 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %111, i32 %114)
  %116 = extractvalue { i32, i1 } %115, 0
  %117 = extractvalue { i32, i1 } %115, 1
  br i1 %117, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %118 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %119 = getelementptr inbounds %struct.Font, %struct.Font* %118, i32 0, i32 6
  %120 = load i32, i32* %119, align 4, !tbaa !50
  %121 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %116, i32 %120)
  %122 = extractvalue { i32, i1 } %121, 0
  %123 = extractvalue { i32, i1 } %121, 1
  br i1 %123, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %124 = sitofp i32 %122 to double
  %125 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.136 to i8*), double %108, double %124)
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
  %26 = call i8* @nish_alloc_struct(i64 152)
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
  %34 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 6
  store i1 false, i1* %34, align 1, !tbaa !13
  %35 = call i8* @nish_alloc_struct(i64 24)
  %36 = bitcast i8* %35 to %struct.nish_array*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  store i64 0, i64* %37, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  store i64 0, i64* %38, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  store i8* null, i8** %39, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %40 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 7
  store %struct.nish_array* %36, %struct.nish_array** %40, align 8, !tbaa !25
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.nish_array*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  store i64 0, i64* %43, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 1
  store i64 0, i64* %44, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  store i8* null, i8** %45, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %46 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 8
  store %struct.nish_array* %42, %struct.nish_array** %46, align 8, !tbaa !26
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 0, i64* %49, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 0, i64* %50, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* null, i8** %51, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %52 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 9
  store %struct.nish_array* %48, %struct.nish_array** %52, align 8, !tbaa !27
  %53 = call i8* @nish_alloc_struct(i64 24)
  %54 = bitcast i8* %53 to %struct.nish_array*
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  store i64 0, i64* %55, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 1
  store i64 0, i64* %56, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  store i8* null, i8** %57, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %58 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 10
  store %struct.nish_array* %54, %struct.nish_array** %58, align 8, !tbaa !28
  %59 = call i8* @nish_alloc_struct(i64 24)
  %60 = bitcast i8* %59 to %struct.nish_array*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  store i64 0, i64* %61, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 1
  store i64 0, i64* %62, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  store i8* null, i8** %63, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %64 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 11
  store %struct.nish_array* %60, %struct.nish_array** %64, align 8, !tbaa !29
  %65 = call i8* @nish_alloc_struct(i64 24)
  %66 = bitcast i8* %65 to %struct.nish_array*
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  store i64 0, i64* %67, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  store i64 0, i64* %68, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  store i8* null, i8** %69, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %70 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 12
  store %struct.nish_array* %66, %struct.nish_array** %70, align 8, !tbaa !30
  %71 = call i8* @nish_alloc_struct(i64 24)
  %72 = bitcast i8* %71 to %struct.nish_array*
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  store i64 0, i64* %73, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 1
  store i64 0, i64* %74, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  store i8* null, i8** %75, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %76 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 13
  store %struct.nish_array* %72, %struct.nish_array** %76, align 8, !tbaa !31
  %77 = call i8* @nish_alloc_struct(i64 24)
  %78 = bitcast i8* %77 to %struct.nish_array*
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  store i64 0, i64* %79, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 1
  store i64 0, i64* %80, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  store i8* null, i8** %81, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %82 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %27, i32 0, i32 14
  store %struct.nish_array* %78, %struct.nish_array** %82, align 8, !tbaa !32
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
  store %struct.TextLines* %27, %struct.TextLines** %lines.addr, align 8
  %90 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %91 = call i8* @nish_alloc_struct(i64 32)
  %92 = bitcast i8* %91 to %struct.Face*
  %93 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %read.addr, align 8
  %94 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %93, i32 0, i32 1
  %95 = load %struct.Font*, %struct.Font** %94, align 8
  call void @nish.Face.constructor(%struct.Face* %92, %struct.Font* %95)
  call void @nish.TextLines.read(%struct.TextLines* %90, %struct.Face* %92, i8* bitcast ({ i64, [2 x i8] }* @.str.138 to i8*))
  %96 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %97 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %read.addr, align 8
  %98 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %97, i32 0, i32 1
  %99 = load %struct.Font*, %struct.Font** %98, align 8
  %100 = getelementptr inbounds %struct.Font, %struct.Font* %99, i32 0, i32 3
  %101 = load i32, i32* %100, align 4, !tbaa !47
  %102 = sitofp i32 %101 to double
  call void @nish.TextLines.fit(%struct.TextLines* %96, double %102, double 0x40F86A0000000000, i32 0)
  %103 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %104 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %103, i32 0, i32 3
  %105 = load double, double* %104, align 8, !tbaa !10
  call void @nish_arena_release(i64 %arena.mark)
  ret double %105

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
  %1 = load %struct.Font*, %struct.Font** %0, align 8, !tbaa !41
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
  %11 = call i8* @nish_alloc_struct(i64 152)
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
  %19 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 6
  store i1 false, i1* %19, align 1, !tbaa !13
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %25 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 7
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !25
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %31 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 8
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !26
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %37 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 9
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !27
  %38 = call i8* @nish_alloc_struct(i64 24)
  %39 = bitcast i8* %38 to %struct.nish_array*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 0, i64* %40, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 0, i64* %41, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* null, i8** %42, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %43 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 10
  store %struct.nish_array* %39, %struct.nish_array** %43, align 8, !tbaa !28
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %49 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 11
  store %struct.nish_array* %45, %struct.nish_array** %49, align 8, !tbaa !29
  %50 = call i8* @nish_alloc_struct(i64 24)
  %51 = bitcast i8* %50 to %struct.nish_array*
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  store i64 0, i64* %52, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 1
  store i64 0, i64* %53, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  store i8* null, i8** %54, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %55 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 12
  store %struct.nish_array* %51, %struct.nish_array** %55, align 8, !tbaa !30
  %56 = call i8* @nish_alloc_struct(i64 24)
  %57 = bitcast i8* %56 to %struct.nish_array*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  store i64 0, i64* %58, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 1
  store i64 0, i64* %59, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  store i8* null, i8** %60, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %61 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 13
  store %struct.nish_array* %57, %struct.nish_array** %61, align 8, !tbaa !31
  %62 = call i8* @nish_alloc_struct(i64 24)
  %63 = bitcast i8* %62 to %struct.nish_array*
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  store i64 0, i64* %64, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  store i64 0, i64* %65, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  store i8* null, i8** %66, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %67 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %12, i32 0, i32 14
  store %struct.nish_array* %63, %struct.nish_array** %67, align 8, !tbaa !32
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
  store %struct.TextLines* %12, %struct.TextLines** %lines.addr, align 8
  %75 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %76 = getelementptr inbounds %struct.Font, %struct.Font* %75, i32 0, i32 3
  %77 = load i32, i32* %76, align 4, !tbaa !47
  %78 = sitofp i32 %77 to double
  store double %78, double* %em.addr, align 8
  %79 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %79, %struct.Face* %face, i8* bitcast ({ i64, [3 x i8] }* @.str.140 to i8*))
  %80 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %81 = load double, double* %em.addr, align 8
  call void @nish.TextLines.fit(%struct.TextLines* %80, double %81, double 0x3FF0000000000000, i32 0)
  %82 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %83 = call i32 @nish.TextLines.count(%struct.TextLines* %82)
  %84 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.141 to i8*), i32 %83, i32 2)
  %85 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %86 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %87 = call i32 @nish.TextLines.start(%struct.TextLines* %86, i32 1)
  %88 = call double @nish.TextLines.x(%struct.TextLines* %85, i32 %87)
  %89 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.142 to i8*), double %88, double 0x0000000000000000)
  %90 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %91 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %90, i32 0, i32 0
  %92 = load double, double* %91, align 8, !tbaa !7
  %93 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %94 = load i32, i32* %b.addr, align 4
  %95 = call i32 @nish.Font.advance(%struct.Font* %93, i32 %94)
  %96 = sitofp i32 %95 to double
  %97 = call i1 @nish.Suite.eqF64(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.143 to i8*), double %92, double %96)
  %98 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %99 = load i32, i32* %a.addr, align 4
  %100 = call i32 @nish.Font.advance(%struct.Font* %98, i32 %99)
  %101 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %102 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %103 = call i32 @nish.Font.glyphOf(%struct.Font* %102, i32 46)
  %104 = call i32 @nish.Font.advance(%struct.Font* %101, i32 %103)
  %105 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 3, i32 %104)
  %106 = extractvalue { i32, i1 } %105, 0
  %107 = extractvalue { i32, i1 } %105, 1
  br i1 %107, label %ovf.fail, label %ovf.ok

ovf.ok:
  %108 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %100, i32 %106)
  %109 = extractvalue { i32, i1 } %108, 0
  %110 = extractvalue { i32, i1 } %108, 1
  br i1 %110, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %109, i32* %room.addr, align 4
  %111 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  call void @nish.TextLines.read(%struct.TextLines* %111, %struct.Face* %face, i8* bitcast ({ i64, [8 x i8] }* @.str.144 to i8*))
  %112 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %113 = load double, double* %em.addr, align 8
  %114 = load i32, i32* %room.addr, align 4
  %115 = sitofp i32 %114 to double
  call void @nish.TextLines.fit(%struct.TextLines* %112, double %113, double %115, i32 2)
  %116 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %117 = call i32 @nish.TextLines.start(%struct.TextLines* %116, i32 2)
  %118 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %119 = call i32 @nish.TextLines.start(%struct.TextLines* %118, i32 1)
  %120 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %117, i32 %119)
  %121 = extractvalue { i32, i1 } %120, 0
  %122 = extractvalue { i32, i1 } %120, 1
  br i1 %122, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %123 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.145 to i8*), i32 %121, i32 4)
  %124 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %125 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %126 = call i32 @nish.TextLines.start(%struct.TextLines* %125, i32 1)
  %127 = call i32 @nish.TextLines.glyph(%struct.TextLines* %124, i32 %126)
  %128 = load i32, i32* %a.addr, align 4
  %129 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.146 to i8*), i32 %127, i32 %128)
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
  %39 = call i8* @nish_alloc_struct(i64 152)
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
  %47 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 6
  store i1 false, i1* %47, align 1, !tbaa !13
  %48 = call i8* @nish_alloc_struct(i64 24)
  %49 = bitcast i8* %48 to %struct.nish_array*
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  store i64 0, i64* %50, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 1
  store i64 0, i64* %51, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  store i8* null, i8** %52, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %53 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 7
  store %struct.nish_array* %49, %struct.nish_array** %53, align 8, !tbaa !25
  %54 = call i8* @nish_alloc_struct(i64 24)
  %55 = bitcast i8* %54 to %struct.nish_array*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  store i64 0, i64* %56, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  store i64 0, i64* %57, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  store i8* null, i8** %58, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %59 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 8
  store %struct.nish_array* %55, %struct.nish_array** %59, align 8, !tbaa !26
  %60 = call i8* @nish_alloc_struct(i64 24)
  %61 = bitcast i8* %60 to %struct.nish_array*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  store i64 0, i64* %62, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 1
  store i64 0, i64* %63, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  store i8* null, i8** %64, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %65 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 9
  store %struct.nish_array* %61, %struct.nish_array** %65, align 8, !tbaa !27
  %66 = call i8* @nish_alloc_struct(i64 24)
  %67 = bitcast i8* %66 to %struct.nish_array*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  store i64 0, i64* %68, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 1
  store i64 0, i64* %69, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  store i8* null, i8** %70, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %71 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 10
  store %struct.nish_array* %67, %struct.nish_array** %71, align 8, !tbaa !28
  %72 = call i8* @nish_alloc_struct(i64 24)
  %73 = bitcast i8* %72 to %struct.nish_array*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  store i64 0, i64* %74, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 1
  store i64 0, i64* %75, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  store i8* null, i8** %76, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %77 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 11
  store %struct.nish_array* %73, %struct.nish_array** %77, align 8, !tbaa !29
  %78 = call i8* @nish_alloc_struct(i64 24)
  %79 = bitcast i8* %78 to %struct.nish_array*
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  store i64 0, i64* %80, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 1
  store i64 0, i64* %81, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  store i8* null, i8** %82, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %83 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 12
  store %struct.nish_array* %79, %struct.nish_array** %83, align 8, !tbaa !30
  %84 = call i8* @nish_alloc_struct(i64 24)
  %85 = bitcast i8* %84 to %struct.nish_array*
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 0
  store i64 0, i64* %86, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 1
  store i64 0, i64* %87, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %85, i64 0, i32 2
  store i8* null, i8** %88, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %89 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 13
  store %struct.nish_array* %85, %struct.nish_array** %89, align 8, !tbaa !31
  %90 = call i8* @nish_alloc_struct(i64 24)
  %91 = bitcast i8* %90 to %struct.nish_array*
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 0
  store i64 0, i64* %92, align 8, !alias.scope !17, !noalias !18, !tbaa !22
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 1
  store i64 0, i64* %93, align 8, !alias.scope !17, !noalias !18, !tbaa !23
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 2
  store i8* null, i8** %94, align 8, !alias.scope !17, !noalias !18, !tbaa !24
  %95 = getelementptr inbounds %struct.TextLines, %struct.TextLines* %40, i32 0, i32 14
  store %struct.nish_array* %91, %struct.nish_array** %95, align 8, !tbaa !32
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
  store %struct.TextLines* %40, %struct.TextLines** %lines.addr, align 8
  %103 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %104 = call i8* @nish_alloc_struct(i64 32)
  %105 = bitcast i8* %104 to %struct.Face*
  %106 = load %struct.Font*, %struct.Font** %font.addr, align 8
  call void @nish.Face.constructor(%struct.Face* %105, %struct.Font* %106)
  call void @nish.TextLines.read(%struct.TextLines* %103, %struct.Face* %105, i8* bitcast ({ i64, [8 x i8] }* @.str.150 to i8*))
  %107 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %108 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %109 = getelementptr inbounds %struct.Font, %struct.Font* %108, i32 0, i32 3
  %110 = load i32, i32* %109, align 4, !tbaa !47
  %111 = sitofp i32 %110 to double
  call void @nish.TextLines.fit(%struct.TextLines* %107, double %111, double 0x0000000000000000, i32 0)
  %112 = load %struct.TextLines*, %struct.TextLines** %lines.addr, align 8
  %113 = call i32 @nish.TextLines.count(%struct.TextLines* %112)
  %114 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.151 to i8*), i32 %113, i32 3)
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

!llvm.module.flags = !{!51, !52, !53, !54, !55}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"TextLines", !2, i64 0, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40, !4, i64 48, !3, i64 56, !3, i64 64, !3, i64 72, !3, i64 80, !3, i64 88, !3, i64 96, !3, i64 104, !3, i64 112, !2, i64 120, !5, i64 128, !5, i64 132, !5, i64 136, !5, i64 140, !5, i64 144, !5, i64 148}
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
!32 = !{!6, !3, i64 112}
!33 = !{!6, !2, i64 120}
!34 = !{!6, !5, i64 128}
!35 = !{!6, !5, i64 132}
!36 = !{!6, !5, i64 136}
!37 = !{!6, !5, i64 140}
!38 = !{!6, !5, i64 144}
!39 = !{!6, !5, i64 148}
!40 = !{!"Face", !3, i64 0, !3, i64 8, !3, i64 16, !5, i64 24, !5, i64 28}
!41 = !{!40, !3, i64 0}
!42 = !{!"element ptr", !1, i64 0}
!43 = !{!42, !42, i64 0}
!44 = !{!"element i32", !1, i64 0}
!45 = !{!44, !44, i64 0}
!46 = !{!"Font", !3, i64 0, !3, i64 8, !3, i64 16, !5, i64 24, !5, i64 28, !5, i64 32, !5, i64 36, !5, i64 40, !5, i64 44, !5, i64 48, !5, i64 52, !5, i64 56, !5, i64 60, !5, i64 64, !4, i64 68, !4, i64 69, !4, i64 70}
!47 = !{!46, !5, i64 24}
!48 = !{!46, !5, i64 28}
!49 = !{!46, !5, i64 32}
!50 = !{!46, !5, i64 36}
!51 = !{i32 8, !"cf-protection-branch", i32 1}
!52 = !{i32 8, !"cf-protection-return", i32 1}
!53 = !{i32 8, !"branch-target-enforcement", i32 1}
!54 = !{i32 8, !"sign-return-address", i32 1}
!55 = !{i32 4, !"probe-stack", !"inline-asm"}
