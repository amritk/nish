%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Theme = type { i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, double, double, double, double, double, %struct.nish_array* }
%struct.TokenError = type { i8*, i8*, %struct.Error*, i8*, i8* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.Shadow = type { double, double, double, double, double, i32, i1 }
%struct.ThemeToken = type { i8*, i32, i32, double, double, %struct.nish_array*, %struct.nish_array*, %struct.Typography*, i1, i8* }
%struct.Typography = type { %struct.nish_array*, double, double, double, double }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.$Theme.$TokenError = type { i1, %struct.Theme*, %struct.TokenError* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"read\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"{ \22t\22: { \22$type\22: \22\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"\22, \22$value\22: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" } }\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"color\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"shadow\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"{ \22color\22: \22#000\22, \22offsetX\22: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c", \22offsetY\22: \220px\22, \22blur\22: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c", \22spread\22: \220px\22, \22inset\22: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c" }\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"{ \22\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22: { \22\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"\22: { \22$type\22: \22\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" } } }\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"\22t0\22: { \22$value\22: \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22t\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"\22: { \22$value\22: \22{t\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"}\22 }\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"{ \22$type\22: \22fontFamily\22, \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"\22: { \22$value\22: \22{long}\22 }\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"{ \22$type\22: \22fontFamily\22, \22long\22: { \22$value\22: \22\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22 }, \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"\22c0\22: { \22$value\22: \22Inter\22 }\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"\22: { \22$value\22: \22{c\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"\22: { \22$value\22: \22{c59}\22 }\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"\22long\22: { \22$value\22: { \22$ref\22: \22#/last/$value/\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22 } }\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c", \22last\22: { \22$value\22: { \22\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"\22: \22Inter\22 } } }\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22m\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22: 1\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22g\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"\22: { \22$description\22: \22\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\22 }\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"{ \00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"[\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"{\22a\22:\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"{}\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"no text\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [84 x i8] } { i64 83, [84 x i8] c"the token file is not JSON, or is larger or deeper than a token file can be: byte 0\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"cut short\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"{ \22a\22: \00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [84 x i8] } { i64 83, [84 x i8] c"the token file is not JSON, or is larger or deeper than a token file can be: byte 7\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"not an object\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"[]\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the token file is not a JSON object\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a name twice\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"{ \22a\22: {}, \22a\22: {} }\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"the token file gives a name twice in one object: byte 11\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"sixty groups deep\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"seventy groups deep\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"the token file is not JSON, or is larger or deeper\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nesting without end\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty file\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a file under 4 MiB\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a file past 4 MiB\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [90 x i8] } { i64 89, [90 x i8] c"the token file is not JSON, or is larger or deeper than a token file can be: byte 4194304\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a value outside a token\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"{ \22a\22: { \22b\22: 3 } }\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"a.b: is neither a token, an object with a $value, nor a group of tokens\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"$extends\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"{ \22a\22: { \22$extends\22: \22{b}\22 } }\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"a: uses $extends, which is not read: copy the tokens of the other group in\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a name with a dot\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"{ \22a\22: { \22b.c\22: {} } }\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [76 x i8] } { i64 75, [76 x i8] c"a: holds the name \22b.c\22, and a name is not empty and has no \22.\22, \22{\22 or \22}\22\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a name with a brace\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"{ \22{b\22: {} }\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"the token file holds the name \22{b\22, and a name is not empty and has no \22.\22, \22{\22 or \22}\22\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty name\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"{ \22\22: {} }\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"the token file holds the name \22\22, and a name is not empty and has no \22.\22, \22{\22 or \22}\22\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a token in a token\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"{ \22a\22: { \22$value\22: 1, \22b\22: {} } }\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"a: is a token, and holds \22b\22: a token holds no other\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a $root that is a group\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"{ \22a\22: { \22$root\22: {} } }\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"a.$root: is a $root with no $value, and a $root is a token\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a $type that is no string\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"{ \22a\22: { \22$type\22: 3 } }\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a: has a $type that is not the name of a type\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a $deprecated of 3\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"{ \22a\22: { \22$deprecated\22: 3 } }\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [62 x i8] } { i64 61, [62 x i8] c"a: has a $deprecated that is neither true, false nor a string\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"no type anywhere\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"{ \22a\22: { \22$value\22: 1 } }\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"a: has no $type, and neither has a group it is in\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an unknown type\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"colour\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"t: has a $type the format does not define: \22colour\22\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a long path\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"p\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22: {} }\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"pppp\E2\80\A6: is a path of more than 256 bytes\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"refers to itself, through the references it follows\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nothing at the path\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"\22{color.blu}\22\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"t: refers to \22color.blu\22, which is not the path of a token\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a group at the path\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"{ \22g\22: { \22a\22: { \22$type\22: \22number\22, \22$value\22: 1 } }, \22t\22: { \22$value\22: \22{g}\22 } }\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"t: refers to \22g\22, which is not the path of a token\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"itself\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22{t}\22\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"t: \00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a cycle of two\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"{ \22$type\22: \22color\22, \22a\22: { \22$value\22: \22{b}\22 }, \22b\22: { \22$value\22: \22{a}\22 } }\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a: \00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a cycle past the start\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [99 x i8] } { i64 98, [99 x i8] c"{ \22$type\22: \22color\22, \22a\22: { \22$value\22: \22{b}\22 }, \22b\22: { \22$value\22: \22{c}\22 }, \22c\22: { \22$value\22: \22{b}\22 } }\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a cycle of pointers\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"{ \22$type\22: \22color\22, \22a\22: { \22$ref\22: \22#/b\22 }, \22b\22: { \22$ref\22: \22#/a\22 } }\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a cycle through a part\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"fontFamily\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"[\22Inter\22, { \22$ref\22: \22#/t/$value/1\22 }]\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a pointer to its own value\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"number\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"{ \22$ref\22: \22#/t/$value\22 }\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a pointer to another file\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"{ \22$ref\22: \22b.json#/t\22 }\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [88 x i8] } { i64 87, [88 x i8] c"t: has a $ref that is not a JSON Pointer into this file, as \22#/color/blue\22: \22b.json#/t\22\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a pointer that is a number\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"{ \22$ref\22: 3 }\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [79 x i8] } { i64 78, [79 x i8] c"t: has a $ref that is not a JSON Pointer into this file, as \22#/color/blue\22: \22\22\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a pointer with a dot in a part\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [93 x i8] } { i64 92, [93 x i8] c"{ \22$type\22: \22number\22, \22g\22: { \22a\22: { \22$value\22: 1 } }, \22t\22: { \22$value\22: { \22$ref\22: \22#/g.a\22 } } }\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"t: refers to \22#/g.a\22, which is not the path of a token\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a pointer to an item by three digits\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [101 x i8] } { i64 100, [101 x i8] c"{ \22$type\22: \22fontFamily\22, \22a\22: { \22$value\22: [\22b\22] }, \22t\22: { \22$value\22: { \22$ref\22: \22#/a/$value/000\22 } } }\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"t: has a $ref to \22000\22 of a value that has no such part\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a pointer to an item by \2200\22\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [100 x i8] } { i64 99, [100 x i8] c"{ \22$type\22: \22fontFamily\22, \22a\22: { \22$value\22: [\22b\22] }, \22t\22: { \22$value\22: { \22$ref\22: \22#/a/$value/00\22 } } }\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"t: has a $ref to \2200\22 of a value that has no such part\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a pointer to an item by \22-1\22\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [100 x i8] } { i64 99, [100 x i8] c"{ \22$type\22: \22fontFamily\22, \22a\22: { \22$value\22: [\22b\22] }, \22t\22: { \22$value\22: { \22$ref\22: \22#/a/$value/-1\22 } } }\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"t: has a $ref to \22-1\22 of a value that has no such part\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a pointer to no part\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [91 x i8] } { i64 90, [91 x i8] c"{ \22$type\22: \22number\22, \22a\22: { \22$value\22: 1 }, \22t\22: { \22$value\22: { \22$ref\22: \22#/a/$value/x\22 } } }\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"t: has a $ref to \22x\22 of a value that has no such part\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"an index out of range\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [122 x i8] } { i64 121, [122 x i8] c"{ \22a\22: { \22$type\22: \22fontFamily\22, \22$value\22: [\22b\22] }, \22t\22: { \22$type\22: \22fontFamily\22, \22$value\22: { \22$ref\22: \22#/a/$value/1\22 } } }\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"t: has a $ref to \221\22 of a value that has no such part\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"sixty references\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22Inter\22\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"seventy references\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"t65: goes through too many references\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a long name shared\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a long name shared by thousands\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"goes through too many references\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"sixty references shared by thousands\00" }, align 8
@.str.157 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a long pointer shared\00" }, align 8
@.str.158 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"last: \00" }, align 8
@.str.159 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a long pointer shared by thousands\00" }, align 8
@.str.160 = private unnamed_addr constant { i64, [89 x i8] } { i64 88, [89 x i8] c"its colour is neither \22#rrggbb\22 nor an object with a colorSpace, which can have an alpha\00" }, align 8
@.str.161 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a colour name\00" }, align 8
@.str.162 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22red\22\00" }, align 8
@.str.163 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"five digits\00" }, align 8
@.str.164 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\22#12345\22\00" }, align 8
@.str.165 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"four digits, whose alpha is first or last\00" }, align 8
@.str.166 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22#f800\22\00" }, align 8
@.str.167 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"eight digits, whose alpha is first or last\00" }, align 8
@.str.168 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"\22#80ffff00\22\00" }, align 8
@.str.169 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a colour as a function\00" }, align 8
@.str.170 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"\22rgba(0, 0, 0, 0.5)\22\00" }, align 8
@.str.171 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a digit that is not one\00" }, align 8
@.str.172 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"\22#12345g\22\00" }, align 8
@.str.173 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"two components\00" }, align 8
@.str.174 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, 0] }\00" }, align 8
@.str.175 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"t: its colour does not have three components\00" }, align 8
@.str.176 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a component over 1\00" }, align 8
@.str.177 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, 2, 0] }\00" }, align 8
@.str.178 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"t: a component of its colour is not from 0 to 1\00" }, align 8
@.str.179 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a component below 0\00" }, align 8
@.str.180 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"{ \22colorSpace\22: \22hsl\22, \22components\22: [0, -1, 0] }\00" }, align 8
@.str.181 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"t: a component of its colour is not from 0 to 100\00" }, align 8
@.str.182 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a component of text\00" }, align 8
@.str.183 = private unnamed_addr constant { i64, [54 x i8] } { i64 53, [54 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, \22all\22, 0] }\00" }, align 8
@.str.184 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"t: a component of its colour is not a number of at most a thousand million\00" }, align 8
@.str.185 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an alpha over 1\00" }, align 8
@.str.186 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, 0, 0], \22alpha\22: 1.5 }\00" }, align 8
@.str.187 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"t: its alpha is not from 0 to 1\00" }, align 8
@.str.188 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"an alpha below 0\00" }, align 8
@.str.189 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, 0, 0], \22alpha\22: -0.5 }\00" }, align 8
@.str.190 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"components by name\00" }, align 8
@.str.191 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: { \22r\22: 0, \22g\22: 0, \22b\22: 0 } }\00" }, align 8
@.str.192 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"an unknown space\00" }, align 8
@.str.193 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"{ \22colorSpace\22: \22cmyk\22, \22components\22: [0, 0, 0] }\00" }, align 8
@.str.194 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"t: its colour has a colorSpace the format does not define: \22cmyk\22\00" }, align 8
@.str.195 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"another space with no hex\00" }, align 8
@.str.196 = private unnamed_addr constant { i64, [51 x i8] } { i64 50, [51 x i8] c"{ \22colorSpace\22: \22oklch\22, \22components\22: [0, 0, 0] }\00" }, align 8
@.str.197 = private unnamed_addr constant { i64, [87 x i8] } { i64 86, [87 x i8] c"t: its colour is in oklch, which is read from its hex, and it has no hex of six digits\00" }, align 8
@.str.198 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"another space with a hex of three\00" }, align 8
@.str.199 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"{ \22colorSpace\22: \22oklch\22, \22components\22: [0, 0, 0], \22hex\22: \22#fff\22 }\00" }, align 8
@.str.200 = private unnamed_addr constant { i64, [85 x i8] } { i64 84, [85 x i8] c"t: its value is not a number, of at most a thousand million, with the unit px or rem\00" }, align 8
@.str.201 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"an unknown unit\00" }, align 8
@.str.202 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"dimension\00" }, align 8
@.str.203 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"{ \22value\22: 1, \22unit\22: \22em\22 }\00" }, align 8
@.str.204 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a length with no unit\00" }, align 8
@.str.205 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{ \22value\22: 16 }\00" }, align 8
@.str.206 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a length of two numbers\00" }, align 8
@.str.207 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\221-5px\22\00" }, align 8
@.str.208 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a length of two numbers with no unit\00" }, align 8
@.str.209 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\221-5\22\00" }, align 8
@.str.210 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a length of text\00" }, align 8
@.str.211 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\220x1px\22\00" }, align 8
@.str.212 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a length of a unit alone\00" }, align 8
@.str.213 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\22px\22\00" }, align 8
@.str.214 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a length past every f64\00" }, align 8
@.str.215 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"{ \22value\22: 1e999, \22unit\22: \22px\22 }\00" }, align 8
@.str.216 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"t: the value of its value is not a number of at most a thousand million\00" }, align 8
@.str.217 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"a length past the cap in rem\00" }, align 8
@.str.218 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"{ \22value\22: 999999999, \22unit\22: \22rem\22 }\00" }, align 8
@.str.219 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a duration in px\00" }, align 8
@.str.220 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"duration\00" }, align 8
@.str.221 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\221px\22\00" }, align 8
@.str.222 = private unnamed_addr constant { i64, [83 x i8] } { i64 82, [83 x i8] c"t: its value is not a number, of at most a thousand million, with the unit ms or s\00" }, align 8
@.str.223 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a number of text\00" }, align 8
@.str.224 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\221\22\00" }, align 8
@.str.225 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"t: its value is not a number of at most a thousand million\00" }, align 8
@.str.226 = private unnamed_addr constant { i64, [75 x i8] } { i64 74, [75 x i8] c"t: its font weight is neither from 1 to 1000 nor a name the format defines\00" }, align 8
@.str.227 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a weight of 1001\00" }, align 8
@.str.228 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"fontWeight\00" }, align 8
@.str.229 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"1001\00" }, align 8
@.str.230 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a weight of no name\00" }, align 8
@.str.231 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"\22Boldest\22\00" }, align 8
@.str.232 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"no family\00" }, align 8
@.str.233 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"t: its font family is a list of 0 names, and a list has from 1 to 16\00" }, align 8
@.str.234 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"sixteen families\00" }, align 8
@.str.235 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\22a\22\00" }, align 8
@.str.236 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"too many families\00" }, align 8
@.str.237 = private unnamed_addr constant { i64, [70 x i8] } { i64 69, [70 x i8] c"t: its font family is a list of 17 names, and a list has from 1 to 16\00" }, align 8
@.str.238 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a family of 3\00" }, align 8
@.str.239 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"[\22a\22, 3]\00" }, align 8
@.str.240 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"t: its font family is neither a name nor a list of names\00" }, align 8
@.str.241 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a shadow of text\00" }, align 8
@.str.242 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22big\22\00" }, align 8
@.str.243 = private unnamed_addr constant { i64, [57 x i8] } { i64 56, [57 x i8] c"t: its shadow is neither an object nor a list of objects\00" }, align 8
@.str.244 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"no layers\00" }, align 8
@.str.245 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"t: its shadow has 0 layers, and a shadow has from 1 to 16\00" }, align 8
@.str.246 = private unnamed_addr constant { i64, [88 x i8] } { i64 87, [88 x i8] c"{ \22color\22: \22#000\22, \22offsetX\22: \220px\22, \22offsetY\22: \220px\22, \22blur\22: \220px\22, \22spread\22: \220px\22 }\00" }, align 8
@.str.247 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"sixteen layers\00" }, align 8
@.str.248 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"too many layers\00" }, align 8
@.str.249 = private unnamed_addr constant { i64, [59 x i8] } { i64 58, [59 x i8] c"t: its shadow has 17 layers, and a shadow has from 1 to 16\00" }, align 8
@.str.250 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a shadow with no offset\00" }, align 8
@.str.251 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"null\00" }, align 8
@.str.252 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\220px\22\00" }, align 8
@.str.253 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.254 = private unnamed_addr constant { i64, [83 x i8] } { i64 82, [83 x i8] c"t: offsetX is not a number, of at most a thousand million, with the unit px or rem\00" }, align 8
@.str.255 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a blur below 0\00" }, align 8
@.str.256 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22-1px\22\00" }, align 8
@.str.257 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"t: blur is below 0\00" }, align 8
@.str.258 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an inset of 1\00" }, align 8
@.str.259 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"t: inset is neither true nor false\00" }, align 8
@.str.260 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a text style of text\00" }, align 8
@.str.261 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"typography\00" }, align 8
@.str.262 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22body\22\00" }, align 8
@.str.263 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"t: its value is not an object\00" }, align 8
@.str.264 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a text style with no weight\00" }, align 8
@.str.265 = private unnamed_addr constant { i64, [82 x i8] } { i64 81, [82 x i8] c"{ \22fontFamily\22: \22a\22, \22fontSize\22: \221px\22, \22letterSpacing\22: \220px\22, \22lineHeight\22: 1 }\00" }, align 8
@.str.266 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"t: its font weight is not a number of at most a thousand million\00" }, align 8
@.str.267 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a value of too many members\00" }, align 8
@.str.268 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"t: has a value of more than 16 members\00" }, align 8
@.str.269 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"{ \22$type\22: \22typography\22, \22$value\22: { \22fontFamily\22: \00" }, align 8
@.str.270 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c", \22fontSize\22: \00" }, align 8
@.str.271 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c", \22fontWeight\22: 400, \22letterSpacing\22: \00" }, align 8
@.str.272 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c", \22lineHeight\22: \00" }, align 8
@.str.273 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"{ \22t\22: \00" }, align 8
@.str.274 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\2216px\22\00" }, align 8
@.str.275 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.276 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a line height of \00" }, align 8
@.str.277 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"lineHeights\00" }, align 8
@.str.278 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"t: its value \00" }, align 8
@.str.279 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"is not a line height as a share of the font's size, such as \22150%\22\00" }, align 8
@.str.280 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a text style with a line height of \00" }, align 8
@.str.281 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"t: lineHeight \00" }, align 8
@.str.282 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a text style with a line height that is a \00" }, align 8
@.str.283 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"{ \22a\22: { \22$type\22: \22\00" }, align 8
@.str.284 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"\22, \22$value\22: 24 }, \22t\22: \00" }, align 8
@.str.285 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22{a}\22\00" }, align 8
@.str.286 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", \22t\22: \00" }, align 8
@.str.287 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\22{n}\22\00" }, align 8
@.str.288 = private unnamed_addr constant { i64, [44 x i8] } { i64 43, [44 x i8] c"\22d\22: { \22$type\22: \22dimension\22, \22$value\22: 24 }\00" }, align 8
@.str.289 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a line height that is a number of a dimension\00" }, align 8
@.str.290 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c", \22n\22: { \22$type\22: \22number\22, \22$value\22: \22{d}\22 }\00" }, align 8
@.str.291 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a line height through a token of no type\00" }, align 8
@.str.292 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c", \22u\22: { \22$value\22: \22{d}\22 }, \22n\22: { \22$type\22: \22number\22, \22$value\22: \22{u}\22 }\00" }, align 8
@.str.293 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"a line height that is a dimension of a number\00" }, align 8
@.str.294 = private unnamed_addr constant { i64, [89 x i8] } { i64 88, [89 x i8] c"\22m\22: { \22$type\22: \22number\22, \22$value\22: 24 }, \22n\22: { \22$type\22: \22dimension\22, \22$value\22: \22{m}\22 }\00" }, align 8
@.str.295 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\2224\22\00" }, align 8
@.str.296 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\221.5\22\00" }, align 8
@.str.297 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\2224px\22\00" }, align 8
@.str.298 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\221.5rem\22\00" }, align 8
@.str.299 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\22normal\22\00" }, align 8
@.str.300 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22AUTO\22\00" }, align 8
@.str.301 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"{ \22value\22: 24, \22unit\22: \22px\22 }\00" }, align 8
@.str.302 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a line height of 24\00" }, align 8
@.str.303 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"24\00" }, align 8
@.str.304 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a line height of a number token\00" }, align 8
@.str.305 = private unnamed_addr constant { i64, [95 x i8] } { i64 94, [95 x i8] c"{ \22n\22: { \22$type\22: \22number\22, \22$value\22: 24 }, \22t\22: { \22$type\22: \22lineHeights\22, \22$value\22: \22{n}\22 } }\00" }, align 8
@.str.306 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a line height in the theme\00" }, align 8
@.str.307 = private unnamed_addr constant { i64, [88 x i8] } { i64 87, [88 x i8] c"{ \22font\22: { \22line-height\22: { \22normal\22: { \22$type\22: \22lineHeights\22, \22$value\22: \2224\22 } } } }\00" }, align 8
@.str.308 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"font.line-height.normal: its value \00" }, align 8
@.str.309 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"spacing\00" }, align 8
@.str.310 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"sizing\00" }, align 8
@.str.311 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a text style with a line height of 1.5\00" }, align 8
@.str.312 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"1.5\00" }, align 8
@.str.313 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a text style with a line height of nothing\00" }, align 8
@.str.314 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22{lh}\22\00" }, align 8
@.str.315 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"t: refers to \22lh\22, which is not the path of a token\00" }, align 8
@.str.316 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"a text style with a line height that goes round\00" }, align 8
@.str.317 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c", \22a\22: { \22$value\22: \22{b}\22 }, \22b\22: { \22$value\22: \22{a}\22 } }\00" }, align 8
@.str.318 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"t: refers to itself, through the references it follows\00" }, align 8
@.str.319 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two families in one text\00" }, align 8
@.str.320 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fontFamilies\00" }, align 8
@.str.321 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"\22Arial, Helvetica\22\00" }, align 8
@.str.322 = private unnamed_addr constant { i64, [89 x i8] } { i64 88, [89 x i8] c"t: its font family has a comma in it, and several names are an array: \22Arial, Helvetica\22\00" }, align 8
@.str.323 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"two families in the text of a text style\00" }, align 8
@.str.324 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a comma in a name of a list\00" }, align 8
@.str.325 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"[\22Arial, Helvetica\22]\00" }, align 8
@.str.326 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"is not a number, of at most a thousand million, with the unit px or rem\00" }, align 8
@.str.327 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"two corners\00" }, align 8
@.str.328 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"borderRadius\00" }, align 8
@.str.329 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"\228px 64px\22\00" }, align 8
@.str.330 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"two corners with no unit\00" }, align 8
@.str.331 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\228 64\22\00" }, align 8
@.str.332 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a space of AUTO\00" }, align 8
@.str.333 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a size in em\00" }, align 8
@.str.334 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fontSizes\00" }, align 8
@.str.335 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\222em\22\00" }, align 8
@.str.336 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"a size of a share\00" }, align 8
@.str.337 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\2250%\22\00" }, align 8
@.str.338 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a sum\00" }, align 8
@.str.339 = private unnamed_addr constant { i64, [97 x i8] } { i64 96, [97 x i8] c"{ \22a\22: { \22$type\22: \22spacing\22, \22$value\22: \224\22 }, \22t\22: { \22$type\22: \22spacing\22, \22$value\22: \22{a} * 2\22 } }\00" }, align 8
@.str.340 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"is not a number of at most a thousand million\00" }, align 8
@.str.341 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"an opacity of text\00" }, align 8
@.str.342 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"opacity\00" }, align 8
@.str.343 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"an opacity past the cap\00" }, align 8
@.str.344 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"\221000000001\22\00" }, align 8
@.str.345 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a share of no digits\00" }, align 8
@.str.346 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22AUTO%\22\00" }, align 8
@.str.347 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a letter spacing at the cap\00" }, align 8
@.str.348 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"\221000000000px\22\00" }, align 8
@.str.349 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22100%\22\00" }, align 8
@.str.350 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a letter spacing past the cap\00" }, align 8
@.str.351 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"\221000000000%\22\00" }, align 8
@.str.352 = private unnamed_addr constant { i64, [56 x i8] } { i64 55, [56 x i8] c"t: letterSpacing is more than a thousand million pixels\00" }, align 8
@.str.353 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a letter spacing past the cap below 0\00" }, align 8
@.str.354 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\22-101%\22\00" }, align 8
@.str.355 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"{ \22colorSpace\22: \22srgb\22, \22components\22: [0, 0, 0], \22alpha\22: 0.5 }\00" }, align 8
@.str.356 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a length for a colour\00" }, align 8
@.str.357 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"primary\00" }, align 8
@.str.358 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"color.primary: names a color of the theme, and its type is dimension\00" }, align 8
@.str.359 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a colour seen through\00" }, align 8
@.str.360 = private unnamed_addr constant { i64, [83 x i8] } { i64 82, [83 x i8] c"color.primary: is a colour of the theme, which is opaque, and its alpha is below 1\00" }, align 8
@.str.361 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a colour seen through, of its own\00" }, align 8
@.str.362 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"brand\00" }, align 8
@.str.363 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a space below 0\00" }, align 8
@.str.364 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"space\00" }, align 8
@.str.365 = private unnamed_addr constant { i64, [67 x i8] } { i64 66, [67 x i8] c"space.1: is a length of the theme, which is from 0 to 10000 pixels\00" }, align 8
@.str.366 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a space past the cap\00" }, align 8
@.str.367 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"\2210001px\22\00" }, align 8
@.str.368 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a number for a radius\00" }, align 8
@.str.369 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"radius\00" }, align 8
@.str.370 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"sm\00" }, align 8
@.str.371 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"radius.sm: names a dimension of the theme, and its type is number\00" }, align 8
@.str.372 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a length for a shadow\00" }, align 8
@.str.373 = private unnamed_addr constant { i64, [66 x i8] } { i64 65, [66 x i8] c"shadow.sm: names a shadow of the theme, and its type is dimension\00" }, align 8
@.str.374 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a number for a weight\00" }, align 8
@.str.375 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"font\00" }, align 8
@.str.376 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"weight\00" }, align 8
@.str.377 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"400\00" }, align 8
@.str.378 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a line height below 0\00" }, align 8
@.str.379 = private unnamed_addr constant { i64, [80 x i8] } { i64 79, [80 x i8] c"{ \22font\22: { \22line-height\22: { \22tight\22: { \22$type\22: \22number\22, \22$value\22: -1 } } } }\00" }, align 8
@.str.380 = private unnamed_addr constant { i64, [76 x i8] } { i64 75, [76 x i8] c"font.line-height.tight: is a line height of the theme, which is not below 0\00" }, align 8
@.str.381 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a duration below 0\00" }, align 8
@.str.382 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"fast\00" }, align 8
@.str.383 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\22-1ms\22\00" }, align 8
@.str.384 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"duration.fast: is a duration of the theme, which is not below 0\00" }, align 8
@.str.385 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a length for a family\00" }, align 8
@.str.386 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"family\00" }, align 8
@.str.387 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"font.family: names a fontFamily of the theme, and its type is dimension\00" }, align 8
@.str.388 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a number for a duration\00" }, align 8
@.str.389 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"duration.fast: names a duration of the theme, and its type is number\00" }, align 8
@.str.390 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"an escape in a path\00" }, align 8
@.str.391 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"{ \22a\5Cu001b[2J\22: 3 }\00" }, align 8
@.str.392 = private unnamed_addr constant { i64, [74 x i8] } { i64 73, [74 x i8] c"a?[2J: is neither a token, an object with a $value, nor a group of tokens\00" }, align 8
@.str.393 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"an escape in a type\00" }, align 8
@.str.394 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"x\5Cu001b\5Cu007f\5Cu009by\5Cu00e9\00" }, align 8
@.str.395 = private unnamed_addr constant { i64, [53 x i8] } { i64 52, [53 x i8] c"t: has a $type the format does not define: \22x???y\C3\A9\22\00" }, align 8
@.str.396 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a cut before a character\00" }, align 8
@.str.397 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\5Cu00e9\00" }, align 8
@.str.398 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\C3\A9\C3\A9\E2\80\A6\22\00" }, align 8
@.str.399 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a long name\00" }, align 8
@.str.400 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"ui tokens refused\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* noundef nonnull noalias readonly align 8) #0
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
declare void @nish.Theme.constructor(%struct.Theme* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.Theme.spacing(%struct.Theme* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Theme.put(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull align 8 dereferenceable(72)) #0
declare noundef nonnull align 8 i8* @nish.Theme.take(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.give(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.ThemeToken* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #0
declare noundef zeroext i1 @nish.Theme.setColor(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setPixels(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Theme.setShadow(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Theme.setWeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Theme.setLineHeight(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare noundef zeroext i1 @nish.Theme.setDuration(%struct.Theme* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, double noundef) #1
declare void @nish.TokenError.constructor(%struct.TokenError* noundef nonnull noalias align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.Shadow.constructor(%struct.Shadow* noundef nonnull noalias align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef, double noundef, double noundef, double noundef, i1 noundef zeroext) #1
declare void @nish.ThemeToken.constructor(%struct.ThemeToken* noundef nonnull noalias align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(72) %struct.ThemeToken* @nish.ThemeToken.deprecate(%struct.ThemeToken* noundef nonnull align 8 dereferenceable(72), i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Typography.constructor(%struct.Typography* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), double noundef, double noundef, double noundef, double noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_at(i8* noundef nonnull readonly align 8 nocapture, i64 noundef, i8* noundef nonnull readonly align 8 nocapture) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #5 {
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

define internal noundef nonnull align 8 i8* @refusal(i8* noundef nonnull noalias readonly align 8 %json) #0 {
entry:
  %theme.addr = alloca %struct.nish_result.$Theme.$TokenError*, align 8
  %0 = call %struct.nish_result.$Theme.$TokenError* @nish.themeFromTokens(i8* %json)
  store %struct.nish_result.$Theme.$TokenError* %0, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %1 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = load %struct.nish_result.$Theme.$TokenError*, %struct.nish_result.$Theme.$TokenError** %theme.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.$Theme.$TokenError, %struct.nish_result.$Theme.$TokenError* %6, i32 0, i32 2
  %8 = load %struct.TokenError*, %struct.TokenError** %7, align 8
  %9 = getelementptr inbounds %struct.TokenError, %struct.TokenError* %8, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i8* [ %10, %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.false ]
  ret i8* %11
}

define internal noundef nonnull align 8 i8* @one(i8* noundef nonnull noalias readonly align 8 nocapture %type, i8* noundef nonnull noalias readonly align 8 nocapture %value) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.1 to i8*), i8* %type)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [14 x i8] }* @.str.2 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %value)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*))
  ret i8* %3
}

define internal noundef nonnull align 8 i8* @color(i8* noundef nonnull noalias readonly align 8 %value) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @one(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %value)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @refusal(i8* %2)
  ret i8* %3
}

define internal noundef nonnull align 8 i8* @shadow(i8* noundef nonnull noalias readonly align 8 nocapture %offsetX, i8* noundef nonnull noalias readonly align 8 nocapture %blur, i8* noundef nonnull noalias readonly align 8 nocapture %inset) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [31 x i8] }* @.str.6 to i8*), i8* %offsetX)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [29 x i8] }* @.str.7 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %blur)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [29 x i8] }* @.str.8 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %inset)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i8* @refusal(i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @themed(i8* noundef nonnull noalias readonly align 8 nocapture %group, i8* noundef nonnull noalias readonly align 8 nocapture %name, i8* noundef nonnull noalias readonly align 8 nocapture %type, i8* noundef nonnull noalias readonly align 8 nocapture %value) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), i8* %group)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %name)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [16 x i8] }* @.str.12 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %type)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [14 x i8] }* @.str.2 to i8*))
  %6 = call i8* @nish_str_concat(i8* %5, i8* %value)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %8 = call i8* @refusal(i8* %7)
  ret i8* %8
}

