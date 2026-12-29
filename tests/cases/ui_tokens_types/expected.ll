%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.TokenError = type { i8*, i8*, %struct.Error*, i8*, i8* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.$Theme.$TokenError = type { i1, %struct.Theme*, %struct.TokenError* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"0123456789abcdef\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"#\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"@\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" inset\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c" deprecated(\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" / \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" is read\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ui tokens\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a file of every type\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1708 x i8] } { i64 1707, [1708 x i8] c"{\0A  \22$description\22: \22ignored\22, \22$extensions\22: { \22tool\22: { \22a\22: [1] } },\0A  \22c\22: { \22$type\22: \22color\22,\0A    \22srgb\22: { \22$value\22: { \22colorSpace\22: \22srgb\22, \22components\22: [1, 0.5, \22none\22], \22alpha\22: 0.25 } },\0A    \22hsl\22: { \22$value\22: { \22colorSpace\22: \22hsl\22, \22components\22: [217, 91, 60] } },\0A    \22p3\22: { \22$value\22: { \22colorSpace\22: \22display-p3\22, \22components\22: [0.2, 0.4, 0.9], \22hex\22: \22#2563EB\22 } },\0A    \22h3\22: { \22$value\22: \22#f80\22 }, \22h6\22: { \22$value\22: \22#FF8800\22 }\0A  },\0A  \22d\22: { \22$type\22: \22dimension\22,\0A    \22px\22: { \22$value\22: { \22value\22: -3.5, \22unit\22: \22px\22 } }, \22rem\22: { \22$value\22: { \22value\22: 1.5, \22unit\22: \22rem\22 } },\0A    \22text\22: { \22$value\22: \2212px\22 }, \22textrem\22: { \22$value\22: \220.5rem\22 }\0A  },\0A  \22t\22: { \22$type\22: \22duration\22,\0A    \22ms\22: { \22$value\22: { \22value\22: 150, \22unit\22: \22ms\22 } }, \22s\22: { \22$value\22: { \22value\22: 0.5, \22unit\22: \22s\22 } },\0A    \22text\22: { \22$value\22: \22200ms\22 }\0A  },\0A  \22w\22: { \22$type\22: \22fontWeight\22, \22n\22: { \22$value\22: 650 }, \22name\22: { \22$value\22: \22semi-bold\22 }, \22black\22: { \22$value\22: \22extra-black\22 } },\0A  \22f\22: { \22$type\22: \22fontFamily\22, \22one\22: { \22$value\22: \22Inter\22 }, \22list\22: { \22$value\22: [\22Inter\22, \22sans-serif\22] } },\0A  \22n\22: { \22ratio\22: { \22$type\22: \22number\22, \22$value\22: 1.25e0 } },\0A  \22s\22: { \22$type\22: \22shadow\22,\0A    \22one\22: { \22$value\22: { \22color\22: \22#000\22, \22offsetX\22: \221px\22, \22offsetY\22: \222px\22, \22blur\22: \223px\22, \22spread\22: \224px\22 } },\0A    \22two\22: { \22$value\22: [\0A      { \22color\22: \22{c.srgb}\22, \22offsetX\22: \22{d.px}\22, \22offsetY\22: \222px\22, \22blur\22: \223px\22, \22spread\22: \224px\22, \22inset\22: true }, \22{s.one}\22 ] }\0A  },\0A  \22y\22: { \22body\22: { \22$type\22: \22typography\22, \22$value\22: { \22fontFamily\22: \22{f.list}\22, \22fontSize\22: \22{d.text}\22,\0A    \22fontWeight\22: \22{w.name}\22, \22letterSpacing\22: \220px\22, \22lineHeight\22: \22{n.ratio}\22 } } },\0A  \22e\22: { \22ease\22: { \22$type\22: \22cubicBezier\22, \22$value\22: [0, 0, 1, 1] } }\0A}\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"srgb, with alpha and none\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"c.srgb\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"#ff8000@0.25\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"hsl\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"c.hsl\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"#3c83f6@1\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"another space, by its hex\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"c.p3\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"#2563eb@1\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"three digits\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"c.h3\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"#ff8800@1\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"six digits in capitals\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"c.h6\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a dimension in px\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"d.px\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"-3.5\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a dimension in rem\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"d.rem\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"24\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a dimension as text\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"d.text\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"d.textrem\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"12 8\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"durations\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"t.ms\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"t.s\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"t.text\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"150 500 200\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"font weights\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"w.n\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"w.name\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"w.black\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"650 600 950\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"font families\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"f.one\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"f.list\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"Inter Inter|sans-serif\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a number\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"n.ratio\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"1.25\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a shadow\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"s.one\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"#000000@1 1,2 3 4\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"two layers\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"s.two\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"#ff8000@0.25 -3.5,2 3 4 inset / #000000@1 1,2 3 4\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text style\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"y.body\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"Inter|sans-serif 12 600 0 1.25\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a type nothing draws is left out\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"e.ease\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a file of groups and references\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [1299 x i8] } { i64 1298, [1299 x i8] c"{\0A  \22$type\22: \22number\22,\0A  \22root\22: { \22$value\22: 1 },\0A  \22g\22: { \22$type\22: \22color\22, \22$deprecated\22: \22use h\22,\0A    \22$root\22: { \22$value\22: \22#111111\22 },\0A    \22a\22: { \22$value\22: \22#222222\22 },\0A    \22deep\22: { \22b\22: { \22$value\22: \22#333333\22 }, \22own\22: { \22$type\22: \22number\22, \22$value\22: 7 } },\0A    \22kept\22: { \22$deprecated\22: false, \22$value\22: \22#444444\22 },\0A    \22plain\22: { \22$deprecated\22: true, \22$value\22: \22#555555\22 },\0A    \22size\22: { \22$value\22: \22{len.a}\22 }\0A  },\0A  \22len\22: { \22a\22: { \22$type\22: \22dimension\22, \22$value\22: \229px\22 } },\0A  \22chain\22: { \22one\22: { \22$value\22: \22{chain.two}\22 }, \22two\22: { \22$value\22: \22{chain.three}\22 }, \22three\22: { \22$value\22: \22{g.a}\22 } },\0A  \22ref\22: {\0A    \22whole\22: { \22$ref\22: \22#/g/a\22 },\0A    \22inner\22: { \22$value\22: { \22$ref\22: \22#/g/a/$value\22 } },\0A    \22token\22: { \22$ref\22: \22#/g/a/$value\22 },\0A    \22value\22: { \22$type\22: \22color\22, \22$value\22: { \22$ref\22: \22#/g/a/$value\22 } },\0A    \22part\22: { \22$value\22: { \22$ref\22: \22#/sh/x/$value/1/blur/value\22 } },\0A    \22slash~/name\22: { \22$value\22: 3 },\0A    \22escaped\22: { \22$value\22: { \22$ref\22: \22#/ref/slash~0~1name\22 } }\0A  },\0A  \22sh\22: { \22x\22: { \22$type\22: \22shadow\22, \22$value\22: [\22{sh.y}\22,\0A    { \22color\22: \22#000\22, \22offsetX\22: \220px\22, \22offsetY\22: \220px\22, \22blur\22: { \22value\22: 6, \22unit\22: \22px\22 }, \22spread\22: \220px\22 }] },\0A    \22y\22: { \22$type\22: \22shadow\22, \22$value\22: { \22color\22: \22#000\22, \22offsetX\22: \220px\22, \22offsetY\22: \220px\22, \22blur\22: \221px\22, \22spread\22: \220px\22 } } }\0A}\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a type from the top\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"root\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a type and a deprecation from a group\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"g.a\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"#222222@1 deprecated(use h)\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a token named $root\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"g.$root\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"#111111@1 deprecated(use h)\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"through a group with no type\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"g.deep.b\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"#333333@1 deprecated(use h)\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"its own type first\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"g.deep.own\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"7 deprecated(use h)\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"false undoes a deprecation\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"g.kept\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"#444444@1\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"true gives no reason\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"g.plain\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"#555555@1 deprecated()\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"the type of the token named, before the group\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"g.size\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"9 deprecated(use h)\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a chain of references\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"chain.one\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"#222222@1\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a pointer to a token\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ref.whole\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a pointer to a value\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ref.value\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the type of its token\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ref.inner\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"in the place of a token too\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ref.token\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a pointer to part of a value\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"ref.part\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"6\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a pointer with escapes\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"ref.escaped\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"3\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a path of nothing\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"ref.nothing\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a file deprecated as a whole\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"{ \22$type\22: \22number\22, \22$deprecated\22: \22use b.json\22, \22a\22: { \22$value\22: 1 } }\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a deprecation from the top\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"1 deprecated(use b.json)\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a file of Tokens Studio\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [2247 x i8] } { i64 2246, [2247 x i8] c"{\0A  \22radius\22: { \22$type\22: \22borderRadius\22, \22$value\22: \224\22 },\0A  \22edge\22: { \22$type\22: \22borderWidth\22, \22$value\22: \221px\22 },\0A  \22gap\22: { \22$type\22: \22spacing\22, \22$value\22: 16 },\0A  \22box\22: { \22$type\22: \22sizing\22, \22$value\22: \22-2.5\22 },\0A  \22size\22: { \22$type\22: \22fontSizes\22, \22$value\22: \221.5rem\22 },\0A  \22after\22: { \22$type\22: \22paragraphSpacing\22, \22$value\22: \223\22 },\0A  \22before\22: { \22$type\22: \22paragraphIndent\22, \22$value\22: \225\22 },\0A  \22family\22: { \22$type\22: \22fontFamilies\22, \22$value\22: \22Inter\22 },\0A  \22weight\22: {\0A    \22$type\22: \22fontWeights\22,\0A    \22text\22: { \22$value\22: \22650\22 }, \22semi\22: { \22$value\22: \22Semi Bold\22 }, \22extra\22: { \22$value\22: \22ExtraLight\22 },\0A    \22caps\22: { \22$value\22: \22Bold\22 }, \22ultra\22: { \22$value\22: \22ultra-black\22 }\0A  },\0A  \22line\22: { \22$type\22: \22lineHeights\22, \22share\22: { \22$value\22: \22150%\22 }, \22part\22: { \22$value\22: \2287.5%\22 } },\0A  \22times\22: { \22$type\22: \22number\22, \22$value\22: 1.25 }, \22same\22: { \22$type\22: \22number\22, \22$value\22: \22{times}\22 }, \22again\22: { \22$value\22: \22{same}\22 },\0A  \22faint\22: { \22$type\22: \22opacity\22, \22share\22: { \22$value\22: \2225%\22 }, \22text\22: { \22$value\22: \220.5\22 }, \22number\22: { \22$value\22: 1 } },\0A  \22tight\22: { \22$type\22: \22letterSpacing\22, \22$value\22: \22-10%\22 },\0A  \22drop\22: { \22$type\22: \22boxShadow\22, \22$value\22: [\0A    { \22color\22: \22#000000\22, \22x\22: \220\22, \22y\22: 2, \22blur\22: \224\22, \22spread\22: \220\22, \22type\22: \22dropShadow\22 },\0A    { \22color\22: \22#000000\22, \22x\22: \221\22, \22y\22: \221\22, \22blur\22: \220\22, \22spread\22: \220\22, \22type\22: \22innerShadow\22 }] },\0A  \22body\22: { \22$type\22: \22typography\22, \22$value\22: { \22fontFamily\22: \22{family}\22, \22fontWeight\22: \22Regular\22, \22fontSize\22: \2220\22,\0A    \22letterSpacing\22: \22{tight}\22, \22lineHeight\22: \22{line.share}\22, \22paragraphSpacing\22: \220\22, \22textCase\22: \22none\22 } },\0A  \22plain\22: { \22$type\22: \22typography\22, \22$value\22: { \22fontFamily\22: \22Inter\22, \22fontWeight\22: \22400\22, \22fontSize\22: \2220px\22,\0A    \22letterSpacing\22: \221px\22, \22lineHeight\22: 1.2 } },\0A  \22named\22: { \22$type\22: \22typography\22, \22$value\22: { \22fontFamily\22: \22Inter\22, \22fontWeight\22: \22400\22, \22fontSize\22: \2220px\22,\0A    \22letterSpacing\22: \221\22, \22lineHeight\22: \22{again}\22 } },\0A  \22undrawn\22: {\0A    \22a\22: { \22$type\22: \22text\22, \22$value\22: \22x\22 }, \22b\22: { \22$type\22: \22textCase\22, \22$value\22: \22x\22 },\0A    \22c\22: { \22$type\22: \22textDecoration\22, \22$value\22: \22x\22 }, \22d\22: { \22$type\22: \22composition\22, \22$value\22: { \22fill\22: \22x\22 } },\0A    \22e\22: { \22$type\22: \22asset\22, \22$value\22: \22x\22 }, \22f\22: { \22$type\22: \22boolean\22, \22$value\22: \22true\22 },\0A    \22g\22: { \22$type\22: \22other\22, \22$value\22: \22x\22 }\0A  }\0A}\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"its names of a length\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"radius\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"edge\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"gap\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"box\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"after\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"before\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"4 1 16 -2.5 24 3 5\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"its name of a family\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"family\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Inter\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"its weights\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"weight.text\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"weight.semi\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"weight.extra\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"weight.caps\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"weight.ultra\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"650 600 200 700 950\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"its line heights\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"line.share\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"line.part\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"1.5 0.875\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"its opacity\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"faint.share\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"faint.text\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"faint.number\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0.25 0.5 1\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"its shadow\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"drop\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"#000000@1 0,2 4 0 / #000000@1 1,1 0 0 inset\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"its text style, spaced by a share of the size\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"body\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"Inter 20 400 -2 1.5\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and by a length\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"Inter 20 400 1 1.2\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"and a line height that is a number token\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"named\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"Inter 20 400 1 1.25\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"its types nothing draws are left out\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"tight\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.a\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.b\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.c\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.d\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.e\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.f\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"undrawn.g\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"none none none none none none none none\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a file of every path\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [1801 x i8] } { i64 1800, [1801 x i8] c"{\0A  \22color\22: { \22$type\22: \22color\22, \22surface\22: { \22$value\22: \22#010101\22 }, \22surface-hover\22: { \22$value\22: \22#020202\22 },\0A    \22surface-pressed\22: { \22$value\22: \22#030303\22 }, \22on-surface\22: { \22$value\22: \22#040404\22 }, \22primary\22: { \22$value\22: \22#050505\22 },\0A    \22primary-hover\22: { \22$value\22: \22#060606\22 }, \22primary-pressed\22: { \22$value\22: \22#070707\22 }, \22on-primary\22: { \22$value\22: \22#080808\22 },\0A    \22border\22: { \22$value\22: \22#090909\22 }, \22border-hover\22: { \22$value\22: \22#0a0a0a\22 }, \22border-pressed\22: { \22$value\22: \22#0b0b0b\22 },\0A    \22focus\22: { \22$value\22: \22#0c0c0c\22 }, \22danger\22: { \22$value\22: \22#0d0d0d\22 }, \22danger-hover\22: { \22$value\22: \22#0e0e0e\22 },\0A    \22danger-pressed\22: { \22$value\22: \22#0f0f0f\22 } },\0A  \22space\22: { \22$type\22: \22dimension\22, \220\22: { \22$value\22: \221px\22 }, \228\22: { \22$value\22: \2248px\22 } },\0A  \22radius\22: { \22$type\22: \22dimension\22, \22sm\22: { \22$value\22: \222px\22 }, \22md\22: { \22$value\22: \223px\22 }, \22lg\22: { \22$value\22: \225px\22 } },\0A  \22shadow\22: { \22$type\22: \22shadow\22,\0A    \22sm\22: { \22$value\22: { \22color\22: \22#010101\22, \22offsetX\22: \220px\22, \22offsetY\22: \221px\22, \22blur\22: \221px\22, \22spread\22: \220px\22 } },\0A    \22md\22: { \22$value\22: { \22color\22: \22#020202\22, \22offsetX\22: \220px\22, \22offsetY\22: \222px\22, \22blur\22: \222px\22, \22spread\22: \220px\22 } },\0A    \22lg\22: { \22$value\22: { \22color\22: \22#030303\22, \22offsetX\22: \220px\22, \22offsetY\22: \223px\22, \22blur\22: \223px\22, \22spread\22: \220px\22 } } },\0A  \22font\22: { \22family\22: { \22$type\22: \22fontFamily\22, \22$value\22: [\22Inter\22, \22serif\22] },\0A    \22size\22: { \22$type\22: \22dimension\22, \22sm\22: { \22$value\22: \2211px\22 }, \22md\22: { \22$value\22: \2215px\22 }, \22lg\22: { \22$value\22: \2221px\22 } },\0A    \22weight\22: { \22$type\22: \22fontWeight\22, \22regular\22: { \22$value\22: 350 }, \22medium\22: { \22$value\22: 550 }, \22bold\22: { \22$value\22: 800 } },\0A    \22line-height\22: { \22$type\22: \22number\22, \22tight\22: { \22$value\22: 1.1 }, \22normal\22: { \22$value\22: 1.6 } } },\0A  \22duration\22: { \22$type\22: \22duration\22, \22fast\22: { \22$value\22: \2250ms\22 }, \22normal\22: { \22$value\22: \22150ms\22 }, \22slow\22: { \22$value\22: \221s\22 } }\0A}\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"the colours\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"1 2 3 4 5 6 7 8 9 10 11 12 13 14 15\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"the spaces\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"1 2 48\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"the radii\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"2 3 5\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"the shadows\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"#010101@1 0,1 1 0 #020202@1 0,2 2 0 #030303@1 0,3 3 0\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"the font\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"Inter|serif 11 15 21\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"the weights\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"350 550 800\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the line heights\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"1.1 1.6\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"the durations\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"50 150 1000\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #0
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #0
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #0
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #0
declare noundef align 8 %struct.ThemeToken* @nish.themeToken(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Suite.pass(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.fail(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare void @nish.Suite.skip(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.ok(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Suite.eqBool(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Suite.eqI32(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Suite.eqI64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i64 noundef, i64 noundef) #1
declare noundef zeroext i1 @nish.Suite.eqF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Suite.nearF64(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef, double noundef, double noundef) #1
declare noundef zeroext i1 @nish.Suite.eqStr(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.contains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture) #1
declare noundef zeroext i1 @nish.Suite.containsAll(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare noundef zeroext i1 @nish.Suite.eqLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare noundef i32 @nish.Suite.done(%struct.Suite* noundef nonnull readonly align 8 dereferenceable(32) nocapture) #1
declare void @nish.TokenError.constructor(%struct.TokenError* noundef nonnull noalias align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal noundef nonnull align 8 i8* @hex(i32 noundef %color) #0 {
entry:
  %digits.addr = alloca i8*, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %digit.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  store i8* bitcast ({ i64, [17 x i8] }* @.str.0 to i8*), i8** %digits.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  store i32 5, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp sge i32 %6, 0
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = mul nsw i32 %8, 4
  %10 = and i32 %9, 31
  %11 = ashr i32 %color, %10
  %12 = and i32 %11, 15
  store i32 %12, i32* %digit.addr, align 4
  %13 = load i32, i32* %digit.addr, align 4
  %14 = icmp sge i32 %13, 0
  br i1 %14, label %land.rhs, label %land.end

land.rhs:
  %15 = load i32, i32* %digit.addr, align 4
  %16 = load i8*, i8** %digits.addr, align 8
  %17 = bitcast i8* %16 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = trunc i64 %18 to i32
  %20 = icmp slt i32 %15, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %for.body ], [ %20, %land.rhs ]
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %23 = load i8*, i8** %digits.addr, align 8
  %24 = bitcast i8* %23 to i64*
  %25 = load i64, i64* %24, align 8
  %26 = load i32, i32* %digit.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = load i32, i32* %digit.addr, align 4
  %29 = add nsw i32 %28, 1
  %30 = sext i32 %29 to i64
  %31 = sub i64 %30, %27
  %32 = getelementptr inbounds i8, i8* %23, i64 8
  %33 = getelementptr inbounds i8, i8* %32, i64 %27
  %34 = call i8* @nish_str_new(i8* %33, i64 %31)
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = icmp eq i64 %36, %38
  br i1 %39, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %22, i64 8)
  br label %push.store

push.store:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = bitcast i8* %41 to i8**
  %43 = getelementptr inbounds i8*, i8** %42, i64 %36
  store i8* %34, i8** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = add i64 %36, 1
  store i64 %44, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = trunc i64 %44 to i32
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %46 = load i32, i32* %i.addr, align 4
  %47 = sub nsw i32 %46, 1
  store i32 %47, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %48 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*) to i64*
  %52 = load i64, i64* %51, align 8
  %53 = sub i64 %50, 1
  %54 = mul i64 %52, %53
  %55 = icmp eq i64 %50, 0
  %56 = select i1 %55, i64 0, i64 %54
  store i64 %56, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %57 = load i64, i64* %join.at, align 8
  %58 = icmp ult i64 %57, %50
  br i1 %58, label %join.sum.body, label %join.copy

join.sum.body:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %61 = bitcast i8* %60 to i8**
  %62 = getelementptr inbounds i8*, i8** %61, i64 %57
  %63 = load i8*, i8** %62, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %64 = load i64, i64* %join.total, align 8
  %65 = bitcast i8* %63 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = add i64 %64, %66
  store i64 %67, i64* %join.total, align 8
  %68 = add i64 %57, 1
  store i64 %68, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %69 = load i64, i64* %join.total, align 8
  %70 = icmp ugt i64 %69, 2147483647
  %71 = add i64 %69, 9
  %72 = select i1 %70, i64 4611686018427387904, i64 %71
  %73 = call i8* @nish_alloc_struct(i64 %72)
  %74 = bitcast i8* %73 to i64*
  store i64 %69, i64* %74, align 8
  %75 = getelementptr inbounds i8, i8* %73, i64 8
  store i8* %75, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %76 = load i64, i64* %join.at, align 8
  %77 = icmp ult i64 %76, %50
  br i1 %77, label %join.part, label %join.end

join.part:
  %78 = load i8*, i8** %join.p, align 8
  %79 = icmp eq i64 %76, 0
  %80 = select i1 %79, i64 0, i64 %52
  %81 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %78, i8* %81, i64 %80, i1 false)
  %82 = getelementptr inbounds i8, i8* %78, i64 %80
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %85 = bitcast i8* %84 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 %76
  %87 = load i8*, i8** %86, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = getelementptr inbounds i8, i8* %87, i64 8
  %91 = icmp eq i64 %89, 1
  br i1 %91, label %join.byte, label %join.bulk

join.byte:
  %92 = load i8, i8* %90, align 1
  store i8 %92, i8* %82, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %82, i8* %90, i64 %89, i1 false)
  br label %join.next

join.next:
  %93 = getelementptr inbounds i8, i8* %82, i64 %89
  store i8* %93, i8** %join.p, align 8
  %94 = add i64 %76, 1
  store i64 %94, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %95 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %95, align 1
  ret i8* %73
}

define internal noundef nonnull align 8 i8* @layer(%struct.Shadow* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #1 {
entry:
  %0 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 5
  %1 = load i32, i32* %0, align 4, !tbaa !19
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @hex(i32 %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %6 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 0
  %7 = load double, double* %6, align 8, !tbaa !20
  %8 = call i8* @nish_str_from_f64(double %7)
  %9 = call i8* @nish_str_concat(i8* %5, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %11 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 1
  %12 = load double, double* %11, align 8, !tbaa !21
  %13 = call i8* @nish_str_from_f64(double %12)
  %14 = call i8* @nish_str_concat(i8* %10, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %16 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 2
  %17 = load double, double* %16, align 8, !tbaa !22
  %18 = call i8* @nish_str_from_f64(double %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %21 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 3
  %22 = load double, double* %21, align 8, !tbaa !23
  %23 = call i8* @nish_str_from_f64(double %22)
  %24 = call i8* @nish_str_concat(i8* %20, i8* %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %26 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 4
  %27 = load double, double* %26, align 8, !tbaa !24
  %28 = call i8* @nish_str_from_f64(double %27)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  %30 = getelementptr inbounds %struct.Shadow, %struct.Shadow* %s, i32 0, i32 6
  %31 = load i1, i1* %30, align 1, !tbaa !25
  br i1 %31, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %32 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.false ]
  %33 = call i8* @nish_str_concat(i8* %29, i8* %32)
  ret i8* %33
}

define internal noundef nonnull align 8 i8* @show(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture %theme, i8* noundef nonnull noalias readonly align 8 %path) #1 {
entry:
  %token.addr = alloca %struct.ThemeToken*, align 8
  %old.addr = alloca i8*, align 8
  %style.addr = alloca %struct.Typography*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %join.total.2 = alloca i64, align 8
  %join.at.2 = alloca i64, align 8
  %join.p.2 = alloca i8*, align 8
  %0 = call %struct.ThemeToken* @nish.themeToken(%struct.Theme* %theme, i8* %path)
  store %struct.ThemeToken* %0, %struct.ThemeToken** %token.addr, align 8
  %1 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %2 = icmp eq %struct.ThemeToken* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*)

if.end:
  %3 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %4 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %3, i32 0, i32 8
  %5 = load i1, i1* %4, align 1, !tbaa !28
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %7 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %6, i32 0, i32 9
  %8 = load i8*, i8** %7, align 8, !tbaa !29
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i8* [ %10, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.false ]
  store i8* %11, i8** %old.addr, align 8
  %12 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %13 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %12, i32 0, i32 7
  %14 = load %struct.Typography*, %struct.Typography** %13, align 8, !tbaa !30
  store %struct.Typography* %14, %struct.Typography** %style.addr, align 8
  %15 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %16 = icmp ne %struct.Typography* %15, null
  br i1 %16, label %if.then.1, label %if.end.1

if.then.1:
  %17 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %18 = getelementptr inbounds %struct.Typography, %struct.Typography* %17, i32 0, i32 0
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !32
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*) to i64*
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
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %28
  %34 = load i8*, i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %52 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %49, i8* %52, i64 %51, i1 false)
  %53 = getelementptr inbounds i8, i8* %49, i64 %51
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %47
  %58 = load i8*, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %67 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %68 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %69 = getelementptr inbounds %struct.Typography, %struct.Typography* %68, i32 0, i32 1
  %70 = load double, double* %69, align 8, !tbaa !33
  %71 = call i8* @nish_str_from_f64(double %70)
  %72 = call i8* @nish_str_concat(i8* %67, i8* %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %74 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %75 = getelementptr inbounds %struct.Typography, %struct.Typography* %74, i32 0, i32 2
  %76 = load double, double* %75, align 8, !tbaa !34
  %77 = call i8* @nish_str_from_f64(double %76)
  %78 = call i8* @nish_str_concat(i8* %73, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %80 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %81 = getelementptr inbounds %struct.Typography, %struct.Typography* %80, i32 0, i32 3
  %82 = load double, double* %81, align 8, !tbaa !35
  %83 = call i8* @nish_str_from_f64(double %82)
  %84 = call i8* @nish_str_concat(i8* %79, i8* %83)
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %86 = load %struct.Typography*, %struct.Typography** %style.addr, align 8
  %87 = getelementptr inbounds %struct.Typography, %struct.Typography* %86, i32 0, i32 4
  %88 = load double, double* %87, align 8, !tbaa !36
  %89 = call i8* @nish_str_from_f64(double %88)
  %90 = call i8* @nish_str_concat(i8* %85, i8* %89)
  %91 = load i8*, i8** %old.addr, align 8
  %92 = call i8* @nish_str_concat(i8* %90, i8* %91)
  ret i8* %92

if.end.1:
  %93 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %94 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %93, i32 0, i32 1
  %95 = load i32, i32* %94, align 4, !tbaa !37
  %96 = icmp eq i32 %95, 0
  br i1 %96, label %if.then.2, label %if.end.2

if.then.2:
  %97 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %98 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %97, i32 0, i32 2
  %99 = load i32, i32* %98, align 4, !tbaa !38
  %100 = call i64 @nish_arena_mark()
  %101 = call i8* @hex(i32 %99)
  %102 = call i8* @nish_arena_keep(i64 %100, i8* %101)
  %103 = call i8* @nish_str_concat(i8* %102, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %104 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %105 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %104, i32 0, i32 3
  %106 = load double, double* %105, align 8, !tbaa !39
  %107 = call i8* @nish_str_from_f64(double %106)
  %108 = call i8* @nish_str_concat(i8* %103, i8* %107)
  %109 = load i8*, i8** %old.addr, align 8
  %110 = call i8* @nish_str_concat(i8* %108, i8* %109)
  ret i8* %110

if.end.2:
  %111 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %112 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %111, i32 0, i32 1
  %113 = load i32, i32* %112, align 4, !tbaa !37
  %114 = icmp eq i32 %113, 2
  br i1 %114, label %if.then.3, label %if.end.3

if.then.3:
  %115 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %116 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %115, i32 0, i32 5
  %117 = load %struct.nish_array*, %struct.nish_array** %116, align 8, !tbaa !40
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 0
  %119 = load i64, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %120 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*) to i64*
  %121 = load i64, i64* %120, align 8
  %122 = sub i64 %119, 1
  %123 = mul i64 %121, %122
  %124 = icmp eq i64 %119, 0
  %125 = select i1 %124, i64 0, i64 %123
  store i64 %125, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %126 = load i64, i64* %join.at.1, align 8
  %127 = icmp ult i64 %126, %119
  br i1 %127, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 2
  %129 = load i8*, i8** %128, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %130 = bitcast i8* %129 to i8**
  %131 = getelementptr inbounds i8*, i8** %130, i64 %126
  %132 = load i8*, i8** %131, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %133 = load i64, i64* %join.total.1, align 8
  %134 = bitcast i8* %132 to i64*
  %135 = load i64, i64* %134, align 8
  %136 = add i64 %133, %135
  store i64 %136, i64* %join.total.1, align 8
  %137 = add i64 %126, 1
  store i64 %137, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %138 = load i64, i64* %join.total.1, align 8
  %139 = icmp ugt i64 %138, 2147483647
  %140 = add i64 %138, 9
  %141 = select i1 %139, i64 4611686018427387904, i64 %140
  %142 = call i8* @nish_alloc_struct(i64 %141)
  %143 = bitcast i8* %142 to i64*
  store i64 %138, i64* %143, align 8
  %144 = getelementptr inbounds i8, i8* %142, i64 8
  store i8* %144, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %145 = load i64, i64* %join.at.1, align 8
  %146 = icmp ult i64 %145, %119
  br i1 %146, label %join.part.1, label %join.end.1

join.part.1:
  %147 = load i8*, i8** %join.p.1, align 8
  %148 = icmp eq i64 %145, 0
  %149 = select i1 %148, i64 0, i64 %121
  %150 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %147, i8* %150, i64 %149, i1 false)
  %151 = getelementptr inbounds i8, i8* %147, i64 %149
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 2
  %153 = load i8*, i8** %152, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %154 = bitcast i8* %153 to i8**
  %155 = getelementptr inbounds i8*, i8** %154, i64 %145
  %156 = load i8*, i8** %155, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %157 = bitcast i8* %156 to i64*
  %158 = load i64, i64* %157, align 8
  %159 = getelementptr inbounds i8, i8* %156, i64 8
  %160 = icmp eq i64 %158, 1
  br i1 %160, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %161 = load i8, i8* %159, align 1
  store i8 %161, i8* %151, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %151, i8* %159, i64 %158, i1 false)
  br label %join.next.1

join.next.1:
  %162 = getelementptr inbounds i8, i8* %151, i64 %158
  store i8* %162, i8** %join.p.1, align 8
  %163 = add i64 %145, 1
  store i64 %163, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %164 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %164, align 1
  %165 = load i8*, i8** %old.addr, align 8
  %166 = call i8* @nish_str_concat(i8* %142, i8* %165)
  ret i8* %166

if.end.3:
  %167 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %168 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %167, i32 0, i32 1
  %169 = load i32, i32* %168, align 4, !tbaa !37
  %170 = icmp eq i32 %169, 6
  br i1 %170, label %if.then.4, label %if.end.4

if.then.4:
  %171 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %172 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %171, i32 0, i32 6
  %173 = load %struct.nish_array*, %struct.nish_array** %172, align 8, !tbaa !41
  %174 = call %struct.nish_array* @nish.map$$Shadow$str$fn.11.show$arrow0(%struct.nish_array* %173)
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 0
  %176 = load i64, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %177 = bitcast i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*) to i64*
  %178 = load i64, i64* %177, align 8
  %179 = sub i64 %176, 1
  %180 = mul i64 %178, %179
  %181 = icmp eq i64 %176, 0
  %182 = select i1 %181, i64 0, i64 %180
  store i64 %182, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %183 = load i64, i64* %join.at.2, align 8
  %184 = icmp ult i64 %183, %176
  br i1 %184, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %185 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 2
  %186 = load i8*, i8** %185, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %187 = bitcast i8* %186 to i8**
  %188 = getelementptr inbounds i8*, i8** %187, i64 %183
  %189 = load i8*, i8** %188, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %190 = load i64, i64* %join.total.2, align 8
  %191 = bitcast i8* %189 to i64*
  %192 = load i64, i64* %191, align 8
  %193 = add i64 %190, %192
  store i64 %193, i64* %join.total.2, align 8
  %194 = add i64 %183, 1
  store i64 %194, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %195 = load i64, i64* %join.total.2, align 8
  %196 = icmp ugt i64 %195, 2147483647
  %197 = add i64 %195, 9
  %198 = select i1 %196, i64 4611686018427387904, i64 %197
  %199 = call i8* @nish_alloc_struct(i64 %198)
  %200 = bitcast i8* %199 to i64*
  store i64 %195, i64* %200, align 8
  %201 = getelementptr inbounds i8, i8* %199, i64 8
  store i8* %201, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %202 = load i64, i64* %join.at.2, align 8
  %203 = icmp ult i64 %202, %176
  br i1 %203, label %join.part.2, label %join.end.2

join.part.2:
  %204 = load i8*, i8** %join.p.2, align 8
  %205 = icmp eq i64 %202, 0
  %206 = select i1 %205, i64 0, i64 %178
  %207 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %204, i8* %207, i64 %206, i1 false)
  %208 = getelementptr inbounds i8, i8* %204, i64 %206
  %209 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 2
  %210 = load i8*, i8** %209, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %211 = bitcast i8* %210 to i8**
  %212 = getelementptr inbounds i8*, i8** %211, i64 %202
  %213 = load i8*, i8** %212, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %214 = bitcast i8* %213 to i64*
  %215 = load i64, i64* %214, align 8
  %216 = getelementptr inbounds i8, i8* %213, i64 8
  %217 = icmp eq i64 %215, 1
  br i1 %217, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %218 = load i8, i8* %216, align 1
  store i8 %218, i8* %208, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %208, i8* %216, i64 %215, i1 false)
  br label %join.next.2

join.next.2:
  %219 = getelementptr inbounds i8, i8* %208, i64 %215
  store i8* %219, i8** %join.p.2, align 8
  %220 = add i64 %202, 1
  store i64 %220, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %221 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %221, align 1
  %222 = load i8*, i8** %old.addr, align 8
  %223 = call i8* @nish_str_concat(i8* %199, i8* %222)
  ret i8* %223

if.end.4:
  %224 = load %struct.ThemeToken*, %struct.ThemeToken** %token.addr, align 8
  %225 = getelementptr inbounds %struct.ThemeToken, %struct.ThemeToken* %224, i32 0, i32 4
  %226 = load double, double* %225, align 8, !tbaa !42
  %227 = call i8* @nish_str_from_f64(double %226)
  %228 = load i8*, i8** %old.addr, align 8
  %229 = call i8* @nish_str_concat(i8* %227, i8* %228)
  ret i8* %229
}

define internal noundef nonnull align 8 i8* @each(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture %theme, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %paths) #1 {
entry:
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call %struct.nish_array* @nish.map$str$str$fn.11.each$arrow0(%struct.nish_array* %paths, %struct.Theme* %theme)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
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
  %33 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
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
  ret i8* %25
}

