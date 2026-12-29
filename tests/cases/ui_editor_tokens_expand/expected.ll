%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Selection = type { i32, i32, i32 }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.Expander = type { %struct.TextBuffer*, %struct.Highlighter*, %struct.TokenWalk*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i1, i32 }
%struct.Highlighter = type { i32, i32, %struct.LineLexer*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.LineLexer = type { %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i32, i32, i32 }
%struct.LineTokens = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.LineLexer* }
%struct.TokenWalk = type { i32, i32, i32, i32, %struct.TextBuffer*, %struct.Highlighter*, %struct.LineTokens*, i32 }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" ~ \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c": and back\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"a word, its expression, the lines and the blocks\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [137 x i8] } { i64 136, [137 x i8] c"let z = 0\0Aconst sum = (list: i32[]): i32 => {\0A  let all = 0\0A  for (const one of list) {\0A    all += o^ne * 2\0A  }\0A  return all\0A}\0Asum([1])\0A\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"one * 2\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"    all += one * 2\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"{\0A    all += one * 2\0A  }\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"  for (const one of list) {\0A    all += one * 2\0A  }\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [78 x i8] } { i64 77, [78 x i8] c"  let all = 0\0A  for (const one of list) {\0A    all += one * 2\0A  }\0A  return all\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [82 x i8] } { i64 81, [82 x i8] c"{\0A  let all = 0\0A  for (const one of list) {\0A    all += one * 2\0A  }\0A  return all\0A}\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [116 x i8] } { i64 115, [116 x i8] c"const sum = (list: i32[]): i32 => {\0A  let all = 0\0A  for (const one of list) {\0A    all += one * 2\0A  }\0A  return all\0A}\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"arguments, their brackets and the call\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"x = run(1, a.b(c^c + 1)[0], 2)\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [148 x i8] } { i64 147, [148 x i8] c"cc ~ cc + 1 ~ (cc + 1) ~ a.b(cc + 1)[0] ~ 1, a.b(cc + 1)[0], 2 ~ (1, a.b(cc + 1)[0], 2) ~ run(1, a.b(cc + 1)[0], 2) ~ x = run(1, a.b(cc + 1)[0], 2)\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the example of the module\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"go(a.^b + 1, c)\0A\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"b ~ a.b ~ a.b + 1\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a cursor before a word\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a + ^bc\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"bc\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a cursor behind a word\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a + bc^\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a cursor between a word and an operator\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab^+ c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a cursor behind an operator takes the line\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = a +^ b\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x = a + b\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a cursor in blanks takes the line\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"  a  ^  b  \00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"  a    b  \00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a cursor on an empty line takes the text\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\0A^\0Ab\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\0A\0Ab\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"part of a word\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a + b^c^d\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"bcd\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"parts of two words\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = a^b + c^d - 1\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"ab + cd ~ ab + cd - 1\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"two ends that are whole\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = ^ab + cd^ - 1\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"ab + cd - 1\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"an operator takes the line\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x = a ^+^ b\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a word in a string\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"x = \22one t^wo\22\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"two ~ one two ~ \22one two\22\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a blank in a string\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = \22one ^ two\22\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one  two ~ \22one  two\22\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a string that is not closed\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = 'one t^wo\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two ~ one two ~ 'one two\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a quote of another kind in one\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = \22't^wo'\22\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"two ~ 'two' ~ \22'two'\22\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a string that ends in another quote\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = 't^wo\22\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"two ~ two\22\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a string from the line before\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"x = 'a \5C\0At^wo'\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"two ~ a \5C\0Atwo ~ 'a \5C\0Atwo'\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one in double quotes\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"x = \22a \5C\0At^wo \5C\0Ab\22 + c\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"two ~ two \5C ~ a \5C\0Atwo \5C\0Ab ~ \22a \5C\0Atwo \5C\0Ab\22\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"from its first line\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"x = 'a^b \5C\0Atwo' + c\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"ab ~ ab \5C ~ ab \5C\0Atwo ~ 'ab \5C\0Atwo'\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"one with an end of two bytes\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = 'a \5C\0D\0At^wo'\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"two ~ a \5C\0D\0Atwo ~ 'a \5C\0D\0Atwo'\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"one beside another\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"x = 'a \5C\0Ab' + 'c \5C\0At^wo'\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"two ~ c \5C\0Atwo ~ 'c \5C\0Atwo'\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one that no quote ends\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = 'a \5C\0At^wo\0Ab\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two ~ a \5C\0Atwo ~ 'a \5C\0Atwo\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an empty string\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"x = \22^\22\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22\22\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a word in a comment\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x // one t^wo\0Ay\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"two ~ // one two ~ x // one two\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a word in a comment of two lines\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"/* a\0A b^c */ d\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"bc ~  bc */ ~ /* a\0A bc */ ~ /* a\0A bc */ d\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"in the middle of three\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"x\0A/* one\0A t^wo\0A three */\0Ay\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"two ~  two ~ /* one\0A two\0A three */ ~ x\0A/* one\0A two\0A three */\0Ay\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"in the first of three\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"/* o^ne\0A two\0A three */\0Ay\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one ~ /* one ~ /* one\0A two\0A three */\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"with an empty line in it\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"/* one\0A\0A t^wo\0A\0A three */\0Ay\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"two ~  two ~ /* one\0A\0A two\0A\0A three */\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"on an empty line of one\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"/* one\0A^\0A three */\0Ay\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"/* one\0A\0A three */ ~ /* one\0A\0A three */\0Ay\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one with ends of two bytes\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"/* one\0D\0A t^wo */\0D\0Ay\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"two ~  two */ ~ /* one\0D\0A two */\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"/* a\0A */\0A/* b\0A t^wo */\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"two ~  two */ ~ /* b\0A two */\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"one that nothing ends\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x\0A/* one\0A t^wo\0A\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two ~  two ~ /* one\0A two\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"after the lines of an open one\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = 1\0A/* one\0A two\0A\0A^\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"/* one\0A two\0A\0A ~ x = 1\0A/* one\0A two\0A\0A\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"on an empty line of an open one\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = 1\0A/* one\0A two\0A^\0A\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"/* one\0A two\0A ~ x = 1\0A/* one\0A two\0A\0A\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"from an open one to its end\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"x = 1\0A/* one\0A t^wo\0A\0A^\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c" two\0A\0A ~ /* one\0A two\0A\0A\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"from the last line of one to the end\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x\0A/* a\0A b^c */\0A\0A^\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c" bc */\0A\0A ~ x\0A/* a\0A bc */\0A\0A\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"after one that is closed\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = 1\0A/* one */\0A\0A^\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = 1\0A/* one */\0A\0A\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"two words on two lines of one\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x /* o^ne\0A t^wo */ y\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"/* one\0A two */ ~ x /* one\0A two */ y\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a regular expression\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = /ab^c+/g\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"abc ~ /abc+/g\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the whole text stays\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"^abc^\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"an empty text stays\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"^\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a member, a call and an index\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = a.b^b(1)[2].c\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"bb ~ a.bb(1)[2].c\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a keyword after a dot\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = a.n^ew.b\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"new ~ a.new.b\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an optional one\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = a?.b^b ?? c\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bb ~ a?.bb ~ a?.bb ?? c\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a member that is not typed yet\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = a^a.\0A}\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"aa ~ x = aa.\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a call on the next line is another statement\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a^a\0A(b)\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"aa ~ aa\0A(b)\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and so is the one before\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a\0A(b^b)\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"bb ~ (bb) ~ a\0A(bb)\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"with a line before it\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"c\0Aa\0A(b^b)\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"bb ~ (bb) ~ c\0Aa\0A(bb)\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a chain over lines\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"x = a\0A  .b^b()\0A  .c()\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"bb ~ a\0A  .bb()\0A  .c()\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"with a comment in it\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"x = a // one\0A  .b^b()\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"bb ~ a // one\0A  .bb()\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"words before an operand\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"x = await new A^a(1).b, c\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"Aa ~ Aa(1).b ~ await new Aa(1).b\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"words between operands\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"return a^a instanceof B && !c;\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"aa ~ aa instanceof B && !c\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a sign before\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = -a^a * -1\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"aa ~ -aa * -1\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a sign between\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = b -a^a\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"aa ~ b -aa\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a sign after a bracket\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = f() -a^a\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"aa ~ f() -aa\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a step after\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = b + a^a++\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aa ~ aa++ ~ b + aa++\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a step before\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = b + --a^a\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"aa ~ b + --aa\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a step on the next line\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a^a\0A++b\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"aa ~ aa\0A++b\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"not null\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = b!.a^a! + 1\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"aa ~ b!.aa! ~ b!.aa! + 1\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a not\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"if (!a^a) {\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"aa ~ !aa ~ (!aa)\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a choice\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"x = a ? b^b + 1 : c\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"bb ~ bb + 1 ~ x = a ? bb + 1 : c\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"each assignment\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a = b^b + 1 === 2\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"bb ~ bb + 1 === 2 ~ a = bb + 1 === 2\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one with an operator\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"b^b >>>= 1\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"bb ~ bb >>>= 1\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"an arrow\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = (a) => b^b + 1\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"bb ~ bb + 1\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a spread\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"f(...a^a.b, 1)\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"aa ~ aa.b ~ ...aa.b, 1\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"two operands in a row\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a b^b c\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"bb ~ a bb c\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a word that is no operand\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"return^ a\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"return ~ return a\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a comparison\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = a^a < b && c > d\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aa ~ aa < b && c > d\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and the one behind it\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = a >= 1 << d^d\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"dd ~ a >= 1 << dd\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"type arguments\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"x = new M^m<string, i32[]>(1)\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"Mm ~ Mm<string, i32[]>(1) ~ new Mm<string, i32[]>(1)\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"two levels of them\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = a.f<A<B>>(1).b^b\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"bb ~ a.f<A<B>>(1).bb\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"one of them\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = f<A, m.B^b>(1)\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"Bb ~ m.Bb ~ x = f<A, m.Bb>(1)\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"with an arrow\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"x = b^b<(a: A) => B>(1)\00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"bb ~ bb<(a: A) => B>(1)\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a sign that is none of them\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = a^a<b; c\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"aa ~ x = aa<b; c\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and one that closes none\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a; b>c^c\00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"cc ~ a; b>cc\00" }, align 8
@.str.237 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a block is not an operand\00" }, align 8
@.str.238 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"if (a) {}\0A-b^b\00" }, align 8
@.str.239 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"bb ~ -bb\00" }, align 8
@.str.240 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a selection from an assignment\00" }, align 8
@.str.241 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x ^= b^ + c\00" }, align 8
@.str.242 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x = b + c\00" }, align 8
@.str.243 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"from an operator\00" }, align 8
@.str.244 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x ^* b^ + c\00" }, align 8
@.str.245 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x * b + c\00" }, align 8
@.str.246 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"from a dot\00" }, align 8
@.str.247 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = a^.b^ + c\00" }, align 8
@.str.248 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x = a.b + c\00" }, align 8
@.str.249 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"from a closing bracket\00" }, align 8
@.str.250 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = f(a^) + b^ + c\00" }, align 8
@.str.251 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = f(a) + b + c\00" }, align 8
@.str.252 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"from the end of type arguments\00" }, align 8
@.str.253 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"x = new A<B^>(1)^.c + d\00" }, align 8
@.str.254 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"x = new A<B>(1).c + d\00" }, align 8
@.str.255 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"from a comment\00" }, align 8
@.str.256 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"x = a ^/* c */ + b^ + c\00" }, align 8
@.str.257 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"x = a /* c */ + b + c\00" }, align 8
@.str.258 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"with a blank before it\00" }, align 8
@.str.259 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x =^ a^ + b\00" }, align 8
@.str.260 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"with a blank behind it\00" }, align 8
@.str.261 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x = ^a ^+ b\00" }, align 8
@.str.262 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"up to a comma\00" }, align 8
@.str.263 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"f(^a,^ b, c)\00" }, align 8
@.str.264 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a, b, c\00" }, align 8
@.str.265 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a keyword after a spread\00" }, align 8
@.str.266 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"f(...n^ew A(1), 2)\00" }, align 8
@.str.267 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"new ~ new A(1)\00" }, align 8
@.str.268 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a spread is no dot\00" }, align 8
@.str.269 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"f(1, x ...b^b)\00" }, align 8
@.str.270 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"bb ~ 1, x ...bb\00" }, align 8
@.str.271 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"not equal\00" }, align 8
@.str.272 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"f(1, a^a !== b)\00" }, align 8
@.str.273 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"aa ~ aa !== b\00" }, align 8
@.str.274 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a line that starts with a parenthesis\00" }, align 8
@.str.275 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a^a\0A(b)\0Ac\00" }, align 8
@.str.276 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"aa ~ aa\0A(b)\0Ac\00" }, align 8
@.str.277 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a block after an operand\00" }, align 8
@.str.278 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"class A extends B^b {\0A}\00" }, align 8
@.str.279 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"Bb ~ class A extends Bb {\00" }, align 8
@.str.280 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a bracket after an operator\00" }, align 8
@.str.281 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = a^a +<T>(b)\00" }, align 8
@.str.282 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"aa ~ x = aa +<T>(b)\00" }, align 8
@.str.283 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"type arguments of nothing\00" }, align 8
@.str.284 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"y = <B>(c^c)\00" }, align 8
@.str.285 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"cc ~ (cc) ~ y = <B>(cc)\00" }, align 8
@.str.286 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a call of what is not null\00" }, align 8
@.str.287 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"x = f!(a^a)\00" }, align 8
@.str.288 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"aa ~ (aa) ~ f!(aa)\00" }, align 8
@.str.289 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a not after a bracket\00" }, align 8
@.str.290 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"if (b) !(a^a)\00" }, align 8
@.str.291 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"aa ~ (aa) ~ !(aa)\00" }, align 8
@.str.292 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"two operators in a row\00" }, align 8
@.str.293 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = y * / b^b\00" }, align 8
@.str.294 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"bb ~ x = y * / bb\00" }, align 8
@.str.295 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a sign that starts the text\00" }, align 8
@.str.296 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"-b^b, c\00" }, align 8
@.str.297 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a greater than with no blanks\00" }, align 8
@.str.298 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = a^a>b>(c), d\00" }, align 8
@.str.299 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aa ~ x = aa>b>(c), d\00" }, align 8
@.str.300 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a semicolon in type arguments\00" }, align 8
@.str.301 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"x = a^a<b; c>(d), e\00" }, align 8
@.str.302 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"aa ~ x = aa<b; c>(d), e\00" }, align 8
@.str.303 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and from behind them\00" }, align 8
@.str.304 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = a<b; c>(d^d).e\00" }, align 8
@.str.305 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"dd ~ (dd) ~ (dd).e\00" }, align 8
@.str.306 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a byte that is no type\00" }, align 8
@.str.307 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = a^a<\5C>(1), e\00" }, align 8
@.str.308 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aa ~ x = aa<\5C>(1), e\00" }, align 8
@.str.309 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the blank before a word in a string\00" }, align 8
@.str.310 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = \22one^ t^wo\22\00" }, align 8
@.str.311 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" two\00" }, align 8
@.str.312 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the blank behind one\00" }, align 8
@.str.313 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = \22o^ne ^two\22\00" }, align 8
@.str.314 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"one \00" }, align 8
@.str.315 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a word where nothing is known\00" }, align 8
@.str.316 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"x = `${{{{{{{{{\0Aa b^b c\00" }, align 8
@.str.317 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"bb\00" }, align 8
@.str.318 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"an expression in a template\00" }, align 8
@.str.319 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"x = `a ${b + c^c} d` + e\00" }, align 8
@.str.320 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"cc ~ b + cc ~ ${b + cc} ~ `a ${b + cc} d` ~ `a ${b + cc} d` + e\00" }, align 8
@.str.321 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"two in one\00" }, align 8
@.str.322 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = `${b, c^c}`\00" }, align 8
@.str.323 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"cc ~ b, cc\00" }, align 8
@.str.324 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"the text before it\00" }, align 8
@.str.325 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = `a^a ${b} d`\00" }, align 8
@.str.326 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"aa ~ aa \00" }, align 8
@.str.327 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and the whole of it\00" }, align 8
@.str.328 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = `a^a ${b} d` + 1\00" }, align 8
@.str.329 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"aa ~ aa  ~ `aa  ~ `aa ${b} d`\00" }, align 8
@.str.330 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"an expression that starts a line\00" }, align 8
@.str.331 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = `a^a\0A${b} d` + 1\00" }, align 8
@.str.332 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"aa ~ `aa ~ `aa\0A${b} d`\00" }, align 8
@.str.333 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"quotes in one\00" }, align 8
@.str.334 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = `${a}'t^wo'${b}`\00" }, align 8
@.str.335 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"two ~ 'two'\00" }, align 8
@.str.336 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the last line of one\00" }, align 8
@.str.337 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"x = `a\0Ab^b c`\00" }, align 8
@.str.338 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"bb ~ bb c\00" }, align 8
@.str.339 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a member of one with text at its end\00" }, align 8
@.str.340 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = `a ${b} d`.c^c\00" }, align 8
@.str.341 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"cc ~ `a ${b} d`.cc\00" }, align 8
@.str.342 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"of one that ends at the start of a line\00" }, align 8
@.str.343 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"x = `a ${b}\0A`.c^c\00" }, align 8
@.str.344 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"cc ~ `a ${b}\0A`.cc\00" }, align 8
@.str.345 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"of one behind that\00" }, align 8
@.str.346 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = `a\0A` + `b`.c^c\00" }, align 8
@.str.347 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"cc ~ `b`.cc\00" }, align 8
@.str.348 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a bracket in the text of one\00" }, align 8
@.str.349 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"x = f(`${a}(`).c^c\00" }, align 8
@.str.350 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"cc ~ f(`${a}(`).cc\00" }, align 8
@.str.351 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a tag\00" }, align 8
@.str.352 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"x = f.g`a ${b^b}`.c\00" }, align 8
@.str.353 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"bb ~ ${bb} ~ f.g`a ${bb}`.c\00" }, align 8
@.str.354 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a member of one\00" }, align 8
@.str.355 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = `a ${b}`.c^c\00" }, align 8
@.str.356 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"cc ~ `a ${b}`.cc\00" }, align 8
@.str.357 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"one over two lines\00" }, align 8
@.str.358 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x = `a\0A${b}`.c^c\00" }, align 8
@.str.359 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"cc ~ `a\0A${b}`.cc\00" }, align 8
@.str.360 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"the nearest of three kinds\00" }, align 8
@.str.361 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{ [ (a^a; b) ] }\00" }, align 8
@.str.362 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"aa ~ aa; b ~ (aa; b) ~ [ (aa; b) ] ~ { [ (aa; b) ] }\00" }, align 8
@.str.363 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"an object\00" }, align 8
@.str.364 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = { a: 1, b^b: 2 }\00" }, align 8
@.str.365 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"bb ~ a: 1, bb: 2 ~ { a: 1, bb: 2 }\00" }, align 8
@.str.366 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"empty brackets\00" }, align 8
@.str.367 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"f( ^ )\00" }, align 8
@.str.368 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"(  )\00" }, align 8
@.str.369 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"one that is not closed is looked past\00" }, align 8
@.str.370 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"f(a, [b^b; c)\00" }, align 8
@.str.371 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"bb ~ a, [bb; c ~ (a, [bb; c)\00" }, align 8
@.str.372 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"one that closes too early is looked past\00" }, align 8
@.str.373 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"x(a (b^ c) d^)\00" }, align 8
@.str.374 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a (b c) d ~ (a (b c) d)\00" }, align 8
@.str.375 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a line with one that is not closed\00" }, align 8
@.str.376 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a\0Ay = [ ( ^ ^b\0Alonger text\0A]\0Ac\00" }, align 8
@.str.377 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"y = [ (  b ~ y = [ (  b\0Alonger text\0A]\00" }, align 8
@.str.378 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and with one that closes nothing\00" }, align 8
@.str.379 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a\0Ab ) c^ ^\0Ad\00" }, align 8
@.str.380 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"b ) c  ~ a\0Ab ) c \0Ad\00" }, align 8
@.str.381 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"lines with a block that starts in them\00" }, align 8
@.str.382 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a\0Aif ^(b) {^\0A  c\0A}\0Ad\00" }, align 8
@.str.383 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"if (b) { ~ if (b) {\0A  c\0A}\00" }, align 8
@.str.384 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"lines with a block that ends in them\00" }, align 8
@.str.385 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a\0Aif (b) {\0A  c\0A^}\0Ae^\0Ad\00" }, align 8
@.str.386 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"if (b) {\0A  c\0A}\0Ae\00" }, align 8
@.str.387 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"lines with a block in another\00" }, align 8
@.str.388 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"{\0A^  if (a) {^\0A    b\0A  }\0A  c\0A}\00" }, align 8
@.str.389 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"  if (a) {\0A    b\0A  }\00" }, align 8
@.str.390 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"lines with a block and its else\00" }, align 8
@.str.391 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a\0Aif ^(b) {^\0A  c\0A} else {\0A  d\0A}\0Ae\00" }, align 8
@.str.392 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"if (b) { ~ if (b) {\0A  c\0A} else {\0A  d\0A}\00" }, align 8
@.str.393 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"an else\00" }, align 8
@.str.394 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a\0Aif (b) {\0A  c\0A^} else {^\0A  d\0A}\0Ae\00" }, align 8
@.str.395 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"if (b) {\0A  c\0A} else {\0A  d\0A}\00" }, align 8
@.str.396 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"x = (((a))) + 1\00" }, align 8
@.str.397 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"nothing to go back to\00" }, align 8
@.str.398 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a backward selection grows\00" }, align 8
@.str.399 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"and goes back\00" }, align 8
@.str.400 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"to a backward one\00" }, align 8
@.str.401 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"not after the selection moved\00" }, align 8
@.str.402 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a step from there\00" }, align 8
@.str.403 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"is all that it goes back\00" }, align 8
@.str.404 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"(\00" }, align 8
@.str.405 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.406 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.407 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"a step for each bracket and one for the name\00" }, align 8
@.str.408 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"it goes back as far as it says\00" }, align 8
@.str.409 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and forgets the oldest\00" }, align 8
@.str.410 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a step allocates nothing\00" }, align 8
@.str.411 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c": up to the whole text\00" }, align 8
@.str.412 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c": allocates nothing\00" }, align 8
@.str.413 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a template\00" }, align 8
@.str.414 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"x = f(`a ${b + c^c}\0A d` + e)\0Ay\00" }, align 8
@.str.415 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a string\00" }, align 8
@.str.416 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = \22one t^wo\22 + 1\0Ay\00" }, align 8
@.str.417 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a string over lines\00" }, align 8
@.str.418 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = 'a \5C\0At^wo' + 1\0Ay\00" }, align 8
@.str.419 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a comment over lines\00" }, align 8
@.str.420 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"x /* a\0A\0Ab^c */\0Ay\00" }, align 8
@.str.421 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a type argument\00" }, align 8
@.str.422 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"x = f<A, m.B^b>(1)\0Ay\00" }, align 8
@.str.423 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"x = new M^m<A<B>>(1).c\0Ay\00" }, align 8
@.str.424 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a block\00" }, align 8
@.str.425 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"an end of two bytes\00" }, align 8
@.str.426 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"if (a) {\0D\0A  b^b = 1\0D\0A}\0D\0Ay\00" }, align 8
@.str.427 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"letters that are not ASCII\00" }, align 8
@.str.428 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"x = \22\C3\A9 \F0\9F\98\80\22 + \C3\A9t^\C3\A9\0Ay\00" }, align 8
@.str.429 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"[\00" }, align 8
@.str.430 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.431 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"{\00" }, align 8
@.str.432 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.433 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"${\00" }, align 8
@.str.434 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"`\00" }, align 8
@.str.435 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.436 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"'\00" }, align 8
@.str.437 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"<\00" }, align 8
@.str.438 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c">\00" }, align 8
@.str.439 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c">>\00" }, align 8
@.str.440 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c".\00" }, align 8
@.str.441 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"...\00" }, align 8
@.str.442 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"?.\00" }, align 8
@.str.443 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"+\00" }, align 8
@.str.444 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.445 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"++\00" }, align 8
@.str.446 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.447 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.448 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.449 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.450 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"; \00" }, align 8
@.str.451 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" = \00" }, align 8
@.str.452 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"=>\00" }, align 8
@.str.453 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b1\00" }, align 8
@.str.454 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.455 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"new \00" }, align 8
@.str.456 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" as \00" }, align 8
@.str.457 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"1.5\00" }, align 8
@.str.458 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"//\00" }, align 8
@.str.459 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/*\00" }, align 8
@.str.460 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"*/\00" }, align 8
@.str.461 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.462 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\5C\00" }, align 8
@.str.463 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"each step in a random text is larger\00" }, align 8
@.str.464 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the last is the text\00" }, align 8
@.str.465 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and they go back to the cursor\00" }, align 8
@.str.466 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"there are many\00" }, align 8
@.str.467 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"ui editor tokens expand\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Selection.place(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare void @nish.Selection.select(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.TextBuffer.length(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.boundary(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.text(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.slice(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.load(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.TextBuffer.begin(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef, double noundef) #1
declare void @nish.TextBuffer.commit(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare void @nish.TextBuffer.endRun(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare noundef zeroext i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef zeroext i1 @nish.TextBuffer.undo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuffer.redo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.held(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.gapSize(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.TextBuffer.fromEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuffer.isRange(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #3
declare { i1, i32, i32 } @nish.TextBuffer.refusal(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuffer.cut(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #1
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare void @nish.Expander.constructor(%struct.Expander* noundef nonnull noalias align 8 dereferenceable(80) nocapture, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184), %struct.Highlighter* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.Expander.expand(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.Expander.shrink(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare void @nish.Expander.offer(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Expander.word(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.Expander.overLines(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare void @nish.Expander.wordIn(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Expander.textIn(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #1
declare void @nish.Expander.expression(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare noundef i32 @nish.Expander.role(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare noundef i32 @nish.Expander.operator(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Expander.rightOf(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @nish.Expander.leftOf(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.Expander.edge(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare noundef zeroext i1 @nish.Expander.touchesOperand(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #2
declare noundef zeroext i1 @nish.Expander.skipAhead(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Expander.skipBack(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare noundef i32 @nish.Expander.bracketStep(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Expander.skipTypesAhead(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.Expander.skipTypesBack(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #0
declare noundef zeroext i1 @nish.Expander.isInTypes(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture) #3
declare void @nish.Expander.brackets(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare noundef i32 @nish.Expander.behind(%struct.Expander* noundef nonnull readonly align 8 dereferenceable(80) nocapture, i32 noundef) #2
declare noundef i32 @nish.Expander.openerRound(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef) #0
declare void @nish.Expander.contents(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Expander.lines(%struct.Expander* noundef nonnull align 8 dereferenceable(80) nocapture) #0
declare void @nish.Highlighter.constructor(%struct.Highlighter* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Highlighter.update(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.tokens(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, %struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.Highlighter.stateOf(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Highlighter.isInText(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.Highlighter.isInTemplate(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Highlighter.partnerOf(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef i32 @nish.Highlighter.openerBefore(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Highlighter.closerAfter(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.open(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef i32 @nish.Highlighter.step(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Highlighter.openIn(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Highlighter.follows(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare void @nish.Highlighter.readLine(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare void @nish.Highlighter.unlink(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Highlighter.readView(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Highlighter.lex(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Highlighter.isKept(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.compare(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Highlighter.keep(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.LineLexer.constructor(%struct.LineLexer* noundef nonnull noalias align 8 dereferenceable(64) nocapture) #1
declare void @nish.LineLexer.begin(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.LineLexer.state(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #2
declare noundef zeroext i1 @nish.LineLexer.next(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef zeroext i1 @nish.LineLexer.token(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.LineLexer.comment(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.text(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.template(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.enter(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.LineLexer.code(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef i32 @nish.LineLexer.regExpEnd(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.operator(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.name(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.hasSmall(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.LineLexer.isAfterModifier(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.LineLexer.isBeforeName(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.LineLexer.isKeyword(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext, i32 noundef) #3
declare void @nish.LineTokens.constructor(%struct.LineTokens* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #1
declare noundef i32 @nish.LineTokens.startOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef i32 @nish.LineTokens.endOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef i32 @nish.LineTokens.kindOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef i32 @nish.LineTokens.indexAt(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.startsBefore(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.read(%struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.TokenWalk.constructor(%struct.TokenWalk* noundef nonnull noalias align 8 dereferenceable(48) nocapture, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184), %struct.Highlighter* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.TokenWalk.before(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TokenWalk.after(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TokenWalk.next(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.TokenWalk.previous(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare void @nish.TokenWalk.open(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.TokenWalk.take(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #5
declare void @nish_panic_div(i1 noundef zeroext) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #6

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @partsOf(i8* noundef nonnull noalias readonly align 8 nocapture %marked) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %from.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %from.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = bitcast i8* %marked to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %5, %8
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = getelementptr inbounds i8, i8* %marked, i64 8
  %13 = getelementptr inbounds i8, i8* %12, i64 %11
  %14 = load i8, i8* %13, align 1
  %15 = zext i8 %14 to i32
  %16 = icmp eq i32 %15, 94
  br i1 %16, label %if.then, label %if.end

if.then:
  %17 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %18 = bitcast i8* %marked to i64*
  %19 = load i64, i64* %18, align 8
  %20 = load i32, i32* %from.addr, align 4
  %21 = sext i32 %20 to i64
  %22 = load i32, i32* %i.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = icmp ule i64 %21, %23
  %25 = icmp ule i64 %23, %19
  %26 = and i1 %24, %25
  br i1 %26, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 %21, i64 %23, i64 %19)
  unreachable

slice.ok:
  %27 = sub i64 %23, %21
  %28 = getelementptr inbounds i8, i8* %marked, i64 8
  %29 = getelementptr inbounds i8, i8* %28, i64 %21
  %30 = call i8* @nish_str_new(i8* %29, i64 %27)
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %32
  store i8* %30, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = trunc i64 %40 to i32
  %42 = load i32, i32* %i.addr, align 4
  %43 = add nsw i32 %42, 1
  store i32 %43, i32* %from.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %44 = load i32, i32* %i.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %46 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %47 = bitcast i8* %marked to i64*
  %48 = load i64, i64* %47, align 8
  %49 = load i32, i32* %from.addr, align 4
  %50 = sext i32 %49 to i64
  %51 = bitcast i8* %marked to i64*
  %52 = load i64, i64* %51, align 8
  %53 = trunc i64 %52 to i32
  %54 = sext i32 %53 to i64
  %55 = icmp ule i64 %50, %54
  %56 = icmp ule i64 %54, %48
  %57 = and i1 %55, %56
  br i1 %57, label %slice.ok.1, label %slice.fail.1

slice.fail.1:
  call void @nish_panic_slice(i64 %50, i64 %54, i64 %48)
  unreachable

slice.ok.1:
  %58 = sub i64 %54, %50
  %59 = getelementptr inbounds i8, i8* %marked, i64 8
  %60 = getelementptr inbounds i8, i8* %59, i64 %50
  %61 = call i8* @nish_str_new(i8* %60, i64 %58)
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %66 = icmp eq i64 %63, %65
  br i1 %66, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %46, i64 8)
  br label %push.store.1

push.store.1:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 %63
  store i8* %61, i8** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %71 = add i64 %63, 1
  store i64 %71, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = trunc i64 %71 to i32
  %73 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  ret %struct.nish_array* %73
}

define internal void @check(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %name, i8* noundef nonnull noalias readonly align 8 %marked, i32 noundef %count, i8* noundef nonnull noalias readonly align 8 %expected) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %expander.addr = alloca %struct.Expander*, align 8
  %Expander.obj = alloca %struct.Expander, align 8
  %selection.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %from.addr = alloca i32, align 4
  %starts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i32], align 8
  %ends.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %texts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %isBack.addr = alloca i1, align 1
  %i.addr.1 = alloca i32, align 4
  %0 = call %struct.nish_array* @partsOf(i8* %marked)
  store %struct.nish_array* %0, %struct.nish_array** %parts.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %5 = load i64, i64* %4, align 8
  %6 = sub i64 %3, 1
  %7 = mul i64 %5, %6
  %8 = icmp eq i64 %3, 0
  %9 = select i1 %8, i64 0, i64 %7
  store i64 %9, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %10 = load i64, i64* %join.at, align 8
  %11 = icmp ult i64 %10, %3
  br i1 %11, label %join.sum.body, label %join.copy

join.sum.body:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 %10
  %16 = load i8*, i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = load i64, i64* %join.total, align 8
  %18 = bitcast i8* %16 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = add i64 %17, %19
  store i64 %20, i64* %join.total, align 8
  %21 = add i64 %10, 1
  store i64 %21, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %22 = load i64, i64* %join.total, align 8
  %23 = icmp ugt i64 %22, 2147483647
  %24 = add i64 %22, 9
  %25 = select i1 %23, i64 4611686018427387904, i64 %24
  %26 = call i8* @nish_alloc_struct(i64 %25)
  %27 = bitcast i8* %26 to i64*
  store i64 %22, i64* %27, align 8
  %28 = getelementptr inbounds i8, i8* %26, i64 8
  store i8* %28, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %29 = load i64, i64* %join.at, align 8
  %30 = icmp ult i64 %29, %3
  br i1 %30, label %join.part, label %join.end

join.part:
  %31 = load i8*, i8** %join.p, align 8
  %32 = icmp eq i64 %29, 0
  %33 = select i1 %32, i64 0, i64 %5
  %34 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %31, i8* %34, i64 %33, i1 false)
  %35 = getelementptr inbounds i8, i8* %31, i64 %33
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %29
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %41 = bitcast i8* %40 to i64*
  %42 = load i64, i64* %41, align 8
  %43 = getelementptr inbounds i8, i8* %40, i64 8
  %44 = icmp eq i64 %42, 1
  br i1 %44, label %join.byte, label %join.bulk

join.byte:
  %45 = load i8, i8* %43, align 1
  store i8 %45, i8* %35, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %35, i8* %43, i64 %42, i1 false)
  br label %join.next

join.next:
  %46 = getelementptr inbounds i8, i8* %35, i64 %42
  store i8* %46, i8** %join.p, align 8
  %47 = add i64 %29, 1
  store i64 %47, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %48 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %48, align 1
  %49 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %26)
  store %struct.TextBuffer* %49, %struct.TextBuffer** %buffer.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 72)
  %51 = bitcast i8* %50 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %51)
  store %struct.Highlighter* %51, %struct.Highlighter** %highlighter.addr, align 8
  %52 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %53 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %54 = call i1 @nish.Highlighter.update(%struct.Highlighter* %52, %struct.TextBuffer* %53, i32 0, i32 100)
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %56 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Expander.constructor(%struct.Expander* %Expander.obj, %struct.TextBuffer* %55, %struct.Highlighter* %56)
  store %struct.Expander* %Expander.obj, %struct.Expander** %expander.addr, align 8
  %57 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %57, align 4, !tbaa !17
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %58, align 4, !tbaa !18
  %59 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %59, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %selection.addr, align 8
  %60 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  %64 = icmp sgt i32 %63, 1
  br i1 %64, label %if.then, label %if.end

if.then:
  %65 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %68 = bitcast i8* %67 to i8**
  %69 = getelementptr inbounds i8*, i8** %68, i64 0
  %70 = load i8*, i8** %69, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %71 = bitcast i8* %70 to i64*
  %72 = load i64, i64* %71, align 8
  %73 = trunc i64 %72 to i32
  store i32 %73, i32* %from.addr, align 4
  %74 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %75 = load i32, i32* %from.addr, align 4
  %76 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = trunc i64 %78 to i32
  %80 = icmp sgt i32 %79, 2
  br i1 %80, label %cond.true, label %cond.false

cond.true:
  %81 = load i32, i32* %from.addr, align 4
  %82 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %85 = bitcast i8* %84 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 1
  %87 = load i8*, i8** %86, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = trunc i64 %89 to i32
  %91 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %81, i32 %90)
  %92 = extractvalue { i32, i1 } %91, 0
  %93 = extractvalue { i32, i1 } %91, 1
  br i1 %93, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end

cond.false:
  %94 = load i32, i32* %from.addr, align 4
  br label %cond.end

cond.end:
  %95 = phi i32 [ %92, %ovf.ok ], [ %94, %cond.false ]
  call void @nish.Selection.select(%struct.Selection* %74, i32 %75, i32 %95)
  br label %if.end

if.end:
  %96 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %97 = call i32 @nish.Selection.start(%struct.Selection* %96)
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = bitcast [1 x i32]* %arr.data to i8*
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %100, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %102 = bitcast i8* %100 to i32*
  %103 = getelementptr inbounds i32, i32* %102, i64 0
  store i32 %97, i32* %103, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %starts.addr, align 8
  %104 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %105 = call i32 @nish.Selection.end(%struct.Selection* %104)
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %107, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %108 = bitcast [1 x i32]* %arr.data.1 to i8*
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %108, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %110 = bitcast i8* %108 to i32*
  %111 = getelementptr inbounds i32, i32* %110, i64 0
  store i32 %105, i32* %111, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %ends.addr, align 8
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %texts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %115 = load i32, i32* %i.addr, align 4
  %116 = icmp slt i32 %115, %count
  br i1 %116, label %land.rhs, label %land.end

land.rhs:
  %117 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %118 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %119 = call i1 @nish.Expander.expand(%struct.Expander* %117, %struct.Selection* %118)
  br label %land.end

land.end:
  %120 = phi i1 [ false, %for.cond ], [ %119, %land.rhs ]
  br i1 %120, label %for.body, label %for.end

for.body:
  %121 = load %struct.nish_array*, %struct.nish_array** %starts.addr, align 8
  %122 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %123 = call i32 @nish.Selection.start(%struct.Selection* %122)
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 0
  %125 = load i64, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 1
  %127 = load i64, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %128 = icmp eq i64 %125, %127
  br i1 %128, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %121, i64 4)
  br label %push.store

push.store:
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 2
  %130 = load i8*, i8** %129, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %131 = bitcast i8* %130 to i32*
  %132 = getelementptr inbounds i32, i32* %131, i64 %125
  store i32 %123, i32* %132, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %133 = add i64 %125, 1
  store i64 %133, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %134 = trunc i64 %133 to i32
  %135 = load %struct.nish_array*, %struct.nish_array** %ends.addr, align 8
  %136 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %137 = call i32 @nish.Selection.end(%struct.Selection* %136)
  %138 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 0
  %139 = load i64, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 1
  %141 = load i64, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %142 = icmp eq i64 %139, %141
  br i1 %142, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %135, i64 4)
  br label %push.store.1

push.store.1:
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 2
  %144 = load i8*, i8** %143, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %145 = bitcast i8* %144 to i32*
  %146 = getelementptr inbounds i32, i32* %145, i64 %139
  store i32 %137, i32* %146, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %147 = add i64 %139, 1
  store i64 %147, i64* %138, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = trunc i64 %147 to i32
  %149 = load %struct.nish_array*, %struct.nish_array** %texts.addr, align 8
  %150 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %151 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %152 = call i32 @nish.Selection.start(%struct.Selection* %151)
  %153 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %154 = call i32 @nish.Selection.end(%struct.Selection* %153)
  %155 = call i64 @nish_arena_mark()
  %156 = call i8* @nish.TextBuffer.slice(%struct.TextBuffer* %150, i32 %152, i32 %154)
  %157 = call i8* @nish_arena_keep(i64 %155, i8* %156)
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 1
  %161 = load i64, i64* %160, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %162 = icmp eq i64 %159, %161
  br i1 %162, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %149, i64 8)
  br label %push.store.2

push.store.2:
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 2
  %164 = load i8*, i8** %163, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %165 = bitcast i8* %164 to i8**
  %166 = getelementptr inbounds i8*, i8** %165, i64 %159
  store i8* %157, i8** %166, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %167 = add i64 %159, 1
  store i64 %167, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %168 = trunc i64 %167 to i32
  br label %for.inc

for.inc:
  %169 = load i32, i32* %i.addr, align 4
  %170 = add nsw i32 %169, 1
  store i32 %170, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %171 = load %struct.nish_array*, %struct.nish_array** %texts.addr, align 8
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 0
  %173 = load i64, i64* %172, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %174 = bitcast i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*) to i64*
  %175 = load i64, i64* %174, align 8
  %176 = sub i64 %173, 1
  %177 = mul i64 %175, %176
  %178 = icmp eq i64 %173, 0
  %179 = select i1 %178, i64 0, i64 %177
  store i64 %179, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %180 = load i64, i64* %join.at.1, align 8
  %181 = icmp ult i64 %180, %173
  br i1 %181, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 2
  %183 = load i8*, i8** %182, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %184 = bitcast i8* %183 to i8**
  %185 = getelementptr inbounds i8*, i8** %184, i64 %180
  %186 = load i8*, i8** %185, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %187 = load i64, i64* %join.total.1, align 8
  %188 = bitcast i8* %186 to i64*
  %189 = load i64, i64* %188, align 8
  %190 = add i64 %187, %189
  store i64 %190, i64* %join.total.1, align 8
  %191 = add i64 %180, 1
  store i64 %191, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %192 = load i64, i64* %join.total.1, align 8
  %193 = icmp ugt i64 %192, 2147483647
  %194 = add i64 %192, 9
  %195 = select i1 %193, i64 4611686018427387904, i64 %194
  %196 = call i8* @nish_alloc_struct(i64 %195)
  %197 = bitcast i8* %196 to i64*
  store i64 %192, i64* %197, align 8
  %198 = getelementptr inbounds i8, i8* %196, i64 8
  store i8* %198, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %199 = load i64, i64* %join.at.1, align 8
  %200 = icmp ult i64 %199, %173
  br i1 %200, label %join.part.1, label %join.end.1

join.part.1:
  %201 = load i8*, i8** %join.p.1, align 8
  %202 = icmp eq i64 %199, 0
  %203 = select i1 %202, i64 0, i64 %175
  %204 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %201, i8* %204, i64 %203, i1 false)
  %205 = getelementptr inbounds i8, i8* %201, i64 %203
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %171, i64 0, i32 2
  %207 = load i8*, i8** %206, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %208 = bitcast i8* %207 to i8**
  %209 = getelementptr inbounds i8*, i8** %208, i64 %199
  %210 = load i8*, i8** %209, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %211 = bitcast i8* %210 to i64*
  %212 = load i64, i64* %211, align 8
  %213 = getelementptr inbounds i8, i8* %210, i64 8
  %214 = icmp eq i64 %212, 1
  br i1 %214, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %215 = load i8, i8* %213, align 1
  store i8 %215, i8* %205, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %205, i8* %213, i64 %212, i1 false)
  br label %join.next.1

join.next.1:
  %216 = getelementptr inbounds i8, i8* %205, i64 %212
  store i8* %216, i8** %join.p.1, align 8
  %217 = add i64 %199, 1
  store i64 %217, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %218 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %218, align 1
  %219 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %name, i8* %196, i8* %expected)
  store i1 true, i1* %isBack.addr, align 1
  %220 = load %struct.nish_array*, %struct.nish_array** %starts.addr, align 8
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %220, i64 0, i32 0
  %222 = load i64, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %223 = trunc i64 %222 to i32
  %224 = sub nsw i32 %223, 2
  store i32 %224, i32* %i.addr.1, align 4
  %225 = load %struct.nish_array*, %struct.nish_array** %starts.addr, align 8
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %225, i64 0, i32 0
  %227 = load i64, i64* %226, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %228 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %225, i64 0, i32 2
  %229 = load i8*, i8** %228, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %230 = load %struct.nish_array*, %struct.nish_array** %ends.addr, align 8
  %231 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %230, i64 0, i32 0
  %232 = load i64, i64* %231, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %230, i64 0, i32 2
  %234 = load i8*, i8** %233, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %235 = load i32, i32* %i.addr.1, align 4
  %236 = icmp sge i32 %235, 0
  br i1 %236, label %for.body.1, label %for.end.1

for.body.1:
  %237 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %238 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %239 = call i1 @nish.Expander.shrink(%struct.Expander* %237, %struct.Selection* %238)
  br i1 %239, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %240 = load i1, i1* %isBack.addr, align 1
  br label %land.end.1

land.end.1:
  %241 = phi i1 [ false, %for.body.1 ], [ %240, %land.rhs.1 ]
  store i1 %241, i1* %isBack.addr, align 1
  %242 = load i32, i32* %i.addr.1, align 4
  %243 = trunc i64 %227 to i32
  %244 = icmp slt i32 %242, %243
  br i1 %244, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %245 = load i32, i32* %i.addr.1, align 4
  %246 = trunc i64 %232 to i32
  %247 = icmp slt i32 %245, %246
  br label %land.end.2

land.end.2:
  %248 = phi i1 [ false, %land.end.1 ], [ %247, %land.rhs.2 ]
  br i1 %248, label %if.then.1, label %if.end.1

if.then.1:
  %249 = load i1, i1* %isBack.addr, align 1
  br i1 %249, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %250 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %251 = call i32 @nish.Selection.start(%struct.Selection* %250)
  %252 = load i32, i32* %i.addr.1, align 4
  %253 = sext i32 %252 to i64
  %254 = bitcast i8* %229 to i32*
  %255 = getelementptr inbounds i32, i32* %254, i64 %253
  %256 = load i32, i32* %255, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %257 = icmp eq i32 %251, %256
  br label %land.end.4

land.end.4:
  %258 = phi i1 [ false, %if.then.1 ], [ %257, %land.rhs.4 ]
  br i1 %258, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %259 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %260 = call i32 @nish.Selection.end(%struct.Selection* %259)
  %261 = load i32, i32* %i.addr.1, align 4
  %262 = sext i32 %261 to i64
  %263 = bitcast i8* %234 to i32*
  %264 = getelementptr inbounds i32, i32* %263, i64 %262
  %265 = load i32, i32* %264, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %266 = icmp eq i32 %260, %265
  br label %land.end.3

land.end.3:
  %267 = phi i1 [ false, %land.end.4 ], [ %266, %land.rhs.3 ]
  store i1 %267, i1* %isBack.addr, align 1
  br label %if.end.1

if.end.1:
  br label %for.inc.1

for.inc.1:
  %268 = load i32, i32* %i.addr.1, align 4
  %269 = sub nsw i32 %268, 1
  store i32 %269, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %270 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  %271 = load i1, i1* %isBack.addr, align 1
  br i1 %271, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %272 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %273 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %274 = call i1 @nish.Expander.shrink(%struct.Expander* %272, %struct.Selection* %273)
  %275 = xor i1 %274, true
  br label %land.end.5

land.end.5:
  %276 = phi i1 [ false, %for.end.1 ], [ %275, %land.rhs.5 ]
  %277 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %270, i1 %276)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkFixture(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i8*], align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %0 = call %struct.nish_array* @partsOf(i8* bitcast ({ i64, [137 x i8] }* @.str.5 to i8*))
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %4 = load i64, i64* %3, align 8
  %5 = sub i64 %2, 1
  %6 = mul i64 %4, %5
  %7 = icmp eq i64 %2, 0
  %8 = select i1 %7, i64 0, i64 %6
  store i64 %8, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %9 = load i64, i64* %join.at, align 8
  %10 = icmp ult i64 %9, %2
  br i1 %10, label %join.sum.body, label %join.copy

join.sum.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %9
  %15 = load i8*, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %16 = load i64, i64* %join.total, align 8
  %17 = bitcast i8* %15 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = add i64 %16, %18
  store i64 %19, i64* %join.total, align 8
  %20 = add i64 %9, 1
  store i64 %20, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %21 = load i64, i64* %join.total, align 8
  %22 = icmp ugt i64 %21, 2147483647
  %23 = add i64 %21, 9
  %24 = select i1 %22, i64 4611686018427387904, i64 %23
  %25 = call i8* @nish_alloc_struct(i64 %24)
  %26 = bitcast i8* %25 to i64*
  store i64 %21, i64* %26, align 8
  %27 = getelementptr inbounds i8, i8* %25, i64 8
  store i8* %27, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %28 = load i64, i64* %join.at, align 8
  %29 = icmp ult i64 %28, %2
  br i1 %29, label %join.part, label %join.end

join.part:
  %30 = load i8*, i8** %join.p, align 8
  %31 = icmp eq i64 %28, 0
  %32 = select i1 %31, i64 0, i64 %4
  %33 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %30, i8* %33, i64 %32, i1 false)
  %34 = getelementptr inbounds i8, i8* %30, i64 %32
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %28
  %39 = load i8*, i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %40 = bitcast i8* %39 to i64*
  %41 = load i64, i64* %40, align 8
  %42 = getelementptr inbounds i8, i8* %39, i64 8
  %43 = icmp eq i64 %41, 1
  br i1 %43, label %join.byte, label %join.bulk

join.byte:
  %44 = load i8, i8* %42, align 1
  store i8 %44, i8* %34, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %34, i8* %42, i64 %41, i1 false)
  br label %join.next

join.next:
  %45 = getelementptr inbounds i8, i8* %34, i64 %41
  store i8* %45, i8** %join.p, align 8
  %46 = add i64 %28, 1
  store i64 %46, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %47 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %47, align 1
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 9, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 9, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast [9 x i8*]* %arr.data to i8*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %50, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %52 = bitcast i8* %50 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 0
  store i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*), i8** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %54 = getelementptr inbounds i8*, i8** %52, i64 1
  store i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*), i8** %54, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %55 = getelementptr inbounds i8*, i8** %52, i64 2
  store i8* bitcast ({ i64, [19 x i8] }* @.str.8 to i8*), i8** %55, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %56 = getelementptr inbounds i8*, i8** %52, i64 3
  store i8* bitcast ({ i64, [25 x i8] }* @.str.9 to i8*), i8** %56, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = getelementptr inbounds i8*, i8** %52, i64 4
  store i8* bitcast ({ i64, [51 x i8] }* @.str.10 to i8*), i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %58 = getelementptr inbounds i8*, i8** %52, i64 5
  store i8* bitcast ({ i64, [78 x i8] }* @.str.11 to i8*), i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %59 = getelementptr inbounds i8*, i8** %52, i64 6
  store i8* bitcast ({ i64, [82 x i8] }* @.str.12 to i8*), i8** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = getelementptr inbounds i8*, i8** %52, i64 7
  store i8* bitcast ({ i64, [116 x i8] }* @.str.13 to i8*), i8** %60, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %61 = getelementptr inbounds i8*, i8** %52, i64 8
  store i8* %25, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = bitcast i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*) to i64*
  %65 = load i64, i64* %64, align 8
  %66 = sub i64 %63, 1
  %67 = mul i64 %65, %66
  %68 = icmp eq i64 %63, 0
  %69 = select i1 %68, i64 0, i64 %67
  store i64 %69, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %70 = load i64, i64* %join.at.1, align 8
  %71 = icmp ult i64 %70, %63
  br i1 %71, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %74 = bitcast i8* %73 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 %70
  %76 = load i8*, i8** %75, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %77 = load i64, i64* %join.total.1, align 8
  %78 = bitcast i8* %76 to i64*
  %79 = load i64, i64* %78, align 8
  %80 = add i64 %77, %79
  store i64 %80, i64* %join.total.1, align 8
  %81 = add i64 %70, 1
  store i64 %81, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %82 = load i64, i64* %join.total.1, align 8
  %83 = icmp ugt i64 %82, 2147483647
  %84 = add i64 %82, 9
  %85 = select i1 %83, i64 4611686018427387904, i64 %84
  %86 = call i8* @nish_alloc_struct(i64 %85)
  %87 = bitcast i8* %86 to i64*
  store i64 %82, i64* %87, align 8
  %88 = getelementptr inbounds i8, i8* %86, i64 8
  store i8* %88, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %89 = load i64, i64* %join.at.1, align 8
  %90 = icmp ult i64 %89, %63
  br i1 %90, label %join.part.1, label %join.end.1

join.part.1:
  %91 = load i8*, i8** %join.p.1, align 8
  %92 = icmp eq i64 %89, 0
  %93 = select i1 %92, i64 0, i64 %65
  %94 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %91, i8* %94, i64 %93, i1 false)
  %95 = getelementptr inbounds i8, i8* %91, i64 %93
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %98 = bitcast i8* %97 to i8**
  %99 = getelementptr inbounds i8*, i8** %98, i64 %89
  %100 = load i8*, i8** %99, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %101 = bitcast i8* %100 to i64*
  %102 = load i64, i64* %101, align 8
  %103 = getelementptr inbounds i8, i8* %100, i64 8
  %104 = icmp eq i64 %102, 1
  br i1 %104, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %105 = load i8, i8* %103, align 1
  store i8 %105, i8* %95, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %95, i8* %103, i64 %102, i1 false)
  br label %join.next.1

join.next.1:
  %106 = getelementptr inbounds i8, i8* %95, i64 %102
  store i8* %106, i8** %join.p.1, align 8
  %107 = add i64 %89, 1
  store i64 %107, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %108 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %108, align 1
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [49 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [137 x i8] }* @.str.5 to i8*), i32 20, i8* %86)
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [31 x i8] }* @.str.15 to i8*), i32 20, i8* bitcast ({ i64, [148 x i8] }* @.str.16 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.17 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.18 to i8*), i32 3, i8* bitcast ({ i64, [18 x i8] }* @.str.19 to i8*))
  ret void
}

define internal void @checkWords(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.20 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.21 to i8*), i32 1, i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.23 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.24 to i8*), i32 1, i8* bitcast ({ i64, [3 x i8] }* @.str.22 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.25 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.26 to i8*), i32 1, i8* bitcast ({ i64, [3 x i8] }* @.str.27 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.29 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.30 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.31 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.32 to i8*), i32 1, i8* bitcast ({ i64, [11 x i8] }* @.str.33 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.34 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.35 to i8*), i32 1, i8* bitcast ({ i64, [5 x i8] }* @.str.36 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.37 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.38 to i8*), i32 1, i8* bitcast ({ i64, [4 x i8] }* @.str.39 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.40 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.41 to i8*), i32 2, i8* bitcast ({ i64, [22 x i8] }* @.str.42 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.43 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.44 to i8*), i32 1, i8* bitcast ({ i64, [12 x i8] }* @.str.45 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.46 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.30 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.48 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.49 to i8*), i32 3, i8* bitcast ({ i64, [26 x i8] }* @.str.50 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.51 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.52 to i8*), i32 2, i8* bitcast ({ i64, [22 x i8] }* @.str.53 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.54 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.55 to i8*), i32 3, i8* bitcast ({ i64, [25 x i8] }* @.str.56 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.57 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.58 to i8*), i32 3, i8* bitcast ({ i64, [22 x i8] }* @.str.59 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.60 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.61 to i8*), i32 2, i8* bitcast ({ i64, [11 x i8] }* @.str.62 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.63 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.64 to i8*), i32 3, i8* bitcast ({ i64, [26 x i8] }* @.str.65 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.66 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.67 to i8*), i32 4, i8* bitcast ({ i64, [42 x i8] }* @.str.68 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.69 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.70 to i8*), i32 4, i8* bitcast ({ i64, [34 x i8] }* @.str.71 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.72 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.73 to i8*), i32 3, i8* bitcast ({ i64, [28 x i8] }* @.str.74 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.75 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.76 to i8*), i32 3, i8* bitcast ({ i64, [26 x i8] }* @.str.77 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.78 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.79 to i8*), i32 3, i8* bitcast ({ i64, [25 x i8] }* @.str.80 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.81 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.82 to i8*), i32 1, i8* bitcast ({ i64, [3 x i8] }* @.str.83 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.84 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.85 to i8*), i32 3, i8* bitcast ({ i64, [32 x i8] }* @.str.86 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.87 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.88 to i8*), i32 4, i8* bitcast ({ i64, [42 x i8] }* @.str.89 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.90 to i8*), i8* bitcast ({ i64, [27 x i8] }* @.str.91 to i8*), i32 4, i8* bitcast ({ i64, [63 x i8] }* @.str.92 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.93 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.94 to i8*), i32 3, i8* bitcast ({ i64, [37 x i8] }* @.str.95 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [27 x i8] }* @.str.97 to i8*), i32 3, i8* bitcast ({ i64, [37 x i8] }* @.str.98 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.99 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.100 to i8*), i32 2, i8* bitcast ({ i64, [40 x i8] }* @.str.101 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.102 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.103 to i8*), i32 3, i8* bitcast ({ i64, [32 x i8] }* @.str.104 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.75 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.105 to i8*), i32 3, i8* bitcast ({ i64, [29 x i8] }* @.str.106 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.107 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.108 to i8*), i32 3, i8* bitcast ({ i64, [25 x i8] }* @.str.109 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.110 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.111 to i8*), i32 2, i8* bitcast ({ i64, [36 x i8] }* @.str.112 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.113 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.114 to i8*), i32 2, i8* bitcast ({ i64, [35 x i8] }* @.str.115 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.116 to i8*), i8* bitcast ({ i64, [22 x i8] }* @.str.117 to i8*), i32 2, i8* bitcast ({ i64, [23 x i8] }* @.str.118 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.119 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.120 to i8*), i32 2, i8* bitcast ({ i64, [27 x i8] }* @.str.121 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.122 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.123 to i8*), i32 1, i8* bitcast ({ i64, [18 x i8] }* @.str.124 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.125 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.126 to i8*), i32 2, i8* bitcast ({ i64, [36 x i8] }* @.str.127 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.128 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.129 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.130 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.131 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.132 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.133 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.134 to i8*), i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*))
  ret void
}

define internal void @checkExpressions(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.135 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.136 to i8*), i32 2, i8* bitcast ({ i64, [18 x i8] }* @.str.137 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.138 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.139 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.140 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.141 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.142 to i8*), i32 3, i8* bitcast ({ i64, [24 x i8] }* @.str.143 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.144 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.145 to i8*), i32 2, i8* bitcast ({ i64, [13 x i8] }* @.str.146 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.147 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.148 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.149 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.150 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.151 to i8*), i32 3, i8* bitcast ({ i64, [19 x i8] }* @.str.152 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.153 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.154 to i8*), i32 3, i8* bitcast ({ i64, [21 x i8] }* @.str.155 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.156 to i8*), i8* bitcast ({ i64, [22 x i8] }* @.str.157 to i8*), i32 2, i8* bitcast ({ i64, [22 x i8] }* @.str.158 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.159 to i8*), i8* bitcast ({ i64, [22 x i8] }* @.str.160 to i8*), i32 2, i8* bitcast ({ i64, [22 x i8] }* @.str.161 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.162 to i8*), i8* bitcast ({ i64, [26 x i8] }* @.str.163 to i8*), i32 3, i8* bitcast ({ i64, [33 x i8] }* @.str.164 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.165 to i8*), i8* bitcast ({ i64, [31 x i8] }* @.str.166 to i8*), i32 2, i8* bitcast ({ i64, [27 x i8] }* @.str.167 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.168 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.169 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.170 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.171 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.172 to i8*), i32 2, i8* bitcast ({ i64, [11 x i8] }* @.str.173 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.174 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.175 to i8*), i32 2, i8* bitcast ({ i64, [13 x i8] }* @.str.176 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.177 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.178 to i8*), i32 3, i8* bitcast ({ i64, [21 x i8] }* @.str.179 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.180 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.181 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.182 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.183 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.184 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.185 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.186 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.187 to i8*), i32 3, i8* bitcast ({ i64, [25 x i8] }* @.str.188 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.189 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.190 to i8*), i32 3, i8* bitcast ({ i64, [17 x i8] }* @.str.191 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.192 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.193 to i8*), i32 3, i8* bitcast ({ i64, [33 x i8] }* @.str.194 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.195 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.196 to i8*), i32 3, i8* bitcast ({ i64, [37 x i8] }* @.str.197 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.198 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.199 to i8*), i32 2, i8* bitcast ({ i64, [15 x i8] }* @.str.200 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.201 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.202 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.203 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.204 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.205 to i8*), i32 3, i8* bitcast ({ i64, [23 x i8] }* @.str.206 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.207 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.208 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.209 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.210 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.211 to i8*), i32 2, i8* bitcast ({ i64, [18 x i8] }* @.str.212 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.213 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.214 to i8*), i32 2, i8* bitcast ({ i64, [21 x i8] }* @.str.215 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.216 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.217 to i8*), i32 2, i8* bitcast ({ i64, [18 x i8] }* @.str.218 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.219 to i8*), i8* bitcast ({ i64, [30 x i8] }* @.str.220 to i8*), i32 3, i8* bitcast ({ i64, [53 x i8] }* @.str.221 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.222 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.223 to i8*), i32 2, i8* bitcast ({ i64, [21 x i8] }* @.str.224 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.225 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.226 to i8*), i32 3, i8* bitcast ({ i64, [30 x i8] }* @.str.227 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.228 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.229 to i8*), i32 2, i8* bitcast ({ i64, [24 x i8] }* @.str.230 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.231 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.232 to i8*), i32 2, i8* bitcast ({ i64, [17 x i8] }* @.str.233 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.234 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.235 to i8*), i32 2, i8* bitcast ({ i64, [13 x i8] }* @.str.236 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.237 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.238 to i8*), i32 2, i8* bitcast ({ i64, [9 x i8] }* @.str.239 to i8*))
  ret void
}

define internal void @checkEnds(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.240 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.241 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.242 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.243 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.244 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.245 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.246 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.247 to i8*), i32 1, i8* bitcast ({ i64, [12 x i8] }* @.str.248 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.249 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.250 to i8*), i32 1, i8* bitcast ({ i64, [17 x i8] }* @.str.251 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.252 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.253 to i8*), i32 1, i8* bitcast ({ i64, [22 x i8] }* @.str.254 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.255 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.256 to i8*), i32 1, i8* bitcast ({ i64, [22 x i8] }* @.str.257 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.258 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.259 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.30 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.260 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.261 to i8*), i32 1, i8* bitcast ({ i64, [10 x i8] }* @.str.30 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.262 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.263 to i8*), i32 1, i8* bitcast ({ i64, [8 x i8] }* @.str.264 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.265 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.266 to i8*), i32 2, i8* bitcast ({ i64, [15 x i8] }* @.str.267 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.268 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.269 to i8*), i32 2, i8* bitcast ({ i64, [16 x i8] }* @.str.270 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.271 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.272 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.273 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.274 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.275 to i8*), i32 2, i8* bitcast ({ i64, [14 x i8] }* @.str.276 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.277 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.278 to i8*), i32 2, i8* bitcast ({ i64, [26 x i8] }* @.str.279 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.280 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.281 to i8*), i32 2, i8* bitcast ({ i64, [20 x i8] }* @.str.282 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.283 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.284 to i8*), i32 3, i8* bitcast ({ i64, [24 x i8] }* @.str.285 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.286 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.287 to i8*), i32 3, i8* bitcast ({ i64, [19 x i8] }* @.str.288 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.289 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.290 to i8*), i32 3, i8* bitcast ({ i64, [18 x i8] }* @.str.291 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.292 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.293 to i8*), i32 2, i8* bitcast ({ i64, [18 x i8] }* @.str.294 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.295 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.296 to i8*), i32 2, i8* bitcast ({ i64, [9 x i8] }* @.str.239 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.297 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.298 to i8*), i32 2, i8* bitcast ({ i64, [21 x i8] }* @.str.299 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.300 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.301 to i8*), i32 2, i8* bitcast ({ i64, [24 x i8] }* @.str.302 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.303 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.304 to i8*), i32 3, i8* bitcast ({ i64, [19 x i8] }* @.str.305 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.306 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.307 to i8*), i32 2, i8* bitcast ({ i64, [21 x i8] }* @.str.308 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.309 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.310 to i8*), i32 1, i8* bitcast ({ i64, [5 x i8] }* @.str.311 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.312 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.313 to i8*), i32 1, i8* bitcast ({ i64, [5 x i8] }* @.str.314 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.315 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.316 to i8*), i32 1, i8* bitcast ({ i64, [3 x i8] }* @.str.317 to i8*))
  ret void
}

define internal void @checkTemplates(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.318 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.319 to i8*), i32 5, i8* bitcast ({ i64, [64 x i8] }* @.str.320 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.321 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.322 to i8*), i32 2, i8* bitcast ({ i64, [11 x i8] }* @.str.323 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.324 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.325 to i8*), i32 2, i8* bitcast ({ i64, [9 x i8] }* @.str.326 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.327 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.328 to i8*), i32 4, i8* bitcast ({ i64, [30 x i8] }* @.str.329 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.330 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.331 to i8*), i32 3, i8* bitcast ({ i64, [23 x i8] }* @.str.332 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.333 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.334 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.335 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.336 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.337 to i8*), i32 2, i8* bitcast ({ i64, [10 x i8] }* @.str.338 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.339 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.340 to i8*), i32 2, i8* bitcast ({ i64, [19 x i8] }* @.str.341 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.342 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.343 to i8*), i32 2, i8* bitcast ({ i64, [18 x i8] }* @.str.344 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.345 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.346 to i8*), i32 2, i8* bitcast ({ i64, [12 x i8] }* @.str.347 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.348 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.349 to i8*), i32 2, i8* bitcast ({ i64, [19 x i8] }* @.str.350 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.351 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.352 to i8*), i32 3, i8* bitcast ({ i64, [28 x i8] }* @.str.353 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.354 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.355 to i8*), i32 2, i8* bitcast ({ i64, [17 x i8] }* @.str.356 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.357 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.358 to i8*), i32 2, i8* bitcast ({ i64, [17 x i8] }* @.str.359 to i8*))
  ret void
}

define internal void @checkBrackets(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.360 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.361 to i8*), i32 5, i8* bitcast ({ i64, [53 x i8] }* @.str.362 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.363 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.364 to i8*), i32 3, i8* bitcast ({ i64, [35 x i8] }* @.str.365 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.366 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.367 to i8*), i32 1, i8* bitcast ({ i64, [5 x i8] }* @.str.368 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.369 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.370 to i8*), i32 3, i8* bitcast ({ i64, [29 x i8] }* @.str.371 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.372 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.373 to i8*), i32 2, i8* bitcast ({ i64, [24 x i8] }* @.str.374 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.375 to i8*), i8* bitcast ({ i64, [31 x i8] }* @.str.376 to i8*), i32 2, i8* bitcast ({ i64, [38 x i8] }* @.str.377 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.378 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.379 to i8*), i32 2, i8* bitcast ({ i64, [20 x i8] }* @.str.380 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.381 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.382 to i8*), i32 2, i8* bitcast ({ i64, [26 x i8] }* @.str.383 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.384 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.385 to i8*), i32 1, i8* bitcast ({ i64, [17 x i8] }* @.str.386 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.387 to i8*), i8* bitcast ({ i64, [31 x i8] }* @.str.388 to i8*), i32 1, i8* bitcast ({ i64, [21 x i8] }* @.str.389 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.390 to i8*), i8* bitcast ({ i64, [34 x i8] }* @.str.391 to i8*), i32 2, i8* bitcast ({ i64, [39 x i8] }* @.str.392 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.393 to i8*), i8* bitcast ({ i64, [34 x i8] }* @.str.394 to i8*), i32 1, i8* bitcast ({ i64, [28 x i8] }* @.str.395 to i8*))
  ret void
}

define internal void @checkShrink(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %expander.addr = alloca %struct.Expander*, align 8
  %Expander.obj = alloca %struct.Expander, align 8
  %selection.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %brackets.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %many.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %deep.addr = alloca %struct.Expander*, align 8
  %Expander.obj.1 = alloca %struct.Expander, align 8
  %steps.addr = alloca i32, align 4
  %isFree.addr = alloca i1, align 1
  %i.addr.1 = alloca i32, align 4
  %marked.addr = alloca i64, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.396 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 72)
  %2 = bitcast i8* %1 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %2)
  store %struct.Highlighter* %2, %struct.Highlighter** %highlighter.addr, align 8
  %3 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = call i1 @nish.Highlighter.update(%struct.Highlighter* %3, %struct.TextBuffer* %4, i32 0, i32 10)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Expander.constructor(%struct.Expander* %Expander.obj, %struct.TextBuffer* %6, %struct.Highlighter* %7)
  store %struct.Expander* %Expander.obj, %struct.Expander** %expander.addr, align 8
  %8 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %8, align 4, !tbaa !17
  %9 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %9, align 4, !tbaa !18
  %10 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %10, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %selection.addr, align 8
  %11 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %11, i32 8, i32 7)
  %12 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %13 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %14 = call i1 @nish.Expander.shrink(%struct.Expander* %12, %struct.Selection* %13)
  %15 = xor i1 %14, true
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.397 to i8*), i1 %15)
  %17 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %18 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %19 = call i1 @nish.Expander.expand(%struct.Expander* %17, %struct.Selection* %18)
  %20 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.398 to i8*), i1 %19)
  %21 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %22 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %23 = call i1 @nish.Expander.shrink(%struct.Expander* %21, %struct.Selection* %22)
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.399 to i8*), i1 %23)
  %25 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %26 = getelementptr inbounds %struct.Selection, %struct.Selection* %25, i32 0, i32 0
  %27 = load i32, i32* %26, align 4, !tbaa !17
  %28 = icmp eq i32 %27, 8
  br i1 %28, label %land.rhs, label %land.end

land.rhs:
  %29 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %30 = getelementptr inbounds %struct.Selection, %struct.Selection* %29, i32 0, i32 1
  %31 = load i32, i32* %30, align 4, !tbaa !18
  %32 = icmp eq i32 %31, 7
  br label %land.end

land.end:
  %33 = phi i1 [ false, %entry ], [ %32, %land.rhs ]
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.400 to i8*), i1 %33)
  %35 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %36 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %37 = call i1 @nish.Expander.expand(%struct.Expander* %35, %struct.Selection* %36)
  %38 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %38, i32 0)
  %39 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %40 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %41 = call i1 @nish.Expander.shrink(%struct.Expander* %39, %struct.Selection* %40)
  %42 = xor i1 %41, true
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.401 to i8*), i1 %42)
  %44 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %45 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %46 = call i1 @nish.Expander.expand(%struct.Expander* %44, %struct.Selection* %45)
  br i1 %46, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %47 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %48 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %49 = call i1 @nish.Expander.shrink(%struct.Expander* %47, %struct.Selection* %48)
  br label %land.end.1

land.end.1:
  %50 = phi i1 [ false, %land.end ], [ %49, %land.rhs.1 ]
  %51 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.402 to i8*), i1 %50)
  %52 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %53 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %54 = call i1 @nish.Expander.shrink(%struct.Expander* %52, %struct.Selection* %53)
  %55 = xor i1 %54, true
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %57 = call i32 @nish.Selection.end(%struct.Selection* %56)
  %58 = icmp eq i32 %57, 0
  br label %land.end.2

land.end.2:
  %59 = phi i1 [ false, %land.end.1 ], [ %58, %land.rhs.2 ]
  %60 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.403 to i8*), i1 %59)
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %brackets.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %64 = load i32, i32* %i.addr, align 4
  %65 = icmp slt i32 %64, 161
  br i1 %65, label %for.body, label %for.end

for.body:
  %66 = load %struct.nish_array*, %struct.nish_array** %brackets.addr, align 8
  %67 = load i32, i32* %i.addr, align 4
  %68 = icmp slt i32 %67, 80
  br i1 %68, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %69 = load i32, i32* %i.addr, align 4
  %70 = icmp eq i32 %69, 80
  br i1 %70, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %71 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.405 to i8*), %cond.true.1 ], [ bitcast ({ i64, [2 x i8] }* @.str.406 to i8*), %cond.false.1 ]
  br label %cond.end

cond.end:
  %72 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.404 to i8*), %cond.true ], [ %71, %cond.end.1 ]
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  %76 = load i64, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %77 = icmp eq i64 %74, %76
  br i1 %77, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %66, i64 8)
  br label %push.store

push.store:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %80 = bitcast i8* %79 to i8**
  %81 = getelementptr inbounds i8*, i8** %80, i64 %74
  store i8* %72, i8** %81, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %82 = add i64 %74, 1
  store i64 %82, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = trunc i64 %82 to i32
  br label %for.inc

for.inc:
  %84 = load i32, i32* %i.addr, align 4
  %85 = add nsw i32 %84, 1
  store i32 %85, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %86 = load %struct.nish_array*, %struct.nish_array** %brackets.addr, align 8
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %90 = load i64, i64* %89, align 8
  %91 = sub i64 %88, 1
  %92 = mul i64 %90, %91
  %93 = icmp eq i64 %88, 0
  %94 = select i1 %93, i64 0, i64 %92
  store i64 %94, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %95 = load i64, i64* %join.at, align 8
  %96 = icmp ult i64 %95, %88
  br i1 %96, label %join.sum.body, label %join.copy

join.sum.body:
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %99 = bitcast i8* %98 to i8**
  %100 = getelementptr inbounds i8*, i8** %99, i64 %95
  %101 = load i8*, i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %102 = load i64, i64* %join.total, align 8
  %103 = bitcast i8* %101 to i64*
  %104 = load i64, i64* %103, align 8
  %105 = add i64 %102, %104
  store i64 %105, i64* %join.total, align 8
  %106 = add i64 %95, 1
  store i64 %106, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %107 = load i64, i64* %join.total, align 8
  %108 = icmp ugt i64 %107, 2147483647
  %109 = add i64 %107, 9
  %110 = select i1 %108, i64 4611686018427387904, i64 %109
  %111 = call i8* @nish_alloc_struct(i64 %110)
  %112 = bitcast i8* %111 to i64*
  store i64 %107, i64* %112, align 8
  %113 = getelementptr inbounds i8, i8* %111, i64 8
  store i8* %113, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %114 = load i64, i64* %join.at, align 8
  %115 = icmp ult i64 %114, %88
  br i1 %115, label %join.part, label %join.end

join.part:
  %116 = load i8*, i8** %join.p, align 8
  %117 = icmp eq i64 %114, 0
  %118 = select i1 %117, i64 0, i64 %90
  %119 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %116, i8* %119, i64 %118, i1 false)
  %120 = getelementptr inbounds i8, i8* %116, i64 %118
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %122 = load i8*, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %123 = bitcast i8* %122 to i8**
  %124 = getelementptr inbounds i8*, i8** %123, i64 %114
  %125 = load i8*, i8** %124, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %126 = bitcast i8* %125 to i64*
  %127 = load i64, i64* %126, align 8
  %128 = getelementptr inbounds i8, i8* %125, i64 8
  %129 = icmp eq i64 %127, 1
  br i1 %129, label %join.byte, label %join.bulk

join.byte:
  %130 = load i8, i8* %128, align 1
  store i8 %130, i8* %120, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %120, i8* %128, i64 %127, i1 false)
  br label %join.next

join.next:
  %131 = getelementptr inbounds i8, i8* %120, i64 %127
  store i8* %131, i8** %join.p, align 8
  %132 = add i64 %114, 1
  store i64 %132, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %133 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %133, align 1
  %134 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %111)
  store %struct.TextBuffer* %134, %struct.TextBuffer** %many.addr, align 8
  %135 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %136 = load %struct.TextBuffer*, %struct.TextBuffer** %many.addr, align 8
  %137 = call i1 @nish.Highlighter.update(%struct.Highlighter* %135, %struct.TextBuffer* %136, i32 0, i32 10)
  %138 = load %struct.TextBuffer*, %struct.TextBuffer** %many.addr, align 8
  %139 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Expander.constructor(%struct.Expander* %Expander.obj.1, %struct.TextBuffer* %138, %struct.Highlighter* %139)
  store %struct.Expander* %Expander.obj.1, %struct.Expander** %deep.addr, align 8
  %140 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %140, i32 80)
  store i32 0, i32* %steps.addr, align 4
  br label %while.cond

while.cond:
  %141 = load %struct.Expander*, %struct.Expander** %deep.addr, align 8
  %142 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %143 = call i1 @nish.Expander.expand(%struct.Expander* %141, %struct.Selection* %142)
  br i1 %143, label %while.body, label %while.end

while.body:
  %144 = load i32, i32* %steps.addr, align 4
  %145 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %144, i32 1)
  %146 = extractvalue { i32, i1 } %145, 0
  %147 = extractvalue { i32, i1 } %145, 1
  br i1 %147, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %146, i32* %steps.addr, align 4
  br label %while.cond

while.end:
  %148 = load i32, i32* %steps.addr, align 4
  %149 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.407 to i8*), i32 %148, i32 81)
  store i32 0, i32* %steps.addr, align 4
  br label %while.cond.1