define internal noundef nonnull align 8 i8* @repeated(i8* noundef nonnull noalias readonly align 8 nocapture %piece, i32 noundef %count) #1 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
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
  store i8* %piece, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %19 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*) to i64*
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
  %52 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*), i64 8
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
  ret i8* %44
}

define internal noundef nonnull align 8 i8* @chained(i32 noundef %count, i8* noundef nonnull noalias readonly align 8 nocapture %first) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.15 to i8*), i8* %first)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast [1 x i8*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* %1, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp slt i32 %8, %count
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*), i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [19 x i8] }* @.str.17 to i8*))
  %15 = load i32, i32* %i.addr, align 4
  %16 = sub nsw i32 %15, 1
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %14, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = icmp eq i64 %21, %23
  br i1 %24, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 8)
  br label %push.store

push.store:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 %21
  store i8* %19, i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %29 = add i64 %21, 1
  store i64 %29, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = trunc i64 %29 to i32
  br label %for.inc

for.inc:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %33 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
  %37 = load i64, i64* %36, align 8
  %38 = sub i64 %35, 1
  %39 = mul i64 %37, %38
  %40 = icmp eq i64 %35, 0
  %41 = select i1 %40, i64 0, i64 %39
  store i64 %41, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %42 = load i64, i64* %join.at, align 8
  %43 = icmp ult i64 %42, %35
  br i1 %43, label %join.sum.body, label %join.copy

