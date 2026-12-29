%struct.Reader = type { i32, %struct.LineTokens* }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.LineTokens = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.LineLexer* }
%struct.LineLexer = type { %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i32, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"keyword\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"type\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"name\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"function\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"number\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"string\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"template\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"regexp\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"comment\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"unknown\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c":\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a declaration\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"const a: i32 = 1\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"keyword:const name:a : type:i32 = number:1\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a call\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"go(b.to(1))\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"function:go ( name:b . function:to ( number:1 ) )\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a class\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"new Map<string, T>()\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"keyword:new type:Map < type:string , type:T > ( )\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a constant\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"MAX_A + B2\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"name:MAX_A + name:B2\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a cast\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"string(x) as u8\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"function:string ( name:x ) keyword:as type:u8\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a member\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a.new a?.Of a.string\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"name:a . keyword:new name:a ?. name:Of name:a . name:string\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"names\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"$a _b \C3\A9\E6\BC\A2 #c\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"name:$a name:_b name:\C3\A9\E6\BC\A2 name:#c\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"numbers\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"0 1_0 .5 1.5e-3 0xFFn 0b10 0o7 1e 2n\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [106 x i8] } { i64 105, [106 x i8] c"number:0 number:1_0 number:.5 number:1.5e-3 number:0xFFn number:0b10 number:0o7 number:1 name:e number:2n\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"strings\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"'a\5C'b' \22c\22 'd\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"string:'a\5C'b' string:\22c\22 string:'d\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"comments\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a // b /* c\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"name:a comment:// b /* c\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a block comment\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a /* b */ c\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:a comment:/* b */ name:c\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"operators\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a ??= b >>>= c ... => ?? ++ ** <<= !== ~ @\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"name:a ??= name:b >>>= name:c ... => ?? ++ ** <<= !== ~ @\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"an optional member\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a?.b\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"name:a ?. name:b\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a condition with a number\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a?.5:1\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:a ? number:.5 : number:1\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a \5C b\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"name:a unknown:\5C name:b\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nothing\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"  \09 \00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a type\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"type A = B\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"keyword:type type:A = type:B\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a name type\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"type = from.of\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"name:type = name:from . name:of\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"from a file\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"export { a } from 'b'\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"keyword:export { name:a } keyword:from string:'b'\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a resource\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"using a = b\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"keyword:using name:a = name:b\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a name using\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"const using = 1\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"keyword:const name:using = number:1\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"one that is read\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"using.a + using\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"name:using . name:a + name:using\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a loop\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"for (const of of from)\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"keyword:for ( keyword:const name:of keyword:of name:from )\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"/ number:2 comment:// src/*\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"const h = \00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c" / 2 // matches src/*\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"keyword:const name:h = name:\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c" / number:2 comment:// matches src/*\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c" /= 2 // src/*\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"name:\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c" /= number:2 comment:// src/*\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a = \00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"/ 2 // src/*\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" /* b */\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"abstract\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"as\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"async\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"await\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"catch\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"declare\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"delete\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"enum\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"finally\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"from\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"in\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"instanceof\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"of\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"private\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"protected\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"public\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"readonly\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"static\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"try\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"typeof\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"using\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"var\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"yield\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"a variable with the name of each keyword is divided\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a comment is no division\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"static /* a */ b\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"keyword:static comment:/* a */ name:b\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"nor is one to the end\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"static // a\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"keyword:static comment:// a\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a method of\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"static of(a)\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"keyword:static function:of ( name:a )\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a loop of brackets\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a of (b)\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"name:a keyword:of ( name:b )\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"and one after a keyword and a name\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"static a of (b)\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"keyword:static name:a keyword:of ( name:b )\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"readonly as i32\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"keyword:readonly keyword:as type:i32\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a loop of async\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"for (const async of a)\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"keyword:for ( keyword:const name:async keyword:of name:a )\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"no operand starts with a stroke\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"typeof /b/\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"name:typeof / name:b /\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a = 1\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"in that starts a line\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"in / 2 / 3\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"keyword:in regexp:/ 2 / number:3\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"as that starts a line\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"as / 2 / 3\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:as / number:2 / number:3\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a = static\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"of after a line\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"of (a)\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"keyword:of ( name:a )\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"in keeps its operand\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a in /b/\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"name:a keyword:in regexp:/b/\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and so after a word\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"async instanceof /b/\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"keyword:async keyword:instanceof regexp:/b/\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"keyword:\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"function:\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"get\00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"set\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"override\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"accessor\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"const\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"let\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" a\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(a)\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" (a)\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"[a]\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" [a]\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"for (\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" of\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"keyword:for ( keyword:\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" name:\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c" keyword:of \00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"the of of a loop, and its variable\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a cast of await\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"await as i32\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"keyword:await keyword:as type:i32\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a cast that is awaited\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"await as as i32\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"keyword:await name:as keyword:as type:i32\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"the word typeof before of\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"typeof of as i32\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"keyword:typeof name:of keyword:as type:i32\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a cast of type\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"type as i32\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:type keyword:as type:i32\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a loop of using\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"using of xs\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:using keyword:of name:xs\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a type named of\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"type of = i32\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"keyword:type name:of = type:i32\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a generic type named T\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"type T<A> = A\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"keyword:type type:T < type:A > = type:A\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a variable named using\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"using { a }\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"name:using { name:a }\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a test of type\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"type instanceof a\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"name:type keyword:instanceof name:a\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a check of type\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"type satisfies A\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"name:type \00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"an interface named of\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"interface of {\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"keyword:interface name:of {\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a loop after a member const\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a.const of (b)\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"name:a . keyword:const keyword:of ( name:b )\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a loop after a member get\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a.get of (b)\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"name:a . name:get keyword:of ( name:b )\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a loop after a pattern\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"{ get } of (b)\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"{ name:get } keyword:of ( name:b )\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"an object type\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"type { a }\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"keyword:type { name:a }\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"override /* c */ of<T>(a: T)\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"get /* get */ of (a)\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"keyword:of\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a method after a comment\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"if (b) \00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c" /= 2 // by\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"regexp:\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a division that assigns\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"one more of\00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"if (a) of++\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"keyword:if ( name:a ) name:of ++\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a generic type named of\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"type of<A> = A\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"keyword:type name:of < type:A > = type:A\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a method of after a brace\00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"} of(a)\00" }, align 8
@.str.237 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"} keyword:of ( name:a )\00" }, align 8
@.str.238 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a method as with a space\00" }, align 8
@.str.239 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"get as (a)\00" }, align 8
@.str.240 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"name:get keyword:as ( name:a )\00" }, align 8
@.str.241 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a method static\00" }, align 8
@.str.242 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"static(a)\00" }, align 8
@.str.243 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"keyword:static ( name:a )\00" }, align 8
@.str.244 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a class type\00" }, align 8
@.str.245 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"class type {\00" }, align 8
@.str.246 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"keyword:class keyword:type {\00" }, align 8
@.str.247 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"for (const\00" }, align 8
@.str.248 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a loop on two lines\00" }, align 8
@.str.249 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"await of a)\00" }, align 8
@.str.250 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"keyword:await name:of name:a )\00" }, align 8
@.str.251 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"as that ends a line\00" }, align 8
@.str.252 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"(static as\00" }, align 8
@.str.253 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"( keyword:static name:as\00" }, align 8
@.str.254 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"abstract \00" }, align 8
@.str.255 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"async \00" }, align 8
@.str.256 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"declare \00" }, align 8
@.str.257 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"private \00" }, align 8
@.str.258 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"protected \00" }, align 8
@.str.259 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"public \00" }, align 8
@.str.260 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"public static \00" }, align 8
@.str.261 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"readonly \00" }, align 8
@.str.262 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"static \00" }, align 8
@.str.263 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"accessor \00" }, align 8
@.str.264 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"get \00" }, align 8
@.str.265 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"override \00" }, align 8
@.str.266 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"set \00" }, align 8
@.str.267 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"<T>(a: T): T {\00" }, align 8
@.str.268 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"?: i32\00" }, align 8
@.str.269 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"!: i32\00" }, align 8
@.str.270 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c": i32\00" }, align 8
@.str.271 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" = 1\00" }, align 8
@.str.272 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a method after a modifier\00" }, align 8
@.str.273 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"(a: i32): i32 {\00" }, align 8
@.str.274 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a generic method or a field\00" }, align 8
@.str.275 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a field that ends its line\00" }, align 8
@.str.276 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" // a\00" }, align 8
@.str.277 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" / 2\00" }, align 8
@.str.278 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a method after a word that is no keyword\00" }, align 8
@.str.279 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a generic one or a field\00" }, align 8
@.str.280 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a variable after a word that takes one\00" }, align 8
@.str.281 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"typeof \00" }, align 8
@.str.282 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"await \00" }, align 8
@.str.283 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"delete \00" }, align 8
@.str.284 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a = yield \00" }, align 8
@.str.285 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" in a\00" }, align 8
@.str.286 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" < 3\00" }, align 8
@.str.287 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one with the name that enum gives it\00" }, align 8
@.str.288 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"enum \00" }, align 8
@.str.289 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" {\00" }, align 8
@.str.290 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" \22a\22\00" }, align 8
@.str.291 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" 'a'\00" }, align 8
@.str.292 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" `a`\00" }, align 8
@.str.293 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a word with its operand\00" }, align 8
@.str.294 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"for (const async \00" }, align 8
@.str.295 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"for (const get \00" }, align 8
@.str.296 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a \00" }, align 8
@.str.297 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one before a bracket\00" }, align 8
@.str.298 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c" <T>a\00" }, align 8
@.str.299 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and one with no space\00" }, align 8
@.str.300 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"(a) \00" }, align 8
@.str.301 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a.get() \00" }, align 8
@.str.302 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"<T>a\00" }, align 8
@.str.303 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and the cast of one\00" }, align 8
@.str.304 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a loop over a match\00" }, align 8
@.str.305 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a of /`/g\00" }, align 8
@.str.306 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"name:a keyword:of regexp:/`/g\00" }, align 8
@.str.307 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and one after get\00" }, align 8
@.str.308 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"for (const get of /`/g\00" }, align 8
@.str.309 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"keyword:for ( keyword:const name:get keyword:of regexp:/`/g\00" }, align 8
@.str.310 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a regular expression\00" }, align 8
@.str.311 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a = /[/]\5C/b/gi\00" }, align 8
@.str.312 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"name:a = regexp:/[/]\5C/b/gi\00" }, align 8
@.str.313 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"one after a word\00" }, align 8
@.str.314 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"return /a/\00" }, align 8
@.str.315 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"keyword:return regexp:/a/\00" }, align 8
@.str.316 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"one after a not\00" }, align 8
@.str.317 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"!/a/\00" }, align 8
@.str.318 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"! regexp:/a/\00" }, align 8
@.str.319 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a division\00" }, align 8
@.str.320 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"a / b / c\00" }, align 8
@.str.321 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"name:a / name:b / name:c\00" }, align 8
@.str.322 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"one after a bracket\00" }, align 8
@.str.323 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"(a) / b / c\00" }, align 8
@.str.324 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"( name:a ) / name:b / name:c\00" }, align 8
@.str.325 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"one after this\00" }, align 8
@.str.326 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"this / b / c\00" }, align 8
@.str.327 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"keyword:this / name:b / name:c\00" }, align 8
@.str.328 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"one after a step\00" }, align 8
@.str.329 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a++ / b / c\00" }, align 8
@.str.330 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"name:a ++ / name:b / name:c\00" }, align 8
@.str.331 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"one after a name that is there\00" }, align 8
@.str.332 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a! / b / c\00" }, align 8
@.str.333 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"name:a ! / name:b / name:c\00" }, align 8
@.str.334 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"one after a member that is a keyword\00" }, align 8
@.str.335 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a.default / 2 // b/*\00" }, align 8
@.str.336 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"name:a . keyword:default / number:2 comment:// b/*\00" }, align 8
@.str.337 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"with a quote behind it\00" }, align 8
@.str.338 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a.default / `b/c`\00" }, align 8
@.str.339 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"name:a . keyword:default / template:`b/c`\00" }, align 8
@.str.340 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an optional one\00" }, align 8
@.str.341 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a?.class / b / c\00" }, align 8
@.str.342 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"name:a ?. keyword:class / name:b / name:c\00" }, align 8
@.str.343 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"behind a comment\00" }, align 8
@.str.344 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a. /* x */ case / b / c\00" }, align 8
@.str.345 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"name:a . comment:/* x */ keyword:case / name:b / name:c\00" }, align 8
@.str.346 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a spread is no dot\00" }, align 8
@.str.347 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"...new /b/\00" }, align 8
@.str.348 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"... keyword:new regexp:/b/\00" }, align 8
@.str.349 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a keyword behind a member\00" }, align 8
@.str.350 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a.b in /c/\00" }, align 8
@.str.351 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"name:a . name:b keyword:in regexp:/c/\00" }, align 8
@.str.352 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"one with no end\00" }, align 8
@.str.353 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"= /a\00" }, align 8
@.str.354 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"= / name:a\00" }, align 8
@.str.355 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"one that the class of another hid\00" }, align 8
@.str.356 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"(/[(/a/\00" }, align 8
@.str.357 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"( / [ ( regexp:/a/\00" }, align 8
@.str.358 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"(/[(/a/[\00" }, align 8
@.str.359 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"( / [ ( regexp:/a/ [\00" }, align 8
@.str.360 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"one behind many with no end\00" }, align 8
@.str.361 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"(/[(/[(/[(/a/\00" }, align 8
@.str.362 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"( / [ ( / [ ( / [ ( regexp:/a/\00" }, align 8
@.str.363 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"many with no end are read once\00" }, align 8
@.str.364 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"(/[\00" }, align 8
@.str.365 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and many with no bracket\00" }, align 8
@.str.366 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/\5C\00" }, align 8
@.str.367 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and soon\00" }, align 8
@.str.368 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one that only a class ends\00" }, align 8
@.str.369 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"(/[(/[/]\00" }, align 8
@.str.370 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"( / [ ( / [ / ]\00" }, align 8
@.str.371 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a line that ends a value\00" }, align 8
@.str.372 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.373 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"name:a\00" }, align 8
@.str.374 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"is divided by the next\00" }, align 8
@.str.375 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"/ b / c\00" }, align 8
@.str.376 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"/ name:b / name:c\00" }, align 8
@.str.377 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"one that does not\00" }, align 8
@.str.378 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.379 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"is not\00" }, align 8
@.str.380 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"regexp:/ b / name:c\00" }, align 8
@.str.381 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a dot that ends a line\00" }, align 8
@.str.382 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a.\00" }, align 8
@.str.383 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"name:a .\00" }, align 8
@.str.384 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"is before the keyword of the next\00" }, align 8
@.str.385 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"case / b / c\00" }, align 8
@.str.386 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"keyword:case / name:b / name:c\00" }, align 8
@.str.387 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"one before a comment\00" }, align 8
@.str.388 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a. // b\00" }, align 8
@.str.389 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"name:a . comment:// b\00" }, align 8
@.str.390 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and an empty line\00" }, align 8
@.str.391 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and a comment over lines\00" }, align 8
@.str.392 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"/* c\00" }, align 8
@.str.393 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"comment:/* c\00" }, align 8
@.str.394 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"that ends\00" }, align 8
@.str.395 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"d */\00" }, align 8
@.str.396 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"comment:d */\00" }, align 8
@.str.397 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"is too\00" }, align 8
@.str.398 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"case\00" }, align 8
@.str.399 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"keyword:case\00" }, align 8
@.str.400 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and a line after that divides\00" }, align 8
@.str.401 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a keyword that is no member\00" }, align 8
@.str.402 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"is before a value\00" }, align 8
@.str.403 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"the first line\00" }, align 8
@.str.404 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"#!/bin/a\00" }, align 8
@.str.405 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"comment:#!/bin/a\00" }, align 8
@.str.406 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"only the first\00" }, align 8
@.str.407 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"unknown:#!/bin/a\00" }, align 8
@.str.408 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a comment opens\00" }, align 8
@.str.409 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a /* b\00" }, align 8
@.str.410 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"name:a comment:/* b\00" }, align 8
@.str.411 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"and goes on\00" }, align 8
@.str.412 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"comment:const\00" }, align 8
@.str.413 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"over an empty line\00" }, align 8
@.str.414 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and closes\00" }, align 8
@.str.415 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"c */ d\00" }, align 8
@.str.416 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"comment:c */ name:d\00" }, align 8
@.str.417 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a string goes on\00" }, align 8
@.str.418 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"= 'a\5C\00" }, align 8
@.str.419 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"= string:'a\5C\00" }, align 8
@.str.420 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"to its quote\00" }, align 8
@.str.421 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"b' + c\00" }, align 8
@.str.422 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"string:b' + name:c\00" }, align 8
@.str.423 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one with the other quote\00" }, align 8
@.str.424 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"= \22a\5C\00" }, align 8
@.str.425 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"= string:\22a\5C\00" }, align 8
@.str.426 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"too\00" }, align 8
@.str.427 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"b'\22 + c\00" }, align 8
@.str.428 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"string:b'\22 + name:c\00" }, align 8
@.str.429 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one that is not carried\00" }, align 8
@.str.430 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"= 'a\00" }, align 8
@.str.431 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"= string:'a\00" }, align 8
@.str.432 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"ends with its line\00" }, align 8
@.str.433 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.434 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"name:b\00" }, align 8
@.str.435 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one before an empty line\00" }, align 8
@.str.436 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ends\00" }, align 8
@.str.437 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"there\00" }, align 8
@.str.438 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a template opens\00" }, align 8
@.str.439 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"= `a $\00" }, align 8
@.str.440 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"= template:`a $\00" }, align 8
@.str.441 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"has code\00" }, align 8
@.str.442 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"b${ {\00" }, align 8
@.str.443 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"template:b ${ {\00" }, align 8
@.str.444 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"over a line\00" }, align 8
@.str.445 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"c: `d${1}` } + 2\00" }, align 8
@.str.446 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"name:c : template:`d ${ number:1 } template:` } + number:2\00" }, align 8
@.str.447 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"}e` + f\00" }, align 8
@.str.448 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"} template:e` + name:f\00" }, align 8
@.str.449 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"one with an escape\00" }, align 8
@.str.450 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"`\5C${a}\5C`` b\00" }, align 8
@.str.451 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"template:`\5C${a}\5C`` name:b\00" }, align 8
@.str.452 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a brace that closes nothing\00" }, align 8
@.str.453 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"} a\00" }, align 8
@.str.454 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"} name:a\00" }, align 8
@.str.455 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"leaves the state of a name\00" }, align 8
@.str.456 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"`${ {{{{{{{\00" }, align 8
@.str.457 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"template:` ${ { { { { { { {\00" }, align 8
@.str.458 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"seven levels of seven braces are kept\00" }, align 8
@.str.459 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"}}}}}}} }`\00" }, align 8
@.str.460 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"} } } } } } } } template:`\00" }, align 8
@.str.461 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and closed\00" }, align 8
@.str.462 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"`${\00" }, align 8
@.str.463 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"an eighth level is read\00" }, align 8
@.str.464 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"`${ a\00" }, align 8
@.str.465 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"template:` ${ name:a\00" }, align 8
@.str.466 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"on its line\00" }, align 8
@.str.467 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"}` b\00" }, align 8
@.str.468 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"unknown:}` b\00" }, align 8
@.str.469 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and what follows is plain\00" }, align 8
@.str.470 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"const /* \00" }, align 8
@.str.471 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"unknown:const /* \00" }, align 8
@.str.472 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"one that its line closes\00" }, align 8
@.str.473 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"`${ a }`\00" }, align 8
@.str.474 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"template:` ${ name:a } template:`\00" }, align 8
@.str.475 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"loses nothing\00" }, align 8
@.str.476 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"}`\00" }, align 8
@.str.477 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"} template:`\00" }, align 8
@.str.478 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"`${ {{{{{{{{\00" }, align 8
@.str.479 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"an eighth brace is too many\00" }, align 8
@.str.480 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"unknown:a\00" }, align 8
@.str.481 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"{{{{{{{{{{\00" }, align 8
@.str.482 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"outside of a template it is not\00" }, align 8
@.str.483 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"sixty-four levels on a line\00" }, align 8
@.str.484 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"read\00" }, align 8
@.str.485 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"one more is plain\00" }, align 8
@.str.486 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.str.487 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a line with no tokens has none at a place\00" }, align 8
@.str.488 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a line as long as is kept\00" }, align 8
@.str.489 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a longer one is cut\00" }, align 8
@.str.490 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ab  c(\00" }, align 8
@.str.491 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"the next is not\00" }, align 8
@.str.492 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"the token at a place\00" }, align 8
@.str.493 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"at the end of one\00" }, align 8
@.str.494 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"between two\00" }, align 8
@.str.495 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"where one starts at the end of another\00" }, align 8
@.str.496 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"at the end\00" }, align 8
@.str.497 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"past it\00" }, align 8
@.str.498 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"before the line\00" }, align 8
@.str.499 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a token the line does not have\00" }, align 8
@.str.500 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"has no kind\00" }, align 8
@.str.501 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a part of the bytes\00" }, align 8
@.str.502 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"is of its own kind\00" }, align 8
@.str.503 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a line out of the bytes is what they have\00" }, align 8
@.str.504 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"ui editor tokens\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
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
declare void @nish.LineTokens.constructor(%struct.LineTokens* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #2
declare noundef i32 @nish.LineTokens.startOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.endOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.kindOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.indexAt(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #4
declare noundef i32 @nish.LineTokens.startsBefore(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #4
declare noundef i32 @nish.LineTokens.read(%struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.lexLine(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.LineLexer.constructor(%struct.LineLexer* noundef nonnull noalias align 8 dereferenceable(64) nocapture) #2
declare void @nish.LineLexer.begin(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.LineLexer.state(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #3
declare noundef zeroext i1 @nish.LineLexer.next(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #0
declare noundef zeroext i1 @nish.LineLexer.token(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.LineLexer.comment(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.text(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.template(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.enter(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.LineLexer.code(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef i32 @nish.LineLexer.regExpEnd(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.operator(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.name(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.LineLexer.hasSmall(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.LineLexer.isAfterModifier(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.LineLexer.isBeforeName(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.LineLexer.isKeyword(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext, i32 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #6
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare double @nish_date_now() #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #7
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare i64 @llvm.smax.i64(i64, i64) #1
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #1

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @utf8Bytes(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = bitcast i8* %text to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = sext i32 %2 to i64
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 %3, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 %3, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = call i8* @nish_alloc_struct(i64 %3)
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %3, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %5, %struct.nish_array** %bytes.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = bitcast i8* %text to i64*
  %17 = load i64, i64* %16, align 8
  %18 = trunc i64 %17 to i32
  %19 = icmp slt i32 %15, %18
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load i32, i32* %i.addr, align 4
  %21 = trunc i64 %12 to i32
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %for.cond ], [ %22, %land.rhs ]
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = getelementptr inbounds i8, i8* %text, i64 8
  %29 = getelementptr inbounds i8, i8* %28, i64 %27
  %30 = load i8, i8* %29, align 1
  %31 = zext i8 %30 to i32
  %32 = trunc i32 %31 to i8
  %33 = bitcast i8* %14 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 %25
  store i8 %32, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  ret %struct.nish_array* %37
}

define internal noundef nonnull align 8 i8* @markOf(i32 noundef %kind) #1 {
entry:
  switch i32 %kind, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
    i32 4, label %sw.case.3
    i32 5, label %sw.case.4
    i32 6, label %sw.case.5
    i32 7, label %sw.case.6
    i32 8, label %sw.case.7
    i32 9, label %sw.case.8
    i32 10, label %sw.case.9
  ]

sw.case:
  ret i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*)

sw.case.2:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*)

sw.case.3:
  ret i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*)

sw.case.4:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*)

sw.case.5:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*)

sw.case.6:
  ret i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*)

sw.case.7:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*)

sw.case.8:
  ret i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*)

sw.case.9:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*)
}

define internal noundef nonnull align 8 i8* @Reader.line(%struct.Reader* noundef nonnull align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %length.addr = alloca i32, align 4
  %shown.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %word.addr = alloca i8*, align 8
  %mark.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Reader, %struct.Reader* %this, i32 0, i32 1
  %1 = load %struct.LineTokens*, %struct.LineTokens** %0, align 8, !tbaa !18
  store %struct.LineTokens* %1, %struct.LineTokens** %tokens.addr, align 8
  %2 = call %struct.nish_array* @utf8Bytes(i8* %text)
  store %struct.nish_array* %2, %struct.nish_array** %bytes.addr, align 8
  %3 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  store i32 %6, i32* %length.addr, align 4
  %7 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %8 = load i32, i32* %length.addr, align 4
  %9 = getelementptr inbounds %struct.Reader, %struct.Reader* %this, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !19
  %11 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %12 = call i32 @nish.lexLine(%struct.nish_array* %7, i32 0, i32 %8, i32 %10, %struct.LineTokens* %11)
  %13 = getelementptr inbounds %struct.Reader, %struct.Reader* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %shown.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %19 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %18, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !22
  %21 = icmp slt i32 %17, %20
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %23 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %24 = load i32, i32* %i.addr, align 4
  %25 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %23, i32 %24)
  %26 = sext i32 %25 to i64
  %27 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %28 = load i32, i32* %i.addr, align 4
  %29 = call i32 @nish.LineTokens.endOf(%struct.LineTokens* %27, i32 %28)
  %30 = sext i32 %29 to i64
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ule i64 %26, %30
  %34 = icmp ule i64 %30, %32
  %35 = and i1 %33, %34
  br i1 %35, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 %26, i64 %30, i64 %32)
  unreachable

bytes.ok:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = getelementptr inbounds i8, i8* %37, i64 %26
  %39 = sub i64 %30, %26
  %40 = call i8* @nish_str_new(i8* %38, i64 %39)
  store i8* %40, i8** %word.addr, align 8
  %41 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %42 = load i32, i32* %i.addr, align 4
  %43 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %41, i32 %42)
  %44 = call i8* @markOf(i32 %43)
  store i8* %44, i8** %mark.addr, align 8
  %45 = load %struct.nish_array*, %struct.nish_array** %shown.addr, align 8
  %46 = load i8*, i8** %mark.addr, align 8
  %47 = load i8*, i8** %mark.addr, align 8
  %48 = call zeroext i1 @nish_str_eq(i8* %47, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br i1 %48, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %49 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), %cond.false ]
  %50 = call i8* @nish_str_concat(i8* %46, i8* %49)
  %51 = load i8*, i8** %word.addr, align 8
  %52 = call i8* @nish_str_concat(i8* %50, i8* %51)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = icmp eq i64 %54, %56
  br i1 %57, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %45, i64 8)
  br label %push.store

push.store:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %54
  store i8* %52, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %62 = add i64 %54, 1
  store i64 %62, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  br label %for.inc

for.inc:
  %64 = load i32, i32* %i.addr, align 4
  %65 = add nsw i32 %64, 1
  store i32 %65, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %66 = load %struct.nish_array*, %struct.nish_array** %shown.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*) to i64*
  %70 = load i64, i64* %69, align 8
  %71 = sub i64 %68, 1
  %72 = mul i64 %70, %71
  %73 = icmp eq i64 %68, 0
  %74 = select i1 %73, i64 0, i64 %72
  store i64 %74, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %75 = load i64, i64* %join.at, align 8
  %76 = icmp ult i64 %75, %68
  br i1 %76, label %join.sum.body, label %join.copy

join.sum.body:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %79 = bitcast i8* %78 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 %75
  %81 = load i8*, i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %82 = load i64, i64* %join.total, align 8
  %83 = bitcast i8* %81 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = add i64 %82, %84
  store i64 %85, i64* %join.total, align 8
  %86 = add i64 %75, 1
  store i64 %86, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %87 = load i64, i64* %join.total, align 8
  %88 = icmp ugt i64 %87, 2147483647
  %89 = add i64 %87, 9
  %90 = select i1 %88, i64 4611686018427387904, i64 %89
  %91 = call i8* @nish_alloc_struct(i64 %90)
  %92 = bitcast i8* %91 to i64*
  store i64 %87, i64* %92, align 8
  %93 = getelementptr inbounds i8, i8* %91, i64 8
  store i8* %93, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %94 = load i64, i64* %join.at, align 8
  %95 = icmp ult i64 %94, %68
  br i1 %95, label %join.part, label %join.end

join.part:
  %96 = load i8*, i8** %join.p, align 8
  %97 = icmp eq i64 %94, 0
  %98 = select i1 %97, i64 0, i64 %70
  %99 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %96, i8* %99, i64 %98, i1 false)
  %100 = getelementptr inbounds i8, i8* %96, i64 %98
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %103 = bitcast i8* %102 to i8**
  %104 = getelementptr inbounds i8*, i8** %103, i64 %94
  %105 = load i8*, i8** %104, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %106 = bitcast i8* %105 to i64*
  %107 = load i64, i64* %106, align 8
  %108 = getelementptr inbounds i8, i8* %105, i64 8
  %109 = icmp eq i64 %107, 1
  br i1 %109, label %join.byte, label %join.bulk

join.byte:
  %110 = load i8, i8* %108, align 1
  store i8 %110, i8* %100, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %100, i8* %108, i64 %107, i1 false)
  br label %join.next

join.next:
  %111 = getelementptr inbounds i8, i8* %100, i64 %107
  store i8* %111, i8** %join.p, align 8
  %112 = add i64 %94, 1
  store i64 %112, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %113 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %113, align 1
  ret i8* %91
}

define internal void @Reader.constructor(%struct.Reader* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.LineTokens*
  call void @nish.LineTokens.constructor(%struct.LineTokens* %1)
  %2 = getelementptr inbounds %struct.Reader, %struct.Reader* %this, i32 0, i32 1
  store %struct.LineTokens* %1, %struct.LineTokens** %2, align 8, !tbaa !18
  %3 = getelementptr inbounds %struct.Reader, %struct.Reader* %this, i32 0, i32 0
  store i32 6, i32* %3, align 4, !tbaa !19
  ret void
}

define internal noundef nonnull align 8 i8* @alone(i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %0 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %1 = getelementptr inbounds %struct.Reader, %struct.Reader* %0, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !19
  %2 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @Reader.line(%struct.Reader* %2, i8* %text)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  ret i8* %5
}

define internal void @checkKinds(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.14 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %0, i8* bitcast ({ i64, [43 x i8] }* @.str.15 to i8*))
  %2 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.16 to i8*), i8* %2, i8* bitcast ({ i64, [50 x i8] }* @.str.18 to i8*))
  %4 = call i8* @alone(i8* bitcast ({ i64, [21 x i8] }* @.str.20 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.19 to i8*), i8* %4, i8* bitcast ({ i64, [50 x i8] }* @.str.21 to i8*))
  %6 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.23 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.22 to i8*), i8* %6, i8* bitcast ({ i64, [21 x i8] }* @.str.24 to i8*))
  %8 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.26 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*), i8* %8, i8* bitcast ({ i64, [46 x i8] }* @.str.27 to i8*))
  %10 = call i8* @alone(i8* bitcast ({ i64, [21 x i8] }* @.str.29 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.28 to i8*), i8* %10, i8* bitcast ({ i64, [60 x i8] }* @.str.30 to i8*))
  %12 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.32 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.31 to i8*), i8* %12, i8* bitcast ({ i64, [35 x i8] }* @.str.33 to i8*))
  %14 = call i8* @alone(i8* bitcast ({ i64, [37 x i8] }* @.str.35 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.34 to i8*), i8* %14, i8* bitcast ({ i64, [106 x i8] }* @.str.36 to i8*))
  %16 = call i8* @alone(i8* bitcast ({ i64, [14 x i8] }* @.str.38 to i8*))
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.37 to i8*), i8* %16, i8* bitcast ({ i64, [35 x i8] }* @.str.39 to i8*))
  %18 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.41 to i8*))
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.40 to i8*), i8* %18, i8* bitcast ({ i64, [25 x i8] }* @.str.42 to i8*))
  %20 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.44 to i8*))
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.43 to i8*), i8* %20, i8* bitcast ({ i64, [30 x i8] }* @.str.45 to i8*))
  %22 = call i8* @alone(i8* bitcast ({ i64, [43 x i8] }* @.str.47 to i8*))
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.46 to i8*), i8* %22, i8* bitcast ({ i64, [58 x i8] }* @.str.48 to i8*))
  %24 = call i8* @alone(i8* bitcast ({ i64, [5 x i8] }* @.str.50 to i8*))
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.49 to i8*), i8* %24, i8* bitcast ({ i64, [17 x i8] }* @.str.51 to i8*))
  %26 = call i8* @alone(i8* bitcast ({ i64, [7 x i8] }* @.str.53 to i8*))
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.52 to i8*), i8* %26, i8* bitcast ({ i64, [30 x i8] }* @.str.54 to i8*))
  %28 = call i8* @alone(i8* bitcast ({ i64, [6 x i8] }* @.str.55 to i8*))
  %29 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), i8* %28, i8* bitcast ({ i64, [24 x i8] }* @.str.56 to i8*))
  %30 = call i8* @alone(i8* bitcast ({ i64, [5 x i8] }* @.str.58 to i8*))
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.57 to i8*), i8* %30, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  ret void
}