while.cond.1:
  %150 = load %struct.Expander*, %struct.Expander** %deep.addr, align 8
  %151 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %152 = call i1 @nish.Expander.shrink(%struct.Expander* %150, %struct.Selection* %151)
  br i1 %152, label %while.body.1, label %while.end.1

while.body.1:
  %153 = load i32, i32* %steps.addr, align 4
  %154 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %153, i32 1)
  %155 = extractvalue { i32, i1 } %154, 0
  %156 = extractvalue { i32, i1 } %154, 1
  br i1 %156, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %155, i32* %steps.addr, align 4
  br label %while.cond.1

while.end.1:
  %157 = load i32, i32* %steps.addr, align 4
  %158 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.408 to i8*), i32 %157, i32 64)
  %159 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %160 = call i32 @nish.Selection.end(%struct.Selection* %159)
  %161 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %162 = call i32 @nish.Selection.start(%struct.Selection* %161)
  %163 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %160, i32 %162)
  %164 = extractvalue { i32, i1 } %163, 0
  %165 = extractvalue { i32, i1 } %163, 1
  br i1 %165, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %166 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.409 to i8*), i32 %164, i32 33)
  %167 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %167, i32 80)
  store i1 true, i1* %isFree.addr, align 1
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %168 = load i32, i32* %i.addr.1, align 4
  %169 = icmp slt i32 %168, 100
  br i1 %169, label %for.body.1, label %for.end.1