join.sum.body:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %42
  %48 = load i8*, i8** %47, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %49 = load i64, i64* %join.total, align 8
  %50 = bitcast i8* %48 to i64*
  %51 = load i64, i64* %50, align 8
  %52 = add i64 %49, %51
  store i64 %52, i64* %join.total, align 8
  %53 = add i64 %42, 1
  store i64 %53, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %54 = load i64, i64* %join.total, align 8
  %55 = icmp ugt i64 %54, 2147483647
  %56 = add i64 %54, 9
  %57 = select i1 %55, i64 4611686018427387904, i64 %56
  %58 = call i8* @nish_alloc_struct(i64 %57)
  %59 = bitcast i8* %58 to i64*
  store i64 %54, i64* %59, align 8
  %60 = getelementptr inbounds i8, i8* %58, i64 8
  store i8* %60, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %61 = load i64, i64* %join.at, align 8
  %62 = icmp ult i64 %61, %35
  br i1 %62, label %join.part, label %join.end

join.part:
  %63 = load i8*, i8** %join.p, align 8
  %64 = icmp eq i64 %61, 0
  %65 = select i1 %64, i64 0, i64 %37
  %66 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %63, i8* %66, i64 %65, i1 false)
  %67 = getelementptr inbounds i8, i8* %63, i64 %65
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %70 = bitcast i8* %69 to i8**
  %71 = getelementptr inbounds i8*, i8** %70, i64 %61
  %72 = load i8*, i8** %71, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %73 = bitcast i8* %72 to i64*
  %74 = load i64, i64* %73, align 8
  %75 = getelementptr inbounds i8, i8* %72, i64 8
  %76 = icmp eq i64 %74, 1
  br i1 %76, label %join.byte, label %join.bulk

