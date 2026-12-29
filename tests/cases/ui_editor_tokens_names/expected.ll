%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.Completer = type { %struct.TextBuffer*, %struct.TokenWalk*, %struct.TokenWalk*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32 }
%struct.Highlighter = type { i32, i32, %struct.LineLexer*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.LineLexer = type { %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i32, i32, i32 }
%struct.LineTokens = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.LineLexer* }
%struct.TokenWalk = type { i32, i32, i32, i32, %struct.TextBuffer*, %struct.Highlighter*, %struct.LineTokens*, i32 }
%struct.Selection = type { i32, i32, i32 }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"^\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c": the count\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"let counter = 0\0Aconst getCount = (): i32 => counter\0A\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"cou offers counter\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"cou^\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"counter\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"gC offers getCount\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"gC^\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"getCount\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"c offers names, then words\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"c^\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"counter const case class continue\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"nothing typed\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nothing typed after a space\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"cou ^\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"before a word\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"^cou\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"after a bracket\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"go(^\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty file\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"let counter = 0\0A\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a line comment\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"// cou^\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a block comment\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"/* cou^ */\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a block comment over lines\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"/*\0Acou^\0A*/\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"after a comment\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/* a */cou^\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a string\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = \22cou^\22\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a string in single quotes\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = 'cou^'\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a string with no end\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"x = \22cou^\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a template string\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = `cou^`\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a template string over lines\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"x = `\0Acou^\0A`\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the code in one\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"x = `a${cou^}`\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a regular expression\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"x = /cou^/\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a number\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"let e1 = 0\0Ax = 1e^\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a number in base 16\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"let c0 = 0\0Ax = 0xc^\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a word that touches a number\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"let zed = 0\0Ax = 1z^\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a word after a number\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"let zed = 0\0Ax = 1 z^\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"zed\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"lines in a comment and a template\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"/*\0Acobra\0A*/ `\0Acocoa\0A`\0Aco^\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"const continue\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"names in a comment and a string\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"// cobra\0Alet x = \22cocoa\22 + `cola`\0Aco^\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"the nearest first\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"v1 v2 v3 v^ v4 v5\0Av6\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"v3 v4 v2 v5 v1 v6 void\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the one before wins a tie\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"v1 v^ v2\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"v1 v2 void\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"each name once\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"v1 v2 v1 v^ v1 v2\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"over the lines\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"v1\0A\0A\0Av2\0Av^\0A\0Av3\0A\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"v2 v3 v1 void\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"distance is from the ends\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"v_long v^    v2\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"v_long v2 void\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"every kind of name\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"class Vat {}\0AVoid()\0AV^\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"Void Vat\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a type of the file is there once\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"let a: string\0As^\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"string switch\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"words, then types\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"u^\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"using u8 u32 u64 u16\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a word that a word starts with\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"as^\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"async\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a whole word\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"let counter = 0\0Acounter^\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a word of the language\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"in^\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"interface\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a word that is called\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"getCount()\0AgetC^()\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a word in the file is no name\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"catch\0Ac^\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"const case class continue\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a refused word in the file\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"let x: unknown = 1\0Aun^\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"unknown\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a refused word that is not in it\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"un^\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a letter that no word starts with\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"z^\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"abcdefghijklmnopqrstuvwxyz\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the words of each letter\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"|\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [311 x i8] } { i64 310, [311 x i8] c"as async await|break boolean|const case class continue|default do declare|else export extends enum|for function false from f64 f32|||if import implements interface i32 i64 i16 i8|||let||new null number|of|private public protected||return readonly|switch string|this true type|using u8 u32 u64 u16|void|while|||\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"after a dot\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a.c^\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"after a dot and a line\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a\0A  .c^\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"after ?.\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a?.c^\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"after ...\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"[...c^\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"after a colon\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a ? b : c^\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"after a dot and a comment\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a./* x */c^\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"after a dot, blanks and two comments\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a. /* x */ /* y */ c^\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"after a dot and a comment that ends its line\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a. // hi\0Ac^\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"after a dot and a comment over lines\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a. /* x\0A\0A y */ c^\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"after ?. and a comment\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a?. /* x */ c^\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"after ... and a comment\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"[... /* x */ c^\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"after a comment that ends in a dot\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/* x. */ c^\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"after a line comment that ends in a dot\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"// x.\0Ac^\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"after a number that ends in a dot\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"1. c^\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"after text that ends in a dot\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22.\22c^\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the case counts\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"Counter counter\0ACo^\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Counter\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a small letter is not a capital\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"getCount\0Agc^\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a later part\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"getAllCounts\0AgC^\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"getAllCounts\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a part with no first letter\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"getAllCounts\0AAC^\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"more of that part\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"getAllCounts getAllCats\0AgCou^\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"two parts\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"getAllCounts getAll\0AgAC^\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"parts out of order\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"getAllCounts\0AgCA^\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"small letters and parts\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"getAllCounts\0AgetAC^\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the first capital of several\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"getURLValue\0AgV^\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"getURLValue\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"and of the rest\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"getURLValue\0AgUV^\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"several in the middle\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"parseHTMLString\0ApS^\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"parseHTMLString\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"several in another\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"toJSONString\0AtS^\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"toJSONString\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a letter inside of several\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"getURLValue\0AgL^\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"after an underscore\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"MAX_BYTES MAX_LINES\0AMB^\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"MAX_BYTES\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a capital that starts no part\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"MAX_BYTES\0AMX^\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a capital that is next\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"MAX_BYTES\0AMAX^\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"after a digit\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"utf8Array\0AuA^\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"utf8Array\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"not the middle\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"recount\0Acount^\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"longer than the name\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"coun\0Acounte^\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"shorter than one before it\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"coun cxxxte\0Acounte^\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one that starts another\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"count counter\0Aco^\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"counter count const continue\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the start of the word it is in\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"cou\0Aco^unter\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"cou const continue\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a dollar\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"$el el\0A$^\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"$el\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"letters that are not ASCII\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"\C3\A9t\C3\A9 \C3\A9tang\0A\C3\A9t^\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"\C3\A9tang \C3\A9t\C3\A9\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"counter count\0A  couple\0A\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a cursor in a word\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"count counter\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"takes the place of all of it\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a length\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"no length past the last\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a byte\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"no byte past the end\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"no byte past the last name\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"no text past the last name\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a place with no word\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a place past the file\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"an edit\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"cousin \00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a name that was typed since\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"count counter cousin\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"n^\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no more than it holds\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"words fill what is left\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" new\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the longest name\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\0Az^\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a longer one is left out\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a zb\0Az^\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"zb\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"what is typed is longer\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a^\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"const value\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" = value\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" + \00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" // c\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"it finds names all over\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a completion allocates nothing\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"ui editor tokens names\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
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
declare void @nish.Completer.constructor(%struct.Completer* noundef nonnull noalias align 8 dereferenceable(56) nocapture, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184), %struct.Highlighter* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef i32 @nish.Completer.complete(%struct.Completer* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef nonnull align 8 i8* @nish.Completer.text(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef i32 @nish.Completer.length(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #2
declare noundef i32 @nish.Completer.byteAt(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Completer.isDot(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture) #2
declare void @nish.Completer.offer(%struct.Completer* noundef nonnull align 8 dereferenceable(56) nocapture, %struct.TokenWalk* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #0
declare void @nish.Completer.offerList(%struct.Completer* noundef nonnull align 8 dereferenceable(56) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.Completer.keepWord(%struct.Completer* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare void @nish.Completer.keep(%struct.Completer* noundef nonnull align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Completer.isMatch(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #3
declare noundef i32 @nish.Completer.partFrom(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Completer.isKnown(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef) #0
declare noundef i32 @nish.Completer.nameByte(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Completer.putByte(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture, i32 noundef, i32 noundef) #1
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
declare void @nish.Selection.place(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare void @nish.Selection.select(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #7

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

define internal noundef nonnull align 8 i8* @namesOf(%struct.Completer* noundef nonnull readonly align 8 dereferenceable(56) nocapture %completer) #0 {
entry:
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %names.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = getelementptr inbounds %struct.Completer, %struct.Completer* %completer, i32 0, i32 5
  %5 = load i32, i32* %4, align 4, !tbaa !16
  %6 = icmp slt i32 %3, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @nish.Completer.text(%struct.Completer* %completer, i32 %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* %11, i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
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
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i8**
  %39 = getelementptr inbounds i8*, i8** %38, i64 %34
  %40 = load i8*, i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !18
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
  %58 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %55, i8* %58, i64 %57, i1 false)
  %59 = getelementptr inbounds i8, i8* %55, i64 %57
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %53
  %64 = load i8*, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !18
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
  ret i8* %50
}

define internal void @check(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %name, i8* noundef nonnull noalias readonly align 8 nocapture %marked, i8* noundef nonnull noalias readonly align 8 %expected) #0 {
entry:
  %at.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %completer.addr = alloca %struct.Completer*, align 8
  %Completer.obj = alloca %struct.Completer, align 8
  %0 = call i64 @nish_str_index_of(i8* %marked, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %1 = trunc i64 %0 to i32
  store i32 %1, i32* %at.addr, align 4
  %2 = bitcast i8* %marked to i64*
  %3 = load i64, i64* %2, align 8
  %4 = load i32, i32* %at.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = icmp ule i64 0, %5
  %7 = icmp ule i64 %5, %3
  %8 = and i1 %6, %7
  br i1 %8, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 0, i64 %5, i64 %3)
  unreachable

slice.ok:
  %9 = sub i64 %5, 0
  %10 = getelementptr inbounds i8, i8* %marked, i64 8
  %11 = getelementptr inbounds i8, i8* %10, i64 0
  %12 = call i8* @nish_str_new(i8* %11, i64 %9)
  %13 = bitcast i8* %marked to i64*
  %14 = load i64, i64* %13, align 8
  %15 = load i32, i32* %at.addr, align 4
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 1)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  %19 = sext i32 %17 to i64
  %20 = bitcast i8* %marked to i64*
  %21 = load i64, i64* %20, align 8
  %22 = trunc i64 %21 to i32
  %23 = sext i32 %22 to i64
  %24 = icmp ule i64 %19, %23
  %25 = icmp ule i64 %23, %14
  %26 = and i1 %24, %25
  br i1 %26, label %slice.ok.1, label %slice.fail.1

slice.fail.1:
  call void @nish_panic_slice(i64 %19, i64 %23, i64 %14)
  unreachable

slice.ok.1:
  %27 = sub i64 %23, %19
  %28 = getelementptr inbounds i8, i8* %marked, i64 8
  %29 = getelementptr inbounds i8, i8* %28, i64 %19
  %30 = call i8* @nish_str_new(i8* %29, i64 %27)
  %31 = call i8* @nish_str_concat(i8* %12, i8* %30)
  %32 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %31)
  store %struct.TextBuffer* %32, %struct.TextBuffer** %buffer.addr, align 8
  %33 = call i8* @nish_alloc_struct(i64 72)
  %34 = bitcast i8* %33 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %34)
  store %struct.Highlighter* %34, %struct.Highlighter** %highlighter.addr, align 8
  %35 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = call i1 @nish.Highlighter.update(%struct.Highlighter* %35, %struct.TextBuffer* %36, i32 0, i32 100)
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Completer.constructor(%struct.Completer* %Completer.obj, %struct.TextBuffer* %38, %struct.Highlighter* %39)
  store %struct.Completer* %Completer.obj, %struct.Completer** %completer.addr, align 8
  %40 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [12 x i8] }* @.str.3 to i8*))
  %41 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %42 = load i32, i32* %at.addr, align 4
  %43 = call i32 @nish.Completer.complete(%struct.Completer* %41, i32 %42)
  %44 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %45 = getelementptr inbounds %struct.Completer, %struct.Completer* %44, i32 0, i32 5
  %46 = load i32, i32* %45, align 4, !tbaa !16
  %47 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* %40, i32 %43, i32 %46)
  %48 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @namesOf(%struct.Completer* %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %name, i8* %51, i8* %expected)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkFixture(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %top.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [53 x i8] }* @.str.4 to i8*), i8** %top.addr, align 8
  %0 = load i8*, i8** %top.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.6 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.5 to i8*), i8* %1, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %2 = load i8*, i8** %top.addr, align 8
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.8 to i8*), i8* %3, i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  %4 = load i8*, i8** %top.addr, align 8
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [3 x i8] }* @.str.12 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.11 to i8*), i8* %5, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %6 = load i8*, i8** %top.addr, align 8
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.14 to i8*), i8* %7, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %8 = load i8*, i8** %top.addr, align 8
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.16 to i8*), i8* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %10 = load i8*, i8** %top.addr, align 8
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [5 x i8] }* @.str.19 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.18 to i8*), i8* %11, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %12 = load i8*, i8** %top.addr, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [5 x i8] }* @.str.21 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.20 to i8*), i8* %13, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.22 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  ret void
}