for.body.1:
  %170 = call i64 @nish_arena_mark()
  store i64 %170, i64* %marked.addr, align 8
  %171 = load %struct.Expander*, %struct.Expander** %deep.addr, align 8
  %172 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %173 = call i1 @nish.Expander.expand(%struct.Expander* %171, %struct.Selection* %172)
  %174 = load i32, i32* %i.addr.1, align 4
  %175 = srem i32 %174, 3
  %176 = icmp eq i32 %175, 2
  br i1 %176, label %if.then, label %if.end

if.then:
  %177 = load %struct.Expander*, %struct.Expander** %deep.addr, align 8
  %178 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %179 = call i1 @nish.Expander.shrink(%struct.Expander* %177, %struct.Selection* %178)
  br label %if.end

if.end:
  %180 = load i1, i1* %isFree.addr, align 1
  br i1 %180, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %181 = call i64 @nish_arena_mark()
  %182 = load i64, i64* %marked.addr, align 8
  %183 = icmp eq i64 %181, %182
  br label %land.end.3

land.end.3:
  %184 = phi i1 [ false, %if.end ], [ %183, %land.rhs.3 ]
  store i1 %184, i1* %isFree.addr, align 1
  br label %for.inc.1

for.inc.1:
  %185 = load i32, i32* %i.addr.1, align 4
  %186 = add nsw i32 %185, 1
  store i32 %186, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %187 = load i1, i1* %isFree.addr, align 1
  %188 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.410 to i8*), i1 %187)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %while.body ], [ 0, %while.body.1 ], [ 1, %while.end.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @checkFree(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 nocapture %name, i8* noundef nonnull noalias readonly align 8 %marked) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %expander.addr = alloca %struct.Expander*, align 8
  %Expander.obj = alloca %struct.Expander, align 8
  %selection.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %before.addr = alloca i64, align 8
  %steps.addr = alloca i32, align 4
  %isWhole.addr = alloca i1, align 1
  %isFree.addr = alloca i1, align 1
  %0 = call %struct.nish_array* @partsOf(i8* %marked)
  store %struct.nish_array* %0, %struct.nish_array** %parts.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %5 = load i64, i64* %4, align 8
  %6 = sub i64 %3, 1
  %7 = mul i64 %5, %6
  %8 = icmp eq i64 %3, 0
  %9 = select i1 %8, i64 0, i64 %7
  store i64 %9, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %10 = load i64, i64* %join.at, align 8
  %11 = icmp ult i64 %10, %3
  br i1 %11, label %join.sum.body, label %join.copy

join.sum.body:
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %14 = bitcast i8* %13 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 %10
  %16 = load i8*, i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = load i64, i64* %join.total, align 8
  %18 = bitcast i8* %16 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = add i64 %17, %19
  store i64 %20, i64* %join.total, align 8
  %21 = add i64 %10, 1
  store i64 %21, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %22 = load i64, i64* %join.total, align 8
  %23 = icmp ugt i64 %22, 2147483647
  %24 = add i64 %22, 9
  %25 = select i1 %23, i64 4611686018427387904, i64 %24
  %26 = call i8* @nish_alloc_struct(i64 %25)
  %27 = bitcast i8* %26 to i64*
  store i64 %22, i64* %27, align 8
  %28 = getelementptr inbounds i8, i8* %26, i64 8
  store i8* %28, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %29 = load i64, i64* %join.at, align 8
  %30 = icmp ult i64 %29, %3
  br i1 %30, label %join.part, label %join.end

join.part:
  %31 = load i8*, i8** %join.p, align 8
  %32 = icmp eq i64 %29, 0
  %33 = select i1 %32, i64 0, i64 %5
  %34 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %31, i8* %34, i64 %33, i1 false)
  %35 = getelementptr inbounds i8, i8* %31, i64 %33
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %29
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %41 = bitcast i8* %40 to i64*
  %42 = load i64, i64* %41, align 8
  %43 = getelementptr inbounds i8, i8* %40, i64 8
  %44 = icmp eq i64 %42, 1
  br i1 %44, label %join.byte, label %join.bulk