define internal noundef nonnull align 8 dereferenceable(184) %struct.Theme* @read$(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 nocapture %name, i8* noundef nonnull noalias readonly align 8 %json) #1 {
entry:
  %theme.addr = alloca %struct.nish_result.$Theme.$TokenError*, align 8
  %0 = call %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* %json)
  store %struct.nish_result.$Theme.$TokenError* %0, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [9 x i8] }* @.str.12 to i8*))
  %2 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %3 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %2, i32 0, i32 0
  %4 = load i1, i1* %3, align 1
  %5 = xor i1 %4, true
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 false)
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  %7 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %7, i32 0, i32 2
  %9 = load %struct.TokenError*, %struct.TokenError** %8, align 8
  %10 = getelementptr inbounds %struct.TokenError, %struct.TokenError* %9, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i8* [ %11, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.false ]
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %1, i8* %12, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*))
  %14 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 false)
  br i1 %18, label %cond.true.1, label %cond.false.1

cond.true.1:
  %19 = call i8* @nish_alloc_struct(i64 184)
  %20 = bitcast i8* %19 to %struct.Theme*
  call void @nish.Theme.constructor(%struct.Theme* %20)
  br label %cond.end.1

cond.false.1:
  %21 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %21, i32 0, i32 1
  %23 = load %struct.Theme*, %struct.Theme** %22, align 8
  br label %cond.end.1