define internal void @checkSilent(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %top.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [17 x i8] }* @.str.23 to i8*), i8** %top.addr, align 8
  %0 = load i8*, i8** %top.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [8 x i8] }* @.str.25 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), i8* %1, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %2 = load i8*, i8** %top.addr, align 8
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [11 x i8] }* @.str.27 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.26 to i8*), i8* %3, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %4 = load i8*, i8** %top.addr, align 8
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [11 x i8] }* @.str.29 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.28 to i8*), i8* %5, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %6 = load i8*, i8** %top.addr, align 8
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [12 x i8] }* @.str.31 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.30 to i8*), i8* %7, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %8 = load i8*, i8** %top.addr, align 8
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [11 x i8] }* @.str.33 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.32 to i8*), i8* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %10 = load i8*, i8** %top.addr, align 8
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [11 x i8] }* @.str.35 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.34 to i8*), i8* %11, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %12 = load i8*, i8** %top.addr, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [10 x i8] }* @.str.37 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.36 to i8*), i8* %13, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %14 = load i8*, i8** %top.addr, align 8
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [11 x i8] }* @.str.39 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.38 to i8*), i8* %15, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %16 = load i8*, i8** %top.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [13 x i8] }* @.str.41 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.40 to i8*), i8* %17, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %18 = load i8*, i8** %top.addr, align 8
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [15 x i8] }* @.str.43 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.42 to i8*), i8* %19, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %20 = load i8*, i8** %top.addr, align 8
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [11 x i8] }* @.str.45 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.44 to i8*), i8* %21, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.46 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.47 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.48 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.49 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.50 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.51 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.52 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.53 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.54 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.55 to i8*), i8* bitcast ({ i64, [26 x i8] }* @.str.56 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.57 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.58 to i8*), i8* bitcast ({ i64, [38 x i8] }* @.str.59 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.57 to i8*))
  ret void
}