join.byte:
  %77 = load i8, i8* %75, align 1
  store i8 %77, i8* %67, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %67, i8* %75, i64 %74, i1 false)
  br label %join.next

join.next:
  %78 = getelementptr inbounds i8, i8* %67, i64 %74
  store i8* %78, i8** %join.p, align 8
  %79 = add i64 %61, 1
  store i64 %79, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %80 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %80, align 1
  %81 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.19 to i8*), i8* %58)
  %82 = call i8* @nish_str_concat(i8* %81, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  ret i8* %82
}

define internal noundef nonnull align 8 i8* @shared(i32 noundef %count, i32 noundef %size) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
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
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %count
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [26 x i8] }* @.str.21 to i8*))
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @repeated(i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*), i32 %size)
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [47 x i8] }* @.str.22 to i8*), i8* %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [6 x i8] }* @.str.24 to i8*))
  %28 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
  %32 = load i64, i64* %31, align 8
  %33 = sub i64 %30, 1
  %34 = mul i64 %32, %33
  %35 = icmp eq i64 %30, 0
  %36 = select i1 %35, i64 0, i64 %34
  store i64 %36, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %37 = load i64, i64* %join.at, align 8
  %38 = icmp ult i64 %37, %30
  br i1 %38, label %join.sum.body, label %join.copy

join.sum.body:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %37
  %43 = load i8*, i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = load i64, i64* %join.total, align 8
  %45 = bitcast i8* %43 to i64*
  %46 = load i64, i64* %45, align 8
  %47 = add i64 %44, %46
  store i64 %47, i64* %join.total, align 8
  %48 = add i64 %37, 1
  store i64 %48, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %49 = load i64, i64* %join.total, align 8
  %50 = icmp ugt i64 %49, 2147483647
  %51 = add i64 %49, 9
  %52 = select i1 %50, i64 4611686018427387904, i64 %51
  %53 = call i8* @nish_alloc_struct(i64 %52)
  %54 = bitcast i8* %53 to i64*
  store i64 %49, i64* %54, align 8
  %55 = getelementptr inbounds i8, i8* %53, i64 8
  store i8* %55, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %56 = load i64, i64* %join.at, align 8
  %57 = icmp ult i64 %56, %30
  br i1 %57, label %join.part, label %join.end

join.part:
  %58 = load i8*, i8** %join.p, align 8
  %59 = icmp eq i64 %56, 0
  %60 = select i1 %59, i64 0, i64 %32
  %61 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %58, i8* %61, i64 %60, i1 false)
  %62 = getelementptr inbounds i8, i8* %58, i64 %60
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %56
  %67 = load i8*, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %68 = bitcast i8* %67 to i64*
  %69 = load i64, i64* %68, align 8
  %70 = getelementptr inbounds i8, i8* %67, i64 8
  %71 = icmp eq i64 %69, 1
  br i1 %71, label %join.byte, label %join.bulk

join.byte:
  %72 = load i8, i8* %70, align 1
  store i8 %72, i8* %62, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %70, i64 %69, i1 false)
  br label %join.next

join.next:
  %73 = getelementptr inbounds i8, i8* %62, i64 %69
  store i8* %73, i8** %join.p, align 8
  %74 = add i64 %56, 1
  store i64 %74, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %75 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %75, align 1
  %76 = call i8* @nish_str_concat(i8* %27, i8* %53)
  %77 = call i8* @nish_str_concat(i8* %76, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  ret i8* %77
}

define internal noundef nonnull align 8 i8* @crossed(i32 noundef %count) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [28 x i8] }* @.str.25 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 60
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.26 to i8*), i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [19 x i8] }* @.str.27 to i8*))
  %13 = load i32, i32* %i.addr, align 4
  %14 = sub nsw i32 %13, 1
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %12, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %8, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 %19
  store i8* %17, i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = trunc i64 %27 to i32
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %31 = load i32, i32* %i.addr.1, align 4
  %32 = icmp slt i32 %31, %count
  br i1 %32, label %for.body.1, label %for.end.1

for.body.1:
  %33 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %34 = load i32, i32* %i.addr.1, align 4
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*), i8* %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [25 x i8] }* @.str.28 to i8*))
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = icmp eq i64 %39, %41
  br i1 %42, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %33, i64 8)
  br label %push.store.1

push.store.1:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to i8**
  %46 = getelementptr inbounds i8*, i8** %45, i64 %39
  store i8* %37, i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %47 = add i64 %39, 1
  store i64 %47, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = trunc i64 %47 to i32
  br label %for.inc.1

for.inc.1:
  %49 = load i32, i32* %i.addr.1, align 4
  %50 = add nsw i32 %49, 1
  store i32 %50, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %51 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
  %55 = load i64, i64* %54, align 8
  %56 = sub i64 %53, 1
  %57 = mul i64 %55, %56
  %58 = icmp eq i64 %53, 0
  %59 = select i1 %58, i64 0, i64 %57
  store i64 %59, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %60 = load i64, i64* %join.at, align 8
  %61 = icmp ult i64 %60, %53
  br i1 %61, label %join.sum.body, label %join.copy

join.sum.body:
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %64 = bitcast i8* %63 to i8**
  %65 = getelementptr inbounds i8*, i8** %64, i64 %60
  %66 = load i8*, i8** %65, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %67 = load i64, i64* %join.total, align 8
  %68 = bitcast i8* %66 to i64*
  %69 = load i64, i64* %68, align 8
  %70 = add i64 %67, %69
  store i64 %70, i64* %join.total, align 8
  %71 = add i64 %60, 1
  store i64 %71, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %72 = load i64, i64* %join.total, align 8
  %73 = icmp ugt i64 %72, 2147483647
  %74 = add i64 %72, 9
  %75 = select i1 %73, i64 4611686018427387904, i64 %74
  %76 = call i8* @nish_alloc_struct(i64 %75)
  %77 = bitcast i8* %76 to i64*
  store i64 %72, i64* %77, align 8
  %78 = getelementptr inbounds i8, i8* %76, i64 8
  store i8* %78, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %79 = load i64, i64* %join.at, align 8
  %80 = icmp ult i64 %79, %53
  br i1 %80, label %join.part, label %join.end

join.part:
  %81 = load i8*, i8** %join.p, align 8
  %82 = icmp eq i64 %79, 0
  %83 = select i1 %82, i64 0, i64 %55
  %84 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %81, i8* %84, i64 %83, i1 false)
  %85 = getelementptr inbounds i8, i8* %81, i64 %83
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %88 = bitcast i8* %87 to i8**
  %89 = getelementptr inbounds i8*, i8** %88, i64 %79
  %90 = load i8*, i8** %89, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %91 = bitcast i8* %90 to i64*
  %92 = load i64, i64* %91, align 8
  %93 = getelementptr inbounds i8, i8* %90, i64 8
  %94 = icmp eq i64 %92, 1
  br i1 %94, label %join.byte, label %join.bulk

join.byte:
  %95 = load i8, i8* %93, align 1
  store i8 %95, i8* %85, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %85, i8* %93, i64 %92, i1 false)
  br label %join.next

join.next:
  %96 = getelementptr inbounds i8, i8* %85, i64 %92
  store i8* %96, i8** %join.p, align 8
  %97 = add i64 %79, 1
  store i64 %97, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %98 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %98, align 1
  %99 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.19 to i8*), i8* %76)
  %100 = call i8* @nish_str_concat(i8* %99, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  ret i8* %100
}

define internal noundef nonnull align 8 i8* @pointed(i32 noundef %count, i32 noundef %size) #0 {
entry:
  %name.addr = alloca i8*, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @repeated(i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*), i32 %size)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  store i8* %2, i8** %name.addr, align 8
  %3 = load i8*, i8** %name.addr, align 8
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [46 x i8] }* @.str.29 to i8*), i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [6 x i8] }* @.str.30 to i8*))
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast [1 x i8*]* %arr.data to i8*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* %5, i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %12 = load i32, i32* %i.addr, align 4
  %13 = icmp slt i32 %12, %count
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %15 = load i32, i32* %i.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.16 to i8*), i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [26 x i8] }* @.str.21 to i8*))
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = icmp eq i64 %20, %22
  br i1 %23, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 %20
  store i8* %18, i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %32 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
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
  %47 = load i8*, i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %65 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %65, i64 %64, i1 false)
  %66 = getelementptr inbounds i8, i8* %62, i64 %64
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 %60
  %71 = load i8*, i8** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %80 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.19 to i8*), i8* %57)
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [26 x i8] }* @.str.31 to i8*))
  %82 = load i8*, i8** %name.addr, align 8
  %83 = call i8* @nish_str_concat(i8* %81, i8* %82)
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [17 x i8] }* @.str.32 to i8*))
  ret i8* %84
}

define internal noundef nonnull align 8 i8* @wide(i32 noundef %count) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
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
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %count
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.33 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [5 x i8] }* @.str.34 to i8*))
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
  %27 = load i64, i64* %26, align 8
  %28 = sub i64 %25, 1
  %29 = mul i64 %27, %28
  %30 = icmp eq i64 %25, 0
  %31 = select i1 %30, i64 0, i64 %29
  store i64 %31, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %32 = load i64, i64* %join.at, align 8
  %33 = icmp ult i64 %32, %25
  br i1 %33, label %join.sum.body, label %join.copy