cond.end.1:
  %24 = phi %struct.Theme* [ %20, %cond.true.1 ], [ %23, %cond.false.1 ]
  ret %struct.Theme* %24
}

define noundef i32 @nish_main() #1 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %types.addr = alloca %struct.Theme*, align 8
  %g.addr = alloca %struct.Theme*, align 8
  %old.addr = alloca %struct.Theme*, align 8
  %s.addr = alloca %struct.Theme*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [7 x i8*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i8*], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x i8*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [3 x i8*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x i8*], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x i8*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x i8*], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x i8*], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [8 x i8*], align 8
  %f.addr = alloca %struct.Theme*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [15 x i32], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [3 x %struct.nish_array*], align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %join.total.2 = alloca i64, align 8
  %join.at.2 = alloca i64, align 8
  %join.p.2 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [10 x i8] }* @.str.13 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %1 = call %struct.Theme* @read$(%struct.Suite* %0, i8* bitcast ({ i64, [21 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [1708 x i8] }* @.str.15 to i8*))
  store %struct.Theme* %1, %struct.Theme** %types.addr, align 8
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %3 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @show(%struct.Theme* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*))
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %2, i8* bitcast ({ i64, [26 x i8] }* @.str.16 to i8*), i8* %6, i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*))
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %9 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @show(%struct.Theme* %9, i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*))
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %8, i8* bitcast ({ i64, [4 x i8] }* @.str.19 to i8*), i8* %12, i8* bitcast ({ i64, [10 x i8] }* @.str.21 to i8*))
  %14 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %15 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @show(%struct.Theme* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.23 to i8*))
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %14, i8* bitcast ({ i64, [26 x i8] }* @.str.22 to i8*), i8* %18, i8* bitcast ({ i64, [10 x i8] }* @.str.24 to i8*))
  %20 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %21 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @show(%struct.Theme* %21, i8* bitcast ({ i64, [5 x i8] }* @.str.26 to i8*))
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %20, i8* bitcast ({ i64, [13 x i8] }* @.str.25 to i8*), i8* %24, i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*))
  %26 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %27 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @show(%struct.Theme* %27, i8* bitcast ({ i64, [5 x i8] }* @.str.29 to i8*))
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %26, i8* bitcast ({ i64, [23 x i8] }* @.str.28 to i8*), i8* %30, i8* bitcast ({ i64, [10 x i8] }* @.str.27 to i8*))
  %32 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %33 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @show(%struct.Theme* %33, i8* bitcast ({ i64, [5 x i8] }* @.str.31 to i8*))
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call i1 @nish.Suite.eqStr(%struct.Suite* %32, i8* bitcast ({ i64, [18 x i8] }* @.str.30 to i8*), i8* %36, i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*))
  %38 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %39 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @show(%struct.Theme* %39, i8* bitcast ({ i64, [6 x i8] }* @.str.34 to i8*))
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i1 @nish.Suite.eqStr(%struct.Suite* %38, i8* bitcast ({ i64, [19 x i8] }* @.str.33 to i8*), i8* %42, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %44 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %45 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @show(%struct.Theme* %45, i8* bitcast ({ i64, [7 x i8] }* @.str.37 to i8*))
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %50 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @show(%struct.Theme* %50, i8* bitcast ({ i64, [10 x i8] }* @.str.38 to i8*))
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  %54 = call i8* @nish_str_concat(i8* %49, i8* %53)
  %55 = call i1 @nish.Suite.eqStr(%struct.Suite* %44, i8* bitcast ({ i64, [20 x i8] }* @.str.36 to i8*), i8* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.39 to i8*))
  %56 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %57 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %58 = call i64 @nish_arena_mark()
  %59 = call i8* @show(%struct.Theme* %57, i8* bitcast ({ i64, [5 x i8] }* @.str.41 to i8*))
  %60 = call i8* @nish_arena_keep(i64 %58, i8* %59)
  %61 = call i8* @nish_str_concat(i8* %60, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %62 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %63 = call i64 @nish_arena_mark()
  %64 = call i8* @show(%struct.Theme* %62, i8* bitcast ({ i64, [4 x i8] }* @.str.42 to i8*))
  %65 = call i8* @nish_arena_keep(i64 %63, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %61, i8* %65)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %68 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @show(%struct.Theme* %68, i8* bitcast ({ i64, [7 x i8] }* @.str.43 to i8*))
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  %72 = call i8* @nish_str_concat(i8* %67, i8* %71)
  %73 = call i1 @nish.Suite.eqStr(%struct.Suite* %56, i8* bitcast ({ i64, [10 x i8] }* @.str.40 to i8*), i8* %72, i8* bitcast ({ i64, [12 x i8] }* @.str.44 to i8*))
  %74 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %75 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @show(%struct.Theme* %75, i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*))
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %80 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @show(%struct.Theme* %80, i8* bitcast ({ i64, [7 x i8] }* @.str.47 to i8*))
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  %84 = call i8* @nish_str_concat(i8* %79, i8* %83)
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %86 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @show(%struct.Theme* %86, i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*))
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  %90 = call i8* @nish_str_concat(i8* %85, i8* %89)
  %91 = call i1 @nish.Suite.eqStr(%struct.Suite* %74, i8* bitcast ({ i64, [13 x i8] }* @.str.45 to i8*), i8* %90, i8* bitcast ({ i64, [12 x i8] }* @.str.49 to i8*))
  %92 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %93 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @show(%struct.Theme* %93, i8* bitcast ({ i64, [6 x i8] }* @.str.51 to i8*))
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  %97 = call i8* @nish_str_concat(i8* %96, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %98 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @show(%struct.Theme* %98, i8* bitcast ({ i64, [7 x i8] }* @.str.52 to i8*))
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call i8* @nish_str_concat(i8* %97, i8* %101)
  %103 = call i1 @nish.Suite.eqStr(%struct.Suite* %92, i8* bitcast ({ i64, [14 x i8] }* @.str.50 to i8*), i8* %102, i8* bitcast ({ i64, [23 x i8] }* @.str.53 to i8*))
  %104 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %105 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @show(%struct.Theme* %105, i8* bitcast ({ i64, [8 x i8] }* @.str.55 to i8*))
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  %109 = call i1 @nish.Suite.eqStr(%struct.Suite* %104, i8* bitcast ({ i64, [9 x i8] }* @.str.54 to i8*), i8* %108, i8* bitcast ({ i64, [5 x i8] }* @.str.56 to i8*))
  %110 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %111 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %112 = call i64 @nish_arena_mark()
  %113 = call i8* @show(%struct.Theme* %111, i8* bitcast ({ i64, [6 x i8] }* @.str.58 to i8*))
  %114 = call i8* @nish_arena_keep(i64 %112, i8* %113)
  %115 = call i1 @nish.Suite.eqStr(%struct.Suite* %110, i8* bitcast ({ i64, [9 x i8] }* @.str.57 to i8*), i8* %114, i8* bitcast ({ i64, [18 x i8] }* @.str.59 to i8*))
  %116 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %117 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %118 = call i64 @nish_arena_mark()
  %119 = call i8* @show(%struct.Theme* %117, i8* bitcast ({ i64, [6 x i8] }* @.str.61 to i8*))
  %120 = call i8* @nish_arena_keep(i64 %118, i8* %119)
  %121 = call i1 @nish.Suite.eqStr(%struct.Suite* %116, i8* bitcast ({ i64, [11 x i8] }* @.str.60 to i8*), i8* %120, i8* bitcast ({ i64, [50 x i8] }* @.str.62 to i8*))
  %122 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %123 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %124 = call i64 @nish_arena_mark()
  %125 = call i8* @show(%struct.Theme* %123, i8* bitcast ({ i64, [7 x i8] }* @.str.64 to i8*))
  %126 = call i8* @nish_arena_keep(i64 %124, i8* %125)
  %127 = call i1 @nish.Suite.eqStr(%struct.Suite* %122, i8* bitcast ({ i64, [13 x i8] }* @.str.63 to i8*), i8* %126, i8* bitcast ({ i64, [31 x i8] }* @.str.65 to i8*))
  %128 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %129 = load %struct.Theme*, %struct.Theme** %types.addr, align 8
  %130 = call i64 @nish_arena_mark()
  %131 = call i8* @show(%struct.Theme* %129, i8* bitcast ({ i64, [7 x i8] }* @.str.67 to i8*))
  %132 = call i8* @nish_arena_keep(i64 %130, i8* %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %128, i8* bitcast ({ i64, [33 x i8] }* @.str.66 to i8*), i8* %132, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %134 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %135 = call %struct.Theme* @read$(%struct.Suite* %134, i8* bitcast ({ i64, [32 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [1299 x i8] }* @.str.69 to i8*))
  store %struct.Theme* %135, %struct.Theme** %g.addr, align 8
  %136 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %137 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %138 = call i64 @nish_arena_mark()
  %139 = call i8* @show(%struct.Theme* %137, i8* bitcast ({ i64, [5 x i8] }* @.str.71 to i8*))
  %140 = call i8* @nish_arena_keep(i64 %138, i8* %139)
  %141 = call i1 @nish.Suite.eqStr(%struct.Suite* %136, i8* bitcast ({ i64, [20 x i8] }* @.str.70 to i8*), i8* %140, i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*))
  %142 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %143 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %144 = call i64 @nish_arena_mark()
  %145 = call i8* @show(%struct.Theme* %143, i8* bitcast ({ i64, [4 x i8] }* @.str.74 to i8*))
  %146 = call i8* @nish_arena_keep(i64 %144, i8* %145)
  %147 = call i1 @nish.Suite.eqStr(%struct.Suite* %142, i8* bitcast ({ i64, [38 x i8] }* @.str.73 to i8*), i8* %146, i8* bitcast ({ i64, [28 x i8] }* @.str.75 to i8*))
  %148 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %149 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %150 = call i64 @nish_arena_mark()
  %151 = call i8* @show(%struct.Theme* %149, i8* bitcast ({ i64, [8 x i8] }* @.str.77 to i8*))
  %152 = call i8* @nish_arena_keep(i64 %150, i8* %151)
  %153 = call i1 @nish.Suite.eqStr(%struct.Suite* %148, i8* bitcast ({ i64, [20 x i8] }* @.str.76 to i8*), i8* %152, i8* bitcast ({ i64, [28 x i8] }* @.str.78 to i8*))
  %154 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %155 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %156 = call i64 @nish_arena_mark()
  %157 = call i8* @show(%struct.Theme* %155, i8* bitcast ({ i64, [9 x i8] }* @.str.80 to i8*))
  %158 = call i8* @nish_arena_keep(i64 %156, i8* %157)
  %159 = call i1 @nish.Suite.eqStr(%struct.Suite* %154, i8* bitcast ({ i64, [29 x i8] }* @.str.79 to i8*), i8* %158, i8* bitcast ({ i64, [28 x i8] }* @.str.81 to i8*))
  %160 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %161 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @show(%struct.Theme* %161, i8* bitcast ({ i64, [11 x i8] }* @.str.83 to i8*))
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  %165 = call i1 @nish.Suite.eqStr(%struct.Suite* %160, i8* bitcast ({ i64, [19 x i8] }* @.str.82 to i8*), i8* %164, i8* bitcast ({ i64, [20 x i8] }* @.str.84 to i8*))
  %166 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %167 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %168 = call i64 @nish_arena_mark()
  %169 = call i8* @show(%struct.Theme* %167, i8* bitcast ({ i64, [7 x i8] }* @.str.86 to i8*))
  %170 = call i8* @nish_arena_keep(i64 %168, i8* %169)
  %171 = call i1 @nish.Suite.eqStr(%struct.Suite* %166, i8* bitcast ({ i64, [27 x i8] }* @.str.85 to i8*), i8* %170, i8* bitcast ({ i64, [10 x i8] }* @.str.87 to i8*))
  %172 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %173 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %174 = call i64 @nish_arena_mark()
  %175 = call i8* @show(%struct.Theme* %173, i8* bitcast ({ i64, [8 x i8] }* @.str.89 to i8*))
  %176 = call i8* @nish_arena_keep(i64 %174, i8* %175)
  %177 = call i1 @nish.Suite.eqStr(%struct.Suite* %172, i8* bitcast ({ i64, [21 x i8] }* @.str.88 to i8*), i8* %176, i8* bitcast ({ i64, [23 x i8] }* @.str.90 to i8*))
  %178 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %179 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %180 = call i64 @nish_arena_mark()
  %181 = call i8* @show(%struct.Theme* %179, i8* bitcast ({ i64, [7 x i8] }* @.str.92 to i8*))
  %182 = call i8* @nish_arena_keep(i64 %180, i8* %181)
  %183 = call i1 @nish.Suite.eqStr(%struct.Suite* %178, i8* bitcast ({ i64, [46 x i8] }* @.str.91 to i8*), i8* %182, i8* bitcast ({ i64, [20 x i8] }* @.str.93 to i8*))
  %184 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %185 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %186 = call i64 @nish_arena_mark()
  %187 = call i8* @show(%struct.Theme* %185, i8* bitcast ({ i64, [10 x i8] }* @.str.95 to i8*))
  %188 = call i8* @nish_arena_keep(i64 %186, i8* %187)
  %189 = call i1 @nish.Suite.eqStr(%struct.Suite* %184, i8* bitcast ({ i64, [22 x i8] }* @.str.94 to i8*), i8* %188, i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*))
  %190 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %191 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %192 = call i64 @nish_arena_mark()
  %193 = call i8* @show(%struct.Theme* %191, i8* bitcast ({ i64, [10 x i8] }* @.str.98 to i8*))
  %194 = call i8* @nish_arena_keep(i64 %192, i8* %193)
  %195 = call i1 @nish.Suite.eqStr(%struct.Suite* %190, i8* bitcast ({ i64, [21 x i8] }* @.str.97 to i8*), i8* %194, i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*))
  %196 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %197 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %198 = call i64 @nish_arena_mark()
  %199 = call i8* @show(%struct.Theme* %197, i8* bitcast ({ i64, [10 x i8] }* @.str.100 to i8*))
  %200 = call i8* @nish_arena_keep(i64 %198, i8* %199)
  %201 = call i1 @nish.Suite.eqStr(%struct.Suite* %196, i8* bitcast ({ i64, [21 x i8] }* @.str.99 to i8*), i8* %200, i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*))
  %202 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %203 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %204 = call i64 @nish_arena_mark()
  %205 = call i8* @show(%struct.Theme* %203, i8* bitcast ({ i64, [10 x i8] }* @.str.102 to i8*))
  %206 = call i8* @nish_arena_keep(i64 %204, i8* %205)
  %207 = call i1 @nish.Suite.eqStr(%struct.Suite* %202, i8* bitcast ({ i64, [26 x i8] }* @.str.101 to i8*), i8* %206, i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*))
  %208 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %209 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %210 = call i64 @nish_arena_mark()
  %211 = call i8* @show(%struct.Theme* %209, i8* bitcast ({ i64, [10 x i8] }* @.str.104 to i8*))
  %212 = call i8* @nish_arena_keep(i64 %210, i8* %211)
  %213 = call i1 @nish.Suite.eqStr(%struct.Suite* %208, i8* bitcast ({ i64, [28 x i8] }* @.str.103 to i8*), i8* %212, i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*))
  %214 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %215 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %216 = call i64 @nish_arena_mark()
  %217 = call i8* @show(%struct.Theme* %215, i8* bitcast ({ i64, [9 x i8] }* @.str.106 to i8*))
  %218 = call i8* @nish_arena_keep(i64 %216, i8* %217)
  %219 = call i1 @nish.Suite.eqStr(%struct.Suite* %214, i8* bitcast ({ i64, [29 x i8] }* @.str.105 to i8*), i8* %218, i8* bitcast ({ i64, [2 x i8] }* @.str.107 to i8*))
  %220 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %221 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %222 = call i64 @nish_arena_mark()
  %223 = call i8* @show(%struct.Theme* %221, i8* bitcast ({ i64, [12 x i8] }* @.str.109 to i8*))
  %224 = call i8* @nish_arena_keep(i64 %222, i8* %223)
  %225 = call i1 @nish.Suite.eqStr(%struct.Suite* %220, i8* bitcast ({ i64, [23 x i8] }* @.str.108 to i8*), i8* %224, i8* bitcast ({ i64, [2 x i8] }* @.str.110 to i8*))
  %226 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %227 = load %struct.Theme*, %struct.Theme** %g.addr, align 8
  %228 = call i64 @nish_arena_mark()
  %229 = call i8* @show(%struct.Theme* %227, i8* bitcast ({ i64, [12 x i8] }* @.str.112 to i8*))
  %230 = call i8* @nish_arena_keep(i64 %228, i8* %229)
  %231 = call i1 @nish.Suite.eqStr(%struct.Suite* %226, i8* bitcast ({ i64, [18 x i8] }* @.str.111 to i8*), i8* %230, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %232 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %233 = call %struct.Theme* @read$(%struct.Suite* %232, i8* bitcast ({ i64, [29 x i8] }* @.str.113 to i8*), i8* bitcast ({ i64, [73 x i8] }* @.str.114 to i8*))
  store %struct.Theme* %233, %struct.Theme** %old.addr, align 8
  %234 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %235 = load %struct.Theme*, %struct.Theme** %old.addr, align 8
  %236 = call i64 @nish_arena_mark()
  %237 = call i8* @show(%struct.Theme* %235, i8* bitcast ({ i64, [2 x i8] }* @.str.116 to i8*))
  %238 = call i8* @nish_arena_keep(i64 %236, i8* %237)
  %239 = call i1 @nish.Suite.eqStr(%struct.Suite* %234, i8* bitcast ({ i64, [27 x i8] }* @.str.115 to i8*), i8* %238, i8* bitcast ({ i64, [25 x i8] }* @.str.117 to i8*))
  %240 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %241 = call %struct.Theme* @read$(%struct.Suite* %240, i8* bitcast ({ i64, [24 x i8] }* @.str.118 to i8*), i8* bitcast ({ i64, [2247 x i8] }* @.str.119 to i8*))
  store %struct.Theme* %241, %struct.Theme** %s.addr, align 8
  %242 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %243 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 7, i64* %244, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %245 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 7, i64* %245, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %246 = bitcast [7 x i8*]* %arr.data to i8*
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %246, i8** %247, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %248 = bitcast i8* %246 to i8**
  %249 = getelementptr inbounds i8*, i8** %248, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.121 to i8*), i8** %249, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %250 = getelementptr inbounds i8*, i8** %248, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.122 to i8*), i8** %250, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %251 = getelementptr inbounds i8*, i8** %248, i64 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.123 to i8*), i8** %251, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %252 = getelementptr inbounds i8*, i8** %248, i64 3
  store i8* bitcast ({ i64, [4 x i8] }* @.str.124 to i8*), i8** %252, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %253 = getelementptr inbounds i8*, i8** %248, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.125 to i8*), i8** %253, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %254 = getelementptr inbounds i8*, i8** %248, i64 5
  store i8* bitcast ({ i64, [6 x i8] }* @.str.126 to i8*), i8** %254, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %255 = getelementptr inbounds i8*, i8** %248, i64 6
  store i8* bitcast ({ i64, [7 x i8] }* @.str.127 to i8*), i8** %255, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %256 = call i64 @nish_arena_mark()
  %257 = call i8* @each(%struct.Theme* %243, %struct.nish_array* %arr.hdr)
  %258 = call i8* @nish_arena_keep(i64 %256, i8* %257)
  %259 = call i1 @nish.Suite.eqStr(%struct.Suite* %242, i8* bitcast ({ i64, [22 x i8] }* @.str.120 to i8*), i8* %258, i8* bitcast ({ i64, [19 x i8] }* @.str.128 to i8*))
  %260 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %261 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %262, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %263 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %263, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %264 = bitcast [1 x i8*]* %arr.data.1 to i8*
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %264, i8** %265, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %266 = bitcast i8* %264 to i8**
  %267 = getelementptr inbounds i8*, i8** %266, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.130 to i8*), i8** %267, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %268 = call i64 @nish_arena_mark()
  %269 = call i8* @each(%struct.Theme* %261, %struct.nish_array* %arr.hdr.1)
  %270 = call i8* @nish_arena_keep(i64 %268, i8* %269)
  %271 = call i1 @nish.Suite.eqStr(%struct.Suite* %260, i8* bitcast ({ i64, [21 x i8] }* @.str.129 to i8*), i8* %270, i8* bitcast ({ i64, [6 x i8] }* @.str.131 to i8*))
  %272 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %273 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %274, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %275 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %275, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %276 = bitcast [5 x i8*]* %arr.data.2 to i8*
  %277 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %276, i8** %277, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %278 = bitcast i8* %276 to i8**
  %279 = getelementptr inbounds i8*, i8** %278, i64 0
  store i8* bitcast ({ i64, [12 x i8] }* @.str.133 to i8*), i8** %279, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %280 = getelementptr inbounds i8*, i8** %278, i64 1
  store i8* bitcast ({ i64, [12 x i8] }* @.str.134 to i8*), i8** %280, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %281 = getelementptr inbounds i8*, i8** %278, i64 2
  store i8* bitcast ({ i64, [13 x i8] }* @.str.135 to i8*), i8** %281, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %282 = getelementptr inbounds i8*, i8** %278, i64 3
  store i8* bitcast ({ i64, [12 x i8] }* @.str.136 to i8*), i8** %282, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %283 = getelementptr inbounds i8*, i8** %278, i64 4
  store i8* bitcast ({ i64, [13 x i8] }* @.str.137 to i8*), i8** %283, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %284 = call i64 @nish_arena_mark()
  %285 = call i8* @each(%struct.Theme* %273, %struct.nish_array* %arr.hdr.2)
  %286 = call i8* @nish_arena_keep(i64 %284, i8* %285)
  %287 = call i1 @nish.Suite.eqStr(%struct.Suite* %272, i8* bitcast ({ i64, [12 x i8] }* @.str.132 to i8*), i8* %286, i8* bitcast ({ i64, [20 x i8] }* @.str.138 to i8*))
  %288 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %289 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %290 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %290, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %291 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %291, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %292 = bitcast [2 x i8*]* %arr.data.3 to i8*
  %293 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %292, i8** %293, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %294 = bitcast i8* %292 to i8**
  %295 = getelementptr inbounds i8*, i8** %294, i64 0
  store i8* bitcast ({ i64, [11 x i8] }* @.str.140 to i8*), i8** %295, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %296 = getelementptr inbounds i8*, i8** %294, i64 1
  store i8* bitcast ({ i64, [10 x i8] }* @.str.141 to i8*), i8** %296, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %297 = call i64 @nish_arena_mark()
  %298 = call i8* @each(%struct.Theme* %289, %struct.nish_array* %arr.hdr.3)
  %299 = call i8* @nish_arena_keep(i64 %297, i8* %298)
  %300 = call i1 @nish.Suite.eqStr(%struct.Suite* %288, i8* bitcast ({ i64, [17 x i8] }* @.str.139 to i8*), i8* %299, i8* bitcast ({ i64, [10 x i8] }* @.str.142 to i8*))
  %301 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %302 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %303 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 3, i64* %303, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %304 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 3, i64* %304, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %305 = bitcast [3 x i8*]* %arr.data.4 to i8*
  %306 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %305, i8** %306, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %307 = bitcast i8* %305 to i8**
  %308 = getelementptr inbounds i8*, i8** %307, i64 0
  store i8* bitcast ({ i64, [12 x i8] }* @.str.144 to i8*), i8** %308, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %309 = getelementptr inbounds i8*, i8** %307, i64 1
  store i8* bitcast ({ i64, [11 x i8] }* @.str.145 to i8*), i8** %309, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %310 = getelementptr inbounds i8*, i8** %307, i64 2
  store i8* bitcast ({ i64, [13 x i8] }* @.str.146 to i8*), i8** %310, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %311 = call i64 @nish_arena_mark()
  %312 = call i8* @each(%struct.Theme* %302, %struct.nish_array* %arr.hdr.4)
  %313 = call i8* @nish_arena_keep(i64 %311, i8* %312)
  %314 = call i1 @nish.Suite.eqStr(%struct.Suite* %301, i8* bitcast ({ i64, [12 x i8] }* @.str.143 to i8*), i8* %313, i8* bitcast ({ i64, [11 x i8] }* @.str.147 to i8*))
  %315 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %316 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 1, i64* %317, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %318 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 1, i64* %318, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %319 = bitcast [1 x i8*]* %arr.data.5 to i8*
  %320 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %319, i8** %320, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %321 = bitcast i8* %319 to i8**
  %322 = getelementptr inbounds i8*, i8** %321, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.149 to i8*), i8** %322, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %323 = call i64 @nish_arena_mark()
  %324 = call i8* @each(%struct.Theme* %316, %struct.nish_array* %arr.hdr.5)
  %325 = call i8* @nish_arena_keep(i64 %323, i8* %324)
  %326 = call i1 @nish.Suite.eqStr(%struct.Suite* %315, i8* bitcast ({ i64, [11 x i8] }* @.str.148 to i8*), i8* %325, i8* bitcast ({ i64, [44 x i8] }* @.str.150 to i8*))
  %327 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %328 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %329 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %329, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %330 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %330, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %331 = bitcast [1 x i8*]* %arr.data.6 to i8*
  %332 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %331, i8** %332, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %333 = bitcast i8* %331 to i8**
  %334 = getelementptr inbounds i8*, i8** %333, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.152 to i8*), i8** %334, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %335 = call i64 @nish_arena_mark()
  %336 = call i8* @each(%struct.Theme* %328, %struct.nish_array* %arr.hdr.6)
  %337 = call i8* @nish_arena_keep(i64 %335, i8* %336)
  %338 = call i1 @nish.Suite.eqStr(%struct.Suite* %327, i8* bitcast ({ i64, [46 x i8] }* @.str.151 to i8*), i8* %337, i8* bitcast ({ i64, [20 x i8] }* @.str.153 to i8*))
  %339 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %340 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %341 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %341, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %342 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %342, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %343 = bitcast [1 x i8*]* %arr.data.7 to i8*
  %344 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %343, i8** %344, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %345 = bitcast i8* %343 to i8**
  %346 = getelementptr inbounds i8*, i8** %345, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.155 to i8*), i8** %346, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %347 = call i64 @nish_arena_mark()
  %348 = call i8* @each(%struct.Theme* %340, %struct.nish_array* %arr.hdr.7)
  %349 = call i8* @nish_arena_keep(i64 %347, i8* %348)
  %350 = call i1 @nish.Suite.eqStr(%struct.Suite* %339, i8* bitcast ({ i64, [16 x i8] }* @.str.154 to i8*), i8* %349, i8* bitcast ({ i64, [19 x i8] }* @.str.156 to i8*))
  %351 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %352 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %353 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %353, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %354 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %354, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %355 = bitcast [1 x i8*]* %arr.data.8 to i8*
  %356 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %355, i8** %356, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %357 = bitcast i8* %355 to i8**
  %358 = getelementptr inbounds i8*, i8** %357, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.158 to i8*), i8** %358, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %359 = call i64 @nish_arena_mark()
  %360 = call i8* @each(%struct.Theme* %352, %struct.nish_array* %arr.hdr.8)
  %361 = call i8* @nish_arena_keep(i64 %359, i8* %360)
  %362 = call i1 @nish.Suite.eqStr(%struct.Suite* %351, i8* bitcast ({ i64, [41 x i8] }* @.str.157 to i8*), i8* %361, i8* bitcast ({ i64, [20 x i8] }* @.str.159 to i8*))
  %363 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %364 = load %struct.Theme*, %struct.Theme** %s.addr, align 8
  %365 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 8, i64* %365, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %366 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 8, i64* %366, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %367 = bitcast [8 x i8*]* %arr.data.9 to i8*
  %368 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %367, i8** %368, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %369 = bitcast i8* %367 to i8**
  %370 = getelementptr inbounds i8*, i8** %369, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.161 to i8*), i8** %370, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %371 = getelementptr inbounds i8*, i8** %369, i64 1
  store i8* bitcast ({ i64, [10 x i8] }* @.str.162 to i8*), i8** %371, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %372 = getelementptr inbounds i8*, i8** %369, i64 2
  store i8* bitcast ({ i64, [10 x i8] }* @.str.163 to i8*), i8** %372, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %373 = getelementptr inbounds i8*, i8** %369, i64 3
  store i8* bitcast ({ i64, [10 x i8] }* @.str.164 to i8*), i8** %373, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %374 = getelementptr inbounds i8*, i8** %369, i64 4
  store i8* bitcast ({ i64, [10 x i8] }* @.str.165 to i8*), i8** %374, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %375 = getelementptr inbounds i8*, i8** %369, i64 5
  store i8* bitcast ({ i64, [10 x i8] }* @.str.166 to i8*), i8** %375, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %376 = getelementptr inbounds i8*, i8** %369, i64 6
  store i8* bitcast ({ i64, [10 x i8] }* @.str.167 to i8*), i8** %376, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %377 = getelementptr inbounds i8*, i8** %369, i64 7
  store i8* bitcast ({ i64, [10 x i8] }* @.str.168 to i8*), i8** %377, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %378 = call i64 @nish_arena_mark()
  %379 = call i8* @each(%struct.Theme* %364, %struct.nish_array* %arr.hdr.9)
  %380 = call i8* @nish_arena_keep(i64 %378, i8* %379)
  %381 = call i1 @nish.Suite.eqStr(%struct.Suite* %363, i8* bitcast ({ i64, [37 x i8] }* @.str.160 to i8*), i8* %380, i8* bitcast ({ i64, [40 x i8] }* @.str.169 to i8*))
  %382 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %383 = call %struct.Theme* @read$(%struct.Suite* %382, i8* bitcast ({ i64, [21 x i8] }* @.str.170 to i8*), i8* bitcast ({ i64, [1801 x i8] }* @.str.171 to i8*))
  store %struct.Theme* %383, %struct.Theme** %f.addr, align 8
  %384 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %385 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %386 = getelementptr inbounds %struct.Theme, %struct.Theme* %385, i32 0, i32 0
  %387 = load i32, i32* %386, align 4, !tbaa !44
  %388 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %389 = getelementptr inbounds %struct.Theme, %struct.Theme* %388, i32 0, i32 1
  %390 = load i32, i32* %389, align 4, !tbaa !45
  %391 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %392 = getelementptr inbounds %struct.Theme, %struct.Theme* %391, i32 0, i32 2
  %393 = load i32, i32* %392, align 4, !tbaa !46
  %394 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %395 = getelementptr inbounds %struct.Theme, %struct.Theme* %394, i32 0, i32 3
  %396 = load i32, i32* %395, align 4, !tbaa !47
  %397 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %398 = getelementptr inbounds %struct.Theme, %struct.Theme* %397, i32 0, i32 4
  %399 = load i32, i32* %398, align 4, !tbaa !48
  %400 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %401 = getelementptr inbounds %struct.Theme, %struct.Theme* %400, i32 0, i32 5
  %402 = load i32, i32* %401, align 4, !tbaa !49
  %403 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %404 = getelementptr inbounds %struct.Theme, %struct.Theme* %403, i32 0, i32 6
  %405 = load i32, i32* %404, align 4, !tbaa !50
  %406 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %407 = getelementptr inbounds %struct.Theme, %struct.Theme* %406, i32 0, i32 7
  %408 = load i32, i32* %407, align 4, !tbaa !51
  %409 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %410 = getelementptr inbounds %struct.Theme, %struct.Theme* %409, i32 0, i32 8
  %411 = load i32, i32* %410, align 4, !tbaa !52
  %412 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %413 = getelementptr inbounds %struct.Theme, %struct.Theme* %412, i32 0, i32 9
  %414 = load i32, i32* %413, align 4, !tbaa !53
  %415 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %416 = getelementptr inbounds %struct.Theme, %struct.Theme* %415, i32 0, i32 10
  %417 = load i32, i32* %416, align 4, !tbaa !54
  %418 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %419 = getelementptr inbounds %struct.Theme, %struct.Theme* %418, i32 0, i32 11
  %420 = load i32, i32* %419, align 4, !tbaa !55
  %421 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %422 = getelementptr inbounds %struct.Theme, %struct.Theme* %421, i32 0, i32 12
  %423 = load i32, i32* %422, align 4, !tbaa !56
  %424 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %425 = getelementptr inbounds %struct.Theme, %struct.Theme* %424, i32 0, i32 13
  %426 = load i32, i32* %425, align 4, !tbaa !57
  %427 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %428 = getelementptr inbounds %struct.Theme, %struct.Theme* %427, i32 0, i32 14
  %429 = load i32, i32* %428, align 4, !tbaa !58
  %430 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 15, i64* %430, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %431 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 15, i64* %431, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %432 = bitcast [15 x i32]* %arr.data.10 to i8*
  %433 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %432, i8** %433, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %434 = bitcast i8* %432 to i32*
  %435 = getelementptr inbounds i32, i32* %434, i64 0
  store i32 %387, i32* %435, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %436 = getelementptr inbounds i32, i32* %434, i64 1
  store i32 %390, i32* %436, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %437 = getelementptr inbounds i32, i32* %434, i64 2
  store i32 %393, i32* %437, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %438 = getelementptr inbounds i32, i32* %434, i64 3
  store i32 %396, i32* %438, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %439 = getelementptr inbounds i32, i32* %434, i64 4
  store i32 %399, i32* %439, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %440 = getelementptr inbounds i32, i32* %434, i64 5
  store i32 %402, i32* %440, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %441 = getelementptr inbounds i32, i32* %434, i64 6
  store i32 %405, i32* %441, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %442 = getelementptr inbounds i32, i32* %434, i64 7
  store i32 %408, i32* %442, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %443 = getelementptr inbounds i32, i32* %434, i64 8
  store i32 %411, i32* %443, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %444 = getelementptr inbounds i32, i32* %434, i64 9
  store i32 %414, i32* %444, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %445 = getelementptr inbounds i32, i32* %434, i64 10
  store i32 %417, i32* %445, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %446 = getelementptr inbounds i32, i32* %434, i64 11
  store i32 %420, i32* %446, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %447 = getelementptr inbounds i32, i32* %434, i64 12
  store i32 %423, i32* %447, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %448 = getelementptr inbounds i32, i32* %434, i64 13
  store i32 %426, i32* %448, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %449 = getelementptr inbounds i32, i32* %434, i64 14
  store i32 %429, i32* %449, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %450 = call %struct.nish_array* @nish.map$i32$str$fn.16.nish_main$arrow0(%struct.nish_array* %arr.hdr.10)
  %451 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %450, i64 0, i32 0
  %452 = load i64, i64* %451, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %453 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %454 = load i64, i64* %453, align 8
  %455 = sub i64 %452, 1
  %456 = mul i64 %454, %455
  %457 = icmp eq i64 %452, 0
  %458 = select i1 %457, i64 0, i64 %456
  store i64 %458, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %459 = load i64, i64* %join.at, align 8
  %460 = icmp ult i64 %459, %452
  br i1 %460, label %join.sum.body, label %join.copy