define internal void @checkWords(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.60 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.59 to i8*), i8* %0, i8* bitcast ({ i64, [29 x i8] }* @.str.61 to i8*))
  %2 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.63 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.62 to i8*), i8* %2, i8* bitcast ({ i64, [32 x i8] }* @.str.64 to i8*))
  %4 = call i8* @alone(i8* bitcast ({ i64, [22 x i8] }* @.str.66 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.65 to i8*), i8* %4, i8* bitcast ({ i64, [50 x i8] }* @.str.67 to i8*))
  %6 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.69 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.68 to i8*), i8* %6, i8* bitcast ({ i64, [30 x i8] }* @.str.70 to i8*))
  %8 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.72 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.71 to i8*), i8* %8, i8* bitcast ({ i64, [36 x i8] }* @.str.73 to i8*))
  %10 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.75 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.74 to i8*), i8* %10, i8* bitcast ({ i64, [33 x i8] }* @.str.76 to i8*))
  %12 = call i8* @alone(i8* bitcast ({ i64, [23 x i8] }* @.str.78 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.77 to i8*), i8* %12, i8* bitcast ({ i64, [59 x i8] }* @.str.79 to i8*))
  ret void
}

define internal noundef i32 @manyRegExps(i8* noundef nonnull noalias readonly align 8 nocapture %part) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 100000
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %part, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %19 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %20 = getelementptr inbounds %struct.Reader, %struct.Reader* %19, i32 0, i32 0
  store i32 0, i32* %20, align 4, !tbaa !19
  %21 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*) to i64*
  %25 = load i64, i64* %24, align 8
  %26 = sub i64 %23, 1
  %27 = mul i64 %25, %26
  %28 = icmp eq i64 %23, 0
  %29 = select i1 %28, i64 0, i64 %27
  store i64 %29, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %30 = load i64, i64* %join.at, align 8
  %31 = icmp ult i64 %30, %23
  br i1 %31, label %join.sum.body, label %join.copy