define internal void @checkOrder(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.60 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.61 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.62 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.63 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.64 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.65 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.66 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.67 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.65 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.68 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.69 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.70 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.71 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.72 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.73 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.74 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.75 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.76 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.77 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.78 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.79 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.80 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.81 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.82 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.83 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.84 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.85 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.86 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.87 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.88 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.89 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.90 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.91 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.92 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.93 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.94 to i8*), i8* bitcast ({ i64, [26 x i8] }* @.str.95 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.97 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.98 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.99 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.100 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.101 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.102 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  ret void
}

define internal void @checkEachWord(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %offered.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %letters.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %completer.addr = alloca %struct.Completer*, align 8
  %Completer.obj = alloca %struct.Completer, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %offered.addr, align 8
  store i8* bitcast ({ i64, [27 x i8] }* @.str.103 to i8*), i8** %letters.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i8*, i8** %letters.addr, align 8
  %5 = bitcast i8* %4 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %3, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = load i8*, i8** %letters.addr, align 8
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = load i32, i32* %i.addr, align 4
  %15 = add nsw i32 %14, 1
  %16 = sext i32 %15 to i64
  %17 = sub i64 %16, %13
  %18 = getelementptr inbounds i8, i8* %9, i64 8
  %19 = getelementptr inbounds i8, i8* %18, i64 %13
  %20 = call i8* @nish_str_new(i8* %19, i64 %17)
  %21 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %20)
  store %struct.TextBuffer* %21, %struct.TextBuffer** %buffer.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 72)
  %23 = bitcast i8* %22 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %23)
  store %struct.Highlighter* %23, %struct.Highlighter** %highlighter.addr, align 8
  %24 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call i1 @nish.Highlighter.update(%struct.Highlighter* %24, %struct.TextBuffer* %25, i32 0, i32 1)
  %27 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %28 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Completer.constructor(%struct.Completer* %Completer.obj, %struct.TextBuffer* %27, %struct.Highlighter* %28)
  store %struct.Completer* %Completer.obj, %struct.Completer** %completer.addr, align 8
  %29 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %30 = call i32 @nish.Completer.complete(%struct.Completer* %29, i32 1)
  %31 = load %struct.nish_array*, %struct.nish_array** %offered.addr, align 8
  %32 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @namesOf(%struct.Completer* %32)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %40 = icmp eq i64 %37, %39
  br i1 %40, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %31, i64 8)
  br label %push.store

push.store:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %43 = bitcast i8* %42 to i8**
  %44 = getelementptr inbounds i8*, i8** %43, i64 %37
  store i8* %35, i8** %44, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %45 = add i64 %37, 1
  store i64 %45, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = trunc i64 %45 to i32
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load %struct.nish_array*, %struct.nish_array** %offered.addr, align 8
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.105 to i8*) to i64*
  %53 = load i64, i64* %52, align 8
  %54 = sub i64 %51, 1
  %55 = mul i64 %53, %54
  %56 = icmp eq i64 %51, 0
  %57 = select i1 %56, i64 0, i64 %55
  store i64 %57, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %58 = load i64, i64* %join.at, align 8
  %59 = icmp ult i64 %58, %51
  br i1 %59, label %join.sum.body, label %join.copy

join.sum.body:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %58
  %64 = load i8*, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %65 = load i64, i64* %join.total, align 8
  %66 = bitcast i8* %64 to i64*
  %67 = load i64, i64* %66, align 8
  %68 = add i64 %65, %67
  store i64 %68, i64* %join.total, align 8
  %69 = add i64 %58, 1
  store i64 %69, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %70 = load i64, i64* %join.total, align 8
  %71 = icmp ugt i64 %70, 2147483647
  %72 = add i64 %70, 9
  %73 = select i1 %71, i64 4611686018427387904, i64 %72
  %74 = call i8* @nish_alloc_struct(i64 %73)
  %75 = bitcast i8* %74 to i64*
  store i64 %70, i64* %75, align 8
  %76 = getelementptr inbounds i8, i8* %74, i64 8
  store i8* %76, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %77 = load i64, i64* %join.at, align 8
  %78 = icmp ult i64 %77, %51
  br i1 %78, label %join.part, label %join.end

join.part:
  %79 = load i8*, i8** %join.p, align 8
  %80 = icmp eq i64 %77, 0
  %81 = select i1 %80, i64 0, i64 %53
  %82 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.105 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %79, i8* %82, i64 %81, i1 false)
  %83 = getelementptr inbounds i8, i8* %79, i64 %81
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %86 = bitcast i8* %85 to i8**
  %87 = getelementptr inbounds i8*, i8** %86, i64 %77
  %88 = load i8*, i8** %87, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %89 = bitcast i8* %88 to i64*
  %90 = load i64, i64* %89, align 8
  %91 = getelementptr inbounds i8, i8* %88, i64 8
  %92 = icmp eq i64 %90, 1
  br i1 %92, label %join.byte, label %join.bulk

join.byte:
  %93 = load i8, i8* %91, align 1
  store i8 %93, i8* %83, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %83, i8* %91, i64 %90, i1 false)
  br label %join.next

join.next:
  %94 = getelementptr inbounds i8, i8* %83, i64 %90
  store i8* %94, i8** %join.p, align 8
  %95 = add i64 %77, 1
  store i64 %95, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %96 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %96, align 1
  %97 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.104 to i8*), i8* %74, i8* bitcast ({ i64, [311 x i8] }* @.str.106 to i8*))
  ret void
}

define internal void @checkMembers(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %top.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [17 x i8] }* @.str.23 to i8*), i8** %top.addr, align 8
  %0 = load i8*, i8** %top.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.108 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.107 to i8*), i8* %1, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %2 = load i8*, i8** %top.addr, align 8
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [8 x i8] }* @.str.110 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.109 to i8*), i8* %3, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %4 = load i8*, i8** %top.addr, align 8
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.112 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.111 to i8*), i8* %5, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %6 = load i8*, i8** %top.addr, align 8
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [7 x i8] }* @.str.114 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.113 to i8*), i8* %7, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %8 = load i8*, i8** %top.addr, align 8
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [11 x i8] }* @.str.116 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.115 to i8*), i8* %9, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %10 = load i8*, i8** %top.addr, align 8
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [12 x i8] }* @.str.118 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.117 to i8*), i8* %11, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %12 = load i8*, i8** %top.addr, align 8
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [22 x i8] }* @.str.120 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.119 to i8*), i8* %13, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %14 = load i8*, i8** %top.addr, align 8
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [12 x i8] }* @.str.122 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.121 to i8*), i8* %15, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %16 = load i8*, i8** %top.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [18 x i8] }* @.str.124 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.123 to i8*), i8* %17, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %18 = load i8*, i8** %top.addr, align 8
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [15 x i8] }* @.str.126 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.125 to i8*), i8* %19, i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*))
  %20 = load i8*, i8** %top.addr, align 8
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [16 x i8] }* @.str.128 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.127 to i8*), i8* %21, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %22 = load i8*, i8** %top.addr, align 8
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [12 x i8] }* @.str.130 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.129 to i8*), i8* %23, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %24 = load i8*, i8** %top.addr, align 8
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [9 x i8] }* @.str.132 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.131 to i8*), i8* %25, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %26 = load i8*, i8** %top.addr, align 8
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.134 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.133 to i8*), i8* %27, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  %28 = load i8*, i8** %top.addr, align 8
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [6 x i8] }* @.str.136 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.135 to i8*), i8* %29, i8* bitcast ({ i64, [34 x i8] }* @.str.13 to i8*))
  ret void
}