join.sum.body:
  %461 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %450, i64 0, i32 2
  %462 = load i8*, i8** %461, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %463 = bitcast i8* %462 to i8**
  %464 = getelementptr inbounds i8*, i8** %463, i64 %459
  %465 = load i8*, i8** %464, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %466 = load i64, i64* %join.total, align 8
  %467 = bitcast i8* %465 to i64*
  %468 = load i64, i64* %467, align 8
  %469 = add i64 %466, %468
  store i64 %469, i64* %join.total, align 8
  %470 = add i64 %459, 1
  store i64 %470, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %471 = load i64, i64* %join.total, align 8
  %472 = icmp ugt i64 %471, 2147483647
  %473 = add i64 %471, 9
  %474 = select i1 %472, i64 4611686018427387904, i64 %473
  %475 = call i8* @nish_alloc_struct(i64 %474)
  %476 = bitcast i8* %475 to i64*
  store i64 %471, i64* %476, align 8
  %477 = getelementptr inbounds i8, i8* %475, i64 8
  store i8* %477, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %478 = load i64, i64* %join.at, align 8
  %479 = icmp ult i64 %478, %452
  br i1 %479, label %join.part, label %join.end

join.part:
  %480 = load i8*, i8** %join.p, align 8
  %481 = icmp eq i64 %478, 0
  %482 = select i1 %481, i64 0, i64 %454
  %483 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %480, i8* %483, i64 %482, i1 false)
  %484 = getelementptr inbounds i8, i8* %480, i64 %482
  %485 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %450, i64 0, i32 2
  %486 = load i8*, i8** %485, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %487 = bitcast i8* %486 to i8**
  %488 = getelementptr inbounds i8*, i8** %487, i64 %478
  %489 = load i8*, i8** %488, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %490 = bitcast i8* %489 to i64*
  %491 = load i64, i64* %490, align 8
  %492 = getelementptr inbounds i8, i8* %489, i64 8
  %493 = icmp eq i64 %491, 1
  br i1 %493, label %join.byte, label %join.bulk