join.sum.body:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %32
  %38 = load i8*, i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %39 = load i64, i64* %join.total, align 8
  %40 = bitcast i8* %38 to i64*
  %41 = load i64, i64* %40, align 8
  %42 = add i64 %39, %41
  store i64 %42, i64* %join.total, align 8
  %43 = add i64 %32, 1
  store i64 %43, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %44 = load i64, i64* %join.total, align 8
  %45 = icmp ugt i64 %44, 2147483647
  %46 = add i64 %44, 9
  %47 = select i1 %45, i64 4611686018427387904, i64 %46
  %48 = call i8* @nish_alloc_struct(i64 %47)
  %49 = bitcast i8* %48 to i64*
  store i64 %44, i64* %49, align 8
  %50 = getelementptr inbounds i8, i8* %48, i64 8
  store i8* %50, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %51 = load i64, i64* %join.at, align 8
  %52 = icmp ult i64 %51, %25
  br i1 %52, label %join.part, label %join.end

join.part:
  %53 = load i8*, i8** %join.p, align 8
  %54 = icmp eq i64 %51, 0
  %55 = select i1 %54, i64 0, i64 %27
  %56 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %53, i8* %56, i64 %55, i1 false)
  %57 = getelementptr inbounds i8, i8* %53, i64 %55
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %51
  %62 = load i8*, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %63 = bitcast i8* %62 to i64*
  %64 = load i64, i64* %63, align 8
  %65 = getelementptr inbounds i8, i8* %62, i64 8
  %66 = icmp eq i64 %64, 1
  br i1 %66, label %join.byte, label %join.bulk

join.byte:
  %67 = load i8, i8* %65, align 1
  store i8 %67, i8* %57, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %57, i8* %65, i64 %64, i1 false)
  br label %join.next

join.next:
  %68 = getelementptr inbounds i8, i8* %57, i64 %64
  store i8* %68, i8** %join.p, align 8
  %69 = add i64 %51, 1
  store i64 %69, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %70 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %70, align 1
  ret i8* %48
}

define internal noundef nonnull align 8 i8* @described(i32 noundef %size) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %groups.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @repeated(i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i32 1000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @repeated(i8* %2, i32 %size)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  store i8* %5, i8** %text.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %groups.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 5
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %groups.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.36 to i8*), i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [23 x i8] }* @.str.37 to i8*))
  %16 = load i8*, i8** %text.addr, align 8
  %17 = call i8* @nish_str_concat(i8* %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [4 x i8] }* @.str.38 to i8*))
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = icmp eq i64 %20, %22
  br i1 %23, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %11, i64 8)
  br label %push.store

push.store:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 %20
  store i8* %18, i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %32 = load %struct.nish_array*, %struct.nish_array** %groups.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = bitcast i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*) to i64*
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
  %47 = load i8*, i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %65 = getelementptr inbounds i8, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %62, i8* %65, i64 %64, i1 false)
  %66 = getelementptr inbounds i8, i8* %62, i64 %64
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 %60
  %71 = load i8*, i8** %70, align 8, !alias.scope !4, !noalias !3, !tbaa !14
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
  %80 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.39 to i8*), i8* %57)
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  ret i8* %81
}

define internal noundef nonnull align 8 i8* @listed(i8* noundef nonnull noalias readonly align 8 nocapture %item, i32 noundef %count) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* %item, i8* bitcast ({ i64, [3 x i8] }* @.str.20 to i8*))
  %1 = sub nsw i32 %count, 1
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @repeated(i8* %0, i32 %1)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.40 to i8*), i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* %item)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*))
  ret i8* %7
}

define internal noundef nonnull align 8 i8* @nested(i32 noundef %depth) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @repeated(i8* bitcast ({ i64, [6 x i8] }* @.str.42 to i8*), i32 %depth)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [3 x i8] }* @.str.43 to i8*))
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @repeated(i8* bitcast ({ i64, [2 x i8] }* @.str.44 to i8*), i32 %depth)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i8* @nish_str_concat(i8* %3, i8* %6)
  ret i8* %7
}

define internal void @theFile(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i8* @refusal(i8* bitcast ({ i64, [1 x i8] }* @.str.14 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.45 to i8*), i8* %0, i8* bitcast ({ i64, [84 x i8] }* @.str.46 to i8*))
  %2 = call i8* @refusal(i8* bitcast ({ i64, [8 x i8] }* @.str.48 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.47 to i8*), i8* %2, i8* bitcast ({ i64, [84 x i8] }* @.str.49 to i8*))
  %4 = call i8* @refusal(i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.50 to i8*), i8* %4, i8* bitcast ({ i64, [36 x i8] }* @.str.52 to i8*))
  %6 = call i8* @refusal(i8* bitcast ({ i64, [21 x i8] }* @.str.54 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.53 to i8*), i8* %6, i8* bitcast ({ i64, [57 x i8] }* @.str.55 to i8*))
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @nested(i32 60)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  %11 = call i8* @refusal(i8* %10)
  %12 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.56 to i8*), i8* %11, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @nested(i32 70)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i8* @refusal(i8* %15)
  %17 = call zeroext i1 @nish_str_at(i8* %16, i64 0, i8* bitcast ({ i64, [51 x i8] }* @.str.58 to i8*))
  %18 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.57 to i8*), i1 %17)
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @nested(i32 100000)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  %22 = call i8* @refusal(i8* %21)
  %23 = call zeroext i1 @nish_str_at(i8* %22, i64 0, i8* bitcast ({ i64, [51 x i8] }* @.str.58 to i8*))
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.59 to i8*), i1 %23)
  %25 = call i8* @refusal(i8* bitcast ({ i64, [3 x i8] }* @.str.43 to i8*))
  %26 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.60 to i8*), i8* %25, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %27 = call i64 @nish_arena_mark()
  %28 = call i8* @described(i32 830)
  %29 = call i8* @nish_arena_keep(i64 %27, i8* %28)
  %30 = call i8* @refusal(i8* %29)
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.61 to i8*), i8* %30, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @described(i32 850)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i8* @refusal(i8* %34)
  %36 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.62 to i8*), i8* %35, i8* bitcast ({ i64, [90 x i8] }* @.str.63 to i8*))
  ret void
}

define internal void @theTree(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i8* @refusal(i8* bitcast ({ i64, [20 x i8] }* @.str.65 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.64 to i8*), i8* %0, i8* bitcast ({ i64, [72 x i8] }* @.str.66 to i8*))
  %2 = call i8* @refusal(i8* bitcast ({ i64, [31 x i8] }* @.str.68 to i8*))
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.67 to i8*), i8* %2, i8* bitcast ({ i64, [75 x i8] }* @.str.69 to i8*))
  %4 = call i8* @refusal(i8* bitcast ({ i64, [23 x i8] }* @.str.71 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.70 to i8*), i8* %4, i8* bitcast ({ i64, [76 x i8] }* @.str.72 to i8*))
  %6 = call i8* @refusal(i8* bitcast ({ i64, [13 x i8] }* @.str.74 to i8*))
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.73 to i8*), i8* %6, i8* bitcast ({ i64, [87 x i8] }* @.str.75 to i8*))
  %8 = call i8* @refusal(i8* bitcast ({ i64, [11 x i8] }* @.str.77 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.76 to i8*), i8* %8, i8* bitcast ({ i64, [85 x i8] }* @.str.78 to i8*))
  %10 = call i8* @refusal(i8* bitcast ({ i64, [34 x i8] }* @.str.80 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.79 to i8*), i8* %10, i8* bitcast ({ i64, [53 x i8] }* @.str.81 to i8*))
  %12 = call i8* @refusal(i8* bitcast ({ i64, [25 x i8] }* @.str.83 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.82 to i8*), i8* %12, i8* bitcast ({ i64, [59 x i8] }* @.str.84 to i8*))
  %14 = call i8* @refusal(i8* bitcast ({ i64, [24 x i8] }* @.str.86 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.85 to i8*), i8* %14, i8* bitcast ({ i64, [46 x i8] }* @.str.87 to i8*))
  %16 = call i8* @refusal(i8* bitcast ({ i64, [30 x i8] }* @.str.89 to i8*))
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.88 to i8*), i8* %16, i8* bitcast ({ i64, [62 x i8] }* @.str.90 to i8*))
  %18 = call i8* @refusal(i8* bitcast ({ i64, [25 x i8] }* @.str.92 to i8*))
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.91 to i8*), i8* %18, i8* bitcast ({ i64, [50 x i8] }* @.str.93 to i8*))
  %20 = call i64 @nish_arena_mark()
  %21 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.95 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %22 = call i8* @nish_arena_keep(i64 %20, i8* %21)
  %23 = call i8* @refusal(i8* %22)
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.94 to i8*), i8* %23, i8* bitcast ({ i64, [52 x i8] }* @.str.97 to i8*))
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @repeated(i8* bitcast ({ i64, [2 x i8] }* @.str.99 to i8*), i32 257)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [8 x i8] }* @.str.100 to i8*))
  %30 = call i8* @refusal(i8* %29)
  %31 = bitcast i8* %30 to i64*
  %32 = load i64, i64* %31, align 8
  %33 = bitcast i8* bitcast ({ i64, [42 x i8] }* @.str.101 to i8*) to i64*
  %34 = load i64, i64* %33, align 8
  %35 = sub i64 %32, %34
  %36 = call zeroext i1 @nish_str_at(i8* %30, i64 %35, i8* bitcast ({ i64, [42 x i8] }* @.str.101 to i8*))
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.98 to i8*), i1 %36)
  ret void
}