join.byte:
  %45 = load i8, i8* %43, align 1
  store i8 %45, i8* %35, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %35, i8* %43, i64 %42, i1 false)
  br label %join.next

join.next:
  %46 = getelementptr inbounds i8, i8* %35, i64 %42
  store i8* %46, i8** %join.p, align 8
  %47 = add i64 %29, 1
  store i64 %47, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %48 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %48, align 1
  %49 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %26)
  store %struct.TextBuffer* %49, %struct.TextBuffer** %buffer.addr, align 8
  %50 = call i8* @nish_alloc_struct(i64 72)
  %51 = bitcast i8* %50 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %51)
  store %struct.Highlighter* %51, %struct.Highlighter** %highlighter.addr, align 8
  %52 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %53 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %54 = call i1 @nish.Highlighter.update(%struct.Highlighter* %52, %struct.TextBuffer* %53, i32 0, i32 100)
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %56 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Expander.constructor(%struct.Expander* %Expander.obj, %struct.TextBuffer* %55, %struct.Highlighter* %56)
  store %struct.Expander* %Expander.obj, %struct.Expander** %expander.addr, align 8
  %57 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %57, align 4, !tbaa !17
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %58, align 4, !tbaa !18
  %59 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %59, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %selection.addr, align 8
  %60 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %61 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = icmp ult i64 0, %63
  br i1 %64, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %63)
  unreachable