define internal void @checkMatches(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.137 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.138 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.139 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.140 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.141 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.142 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.143 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.144 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.145 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.146 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.147 to i8*), i8* bitcast ({ i64, [30 x i8] }* @.str.148 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.144 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.149 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.150 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.144 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.151 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.152 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.153 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.154 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.144 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.155 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.156 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.157 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.158 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.159 to i8*), i8* bitcast ({ i64, [12 x i8] }* @.str.157 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.160 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.161 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.162 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.163 to i8*), i8* bitcast ({ i64, [17 x i8] }* @.str.164 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.165 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.166 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.167 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.168 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.169 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.170 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.171 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.172 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.173 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.174 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.170 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.175 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.176 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.177 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.178 to i8*), i8* bitcast ({ i64, [15 x i8] }* @.str.179 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.180 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.181 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.182 to i8*), i8* bitcast ({ i64, [20 x i8] }* @.str.183 to i8*), i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.184 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.185 to i8*), i8* bitcast ({ i64, [29 x i8] }* @.str.186 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.187 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.188 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.189 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.190 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.191 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.192 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.193 to i8*), i8* bitcast ({ i64, [18 x i8] }* @.str.194 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.195 to i8*))
  ret void
}

define internal void @checkWord(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %completer.addr = alloca %struct.Completer*, align 8
  %Completer.obj = alloca %struct.Completer, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.196 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 72)
  %2 = bitcast i8* %1 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %2)
  store %struct.Highlighter* %2, %struct.Highlighter** %highlighter.addr, align 8
  %3 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = call i1 @nish.Highlighter.update(%struct.Highlighter* %3, %struct.TextBuffer* %4, i32 0, i32 100)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Completer.constructor(%struct.Completer* %Completer.obj, %struct.TextBuffer* %6, %struct.Highlighter* %7)
  store %struct.Completer* %Completer.obj, %struct.Completer** %completer.addr, align 8
  %8 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %9 = call i32 @nish.Completer.complete(%struct.Completer* %8, i32 19)
  %10 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @namesOf(%struct.Completer* %10)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.197 to i8*), i8* %13, i8* bitcast ({ i64, [14 x i8] }* @.str.198 to i8*))
  %15 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %16 = getelementptr inbounds %struct.Completer, %struct.Completer* %15, i32 0, i32 6
  %17 = load i32, i32* %16, align 4, !tbaa !19
  %18 = icmp eq i32 %17, 16
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %20 = getelementptr inbounds %struct.Completer, %struct.Completer* %19, i32 0, i32 7
  %21 = load i32, i32* %20, align 4, !tbaa !20
  %22 = icmp eq i32 %21, 22
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.199 to i8*), i1 %23)
  %25 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %26 = call i32 @nish.Completer.length(%struct.Completer* %25, i32 1)
  %27 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.200 to i8*), i32 %26, i32 7)
  %28 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %29 = call i32 @nish.Completer.length(%struct.Completer* %28, i32 2)
  %30 = icmp eq i32 %29, 0
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %32 = call i32 @nish.Completer.length(%struct.Completer* %31, i32 -1)
  %33 = icmp eq i32 %32, 0
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end ], [ %33, %land.rhs.1 ]
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.201 to i8*), i1 %34)
  %36 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %37 = call i32 @nish.Completer.byteAt(%struct.Completer* %36, i32 0, i32 4)
  %38 = icmp eq i32 %37, 116
  br i1 %38, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %39 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %40 = call i32 @nish.Completer.byteAt(%struct.Completer* %39, i32 1, i32 0)
  %41 = icmp eq i32 %40, 99
  br label %land.end.2

land.end.2:
  %42 = phi i1 [ false, %land.end.1 ], [ %41, %land.rhs.2 ]
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.202 to i8*), i1 %42)
  %44 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %45 = call i32 @nish.Completer.byteAt(%struct.Completer* %44, i32 0, i32 5)
  %46 = icmp eq i32 %45, -1
  br i1 %46, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %47 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %48 = call i32 @nish.Completer.byteAt(%struct.Completer* %47, i32 0, i32 -1)
  %49 = icmp eq i32 %48, -1
  br label %land.end.3

land.end.3:
  %50 = phi i1 [ false, %land.end.2 ], [ %49, %land.rhs.3 ]
  %51 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.203 to i8*), i1 %50)
  %52 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %53 = call i32 @nish.Completer.byteAt(%struct.Completer* %52, i32 2, i32 0)
  %54 = icmp eq i32 %53, -1
  br i1 %54, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %55 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %56 = call i32 @nish.Completer.byteAt(%struct.Completer* %55, i32 -1, i32 0)
  %57 = icmp eq i32 %56, -1
  br label %land.end.4

land.end.4:
  %58 = phi i1 [ false, %land.end.3 ], [ %57, %land.rhs.4 ]
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.204 to i8*), i1 %58)
  %60 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @nish.Completer.text(%struct.Completer* %60, i32 2)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  %64 = call zeroext i1 @nish_str_eq(i8* %63, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  br i1 %64, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %65 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @nish.Completer.text(%struct.Completer* %65, i32 -1)
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  %69 = call zeroext i1 @nish_str_eq(i8* %68, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  br label %land.end.5

land.end.5:
  %70 = phi i1 [ false, %land.end.4 ], [ %69, %land.rhs.5 ]
  %71 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.205 to i8*), i1 %70)
  %72 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %73 = call i32 @nish.Completer.complete(%struct.Completer* %72, i32 24)
  %74 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %75 = getelementptr inbounds %struct.Completer, %struct.Completer* %74, i32 0, i32 5
  %76 = load i32, i32* %75, align 4, !tbaa !16
  %77 = icmp eq i32 %76, 0
  br i1 %77, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %78 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %79 = getelementptr inbounds %struct.Completer, %struct.Completer* %78, i32 0, i32 6
  %80 = load i32, i32* %79, align 4, !tbaa !19
  %81 = icmp eq i32 %80, 23
  br label %land.end.7

land.end.7:
  %82 = phi i1 [ false, %land.end.5 ], [ %81, %land.rhs.7 ]
  br i1 %82, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %83 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %84 = getelementptr inbounds %struct.Completer, %struct.Completer* %83, i32 0, i32 7
  %85 = load i32, i32* %84, align 4, !tbaa !20
  %86 = icmp eq i32 %85, 23
  br label %land.end.6