join.sum.body:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %30
  %36 = load i8*, i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %37 = load i64, i64* %join.total, align 8
  %38 = bitcast i8* %36 to i64*
  %39 = load i64, i64* %38, align 8
  %40 = add i64 %37, %39
  store i64 %40, i64* %join.total, align 8
  %41 = add i64 %30, 1
  store i64 %41, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %42 = load i64, i64* %join.total, align 8
  %43 = icmp ugt i64 %42, 2147483647
  %44 = add i64 %42, 9
  %45 = select i1 %43, i64 4611686018427387904, i64 %44
  %46 = call i8* @nish_alloc_struct(i64 %45)
  %47 = bitcast i8* %46 to i64*
  store i64 %42, i64* %47, align 8
  %48 = getelementptr inbounds i8, i8* %46, i64 8
  store i8* %48, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %49 = load i64, i64* %join.at, align 8
  %50 = icmp ult i64 %49, %23
  br i1 %50, label %join.part, label %join.end

join.part:
  %51 = load i8*, i8** %join.p, align 8
  %52 = icmp eq i64 %49, 0
  %53 = select i1 %52, i64 0, i64 %25
  %54 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %51, i8* %54, i64 %53, i1 false)
  %55 = getelementptr inbounds i8, i8* %51, i64 %53
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %57 to i8**
  %59 = getelementptr inbounds i8*, i8** %58, i64 %49
  %60 = load i8*, i8** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %61 = bitcast i8* %60 to i64*
  %62 = load i64, i64* %61, align 8
  %63 = getelementptr inbounds i8, i8* %60, i64 8
  %64 = icmp eq i64 %62, 1
  br i1 %64, label %join.byte, label %join.bulk

join.byte:
  %65 = load i8, i8* %63, align 1
  store i8 %65, i8* %55, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %55, i8* %63, i64 %62, i1 false)
  br label %join.next

join.next:
  %66 = getelementptr inbounds i8, i8* %55, i64 %62
  store i8* %66, i8** %join.p, align 8
  %67 = add i64 %49, 1
  store i64 %67, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %68 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %68, align 1
  %69 = call %struct.nish_array* @utf8Bytes(i8* %46)
  store %struct.nish_array* %69, %struct.nish_array** %bytes.addr, align 8
  %70 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %71 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = trunc i64 %73 to i32
  %75 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %76 = getelementptr inbounds %struct.Reader, %struct.Reader* %75, i32 0, i32 0
  %77 = load i32, i32* %76, align 4, !tbaa !19
  %78 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %79 = getelementptr inbounds %struct.Reader, %struct.Reader* %78, i32 0, i32 1
  %80 = load %struct.LineTokens*, %struct.LineTokens** %79, align 8, !tbaa !18
  %81 = call i32 @nish.lexLine(%struct.nish_array* %70, i32 0, i32 %74, i32 %77, %struct.LineTokens* %80)
  %82 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %83 = getelementptr inbounds %struct.Reader, %struct.Reader* %82, i32 0, i32 1
  %84 = load %struct.LineTokens*, %struct.LineTokens** %83, align 8, !tbaa !18
  %85 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %84, i32 0, i32 0
  %86 = load i32, i32* %85, align 4, !tbaa !22
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %86
}

define internal noundef zeroext i1 @isDivided(i8* noundef nonnull noalias readonly align 8 nocapture %word) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %next.addr = alloca i8*, align 8
  %isOnLine.addr = alloca i1, align 1
  %isInPlace.addr = alloca i1, align 1
  %isOnNext.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  store i8* bitcast ({ i64, [28 x i8] }* @.str.80 to i8*), i8** %next.addr, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.81 to i8*), i8* %word)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [22 x i8] }* @.str.82 to i8*))
  %2 = call i8* @alone(i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.83 to i8*), i8* %word)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [37 x i8] }* @.str.84 to i8*))
  %5 = call zeroext i1 @nish_str_eq(i8* %2, i8* %4)
  store i1 %5, i1* %isOnLine.addr, align 1
  %6 = call i8* @nish_str_concat(i8* %word, i8* bitcast ({ i64, [15 x i8] }* @.str.85 to i8*))
  %7 = call i8* @alone(i8* %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.86 to i8*), i8* %word)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [30 x i8] }* @.str.87 to i8*))
  %10 = call zeroext i1 @nish_str_eq(i8* %7, i8* %9)
  store i1 %10, i1* %isInPlace.addr, align 1
  %11 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.88 to i8*), i8* %word)
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @Reader.line(%struct.Reader* %11, i8* %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @Reader.line(%struct.Reader* %16, i8* bitcast ({ i64, [13 x i8] }* @.str.89 to i8*))
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = load i8*, i8** %next.addr, align 8
  %21 = call zeroext i1 @nish_str_eq(i8* %19, i8* %20)
  store i1 %21, i1* %isOnNext.addr, align 1
  %22 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %23 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.88 to i8*), i8* %word)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [9 x i8] }* @.str.90 to i8*))
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @Reader.line(%struct.Reader* %22, i8* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = load i1, i1* %isOnLine.addr, align 1
  br i1 %28, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %29 = load i1, i1* %isInPlace.addr, align 1
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %entry ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i1, i1* %isOnNext.addr, align 1
  br label %land.end.1

land.end.1:
  %32 = phi i1 [ false, %land.end.2 ], [ %31, %land.rhs.1 ]
  br i1 %32, label %land.rhs, label %land.end

land.rhs:
  %33 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @Reader.line(%struct.Reader* %33, i8* bitcast ({ i64, [13 x i8] }* @.str.89 to i8*))
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = load i8*, i8** %next.addr, align 8
  %38 = call zeroext i1 @nish_str_eq(i8* %36, i8* %37)
  br label %land.end

land.end:
  %39 = phi i1 [ false, %land.end.1 ], [ %38, %land.rhs ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i1 %39
}

define internal void @checkDivided(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [24 x i8*], align 8
  %others.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %word.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 24, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 24, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [24 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [9 x i8] }* @.str.91 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.92 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.93 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [6 x i8] }* @.str.94 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [6 x i8] }* @.str.95 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %10 = getelementptr inbounds i8*, i8** %4, i64 5
  store i8* bitcast ({ i64, [8 x i8] }* @.str.96 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %11 = getelementptr inbounds i8*, i8** %4, i64 6
  store i8* bitcast ({ i64, [7 x i8] }* @.str.97 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %12 = getelementptr inbounds i8*, i8** %4, i64 7
  store i8* bitcast ({ i64, [5 x i8] }* @.str.98 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %13 = getelementptr inbounds i8*, i8** %4, i64 8
  store i8* bitcast ({ i64, [8 x i8] }* @.str.99 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %14 = getelementptr inbounds i8*, i8** %4, i64 9
  store i8* bitcast ({ i64, [5 x i8] }* @.str.100 to i8*), i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %15 = getelementptr inbounds i8*, i8** %4, i64 10
  store i8* bitcast ({ i64, [3 x i8] }* @.str.101 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %16 = getelementptr inbounds i8*, i8** %4, i64 11
  store i8* bitcast ({ i64, [11 x i8] }* @.str.102 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %17 = getelementptr inbounds i8*, i8** %4, i64 12
  store i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %18 = getelementptr inbounds i8*, i8** %4, i64 13
  store i8* bitcast ({ i64, [8 x i8] }* @.str.104 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %19 = getelementptr inbounds i8*, i8** %4, i64 14
  store i8* bitcast ({ i64, [10 x i8] }* @.str.105 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %20 = getelementptr inbounds i8*, i8** %4, i64 15
  store i8* bitcast ({ i64, [7 x i8] }* @.str.106 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %21 = getelementptr inbounds i8*, i8** %4, i64 16
  store i8* bitcast ({ i64, [9 x i8] }* @.str.107 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %22 = getelementptr inbounds i8*, i8** %4, i64 17
  store i8* bitcast ({ i64, [7 x i8] }* @.str.108 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %23 = getelementptr inbounds i8*, i8** %4, i64 18
  store i8* bitcast ({ i64, [4 x i8] }* @.str.109 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %24 = getelementptr inbounds i8*, i8** %4, i64 19
  store i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %25 = getelementptr inbounds i8*, i8** %4, i64 20
  store i8* bitcast ({ i64, [7 x i8] }* @.str.110 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %26 = getelementptr inbounds i8*, i8** %4, i64 21
  store i8* bitcast ({ i64, [6 x i8] }* @.str.111 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %27 = getelementptr inbounds i8*, i8** %4, i64 22
  store i8* bitcast ({ i64, [4 x i8] }* @.str.112 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %28 = getelementptr inbounds i8*, i8** %4, i64 23
  store i8* bitcast ({ i64, [6 x i8] }* @.str.113 to i8*), i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %words.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %others.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %33 = load i64, i64* %forof.idx, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = icmp ult i64 %33, %35
  br i1 %36, label %forof.body, label %forof.end

forof.body:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %39 = bitcast i8* %38 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %33
  %41 = load i8*, i8** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %41, i8** %word.addr, align 8
  %42 = load i8*, i8** %word.addr, align 8
  %43 = call i1 @isDivided(i8* %42)
  %44 = xor i1 %43, true
  br i1 %44, label %if.then, label %if.end

if.then:
  %45 = load %struct.nish_array*, %struct.nish_array** %others.addr, align 8
  %46 = load i8*, i8** %word.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = icmp eq i64 %48, %50
  br i1 %51, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %45, i64 8)
  br label %push.store

push.store:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = bitcast i8* %53 to i8**
  %55 = getelementptr inbounds i8*, i8** %54, i64 %48
  store i8* %46, i8** %55, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %56 = add i64 %48, 1
  store i64 %56, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = trunc i64 %56 to i32
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %58 = load i64, i64* %forof.idx, align 8
  %59 = add i64 %58, 1
  store i64 %59, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %60 = load %struct.nish_array*, %struct.nish_array** %others.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*) to i64*
  %64 = load i64, i64* %63, align 8
  %65 = sub i64 %62, 1
  %66 = mul i64 %64, %65
  %67 = icmp eq i64 %62, 0
  %68 = select i1 %67, i64 0, i64 %66
  store i64 %68, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %69 = load i64, i64* %join.at, align 8
  %70 = icmp ult i64 %69, %62
  br i1 %70, label %join.sum.body, label %join.copy

join.sum.body:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = bitcast i8* %72 to i8**
  %74 = getelementptr inbounds i8*, i8** %73, i64 %69
  %75 = load i8*, i8** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %76 = load i64, i64* %join.total, align 8
  %77 = bitcast i8* %75 to i64*
  %78 = load i64, i64* %77, align 8
  %79 = add i64 %76, %78
  store i64 %79, i64* %join.total, align 8
  %80 = add i64 %69, 1
  store i64 %80, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %81 = load i64, i64* %join.total, align 8
  %82 = icmp ugt i64 %81, 2147483647
  %83 = add i64 %81, 9
  %84 = select i1 %82, i64 4611686018427387904, i64 %83
  %85 = call i8* @nish_alloc_struct(i64 %84)
  %86 = bitcast i8* %85 to i64*
  store i64 %81, i64* %86, align 8
  %87 = getelementptr inbounds i8, i8* %85, i64 8
  store i8* %87, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %88 = load i64, i64* %join.at, align 8
  %89 = icmp ult i64 %88, %62
  br i1 %89, label %join.part, label %join.end

join.part:
  %90 = load i8*, i8** %join.p, align 8
  %91 = icmp eq i64 %88, 0
  %92 = select i1 %91, i64 0, i64 %64
  %93 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %90, i8* %93, i64 %92, i1 false)
  %94 = getelementptr inbounds i8, i8* %90, i64 %92
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %97 = bitcast i8* %96 to i8**
  %98 = getelementptr inbounds i8*, i8** %97, i64 %88
  %99 = load i8*, i8** %98, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %100 = bitcast i8* %99 to i64*
  %101 = load i64, i64* %100, align 8
  %102 = getelementptr inbounds i8, i8* %99, i64 8
  %103 = icmp eq i64 %101, 1
  br i1 %103, label %join.byte, label %join.bulk

join.byte:
  %104 = load i8, i8* %102, align 1
  store i8 %104, i8* %94, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %94, i8* %102, i64 %101, i1 false)
  br label %join.next

join.next:
  %105 = getelementptr inbounds i8, i8* %94, i64 %101
  store i8* %105, i8** %join.p, align 8
  %106 = add i64 %88, 1
  store i64 %106, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %107 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %107, align 1
  %108 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.114 to i8*), i8* %85, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %109 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.116 to i8*))
  %110 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.115 to i8*), i8* %109, i8* bitcast ({ i64, [38 x i8] }* @.str.117 to i8*))
  %111 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.119 to i8*))
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.118 to i8*), i8* %111, i8* bitcast ({ i64, [28 x i8] }* @.str.120 to i8*))
  %113 = call i8* @alone(i8* bitcast ({ i64, [13 x i8] }* @.str.122 to i8*))
  %114 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.121 to i8*), i8* %113, i8* bitcast ({ i64, [38 x i8] }* @.str.123 to i8*))
  %115 = call i8* @alone(i8* bitcast ({ i64, [9 x i8] }* @.str.125 to i8*))
  %116 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.124 to i8*), i8* %115, i8* bitcast ({ i64, [29 x i8] }* @.str.126 to i8*))
  %117 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.128 to i8*))
  %118 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.127 to i8*), i8* %117, i8* bitcast ({ i64, [44 x i8] }* @.str.129 to i8*))
  %119 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.130 to i8*))
  %120 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.25 to i8*), i8* %119, i8* bitcast ({ i64, [37 x i8] }* @.str.131 to i8*))
  %121 = call i8* @alone(i8* bitcast ({ i64, [23 x i8] }* @.str.133 to i8*))
  %122 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.132 to i8*), i8* %121, i8* bitcast ({ i64, [59 x i8] }* @.str.134 to i8*))
  %123 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.136 to i8*))
  %124 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.135 to i8*), i8* %123, i8* bitcast ({ i64, [23 x i8] }* @.str.137 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %125 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %126 = call i64 @nish_arena_mark()
  %127 = call i8* @Reader.line(%struct.Reader* %125, i8* bitcast ({ i64, [6 x i8] }* @.str.138 to i8*))
  %128 = call i8* @nish_arena_keep(i64 %126, i8* %127)
  %129 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %130 = call i64 @nish_arena_mark()
  %131 = call i8* @Reader.line(%struct.Reader* %129, i8* bitcast ({ i64, [11 x i8] }* @.str.140 to i8*))
  %132 = call i8* @nish_arena_keep(i64 %130, i8* %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.139 to i8*), i8* %132, i8* bitcast ({ i64, [33 x i8] }* @.str.141 to i8*))
  %134 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %135 = call i64 @nish_arena_mark()
  %136 = call i8* @Reader.line(%struct.Reader* %134, i8* bitcast ({ i64, [11 x i8] }* @.str.143 to i8*))
  %137 = call i8* @nish_arena_keep(i64 %135, i8* %136)
  %138 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.142 to i8*), i8* %137, i8* bitcast ({ i64, [30 x i8] }* @.str.144 to i8*))
  %139 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %140 = call i64 @nish_arena_mark()
  %141 = call i8* @Reader.line(%struct.Reader* %139, i8* bitcast ({ i64, [11 x i8] }* @.str.145 to i8*))
  %142 = call i8* @nish_arena_keep(i64 %140, i8* %141)
  %143 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %144 = call i64 @nish_arena_mark()
  %145 = call i8* @Reader.line(%struct.Reader* %143, i8* bitcast ({ i64, [7 x i8] }* @.str.147 to i8*))
  %146 = call i8* @nish_arena_keep(i64 %144, i8* %145)
  %147 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.146 to i8*), i8* %146, i8* bitcast ({ i64, [22 x i8] }* @.str.148 to i8*))
  %148 = call i8* @alone(i8* bitcast ({ i64, [9 x i8] }* @.str.150 to i8*))
  %149 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.149 to i8*), i8* %148, i8* bitcast ({ i64, [29 x i8] }* @.str.151 to i8*))
  %150 = call i8* @alone(i8* bitcast ({ i64, [21 x i8] }* @.str.153 to i8*))
  %151 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.152 to i8*), i8* %150, i8* bitcast ({ i64, [44 x i8] }* @.str.154 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @kindIn(%struct.Reader* noundef nonnull align 8 dereferenceable(16) nocapture %reader, i8* noundef nonnull noalias readonly align 8 nocapture %before, i8* noundef nonnull noalias readonly align 8 nocapture %word, i8* noundef nonnull noalias readonly align 8 nocapture %after) #0 {
entry:
  %kinds.addr = alloca i8*, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @Reader.line(%struct.Reader* %reader, i8* bitcast ({ i64, [2 x i8] }* @.str.155 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* %before, i8* %word)
  %4 = call i8* @nish_str_concat(i8* %3, i8* %after)
  %5 = call i64 @nish_arena_mark()
  %6 = call i8* @Reader.line(%struct.Reader* %reader, i8* %4)
  %7 = call i8* @nish_arena_keep(i64 %5, i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  store i8* %8, i8** %kinds.addr, align 8
  %9 = load i8*, i8** %kinds.addr, align 8
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.156 to i8*), i8* %word)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %12 = call i64 @nish_str_index_of(i8* %9, i8* %11)
  %13 = icmp sge i64 %12, 0
  br i1 %13, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*)