bounds.ok:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %67 = bitcast i8* %66 to i8**
  %68 = getelementptr inbounds i8*, i8** %67, i64 0
  %69 = load i8*, i8** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %70 = bitcast i8* %69 to i64*
  %71 = load i64, i64* %70, align 8
  %72 = trunc i64 %71 to i32
  call void @nish.Selection.place(%struct.Selection* %60, i32 %72)
  %73 = call i64 @nish_arena_mark()
  store i64 %73, i64* %before.addr, align 8
  store i32 0, i32* %steps.addr, align 4
  br label %while.cond

while.cond:
  %74 = load i32, i32* %steps.addr, align 4
  %75 = icmp slt i32 %74, 100
  br i1 %75, label %land.rhs, label %land.end

land.rhs:
  %76 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %77 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %78 = call i1 @nish.Expander.expand(%struct.Expander* %76, %struct.Selection* %77)
  br label %land.end

land.end:
  %79 = phi i1 [ false, %while.cond ], [ %78, %land.rhs ]
  br i1 %79, label %while.body, label %while.end

while.body:
  %80 = load i32, i32* %steps.addr, align 4
  %81 = add nsw i32 %80, 1
  store i32 %81, i32* %steps.addr, align 4
  br label %while.cond

while.end:
  %82 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %83 = call i32 @nish.Selection.start(%struct.Selection* %82)
  %84 = icmp eq i32 %83, 0
  br i1 %84, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %85 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %86 = call i32 @nish.Selection.end(%struct.Selection* %85)
  %87 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %88 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %87)
  %89 = icmp eq i32 %86, %88
  br label %land.end.1