land.end.6:
  %87 = phi i1 [ false, %land.end.7 ], [ %86, %land.rhs.6 ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.206 to i8*), i1 %87)
  %89 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %90 = call i32 @nish.Completer.complete(%struct.Completer* %89, i32 1000)
  %91 = icmp eq i32 %90, 0
  br i1 %91, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %92 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %93 = call i32 @nish.Completer.complete(%struct.Completer* %92, i32 -5)
  %94 = icmp eq i32 %93, 0
  br label %land.end.8

land.end.8:
  %95 = phi i1 [ false, %land.end.6 ], [ %94, %land.rhs.8 ]
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.207 to i8*), i1 %95)
  %97 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %98 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %97, i32 0, i32 0, i8* bitcast ({ i64, [8 x i8] }* @.str.209 to i8*))
  %99 = extractvalue { i1, i32, i32 } %98, 0
  %100 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %99, i1* %100, align 1
  %101 = extractvalue { i1, i32, i32 } %98, 1
  %102 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %101, i32* %102, align 4
  %103 = extractvalue { i1, i32, i32 } %98, 2
  %104 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %103, i32* %104, align 4
  %105 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %106 = load i1, i1* %105, align 1
  %107 = call i1 @llvm.expect.i1(i1 %106, i1 true)
  %108 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.208 to i8*), i1 %107)
  %109 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %110 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %111 = call i1 @nish.Highlighter.update(%struct.Highlighter* %109, %struct.TextBuffer* %110, i32 0, i32 100)
  %112 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %113 = call i32 @nish.Completer.complete(%struct.Completer* %112, i32 26)
  %114 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %115 = call i64 @nish_arena_mark()
  %116 = call i8* @namesOf(%struct.Completer* %114)
  %117 = call i8* @nish_arena_keep(i64 %115, i8* %116)
  %118 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.210 to i8*), i8* %117, i8* bitcast ({ i64, [21 x i8] }* @.str.211 to i8*))
  ret void
}

define internal void @checkCaps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %lines.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %first.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %i.addr.1 = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %join.total.2 = alloca i64, align 8
  %join.at.2 = alloca i64, align 8
  %join.p.2 = alloca i8*, align 8
  %join.total.3 = alloca i64, align 8
  %join.at.3 = alloca i64, align 8
  %join.p.3 = alloca i8*, align 8
  %letters.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i8*], align 8
  %i.addr.2 = alloca i32, align 4
  %longest.addr = alloca i8*, align 8
  %join.total.4 = alloca i64, align 8
  %join.at.4 = alloca i64, align 8
  %join.p.4 = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.212 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %lines.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 40
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.213 to i8*), i8* %10)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %8, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* %11, i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %first.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %28 = load i32, i32* %i.addr.1, align 4
  %29 = icmp slt i32 %28, 20
  br i1 %29, label %for.body.1, label %for.end.1

for.body.1:
  %30 = load %struct.nish_array*, %struct.nish_array** %first.addr, align 8
  %31 = load i32, i32* %i.addr.1, align 4
  %32 = call i8* @nish_str_from_i32(i32 %31)
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.213 to i8*), i8* %32)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %30, i64 8)
  br label %push.store.1

push.store.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %35
  store i8* %33, i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  br label %for.inc.1

for.inc.1:
  %45 = load i32, i32* %i.addr.1, align 4
  %46 = add nsw i32 %45, 1
  store i32 %46, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %47 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*) to i64*
  %51 = load i64, i64* %50, align 8
  %52 = sub i64 %49, 1
  %53 = mul i64 %51, %52
  %54 = icmp eq i64 %49, 0
  %55 = select i1 %54, i64 0, i64 %53
  store i64 %55, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %56 = load i64, i64* %join.at, align 8
  %57 = icmp ult i64 %56, %49
  br i1 %57, label %join.sum.body, label %join.copy

join.sum.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %56
  %62 = load i8*, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %63 = load i64, i64* %join.total, align 8
  %64 = bitcast i8* %62 to i64*
  %65 = load i64, i64* %64, align 8
  %66 = add i64 %63, %65
  store i64 %66, i64* %join.total, align 8
  %67 = add i64 %56, 1
  store i64 %67, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %68 = load i64, i64* %join.total, align 8
  %69 = icmp ugt i64 %68, 2147483647
  %70 = add i64 %68, 9
  %71 = select i1 %69, i64 4611686018427387904, i64 %70
  %72 = call i8* @nish_alloc_struct(i64 %71)
  %73 = bitcast i8* %72 to i64*
  store i64 %68, i64* %73, align 8
  %74 = getelementptr inbounds i8, i8* %72, i64 8
  store i8* %74, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %75 = load i64, i64* %join.at, align 8
  %76 = icmp ult i64 %75, %49
  br i1 %76, label %join.part, label %join.end

join.part:
  %77 = load i8*, i8** %join.p, align 8
  %78 = icmp eq i64 %75, 0
  %79 = select i1 %78, i64 0, i64 %51
  %80 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %80, i64 %79, i1 false)
  %81 = getelementptr inbounds i8, i8* %77, i64 %79
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %84 = bitcast i8* %83 to i8**
  %85 = getelementptr inbounds i8*, i8** %84, i64 %75
  %86 = load i8*, i8** %85, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %87 = bitcast i8* %86 to i64*
  %88 = load i64, i64* %87, align 8
  %89 = getelementptr inbounds i8, i8* %86, i64 8
  %90 = icmp eq i64 %88, 1
  br i1 %90, label %join.byte, label %join.bulk

join.byte:
  %91 = load i8, i8* %89, align 1
  store i8 %91, i8* %81, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %81, i8* %89, i64 %88, i1 false)
  br label %join.next

join.next:
  %92 = getelementptr inbounds i8, i8* %81, i64 %88
  store i8* %92, i8** %join.p, align 8
  %93 = add i64 %75, 1
  store i64 %93, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %94 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %94, align 1
  %95 = load %struct.nish_array*, %struct.nish_array** %first.addr, align 8
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  %97 = load i64, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %98 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %99 = load i64, i64* %98, align 8
  %100 = sub i64 %97, 1
  %101 = mul i64 %99, %100
  %102 = icmp eq i64 %97, 0
  %103 = select i1 %102, i64 0, i64 %101
  store i64 %103, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %104 = load i64, i64* %join.at.1, align 8
  %105 = icmp ult i64 %104, %97
  br i1 %105, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  %107 = load i8*, i8** %106, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %108 = bitcast i8* %107 to i8**
  %109 = getelementptr inbounds i8*, i8** %108, i64 %104
  %110 = load i8*, i8** %109, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %111 = load i64, i64* %join.total.1, align 8
  %112 = bitcast i8* %110 to i64*
  %113 = load i64, i64* %112, align 8
  %114 = add i64 %111, %113
  store i64 %114, i64* %join.total.1, align 8
  %115 = add i64 %104, 1
  store i64 %115, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %116 = load i64, i64* %join.total.1, align 8
  %117 = icmp ugt i64 %116, 2147483647
  %118 = add i64 %116, 9
  %119 = select i1 %117, i64 4611686018427387904, i64 %118
  %120 = call i8* @nish_alloc_struct(i64 %119)
  %121 = bitcast i8* %120 to i64*
  store i64 %116, i64* %121, align 8
  %122 = getelementptr inbounds i8, i8* %120, i64 8
  store i8* %122, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %123 = load i64, i64* %join.at.1, align 8
  %124 = icmp ult i64 %123, %97
  br i1 %124, label %join.part.1, label %join.end.1