if.end:
  %14 = load i8*, i8** %kinds.addr, align 8
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.157 to i8*), i8* %word)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %17 = call i64 @nish_str_index_of(i8* %14, i8* %16)
  %18 = icmp sge i64 %17, 0
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %19 = phi i8* [ bitcast ({ i64, [9 x i8] }* @.str.3 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %cond.false ]
  ret i8* %19
}

define internal void @checkPlaces(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %name, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %befores, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %afters, i8* noundef nonnull noalias readonly align 8 nocapture %kind) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %wrong.addr = alloca i8*, align 8
  %before.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %after.addr = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %word.addr = alloca i8*, align 8
  %forof.idx.2 = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %wrong.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %befores, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %befores, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %0
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %8, i8** %before.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %9 = load i64, i64* %forof.idx.1, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %afters, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = icmp ult i64 %9, %11
  br i1 %12, label %forof.body.1, label %forof.end.1

forof.body.1:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %afters, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8**
  %16 = getelementptr inbounds i8*, i8** %15, i64 %9
  %17 = load i8*, i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %17, i8** %after.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast [2 x i8*]* %arr.data to i8*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %20, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %20 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %24 = getelementptr inbounds i8*, i8** %22, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.92 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %25 = load i64, i64* %forof.idx.2, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = icmp ult i64 %25, %27
  br i1 %28, label %forof.body.2, label %forof.end.2

forof.body.2:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %31 = bitcast i8* %30 to i8**
  %32 = getelementptr inbounds i8*, i8** %31, i64 %25
  %33 = load i8*, i8** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %33, i8** %word.addr, align 8
  %34 = load i8*, i8** %wrong.addr, align 8
  %35 = call zeroext i1 @nish_str_eq(i8* %34, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br i1 %35, label %land.rhs, label %land.end

land.rhs:
  %36 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %37 = load i8*, i8** %before.addr, align 8
  %38 = load i8*, i8** %word.addr, align 8
  %39 = load i8*, i8** %after.addr, align 8
  %40 = call i8* @kindIn(%struct.Reader* %36, i8* %37, i8* %38, i8* %39)
  %41 = call zeroext i1 @nish_str_eq(i8* %40, i8* %kind)
  %42 = xor i1 %41, true
  br label %land.end

land.end:
  %43 = phi i1 [ false, %forof.body.2 ], [ %42, %land.rhs ]
  br i1 %43, label %if.then, label %if.end

if.then:
  %44 = load i8*, i8** %before.addr, align 8
  %45 = load i8*, i8** %word.addr, align 8
  %46 = call i8* @nish_str_concat(i8* %44, i8* %45)
  %47 = load i8*, i8** %after.addr, align 8
  %48 = call i8* @nish_str_concat(i8* %46, i8* %47)
  store i8* %48, i8** %wrong.addr, align 8
  br label %if.end

if.end:
  br label %forof.inc.2

forof.inc.2:
  %49 = load i64, i64* %forof.idx.2, align 8
  %50 = add i64 %49, 1
  store i64 %50, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  br label %forof.inc.1

forof.inc.1:
  %51 = load i64, i64* %forof.idx.1, align 8
  %52 = add i64 %51, 1
  store i64 %52, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  br label %forof.inc

forof.inc:
  %53 = load i64, i64* %forof.idx, align 8
  %54 = add i64 %53, 1
  store i64 %54, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %55 = load i8*, i8** %wrong.addr, align 8
  %56 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %name, i8* %55, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  ret void
}

define internal noundef zeroext i1 @startsWith(%struct.Reader* noundef nonnull align 8 dereferenceable(16) nocapture %reader, i8* noundef nonnull noalias readonly align 8 %prior, i8* noundef nonnull noalias readonly align 8 %line, i8* noundef nonnull noalias readonly align 8 nocapture %kinds) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @Reader.line(%struct.Reader* %reader, i8* %prior)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @Reader.line(%struct.Reader* %reader, i8* %line)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call zeroext i1 @nish_str_at(i8* %5, i64 0, i8* %kinds)
  call void @nish_arena_release(i64 %arena.mark)
  ret i1 %6
}

define internal noundef zeroext i1 @hasKind(%struct.Reader* noundef nonnull align 8 dereferenceable(16) nocapture %reader, i8* noundef nonnull noalias readonly align 8 %prior, i8* noundef nonnull noalias readonly align 8 %line, i8* noundef nonnull noalias readonly align 8 nocapture %kind) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @Reader.line(%struct.Reader* %reader, i8* %prior)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @Reader.line(%struct.Reader* %reader, i8* %line)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i64 @nish_str_index_of(i8* %5, i8* %kind)
  %7 = icmp sge i64 %6, 0
  call void @nish_arena_release(i64 %arena.mark)
  ret i1 %7
}