define internal void @theReferences(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %cycle.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [52 x i8] }* @.str.102 to i8*), i8** %cycle.addr, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @one(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.104 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @refusal(i8* %2)
  %4 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.103 to i8*), i8* %3, i8* bitcast ({ i64, [59 x i8] }* @.str.105 to i8*))
  %5 = call i8* @refusal(i8* bitcast ({ i64, [79 x i8] }* @.str.107 to i8*))
  %6 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.106 to i8*), i8* %5, i8* bitcast ({ i64, [51 x i8] }* @.str.108 to i8*))
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @one(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.110 to i8*))
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @refusal(i8* %9)
  %11 = load i8*, i8** %cycle.addr, align 8
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %11)
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.109 to i8*), i8* %10, i8* %12)
  %14 = call i8* @refusal(i8* bitcast ({ i64, [73 x i8] }* @.str.113 to i8*))
  %15 = load i8*, i8** %cycle.addr, align 8
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.114 to i8*), i8* %15)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.112 to i8*), i8* %14, i8* %16)
  %18 = call i8* @refusal(i8* bitcast ({ i64, [99 x i8] }* @.str.116 to i8*))
  %19 = load i8*, i8** %cycle.addr, align 8
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.114 to i8*), i8* %19)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.115 to i8*), i8* %18, i8* %20)
  %22 = call i8* @refusal(i8* bitcast ({ i64, [69 x i8] }* @.str.118 to i8*))
  %23 = load i8*, i8** %cycle.addr, align 8
  %24 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.114 to i8*), i8* %23)
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.117 to i8*), i8* %22, i8* %24)
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* bitcast ({ i64, [38 x i8] }* @.str.121 to i8*))
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  %29 = call i8* @refusal(i8* %28)
  %30 = load i8*, i8** %cycle.addr, align 8
  %31 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %30)
  %32 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.119 to i8*), i8* %29, i8* %31)
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [25 x i8] }* @.str.124 to i8*))
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = call i8* @refusal(i8* %35)
  %37 = load i8*, i8** %cycle.addr, align 8
  %38 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %37)
  %39 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.122 to i8*), i8* %36, i8* %38)
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.126 to i8*))
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i8* @refusal(i8* %42)
  %44 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.125 to i8*), i8* %43, i8* bitcast ({ i64, [88 x i8] }* @.str.127 to i8*))
  %45 = call i64 @nish_arena_mark()
  %46 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.129 to i8*))
  %47 = call i8* @nish_arena_keep(i64 %45, i8* %46)
  %48 = call i8* @refusal(i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.128 to i8*), i8* %48, i8* bitcast ({ i64, [79 x i8] }* @.str.130 to i8*))
  %50 = call i8* @refusal(i8* bitcast ({ i64, [93 x i8] }* @.str.132 to i8*))
  %51 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.131 to i8*), i8* %50, i8* bitcast ({ i64, [55 x i8] }* @.str.133 to i8*))
  %52 = call i8* @refusal(i8* bitcast ({ i64, [101 x i8] }* @.str.135 to i8*))
  %53 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.134 to i8*), i8* %52, i8* bitcast ({ i64, [56 x i8] }* @.str.136 to i8*))
  %54 = call i8* @refusal(i8* bitcast ({ i64, [100 x i8] }* @.str.138 to i8*))
  %55 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.137 to i8*), i8* %54, i8* bitcast ({ i64, [55 x i8] }* @.str.139 to i8*))
  %56 = call i8* @refusal(i8* bitcast ({ i64, [100 x i8] }* @.str.141 to i8*))
  %57 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.140 to i8*), i8* %56, i8* bitcast ({ i64, [55 x i8] }* @.str.142 to i8*))
  %58 = call i8* @refusal(i8* bitcast ({ i64, [91 x i8] }* @.str.144 to i8*))
  %59 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.143 to i8*), i8* %58, i8* bitcast ({ i64, [54 x i8] }* @.str.145 to i8*))
  %60 = call i8* @refusal(i8* bitcast ({ i64, [122 x i8] }* @.str.147 to i8*))
  %61 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.146 to i8*), i8* %60, i8* bitcast ({ i64, [54 x i8] }* @.str.148 to i8*))
  %62 = call i8* @chained(i32 60, i8* bitcast ({ i64, [8 x i8] }* @.str.150 to i8*))
  %63 = call i8* @refusal(i8* %62)
  %64 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.149 to i8*), i8* %63, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %65 = call i8* @chained(i32 70, i8* bitcast ({ i64, [8 x i8] }* @.str.150 to i8*))
  %66 = call i8* @refusal(i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.151 to i8*), i8* %66, i8* bitcast ({ i64, [38 x i8] }* @.str.152 to i8*))
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @shared(i32 20, i32 60000)
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  %71 = call i8* @refusal(i8* %70)
  %72 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.153 to i8*), i8* %71, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %73 = call i64 @nish_arena_mark()
  %74 = call i8* @shared(i32 4000, i32 60000)
  %75 = call i8* @nish_arena_keep(i64 %73, i8* %74)
  %76 = call i8* @refusal(i8* %75)
  %77 = bitcast i8* %76 to i64*
  %78 = load i64, i64* %77, align 8
  %79 = bitcast i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*) to i64*
  %80 = load i64, i64* %79, align 8
  %81 = sub i64 %78, %80
  %82 = call zeroext i1 @nish_str_at(i8* %76, i64 %81, i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*))
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.154 to i8*), i1 %82)
  %84 = call i64 @nish_arena_mark()
  %85 = call i8* @crossed(i32 18000)
  %86 = call i8* @nish_arena_keep(i64 %84, i8* %85)
  %87 = call i8* @refusal(i8* %86)
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = bitcast i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*) to i64*
  %91 = load i64, i64* %90, align 8
  %92 = sub i64 %89, %91
  %93 = call zeroext i1 @nish_str_at(i8* %87, i64 %92, i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*))
  %94 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.156 to i8*), i1 %93)
  %95 = call i8* @pointed(i32 20, i32 60000)
  %96 = call i8* @refusal(i8* %95)
  %97 = call zeroext i1 @nish_str_at(i8* %96, i64 0, i8* bitcast ({ i64, [7 x i8] }* @.str.158 to i8*))
  %98 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.157 to i8*), i1 %97)
  %99 = call i8* @pointed(i32 4000, i32 60000)
  %100 = call i8* @refusal(i8* %99)
  %101 = bitcast i8* %100 to i64*
  %102 = load i64, i64* %101, align 8
  %103 = bitcast i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*) to i64*
  %104 = load i64, i64* %103, align 8
  %105 = sub i64 %102, %104
  %106 = call zeroext i1 @nish_str_at(i8* %100, i64 %105, i8* bitcast ({ i64, [33 x i8] }* @.str.155 to i8*))
  %107 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.159 to i8*), i1 %106)
  ret void
}