join.part.1:
  %125 = load i8*, i8** %join.p.1, align 8
  %126 = icmp eq i64 %123, 0
  %127 = select i1 %126, i64 0, i64 %99
  %128 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %125, i8* %128, i64 %127, i1 false)
  %129 = getelementptr inbounds i8, i8* %125, i64 %127
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %132 = bitcast i8* %131 to i8**
  %133 = getelementptr inbounds i8*, i8** %132, i64 %123
  %134 = load i8*, i8** %133, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %135 = bitcast i8* %134 to i64*
  %136 = load i64, i64* %135, align 8
  %137 = getelementptr inbounds i8, i8* %134, i64 8
  %138 = icmp eq i64 %136, 1
  br i1 %138, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %139 = load i8, i8* %137, align 1
  store i8 %139, i8* %129, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %129, i8* %137, i64 %136, i1 false)
  br label %join.next.1

join.next.1:
  %140 = getelementptr inbounds i8, i8* %129, i64 %136
  store i8* %140, i8** %join.p.1, align 8
  %141 = add i64 %123, 1
  store i64 %141, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %142 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %142, align 1
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.214 to i8*), i8* %72, i8* %120)
  %143 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = icmp ult i64 0, %145
  br i1 %146, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %145)
  unreachable

bounds.ok:
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %148 = load i8*, i8** %147, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %149 = bitcast i8* %148 to i8**
  %150 = getelementptr inbounds i8*, i8** %149, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.212 to i8*), i8** %150, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %151 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %152 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %151, i32 0, i32 20)
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 0
  %154 = load i64, i64* %153, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %155 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*) to i64*
  %156 = load i64, i64* %155, align 8
  %157 = sub i64 %154, 1
  %158 = mul i64 %156, %157
  %159 = icmp eq i64 %154, 0
  %160 = select i1 %159, i64 0, i64 %158
  store i64 %160, i64* %join.total.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.sum.2

join.sum.2:
  %161 = load i64, i64* %join.at.2, align 8
  %162 = icmp ult i64 %161, %154
  br i1 %162, label %join.sum.body.2, label %join.copy.2

join.sum.body.2:
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 2
  %164 = load i8*, i8** %163, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %165 = bitcast i8* %164 to i8**
  %166 = getelementptr inbounds i8*, i8** %165, i64 %161
  %167 = load i8*, i8** %166, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %168 = load i64, i64* %join.total.2, align 8
  %169 = bitcast i8* %167 to i64*
  %170 = load i64, i64* %169, align 8
  %171 = add i64 %168, %170
  store i64 %171, i64* %join.total.2, align 8
  %172 = add i64 %161, 1
  store i64 %172, i64* %join.at.2, align 8
  br label %join.sum.2

join.copy.2:
  %173 = load i64, i64* %join.total.2, align 8
  %174 = icmp ugt i64 %173, 2147483647
  %175 = add i64 %173, 9
  %176 = select i1 %174, i64 4611686018427387904, i64 %175
  %177 = call i8* @nish_alloc_struct(i64 %176)
  %178 = bitcast i8* %177 to i64*
  store i64 %173, i64* %178, align 8
  %179 = getelementptr inbounds i8, i8* %177, i64 8
  store i8* %179, i8** %join.p.2, align 8
  store i64 0, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.copy.body.2:
  %180 = load i64, i64* %join.at.2, align 8
  %181 = icmp ult i64 %180, %154
  br i1 %181, label %join.part.2, label %join.end.2

join.part.2:
  %182 = load i8*, i8** %join.p.2, align 8
  %183 = icmp eq i64 %180, 0
  %184 = select i1 %183, i64 0, i64 %156
  %185 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %182, i8* %185, i64 %184, i1 false)
  %186 = getelementptr inbounds i8, i8* %182, i64 %184
  %187 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 2
  %188 = load i8*, i8** %187, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %189 = bitcast i8* %188 to i8**
  %190 = getelementptr inbounds i8*, i8** %189, i64 %180
  %191 = load i8*, i8** %190, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %192 = bitcast i8* %191 to i64*
  %193 = load i64, i64* %192, align 8
  %194 = getelementptr inbounds i8, i8* %191, i64 8
  %195 = icmp eq i64 %193, 1
  br i1 %195, label %join.byte.2, label %join.bulk.2

join.byte.2:
  %196 = load i8, i8* %194, align 1
  store i8 %196, i8* %186, align 1
  br label %join.next.2

join.bulk.2:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %186, i8* %194, i64 %193, i1 false)
  br label %join.next.2

join.next.2:
  %197 = getelementptr inbounds i8, i8* %186, i64 %193
  store i8* %197, i8** %join.p.2, align 8
  %198 = add i64 %180, 1
  store i64 %198, i64* %join.at.2, align 8
  br label %join.copy.body.2

join.end.2:
  %199 = load i8*, i8** %join.p.2, align 8
  store i8 0, i8* %199, align 1
  %200 = load %struct.nish_array*, %struct.nish_array** %first.addr, align 8
  %201 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %200, i32 0, i32 19)
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 0
  %203 = load i64, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %204 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %205 = load i64, i64* %204, align 8
  %206 = sub i64 %203, 1
  %207 = mul i64 %205, %206
  %208 = icmp eq i64 %203, 0
  %209 = select i1 %208, i64 0, i64 %207
  store i64 %209, i64* %join.total.3, align 8
  store i64 0, i64* %join.at.3, align 8
  br label %join.sum.3

join.sum.3:
  %210 = load i64, i64* %join.at.3, align 8
  %211 = icmp ult i64 %210, %203
  br i1 %211, label %join.sum.body.3, label %join.copy.3

join.sum.body.3:
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 2
  %213 = load i8*, i8** %212, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %214 = bitcast i8* %213 to i8**
  %215 = getelementptr inbounds i8*, i8** %214, i64 %210
  %216 = load i8*, i8** %215, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %217 = load i64, i64* %join.total.3, align 8
  %218 = bitcast i8* %216 to i64*
  %219 = load i64, i64* %218, align 8
  %220 = add i64 %217, %219
  store i64 %220, i64* %join.total.3, align 8
  %221 = add i64 %210, 1
  store i64 %221, i64* %join.at.3, align 8
  br label %join.sum.3

join.copy.3:
  %222 = load i64, i64* %join.total.3, align 8
  %223 = icmp ugt i64 %222, 2147483647
  %224 = add i64 %222, 9
  %225 = select i1 %223, i64 4611686018427387904, i64 %224
  %226 = call i8* @nish_alloc_struct(i64 %225)
  %227 = bitcast i8* %226 to i64*
  store i64 %222, i64* %227, align 8
  %228 = getelementptr inbounds i8, i8* %226, i64 8
  store i8* %228, i8** %join.p.3, align 8
  store i64 0, i64* %join.at.3, align 8
  br label %join.copy.body.3

join.copy.body.3:
  %229 = load i64, i64* %join.at.3, align 8
  %230 = icmp ult i64 %229, %203
  br i1 %230, label %join.part.3, label %join.end.3