define internal void @checkLoops(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [28 x i8*], align 8
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %wrong.addr = alloca i8*, align 8
  %start.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8*], align 8
  %name.addr = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %after.addr = alloca i8*, align 8
  %forof.idx.2 = alloca i64, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i8*], align 8
  %line.addr = alloca i8*, align 8
  %kinds.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 28, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 28, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [28 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [9 x i8] }* @.str.91 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.92 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.93 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [6 x i8] }* @.str.94 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [6 x i8] }* @.str.95 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %10 = getelementptr inbounds i8*, i8** %4, i64 5
  store i8* bitcast ({ i64, [8 x i8] }* @.str.96 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %11 = getelementptr inbounds i8*, i8** %4, i64 6
  store i8* bitcast ({ i64, [7 x i8] }* @.str.97 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %12 = getelementptr inbounds i8*, i8** %4, i64 7
  store i8* bitcast ({ i64, [5 x i8] }* @.str.98 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %13 = getelementptr inbounds i8*, i8** %4, i64 8
  store i8* bitcast ({ i64, [8 x i8] }* @.str.99 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %14 = getelementptr inbounds i8*, i8** %4, i64 9
  store i8* bitcast ({ i64, [5 x i8] }* @.str.100 to i8*), i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %15 = getelementptr inbounds i8*, i8** %4, i64 10
  store i8* bitcast ({ i64, [3 x i8] }* @.str.101 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %16 = getelementptr inbounds i8*, i8** %4, i64 11
  store i8* bitcast ({ i64, [11 x i8] }* @.str.102 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %17 = getelementptr inbounds i8*, i8** %4, i64 12
  store i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %18 = getelementptr inbounds i8*, i8** %4, i64 13
  store i8* bitcast ({ i64, [8 x i8] }* @.str.104 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %19 = getelementptr inbounds i8*, i8** %4, i64 14
  store i8* bitcast ({ i64, [10 x i8] }* @.str.105 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %20 = getelementptr inbounds i8*, i8** %4, i64 15
  store i8* bitcast ({ i64, [7 x i8] }* @.str.106 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %21 = getelementptr inbounds i8*, i8** %4, i64 16
  store i8* bitcast ({ i64, [9 x i8] }* @.str.107 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %22 = getelementptr inbounds i8*, i8** %4, i64 17
  store i8* bitcast ({ i64, [7 x i8] }* @.str.108 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %23 = getelementptr inbounds i8*, i8** %4, i64 18
  store i8* bitcast ({ i64, [4 x i8] }* @.str.109 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %24 = getelementptr inbounds i8*, i8** %4, i64 19
  store i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %25 = getelementptr inbounds i8*, i8** %4, i64 20
  store i8* bitcast ({ i64, [7 x i8] }* @.str.110 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %26 = getelementptr inbounds i8*, i8** %4, i64 21
  store i8* bitcast ({ i64, [6 x i8] }* @.str.111 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %27 = getelementptr inbounds i8*, i8** %4, i64 22
  store i8* bitcast ({ i64, [4 x i8] }* @.str.112 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %28 = getelementptr inbounds i8*, i8** %4, i64 23
  store i8* bitcast ({ i64, [6 x i8] }* @.str.113 to i8*), i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %29 = getelementptr inbounds i8*, i8** %4, i64 24
  store i8* bitcast ({ i64, [4 x i8] }* @.str.158 to i8*), i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %30 = getelementptr inbounds i8*, i8** %4, i64 25
  store i8* bitcast ({ i64, [4 x i8] }* @.str.159 to i8*), i8** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %31 = getelementptr inbounds i8*, i8** %4, i64 26
  store i8* bitcast ({ i64, [9 x i8] }* @.str.160 to i8*), i8** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %32 = getelementptr inbounds i8*, i8** %4, i64 27
  store i8* bitcast ({ i64, [9 x i8] }* @.str.161 to i8*), i8** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %names.addr, align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %wrong.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = bitcast [2 x i8*]* %arr.data.1 to i8*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %35, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %35 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.162 to i8*), i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %39 = getelementptr inbounds i8*, i8** %37, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.163 to i8*), i8** %39, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %40 = load i64, i64* %forof.idx, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = icmp ult i64 %40, %42
  br i1 %43, label %forof.body, label %forof.end

forof.body:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  %48 = load i8*, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %48, i8** %start.addr, align 8
  %49 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %50 = load i64, i64* %forof.idx.1, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = icmp ult i64 %50, %52
  br i1 %53, label %forof.body.1, label %forof.end.1

forof.body.1:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %50
  %58 = load i8*, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %58, i8** %name.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast [5 x i8*]* %arr.data.2 to i8*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %61, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %61 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.164 to i8*), i8** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %65 = getelementptr inbounds i8*, i8** %63, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.165 to i8*), i8** %65, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %66 = getelementptr inbounds i8*, i8** %63, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.166 to i8*), i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %67 = getelementptr inbounds i8*, i8** %63, i64 3
  store i8* bitcast ({ i64, [4 x i8] }* @.str.167 to i8*), i8** %67, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %68 = getelementptr inbounds i8*, i8** %63, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.168 to i8*), i8** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %69 = load i64, i64* %forof.idx.2, align 8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %71 = load i64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = icmp ult i64 %69, %71
  br i1 %72, label %forof.body.2, label %forof.end.2

forof.body.2:
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = bitcast i8* %74 to i8**
  %76 = getelementptr inbounds i8*, i8** %75, i64 %69
  %77 = load i8*, i8** %76, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %77, i8** %after.addr, align 8
  %78 = load i8*, i8** %start.addr, align 8
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.169 to i8*), i8* %78)
  %80 = call i8* @nish_str_concat(i8* %79, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %81 = load i8*, i8** %name.addr, align 8
  %82 = call i8* @nish_str_concat(i8* %80, i8* %81)
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [4 x i8] }* @.str.170 to i8*))
  %84 = load i8*, i8** %after.addr, align 8
  %85 = call i8* @nish_str_concat(i8* %83, i8* %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [2 x i8] }* @.str.171 to i8*))
  store i8* %86, i8** %line.addr, align 8
  %87 = load i8*, i8** %start.addr, align 8
  %88 = call i8* @nish_str_concat(i8* bitcast ({ i64, [23 x i8] }* @.str.172 to i8*), i8* %87)
  %89 = call i8* @nish_str_concat(i8* %88, i8* bitcast ({ i64, [7 x i8] }* @.str.173 to i8*))
  %90 = load i8*, i8** %name.addr, align 8
  %91 = call i8* @nish_str_concat(i8* %89, i8* %90)
  %92 = call i8* @nish_str_concat(i8* %91, i8* bitcast ({ i64, [13 x i8] }* @.str.174 to i8*))
  store i8* %92, i8** %kinds.addr, align 8
  %93 = load i8*, i8** %wrong.addr, align 8
  %94 = call zeroext i1 @nish_str_eq(i8* %93, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br i1 %94, label %land.rhs, label %land.end

land.rhs:
  %95 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %96 = load i8*, i8** %line.addr, align 8
  %97 = load i8*, i8** %kinds.addr, align 8
  %98 = call i1 @startsWith(%struct.Reader* %95, i8* bitcast ({ i64, [2 x i8] }* @.str.155 to i8*), i8* %96, i8* %97)
  %99 = xor i1 %98, true
  br label %land.end

land.end:
  %100 = phi i1 [ false, %forof.body.2 ], [ %99, %land.rhs ]
  br i1 %100, label %if.then, label %if.end

if.then:
  %101 = load i8*, i8** %line.addr, align 8
  store i8* %101, i8** %wrong.addr, align 8
  br label %if.end

if.end:
  br label %forof.inc.2

forof.inc.2:
  %102 = load i64, i64* %forof.idx.2, align 8
  %103 = add i64 %102, 1
  store i64 %103, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  br label %forof.inc.1

forof.inc.1:
  %104 = load i64, i64* %forof.idx.1, align 8
  %105 = add i64 %104, 1
  store i64 %105, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  br label %forof.inc

forof.inc:
  %106 = load i64, i64* %forof.idx, align 8
  %107 = add i64 %106, 1
  store i64 %107, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %108 = load i8*, i8** %wrong.addr, align 8
  %109 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.175 to i8*), i8* %108, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  ret void
}

define internal void @checkNearby(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %wrong.addr = alloca i8*, align 8
  %line.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %start.addr = alloca i8*, align 8
  %forof.idx.1 = alloca i64, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8*], align 8
  %word.addr = alloca i8*, align 8
  %forof.idx.2 = alloca i64, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x i8*], align 8
  %line.addr.1 = alloca i8*, align 8
  %0 = call i8* @alone(i8* bitcast ({ i64, [13 x i8] }* @.str.177 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.176 to i8*), i8* %0, i8* bitcast ({ i64, [34 x i8] }* @.str.178 to i8*))
  %2 = call i8* @alone(i8* bitcast ({ i64, [16 x i8] }* @.str.180 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.179 to i8*), i8* %2, i8* bitcast ({ i64, [42 x i8] }* @.str.181 to i8*))
  %4 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.183 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.182 to i8*), i8* %4, i8* bitcast ({ i64, [43 x i8] }* @.str.184 to i8*))
  %6 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.186 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.185 to i8*), i8* %6, i8* bitcast ({ i64, [30 x i8] }* @.str.187 to i8*))
  %8 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.189 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.188 to i8*), i8* %8, i8* bitcast ({ i64, [30 x i8] }* @.str.190 to i8*))
  %10 = call i8* @alone(i8* bitcast ({ i64, [14 x i8] }* @.str.192 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.191 to i8*), i8* %10, i8* bitcast ({ i64, [32 x i8] }* @.str.193 to i8*))
  %12 = call i8* @alone(i8* bitcast ({ i64, [14 x i8] }* @.str.195 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.194 to i8*), i8* %12, i8* bitcast ({ i64, [40 x i8] }* @.str.196 to i8*))
  %14 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.198 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.197 to i8*), i8* %14, i8* bitcast ({ i64, [22 x i8] }* @.str.199 to i8*))
  %16 = call i8* @alone(i8* bitcast ({ i64, [18 x i8] }* @.str.201 to i8*))
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.200 to i8*), i8* %16, i8* bitcast ({ i64, [36 x i8] }* @.str.202 to i8*))
  %18 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.204 to i8*))
  %19 = call zeroext i1 @nish_str_at(i8* %18, i64 0, i8* bitcast ({ i64, [11 x i8] }* @.str.205 to i8*))
  %20 = call i1 @nish.Suite.eqBool(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.203 to i8*), i1 %19, i1 true)
  %21 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.207 to i8*))
  %22 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.206 to i8*), i8* %21, i8* bitcast ({ i64, [28 x i8] }* @.str.208 to i8*))
  %23 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.210 to i8*))
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.209 to i8*), i8* %23, i8* bitcast ({ i64, [45 x i8] }* @.str.211 to i8*))
  %25 = call i8* @alone(i8* bitcast ({ i64, [13 x i8] }* @.str.213 to i8*))
  %26 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.212 to i8*), i8* %25, i8* bitcast ({ i64, [40 x i8] }* @.str.214 to i8*))
  %27 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.216 to i8*))
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.215 to i8*), i8* %27, i8* bitcast ({ i64, [35 x i8] }* @.str.217 to i8*))
  %29 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.219 to i8*))
  %30 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.218 to i8*), i8* %29, i8* bitcast ({ i64, [24 x i8] }* @.str.220 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %wrong.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast [2 x i8*]* %arr.data to i8*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %33 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 0
  store i8* bitcast ({ i64, [29 x i8] }* @.str.221 to i8*), i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %37 = getelementptr inbounds i8*, i8** %35, i64 1
  store i8* bitcast ({ i64, [21 x i8] }* @.str.222 to i8*), i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %38 = load i64, i64* %forof.idx, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = icmp ult i64 %38, %40
  br i1 %41, label %forof.body, label %forof.end

forof.body:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %43 to i8**
  %45 = getelementptr inbounds i8*, i8** %44, i64 %38
  %46 = load i8*, i8** %45, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %46, i8** %line.addr, align 8
  %47 = load i8*, i8** %wrong.addr, align 8
  %48 = call zeroext i1 @nish_str_eq(i8* %47, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br i1 %48, label %land.rhs, label %land.end

land.rhs:
  %49 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %50 = load i8*, i8** %line.addr, align 8
  %51 = call i1 @hasKind(%struct.Reader* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.155 to i8*), i8* %50, i8* bitcast ({ i64, [11 x i8] }* @.str.223 to i8*))
  br label %land.end

land.end:
  %52 = phi i1 [ false, %forof.body ], [ %51, %land.rhs ]
  br i1 %52, label %if.then, label %if.end

if.then:
  %53 = load i8*, i8** %line.addr, align 8
  store i8* %53, i8** %wrong.addr, align 8
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %54 = load i64, i64* %forof.idx, align 8
  %55 = add i64 %54, 1
  store i64 %55, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %56 = load i8*, i8** %wrong.addr, align 8
  %57 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.224 to i8*), i8* %56, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %wrong.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast [2 x i8*]* %arr.data.1 to i8*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %60, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %60 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %64 = getelementptr inbounds i8*, i8** %62, i64 1
  store i8* bitcast ({ i64, [8 x i8] }* @.str.225 to i8*), i8** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %65 = load i64, i64* %forof.idx.1, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = icmp ult i64 %65, %67
  br i1 %68, label %forof.body.1, label %forof.end.1

forof.body.1:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 %65
  %73 = load i8*, i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %73, i8** %start.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 4, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 4, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = bitcast [4 x i8*]* %arr.data.2 to i8*
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %76, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = bitcast i8* %76 to i8**
  %79 = getelementptr inbounds i8*, i8** %78, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.103 to i8*), i8** %79, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %80 = getelementptr inbounds i8*, i8** %78, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.92 to i8*), i8** %80, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %81 = getelementptr inbounds i8*, i8** %78, i64 2
  store i8* bitcast ({ i64, [3 x i8] }* @.str.101 to i8*), i8** %81, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %82 = getelementptr inbounds i8*, i8** %78, i64 3
  store i8* bitcast ({ i64, [11 x i8] }* @.str.102 to i8*), i8** %82, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i64 0, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.cond.2:
  %83 = load i64, i64* %forof.idx.2, align 8
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = icmp ult i64 %83, %85
  br i1 %86, label %forof.body.2, label %forof.end.2

forof.body.2:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %83
  %91 = load i8*, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store i8* %91, i8** %word.addr, align 8
  %92 = load i8*, i8** %start.addr, align 8
  %93 = load i8*, i8** %word.addr, align 8
  %94 = call i8* @nish_str_concat(i8* %92, i8* %93)
  %95 = call i8* @nish_str_concat(i8* %94, i8* bitcast ({ i64, [12 x i8] }* @.str.226 to i8*))
  store i8* %95, i8** %line.addr.1, align 8
  %96 = load i8*, i8** %wrong.addr, align 8
  %97 = call zeroext i1 @nish_str_eq(i8* %96, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  br i1 %97, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %98 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %99 = load i8*, i8** %line.addr.1, align 8
  %100 = call i1 @hasKind(%struct.Reader* %98, i8* bitcast ({ i64, [6 x i8] }* @.str.138 to i8*), i8* %99, i8* bitcast ({ i64, [8 x i8] }* @.str.227 to i8*))
  br label %land.end.1

land.end.1:
  %101 = phi i1 [ false, %forof.body.2 ], [ %100, %land.rhs.1 ]
  br i1 %101, label %if.then.1, label %if.end.1

if.then.1:
  %102 = load i8*, i8** %line.addr.1, align 8
  store i8* %102, i8** %wrong.addr, align 8
  br label %if.end.1

if.end.1:
  br label %forof.inc.2

forof.inc.2:
  %103 = load i64, i64* %forof.idx.2, align 8
  %104 = add i64 %103, 1
  store i64 %104, i64* %forof.idx.2, align 8
  br label %forof.cond.2

forof.end.2:
  br label %forof.inc.1

forof.inc.1:
  %105 = load i64, i64* %forof.idx.1, align 8
  %106 = add i64 %105, 1
  store i64 %106, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %107 = load i8*, i8** %wrong.addr, align 8
  %108 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.228 to i8*), i8* %107, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %109 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.230 to i8*))
  %110 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.229 to i8*), i8* %109, i8* bitcast ({ i64, [33 x i8] }* @.str.231 to i8*))
  %111 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.233 to i8*))
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.232 to i8*), i8* %111, i8* bitcast ({ i64, [41 x i8] }* @.str.234 to i8*))
  %113 = call i8* @alone(i8* bitcast ({ i64, [8 x i8] }* @.str.236 to i8*))
  %114 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.235 to i8*), i8* %113, i8* bitcast ({ i64, [24 x i8] }* @.str.237 to i8*))
  %115 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.239 to i8*))
  %116 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.238 to i8*), i8* %115, i8* bitcast ({ i64, [31 x i8] }* @.str.240 to i8*))
  %117 = call i8* @alone(i8* bitcast ({ i64, [10 x i8] }* @.str.242 to i8*))
  %118 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.241 to i8*), i8* %117, i8* bitcast ({ i64, [26 x i8] }* @.str.243 to i8*))
  %119 = call i8* @alone(i8* bitcast ({ i64, [13 x i8] }* @.str.245 to i8*))
  %120 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.244 to i8*), i8* %119, i8* bitcast ({ i64, [29 x i8] }* @.str.246 to i8*))
  %121 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %122 = call i64 @nish_arena_mark()
  %123 = call i8* @Reader.line(%struct.Reader* %121, i8* bitcast ({ i64, [11 x i8] }* @.str.247 to i8*))
  %124 = call i8* @nish_arena_keep(i64 %122, i8* %123)
  %125 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %126 = call i64 @nish_arena_mark()
  %127 = call i8* @Reader.line(%struct.Reader* %125, i8* bitcast ({ i64, [12 x i8] }* @.str.249 to i8*))
  %128 = call i8* @nish_arena_keep(i64 %126, i8* %127)
  %129 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.248 to i8*), i8* %128, i8* bitcast ({ i64, [31 x i8] }* @.str.250 to i8*))
  %130 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.252 to i8*))
  %131 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.251 to i8*), i8* %130, i8* bitcast ({ i64, [25 x i8] }* @.str.253 to i8*))
  ret void
}