define internal void @theValues(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %colour.addr = alloca i8*, align 8
  %length.addr = alloca i8*, align 8
  %weight.addr = alloca i8*, align 8
  %layer.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [89 x i8] }* @.str.160 to i8*), i8** %colour.addr, align 8
  %0 = call i8* @color(i8* bitcast ({ i64, [6 x i8] }* @.str.162 to i8*))
  %1 = load i8*, i8** %colour.addr, align 8
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %1)
  %3 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.161 to i8*), i8* %0, i8* %2)
  %4 = call i8* @color(i8* bitcast ({ i64, [9 x i8] }* @.str.164 to i8*))
  %5 = load i8*, i8** %colour.addr, align 8
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %5)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.163 to i8*), i8* %4, i8* %6)
  %8 = call i8* @color(i8* bitcast ({ i64, [8 x i8] }* @.str.166 to i8*))
  %9 = load i8*, i8** %colour.addr, align 8
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %9)
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.165 to i8*), i8* %8, i8* %10)
  %12 = call i8* @color(i8* bitcast ({ i64, [12 x i8] }* @.str.168 to i8*))
  %13 = load i8*, i8** %colour.addr, align 8
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %13)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.167 to i8*), i8* %12, i8* %14)
  %16 = call i8* @color(i8* bitcast ({ i64, [21 x i8] }* @.str.170 to i8*))
  %17 = load i8*, i8** %colour.addr, align 8
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %17)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.169 to i8*), i8* %16, i8* %18)
  %20 = call i8* @color(i8* bitcast ({ i64, [10 x i8] }* @.str.172 to i8*))
  %21 = load i8*, i8** %colour.addr, align 8
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.111 to i8*), i8* %21)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.171 to i8*), i8* %20, i8* %22)
  %24 = call i8* @color(i8* bitcast ({ i64, [47 x i8] }* @.str.174 to i8*))
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.173 to i8*), i8* %24, i8* bitcast ({ i64, [45 x i8] }* @.str.175 to i8*))
  %26 = call i8* @color(i8* bitcast ({ i64, [50 x i8] }* @.str.177 to i8*))
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.176 to i8*), i8* %26, i8* bitcast ({ i64, [48 x i8] }* @.str.178 to i8*))
  %28 = call i8* @color(i8* bitcast ({ i64, [50 x i8] }* @.str.180 to i8*))
  %29 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.179 to i8*), i8* %28, i8* bitcast ({ i64, [50 x i8] }* @.str.181 to i8*))
  %30 = call i8* @color(i8* bitcast ({ i64, [54 x i8] }* @.str.183 to i8*))
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.182 to i8*), i8* %30, i8* bitcast ({ i64, [75 x i8] }* @.str.184 to i8*))
  %32 = call i8* @color(i8* bitcast ({ i64, [64 x i8] }* @.str.186 to i8*))
  %33 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.185 to i8*), i8* %32, i8* bitcast ({ i64, [32 x i8] }* @.str.187 to i8*))
  %34 = call i8* @color(i8* bitcast ({ i64, [65 x i8] }* @.str.189 to i8*))
  %35 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.188 to i8*), i8* %34, i8* bitcast ({ i64, [32 x i8] }* @.str.187 to i8*))
  %36 = call i8* @color(i8* bitcast ({ i64, [67 x i8] }* @.str.191 to i8*))
  %37 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.190 to i8*), i8* %36, i8* bitcast ({ i64, [45 x i8] }* @.str.175 to i8*))
  %38 = call i8* @color(i8* bitcast ({ i64, [50 x i8] }* @.str.193 to i8*))
  %39 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.192 to i8*), i8* %38, i8* bitcast ({ i64, [66 x i8] }* @.str.194 to i8*))
  %40 = call i8* @color(i8* bitcast ({ i64, [51 x i8] }* @.str.196 to i8*))
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.195 to i8*), i8* %40, i8* bitcast ({ i64, [87 x i8] }* @.str.197 to i8*))
  %42 = call i8* @color(i8* bitcast ({ i64, [66 x i8] }* @.str.199 to i8*))
  %43 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.198 to i8*), i8* %42, i8* bitcast ({ i64, [87 x i8] }* @.str.197 to i8*))
  store i8* bitcast ({ i64, [85 x i8] }* @.str.200 to i8*), i8** %length.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [29 x i8] }* @.str.203 to i8*))
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call i8* @refusal(i8* %46)
  %48 = load i8*, i8** %length.addr, align 8
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.201 to i8*), i8* %47, i8* %48)
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.205 to i8*))
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  %53 = call i8* @refusal(i8* %52)
  %54 = load i8*, i8** %length.addr, align 8
  %55 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.204 to i8*), i8* %53, i8* %54)
  %56 = call i64 @nish_arena_mark()
  %57 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.207 to i8*))
  %58 = call i8* @nish_arena_keep(i64 %56, i8* %57)
  %59 = call i8* @refusal(i8* %58)
  %60 = load i8*, i8** %length.addr, align 8
  %61 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.206 to i8*), i8* %59, i8* %60)
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.209 to i8*))
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i8* @refusal(i8* %64)
  %66 = load i8*, i8** %length.addr, align 8
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.208 to i8*), i8* %65, i8* %66)
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.211 to i8*))
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  %71 = call i8* @refusal(i8* %70)
  %72 = load i8*, i8** %length.addr, align 8
  %73 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.210 to i8*), i8* %71, i8* %72)
  %74 = call i64 @nish_arena_mark()
  %75 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.213 to i8*))
  %76 = call i8* @nish_arena_keep(i64 %74, i8* %75)
  %77 = call i8* @refusal(i8* %76)
  %78 = load i8*, i8** %length.addr, align 8
  %79 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.212 to i8*), i8* %77, i8* %78)
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [33 x i8] }* @.str.215 to i8*))
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  %83 = call i8* @refusal(i8* %82)
  %84 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.214 to i8*), i8* %83, i8* bitcast ({ i64, [72 x i8] }* @.str.216 to i8*))
  %85 = call i64 @nish_arena_mark()
  %86 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [38 x i8] }* @.str.218 to i8*))
  %87 = call i8* @nish_arena_keep(i64 %85, i8* %86)
  %88 = call i8* @refusal(i8* %87)
  %89 = load i8*, i8** %length.addr, align 8
  %90 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.217 to i8*), i8* %88, i8* %89)
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @one(i8* bitcast ({ i64, [9 x i8] }* @.str.220 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.221 to i8*))
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call i8* @refusal(i8* %93)
  %95 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.219 to i8*), i8* %94, i8* bitcast ({ i64, [83 x i8] }* @.str.222 to i8*))
  %96 = call i64 @nish_arena_mark()
  %97 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.224 to i8*))
  %98 = call i8* @nish_arena_keep(i64 %96, i8* %97)
  %99 = call i8* @refusal(i8* %98)
  %100 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.223 to i8*), i8* %99, i8* bitcast ({ i64, [59 x i8] }* @.str.225 to i8*))
  store i8* bitcast ({ i64, [75 x i8] }* @.str.226 to i8*), i8** %weight.addr, align 8
  %101 = call i64 @nish_arena_mark()
  %102 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.228 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.229 to i8*))
  %103 = call i8* @nish_arena_keep(i64 %101, i8* %102)
  %104 = call i8* @refusal(i8* %103)
  %105 = load i8*, i8** %weight.addr, align 8
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.227 to i8*), i8* %104, i8* %105)
  %107 = call i64 @nish_arena_mark()
  %108 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.228 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.231 to i8*))
  %109 = call i8* @nish_arena_keep(i64 %107, i8* %108)
  %110 = call i8* @refusal(i8* %109)
  %111 = load i8*, i8** %weight.addr, align 8
  %112 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.230 to i8*), i8* %110, i8* %111)
  %113 = call i64 @nish_arena_mark()
  %114 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %115 = call i8* @nish_arena_keep(i64 %113, i8* %114)
  %116 = call i8* @refusal(i8* %115)
  %117 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.232 to i8*), i8* %116, i8* bitcast ({ i64, [69 x i8] }* @.str.233 to i8*))
  %118 = call i64 @nish_arena_mark()
  %119 = call i8* @listed(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i32 16)
  %120 = call i8* @nish_arena_keep(i64 %118, i8* %119)
  %121 = call i64 @nish_arena_mark()
  %122 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* %120)
  %123 = call i8* @nish_arena_keep(i64 %121, i8* %122)
  %124 = call i8* @refusal(i8* %123)
  %125 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.234 to i8*), i8* %124, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %126 = call i64 @nish_arena_mark()
  %127 = call i8* @listed(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i32 17)
  %128 = call i8* @nish_arena_keep(i64 %126, i8* %127)
  %129 = call i64 @nish_arena_mark()
  %130 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* %128)
  %131 = call i8* @nish_arena_keep(i64 %129, i8* %130)
  %132 = call i8* @refusal(i8* %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.236 to i8*), i8* %132, i8* bitcast ({ i64, [70 x i8] }* @.str.237 to i8*))
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.239 to i8*))
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  %137 = call i8* @refusal(i8* %136)
  %138 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.238 to i8*), i8* %137, i8* bitcast ({ i64, [57 x i8] }* @.str.240 to i8*))
  %139 = call i64 @nish_arena_mark()
  %140 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.242 to i8*))
  %141 = call i8* @nish_arena_keep(i64 %139, i8* %140)
  %142 = call i8* @refusal(i8* %141)
  %143 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.241 to i8*), i8* %142, i8* bitcast ({ i64, [57 x i8] }* @.str.243 to i8*))
  %144 = call i64 @nish_arena_mark()
  %145 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.51 to i8*))
  %146 = call i8* @nish_arena_keep(i64 %144, i8* %145)
  %147 = call i8* @refusal(i8* %146)
  %148 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.244 to i8*), i8* %147, i8* bitcast ({ i64, [58 x i8] }* @.str.245 to i8*))
  store i8* bitcast ({ i64, [88 x i8] }* @.str.246 to i8*), i8** %layer.addr, align 8
  %149 = load i8*, i8** %layer.addr, align 8
  %150 = call i64 @nish_arena_mark()
  %151 = call i8* @listed(i8* %149, i32 16)
  %152 = call i8* @nish_arena_keep(i64 %150, i8* %151)
  %153 = call i64 @nish_arena_mark()
  %154 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %152)
  %155 = call i8* @nish_arena_keep(i64 %153, i8* %154)
  %156 = call i8* @refusal(i8* %155)
  %157 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.247 to i8*), i8* %156, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %158 = load i8*, i8** %layer.addr, align 8
  %159 = call i64 @nish_arena_mark()
  %160 = call i8* @listed(i8* %158, i32 17)
  %161 = call i8* @nish_arena_keep(i64 %159, i8* %160)
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %161)
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  %165 = call i8* @refusal(i8* %164)
  %166 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.248 to i8*), i8* %165, i8* bitcast ({ i64, [59 x i8] }* @.str.249 to i8*))
  %167 = call i8* @shadow(i8* bitcast ({ i64, [5 x i8] }* @.str.251 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.252 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.253 to i8*))
  %168 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.250 to i8*), i8* %167, i8* bitcast ({ i64, [83 x i8] }* @.str.254 to i8*))
  %169 = call i8* @shadow(i8* bitcast ({ i64, [6 x i8] }* @.str.252 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.256 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.253 to i8*))
  %170 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.255 to i8*), i8* %169, i8* bitcast ({ i64, [19 x i8] }* @.str.257 to i8*))
  %171 = call i8* @shadow(i8* bitcast ({ i64, [6 x i8] }* @.str.252 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.252 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %172 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.258 to i8*), i8* %171, i8* bitcast ({ i64, [35 x i8] }* @.str.259 to i8*))
  %173 = call i64 @nish_arena_mark()
  %174 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.261 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.262 to i8*))
  %175 = call i8* @nish_arena_keep(i64 %173, i8* %174)
  %176 = call i8* @refusal(i8* %175)
  %177 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.260 to i8*), i8* %176, i8* bitcast ({ i64, [30 x i8] }* @.str.263 to i8*))
  %178 = call i64 @nish_arena_mark()
  %179 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.261 to i8*), i8* bitcast ({ i64, [82 x i8] }* @.str.265 to i8*))
  %180 = call i8* @nish_arena_keep(i64 %178, i8* %179)
  %181 = call i8* @refusal(i8* %180)
  %182 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.264 to i8*), i8* %181, i8* bitcast ({ i64, [65 x i8] }* @.str.266 to i8*))
  %183 = call i64 @nish_arena_mark()
  %184 = call i8* @wide(i32 17)
  %185 = call i8* @nish_arena_keep(i64 %183, i8* %184)
  %186 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.39 to i8*), i8* %185)
  %187 = call i8* @nish_str_concat(i8* %186, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %188 = call i8* @color(i8* %187)
  %189 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.267 to i8*), i8* %188, i8* bitcast ({ i64, [39 x i8] }* @.str.268 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @style(i8* noundef nonnull noalias readonly align 8 nocapture %family, i8* noundef nonnull noalias readonly align 8 nocapture %size, i8* noundef nonnull noalias readonly align 8 nocapture %spacing, i8* noundef nonnull noalias readonly align 8 nocapture %height) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [52 x i8] }* @.str.269 to i8*), i8* %family)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [15 x i8] }* @.str.270 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %size)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [39 x i8] }* @.str.271 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %spacing)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [17 x i8] }* @.str.272 to i8*))
  %6 = call i8* @nish_str_concat(i8* %5, i8* %height)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*))
  ret i8* %7
}

define internal noundef nonnull align 8 i8* @spaced(i8* noundef nonnull noalias readonly align 8 %size, i8* noundef nonnull noalias readonly align 8 %spacing) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @style(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i8* %size, i8* %spacing, i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.273 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %5 = call i8* @refusal(i8* %4)
  ret i8* %5
}

define internal noundef nonnull align 8 i8* @leading(i8* noundef nonnull noalias readonly align 8 %height) #0 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @style(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.274 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.275 to i8*), i8* %height)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.273 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %5 = call i8* @refusal(i8* %4)
  ret i8* %5
}

define internal void @noHeight(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 %height) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.276 to i8*), i8* %height)
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @one(i8* bitcast ({ i64, [12 x i8] }* @.str.277 to i8*), i8* %height)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  %4 = call i8* @refusal(i8* %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %6 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %0, i8* %4, i8* %5)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [36 x i8] }* @.str.280 to i8*), i8* %height)
  %8 = call i8* @leading(i8* %height)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %10 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %7, i8* %8, i8* %9)
  ret void
}

define internal void @noLength(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 nocapture %type) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [43 x i8] }* @.str.282 to i8*), i8* %type)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.283 to i8*), i8* %type)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [25 x i8] }* @.str.284 to i8*))
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @style(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.275 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.285 to i8*))
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %2, i8* %5)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %8 = call i8* @refusal(i8* %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %10 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* %0, i8* %8, i8* %9)
  ret void
}

define internal noundef nonnull align 8 i8* @through(i8* noundef nonnull noalias readonly align 8 nocapture %tokens) #0 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.39 to i8*), i8* %tokens)
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [8 x i8] }* @.str.286 to i8*))
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @style(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.275 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.287 to i8*))
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %1, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %7 = call i8* @refusal(i8* %6)
  ret i8* %7
}

define internal void @theChains(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %length.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [44 x i8] }* @.str.288 to i8*), i8** %length.addr, align 8
  %0 = load i8*, i8** %length.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [46 x i8] }* @.str.290 to i8*))
  %2 = call i8* @through(i8* %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %4 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.289 to i8*), i8* %2, i8* %3)
  %5 = load i8*, i8** %length.addr, align 8
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [72 x i8] }* @.str.292 to i8*))
  %7 = call i8* @through(i8* %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.291 to i8*), i8* %7, i8* %8)
  %10 = call i8* @through(i8* bitcast ({ i64, [89 x i8] }* @.str.294 to i8*))
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.281 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %12 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.293 to i8*), i8* %10, i8* %11)
  ret void
}