join.part.3:
  %231 = load i8*, i8** %join.p.3, align 8
  %232 = icmp eq i64 %229, 0
  %233 = select i1 %232, i64 0, i64 %205
  %234 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %231, i8* %234, i64 %233, i1 false)
  %235 = getelementptr inbounds i8, i8* %231, i64 %233
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 2
  %237 = load i8*, i8** %236, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %238 = bitcast i8* %237 to i8**
  %239 = getelementptr inbounds i8*, i8** %238, i64 %229
  %240 = load i8*, i8** %239, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %241 = bitcast i8* %240 to i64*
  %242 = load i64, i64* %241, align 8
  %243 = getelementptr inbounds i8, i8* %240, i64 8
  %244 = icmp eq i64 %242, 1
  br i1 %244, label %join.byte.3, label %join.bulk.3

join.byte.3:
  %245 = load i8, i8* %243, align 1
  store i8 %245, i8* %235, align 1
  br label %join.next.3

join.bulk.3:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %235, i8* %243, i64 %242, i1 false)
  br label %join.next.3

join.next.3:
  %246 = getelementptr inbounds i8, i8* %235, i64 %242
  store i8* %246, i8** %join.p.3, align 8
  %247 = add i64 %229, 1
  store i64 %247, i64* %join.at.3, align 8
  br label %join.copy.body.3

join.end.3:
  %248 = load i8*, i8** %join.p.3, align 8
  store i8 0, i8* %248, align 1
  %249 = call i8* @nish_str_concat(i8* %226, i8* bitcast ({ i64, [5 x i8] }* @.str.217 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.216 to i8*), i8* %177, i8* %249)
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %250, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %251 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %251, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %252 = bitcast [1 x i8*]* %arr.data.1 to i8*
  %253 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %252, i8** %253, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %254 = bitcast i8* %252 to i8**
  %255 = getelementptr inbounds i8*, i8** %254, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.218 to i8*), i8** %255, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %letters.addr, align 8
  store i32 1, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %256 = load i32, i32* %i.addr.2, align 4
  %257 = icmp slt i32 %256, 128
  br i1 %257, label %for.body.2, label %for.end.2

for.body.2:
  %258 = load %struct.nish_array*, %struct.nish_array** %letters.addr, align 8
  %259 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %258, i64 0, i32 0
  %260 = load i64, i64* %259, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %261 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %258, i64 0, i32 1
  %262 = load i64, i64* %261, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %263 = icmp eq i64 %260, %262
  br i1 %263, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %258, i64 8)
  br label %push.store.2

push.store.2:
  %264 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %258, i64 0, i32 2
  %265 = load i8*, i8** %264, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %266 = bitcast i8* %265 to i8**
  %267 = getelementptr inbounds i8*, i8** %266, i64 %260
  store i8* bitcast ({ i64, [2 x i8] }* @.str.219 to i8*), i8** %267, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %268 = add i64 %260, 1
  store i64 %268, i64* %259, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %269 = trunc i64 %268 to i32
  br label %for.inc.2

for.inc.2:
  %270 = load i32, i32* %i.addr.2, align 4
  %271 = add nsw i32 %270, 1
  store i32 %271, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %272 = load %struct.nish_array*, %struct.nish_array** %letters.addr, align 8
  %273 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %272, i64 0, i32 0
  %274 = load i64, i64* %273, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %275 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
  %276 = load i64, i64* %275, align 8
  %277 = sub i64 %274, 1
  %278 = mul i64 %276, %277
  %279 = icmp eq i64 %274, 0
  %280 = select i1 %279, i64 0, i64 %278
  store i64 %280, i64* %join.total.4, align 8
  store i64 0, i64* %join.at.4, align 8
  br label %join.sum.4

join.sum.4:
  %281 = load i64, i64* %join.at.4, align 8
  %282 = icmp ult i64 %281, %274
  br i1 %282, label %join.sum.body.4, label %join.copy.4

join.sum.body.4:
  %283 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %272, i64 0, i32 2
  %284 = load i8*, i8** %283, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %285 = bitcast i8* %284 to i8**
  %286 = getelementptr inbounds i8*, i8** %285, i64 %281
  %287 = load i8*, i8** %286, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %288 = load i64, i64* %join.total.4, align 8
  %289 = bitcast i8* %287 to i64*
  %290 = load i64, i64* %289, align 8
  %291 = add i64 %288, %290
  store i64 %291, i64* %join.total.4, align 8
  %292 = add i64 %281, 1
  store i64 %292, i64* %join.at.4, align 8
  br label %join.sum.4

join.copy.4:
  %293 = load i64, i64* %join.total.4, align 8
  %294 = icmp ugt i64 %293, 2147483647
  %295 = add i64 %293, 9
  %296 = select i1 %294, i64 4611686018427387904, i64 %295
  %297 = call i8* @nish_alloc_struct(i64 %296)
  %298 = bitcast i8* %297 to i64*
  store i64 %293, i64* %298, align 8
  %299 = getelementptr inbounds i8, i8* %297, i64 8
  store i8* %299, i8** %join.p.4, align 8
  store i64 0, i64* %join.at.4, align 8
  br label %join.copy.body.4

join.copy.body.4:
  %300 = load i64, i64* %join.at.4, align 8
  %301 = icmp ult i64 %300, %274
  br i1 %301, label %join.part.4, label %join.end.4

join.part.4:
  %302 = load i8*, i8** %join.p.4, align 8
  %303 = icmp eq i64 %300, 0
  %304 = select i1 %303, i64 0, i64 %276
  %305 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %302, i8* %305, i64 %304, i1 false)
  %306 = getelementptr inbounds i8, i8* %302, i64 %304
  %307 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %272, i64 0, i32 2
  %308 = load i8*, i8** %307, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %309 = bitcast i8* %308 to i8**
  %310 = getelementptr inbounds i8*, i8** %309, i64 %300
  %311 = load i8*, i8** %310, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %312 = bitcast i8* %311 to i64*
  %313 = load i64, i64* %312, align 8
  %314 = getelementptr inbounds i8, i8* %311, i64 8
  %315 = icmp eq i64 %313, 1
  br i1 %315, label %join.byte.4, label %join.bulk.4

join.byte.4:
  %316 = load i8, i8* %314, align 1
  store i8 %316, i8* %306, align 1
  br label %join.next.4

join.bulk.4:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %306, i8* %314, i64 %313, i1 false)
  br label %join.next.4

join.next.4:
  %317 = getelementptr inbounds i8, i8* %306, i64 %313
  store i8* %317, i8** %join.p.4, align 8
  %318 = add i64 %300, 1
  store i64 %318, i64* %join.at.4, align 8
  br label %join.copy.body.4

join.end.4:
  %319 = load i8*, i8** %join.p.4, align 8
  store i8 0, i8* %319, align 1
  store i8* %297, i8** %longest.addr, align 8
  %320 = load i8*, i8** %longest.addr, align 8
  %321 = call i8* @nish_str_concat(i8* %320, i8* bitcast ({ i64, [4 x i8] }* @.str.221 to i8*))
  %322 = load i8*, i8** %longest.addr, align 8
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.220 to i8*), i8* %321, i8* %322)
  %323 = load i8*, i8** %longest.addr, align 8
  %324 = call i8* @nish_str_concat(i8* %323, i8* bitcast ({ i64, [8 x i8] }* @.str.223 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.222 to i8*), i8* %324, i8* bitcast ({ i64, [3 x i8] }* @.str.224 to i8*))
  %325 = load i8*, i8** %longest.addr, align 8
  %326 = call i8* @nish_str_concat(i8* %325, i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*))
  %327 = load i8*, i8** %longest.addr, align 8
  %328 = call i8* @nish_str_concat(i8* %326, i8* %327)
  %329 = call i8* @nish_str_concat(i8* %328, i8* bitcast ({ i64, [3 x i8] }* @.str.226 to i8*))
  call void @check(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.225 to i8*), i8* %329, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  ret void
}