join.byte:
  %494 = load i8, i8* %492, align 1
  store i8 %494, i8* %484, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %484, i8* %492, i64 %491, i1 false)
  br label %join.next

join.next:
  %495 = getelementptr inbounds i8, i8* %484, i64 %491
  store i8* %495, i8** %join.p, align 8
  %496 = add i64 %478, 1
  store i64 %496, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %497 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %497, align 1
  %498 = call i1 @nish.Suite.eqStr(%struct.Suite* %384, i8* bitcast ({ i64, [12 x i8] }* @.str.172 to i8*), i8* %475, i8* bitcast ({ i64, [36 x i8] }* @.str.173 to i8*))
  %499 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %500 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %501 = call i32 @nish.Theme.spacing(%struct.Theme* %500, i32 0)
  %502 = call i8* @nish_str_from_i32(i32 %501)
  %503 = call i8* @nish_str_concat(i8* %502, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %504 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %505 = call i32 @nish.Theme.spacing(%struct.Theme* %504, i32 1)
  %506 = call i8* @nish_str_from_i32(i32 %505)
  %507 = call i8* @nish_str_concat(i8* %503, i8* %506)
  %508 = call i8* @nish_str_concat(i8* %507, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %509 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %510 = call i32 @nish.Theme.spacing(%struct.Theme* %509, i32 8)
  %511 = call i8* @nish_str_from_i32(i32 %510)
  %512 = call i8* @nish_str_concat(i8* %508, i8* %511)
  %513 = call i1 @nish.Suite.eqStr(%struct.Suite* %499, i8* bitcast ({ i64, [11 x i8] }* @.str.174 to i8*), i8* %512, i8* bitcast ({ i64, [7 x i8] }* @.str.175 to i8*))
  %514 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %515 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %516 = getelementptr inbounds %struct.Theme, %struct.Theme* %515, i32 0, i32 15
  %517 = load i32, i32* %516, align 4, !tbaa !61
  %518 = call i8* @nish_str_from_i32(i32 %517)
  %519 = call i8* @nish_str_concat(i8* %518, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %520 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %521 = getelementptr inbounds %struct.Theme, %struct.Theme* %520, i32 0, i32 16
  %522 = load i32, i32* %521, align 4, !tbaa !62
  %523 = call i8* @nish_str_from_i32(i32 %522)
  %524 = call i8* @nish_str_concat(i8* %519, i8* %523)
  %525 = call i8* @nish_str_concat(i8* %524, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %526 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %527 = getelementptr inbounds %struct.Theme, %struct.Theme* %526, i32 0, i32 17
  %528 = load i32, i32* %527, align 4, !tbaa !63
  %529 = call i8* @nish_str_from_i32(i32 %528)
  %530 = call i8* @nish_str_concat(i8* %525, i8* %529)
  %531 = call i1 @nish.Suite.eqStr(%struct.Suite* %514, i8* bitcast ({ i64, [10 x i8] }* @.str.176 to i8*), i8* %530, i8* bitcast ({ i64, [6 x i8] }* @.str.177 to i8*))
  %532 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %533 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %534 = getelementptr inbounds %struct.Theme, %struct.Theme* %533, i32 0, i32 19
  %535 = load %struct.nish_array*, %struct.nish_array** %534, align 8, !tbaa !64
  %536 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %537 = getelementptr inbounds %struct.Theme, %struct.Theme* %536, i32 0, i32 20
  %538 = load %struct.nish_array*, %struct.nish_array** %537, align 8, !tbaa !65
  %539 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %540 = getelementptr inbounds %struct.Theme, %struct.Theme* %539, i32 0, i32 21
  %541 = load %struct.nish_array*, %struct.nish_array** %540, align 8, !tbaa !66
  %542 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 3, i64* %542, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %543 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 3, i64* %543, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %544 = bitcast [3 x %struct.nish_array*]* %arr.data.11 to i8*
  %545 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %544, i8** %545, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %546 = bitcast i8* %544 to %struct.nish_array**
  %547 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %546, i64 0
  store %struct.nish_array* %535, %struct.nish_array** %547, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %548 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %546, i64 1
  store %struct.nish_array* %538, %struct.nish_array** %548, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %549 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %546, i64 2
  store %struct.nish_array* %541, %struct.nish_array** %549, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %550 = call %struct.nish_array* @nish.map$arr.$Shadow$str$fn.16.nish_main$arrow1(%struct.nish_array* %arr.hdr.11)
  %551 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %550, i64 0, i32 0
  %552 = load i64, i64* %551, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %553 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %554 = load i64, i64* %553, align 8
  %555 = sub i64 %552, 1
  %556 = mul i64 %554, %555
  %557 = icmp eq i64 %552, 0
  %558 = select i1 %557, i64 0, i64 %556
  store i64 %558, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %559 = load i64, i64* %join.at.1, align 8
  %560 = icmp ult i64 %559, %552
  br i1 %560, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %561 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %550, i64 0, i32 2
  %562 = load i8*, i8** %561, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %563 = bitcast i8* %562 to i8**
  %564 = getelementptr inbounds i8*, i8** %563, i64 %559
  %565 = load i8*, i8** %564, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %566 = load i64, i64* %join.total.1, align 8
  %567 = bitcast i8* %565 to i64*
  %568 = load i64, i64* %567, align 8
  %569 = add i64 %566, %568
  store i64 %569, i64* %join.total.1, align 8
  %570 = add i64 %559, 1
  store i64 %570, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %571 = load i64, i64* %join.total.1, align 8
  %572 = icmp ugt i64 %571, 2147483647
  %573 = add i64 %571, 9
  %574 = select i1 %572, i64 4611686018427387904, i64 %573
  %575 = call i8* @nish_alloc_struct(i64 %574)
  %576 = bitcast i8* %575 to i64*
  store i64 %571, i64* %576, align 8
  %577 = getelementptr inbounds i8, i8* %575, i64 8
  store i8* %577, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %578 = load i64, i64* %join.at.1, align 8
  %579 = icmp ult i64 %578, %552
  br i1 %579, label %join.part.1, label %join.end.1

join.part.1:
  %580 = load i8*, i8** %join.p.1, align 8
  %581 = icmp eq i64 %578, 0
  %582 = select i1 %581, i64 0, i64 %554
  %583 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %580, i8* %583, i64 %582, i1 false)
  %584 = getelementptr inbounds i8, i8* %580, i64 %582
  %585 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %550, i64 0, i32 2
  %586 = load i8*, i8** %585, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %587 = bitcast i8* %586 to i8**
  %588 = getelementptr inbounds i8*, i8** %587, i64 %578
  %589 = load i8*, i8** %588, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %590 = bitcast i8* %589 to i64*
  %591 = load i64, i64* %590, align 8
  %592 = getelementptr inbounds i8, i8* %589, i64 8
  %593 = icmp eq i64 %591, 1
  br i1 %593, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %594 = load i8, i8* %592, align 1
  store i8 %594, i8* %584, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %584, i8* %592, i64 %591, i1 false)
  br label %join.next.1

join.next.1:
  %595 = getelementptr inbounds i8, i8* %584, i64 %591
  store i8* %595, i8** %join.p.1, align 8
  %596 = add i64 %578, 1
  store i64 %596, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %597 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %597, align 1
  %598 = call i1 @nish.Suite.eqStr(%struct.Suite* %532, i8* bitcast ({ i64, [12 x i8] }* @.str.178 to i8*), i8* %575, i8* bitcast ({ i64, [54 x i8] }* @.str.179 to i8*))
  %599 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %600 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %601 = getelementptr inbounds %struct.Theme, %struct.Theme* %600, i32 0, i32 22
  %602 = load %struct.nish_array*, %struct.nish_array** %601, align 8, !tbaa !67
  %603 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %602, i64 0, i32 0
  %604 = load i64, i64* %603, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %605 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*) to i64*
  %606 = load i64, i64* %605, align 8
  %607 = sub i64 %604, 1
  %608 = mul i64 %606, %607
  %609 = icmp eq i64 %604, 0
  %610 = select i1 %609, i64 0, i64 %608
  store i64 %610, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %611 = load i64, i64* %join.at.2, align 8
  %612 = icmp ult i64 %611, %604
  br i1 %612, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %613 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %602, i64 0, i32 2
  %614 = load i8*, i8** %613, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %615 = bitcast i8* %614 to i8**
  %616 = getelementptr inbounds i8*, i8** %615, i64 %611
  %617 = load i8*, i8** %616, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %618 = load i64, i64* %join.total.2, align 8
  %619 = bitcast i8* %617 to i64*
  %620 = load i64, i64* %619, align 8
  %621 = add i64 %618, %620
  store i64 %621, i64* %join.total.2, align 8
  %622 = add i64 %611, 1
  store i64 %622, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %623 = load i64, i64* %join.total.2, align 8
  %624 = icmp ugt i64 %623, 2147483647
  %625 = add i64 %623, 9
  %626 = select i1 %624, i64 4611686018427387904, i64 %625
  %627 = call i8* @nish_alloc_struct(i64 %626)
  %628 = bitcast i8* %627 to i64*
  store i64 %623, i64* %628, align 8
  %629 = getelementptr inbounds i8, i8* %627, i64 8
  store i8* %629, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %630 = load i64, i64* %join.at.2, align 8
  %631 = icmp ult i64 %630, %604
  br i1 %631, label %join.part.2, label %join.end.2

join.part.2:
  %632 = load i8*, i8** %join.p.2, align 8
  %633 = icmp eq i64 %630, 0
  %634 = select i1 %633, i64 0, i64 %606
  %635 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %632, i8* %635, i64 %634, i1 false)
  %636 = getelementptr inbounds i8, i8* %632, i64 %634
  %637 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %602, i64 0, i32 2
  %638 = load i8*, i8** %637, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %639 = bitcast i8* %638 to i8**
  %640 = getelementptr inbounds i8*, i8** %639, i64 %630
  %641 = load i8*, i8** %640, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %642 = bitcast i8* %641 to i64*
  %643 = load i64, i64* %642, align 8
  %644 = getelementptr inbounds i8, i8* %641, i64 8
  %645 = icmp eq i64 %643, 1
  br i1 %645, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %646 = load i8, i8* %644, align 1
  store i8 %646, i8* %636, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %636, i8* %644, i64 %643, i1 false)
  br label %join.next.2