land.end.1:
  %90 = phi i1 [ false, %while.end ], [ %89, %land.rhs.1 ]
  store i1 %90, i1* %isWhole.addr, align 1
  br label %while.cond.1

while.cond.1:
  %91 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %92 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %93 = call i1 @nish.Expander.shrink(%struct.Expander* %91, %struct.Selection* %92)
  br i1 %93, label %while.body.1, label %while.end.1

while.body.1:
  br label %while.cond.1

while.end.1:
  %94 = call i64 @nish_arena_mark()
  %95 = load i64, i64* %before.addr, align 8
  %96 = icmp eq i64 %94, %95
  store i1 %96, i1* %isFree.addr, align 1
  %97 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [23 x i8] }* @.str.411 to i8*))
  %98 = load i1, i1* %isWhole.addr, align 1
  br i1 %98, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %99 = load i32, i32* %steps.addr, align 4
  %100 = icmp sgt i32 %99, 2
  br label %land.end.2

land.end.2:
  %101 = phi i1 [ false, %while.end.1 ], [ %100, %land.rhs.2 ]
  %102 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %97, i1 %101)
  %103 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [20 x i8] }* @.str.412 to i8*))
  %104 = load i1, i1* %isFree.addr, align 1
  %105 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %103, i1 %104)
  ret void
}