define internal void @theStudio(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %length.addr = alloca i8*, align 8
  %number.addr = alloca i8*, align 8
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.295 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.296 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.297 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.298 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.299 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.300 to i8*))
  call void @noHeight(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.301 to i8*))
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @one(i8* bitcast ({ i64, [12 x i8] }* @.str.277 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.303 to i8*))
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call i8* @refusal(i8* %2)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.302 to i8*), i8* %3, i8* %4)
  %6 = call i8* @refusal(i8* bitcast ({ i64, [95 x i8] }* @.str.305 to i8*))
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %8 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.304 to i8*), i8* %6, i8* %7)
  %9 = call i8* @refusal(i8* bitcast ({ i64, [88 x i8] }* @.str.307 to i8*))
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [36 x i8] }* @.str.308 to i8*), i8* bitcast ({ i64, [67 x i8] }* @.str.279 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.306 to i8*), i8* %9, i8* %10)
  call void @noLength(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*))
  call void @noLength(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.309 to i8*))
  call void @noLength(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.310 to i8*))
  %12 = call i8* @leading(i8* bitcast ({ i64, [4 x i8] }* @.str.312 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.311 to i8*), i8* %12, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %14 = call i8* @leading(i8* bitcast ({ i64, [7 x i8] }* @.str.314 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.313 to i8*), i8* %14, i8* bitcast ({ i64, [52 x i8] }* @.str.315 to i8*))
  %16 = call i64 @nish_arena_mark()
  %17 = call i8* @style(i8* bitcast ({ i64, [4 x i8] }* @.str.235 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.275 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.285 to i8*))
  %18 = call i8* @nish_arena_keep(i64 %16, i8* %17)
  %19 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.273 to i8*), i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [55 x i8] }* @.str.317 to i8*))
  %21 = call i8* @refusal(i8* %20)
  %22 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.316 to i8*), i8* %21, i8* bitcast ({ i64, [55 x i8] }* @.str.318 to i8*))
  %23 = call i64 @nish_arena_mark()
  %24 = call i8* @one(i8* bitcast ({ i64, [13 x i8] }* @.str.320 to i8*), i8* bitcast ({ i64, [19 x i8] }* @.str.321 to i8*))
  %25 = call i8* @nish_arena_keep(i64 %23, i8* %24)
  %26 = call i8* @refusal(i8* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.319 to i8*), i8* %26, i8* bitcast ({ i64, [89 x i8] }* @.str.322 to i8*))
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @style(i8* bitcast ({ i64, [19 x i8] }* @.str.321 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.275 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.273 to i8*), i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %33 = call i8* @refusal(i8* %32)
  %34 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.323 to i8*), i8* %33, i8* bitcast ({ i64, [89 x i8] }* @.str.322 to i8*))
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @one(i8* bitcast ({ i64, [11 x i8] }* @.str.120 to i8*), i8* bitcast ({ i64, [21 x i8] }* @.str.325 to i8*))
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  %38 = call i8* @refusal(i8* %37)
  %39 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.324 to i8*), i8* %38, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  store i8* bitcast ({ i64, [72 x i8] }* @.str.326 to i8*), i8** %length.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @one(i8* bitcast ({ i64, [13 x i8] }* @.str.328 to i8*), i8* bitcast ({ i64, [11 x i8] }* @.str.329 to i8*))
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i8* @refusal(i8* %42)
  %44 = load i8*, i8** %length.addr, align 8
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %44)
  %46 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.327 to i8*), i8* %43, i8* %45)
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @one(i8* bitcast ({ i64, [13 x i8] }* @.str.328 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.331 to i8*))
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  %50 = call i8* @refusal(i8* %49)
  %51 = load i8*, i8** %length.addr, align 8
  %52 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %51)
  %53 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.330 to i8*), i8* %50, i8* %52)
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @one(i8* bitcast ({ i64, [8 x i8] }* @.str.309 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.300 to i8*))
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i8* @refusal(i8* %56)
  %58 = load i8*, i8** %length.addr, align 8
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %58)
  %60 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.332 to i8*), i8* %57, i8* %59)
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @one(i8* bitcast ({ i64, [10 x i8] }* @.str.334 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.335 to i8*))
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  %64 = call i8* @refusal(i8* %63)
  %65 = load i8*, i8** %length.addr, align 8
  %66 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.333 to i8*), i8* %64, i8* %66)
  %68 = call i64 @nish_arena_mark()
  %69 = call i8* @one(i8* bitcast ({ i64, [7 x i8] }* @.str.310 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.337 to i8*))
  %70 = call i8* @nish_arena_keep(i64 %68, i8* %69)
  %71 = call i8* @refusal(i8* %70)
  %72 = load i8*, i8** %length.addr, align 8
  %73 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %72)
  %74 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.336 to i8*), i8* %71, i8* %73)
  %75 = call i8* @refusal(i8* bitcast ({ i64, [97 x i8] }* @.str.339 to i8*))
  %76 = load i8*, i8** %length.addr, align 8
  %77 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %76)
  %78 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.338 to i8*), i8* %75, i8* %77)
  store i8* bitcast ({ i64, [46 x i8] }* @.str.340 to i8*), i8** %number.addr, align 8
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @one(i8* bitcast ({ i64, [8 x i8] }* @.str.342 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.300 to i8*))
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  %82 = call i8* @refusal(i8* %81)
  %83 = load i8*, i8** %number.addr, align 8
  %84 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %83)
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.341 to i8*), i8* %82, i8* %84)
  %86 = call i64 @nish_arena_mark()
  %87 = call i8* @one(i8* bitcast ({ i64, [8 x i8] }* @.str.342 to i8*), i8* bitcast ({ i64, [13 x i8] }* @.str.344 to i8*))
  %88 = call i8* @nish_arena_keep(i64 %86, i8* %87)
  %89 = call i8* @refusal(i8* %88)
  %90 = load i8*, i8** %number.addr, align 8
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %90)
  %92 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.343 to i8*), i8* %89, i8* %91)
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @one(i8* bitcast ({ i64, [12 x i8] }* @.str.277 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.346 to i8*))
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  %96 = call i8* @refusal(i8* %95)
  %97 = load i8*, i8** %number.addr, align 8
  %98 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.278 to i8*), i8* %97)
  %99 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.345 to i8*), i8* %96, i8* %98)
  %100 = call i8* @spaced(i8* bitcast ({ i64, [15 x i8] }* @.str.348 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.349 to i8*))
  %101 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.347 to i8*), i8* %100, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %102 = call i8* @spaced(i8* bitcast ({ i64, [15 x i8] }* @.str.348 to i8*), i8* bitcast ({ i64, [14 x i8] }* @.str.351 to i8*))
  %103 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.350 to i8*), i8* %102, i8* bitcast ({ i64, [56 x i8] }* @.str.352 to i8*))
  %104 = call i8* @spaced(i8* bitcast ({ i64, [15 x i8] }* @.str.348 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.354 to i8*))
  %105 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.353 to i8*), i8* %104, i8* bitcast ({ i64, [56 x i8] }* @.str.352 to i8*))
  ret void
}

define internal void @theTheme(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %clear.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [64 x i8] }* @.str.355 to i8*), i8** %clear.addr, align 8
  %0 = call i8* @themed(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.357 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.221 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.356 to i8*), i8* %0, i8* bitcast ({ i64, [69 x i8] }* @.str.358 to i8*))
  %2 = load i8*, i8** %clear.addr, align 8
  %3 = call i8* @themed(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [8 x i8] }* @.str.357 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %2)
  %4 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.359 to i8*), i8* %3, i8* bitcast ({ i64, [83 x i8] }* @.str.360 to i8*))
  %5 = load i8*, i8** %clear.addr, align 8
  %6 = call i8* @themed(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.362 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %5)
  %7 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.361 to i8*), i8* %6, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %8 = call i8* @themed(i8* bitcast ({ i64, [6 x i8] }* @.str.364 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.256 to i8*))
  %9 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.363 to i8*), i8* %8, i8* bitcast ({ i64, [67 x i8] }* @.str.365 to i8*))
  %10 = call i8* @themed(i8* bitcast ({ i64, [6 x i8] }* @.str.364 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.367 to i8*))
  %11 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.366 to i8*), i8* %10, i8* bitcast ({ i64, [67 x i8] }* @.str.365 to i8*))
  %12 = call i8* @themed(i8* bitcast ({ i64, [7 x i8] }* @.str.369 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.370 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %13 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.368 to i8*), i8* %12, i8* bitcast ({ i64, [66 x i8] }* @.str.371 to i8*))
  %14 = call i8* @themed(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [3 x i8] }* @.str.370 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.221 to i8*))
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.372 to i8*), i8* %14, i8* bitcast ({ i64, [66 x i8] }* @.str.373 to i8*))
  %16 = call i8* @themed(i8* bitcast ({ i64, [5 x i8] }* @.str.375 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.376 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [4 x i8] }* @.str.377 to i8*))
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.374 to i8*), i8* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  %18 = call i8* @refusal(i8* bitcast ({ i64, [80 x i8] }* @.str.379 to i8*))
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.378 to i8*), i8* %18, i8* bitcast ({ i64, [76 x i8] }* @.str.380 to i8*))
  %20 = call i8* @themed(i8* bitcast ({ i64, [9 x i8] }* @.str.220 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.382 to i8*), i8* bitcast ({ i64, [9 x i8] }* @.str.220 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.383 to i8*))
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.381 to i8*), i8* %20, i8* bitcast ({ i64, [64 x i8] }* @.str.384 to i8*))
  %22 = call i8* @themed(i8* bitcast ({ i64, [5 x i8] }* @.str.375 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.386 to i8*), i8* bitcast ({ i64, [10 x i8] }* @.str.202 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.221 to i8*))
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.385 to i8*), i8* %22, i8* bitcast ({ i64, [72 x i8] }* @.str.387 to i8*))
  %24 = call i8* @themed(i8* bitcast ({ i64, [9 x i8] }* @.str.220 to i8*), i8* bitcast ({ i64, [5 x i8] }* @.str.382 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.123 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %25 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.388 to i8*), i8* %24, i8* bitcast ({ i64, [69 x i8] }* @.str.389 to i8*))
  ret void
}

define internal void @theMessages(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %0 = call i8* @refusal(i8* bitcast ({ i64, [20 x i8] }* @.str.391 to i8*))
  %1 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.390 to i8*), i8* %0, i8* bitcast ({ i64, [74 x i8] }* @.str.392 to i8*))
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @one(i8* bitcast ({ i64, [27 x i8] }* @.str.394 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @refusal(i8* %4)
  %6 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.393 to i8*), i8* %5, i8* bitcast ({ i64, [53 x i8] }* @.str.395 to i8*))
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @repeated(i8* bitcast ({ i64, [7 x i8] }* @.str.397 to i8*), i32 1000)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.23 to i8*), i8* %9)
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @one(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  %14 = call i8* @refusal(i8* %13)
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = bitcast i8* bitcast ({ i64, [9 x i8] }* @.str.398 to i8*) to i64*
  %18 = load i64, i64* %17, align 8
  %19 = sub i64 %16, %18
  %20 = call zeroext i1 @nish_str_at(i8* %14, i64 %19, i8* bitcast ({ i64, [9 x i8] }* @.str.398 to i8*))
  %21 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.396 to i8*), i1 %20)
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @repeated(i8* bitcast ({ i64, [7 x i8] }* @.str.397 to i8*), i32 1000)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @one(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i8* @refusal(i8* %27)
  %29 = bitcast i8* %28 to i64*
  %30 = load i64, i64* %29, align 8
  %31 = bitcast i8* bitcast ({ i64, [9 x i8] }* @.str.398 to i8*) to i64*
  %32 = load i64, i64* %31, align 8
  %33 = sub i64 %30, %32
  %34 = call zeroext i1 @nish_str_at(i8* %28, i64 %33, i8* bitcast ({ i64, [9 x i8] }* @.str.398 to i8*))
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.399 to i8*), i1 %34)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [18 x i8] }* @.str.400 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theFile(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theTree(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theReferences(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theValues(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theStudio(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theChains(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theTheme(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @theMessages(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %9 = call i32 @nish.Suite.done(%struct.Suite* %8)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %9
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
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