join.next.2:
  %647 = getelementptr inbounds i8, i8* %636, i64 %643
  store i8* %647, i8** %join.p.2, align 8
  %648 = add i64 %630, 1
  store i64 %648, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %649 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %649, align 1
  %650 = call i8* @nish_str_concat(i8* %627, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %651 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %652 = getelementptr inbounds %struct.Theme, %struct.Theme* %651, i32 0, i32 23
  %653 = load i32, i32* %652, align 4, !tbaa !68
  %654 = call i8* @nish_str_from_i32(i32 %653)
  %655 = call i8* @nish_str_concat(i8* %650, i8* %654)
  %656 = call i8* @nish_str_concat(i8* %655, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %657 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %658 = getelementptr inbounds %struct.Theme, %struct.Theme* %657, i32 0, i32 24
  %659 = load i32, i32* %658, align 4, !tbaa !69
  %660 = call i8* @nish_str_from_i32(i32 %659)
  %661 = call i8* @nish_str_concat(i8* %656, i8* %660)
  %662 = call i8* @nish_str_concat(i8* %661, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %663 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %664 = getelementptr inbounds %struct.Theme, %struct.Theme* %663, i32 0, i32 25
  %665 = load i32, i32* %664, align 4, !tbaa !70
  %666 = call i8* @nish_str_from_i32(i32 %665)
  %667 = call i8* @nish_str_concat(i8* %662, i8* %666)
  %668 = call i1 @nish.Suite.eqStr(%struct.Suite* %599, i8* bitcast ({ i64, [9 x i8] }* @.str.180 to i8*), i8* %667, i8* bitcast ({ i64, [21 x i8] }* @.str.181 to i8*))
  %669 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %670 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %671 = getelementptr inbounds %struct.Theme, %struct.Theme* %670, i32 0, i32 26
  %672 = load i32, i32* %671, align 4, !tbaa !71
  %673 = call i8* @nish_str_from_i32(i32 %672)
  %674 = call i8* @nish_str_concat(i8* %673, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %675 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %676 = getelementptr inbounds %struct.Theme, %struct.Theme* %675, i32 0, i32 27
  %677 = load i32, i32* %676, align 4, !tbaa !72
  %678 = call i8* @nish_str_from_i32(i32 %677)
  %679 = call i8* @nish_str_concat(i8* %674, i8* %678)
  %680 = call i8* @nish_str_concat(i8* %679, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %681 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %682 = getelementptr inbounds %struct.Theme, %struct.Theme* %681, i32 0, i32 28
  %683 = load i32, i32* %682, align 4, !tbaa !73
  %684 = call i8* @nish_str_from_i32(i32 %683)
  %685 = call i8* @nish_str_concat(i8* %680, i8* %684)
  %686 = call i1 @nish.Suite.eqStr(%struct.Suite* %669, i8* bitcast ({ i64, [12 x i8] }* @.str.182 to i8*), i8* %685, i8* bitcast ({ i64, [12 x i8] }* @.str.183 to i8*))
  %687 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %688 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %689 = getelementptr inbounds %struct.Theme, %struct.Theme* %688, i32 0, i32 29
  %690 = load double, double* %689, align 8, !tbaa !74
  %691 = call i8* @nish_str_from_f64(double %690)
  %692 = call i8* @nish_str_concat(i8* %691, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %693 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %694 = getelementptr inbounds %struct.Theme, %struct.Theme* %693, i32 0, i32 30
  %695 = load double, double* %694, align 8, !tbaa !75
  %696 = call i8* @nish_str_from_f64(double %695)
  %697 = call i8* @nish_str_concat(i8* %692, i8* %696)
  %698 = call i1 @nish.Suite.eqStr(%struct.Suite* %687, i8* bitcast ({ i64, [17 x i8] }* @.str.184 to i8*), i8* %697, i8* bitcast ({ i64, [8 x i8] }* @.str.185 to i8*))
  %699 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %700 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %701 = getelementptr inbounds %struct.Theme, %struct.Theme* %700, i32 0, i32 31
  %702 = load double, double* %701, align 8, !tbaa !76
  %703 = call i8* @nish_str_from_f64(double %702)
  %704 = call i8* @nish_str_concat(i8* %703, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %705 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %706 = getelementptr inbounds %struct.Theme, %struct.Theme* %705, i32 0, i32 32
  %707 = load double, double* %706, align 8, !tbaa !77
  %708 = call i8* @nish_str_from_f64(double %707)
  %709 = call i8* @nish_str_concat(i8* %704, i8* %708)
  %710 = call i8* @nish_str_concat(i8* %709, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %711 = load %struct.Theme*, %struct.Theme** %f.addr, align 8
  %712 = getelementptr inbounds %struct.Theme, %struct.Theme* %711, i32 0, i32 33
  %713 = load double, double* %712, align 8, !tbaa !78
  %714 = call i8* @nish_str_from_f64(double %713)
  %715 = call i8* @nish_str_concat(i8* %710, i8* %714)
  %716 = call i1 @nish.Suite.eqStr(%struct.Suite* %699, i8* bitcast ({ i64, [14 x i8] }* @.str.186 to i8*), i8* %715, i8* bitcast ({ i64, [12 x i8] }* @.str.187 to i8*))
  %717 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %718 = call i32 @nish.Suite.done(%struct.Suite* %717)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %718
}

define hidden noundef nonnull align 8 i8* @show$arrow0(%struct.Shadow* noundef nonnull readonly align 8 dereferenceable(48) nocapture %s) #1 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @layer(%struct.Shadow* %s)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define hidden noundef nonnull align 8 i8* @each$arrow0(i8* noundef nonnull noalias readonly align 8 %path, %struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture %theme) #1 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @show(%struct.Theme* %theme, i8* %path)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define hidden noundef nonnull align 8 i8* @nish_main$arrow0(i32 noundef %c) #0 {
entry:
  %0 = sdiv i32 %c, 65793
  %1 = call i8* @nish_str_from_i32(i32 %0)
  ret i8* %1
}

define hidden noundef nonnull align 8 i8* @nish_main$arrow1$arrow0(%struct.Shadow* noundef nonnull readonly align 8 dereferenceable(48) nocapture %l) #1 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @layer(%struct.Shadow* %l)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define hidden noundef nonnull align 8 i8* @nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %s) #1 {
entry:
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call %struct.nish_array* @nish.map$$Shadow$str$fn.23.nish_main$arrow1$arrow0(%struct.nish_array* %s)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.188 to i8*) to i64*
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
  %33 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.188 to i8*), i64 8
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
  ret i8* %25
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$$Shadow$str$fn.11.show$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to %struct.Shadow**
  %23 = getelementptr inbounds %struct.Shadow*, %struct.Shadow** %22, i64 %19
  %24 = load %struct.Shadow*, %struct.Shadow** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @show$arrow0(%struct.Shadow* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$str$str$fn.11.each$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture %cap.0) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %19
  %24 = load i8*, i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @each$arrow0(i8* %24, %struct.Theme* %cap.0)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$str$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish_main$arrow0(i32 %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$$Shadow$str$fn.23.nish_main$arrow1$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to %struct.Shadow**
  %23 = getelementptr inbounds %struct.Shadow*, %struct.Shadow** %22, i64 %19
  %24 = load %struct.Shadow*, %struct.Shadow** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish_main$arrow1$arrow0(%struct.Shadow* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$arr.$Shadow$str$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to %struct.nish_array**
  %23 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %22, i64 %19
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14, !nonnull !79, !dereferenceable !80, !align !81
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @nish_main$arrow1(%struct.nish_array* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!82, !83, !84, !85, !86}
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
!15 = !{!"double", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"i1", !6, i64 0}
!18 = !{!"Shadow", !15, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !16, i64 40, !17, i64 44}
!19 = !{!18, !16, i64 40}
!20 = !{!18, !15, i64 0}
!21 = !{!18, !15, i64 8}
!22 = !{!18, !15, i64 16}
!23 = !{!18, !15, i64 24}
!24 = !{!18, !15, i64 32}
!25 = !{!18, !17, i64 44}
!26 = !{!"ptr", !6, i64 0}
!27 = !{!"ThemeToken", !26, i64 0, !16, i64 8, !16, i64 12, !15, i64 16, !15, i64 24, !26, i64 32, !26, i64 40, !26, i64 48, !17, i64 56, !26, i64 64}
!28 = !{!27, !17, i64 56}
!29 = !{!27, !26, i64 64}
!30 = !{!27, !26, i64 48}
!31 = !{!"Typography", !26, i64 0, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32}
!32 = !{!31, !26, i64 0}
!33 = !{!31, !15, i64 8}
!34 = !{!31, !15, i64 16}
!35 = !{!31, !15, i64 24}
!36 = !{!31, !15, i64 32}
!37 = !{!27, !16, i64 8}
!38 = !{!27, !16, i64 12}
!39 = !{!27, !15, i64 16}
!40 = !{!27, !26, i64 32}
!41 = !{!27, !26, i64 40}
!42 = !{!27, !15, i64 24}
!43 = !{!"Theme", !16, i64 0, !16, i64 4, !16, i64 8, !16, i64 12, !16, i64 16, !16, i64 20, !16, i64 24, !16, i64 28, !16, i64 32, !16, i64 36, !16, i64 40, !16, i64 44, !16, i64 48, !16, i64 52, !16, i64 56, !16, i64 60, !16, i64 64, !16, i64 68, !26, i64 72, !26, i64 80, !26, i64 88, !26, i64 96, !26, i64 104, !16, i64 112, !16, i64 116, !16, i64 120, !16, i64 124, !16, i64 128, !16, i64 132, !15, i64 136, !15, i64 144, !15, i64 152, !15, i64 160, !15, i64 168, !26, i64 176}
!44 = !{!43, !16, i64 0}
!45 = !{!43, !16, i64 4}
!46 = !{!43, !16, i64 8}
!47 = !{!43, !16, i64 12}
!48 = !{!43, !16, i64 16}
!49 = !{!43, !16, i64 20}
!50 = !{!43, !16, i64 24}
!51 = !{!43, !16, i64 28}
!52 = !{!43, !16, i64 32}
!53 = !{!43, !16, i64 36}
!54 = !{!43, !16, i64 40}
!55 = !{!43, !16, i64 44}
!56 = !{!43, !16, i64 48}
!57 = !{!43, !16, i64 52}
!58 = !{!43, !16, i64 56}
!59 = !{!"element i32", !6, i64 0}
!60 = !{!59, !59, i64 0}
!61 = !{!43, !16, i64 60}
!62 = !{!43, !16, i64 64}
!63 = !{!43, !16, i64 68}
!64 = !{!43, !26, i64 80}
!65 = !{!43, !26, i64 88}
!66 = !{!43, !26, i64 96}
!67 = !{!43, !26, i64 104}
!68 = !{!43, !16, i64 112}
!69 = !{!43, !16, i64 116}
!70 = !{!43, !16, i64 120}
!71 = !{!43, !16, i64 124}
!72 = !{!43, !16, i64 128}
!73 = !{!43, !16, i64 132}
!74 = !{!43, !15, i64 136}
!75 = !{!43, !15, i64 144}
!76 = !{!43, !15, i64 152}
!77 = !{!43, !15, i64 160}
!78 = !{!43, !15, i64 168}
!79 = !{}
!80 = !{i64 24}
!81 = !{i64 8}
!82 = !{i32 8, !"cf-protection-branch", i32 1}
!83 = !{i32 8, !"cf-protection-return", i32 1}
!84 = !{i32 8, !"branch-target-enforcement", i32 1}
!85 = !{i32 8, !"sign-return-address", i32 1}
!86 = !{i32 4, !"probe-stack", !"inline-asm"}