define internal void @checkMembers(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %modifiers.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [9 x i8*], align 8
  %others.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i8*], align 8
  %fields.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i8*], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x i8*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [3 x i8*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x i8*], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [4 x i8*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [3 x i8*], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [1 x i8*], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [1 x i8*], align 8
  %operands.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [6 x i8*], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [4 x i8*], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [1 x i8*], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [2 x i8*], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [3 x i8*], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [2 x i8*], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 9, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 9, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [9 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [10 x i8] }* @.str.254 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.255 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.256 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [9 x i8] }* @.str.257 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [11 x i8] }* @.str.258 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %10 = getelementptr inbounds i8*, i8** %4, i64 5
  store i8* bitcast ({ i64, [8 x i8] }* @.str.259 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %11 = getelementptr inbounds i8*, i8** %4, i64 6
  store i8* bitcast ({ i64, [15 x i8] }* @.str.260 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %12 = getelementptr inbounds i8*, i8** %4, i64 7
  store i8* bitcast ({ i64, [10 x i8] }* @.str.261 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %13 = getelementptr inbounds i8*, i8** %4, i64 8
  store i8* bitcast ({ i64, [8 x i8] }* @.str.262 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %modifiers.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast [5 x i8*]* %arr.data.1 to i8*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %20 = getelementptr inbounds i8*, i8** %18, i64 1
  store i8* bitcast ({ i64, [10 x i8] }* @.str.263 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %21 = getelementptr inbounds i8*, i8** %18, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.264 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %22 = getelementptr inbounds i8*, i8** %18, i64 3
  store i8* bitcast ({ i64, [10 x i8] }* @.str.265 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %23 = getelementptr inbounds i8*, i8** %18, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.266 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %others.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast [5 x i8*]* %arr.data.2 to i8*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %26, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %28 = bitcast i8* %26 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  store i8* bitcast ({ i64, [15 x i8] }* @.str.267 to i8*), i8** %29, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %30 = getelementptr inbounds i8*, i8** %28, i64 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.268 to i8*), i8** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %31 = getelementptr inbounds i8*, i8** %28, i64 2
  store i8* bitcast ({ i64, [7 x i8] }* @.str.269 to i8*), i8** %31, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %32 = getelementptr inbounds i8*, i8** %28, i64 3
  store i8* bitcast ({ i64, [6 x i8] }* @.str.270 to i8*), i8** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %33 = getelementptr inbounds i8*, i8** %28, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.271 to i8*), i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %fields.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %modifiers.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast [1 x i8*]* %arr.data.3 to i8*
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %37, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %39 = bitcast i8* %37 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 0
  store i8* bitcast ({ i64, [16 x i8] }* @.str.273 to i8*), i8** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.272 to i8*), %struct.nish_array* %34, %struct.nish_array* %arr.hdr.3, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  %41 = load %struct.nish_array*, %struct.nish_array** %modifiers.addr, align 8
  %42 = load %struct.nish_array*, %struct.nish_array** %fields.addr, align 8
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.274 to i8*), %struct.nish_array* %41, %struct.nish_array* %42, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %43 = load %struct.nish_array*, %struct.nish_array** %modifiers.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 3, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 3, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast [3 x i8*]* %arr.data.4 to i8*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %46 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i8** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %50 = getelementptr inbounds i8*, i8** %48, i64 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.276 to i8*), i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %51 = getelementptr inbounds i8*, i8** %48, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.277 to i8*), i8** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.275 to i8*), %struct.nish_array* %43, %struct.nish_array* %arr.hdr.4, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %52 = load %struct.nish_array*, %struct.nish_array** %others.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 1, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 1, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = bitcast [1 x i8*]* %arr.data.5 to i8*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %57 = bitcast i8* %55 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 0
  store i8* bitcast ({ i64, [16 x i8] }* @.str.273 to i8*), i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.278 to i8*), %struct.nish_array* %52, %struct.nish_array* %arr.hdr.5, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  %59 = load %struct.nish_array*, %struct.nish_array** %others.addr, align 8
  %60 = load %struct.nish_array*, %struct.nish_array** %fields.addr, align 8
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.279 to i8*), %struct.nish_array* %59, %struct.nish_array* %60, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 4, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 4, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast [4 x i8*]* %arr.data.6 to i8*
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %63, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = bitcast i8* %63 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.281 to i8*), i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %67 = getelementptr inbounds i8*, i8** %65, i64 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.282 to i8*), i8** %67, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %68 = getelementptr inbounds i8*, i8** %65, i64 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.283 to i8*), i8** %68, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %69 = getelementptr inbounds i8*, i8** %65, i64 3
  store i8* bitcast ({ i64, [11 x i8] }* @.str.284 to i8*), i8** %69, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 3, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 3, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast [3 x i8*]* %arr.data.7 to i8*
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %72, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %74 = bitcast i8* %72 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.285 to i8*), i8** %75, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %76 = getelementptr inbounds i8*, i8** %74, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.168 to i8*), i8** %76, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %77 = getelementptr inbounds i8*, i8** %74, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.286 to i8*), i8** %77, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.280 to i8*), %struct.nish_array* %arr.hdr.6, %struct.nish_array* %arr.hdr.7, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %80 = bitcast [1 x i8*]* %arr.data.8 to i8*
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %80, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %82 = bitcast i8* %80 to i8**
  %83 = getelementptr inbounds i8*, i8** %82, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.288 to i8*), i8** %83, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast [1 x i8*]* %arr.data.9 to i8*
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %86, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %88 = bitcast i8* %86 to i8**
  %89 = getelementptr inbounds i8*, i8** %88, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.289 to i8*), i8** %89, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.287 to i8*), %struct.nish_array* %arr.hdr.8, %struct.nish_array* %arr.hdr.9, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 6, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 6, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %92 = bitcast [6 x i8*]* %arr.data.10 to i8*
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %92, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %94 = bitcast i8* %92 to i8**
  %95 = getelementptr inbounds i8*, i8** %94, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.164 to i8*), i8** %95, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %96 = getelementptr inbounds i8*, i8** %94, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.168 to i8*), i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %97 = getelementptr inbounds i8*, i8** %94, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.290 to i8*), i8** %97, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %98 = getelementptr inbounds i8*, i8** %94, i64 3
  store i8* bitcast ({ i64, [5 x i8] }* @.str.291 to i8*), i8** %98, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %99 = getelementptr inbounds i8*, i8** %94, i64 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.292 to i8*), i8** %99, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %100 = getelementptr inbounds i8*, i8** %94, i64 5
  store i8* bitcast ({ i64, [3 x i8] }* @.str.289 to i8*), i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %operands.addr, align 8
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 4, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 4, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast [4 x i8*]* %arr.data.11 to i8*
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %105 = bitcast i8* %103 to i8**
  %106 = getelementptr inbounds i8*, i8** %105, i64 0
  store i8* bitcast ({ i64, [10 x i8] }* @.str.261 to i8*), i8** %106, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %107 = getelementptr inbounds i8*, i8** %105, i64 1
  store i8* bitcast ({ i64, [18 x i8] }* @.str.294 to i8*), i8** %107, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %108 = getelementptr inbounds i8*, i8** %105, i64 2
  store i8* bitcast ({ i64, [16 x i8] }* @.str.295 to i8*), i8** %108, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %109 = getelementptr inbounds i8*, i8** %105, i64 3
  store i8* bitcast ({ i64, [3 x i8] }* @.str.296 to i8*), i8** %109, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %110 = load %struct.nish_array*, %struct.nish_array** %operands.addr, align 8
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.293 to i8*), %struct.nish_array* %arr.hdr.11, %struct.nish_array* %110, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 1, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 1, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %113 = bitcast [1 x i8*]* %arr.data.12 to i8*
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %113, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %115 = bitcast i8* %113 to i8**
  %116 = getelementptr inbounds i8*, i8** %115, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.296 to i8*), i8** %116, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 2, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 2, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %119 = bitcast [2 x i8*]* %arr.data.13 to i8*
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %119, i8** %120, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %121 = bitcast i8* %119 to i8**
  %122 = getelementptr inbounds i8*, i8** %121, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.166 to i8*), i8** %122, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %123 = getelementptr inbounds i8*, i8** %121, i64 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.298 to i8*), i8** %123, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.297 to i8*), %struct.nish_array* %arr.hdr.12, %struct.nish_array* %arr.hdr.13, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 3, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 3, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %126 = bitcast [3 x i8*]* %arr.data.14 to i8*
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %126, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %128 = bitcast i8* %126 to i8**
  %129 = getelementptr inbounds i8*, i8** %128, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.296 to i8*), i8** %129, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %130 = getelementptr inbounds i8*, i8** %128, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.300 to i8*), i8** %130, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %131 = getelementptr inbounds i8*, i8** %128, i64 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.301 to i8*), i8** %131, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 2, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 2, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %134 = bitcast [2 x i8*]* %arr.data.15 to i8*
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %134, i8** %135, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %136 = bitcast i8* %134 to i8**
  %137 = getelementptr inbounds i8*, i8** %136, i64 0
  store i8* bitcast ({ i64, [4 x i8] }* @.str.165 to i8*), i8** %137, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %138 = getelementptr inbounds i8*, i8** %136, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.302 to i8*), i8** %138, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  call void @checkPlaces(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.299 to i8*), %struct.nish_array* %arr.hdr.14, %struct.nish_array* %arr.hdr.15, i8* bitcast ({ i64, [8 x i8] }* @.str.0 to i8*))
  %139 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.183 to i8*))
  %140 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.303 to i8*), i8* %139, i8* bitcast ({ i64, [43 x i8] }* @.str.184 to i8*))
  %141 = call i8* @alone(i8* bitcast ({ i64, [10 x i8] }* @.str.305 to i8*))
  %142 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.304 to i8*), i8* %141, i8* bitcast ({ i64, [30 x i8] }* @.str.306 to i8*))
  %143 = call i8* @alone(i8* bitcast ({ i64, [23 x i8] }* @.str.308 to i8*))
  %144 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.307 to i8*), i8* %143, i8* bitcast ({ i64, [60 x i8] }* @.str.309 to i8*))
  ret void
}

define internal void @checkRegExps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %from.addr = alloca double, align 8
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %0 = call i8* @alone(i8* bitcast ({ i64, [15 x i8] }* @.str.311 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.310 to i8*), i8* %0, i8* bitcast ({ i64, [27 x i8] }* @.str.312 to i8*))
  %2 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.314 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.313 to i8*), i8* %2, i8* bitcast ({ i64, [26 x i8] }* @.str.315 to i8*))
  %4 = call i8* @alone(i8* bitcast ({ i64, [5 x i8] }* @.str.317 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.316 to i8*), i8* %4, i8* bitcast ({ i64, [13 x i8] }* @.str.318 to i8*))
  %6 = call i8* @alone(i8* bitcast ({ i64, [10 x i8] }* @.str.320 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.319 to i8*), i8* %6, i8* bitcast ({ i64, [25 x i8] }* @.str.321 to i8*))
  %8 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.323 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.322 to i8*), i8* %8, i8* bitcast ({ i64, [29 x i8] }* @.str.324 to i8*))
  %10 = call i8* @alone(i8* bitcast ({ i64, [13 x i8] }* @.str.326 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.325 to i8*), i8* %10, i8* bitcast ({ i64, [31 x i8] }* @.str.327 to i8*))
  %12 = call i8* @alone(i8* bitcast ({ i64, [12 x i8] }* @.str.329 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.328 to i8*), i8* %12, i8* bitcast ({ i64, [28 x i8] }* @.str.330 to i8*))
  %14 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.332 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.331 to i8*), i8* %14, i8* bitcast ({ i64, [27 x i8] }* @.str.333 to i8*))
  %16 = call i8* @alone(i8* bitcast ({ i64, [21 x i8] }* @.str.335 to i8*))
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.334 to i8*), i8* %16, i8* bitcast ({ i64, [51 x i8] }* @.str.336 to i8*))
  %18 = call i8* @alone(i8* bitcast ({ i64, [18 x i8] }* @.str.338 to i8*))
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.337 to i8*), i8* %18, i8* bitcast ({ i64, [42 x i8] }* @.str.339 to i8*))
  %20 = call i8* @alone(i8* bitcast ({ i64, [17 x i8] }* @.str.341 to i8*))
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.340 to i8*), i8* %20, i8* bitcast ({ i64, [42 x i8] }* @.str.342 to i8*))
  %22 = call i8* @alone(i8* bitcast ({ i64, [24 x i8] }* @.str.344 to i8*))
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.343 to i8*), i8* %22, i8* bitcast ({ i64, [56 x i8] }* @.str.345 to i8*))
  %24 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.347 to i8*))
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.346 to i8*), i8* %24, i8* bitcast ({ i64, [27 x i8] }* @.str.348 to i8*))
  %26 = call i8* @alone(i8* bitcast ({ i64, [11 x i8] }* @.str.350 to i8*))
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.349 to i8*), i8* %26, i8* bitcast ({ i64, [38 x i8] }* @.str.351 to i8*))
  %28 = call i8* @alone(i8* bitcast ({ i64, [5 x i8] }* @.str.353 to i8*))
  %29 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.352 to i8*), i8* %28, i8* bitcast ({ i64, [11 x i8] }* @.str.354 to i8*))
  %30 = call i8* @alone(i8* bitcast ({ i64, [8 x i8] }* @.str.356 to i8*))
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.355 to i8*), i8* %30, i8* bitcast ({ i64, [19 x i8] }* @.str.357 to i8*))
  %32 = call i8* @alone(i8* bitcast ({ i64, [9 x i8] }* @.str.358 to i8*))
  %33 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.297 to i8*), i8* %32, i8* bitcast ({ i64, [21 x i8] }* @.str.359 to i8*))
  %34 = call i8* @alone(i8* bitcast ({ i64, [14 x i8] }* @.str.361 to i8*))
  %35 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.360 to i8*), i8* %34, i8* bitcast ({ i64, [31 x i8] }* @.str.362 to i8*))
  %36 = call double @nish_date_now()
  store double %36, double* %from.addr, align 8
  %37 = call i32 @manyRegExps(i8* bitcast ({ i64, [4 x i8] }* @.str.364 to i8*))
  %38 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.363 to i8*), i32 %37, i32 8192)
  %39 = call i32 @manyRegExps(i8* bitcast ({ i64, [3 x i8] }* @.str.366 to i8*))
  %40 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.365 to i8*), i32 %39, i32 8192)
  %41 = call double @nish_date_now()
  %42 = load double, double* %from.addr, align 8
  %43 = fsub double %41, %42
  %44 = fcmp olt double %43, 0x40AF400000000000
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.367 to i8*), i1 %44)
  %46 = call i8* @alone(i8* bitcast ({ i64, [9 x i8] }* @.str.369 to i8*))
  %47 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.368 to i8*), i8* %46, i8* bitcast ({ i64, [16 x i8] }* @.str.370 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %48 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @Reader.line(%struct.Reader* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.372 to i8*))
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.371 to i8*), i8* %51, i8* bitcast ({ i64, [7 x i8] }* @.str.373 to i8*))
  %53 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @Reader.line(%struct.Reader* %53, i8* bitcast ({ i64, [8 x i8] }* @.str.375 to i8*))
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.374 to i8*), i8* %56, i8* bitcast ({ i64, [18 x i8] }* @.str.376 to i8*))
  %58 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @Reader.line(%struct.Reader* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.378 to i8*))
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  %62 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.377 to i8*), i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.378 to i8*))
  %63 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %64 = call i64 @nish_arena_mark()
  %65 = call i8* @Reader.line(%struct.Reader* %63, i8* bitcast ({ i64, [8 x i8] }* @.str.375 to i8*))
  %66 = call i8* @nish_arena_keep(i64 %64, i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.379 to i8*), i8* %66, i8* bitcast ({ i64, [20 x i8] }* @.str.380 to i8*))
  %68 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @Reader.line(%struct.Reader* %68, i8* bitcast ({ i64, [3 x i8] }* @.str.382 to i8*))
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  %72 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.381 to i8*), i8* %71, i8* bitcast ({ i64, [9 x i8] }* @.str.383 to i8*))
  %73 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @Reader.line(%struct.Reader* %73, i8* bitcast ({ i64, [13 x i8] }* @.str.385 to i8*))
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  %77 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.384 to i8*), i8* %76, i8* bitcast ({ i64, [31 x i8] }* @.str.386 to i8*))
  %78 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @Reader.line(%struct.Reader* %78, i8* bitcast ({ i64, [8 x i8] }* @.str.388 to i8*))
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.387 to i8*), i8* %81, i8* bitcast ({ i64, [22 x i8] }* @.str.389 to i8*))
  %83 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %84 = call i64 @nish_arena_mark()
  %85 = call i8* @Reader.line(%struct.Reader* %83, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %86 = call i8* @nish_arena_keep(i64 %84, i8* %85)
  %87 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.390 to i8*), i8* %86, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %88 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @Reader.line(%struct.Reader* %88, i8* bitcast ({ i64, [5 x i8] }* @.str.392 to i8*))
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  %92 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.391 to i8*), i8* %91, i8* bitcast ({ i64, [13 x i8] }* @.str.393 to i8*))
  %93 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %94 = call i64 @nish_arena_mark()
  %95 = call i8* @Reader.line(%struct.Reader* %93, i8* bitcast ({ i64, [5 x i8] }* @.str.395 to i8*))
  %96 = call i8* @nish_arena_keep(i64 %94, i8* %95)
  %97 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.394 to i8*), i8* %96, i8* bitcast ({ i64, [13 x i8] }* @.str.396 to i8*))
  %98 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @Reader.line(%struct.Reader* %98, i8* bitcast ({ i64, [5 x i8] }* @.str.398 to i8*))
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.397 to i8*), i8* %101, i8* bitcast ({ i64, [13 x i8] }* @.str.399 to i8*))
  %103 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @Reader.line(%struct.Reader* %103, i8* bitcast ({ i64, [8 x i8] }* @.str.375 to i8*))
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.400 to i8*), i8* %106, i8* bitcast ({ i64, [18 x i8] }* @.str.376 to i8*))
  %108 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %109 = call i64 @nish_arena_mark()
  %110 = call i8* @Reader.line(%struct.Reader* %108, i8* bitcast ({ i64, [5 x i8] }* @.str.398 to i8*))
  %111 = call i8* @nish_arena_keep(i64 %109, i8* %110)
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.401 to i8*), i8* %111, i8* bitcast ({ i64, [13 x i8] }* @.str.399 to i8*))
  %113 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %114 = call i64 @nish_arena_mark()
  %115 = call i8* @Reader.line(%struct.Reader* %113, i8* bitcast ({ i64, [8 x i8] }* @.str.375 to i8*))
  %116 = call i8* @nish_arena_keep(i64 %114, i8* %115)
  %117 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.402 to i8*), i8* %116, i8* bitcast ({ i64, [20 x i8] }* @.str.380 to i8*))
  ret void
}