define internal void @checkArena(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %lines.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %completer.addr = alloca %struct.Completer*, align 8
  %Completer.obj = alloca %struct.Completer, align 8
  %marked.addr = alloca i64, align 8
  %count.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %lines.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 2000
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.227 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [9 x i8] }* @.str.228 to i8*))
  %10 = load i32, i32* %i.addr, align 4
  %11 = srem i32 %10, 7
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %9, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [4 x i8] }* @.str.229 to i8*))
  %15 = load i32, i32* %i.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [6 x i8] }* @.str.230 to i8*))
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = icmp eq i64 %20, %22
  br i1 %23, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 %20
  store i8* %18, i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %28 = add i64 %20, 1
  store i64 %28, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  br label %for.inc

for.inc:
  %30 = load i32, i32* %i.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %32 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*) to i64*
  %36 = load i64, i64* %35, align 8
  %37 = sub i64 %34, 1
  %38 = mul i64 %36, %37
  %39 = icmp eq i64 %34, 0
  %40 = select i1 %39, i64 0, i64 %38
  store i64 %40, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %41 = load i64, i64* %join.at, align 8
  %42 = icmp ult i64 %41, %34
  br i1 %42, label %join.sum.body, label %join.copy

join.sum.body:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to i8**
  %46 = getelementptr inbounds i8*, i8** %45, i64 %41
  %47 = load i8*, i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %48 = load i64, i64* %join.total, align 8
  %49 = bitcast i8* %47 to i64*
  %50 = load i64, i64* %49, align 8
  %51 = add i64 %48, %50
  store i64 %51, i64* %join.total, align 8
  %52 = add i64 %41, 1
  store i64 %52, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %53 = load i64, i64* %join.total, align 8
  %54 = icmp ugt i64 %53, 2147483647
  %55 = add i64 %53, 9
  %56 = select i1 %54, i64 4611686018427387904, i64 %55
  %57 = call i8* @nish_alloc_struct(i64 %56)
  %58 = bitcast i8* %57 to i64*
  store i64 %53, i64* %58, align 8
  %59 = getelementptr inbounds i8, i8* %57, i64 8
  store i8* %59, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %60 = load i64, i64* %join.at, align 8
  %61 = icmp ult i64 %60, %34
  br i1 %61, label %join.part, label %join.end

join.part:
  %62 = load i8*, i8** %join.p, align 8
  %63 = icmp eq i64 %60, 0
  %64 = select i1 %63, i64 0, i64 %36
  %65 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.215 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %65, i64 %64, i1 false)
  %66 = getelementptr inbounds i8, i8* %62, i64 %64
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 %60
  %71 = load i8*, i8** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %72 = bitcast i8* %71 to i64*
  %73 = load i64, i64* %72, align 8
  %74 = getelementptr inbounds i8, i8* %71, i64 8
  %75 = icmp eq i64 %73, 1
  br i1 %75, label %join.byte, label %join.bulk

join.byte:
  %76 = load i8, i8* %74, align 1
  store i8 %76, i8* %66, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %66, i8* %74, i64 %73, i1 false)
  br label %join.next

join.next:
  %77 = getelementptr inbounds i8, i8* %66, i64 %73
  store i8* %77, i8** %join.p, align 8
  %78 = add i64 %60, 1
  store i64 %78, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %79 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %79, align 1
  %80 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %57)
  store %struct.TextBuffer* %80, %struct.TextBuffer** %buffer.addr, align 8
  %81 = call i8* @nish_alloc_struct(i64 72)
  %82 = bitcast i8* %81 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %82)
  store %struct.Highlighter* %82, %struct.Highlighter** %highlighter.addr, align 8
  %83 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %84 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %85 = call i1 @nish.Highlighter.update(%struct.Highlighter* %83, %struct.TextBuffer* %84, i32 0, i32 100)
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.Completer.constructor(%struct.Completer* %Completer.obj, %struct.TextBuffer* %86, %struct.Highlighter* %87)
  store %struct.Completer* %Completer.obj, %struct.Completer** %completer.addr, align 8
  %88 = call i64 @nish_arena_mark()
  store i64 %88, i64* %marked.addr, align 8
  store i32 0, i32* %count.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %89 = load i32, i32* %i.addr.1, align 4
  %90 = icmp slt i32 %89, 2000
  br i1 %90, label %for.body.1, label %for.end.1

for.body.1:
  %91 = load i32, i32* %count.addr, align 4
  %92 = load %struct.Completer*, %struct.Completer** %completer.addr, align 8
  %93 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %94 = load i32, i32* %i.addr.1, align 4
  %95 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %93, i32 %94)
  %96 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %95, i32 7)
  %97 = extractvalue { i32, i1 } %96, 0
  %98 = extractvalue { i32, i1 } %96, 1
  br i1 %98, label %ovf.fail, label %ovf.ok

ovf.ok:
  %99 = call i32 @nish.Completer.complete(%struct.Completer* %92, i32 %97)
  %100 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %91, i32 %99)
  %101 = extractvalue { i32, i1 } %100, 0
  %102 = extractvalue { i32, i1 } %100, 1
  br i1 %102, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %101, i32* %count.addr, align 4
  br label %for.inc.1

for.inc.1:
  %103 = load i32, i32* %i.addr.1, align 4
  %104 = add nsw i32 %103, 50
  store i32 %104, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %105 = load i32, i32* %count.addr, align 4
  %106 = mul nsw i32 40, 20
  %107 = icmp eq i32 %105, %106
  %108 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.231 to i8*), i1 %107)
  %109 = call i64 @nish_arena_mark()
  %110 = load i64, i64* %marked.addr, align 8
  %111 = icmp eq i64 %109, %110
  %112 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.232 to i8*), i1 %111)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [23 x i8] }* @.str.233 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkFixture(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkSilent(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkOrder(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkEachWord(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkMembers(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkMatches(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkWord(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCaps(%struct.Suite* %7)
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.234 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.235 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.236 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = load i64, i64* %to.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = icmp slt i32 %36, %38
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load i32, i32* %i.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  %45 = icmp slt i32 %41, %44
  br label %land.end

land.end:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs ]
  br i1 %46, label %for.body, label %for.end

for.body:
  %47 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %65 = trunc i64 %64 to i32
  br label %for.inc

for.inc:
  %66 = load i32, i32* %i.addr, align 4
  %67 = add nsw i32 %66, 1
  store i32 %67, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %68 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %68
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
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
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"Completer", !13, i64 0, !13, i64 8, !13, i64 16, !13, i64 24, !13, i64 32, !14, i64 40, !14, i64 44, !14, i64 48, !14, i64 52}
!16 = !{!15, !14, i64 40}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!15, !14, i64 44}
!20 = !{!15, !14, i64 48}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