define internal void @checkArena(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.413 to i8*), i8* bitcast ({ i64, [31 x i8] }* @.str.414 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.415 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.416 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.417 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.418 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.419 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.420 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.421 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.422 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.219 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.423 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.424 to i8*), i8* bitcast ({ i64, [137 x i8] }* @.str.5 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.425 to i8*), i8* bitcast ({ i64, [26 x i8] }* @.str.426 to i8*))
  call void @checkFree(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.427 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.428 to i8*))
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @piecesOf() #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 38, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 38, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = call i8* @nish_alloc_struct(i64 304)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.404 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i8*, i8** %6, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.406 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8*, i8** %6, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.429 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i8*, i8** %6, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.430 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = getelementptr inbounds i8*, i8** %6, i64 4
  store i8* bitcast ({ i64, [2 x i8] }* @.str.431 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %12 = getelementptr inbounds i8*, i8** %6, i64 5
  store i8* bitcast ({ i64, [2 x i8] }* @.str.432 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i8*, i8** %6, i64 6
  store i8* bitcast ({ i64, [3 x i8] }* @.str.433 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %14 = getelementptr inbounds i8*, i8** %6, i64 7
  store i8* bitcast ({ i64, [2 x i8] }* @.str.434 to i8*), i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = getelementptr inbounds i8*, i8** %6, i64 8
  store i8* bitcast ({ i64, [2 x i8] }* @.str.435 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %16 = getelementptr inbounds i8*, i8** %6, i64 9
  store i8* bitcast ({ i64, [2 x i8] }* @.str.436 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = getelementptr inbounds i8*, i8** %6, i64 10
  store i8* bitcast ({ i64, [2 x i8] }* @.str.437 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %18 = getelementptr inbounds i8*, i8** %6, i64 11
  store i8* bitcast ({ i64, [2 x i8] }* @.str.438 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %19 = getelementptr inbounds i8*, i8** %6, i64 12
  store i8* bitcast ({ i64, [3 x i8] }* @.str.439 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = getelementptr inbounds i8*, i8** %6, i64 13
  store i8* bitcast ({ i64, [2 x i8] }* @.str.440 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %21 = getelementptr inbounds i8*, i8** %6, i64 14
  store i8* bitcast ({ i64, [4 x i8] }* @.str.441 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds i8*, i8** %6, i64 15
  store i8* bitcast ({ i64, [3 x i8] }* @.str.442 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = getelementptr inbounds i8*, i8** %6, i64 16
  store i8* bitcast ({ i64, [2 x i8] }* @.str.443 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %24 = getelementptr inbounds i8*, i8** %6, i64 17
  store i8* bitcast ({ i64, [2 x i8] }* @.str.444 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = getelementptr inbounds i8*, i8** %6, i64 18
  store i8* bitcast ({ i64, [3 x i8] }* @.str.445 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %26 = getelementptr inbounds i8*, i8** %6, i64 19
  store i8* bitcast ({ i64, [2 x i8] }* @.str.446 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = getelementptr inbounds i8*, i8** %6, i64 20
  store i8* bitcast ({ i64, [2 x i8] }* @.str.447 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %28 = getelementptr inbounds i8*, i8** %6, i64 21
  store i8* bitcast ({ i64, [2 x i8] }* @.str.448 to i8*), i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %29 = getelementptr inbounds i8*, i8** %6, i64 22
  store i8* bitcast ({ i64, [2 x i8] }* @.str.448 to i8*), i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %30 = getelementptr inbounds i8*, i8** %6, i64 23
  store i8* bitcast ({ i64, [3 x i8] }* @.str.449 to i8*), i8** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %31 = getelementptr inbounds i8*, i8** %6, i64 24
  store i8* bitcast ({ i64, [3 x i8] }* @.str.450 to i8*), i8** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %32 = getelementptr inbounds i8*, i8** %6, i64 25
  store i8* bitcast ({ i64, [4 x i8] }* @.str.451 to i8*), i8** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %33 = getelementptr inbounds i8*, i8** %6, i64 26
  store i8* bitcast ({ i64, [3 x i8] }* @.str.452 to i8*), i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %34 = getelementptr inbounds i8*, i8** %6, i64 27
  store i8* bitcast ({ i64, [2 x i8] }* @.str.405 to i8*), i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %35 = getelementptr inbounds i8*, i8** %6, i64 28
  store i8* bitcast ({ i64, [3 x i8] }* @.str.453 to i8*), i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %36 = getelementptr inbounds i8*, i8** %6, i64 29
  store i8* bitcast ({ i64, [3 x i8] }* @.str.454 to i8*), i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = getelementptr inbounds i8*, i8** %6, i64 30
  store i8* bitcast ({ i64, [5 x i8] }* @.str.455 to i8*), i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %38 = getelementptr inbounds i8*, i8** %6, i64 31
  store i8* bitcast ({ i64, [5 x i8] }* @.str.456 to i8*), i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %39 = getelementptr inbounds i8*, i8** %6, i64 32
  store i8* bitcast ({ i64, [4 x i8] }* @.str.457 to i8*), i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %40 = getelementptr inbounds i8*, i8** %6, i64 33
  store i8* bitcast ({ i64, [3 x i8] }* @.str.458 to i8*), i8** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %41 = getelementptr inbounds i8*, i8** %6, i64 34
  store i8* bitcast ({ i64, [3 x i8] }* @.str.459 to i8*), i8** %41, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %42 = getelementptr inbounds i8*, i8** %6, i64 35
  store i8* bitcast ({ i64, [3 x i8] }* @.str.460 to i8*), i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %43 = getelementptr inbounds i8*, i8** %6, i64 36
  store i8* bitcast ({ i64, [2 x i8] }* @.str.461 to i8*), i8** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = getelementptr inbounds i8*, i8** %6, i64 37
  store i8* bitcast ({ i64, [2 x i8] }* @.str.462 to i8*), i8** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  ret %struct.nish_array* %1
}

define internal void @checkRandom(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %pieces.addr = alloca %struct.nish_array*, align 8
  %state.addr = alloca i32, align 4
  %isLarger.addr = alloca i1, align 1
  %isBack.addr = alloca i1, align 1
  %isWhole.addr = alloca i1, align 1
  %steps.addr = alloca i32, align 4
  %round.addr = alloca i32, align 4
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %pick.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %expander.addr = alloca %struct.Expander*, align 8
  %Expander.obj = alloca %struct.Expander, align 8
  %selection.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %at.addr = alloca i32, align 4
  %start.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %taken.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = call %struct.nish_array* @piecesOf()
  store %struct.nish_array* %0, %struct.nish_array** %pieces.addr, align 8
  store i32 7, i32* %state.addr, align 4
  store i1 true, i1* %isLarger.addr, align 1
  store i1 true, i1* %isBack.addr, align 1
  store i1 true, i1* %isWhole.addr, align 1
  store i32 0, i32* %steps.addr, align 4
  store i32 0, i32* %round.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %round.addr, align 4
  %2 = icmp slt i32 %1, 400
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 60
  br i1 %7, label %for.body.1, label %for.end.1

for.body.1:
  %8 = load i32, i32* %state.addr, align 4
  %9 = mul i32 %8, 1664525
  %10 = add i32 %9, 1013904223
  store i32 %10, i32* %state.addr, align 4
  %11 = load i32, i32* %state.addr, align 4
  %12 = lshr i32 %11, 8
  %13 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  %17 = icmp eq i32 %16, 0
  br i1 %17, label %div.fail, label %div.ok

div.fail:
  call void @nish_panic_div(i1 zeroext %17)
  unreachable

div.ok:
  %18 = urem i32 %12, %16
  store i32 %18, i32* %pick.addr, align 4
  %19 = load i32, i32* %pick.addr, align 4
  %20 = icmp sge i32 %19, 0
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load i32, i32* %pick.addr, align 4
  %22 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = icmp slt i32 %21, %25
  br label %land.end

land.end:
  %27 = phi i1 [ false, %div.ok ], [ %26, %land.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  %28 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %29 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %30 = load i32, i32* %pick.addr, align 4
  %31 = sext i32 %30 to i64
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %31
  %36 = load i8*, i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = icmp eq i64 %38, %40
  br i1 %41, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %28, i64 8)
  br label %push.store

push.store:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %43 to i8**
  %45 = getelementptr inbounds i8*, i8** %44, i64 %38
  store i8* %36, i8** %45, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %46 = add i64 %38, 1
  store i64 %46, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = trunc i64 %46 to i32
  br label %if.end

if.end:
  br label %for.inc.1

for.inc.1:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %50 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %54 = load i64, i64* %53, align 8
  %55 = sub i64 %52, 1
  %56 = mul i64 %54, %55
  %57 = icmp eq i64 %52, 0
  %58 = select i1 %57, i64 0, i64 %56
  store i64 %58, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %59 = load i64, i64* %join.at, align 8
  %60 = icmp ult i64 %59, %52
  br i1 %60, label %join.sum.body, label %join.copy

join.sum.body:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 %59
  %65 = load i8*, i8** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %66 = load i64, i64* %join.total, align 8
  %67 = bitcast i8* %65 to i64*
  %68 = load i64, i64* %67, align 8
  %69 = add i64 %66, %68
  store i64 %69, i64* %join.total, align 8
  %70 = add i64 %59, 1
  store i64 %70, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %71 = load i64, i64* %join.total, align 8
  %72 = icmp ugt i64 %71, 2147483647
  %73 = add i64 %71, 9
  %74 = select i1 %72, i64 4611686018427387904, i64 %73
  %75 = call i8* @nish_alloc_struct(i64 %74)
  %76 = bitcast i8* %75 to i64*
  store i64 %71, i64* %76, align 8
  %77 = getelementptr inbounds i8, i8* %75, i64 8
  store i8* %77, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %78 = load i64, i64* %join.at, align 8
  %79 = icmp ult i64 %78, %52
  br i1 %79, label %join.part, label %join.end

join.part:
  %80 = load i8*, i8** %join.p, align 8
  %81 = icmp eq i64 %78, 0
  %82 = select i1 %81, i64 0, i64 %54
  %83 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %80, i8* %83, i64 %82, i1 false)
  %84 = getelementptr inbounds i8, i8* %80, i64 %82
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %87 = bitcast i8* %86 to i8**
  %88 = getelementptr inbounds i8*, i8** %87, i64 %78
  %89 = load i8*, i8** %88, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %90 = bitcast i8* %89 to i64*
  %91 = load i64, i64* %90, align 8
  %92 = getelementptr inbounds i8, i8* %89, i64 8
  %93 = icmp eq i64 %91, 1
  br i1 %93, label %join.byte, label %join.bulk

join.byte:
  %94 = load i8, i8* %92, align 1
  store i8 %94, i8* %84, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %84, i8* %92, i64 %91, i1 false)
  br label %join.next

join.next:
  %95 = getelementptr inbounds i8, i8* %84, i64 %91
  store i8* %95, i8** %join.p, align 8
  %96 = add i64 %78, 1
  store i64 %96, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %97 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %97, align 1
  %98 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %75)
  store %struct.TextBuffer* %98, %struct.TextBuffer** %buffer.addr, align 8
  %99 = call i8* @nish_alloc_struct(i64 72)
  %100 = bitcast i8* %99 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %100)
  store %struct.Highlighter* %100, %struct.Highlighter** %highlighter.addr, align 8
  %101 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %102 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %103 = call i1 @nish.Highlighter.update(%struct.Highlighter* %101, %struct.TextBuffer* %102, i32 0, i32 100)
  %104 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %105 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Expander.constructor(%struct.Expander* %Expander.obj, %struct.TextBuffer* %104, %struct.Highlighter* %105)
  store %struct.Expander* %Expander.obj, %struct.Expander** %expander.addr, align 8
  %106 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %106, align 4, !tbaa !17
  %107 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %107, align 4, !tbaa !18
  %108 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %108, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %selection.addr, align 8
  %109 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %110 = load i32, i32* %round.addr, align 4
  %111 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %112 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %111)
  %113 = icmp eq i32 %112, 0
  %114 = icmp eq i32 %110, -2147483648
  %115 = icmp eq i32 %112, -1
  %116 = and i1 %114, %115
  %117 = or i1 %113, %116
  br i1 %117, label %div.fail.1, label %div.ok.1

div.fail.1:
  call void @nish_panic_div(i1 zeroext %113)
  unreachable

div.ok.1:
  %118 = srem i32 %110, %112
  %119 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %109, i32 %118)
  store i32 %119, i32* %at.addr, align 4
  %120 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %121 = load i32, i32* %at.addr, align 4
  call void @nish.Selection.place(%struct.Selection* %120, i32 %121)
  %122 = load i32, i32* %at.addr, align 4
  store i32 %122, i32* %start.addr, align 4
  %123 = load i32, i32* %at.addr, align 4
  store i32 %123, i32* %end.addr, align 4
  store i32 0, i32* %taken.addr, align 4
  br label %while.cond

while.cond:
  %124 = load i32, i32* %taken.addr, align 4
  %125 = icmp slt i32 %124, 200
  br i1 %125, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %126 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %127 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %128 = call i1 @nish.Expander.expand(%struct.Expander* %126, %struct.Selection* %127)
  br label %land.end.1

land.end.1:
  %129 = phi i1 [ false, %while.cond ], [ %128, %land.rhs.1 ]
  br i1 %129, label %while.body, label %while.end

while.body:
  %130 = load i1, i1* %isLarger.addr, align 1
  br i1 %130, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %131 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %132 = call i32 @nish.Selection.start(%struct.Selection* %131)
  %133 = load i32, i32* %start.addr, align 4
  %134 = icmp sle i32 %132, %133
  br label %land.end.3

land.end.3:
  %135 = phi i1 [ false, %while.body ], [ %134, %land.rhs.3 ]
  br i1 %135, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %136 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %137 = call i32 @nish.Selection.end(%struct.Selection* %136)
  %138 = load i32, i32* %end.addr, align 4
  %139 = icmp sge i32 %137, %138
  br label %land.end.2

land.end.2:
  %140 = phi i1 [ false, %land.end.3 ], [ %139, %land.rhs.2 ]
  store i1 %140, i1* %isLarger.addr, align 1
  %141 = load i1, i1* %isLarger.addr, align 1
  br i1 %141, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %142 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %143 = call i32 @nish.Selection.end(%struct.Selection* %142)
  %144 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %145 = call i32 @nish.Selection.start(%struct.Selection* %144)
  %146 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %143, i32 %145)
  %147 = extractvalue { i32, i1 } %146, 0
  %148 = extractvalue { i32, i1 } %146, 1
  br i1 %148, label %ovf.fail, label %ovf.ok

ovf.ok:
  %149 = load i32, i32* %end.addr, align 4
  %150 = load i32, i32* %start.addr, align 4
  %151 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %149, i32 %150)
  %152 = extractvalue { i32, i1 } %151, 0
  %153 = extractvalue { i32, i1 } %151, 1
  br i1 %153, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %154 = icmp sgt i32 %147, %152
  br label %land.end.4

land.end.4:
  %155 = phi i1 [ false, %land.end.2 ], [ %154, %ovf.ok.1 ]
  store i1 %155, i1* %isLarger.addr, align 1
  %156 = load i1, i1* %isLarger.addr, align 1
  br i1 %156, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %157 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %158 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %159 = call i32 @nish.Selection.start(%struct.Selection* %158)
  %160 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %157, i32 %159)
  %161 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %162 = call i32 @nish.Selection.start(%struct.Selection* %161)
  %163 = icmp eq i32 %160, %162
  br label %land.end.5

land.end.5:
  %164 = phi i1 [ false, %land.end.4 ], [ %163, %land.rhs.5 ]
  store i1 %164, i1* %isLarger.addr, align 1
  %165 = load i1, i1* %isLarger.addr, align 1
  br i1 %165, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %166 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %167 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %168 = call i32 @nish.Selection.end(%struct.Selection* %167)
  %169 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %166, i32 %168)
  %170 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %171 = call i32 @nish.Selection.end(%struct.Selection* %170)
  %172 = icmp eq i32 %169, %171
  br label %land.end.6

land.end.6:
  %173 = phi i1 [ false, %land.end.5 ], [ %172, %land.rhs.6 ]
  store i1 %173, i1* %isLarger.addr, align 1
  %174 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %175 = call i32 @nish.Selection.start(%struct.Selection* %174)
  store i32 %175, i32* %start.addr, align 4
  %176 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %177 = call i32 @nish.Selection.end(%struct.Selection* %176)
  store i32 %177, i32* %end.addr, align 4
  %178 = load i32, i32* %taken.addr, align 4
  %179 = add nsw i32 %178, 1
  store i32 %179, i32* %taken.addr, align 4
  br label %while.cond

while.end:
  %180 = load i1, i1* %isWhole.addr, align 1
  br i1 %180, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %181 = load i32, i32* %start.addr, align 4
  %182 = icmp eq i32 %181, 0
  br label %land.end.8

land.end.8:
  %183 = phi i1 [ false, %while.end ], [ %182, %land.rhs.8 ]
  br i1 %183, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %184 = load i32, i32* %end.addr, align 4
  %185 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %186 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %185)
  %187 = icmp eq i32 %184, %186
  br label %land.end.7

land.end.7:
  %188 = phi i1 [ false, %land.end.8 ], [ %187, %land.rhs.7 ]
  store i1 %188, i1* %isWhole.addr, align 1
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.2

for.cond.2:
  %189 = load i32, i32* %i.addr.1, align 4
  %190 = load i32, i32* %taken.addr, align 4
  %191 = icmp slt i32 %189, %190
  br i1 %191, label %for.body.2, label %for.end.2

for.body.2:
  %192 = load %struct.Expander*, %struct.Expander** %expander.addr, align 8
  %193 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %194 = call i1 @nish.Expander.shrink(%struct.Expander* %192, %struct.Selection* %193)
  br i1 %194, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %195 = load i1, i1* %isBack.addr, align 1
  br label %land.end.9

land.end.9:
  %196 = phi i1 [ false, %for.body.2 ], [ %195, %land.rhs.9 ]
  store i1 %196, i1* %isBack.addr, align 1
  br label %for.inc.2

for.inc.2:
  %197 = load i32, i32* %i.addr.1, align 4
  %198 = add nsw i32 %197, 1
  store i32 %198, i32* %i.addr.1, align 4
  br label %for.cond.2

for.end.2:
  %199 = load i1, i1* %isBack.addr, align 1
  br i1 %199, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %200 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %201 = call i1 @nish.Selection.isEmpty(%struct.Selection* %200)
  br label %land.end.11

land.end.11:
  %202 = phi i1 [ false, %for.end.2 ], [ %201, %land.rhs.11 ]
  br i1 %202, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %203 = load %struct.Selection*, %struct.Selection** %selection.addr, align 8
  %204 = getelementptr inbounds %struct.Selection, %struct.Selection* %203, i32 0, i32 1
  %205 = load i32, i32* %204, align 4, !tbaa !18
  %206 = load i32, i32* %at.addr, align 4
  %207 = icmp eq i32 %205, %206
  br label %land.end.10

land.end.10:
  %208 = phi i1 [ false, %land.end.11 ], [ %207, %land.rhs.10 ]
  store i1 %208, i1* %isBack.addr, align 1
  %209 = load i32, i32* %steps.addr, align 4
  %210 = load i32, i32* %taken.addr, align 4
  %211 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %209, i32 %210)
  %212 = extractvalue { i32, i1 } %211, 0
  %213 = extractvalue { i32, i1 } %211, 1
  br i1 %213, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %212, i32* %steps.addr, align 4
  br label %for.inc

for.inc:
  %214 = load i32, i32* %round.addr, align 4
  %215 = add nsw i32 %214, 1
  store i32 %215, i32* %round.addr, align 4
  br label %for.cond

for.end:
  %216 = load i1, i1* %isLarger.addr, align 1
  %217 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.463 to i8*), i1 %216)
  %218 = load i1, i1* %isWhole.addr, align 1
  %219 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.464 to i8*), i1 %218)
  %220 = load i1, i1* %isBack.addr, align 1
  %221 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.465 to i8*), i1 %220)
  %222 = load i32, i32* %steps.addr, align 4
  %223 = icmp sgt i32 %222, 1000
  %224 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.466 to i8*), i1 %223)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 1, %land.rhs.4 ], [ 1, %ovf.ok ], [ 0, %land.end.10 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [24 x i8] }* @.str.467 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkFixture(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkWords(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkExpressions(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkEnds(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkTemplates(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkBrackets(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkShrink(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkArena(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRandom(%struct.Suite* %8)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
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
!10 = !{!9, !7, i64 0}
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"Selection", !15, i64 0, !15, i64 4, !15, i64 8}
!17 = !{!16, !15, i64 0}
!18 = !{!16, !15, i64 4}
!19 = !{!16, !15, i64 8}
!20 = !{!"element i32", !6, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