define internal void @checkStates(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %0 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @Reader.line(%struct.Reader* %0, i8* bitcast ({ i64, [9 x i8] }* @.str.404 to i8*))
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  %4 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.403 to i8*), i8* %3, i8* bitcast ({ i64, [17 x i8] }* @.str.405 to i8*))
  %5 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Reader.line(%struct.Reader* %5, i8* bitcast ({ i64, [9 x i8] }* @.str.404 to i8*))
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.406 to i8*), i8* %8, i8* bitcast ({ i64, [17 x i8] }* @.str.407 to i8*))
  %10 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @Reader.line(%struct.Reader* %10, i8* bitcast ({ i64, [7 x i8] }* @.str.409 to i8*))
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.408 to i8*), i8* %13, i8* bitcast ({ i64, [20 x i8] }* @.str.410 to i8*))
  %15 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @Reader.line(%struct.Reader* %15, i8* bitcast ({ i64, [6 x i8] }* @.str.162 to i8*))
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.411 to i8*), i8* %18, i8* bitcast ({ i64, [14 x i8] }* @.str.412 to i8*))
  %20 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @Reader.line(%struct.Reader* %20, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.413 to i8*), i8* %23, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %25 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @Reader.line(%struct.Reader* %25, i8* bitcast ({ i64, [7 x i8] }* @.str.415 to i8*))
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.414 to i8*), i8* %28, i8* bitcast ({ i64, [20 x i8] }* @.str.416 to i8*))
  %30 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @Reader.line(%struct.Reader* %30, i8* bitcast ({ i64, [6 x i8] }* @.str.418 to i8*))
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.417 to i8*), i8* %33, i8* bitcast ({ i64, [13 x i8] }* @.str.419 to i8*))
  %35 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @Reader.line(%struct.Reader* %35, i8* bitcast ({ i64, [7 x i8] }* @.str.421 to i8*))
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  %39 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.420 to i8*), i8* %38, i8* bitcast ({ i64, [19 x i8] }* @.str.422 to i8*))
  %40 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @Reader.line(%struct.Reader* %40, i8* bitcast ({ i64, [6 x i8] }* @.str.424 to i8*))
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.423 to i8*), i8* %43, i8* bitcast ({ i64, [13 x i8] }* @.str.425 to i8*))
  %45 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @Reader.line(%struct.Reader* %45, i8* bitcast ({ i64, [8 x i8] }* @.str.427 to i8*))
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [4 x i8] }* @.str.426 to i8*), i8* %48, i8* bitcast ({ i64, [20 x i8] }* @.str.428 to i8*))
  %50 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @Reader.line(%struct.Reader* %50, i8* bitcast ({ i64, [5 x i8] }* @.str.430 to i8*))
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  %54 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.429 to i8*), i8* %53, i8* bitcast ({ i64, [12 x i8] }* @.str.431 to i8*))
  %55 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %56 = call i64 @nish_arena_mark()
  %57 = call i8* @Reader.line(%struct.Reader* %55, i8* bitcast ({ i64, [2 x i8] }* @.str.433 to i8*))
  %58 = call i8* @nish_arena_keep(i64 %56, i8* %57)
  %59 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.432 to i8*), i8* %58, i8* bitcast ({ i64, [7 x i8] }* @.str.434 to i8*))
  %60 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @Reader.line(%struct.Reader* %60, i8* bitcast ({ i64, [6 x i8] }* @.str.418 to i8*))
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  %64 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.435 to i8*), i8* %63, i8* bitcast ({ i64, [13 x i8] }* @.str.419 to i8*))
  %65 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %66 = call i64 @nish_arena_mark()
  %67 = call i8* @Reader.line(%struct.Reader* %65, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %68 = call i8* @nish_arena_keep(i64 %66, i8* %67)
  %69 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.436 to i8*), i8* %68, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*))
  %70 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @Reader.line(%struct.Reader* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.433 to i8*))
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  %74 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.437 to i8*), i8* %73, i8* bitcast ({ i64, [7 x i8] }* @.str.434 to i8*))
  %75 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @Reader.line(%struct.Reader* %75, i8* bitcast ({ i64, [7 x i8] }* @.str.439 to i8*))
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  %79 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.438 to i8*), i8* %78, i8* bitcast ({ i64, [16 x i8] }* @.str.440 to i8*))
  %80 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @Reader.line(%struct.Reader* %80, i8* bitcast ({ i64, [6 x i8] }* @.str.442 to i8*))
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  %84 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.441 to i8*), i8* %83, i8* bitcast ({ i64, [16 x i8] }* @.str.443 to i8*))
  %85 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %86 = call i64 @nish_arena_mark()
  %87 = call i8* @Reader.line(%struct.Reader* %85, i8* bitcast ({ i64, [17 x i8] }* @.str.445 to i8*))
  %88 = call i8* @nish_arena_keep(i64 %86, i8* %87)
  %89 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.444 to i8*), i8* %88, i8* bitcast ({ i64, [59 x i8] }* @.str.446 to i8*))
  %90 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @Reader.line(%struct.Reader* %90, i8* bitcast ({ i64, [8 x i8] }* @.str.447 to i8*))
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.414 to i8*), i8* %93, i8* bitcast ({ i64, [23 x i8] }* @.str.448 to i8*))
  %95 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %96 = call i64 @nish_arena_mark()
  %97 = call i8* @Reader.line(%struct.Reader* %95, i8* bitcast ({ i64, [12 x i8] }* @.str.450 to i8*))
  %98 = call i8* @nish_arena_keep(i64 %96, i8* %97)
  %99 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.449 to i8*), i8* %98, i8* bitcast ({ i64, [26 x i8] }* @.str.451 to i8*))
  %100 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @Reader.line(%struct.Reader* %100, i8* bitcast ({ i64, [4 x i8] }* @.str.453 to i8*))
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  %104 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.452 to i8*), i8* %103, i8* bitcast ({ i64, [9 x i8] }* @.str.454 to i8*))
  %105 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %106 = getelementptr inbounds %struct.Reader, %struct.Reader* %105, i32 0, i32 0
  %107 = load i32, i32* %106, align 4, !tbaa !19
  %108 = icmp eq i32 %107, 64
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.455 to i8*), i1 %108)
  ret void
}

define internal void @checkDepth(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %isKept.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %levels.addr = alloca %struct.Reader*, align 8
  %Reader.obj.1 = alloca %struct.Reader, align 8
  %i.addr.2 = alloca i32, align 4
  %closed.addr = alloca %struct.Reader*, align 8
  %Reader.obj.2 = alloca %struct.Reader, align 8
  %i.addr.3 = alloca i32, align 4
  %braces.addr = alloca %struct.Reader*, align 8
  %Reader.obj.3 = alloca %struct.Reader, align 8
  %plain.addr = alloca %struct.Reader*, align 8
  %Reader.obj.4 = alloca %struct.Reader, align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  store i1 true, i1* %isKept.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 7
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i1, i1* %isKept.addr, align 1
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @Reader.line(%struct.Reader* %7, i8* bitcast ({ i64, [12 x i8] }* @.str.456 to i8*))
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  %11 = call zeroext i1 @nish_str_eq(i8* %10, i8* bitcast ({ i64, [28 x i8] }* @.str.457 to i8*))
  br label %land.end

land.end:
  %12 = phi i1 [ false, %for.body ], [ %11, %land.rhs ]
  store i1 %12, i1* %isKept.addr, align 1
  %13 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %14 = load i8*, i8** %13, align 8
  %15 = icmp eq i8* %14, %3
  br i1 %15, label %pass.rewind, label %pass.free

pass.rewind:
  %16 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %16, align 8
  br label %pass.done

pass.free:
  %17 = ptrtoint i8* %3 to i64
  %18 = add i64 %17, %5
  call void @nish_arena_release(i64 %18)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i1, i1* %isKept.addr, align 1
  %22 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.458 to i8*), i1 %21)
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %23 = load i32, i32* %i.addr.1, align 4
  %24 = icmp slt i32 %23, 7
  br i1 %24, label %for.body.1, label %for.end.1

for.body.1:
  %25 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %26 = load i8*, i8** %25, align 8
  %27 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %28 = load i64, i64* %27, align 8
  %29 = load i1, i1* %isKept.addr, align 1
  br i1 %29, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %30 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @Reader.line(%struct.Reader* %30, i8* bitcast ({ i64, [11 x i8] }* @.str.459 to i8*))
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call zeroext i1 @nish_str_eq(i8* %33, i8* bitcast ({ i64, [27 x i8] }* @.str.460 to i8*))
  br label %land.end.1

land.end.1:
  %35 = phi i1 [ false, %for.body.1 ], [ %34, %land.rhs.1 ]
  store i1 %35, i1* %isKept.addr, align 1
  %36 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %37 = load i8*, i8** %36, align 8
  %38 = icmp eq i8* %37, %26
  br i1 %38, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %39 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %28, i64* %39, align 8
  br label %pass.done.1

pass.free.1:
  %40 = ptrtoint i8* %26 to i64
  %41 = add i64 %40, %28
  call void @nish_arena_release(i64 %41)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %42 = load i32, i32* %i.addr.1, align 4
  %43 = add nsw i32 %42, 1
  store i32 %43, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %44 = load i1, i1* %isKept.addr, align 1
  br i1 %44, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %45 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %46 = getelementptr inbounds %struct.Reader, %struct.Reader* %45, i32 0, i32 0
  %47 = load i32, i32* %46, align 4, !tbaa !19
  %48 = icmp eq i32 %47, 64
  br label %land.end.2

land.end.2:
  %49 = phi i1 [ false, %for.end.1 ], [ %48, %land.rhs.2 ]
  %50 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.461 to i8*), i1 %49)
  call void @Reader.constructor(%struct.Reader* %Reader.obj.1)
  store %struct.Reader* %Reader.obj.1, %struct.Reader** %levels.addr, align 8
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %51 = load i32, i32* %i.addr.2, align 4
  %52 = icmp slt i32 %51, 7
  br i1 %52, label %for.body.2, label %for.end.2

for.body.2:
  %53 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %54 = load i8*, i8** %53, align 8
  %55 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %56 = load i64, i64* %55, align 8
  %57 = load %struct.Reader*, %struct.Reader** %levels.addr, align 8
  %58 = call i64 @nish_arena_mark()
  %59 = call i8* @Reader.line(%struct.Reader* %57, i8* bitcast ({ i64, [4 x i8] }* @.str.462 to i8*))
  %60 = call i8* @nish_arena_keep(i64 %58, i8* %59)
  %61 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %62 = load i8*, i8** %61, align 8
  %63 = icmp eq i8* %62, %54
  br i1 %63, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %64 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %56, i64* %64, align 8
  br label %pass.done.2

pass.free.2:
  %65 = ptrtoint i8* %54 to i64
  %66 = add i64 %65, %56
  call void @nish_arena_release(i64 %66)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %67 = load i32, i32* %i.addr.2, align 4
  %68 = add nsw i32 %67, 1
  store i32 %68, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %69 = load %struct.Reader*, %struct.Reader** %levels.addr, align 8
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @Reader.line(%struct.Reader* %69, i8* bitcast ({ i64, [6 x i8] }* @.str.464 to i8*))
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  %73 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.463 to i8*), i8* %72, i8* bitcast ({ i64, [21 x i8] }* @.str.465 to i8*))
  %74 = load %struct.Reader*, %struct.Reader** %levels.addr, align 8
  %75 = call i64 @nish_arena_mark()
  %76 = call i8* @Reader.line(%struct.Reader* %74, i8* bitcast ({ i64, [5 x i8] }* @.str.467 to i8*))
  %77 = call i8* @nish_arena_keep(i64 %75, i8* %76)
  %78 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.466 to i8*), i8* %77, i8* bitcast ({ i64, [13 x i8] }* @.str.468 to i8*))
  %79 = load %struct.Reader*, %struct.Reader** %levels.addr, align 8
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @Reader.line(%struct.Reader* %79, i8* bitcast ({ i64, [10 x i8] }* @.str.470 to i8*))
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  %83 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.469 to i8*), i8* %82, i8* bitcast ({ i64, [18 x i8] }* @.str.471 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj.2)
  store %struct.Reader* %Reader.obj.2, %struct.Reader** %closed.addr, align 8
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %84 = load i32, i32* %i.addr.3, align 4
  %85 = icmp slt i32 %84, 7
  br i1 %85, label %for.body.3, label %for.end.3

for.body.3:
  %86 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %87 = load i8*, i8** %86, align 8
  %88 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %89 = load i64, i64* %88, align 8
  %90 = load %struct.Reader*, %struct.Reader** %closed.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @Reader.line(%struct.Reader* %90, i8* bitcast ({ i64, [4 x i8] }* @.str.462 to i8*))
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %95 = load i8*, i8** %94, align 8
  %96 = icmp eq i8* %95, %87
  br i1 %96, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %97 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %89, i64* %97, align 8
  br label %pass.done.3

pass.free.3:
  %98 = ptrtoint i8* %87 to i64
  %99 = add i64 %98, %89
  call void @nish_arena_release(i64 %99)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %100 = load i32, i32* %i.addr.3, align 4
  %101 = add nsw i32 %100, 1
  store i32 %101, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %102 = load %struct.Reader*, %struct.Reader** %closed.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @Reader.line(%struct.Reader* %102, i8* bitcast ({ i64, [9 x i8] }* @.str.473 to i8*))
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.472 to i8*), i8* %105, i8* bitcast ({ i64, [34 x i8] }* @.str.474 to i8*))
  %107 = load %struct.Reader*, %struct.Reader** %closed.addr, align 8
  %108 = call i64 @nish_arena_mark()
  %109 = call i8* @Reader.line(%struct.Reader* %107, i8* bitcast ({ i64, [3 x i8] }* @.str.476 to i8*))
  %110 = call i8* @nish_arena_keep(i64 %108, i8* %109)
  %111 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.475 to i8*), i8* %110, i8* bitcast ({ i64, [13 x i8] }* @.str.477 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj.3)
  store %struct.Reader* %Reader.obj.3, %struct.Reader** %braces.addr, align 8
  %112 = load %struct.Reader*, %struct.Reader** %braces.addr, align 8
  %113 = call i64 @nish_arena_mark()
  %114 = call i8* @Reader.line(%struct.Reader* %112, i8* bitcast ({ i64, [13 x i8] }* @.str.478 to i8*))
  %115 = call i8* @nish_arena_keep(i64 %113, i8* %114)
  %116 = load %struct.Reader*, %struct.Reader** %braces.addr, align 8
  %117 = call i64 @nish_arena_mark()
  %118 = call i8* @Reader.line(%struct.Reader* %116, i8* bitcast ({ i64, [2 x i8] }* @.str.372 to i8*))
  %119 = call i8* @nish_arena_keep(i64 %117, i8* %118)
  %120 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.479 to i8*), i8* %119, i8* bitcast ({ i64, [10 x i8] }* @.str.480 to i8*))
  call void @Reader.constructor(%struct.Reader* %Reader.obj.4)
  store %struct.Reader* %Reader.obj.4, %struct.Reader** %plain.addr, align 8
  %121 = load %struct.Reader*, %struct.Reader** %plain.addr, align 8
  %122 = call i64 @nish_arena_mark()
  %123 = call i8* @Reader.line(%struct.Reader* %121, i8* bitcast ({ i64, [11 x i8] }* @.str.481 to i8*))
  %124 = call i8* @nish_arena_keep(i64 %122, i8* %123)
  %125 = load %struct.Reader*, %struct.Reader** %plain.addr, align 8
  %126 = call i64 @nish_arena_mark()
  %127 = call i8* @Reader.line(%struct.Reader* %125, i8* bitcast ({ i64, [2 x i8] }* @.str.372 to i8*))
  %128 = call i8* @nish_arena_keep(i64 %126, i8* %127)
  %129 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.482 to i8*), i8* %128, i8* bitcast ({ i64, [7 x i8] }* @.str.373 to i8*))
  %130 = call i8* @repeated(i8* bitcast ({ i64, [4 x i8] }* @.str.462 to i8*), i32 64)
  %131 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.483 to i8*), i8* %130, i8* bitcast ({ i64, [5 x i8] }* @.str.484 to i8*))
  %132 = call i8* @repeated(i8* bitcast ({ i64, [4 x i8] }* @.str.462 to i8*), i32 65)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.485 to i8*), i8* %132, i8* bitcast ({ i64, [6 x i8] }* @.str.486 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @repeated(i8* noundef nonnull noalias readonly align 8 nocapture %part, i32 noundef %count) #0 {
entry:
  %reader.addr = alloca %struct.Reader*, align 8
  %Reader.obj = alloca %struct.Reader, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  call void @Reader.constructor(%struct.Reader* %Reader.obj)
  store %struct.Reader* %Reader.obj, %struct.Reader** %reader.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %count
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %part, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %20 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*) to i64*
  %24 = load i64, i64* %23, align 8
  %25 = sub i64 %22, 1
  %26 = mul i64 %24, %25
  %27 = icmp eq i64 %22, 0
  %28 = select i1 %27, i64 0, i64 %26
  store i64 %28, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %29 = load i64, i64* %join.at, align 8
  %30 = icmp ult i64 %29, %22
  br i1 %30, label %join.sum.body, label %join.copy

join.sum.body:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %29
  %35 = load i8*, i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %36 = load i64, i64* %join.total, align 8
  %37 = bitcast i8* %35 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = add i64 %36, %38
  store i64 %39, i64* %join.total, align 8
  %40 = add i64 %29, 1
  store i64 %40, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %41 = load i64, i64* %join.total, align 8
  %42 = icmp ugt i64 %41, 2147483647
  %43 = add i64 %41, 9
  %44 = select i1 %42, i64 4611686018427387904, i64 %43
  %45 = call i8* @nish_alloc_struct(i64 %44)
  %46 = bitcast i8* %45 to i64*
  store i64 %41, i64* %46, align 8
  %47 = getelementptr inbounds i8, i8* %45, i64 8
  store i8* %47, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %48 = load i64, i64* %join.at, align 8
  %49 = icmp ult i64 %48, %22
  br i1 %49, label %join.part, label %join.end

join.part:
  %50 = load i8*, i8** %join.p, align 8
  %51 = icmp eq i64 %48, 0
  %52 = select i1 %51, i64 0, i64 %24
  %53 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.9 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %50, i8* %53, i64 %52, i1 false)
  %54 = getelementptr inbounds i8, i8* %50, i64 %52
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %57 = bitcast i8* %56 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 %48
  %59 = load i8*, i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %60 = bitcast i8* %59 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = getelementptr inbounds i8, i8* %59, i64 8
  %63 = icmp eq i64 %61, 1
  br i1 %63, label %join.byte, label %join.bulk

join.byte:
  %64 = load i8, i8* %62, align 1
  store i8 %64, i8* %54, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %54, i8* %62, i64 %61, i1 false)
  br label %join.next

join.next:
  %65 = getelementptr inbounds i8, i8* %54, i64 %61
  store i8* %65, i8** %join.p, align 8
  %66 = add i64 %48, 1
  store i64 %66, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %67 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %67, align 1
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @Reader.line(%struct.Reader* %19, i8* %45)
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  %71 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %72 = getelementptr inbounds %struct.Reader, %struct.Reader* %71, i32 0, i32 1
  %73 = load %struct.LineTokens*, %struct.LineTokens** %72, align 8, !tbaa !18
  %74 = load %struct.Reader*, %struct.Reader** %reader.addr, align 8
  %75 = getelementptr inbounds %struct.Reader, %struct.Reader* %74, i32 0, i32 1
  %76 = load %struct.LineTokens*, %struct.LineTokens** %75, align 8, !tbaa !18
  %77 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %76, i32 0, i32 0
  %78 = load i32, i32* %77, align 4, !tbaa !22
  %79 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %78, i32 1)
  %80 = extractvalue { i32, i1 } %79, 0
  %81 = extractvalue { i32, i1 } %79, 1
  br i1 %81, label %ovf.fail, label %ovf.ok

ovf.ok:
  %82 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %73, i32 %80)
  %83 = icmp eq i32 %82, 0
  br i1 %83, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %84 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.486 to i8*), %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.484 to i8*), %cond.false ]
  ret i8* %84

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @checkTokens(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %LineTokens.obj = alloca %struct.LineTokens, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %line.addr = alloca %struct.nish_array*, align 8
  call void @nish.LineTokens.constructor(%struct.LineTokens* %LineTokens.obj)
  store %struct.LineTokens* %LineTokens.obj, %struct.LineTokens** %tokens.addr, align 8
  %0 = add nsw i32 8192, 1
  %1 = sext i32 %0 to i64
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = call i8* @nish_alloc_struct(i64 %1)
  call void @llvm.memset.p0i8.i64(i8* align 8 %6, i8 0, i64 %1, i1 false), !alias.scope !4, !noalias !3
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %3, %struct.nish_array** %bytes.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = sub i64 %10, 0
  %12 = call i64 @llvm.smax.i64(i64 %11, i64 0)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 0
  call void @llvm.memset.p0i8.i64(i8* %16, i8 59, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %17 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %18 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %17, i32 0)
  %19 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.487 to i8*), i32 %18, i32 -1)
  %20 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %21 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %22 = call i32 @nish.lexLine(%struct.nish_array* %20, i32 0, i32 8192, i32 0, %struct.LineTokens* %21)
  %23 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %24 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %23, i32 0, i32 0
  %25 = load i32, i32* %24, align 4, !tbaa !22
  %26 = icmp eq i32 %25, 8192
  br i1 %26, label %land.rhs, label %land.end

land.rhs:
  %27 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %28 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %27, i32 0, i32 1
  %29 = load i1, i1* %28, align 1, !tbaa !25
  %30 = xor i1 %29, true
  br label %land.end

land.end:
  %31 = phi i1 [ false, %entry ], [ %30, %land.rhs ]
  %32 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.488 to i8*), i1 %31)
  %33 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %34 = add nsw i32 8192, 1
  %35 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %36 = call i32 @nish.lexLine(%struct.nish_array* %33, i32 0, i32 %34, i32 0, %struct.LineTokens* %35)
  %37 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %38 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %37, i32 0, i32 0
  %39 = load i32, i32* %38, align 4, !tbaa !22
  %40 = icmp eq i32 %39, 8192
  br i1 %40, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %41 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %42 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %41, i32 0, i32 1
  %43 = load i1, i1* %42, align 1, !tbaa !25
  br label %land.end.1

land.end.1:
  %44 = phi i1 [ false, %land.end ], [ %43, %land.rhs.1 ]
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.489 to i8*), i1 %44)
  %46 = call %struct.nish_array* @utf8Bytes(i8* bitcast ({ i64, [7 x i8] }* @.str.490 to i8*))
  store %struct.nish_array* %46, %struct.nish_array** %line.addr, align 8
  %47 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %48 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = trunc i64 %50 to i32
  %52 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %53 = call i32 @nish.lexLine(%struct.nish_array* %47, i32 0, i32 %51, i32 0, %struct.LineTokens* %52)
  %54 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %55 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %54, i32 0, i32 0
  %56 = load i32, i32* %55, align 4, !tbaa !22
  %57 = icmp eq i32 %56, 3
  br i1 %57, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %58 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %59 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %58, i32 0, i32 1
  %60 = load i1, i1* %59, align 1, !tbaa !25
  %61 = xor i1 %60, true
  br label %land.end.2

land.end.2:
  %62 = phi i1 [ false, %land.end.1 ], [ %61, %land.rhs.2 ]
  %63 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.491 to i8*), i1 %62)
  %64 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %65 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %64, i32 1)
  %66 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.492 to i8*), i32 %65, i32 0)
  %67 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %68 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %67, i32 2)
  %69 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.493 to i8*), i32 %68, i32 0)
  %70 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %71 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %70, i32 3)
  %72 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.494 to i8*), i32 %71, i32 -1)
  %73 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %74 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %73, i32 5)
  %75 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.495 to i8*), i32 %74, i32 2)
  %76 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %77 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %76, i32 6)
  %78 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.496 to i8*), i32 %77, i32 2)
  %79 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %80 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %79, i32 7)
  %81 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.497 to i8*), i32 %80, i32 -1)
  %82 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %83 = call i32 @nish.LineTokens.indexAt(%struct.LineTokens* %82, i32 -1)
  %84 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.498 to i8*), i32 %83, i32 -1)
  %85 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %86 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %85, i32 3)
  %87 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %88 = call i32 @nish.LineTokens.endOf(%struct.LineTokens* %87, i32 3)
  %89 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %86, i32 %88)
  %90 = extractvalue { i32, i1 } %89, 0
  %91 = extractvalue { i32, i1 } %89, 1
  br i1 %91, label %ovf.fail, label %ovf.ok

ovf.ok:
  %92 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %93 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %92, i32 -1)
  %94 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %90, i32 %93)
  %95 = extractvalue { i32, i1 } %94, 0
  %96 = extractvalue { i32, i1 } %94, 1
  br i1 %96, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %97 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.499 to i8*), i32 %95, i32 0)
  %98 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %99 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %98, i32 3)
  %100 = icmp eq i32 %99, 0
  br i1 %100, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %101 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %102 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %101, i32 -1)
  %103 = icmp eq i32 %102, 0
  br label %land.end.3

land.end.3:
  %104 = phi i1 [ false, %ovf.ok.1 ], [ %103, %land.rhs.3 ]
  %105 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.500 to i8*), i1 %104)
  %106 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %107 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %108 = call i32 @nish.lexLine(%struct.nish_array* %106, i32 4, i32 5, i32 0, %struct.LineTokens* %107)
  %109 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %110 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %109, i32 0, i32 0
  %111 = load i32, i32* %110, align 4, !tbaa !22
  %112 = icmp eq i32 %111, 1
  br i1 %112, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %113 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %114 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %113, i32 0)
  %115 = icmp eq i32 %114, 4
  br label %land.end.5

land.end.5:
  %116 = phi i1 [ false, %land.end.3 ], [ %115, %land.rhs.5 ]
  br i1 %116, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %117 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %118 = call i32 @nish.LineTokens.endOf(%struct.LineTokens* %117, i32 0)
  %119 = icmp eq i32 %118, 5
  br label %land.end.4

land.end.4:
  %120 = phi i1 [ false, %land.end.5 ], [ %119, %land.rhs.4 ]
  %121 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.501 to i8*), i1 %120)
  %122 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %123 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %122, i32 0)
  %124 = icmp eq i32 %123, 3
  %125 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.502 to i8*), i1 %124)
  %126 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %127 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %128 = call i32 @nish.lexLine(%struct.nish_array* %126, i32 -5, i32 100, i32 0, %struct.LineTokens* %127)
  %129 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %130 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %129, i32 0, i32 0
  %131 = load i32, i32* %130, align 4, !tbaa !22
  %132 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.503 to i8*), i32 %131, i32 3)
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
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [17 x i8] }* @.str.504 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkKinds(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkWords(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRegExps(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkDivided(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkMembers(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkLoops(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkNearby(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkStates(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkDepth(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkTokens(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %11 = call i32 @nish.Suite.done(%struct.Suite* %10)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %11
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
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"ptr", !6, i64 0}
!17 = !{!"Reader", !15, i64 0, !16, i64 8}
!18 = !{!17, !16, i64 8}
!19 = !{!17, !15, i64 0}
!20 = !{!"i1", !6, i64 0}
!21 = !{!"LineTokens", !15, i64 0, !20, i64 4, !16, i64 8, !16, i64 16, !16, i64 24, !16, i64 32}
!22 = !{!21, !15, i64 0}
!23 = !{!"element ptr", !6, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!21, !20, i64 4}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
