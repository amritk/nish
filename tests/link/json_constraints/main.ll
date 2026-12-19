%struct.JsonLimits = type { i32, i32, i32, i32 }
%struct.JsonDecoder = type { %struct.JsonTokenizer*, i32, i32, i32, i32, i1, i1, i32, %struct.Map$str$$Regex* }
%struct.Lists = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.Map$str$i32* }
%struct.Big = type { %struct.JsonNumber* }
%struct.Floats = type { double, double, double }
%struct.Ints = type { i32, i32, i64, i64, i32 }
%struct.Plain = type { i32, i8* }
%struct.Evil = type { i8* }
%struct.Levels = type { i32, i64 }
%struct.Names = type { i8*, i8*, i8*, i8*, i8*, i8* }
%struct.JsonNumber = type { %struct.nish_array*, i32 }
%struct.JsonTokenizer = type { %struct.nish_array*, i64, i64, i64, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Map$str$i32 = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Map$str$$Regex = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.JsonRaw = type { %struct.nish_array*, i32 }
%struct.Regex = type { i8*, i8*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i8*, i8*, i8*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, double, double, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1, i1 }
%struct.RegexParser = type { i8*, i8*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1, i1, i1 }
%struct.RegexMatch = type { i8*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"ints pass\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [71 x i8] } { i64 70, [71 x i8] c"{\22a\22:-5,\22b\22:3999999999,\22c\22:-9000000000,\22d\22:9000000000000000000,\22m\22:-9}\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"minimum\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22a\22:-6}\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"maximum\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22a\22: 6}\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"exclusiveMinimum\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"{\22b\22:1}\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"exclusiveMaximum u32\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22b\22:4000000000}\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"minimum i64\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"{\22c\22:-9000000001}\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"exclusiveMaximum i64\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22c\22:9000000000}\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"maximum u64\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"{\22d\22:9000000000000000001}\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"maximum u64 past 2^63, unsigned\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"{\22d\22:10000000000000000000}\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"multipleOf\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22m\22:10}\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"first failure wins\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"{\22a\22:9,\22m\22:10}\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"floats pass\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"{\22x\22:0.5,\22y\22:0.999,\22z\22:1.75}\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"f64 minimum\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"{\22x\22:0.4999}\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"f64 maximum\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{\22x\22:1.5000001}\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"f64 exclusiveMinimum\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"{\22y\22:-1}\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"f64 exclusiveMaximum\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"{\22y\22:1e0}\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"f64 multipleOf\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"{\22z\22:0.3}\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"JsonNumber pass\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"{\22n\22:99999999999999999999999.9}\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"JsonNumber maximum, exact\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"{\22n\22:100000000000000000000000.1}\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"JsonNumber minimum\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"{\22n\22:-0.1}\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"JsonNumber multipleOf, exact\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"{\22n\22:0.15}\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"strings pass\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [97 x i8] } { i64 96, [97 x i8] c"{\22name\22:\22\5Cu00e9t\5Cu00e9\22,\22code\22:\22QX42\22,\22mail\22:\22x@y.org\22,\22role\22:\22admin\22,\22kind\22:\22user\22,\22nick\22:null}\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"AB1\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a@b.c\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"member\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"user\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"minLength\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"{\22name\22:\22a\22}\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"maxLength counts code points\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22name\22:\22abcde\22}\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pattern\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{\22code\22:\22qx42\22}\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"format\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"{\22mail\22:\22not a mail\22}\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"enum\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22role\22:\22guest\22}\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"const\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22kind\22:\22users\22}\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"maxLength on a | null field\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{\22nick\22:\22long\22}\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"integer enum pass\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"{\22level\22:-1,\22version\22:2}\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"integer enum\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"{\22level\22:4}\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"integer const\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"{\22version\22:3}\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"lists pass\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [101 x i8] } { i64 100, [101 x i8] c"{\22tags\22:[\22a\22,\22b\22],\22ids\22:[1,2,3],\22flags\22:[true,false],\22big\22:[1,18000000000000000000],\22props\22:{\22k\22:1}}\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"minItems\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"{\22tags\22:[]}\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"maxItems\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"{\22tags\22:[\22a\22,\22b\22,\22c\22,\22d\22]}\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"uniqueItems strings\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"{\22tags\22:[\22a\22,\22b\22,\22a\22]}\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"uniqueItems i32\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22ids\22: [1,2,1]}\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"uniqueItems boolean\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"{\22flags\22:[true,true]}\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"uniqueItems u64\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"{\22big\22:[18000000000000000000,18000000000000000000]}\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"minProperties\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"{\22props\22:{}}\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"maxProperties\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"{\22props\22:{\22a\22:1,\22b\22:2,\22c\22:3}}\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"null skips the checks\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"{\22ids\22:null,\22props\22:null}\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"at the integer bounds\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{\22a\22:-5,\22m\22:-3}\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" / \00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"{\22a\22:5}\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"at the f64 bounds\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"{\22x\22:0.5}\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"{\22x\22:1.5}\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"at the length bounds\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"{\22name\22:\22ab\22}\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"{\22name\22:\22abcd\22}\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"minLength, empty string\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"{\22name\22:\22\22}\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"maxLength, four astral code points pass\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [60 x i8] } { i64 59, [60 x i8] c"{\22name\22:\22\5Cud83d\5Cude00\5Cud83d\5Cude00\5Cud83d\5Cude00\5Cud83d\5Cude00\22}\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"maxLength, five astral code points\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [72 x i8] } { i64 71, [72 x i8] c"{\22name\22:\22\5Cud83d\5Cude00\5Cud83d\5Cude00\5Cud83d\5Cude00\5Cud83d\5Cude00\5Cud83d\5Cude00\22}\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"uniqueItems, one element\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"{\22tags\22:[\22a\22]}\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"maxItems and uniqueItems both broken\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"{\22tags\22:[\22a\22,\22a\22,\22a\22,\22a\22]}\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"wrong type is not a constraint failure\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"{\22a\22:\22x\22}\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"aaaaaaaaaaaaaaaaaaaa\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"pattern in linear time\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"{\22s\22:\22\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"b\22}\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"pattern in linear time, passing\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22}\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"unconstrained\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"{\22a\22:-99,\22s\22:\22\22}\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"m\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"0.25\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"100000000000000000000000\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"0.1\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"name\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"code\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"mail\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"role\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kind\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"nick\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"^[A-Z]{2}[0-9]+$\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"admin\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"level\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"version\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"tags\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ids\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"big\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"flags\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"props\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"s\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"^(a|a)*$\00" }, align 8
@nish_hash_key = external global [2 x i64], align 8
@.str.152 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"Map: the system's entropy source failed\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.hash.seed, i8* null }]
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare i32 @getentropy(i8* noundef, i64 noundef)
declare void @nish.JsonLimits.constructor(%struct.JsonLimits* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare void @nish.JsonDecoder.constructor(%struct.JsonDecoder* noundef nonnull noalias align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, %struct.JsonLimits* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.JsonDecoder.reset(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare void @nish.JsonDecoder.fail(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.JsonDecoder.wrongType(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #4
declare void @nish.JsonDecoder.checkLength(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef, i32 noundef) #2
declare void @nish.JsonDecoder.checkPattern(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.JsonDecoder.checkFormat(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare void @nish.JsonDecoder.checkNumber(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare void @nish.JsonDecoder.checkMultipleOf(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.JsonDecoder.checkCount(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare void @nish.JsonDecoder.uniqueI32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.JsonDecoder.uniqueU32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.JsonDecoder.uniqueI64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.JsonDecoder.uniqueU64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.JsonDecoder.uniqueBoolean(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare void @nish.JsonDecoder.uniqueString(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.JsonDecoder.matches(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.JsonDecoder.enumString(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.JsonDecoder.take(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #4
declare noundef i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.JsonDecoder.mapRoom(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare noundef nonnull align 8 i8* @nish.JsonDecoder.key(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare noundef nonnull align 8 i8* @nish.JsonDecoder.text(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #0
declare void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.JsonDecoder.unknownFieldAs(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonDecoder.unionTag(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.JsonDecoder.unknownTag(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare noundef zeroext i1 @nish.JsonDecoder.enterUnion(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonDecoder.unionReread(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #4
declare void @nish.JsonDecoder.tagValue(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.JsonRaw* @nish.JsonDecoder.restRaw(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare void @nish.JsonDecoder.missingField(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #2
declare noundef i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.takeNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.beginArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.nextElement(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i64 @nish.JsonDecoder.integer(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i64 noundef, i64 noundef, i1 noundef zeroext) #0
declare noundef i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.JsonDecoder.u32(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i64 @nish.JsonDecoder.i64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i64 @nish.JsonDecoder.u64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.JsonDecoder.resetNumber(%struct.JsonDecoder* noundef nonnull readonly align 8 dereferenceable(40) nocapture, %struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture) #2
declare void @nish.JsonDecoder.number(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare void @nish.JsonDecoder.raw(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.JsonRaw* noundef nonnull align 8 dereferenceable(16) nocapture) #0
declare noundef i32 @nish.JsonDecoder.unionKind(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i32 noundef) #0
declare noundef double @nish.JsonDecoder.f64(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef zeroext i1 @nish.JsonDecoder.boolean(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef nonnull align 8 i8* @nish.JsonDecoder.string(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.i32Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.u32Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.i64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.u64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.f64Array(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.booleanArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.JsonDecoder.stringArray(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.i32ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.u32ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.i64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.u64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.f64ArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.booleanArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare noundef align 8 %struct.nish_array* @nish.JsonDecoder.stringArrayOrNull(%struct.JsonDecoder* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef align 8) #0
declare void @Lists.constructor(%struct.Lists* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #2
declare void @Big.constructor(%struct.Big* noundef nonnull noalias align 8 dereferenceable(8) nocapture) #2
declare void @nish.JsonNumber.constructor(%struct.JsonNumber* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 i8* @nish.JsonNumber.text(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef nonnull align 8 dereferenceable(120) %struct.JsonTokenizer* @nish.JsonNumber.reader(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.isI64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i64 @nish.JsonNumber.i64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.isU64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef i64 @nish.JsonNumber.u64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef double @nish.JsonNumber.f64(%struct.JsonNumber* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonNumber.setText(%struct.JsonNumber* noundef nonnull align 8 dereferenceable(16) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.JsonTokenizer.constructor(%struct.JsonTokenizer* noundef nonnull noalias align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef, %struct.JsonLimits* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare void @nish.JsonTokenizer.reset(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.fail(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.next(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i32 @nish.JsonTokenizer.emit(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.close(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.open(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.key(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.value(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.literal(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.number(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.numberRefused(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.string(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.escapeCodePoint(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isText(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #4
declare noundef i32 @nish.JsonTokenizer.stringInto(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #0
declare noundef i32 @nish.JsonTokenizer.stringLength(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #4
declare noundef zeroext i1 @nish.JsonTokenizer.keyEquals(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isInteger(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i64 @nish.JsonTokenizer.numberI64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.integerScan(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isU64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef i64 @nish.JsonTokenizer.numberU64(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.unsignedScan(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare noundef zeroext i1 @nish.JsonTokenizer.isIntegral(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #3
declare noundef double @nish.JsonTokenizer.numberF64(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare noundef double @nish.JsonTokenizer.numberWalk(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare noundef double @nish.JsonTokenizer.numberSlow(%struct.JsonTokenizer* noundef nonnull readonly align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonTokenizer.rewindObject(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture, i32 noundef) #2
declare noundef i32 @nish.JsonTokenizer.skipValue(%struct.JsonTokenizer* noundef nonnull align 8 dereferenceable(120) nocapture) #0
declare void @nish.JsonRaw.constructor(%struct.JsonRaw* noundef nonnull noalias align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 i8* @nish.JsonRaw.text(%struct.JsonRaw* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #0
declare noundef zeroext i1 @nish.JsonRaw.setBytes(%struct.JsonRaw* noundef nonnull align 8 dereferenceable(16) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare void @nish.Regex.constructor(%struct.Regex* noundef nonnull noalias align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #2
declare noundef i32 @nish.Regex.groupCount(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture) #4
declare noundef i32 @nish.Regex.groupIndex(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #4
declare noundef i32 @nish.Regex.emit(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Regex.pc(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture) #4
declare void @nish.Regex.branch(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i1 noundef zeroext, i32 noundef) #2
declare void @nish.Regex.compileIteration(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Regex.compileNode(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i1 noundef zeroext) #0
declare void @nish.Regex.compileEmptyCheckedRepeat(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.Regex.compileMarked(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef nonnull align 8 i8* @nish.Regex.build(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare void @nish.Regex.findInner(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Regex.isAsciiChar(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.Regex.canConsume(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, %struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Regex.findPrefilters(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture) #0
declare void @nish.Regex.findScan(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture) #0
declare noundef zeroext i1 @nish.Regex.prefixIsScan(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture) #3
declare noundef zeroext i1 @nish.Regex.classHas(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Regex.assertHolds(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8, i32 noundef) #4
declare void @nish.Regex.newGeneration(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture) #0
declare noundef i32 @nish.Regex.addThread(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Regex.findPrefix(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare noundef i32 @nish.Regex.findPrefixScan(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare noundef i32 @nish.Regex.scanTo(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare noundef i32 @nish.Regex.dSkipTo(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #3
declare void @nish.Regex.dfaInit(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture) #0
declare noundef i32 @nish.Regex.dRefine(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef i32 @nish.Regex.dHashSize(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef) #5
declare noundef i32 @nish.Regex.dWideClass(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Regex.dAssert(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.Regex.dClose(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Regex.dStep(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Regex.dHashOf(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.Regex.dIntern(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Regex.dGrow(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture) #0
declare noundef zeroext i1 @nish.Regex.dFlush(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef) #2
declare noundef i32 @nish.Regex.dStartAt(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Regex.dAfterPrefix(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i32 noundef) #0
declare noundef i32 @nish.Regex.ctxBefore(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #4
declare noundef i32 @nish.Regex.ctxAt(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #4
declare noundef i32 @nish.Regex.dfaForward(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #0
declare noundef i32 @nish.Regex.dfaReverse(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Regex.dfaInner(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Regex.run(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #0
declare void @nish.Regex.setBounds(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Regex.vm(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Regex.test(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef zeroext i1 @nish.Regex.exec(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, %struct.RegexMatch* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef align 8 %struct.RegexMatch* @nish.Regex.find(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Regex.findAll(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef i32 @nish.Regex.count(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.Regex.replace(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.Regex.replaceAll(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8) #0
declare noundef nonnull align 8 i8* @nish.Regex.replaceMatches(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #0
declare noundef i32 @nish.Regex.groupSlots(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture) #4
declare noundef i32 @nish.Regex.slotOf(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i32 noundef) #4
declare noundef i32 @nish.Regex.pastEmpty(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #4
declare noundef nonnull align 8 i8* @nish.Regex.namedText(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i8* noundef nonnull noalias readonly align 8 nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.Regex.slotText(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef, i32 noundef) #2
declare void @nish.Regex.expand(%struct.Regex* noundef nonnull readonly align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8, i8* noundef nonnull noalias readonly align 8, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Regex.split(%struct.Regex* noundef nonnull align 8 dereferenceable(520) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.RegexParser.constructor(%struct.RegexParser* noundef nonnull noalias align 8 dereferenceable(200) nocapture, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef i32 @nish.RegexParser.fail(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare void @nish.RegexParser.skip(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #2
declare noundef i32 @nish.RegexParser.ahead(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.byteAt(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.kindOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.aOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.bOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.cOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.dOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.eOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.kidOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexParser.nextOf(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef) #4
declare void @nish.RegexParser.setKid(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.RegexParser.setNext(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.RegexParser.setRepeat(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.RegexParser.node(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.RegexParser.charNode(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.tableNumber(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare noundef i32 @nish.RegexParser.foldSeek(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.foldStepOf(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseAlt(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseSeq(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseTerm(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.RegexParser.parseBraces(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture) #0
declare noundef i32 @nish.RegexParser.decimal(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseAtom(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseGroup(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseEscape(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture) #0
declare noundef i32 @nish.RegexParser.parseCharEscape(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i1 noundef zeroext) #0
declare noundef i32 @nish.RegexParser.parseHex(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare noundef i32 @nish.RegexParser.parseUnicodeEscape(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare void @nish.RegexParser.addRange(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.RegexParser.addSet(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef) #0
declare void @nish.RegexParser.addProperty(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef, i1 noundef zeroext) #0
declare void @nish.RegexParser.countPropertyRanges(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.RegexParser.parseClassAtom(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture) #0
declare noundef i32 @nish.RegexParser.parseClass(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture) #0
declare noundef i32 @nish.RegexParser.finishClass(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i1 noundef zeroext) #0
declare noundef i32 @nish.RegexParser.storeRanges(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture) #0
declare void @nish.RegexParser.mergeSort(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.RegexParser.foldRanges(%struct.RegexParser* noundef nonnull align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.RegexParser.rangesHave(%struct.RegexParser* noundef nonnull readonly align 8 dereferenceable(200) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare void @nish.RegexMatch.constructor(%struct.RegexMatch* noundef nonnull noalias align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.RegexMatch.start(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #4
declare noundef i32 @nish.RegexMatch.end(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #4
declare noundef nonnull align 8 i8* @nish.RegexMatch.text(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef i32 @nish.RegexMatch.groupCount(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #4
declare noundef zeroext i1 @nish.RegexMatch.matched(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexMatch.slotOf(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i1 noundef zeroext) #4
declare noundef i32 @nish.RegexMatch.groupStart(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #4
declare noundef i32 @nish.RegexMatch.groupEnd(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #4
declare noundef nonnull align 8 i8* @nish.RegexMatch.group(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #2
declare noundef nonnull align 8 i8* @nish.RegexMatch.named(%struct.RegexMatch* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #6
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #7
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #8

define internal void @nish.hash.seed() nounwind {
entry:
  %k = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %got = call i32 @getentropy(i8* bitcast ([2 x i64]* @nish_hash_key to i8*), i64 16)
  %failed = icmp ne i32 %got, 0
  br i1 %failed, label %fail, label %mark
fail:
  call void @nish_panic(i8* bitcast ({ i64, [40 x i8] }* @.str.152 to i8*))
  unreachable
mark:
  %w = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %set = or i64 %w, 1
  store i64 %set, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  br label %done
done:
  ret void
}

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #9 {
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @bytes(i8* noundef nonnull noalias readonly align 8 nocapture %s) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = bitcast i8* %s to i64*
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
  store %struct.nish_array* %5, %struct.nish_array** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = trunc i64 %12 to i32
  %17 = icmp slt i32 %15, %16
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %i.addr, align 4
  %19 = bitcast i8* %s to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp slt i32 %18, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %for.cond ], [ %22, %land.rhs ]
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = getelementptr inbounds i8, i8* %s, i64 8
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
  %37 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %37
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %name, i8* noundef nonnull noalias readonly align 8 nocapture %result) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*))
  %1 = call i8* @nish_str_concat(i8* %0, i8* %result)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %Ints.obj = alloca %struct.Ints, align 8
  %Ints.obj.1 = alloca %struct.Ints, align 8
  %Ints.obj.2 = alloca %struct.Ints, align 8
  %Ints.obj.3 = alloca %struct.Ints, align 8
  %Ints.obj.4 = alloca %struct.Ints, align 8
  %Ints.obj.5 = alloca %struct.Ints, align 8
  %Ints.obj.6 = alloca %struct.Ints, align 8
  %Ints.obj.7 = alloca %struct.Ints, align 8
  %Ints.obj.8 = alloca %struct.Ints, align 8
  %Ints.obj.9 = alloca %struct.Ints, align 8
  %Ints.obj.10 = alloca %struct.Ints, align 8
  %Floats.obj = alloca %struct.Floats, align 8
  %Floats.obj.1 = alloca %struct.Floats, align 8
  %Floats.obj.2 = alloca %struct.Floats, align 8
  %Floats.obj.3 = alloca %struct.Floats, align 8
  %Floats.obj.4 = alloca %struct.Floats, align 8
  %Floats.obj.5 = alloca %struct.Floats, align 8
  %Levels.obj = alloca %struct.Levels, align 8
  %Levels.obj.1 = alloca %struct.Levels, align 8
  %Levels.obj.2 = alloca %struct.Levels, align 8
  %Ints.obj.11 = alloca %struct.Ints, align 8
  %Ints.obj.12 = alloca %struct.Ints, align 8
  %Floats.obj.6 = alloca %struct.Floats, align 8
  %Floats.obj.7 = alloca %struct.Floats, align 8
  %Ints.obj.13 = alloca %struct.Ints, align 8
  %evil.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !18
  %1 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj, i32 0, i32 1
  store i32 2, i32* %1, align 4, !tbaa !19
  %2 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj, i32 0, i32 2
  store i64 0, i64* %2, align 8, !tbaa !20
  %3 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj, i32 0, i32 3
  store i64 0, i64* %3, align 8, !tbaa !21
  %4 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj, i32 0, i32 4
  store i32 0, i32* %4, align 4, !tbaa !22
  %5 = call i8* @decode$$Ints(i8* bitcast ({ i64, [71 x i8] }* @.str.2 to i8*), %struct.Ints* %Ints.obj)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8* %5)
  %6 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.1, i32 0, i32 0
  store i32 0, i32* %6, align 4, !tbaa !18
  %7 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.1, i32 0, i32 1
  store i32 2, i32* %7, align 4, !tbaa !19
  %8 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.1, i32 0, i32 2
  store i64 0, i64* %8, align 8, !tbaa !20
  %9 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.1, i32 0, i32 3
  store i64 0, i64* %9, align 8, !tbaa !21
  %10 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.1, i32 0, i32 4
  store i32 0, i32* %10, align 4, !tbaa !22
  %11 = call i8* @decode$$Ints(i8* bitcast ({ i64, [9 x i8] }* @.str.4 to i8*), %struct.Ints* %Ints.obj.1)
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %11)
  %12 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.2, i32 0, i32 0
  store i32 0, i32* %12, align 4, !tbaa !18
  %13 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.2, i32 0, i32 1
  store i32 2, i32* %13, align 4, !tbaa !19
  %14 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.2, i32 0, i32 2
  store i64 0, i64* %14, align 8, !tbaa !20
  %15 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.2, i32 0, i32 3
  store i64 0, i64* %15, align 8, !tbaa !21
  %16 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.2, i32 0, i32 4
  store i32 0, i32* %16, align 4, !tbaa !22
  %17 = call i8* @decode$$Ints(i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*), %struct.Ints* %Ints.obj.2)
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %17)
  %18 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.3, i32 0, i32 0
  store i32 0, i32* %18, align 4, !tbaa !18
  %19 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.3, i32 0, i32 1
  store i32 2, i32* %19, align 4, !tbaa !19
  %20 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.3, i32 0, i32 2
  store i64 0, i64* %20, align 8, !tbaa !20
  %21 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.3, i32 0, i32 3
  store i64 0, i64* %21, align 8, !tbaa !21
  %22 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.3, i32 0, i32 4
  store i32 0, i32* %22, align 4, !tbaa !22
  %23 = call i8* @decode$$Ints(i8* bitcast ({ i64, [8 x i8] }* @.str.8 to i8*), %struct.Ints* %Ints.obj.3)
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*), i8* %23)
  %24 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.4, i32 0, i32 0
  store i32 0, i32* %24, align 4, !tbaa !18
  %25 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.4, i32 0, i32 1
  store i32 2, i32* %25, align 4, !tbaa !19
  %26 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.4, i32 0, i32 2
  store i64 0, i64* %26, align 8, !tbaa !20
  %27 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.4, i32 0, i32 3
  store i64 0, i64* %27, align 8, !tbaa !21
  %28 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.4, i32 0, i32 4
  store i32 0, i32* %28, align 4, !tbaa !22
  %29 = call i8* @decode$$Ints(i8* bitcast ({ i64, [17 x i8] }* @.str.10 to i8*), %struct.Ints* %Ints.obj.4)
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.9 to i8*), i8* %29)
  %30 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.5, i32 0, i32 0
  store i32 0, i32* %30, align 4, !tbaa !18
  %31 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.5, i32 0, i32 1
  store i32 2, i32* %31, align 4, !tbaa !19
  %32 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.5, i32 0, i32 2
  store i64 0, i64* %32, align 8, !tbaa !20
  %33 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.5, i32 0, i32 3
  store i64 0, i64* %33, align 8, !tbaa !21
  %34 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.5, i32 0, i32 4
  store i32 0, i32* %34, align 4, !tbaa !22
  %35 = call i8* @decode$$Ints(i8* bitcast ({ i64, [18 x i8] }* @.str.12 to i8*), %struct.Ints* %Ints.obj.5)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.11 to i8*), i8* %35)
  %36 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.6, i32 0, i32 0
  store i32 0, i32* %36, align 4, !tbaa !18
  %37 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.6, i32 0, i32 1
  store i32 2, i32* %37, align 4, !tbaa !19
  %38 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.6, i32 0, i32 2
  store i64 0, i64* %38, align 8, !tbaa !20
  %39 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.6, i32 0, i32 3
  store i64 0, i64* %39, align 8, !tbaa !21
  %40 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.6, i32 0, i32 4
  store i32 0, i32* %40, align 4, !tbaa !22
  %41 = call i8* @decode$$Ints(i8* bitcast ({ i64, [17 x i8] }* @.str.14 to i8*), %struct.Ints* %Ints.obj.6)
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.13 to i8*), i8* %41)
  %42 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.7, i32 0, i32 0
  store i32 0, i32* %42, align 4, !tbaa !18
  %43 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.7, i32 0, i32 1
  store i32 2, i32* %43, align 4, !tbaa !19
  %44 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.7, i32 0, i32 2
  store i64 0, i64* %44, align 8, !tbaa !20
  %45 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.7, i32 0, i32 3
  store i64 0, i64* %45, align 8, !tbaa !21
  %46 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.7, i32 0, i32 4
  store i32 0, i32* %46, align 4, !tbaa !22
  %47 = call i8* @decode$$Ints(i8* bitcast ({ i64, [26 x i8] }* @.str.16 to i8*), %struct.Ints* %Ints.obj.7)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.15 to i8*), i8* %47)
  %48 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.8, i32 0, i32 0
  store i32 0, i32* %48, align 4, !tbaa !18
  %49 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.8, i32 0, i32 1
  store i32 2, i32* %49, align 4, !tbaa !19
  %50 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.8, i32 0, i32 2
  store i64 0, i64* %50, align 8, !tbaa !20
  %51 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.8, i32 0, i32 3
  store i64 0, i64* %51, align 8, !tbaa !21
  %52 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.8, i32 0, i32 4
  store i32 0, i32* %52, align 4, !tbaa !22
  %53 = call i8* @decode$$Ints(i8* bitcast ({ i64, [27 x i8] }* @.str.18 to i8*), %struct.Ints* %Ints.obj.8)
  call void @show(i8* bitcast ({ i64, [32 x i8] }* @.str.17 to i8*), i8* %53)
  %54 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.9, i32 0, i32 0
  store i32 0, i32* %54, align 4, !tbaa !18
  %55 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.9, i32 0, i32 1
  store i32 2, i32* %55, align 4, !tbaa !19
  %56 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.9, i32 0, i32 2
  store i64 0, i64* %56, align 8, !tbaa !20
  %57 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.9, i32 0, i32 3
  store i64 0, i64* %57, align 8, !tbaa !21
  %58 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.9, i32 0, i32 4
  store i32 0, i32* %58, align 4, !tbaa !22
  %59 = call i8* @decode$$Ints(i8* bitcast ({ i64, [9 x i8] }* @.str.20 to i8*), %struct.Ints* %Ints.obj.9)
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.19 to i8*), i8* %59)
  %60 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.10, i32 0, i32 0
  store i32 0, i32* %60, align 4, !tbaa !18
  %61 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.10, i32 0, i32 1
  store i32 2, i32* %61, align 4, !tbaa !19
  %62 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.10, i32 0, i32 2
  store i64 0, i64* %62, align 8, !tbaa !20
  %63 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.10, i32 0, i32 3
  store i64 0, i64* %63, align 8, !tbaa !21
  %64 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.10, i32 0, i32 4
  store i32 0, i32* %64, align 4, !tbaa !22
  %65 = call i8* @decode$$Ints(i8* bitcast ({ i64, [15 x i8] }* @.str.22 to i8*), %struct.Ints* %Ints.obj.10)
  call void @show(i8* bitcast ({ i64, [19 x i8] }* @.str.21 to i8*), i8* %65)
  %66 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj, i32 0, i32 0
  store double 0x3FF0000000000000, double* %66, align 8, !tbaa !25
  %67 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj, i32 0, i32 1
  store double 0x0000000000000000, double* %67, align 8, !tbaa !26
  %68 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj, i32 0, i32 2
  store double 0x0000000000000000, double* %68, align 8, !tbaa !27
  %69 = call i8* @decode$$Floats(i8* bitcast ({ i64, [29 x i8] }* @.str.24 to i8*), %struct.Floats* %Floats.obj)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.23 to i8*), i8* %69)
  %70 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.1, i32 0, i32 0
  store double 0x3FF0000000000000, double* %70, align 8, !tbaa !25
  %71 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.1, i32 0, i32 1
  store double 0x0000000000000000, double* %71, align 8, !tbaa !26
  %72 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.1, i32 0, i32 2
  store double 0x0000000000000000, double* %72, align 8, !tbaa !27
  %73 = call i8* @decode$$Floats(i8* bitcast ({ i64, [13 x i8] }* @.str.26 to i8*), %struct.Floats* %Floats.obj.1)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.25 to i8*), i8* %73)
  %74 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.2, i32 0, i32 0
  store double 0x3FF0000000000000, double* %74, align 8, !tbaa !25
  %75 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.2, i32 0, i32 1
  store double 0x0000000000000000, double* %75, align 8, !tbaa !26
  %76 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.2, i32 0, i32 2
  store double 0x0000000000000000, double* %76, align 8, !tbaa !27
  %77 = call i8* @decode$$Floats(i8* bitcast ({ i64, [16 x i8] }* @.str.28 to i8*), %struct.Floats* %Floats.obj.2)
  call void @show(i8* bitcast ({ i64, [12 x i8] }* @.str.27 to i8*), i8* %77)
  %78 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.3, i32 0, i32 0
  store double 0x3FF0000000000000, double* %78, align 8, !tbaa !25
  %79 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.3, i32 0, i32 1
  store double 0x0000000000000000, double* %79, align 8, !tbaa !26
  %80 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.3, i32 0, i32 2
  store double 0x0000000000000000, double* %80, align 8, !tbaa !27
  %81 = call i8* @decode$$Floats(i8* bitcast ({ i64, [9 x i8] }* @.str.30 to i8*), %struct.Floats* %Floats.obj.3)
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.29 to i8*), i8* %81)
  %82 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.4, i32 0, i32 0
  store double 0x3FF0000000000000, double* %82, align 8, !tbaa !25
  %83 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.4, i32 0, i32 1
  store double 0x0000000000000000, double* %83, align 8, !tbaa !26
  %84 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.4, i32 0, i32 2
  store double 0x0000000000000000, double* %84, align 8, !tbaa !27
  %85 = call i8* @decode$$Floats(i8* bitcast ({ i64, [10 x i8] }* @.str.32 to i8*), %struct.Floats* %Floats.obj.4)
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.31 to i8*), i8* %85)
  %86 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.5, i32 0, i32 0
  store double 0x3FF0000000000000, double* %86, align 8, !tbaa !25
  %87 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.5, i32 0, i32 1
  store double 0x0000000000000000, double* %87, align 8, !tbaa !26
  %88 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.5, i32 0, i32 2
  store double 0x0000000000000000, double* %88, align 8, !tbaa !27
  %89 = call i8* @decode$$Floats(i8* bitcast ({ i64, [10 x i8] }* @.str.34 to i8*), %struct.Floats* %Floats.obj.5)
  call void @show(i8* bitcast ({ i64, [15 x i8] }* @.str.33 to i8*), i8* %89)
  %90 = call i8* @nish_alloc_struct(i64 8)
  %91 = bitcast i8* %90 to %struct.Big*
  call void @Big.constructor(%struct.Big* %91)
  %92 = call i8* @decode$$Big(i8* bitcast ({ i64, [32 x i8] }* @.str.36 to i8*), %struct.Big* %91)
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.35 to i8*), i8* %92)
  %93 = call i8* @nish_alloc_struct(i64 8)
  %94 = bitcast i8* %93 to %struct.Big*
  call void @Big.constructor(%struct.Big* %94)
  %95 = call i8* @decode$$Big(i8* bitcast ({ i64, [33 x i8] }* @.str.38 to i8*), %struct.Big* %94)
  call void @show(i8* bitcast ({ i64, [26 x i8] }* @.str.37 to i8*), i8* %95)
  %96 = call i8* @nish_alloc_struct(i64 8)
  %97 = bitcast i8* %96 to %struct.Big*
  call void @Big.constructor(%struct.Big* %97)
  %98 = call i8* @decode$$Big(i8* bitcast ({ i64, [11 x i8] }* @.str.40 to i8*), %struct.Big* %97)
  call void @show(i8* bitcast ({ i64, [19 x i8] }* @.str.39 to i8*), i8* %98)
  %99 = call i8* @nish_alloc_struct(i64 8)
  %100 = bitcast i8* %99 to %struct.Big*
  call void @Big.constructor(%struct.Big* %100)
  %101 = call i8* @decode$$Big(i8* bitcast ({ i64, [11 x i8] }* @.str.42 to i8*), %struct.Big* %100)
  call void @show(i8* bitcast ({ i64, [29 x i8] }* @.str.41 to i8*), i8* %101)
  %102 = call i8* @nish_alloc_struct(i64 48)
  %103 = bitcast i8* %102 to %struct.Names*
  %104 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %104, align 8, !tbaa !30
  %105 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %105, align 8, !tbaa !31
  %106 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %106, align 8, !tbaa !32
  %107 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %107, align 8, !tbaa !33
  %108 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %108, align 8, !tbaa !34
  %109 = getelementptr inbounds %struct.Names, %struct.Names* %103, i32 0, i32 5
  store i8* null, i8** %109, align 8, !tbaa !35
  %110 = call i8* @decode$$Names(i8* bitcast ({ i64, [97 x i8] }* @.str.44 to i8*), %struct.Names* %103)
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.43 to i8*), i8* %110)
  %111 = call i8* @nish_alloc_struct(i64 48)
  %112 = bitcast i8* %111 to %struct.Names*
  %113 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %113, align 8, !tbaa !30
  %114 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %114, align 8, !tbaa !31
  %115 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %115, align 8, !tbaa !32
  %116 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %116, align 8, !tbaa !33
  %117 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %117, align 8, !tbaa !34
  %118 = getelementptr inbounds %struct.Names, %struct.Names* %112, i32 0, i32 5
  store i8* null, i8** %118, align 8, !tbaa !35
  %119 = call i8* @decode$$Names(i8* bitcast ({ i64, [13 x i8] }* @.str.51 to i8*), %struct.Names* %112)
  call void @show(i8* bitcast ({ i64, [10 x i8] }* @.str.50 to i8*), i8* %119)
  %120 = call i8* @nish_alloc_struct(i64 48)
  %121 = bitcast i8* %120 to %struct.Names*
  %122 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %122, align 8, !tbaa !30
  %123 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %123, align 8, !tbaa !31
  %124 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %124, align 8, !tbaa !32
  %125 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %125, align 8, !tbaa !33
  %126 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %126, align 8, !tbaa !34
  %127 = getelementptr inbounds %struct.Names, %struct.Names* %121, i32 0, i32 5
  store i8* null, i8** %127, align 8, !tbaa !35
  %128 = call i8* @decode$$Names(i8* bitcast ({ i64, [17 x i8] }* @.str.53 to i8*), %struct.Names* %121)
  call void @show(i8* bitcast ({ i64, [29 x i8] }* @.str.52 to i8*), i8* %128)
  %129 = call i8* @nish_alloc_struct(i64 48)
  %130 = bitcast i8* %129 to %struct.Names*
  %131 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %131, align 8, !tbaa !30
  %132 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %132, align 8, !tbaa !31
  %133 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %133, align 8, !tbaa !32
  %134 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %134, align 8, !tbaa !33
  %135 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %135, align 8, !tbaa !34
  %136 = getelementptr inbounds %struct.Names, %struct.Names* %130, i32 0, i32 5
  store i8* null, i8** %136, align 8, !tbaa !35
  %137 = call i8* @decode$$Names(i8* bitcast ({ i64, [16 x i8] }* @.str.55 to i8*), %struct.Names* %130)
  call void @show(i8* bitcast ({ i64, [8 x i8] }* @.str.54 to i8*), i8* %137)
  %138 = call i8* @nish_alloc_struct(i64 48)
  %139 = bitcast i8* %138 to %struct.Names*
  %140 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %140, align 8, !tbaa !30
  %141 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %141, align 8, !tbaa !31
  %142 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %142, align 8, !tbaa !32
  %143 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %143, align 8, !tbaa !33
  %144 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %144, align 8, !tbaa !34
  %145 = getelementptr inbounds %struct.Names, %struct.Names* %139, i32 0, i32 5
  store i8* null, i8** %145, align 8, !tbaa !35
  %146 = call i8* @decode$$Names(i8* bitcast ({ i64, [22 x i8] }* @.str.57 to i8*), %struct.Names* %139)
  call void @show(i8* bitcast ({ i64, [7 x i8] }* @.str.56 to i8*), i8* %146)
  %147 = call i8* @nish_alloc_struct(i64 48)
  %148 = bitcast i8* %147 to %struct.Names*
  %149 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %149, align 8, !tbaa !30
  %150 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %150, align 8, !tbaa !31
  %151 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %151, align 8, !tbaa !32
  %152 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %152, align 8, !tbaa !33
  %153 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %153, align 8, !tbaa !34
  %154 = getelementptr inbounds %struct.Names, %struct.Names* %148, i32 0, i32 5
  store i8* null, i8** %154, align 8, !tbaa !35
  %155 = call i8* @decode$$Names(i8* bitcast ({ i64, [17 x i8] }* @.str.59 to i8*), %struct.Names* %148)
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.58 to i8*), i8* %155)
  %156 = call i8* @nish_alloc_struct(i64 48)
  %157 = bitcast i8* %156 to %struct.Names*
  %158 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %158, align 8, !tbaa !30
  %159 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %159, align 8, !tbaa !31
  %160 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %160, align 8, !tbaa !32
  %161 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %161, align 8, !tbaa !33
  %162 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %162, align 8, !tbaa !34
  %163 = getelementptr inbounds %struct.Names, %struct.Names* %157, i32 0, i32 5
  store i8* null, i8** %163, align 8, !tbaa !35
  %164 = call i8* @decode$$Names(i8* bitcast ({ i64, [17 x i8] }* @.str.61 to i8*), %struct.Names* %157)
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.60 to i8*), i8* %164)
  %165 = call i8* @nish_alloc_struct(i64 48)
  %166 = bitcast i8* %165 to %struct.Names*
  %167 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %167, align 8, !tbaa !30
  %168 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %168, align 8, !tbaa !31
  %169 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %169, align 8, !tbaa !32
  %170 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %170, align 8, !tbaa !33
  %171 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %171, align 8, !tbaa !34
  %172 = getelementptr inbounds %struct.Names, %struct.Names* %166, i32 0, i32 5
  store i8* null, i8** %172, align 8, !tbaa !35
  %173 = call i8* @decode$$Names(i8* bitcast ({ i64, [16 x i8] }* @.str.63 to i8*), %struct.Names* %166)
  call void @show(i8* bitcast ({ i64, [28 x i8] }* @.str.62 to i8*), i8* %173)
  %174 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj, i32 0, i32 0
  store i32 1, i32* %174, align 4, !tbaa !37
  %175 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj, i32 0, i32 1
  store i64 2, i64* %175, align 8, !tbaa !38
  %176 = call i8* @decode$$Levels(i8* bitcast ({ i64, [25 x i8] }* @.str.65 to i8*), %struct.Levels* %Levels.obj)
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.64 to i8*), i8* %176)
  %177 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj.1, i32 0, i32 0
  store i32 1, i32* %177, align 4, !tbaa !37
  %178 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj.1, i32 0, i32 1
  store i64 2, i64* %178, align 8, !tbaa !38
  %179 = call i8* @decode$$Levels(i8* bitcast ({ i64, [12 x i8] }* @.str.67 to i8*), %struct.Levels* %Levels.obj.1)
  call void @show(i8* bitcast ({ i64, [13 x i8] }* @.str.66 to i8*), i8* %179)
  %180 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj.2, i32 0, i32 0
  store i32 1, i32* %180, align 4, !tbaa !37
  %181 = getelementptr inbounds %struct.Levels, %struct.Levels* %Levels.obj.2, i32 0, i32 1
  store i64 2, i64* %181, align 8, !tbaa !38
  %182 = call i8* @decode$$Levels(i8* bitcast ({ i64, [14 x i8] }* @.str.69 to i8*), %struct.Levels* %Levels.obj.2)
  call void @show(i8* bitcast ({ i64, [14 x i8] }* @.str.68 to i8*), i8* %182)
  %183 = call i8* @nish_alloc_struct(i64 40)
  %184 = bitcast i8* %183 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %184)
  %185 = call i8* @decode$$Lists(i8* bitcast ({ i64, [101 x i8] }* @.str.71 to i8*), %struct.Lists* %184)
  call void @show(i8* bitcast ({ i64, [11 x i8] }* @.str.70 to i8*), i8* %185)
  %186 = call i8* @nish_alloc_struct(i64 40)
  %187 = bitcast i8* %186 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %187)
  %188 = call i8* @decode$$Lists(i8* bitcast ({ i64, [12 x i8] }* @.str.73 to i8*), %struct.Lists* %187)
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.72 to i8*), i8* %188)
  %189 = call i8* @nish_alloc_struct(i64 40)
  %190 = bitcast i8* %189 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %190)
  %191 = call i8* @decode$$Lists(i8* bitcast ({ i64, [27 x i8] }* @.str.75 to i8*), %struct.Lists* %190)
  call void @show(i8* bitcast ({ i64, [9 x i8] }* @.str.74 to i8*), i8* %191)
  %192 = call i8* @nish_alloc_struct(i64 40)
  %193 = bitcast i8* %192 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %193)
  %194 = call i8* @decode$$Lists(i8* bitcast ({ i64, [23 x i8] }* @.str.77 to i8*), %struct.Lists* %193)
  call void @show(i8* bitcast ({ i64, [20 x i8] }* @.str.76 to i8*), i8* %194)
  %195 = call i8* @nish_alloc_struct(i64 40)
  %196 = bitcast i8* %195 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %196)
  %197 = call i8* @decode$$Lists(i8* bitcast ({ i64, [17 x i8] }* @.str.79 to i8*), %struct.Lists* %196)
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.78 to i8*), i8* %197)
  %198 = call i8* @nish_alloc_struct(i64 40)
  %199 = bitcast i8* %198 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %199)
  %200 = call i8* @decode$$Lists(i8* bitcast ({ i64, [22 x i8] }* @.str.81 to i8*), %struct.Lists* %199)
  call void @show(i8* bitcast ({ i64, [20 x i8] }* @.str.80 to i8*), i8* %200)
  %201 = call i8* @nish_alloc_struct(i64 40)
  %202 = bitcast i8* %201 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %202)
  %203 = call i8* @decode$$Lists(i8* bitcast ({ i64, [52 x i8] }* @.str.83 to i8*), %struct.Lists* %202)
  call void @show(i8* bitcast ({ i64, [16 x i8] }* @.str.82 to i8*), i8* %203)
  %204 = call i8* @nish_alloc_struct(i64 40)
  %205 = bitcast i8* %204 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %205)
  %206 = call i8* @decode$$Lists(i8* bitcast ({ i64, [13 x i8] }* @.str.85 to i8*), %struct.Lists* %205)
  call void @show(i8* bitcast ({ i64, [14 x i8] }* @.str.84 to i8*), i8* %206)
  %207 = call i8* @nish_alloc_struct(i64 40)
  %208 = bitcast i8* %207 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %208)
  %209 = call i8* @decode$$Lists(i8* bitcast ({ i64, [30 x i8] }* @.str.87 to i8*), %struct.Lists* %208)
  call void @show(i8* bitcast ({ i64, [14 x i8] }* @.str.86 to i8*), i8* %209)
  %210 = call i8* @nish_alloc_struct(i64 40)
  %211 = bitcast i8* %210 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %211)
  %212 = call i8* @decode$$Lists(i8* bitcast ({ i64, [26 x i8] }* @.str.89 to i8*), %struct.Lists* %211)
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.88 to i8*), i8* %212)
  %213 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.11, i32 0, i32 0
  store i32 0, i32* %213, align 4, !tbaa !18
  %214 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.11, i32 0, i32 1
  store i32 2, i32* %214, align 4, !tbaa !19
  %215 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.11, i32 0, i32 2
  store i64 0, i64* %215, align 8, !tbaa !20
  %216 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.11, i32 0, i32 3
  store i64 0, i64* %216, align 8, !tbaa !21
  %217 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.11, i32 0, i32 4
  store i32 0, i32* %217, align 4, !tbaa !22
  %218 = call i8* @decode$$Ints(i8* bitcast ({ i64, [16 x i8] }* @.str.91 to i8*), %struct.Ints* %Ints.obj.11)
  %219 = call i8* @nish_str_concat(i8* %218, i8* bitcast ({ i64, [4 x i8] }* @.str.92 to i8*))
  %220 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.12, i32 0, i32 0
  store i32 0, i32* %220, align 4, !tbaa !18
  %221 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.12, i32 0, i32 1
  store i32 2, i32* %221, align 4, !tbaa !19
  %222 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.12, i32 0, i32 2
  store i64 0, i64* %222, align 8, !tbaa !20
  %223 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.12, i32 0, i32 3
  store i64 0, i64* %223, align 8, !tbaa !21
  %224 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.12, i32 0, i32 4
  store i32 0, i32* %224, align 4, !tbaa !22
  %225 = call i8* @decode$$Ints(i8* bitcast ({ i64, [8 x i8] }* @.str.93 to i8*), %struct.Ints* %Ints.obj.12)
  %226 = call i8* @nish_str_concat(i8* %219, i8* %225)
  call void @show(i8* bitcast ({ i64, [22 x i8] }* @.str.90 to i8*), i8* %226)
  %227 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.6, i32 0, i32 0
  store double 0x3FF0000000000000, double* %227, align 8, !tbaa !25
  %228 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.6, i32 0, i32 1
  store double 0x0000000000000000, double* %228, align 8, !tbaa !26
  %229 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.6, i32 0, i32 2
  store double 0x0000000000000000, double* %229, align 8, !tbaa !27
  %230 = call i8* @decode$$Floats(i8* bitcast ({ i64, [10 x i8] }* @.str.95 to i8*), %struct.Floats* %Floats.obj.6)
  %231 = call i8* @nish_str_concat(i8* %230, i8* bitcast ({ i64, [4 x i8] }* @.str.92 to i8*))
  %232 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.7, i32 0, i32 0
  store double 0x3FF0000000000000, double* %232, align 8, !tbaa !25
  %233 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.7, i32 0, i32 1
  store double 0x0000000000000000, double* %233, align 8, !tbaa !26
  %234 = getelementptr inbounds %struct.Floats, %struct.Floats* %Floats.obj.7, i32 0, i32 2
  store double 0x0000000000000000, double* %234, align 8, !tbaa !27
  %235 = call i8* @decode$$Floats(i8* bitcast ({ i64, [10 x i8] }* @.str.96 to i8*), %struct.Floats* %Floats.obj.7)
  %236 = call i8* @nish_str_concat(i8* %231, i8* %235)
  call void @show(i8* bitcast ({ i64, [18 x i8] }* @.str.94 to i8*), i8* %236)
  %237 = call i8* @nish_alloc_struct(i64 48)
  %238 = bitcast i8* %237 to %struct.Names*
  %239 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %239, align 8, !tbaa !30
  %240 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %240, align 8, !tbaa !31
  %241 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %241, align 8, !tbaa !32
  %242 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %242, align 8, !tbaa !33
  %243 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %243, align 8, !tbaa !34
  %244 = getelementptr inbounds %struct.Names, %struct.Names* %238, i32 0, i32 5
  store i8* null, i8** %244, align 8, !tbaa !35
  %245 = call i8* @decode$$Names(i8* bitcast ({ i64, [14 x i8] }* @.str.98 to i8*), %struct.Names* %238)
  %246 = call i8* @nish_str_concat(i8* %245, i8* bitcast ({ i64, [4 x i8] }* @.str.92 to i8*))
  %247 = call i8* @nish_alloc_struct(i64 48)
  %248 = bitcast i8* %247 to %struct.Names*
  %249 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %249, align 8, !tbaa !30
  %250 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %250, align 8, !tbaa !31
  %251 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %251, align 8, !tbaa !32
  %252 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %252, align 8, !tbaa !33
  %253 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %253, align 8, !tbaa !34
  %254 = getelementptr inbounds %struct.Names, %struct.Names* %248, i32 0, i32 5
  store i8* null, i8** %254, align 8, !tbaa !35
  %255 = call i8* @decode$$Names(i8* bitcast ({ i64, [16 x i8] }* @.str.99 to i8*), %struct.Names* %248)
  %256 = call i8* @nish_str_concat(i8* %246, i8* %255)
  call void @show(i8* bitcast ({ i64, [21 x i8] }* @.str.97 to i8*), i8* %256)
  %257 = call i8* @nish_alloc_struct(i64 48)
  %258 = bitcast i8* %257 to %struct.Names*
  %259 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %259, align 8, !tbaa !30
  %260 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %260, align 8, !tbaa !31
  %261 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %261, align 8, !tbaa !32
  %262 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %262, align 8, !tbaa !33
  %263 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %263, align 8, !tbaa !34
  %264 = getelementptr inbounds %struct.Names, %struct.Names* %258, i32 0, i32 5
  store i8* null, i8** %264, align 8, !tbaa !35
  %265 = call i8* @decode$$Names(i8* bitcast ({ i64, [12 x i8] }* @.str.101 to i8*), %struct.Names* %258)
  call void @show(i8* bitcast ({ i64, [24 x i8] }* @.str.100 to i8*), i8* %265)
  %266 = call i8* @nish_alloc_struct(i64 48)
  %267 = bitcast i8* %266 to %struct.Names*
  %268 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %268, align 8, !tbaa !30
  %269 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %269, align 8, !tbaa !31
  %270 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %270, align 8, !tbaa !32
  %271 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %271, align 8, !tbaa !33
  %272 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %272, align 8, !tbaa !34
  %273 = getelementptr inbounds %struct.Names, %struct.Names* %267, i32 0, i32 5
  store i8* null, i8** %273, align 8, !tbaa !35
  %274 = call i8* @decode$$Names(i8* bitcast ({ i64, [60 x i8] }* @.str.103 to i8*), %struct.Names* %267)
  call void @show(i8* bitcast ({ i64, [40 x i8] }* @.str.102 to i8*), i8* %274)
  %275 = call i8* @nish_alloc_struct(i64 48)
  %276 = bitcast i8* %275 to %struct.Names*
  %277 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %277, align 8, !tbaa !30
  %278 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %278, align 8, !tbaa !31
  %279 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %279, align 8, !tbaa !32
  %280 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %280, align 8, !tbaa !33
  %281 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %281, align 8, !tbaa !34
  %282 = getelementptr inbounds %struct.Names, %struct.Names* %276, i32 0, i32 5
  store i8* null, i8** %282, align 8, !tbaa !35
  %283 = call i8* @decode$$Names(i8* bitcast ({ i64, [72 x i8] }* @.str.105 to i8*), %struct.Names* %276)
  call void @show(i8* bitcast ({ i64, [35 x i8] }* @.str.104 to i8*), i8* %283)
  %284 = call i8* @nish_alloc_struct(i64 40)
  %285 = bitcast i8* %284 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %285)
  %286 = call i8* @decode$$Lists(i8* bitcast ({ i64, [15 x i8] }* @.str.107 to i8*), %struct.Lists* %285)
  call void @show(i8* bitcast ({ i64, [25 x i8] }* @.str.106 to i8*), i8* %286)
  %287 = call i8* @nish_alloc_struct(i64 40)
  %288 = bitcast i8* %287 to %struct.Lists*
  call void @Lists.constructor(%struct.Lists* %288)
  %289 = call i8* @decode$$Lists(i8* bitcast ({ i64, [27 x i8] }* @.str.109 to i8*), %struct.Lists* %288)
  call void @show(i8* bitcast ({ i64, [37 x i8] }* @.str.108 to i8*), i8* %289)
  %290 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.13, i32 0, i32 0
  store i32 0, i32* %290, align 4, !tbaa !18
  %291 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.13, i32 0, i32 1
  store i32 2, i32* %291, align 4, !tbaa !19
  %292 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.13, i32 0, i32 2
  store i64 0, i64* %292, align 8, !tbaa !20
  %293 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.13, i32 0, i32 3
  store i64 0, i64* %293, align 8, !tbaa !21
  %294 = getelementptr inbounds %struct.Ints, %struct.Ints* %Ints.obj.13, i32 0, i32 4
  store i32 0, i32* %294, align 4, !tbaa !22
  %295 = call i8* @decode$$Ints(i8* bitcast ({ i64, [10 x i8] }* @.str.111 to i8*), %struct.Ints* %Ints.obj.13)
  call void @show(i8* bitcast ({ i64, [39 x i8] }* @.str.110 to i8*), i8* %295)
  store i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8** %evil.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %296 = load i32, i32* %i.addr, align 4
  %297 = icmp slt i32 %296, 1000
  br i1 %297, label %for.body, label %for.end

for.body:
  %298 = load i8*, i8** %evil.addr, align 8
  %299 = call i8* @nish_str_concat(i8* %298, i8* bitcast ({ i64, [21 x i8] }* @.str.113 to i8*))
  store i8* %299, i8** %evil.addr, align 8
  br label %for.inc

for.inc:
  %300 = load i32, i32* %i.addr, align 4
  %301 = add nsw i32 %300, 1
  store i32 %301, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %302 = load i8*, i8** %evil.addr, align 8
  %303 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.115 to i8*), i8* %302)
  %304 = call i8* @nish_str_concat(i8* %303, i8* bitcast ({ i64, [4 x i8] }* @.str.116 to i8*))
  %305 = call i8* @nish_alloc_struct(i64 8)
  %306 = bitcast i8* %305 to %struct.Evil*
  %307 = getelementptr inbounds %struct.Evil, %struct.Evil* %306, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8** %307, align 8, !tbaa !40
  %308 = call i8* @decode$$Evil(i8* %304, %struct.Evil* %306)
  call void @show(i8* bitcast ({ i64, [23 x i8] }* @.str.114 to i8*), i8* %308)
  %309 = load i8*, i8** %evil.addr, align 8
  %310 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.115 to i8*), i8* %309)
  %311 = call i8* @nish_str_concat(i8* %310, i8* bitcast ({ i64, [3 x i8] }* @.str.118 to i8*))
  %312 = call i8* @nish_alloc_struct(i64 8)
  %313 = bitcast i8* %312 to %struct.Evil*
  %314 = getelementptr inbounds %struct.Evil, %struct.Evil* %313, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8** %314, align 8, !tbaa !40
  %315 = call i8* @decode$$Evil(i8* %311, %struct.Evil* %313)
  call void @show(i8* bitcast ({ i64, [32 x i8] }* @.str.117 to i8*), i8* %315)
  %316 = call i8* @nish_alloc_struct(i64 16)
  %317 = bitcast i8* %316 to %struct.Plain*
  %318 = getelementptr inbounds %struct.Plain, %struct.Plain* %317, i32 0, i32 0
  store i32 0, i32* %318, align 4, !tbaa !42
  %319 = getelementptr inbounds %struct.Plain, %struct.Plain* %317, i32 0, i32 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8** %319, align 8, !tbaa !43
  %320 = call i8* @decode$$Plain(i8* bitcast ({ i64, [17 x i8] }* @.str.120 to i8*), %struct.Plain* %317)
  call void @show(i8* bitcast ({ i64, [14 x i8] }* @.str.119 to i8*), i8* %320)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 i8* @decode$$Ints(i8* noundef nonnull noalias readonly align 8 %text, %struct.Ints* noundef nonnull align 8 dereferenceable(32) nocapture %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonDecoder.obj = alloca %struct.JsonDecoder, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %JsonDecoder.obj, %struct.nish_array* %1, i32 0, i32 %5, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %JsonDecoder.obj, %struct.JsonDecoder** %d.addr, align 8
  %6 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Ints(%struct.JsonDecoder* %6, %struct.Ints* %out)
  %7 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %6)
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %9 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !46
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %13 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %14 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4, !tbaa !47
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %19 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %20 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %19, i32 0, i32 7
  %21 = load i32, i32* %20, align 4, !tbaa !48
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %18, i8* %22)
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @decode$$Floats(i8* noundef nonnull noalias readonly align 8 %text, %struct.Floats* noundef nonnull align 8 dereferenceable(24) nocapture %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonDecoder.obj = alloca %struct.JsonDecoder, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %JsonDecoder.obj, %struct.nish_array* %1, i32 0, i32 %5, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %JsonDecoder.obj, %struct.JsonDecoder** %d.addr, align 8
  %6 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Floats(%struct.JsonDecoder* %6, %struct.Floats* %out)
  %7 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %6)
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %9 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !46
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %13 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %14 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4, !tbaa !47
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %19 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %20 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %19, i32 0, i32 7
  %21 = load i32, i32* %20, align 4, !tbaa !48
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %18, i8* %22)
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @decode$$Big(i8* noundef nonnull noalias readonly align 8 %text, %struct.Big* noundef nonnull align 8 dereferenceable(8) %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 40)
  %2 = bitcast i8* %1 to %struct.JsonDecoder*
  %3 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %2, %struct.nish_array* %3, i32 0, i32 %7, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %2, %struct.JsonDecoder** %d.addr, align 8
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Big(%struct.JsonDecoder* %8, %struct.Big* %out)
  %9 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %8)
  %10 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %11 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !46
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %15 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %15, i32 0, i32 2
  %17 = load i32, i32* %16, align 4, !tbaa !47
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %21 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %22 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !48
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @decode$$Names(i8* noundef nonnull noalias readonly align 8 %text, %struct.Names* noundef nonnull align 8 dereferenceable(48) %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 40)
  %2 = bitcast i8* %1 to %struct.JsonDecoder*
  %3 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %2, %struct.nish_array* %3, i32 0, i32 %7, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %2, %struct.JsonDecoder** %d.addr, align 8
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Names(%struct.JsonDecoder* %8, %struct.Names* %out)
  %9 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %8)
  %10 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %11 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !46
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %15 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %15, i32 0, i32 2
  %17 = load i32, i32* %16, align 4, !tbaa !47
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %21 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %22 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !48
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @decode$$Levels(i8* noundef nonnull noalias readonly align 8 %text, %struct.Levels* noundef nonnull align 8 dereferenceable(16) nocapture %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonDecoder.obj = alloca %struct.JsonDecoder, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %2 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %JsonDecoder.obj, %struct.nish_array* %1, i32 0, i32 %5, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %JsonDecoder.obj, %struct.JsonDecoder** %d.addr, align 8
  %6 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Levels(%struct.JsonDecoder* %6, %struct.Levels* %out)
  %7 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %6)
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %9 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4, !tbaa !46
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %13 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %14 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4, !tbaa !47
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %19 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %20 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %19, i32 0, i32 7
  %21 = load i32, i32* %20, align 4, !tbaa !48
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %18, i8* %22)
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @decode$$Lists(i8* noundef nonnull noalias readonly align 8 %text, %struct.Lists* noundef nonnull align 8 dereferenceable(40) %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 40)
  %2 = bitcast i8* %1 to %struct.JsonDecoder*
  %3 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %2, %struct.nish_array* %3, i32 0, i32 %7, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %2, %struct.JsonDecoder** %d.addr, align 8
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Lists(%struct.JsonDecoder* %8, %struct.Lists* %out)
  %9 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %8)
  %10 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %11 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !46
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %15 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %15, i32 0, i32 2
  %17 = load i32, i32* %16, align 4, !tbaa !47
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %21 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %22 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !48
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @decode$$Evil(i8* noundef nonnull noalias readonly align 8 %text, %struct.Evil* noundef nonnull align 8 dereferenceable(8) %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 40)
  %2 = bitcast i8* %1 to %struct.JsonDecoder*
  %3 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %2, %struct.nish_array* %3, i32 0, i32 %7, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %2, %struct.JsonDecoder** %d.addr, align 8
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Evil(%struct.JsonDecoder* %8, %struct.Evil* %out)
  %9 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %8)
  %10 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %11 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !46
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %15 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %15, i32 0, i32 2
  %17 = load i32, i32* %16, align 4, !tbaa !47
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %21 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %22 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !48
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @decode$$Plain(i8* noundef nonnull noalias readonly align 8 %text, %struct.Plain* noundef nonnull align 8 dereferenceable(16) %out) #0 {
entry:
  %src.addr = alloca %struct.nish_array*, align 8
  %d.addr = alloca %struct.JsonDecoder*, align 8
  %JsonLimits.obj = alloca %struct.JsonLimits, align 8
  %0 = call %struct.nish_array* @bytes(i8* %text)
  store %struct.nish_array* %0, %struct.nish_array** %src.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 40)
  %2 = bitcast i8* %1 to %struct.JsonDecoder*
  %3 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %src.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  call void @nish.JsonLimits.constructor(%struct.JsonLimits* %JsonLimits.obj)
  call void @nish.JsonDecoder.constructor(%struct.JsonDecoder* %2, %struct.nish_array* %3, i32 0, i32 %7, %struct.JsonLimits* %JsonLimits.obj)
  store %struct.JsonDecoder* %2, %struct.JsonDecoder** %d.addr, align 8
  %8 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  call void @.json.decode.Plain(%struct.JsonDecoder* %8, %struct.Plain* %out)
  %9 = call i32 @nish.JsonDecoder.finish(%struct.JsonDecoder* %8)
  %10 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %11 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %10, i32 0, i32 1
  %12 = load i32, i32* %11, align 4, !tbaa !46
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %15 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %15, i32 0, i32 2
  %17 = load i32, i32* %16, align 4, !tbaa !47
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %14, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %19, i8* bitcast ({ i64, [2 x i8] }* @.str.121 to i8*))
  %21 = load %struct.JsonDecoder*, %struct.JsonDecoder** %d.addr, align 8
  %22 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %21, i32 0, i32 7
  %23 = load i32, i32* %22, align 4, !tbaa !48
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %20, i8* %24)
  ret i8* %25
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @.json.decode.Ints(%struct.JsonDecoder* %r, %struct.Ints* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  %seen.2 = alloca i1, align 1
  %seen.3 = alloca i1, align 1
  %seen.4 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  store i1 false, i1* %seen.2, align 1
  store i1 false, i1* %seen.3, align 1
  store i1 false, i1* %seen.4, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* %r)
  switch i32 %2, label %json.unknown [ i32 1, label %json.length ]

json.length:
  %3 = call i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* %r, i32 0)
  switch i32 %3, label %json.unknown [ i32 97, label %json.byte i32 98, label %json.byte.1 i32 99, label %json.byte.2 i32 100, label %json.byte.3 i32 109, label %json.byte.4 i32 -1, label %json.escaped ]

json.byte:
  %4 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.122 to i8*))
  br i1 %4, label %json.field, label %json.unknown

json.byte.1:
  %5 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.123 to i8*))
  br i1 %5, label %json.field.1, label %json.unknown

json.byte.2:
  %6 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.124 to i8*))
  br i1 %6, label %json.field.2, label %json.unknown

json.byte.3:
  %7 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.125 to i8*))
  br i1 %7, label %json.field.3, label %json.unknown

json.byte.4:
  %8 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.126 to i8*))
  br i1 %8, label %json.field.4, label %json.unknown

json.escaped:
  %9 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.122 to i8*))
  br i1 %9, label %json.field, label %json.next

json.next:
  %10 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.123 to i8*))
  br i1 %10, label %json.field.1, label %json.next.1

json.next.1:
  %11 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.124 to i8*))
  br i1 %11, label %json.field.2, label %json.next.2

json.next.2:
  %12 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.125 to i8*))
  br i1 %12, label %json.field.3, label %json.next.3

json.next.3:
  %13 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.126 to i8*))
  br i1 %13, label %json.field.4, label %json.unknown

json.field:
  %14 = load i1, i1* %seen, align 1
  br i1 %14, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %15 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  %16 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 0
  store i32 %15, i32* %16, align 4, !tbaa !18
  %17 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %18 = load i32, i32* %17, align 4, !tbaa !46
  %19 = icmp eq i32 %18, 0
  br i1 %19, label %json.check.1, label %json.checked

json.check.1:
  %20 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 0
  %21 = load i32, i32* %20, align 4, !tbaa !18
  %22 = icmp slt i32 %21, -5
  br i1 %22, label %json.broken, label %json.kept

json.broken:
  %23 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 1, i32 %23)
  br label %json.kept

json.kept:
  %24 = icmp sgt i32 %21, 5
  br i1 %24, label %json.broken.1, label %json.kept.1

json.broken.1:
  %25 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 2, i32 %25)
  br label %json.kept.1

json.kept.1:
  br label %json.checked

json.checked:
  br label %json.loop

json.field.1:
  %26 = load i1, i1* %seen.1, align 1
  br i1 %26, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %27 = call i32 @nish.JsonDecoder.u32(%struct.JsonDecoder* %r)
  %28 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 1
  store i32 %27, i32* %28, align 4, !tbaa !19
  %29 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %30 = load i32, i32* %29, align 4, !tbaa !46
  %31 = icmp eq i32 %30, 0
  br i1 %31, label %json.check.2, label %json.checked.1

json.check.2:
  %32 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 1
  %33 = load i32, i32* %32, align 4, !tbaa !19
  %34 = icmp ule i32 %33, 1
  br i1 %34, label %json.broken.2, label %json.kept.2

json.broken.2:
  %35 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 3, i32 %35)
  br label %json.kept.2

json.kept.2:
  %36 = icmp uge i32 %33, 4000000000
  br i1 %36, label %json.broken.3, label %json.kept.3

json.broken.3:
  %37 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 4, i32 %37)
  br label %json.kept.3

json.kept.3:
  br label %json.checked.1

json.checked.1:
  br label %json.loop

json.field.2:
  %38 = load i1, i1* %seen.2, align 1
  br i1 %38, label %json.duplicate, label %json.take.2

json.take.2:
  store i1 true, i1* %seen.2, align 1
  %39 = call i64 @nish.JsonDecoder.i64(%struct.JsonDecoder* %r)
  %40 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 2
  store i64 %39, i64* %40, align 8, !tbaa !20
  %41 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %42 = load i32, i32* %41, align 4, !tbaa !46
  %43 = icmp eq i32 %42, 0
  br i1 %43, label %json.check.3, label %json.checked.2

json.check.3:
  %44 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 2
  %45 = load i64, i64* %44, align 8, !tbaa !20
  %46 = icmp slt i64 %45, -9000000000
  br i1 %46, label %json.broken.4, label %json.kept.4

json.broken.4:
  %47 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 1, i32 %47)
  br label %json.kept.4

json.kept.4:
  %48 = icmp sge i64 %45, 9000000000
  br i1 %48, label %json.broken.5, label %json.kept.5

json.broken.5:
  %49 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 4, i32 %49)
  br label %json.kept.5

json.kept.5:
  br label %json.checked.2

json.checked.2:
  br label %json.loop

json.field.3:
  %50 = load i1, i1* %seen.3, align 1
  br i1 %50, label %json.duplicate, label %json.take.3

json.take.3:
  store i1 true, i1* %seen.3, align 1
  %51 = call i64 @nish.JsonDecoder.u64(%struct.JsonDecoder* %r)
  %52 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 3
  store i64 %51, i64* %52, align 8, !tbaa !21
  %53 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %54 = load i32, i32* %53, align 4, !tbaa !46
  %55 = icmp eq i32 %54, 0
  br i1 %55, label %json.check.4, label %json.checked.3

json.check.4:
  %56 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 3
  %57 = load i64, i64* %56, align 8, !tbaa !21
  %58 = icmp ugt i64 %57, 9000000000000000000
  br i1 %58, label %json.broken.6, label %json.kept.6

json.broken.6:
  %59 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 2, i32 %59)
  br label %json.kept.6

json.kept.6:
  br label %json.checked.3

json.checked.3:
  br label %json.loop

json.field.4:
  %60 = load i1, i1* %seen.4, align 1
  br i1 %60, label %json.duplicate, label %json.take.4

json.take.4:
  store i1 true, i1* %seen.4, align 1
  %61 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  %62 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 4
  store i32 %61, i32* %62, align 4, !tbaa !22
  %63 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %64 = load i32, i32* %63, align 4, !tbaa !46
  %65 = icmp eq i32 %64, 0
  br i1 %65, label %json.check.5, label %json.checked.4

json.check.5:
  %66 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 4
  %67 = load i32, i32* %66, align 4, !tbaa !22
  %68 = srem i32 %67, 3
  %69 = icmp ne i32 %68, 0
  br i1 %69, label %json.broken.7, label %json.kept.7

json.broken.7:
  %70 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 5, i32 %70)
  br label %json.kept.7

json.kept.7:
  br label %json.checked.4

json.checked.4:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %71 = load i1, i1* %seen, align 1
  br i1 %71, label %json.given, label %json.default

json.default:
  %72 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 0
  store i32 0, i32* %72, align 4, !tbaa !18
  br label %json.given

json.given:
  %73 = load i1, i1* %seen.1, align 1
  br i1 %73, label %json.given.1, label %json.default.1

json.default.1:
  %74 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 1
  store i32 2, i32* %74, align 4, !tbaa !19
  br label %json.given.1

json.given.1:
  %75 = load i1, i1* %seen.2, align 1
  br i1 %75, label %json.given.2, label %json.default.2

json.default.2:
  %76 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 2
  store i64 0, i64* %76, align 8, !tbaa !20
  br label %json.given.2

json.given.2:
  %77 = load i1, i1* %seen.3, align 1
  br i1 %77, label %json.given.3, label %json.default.3

json.default.3:
  %78 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 3
  store i64 0, i64* %78, align 8, !tbaa !21
  br label %json.given.3

json.given.3:
  %79 = load i1, i1* %seen.4, align 1
  br i1 %79, label %json.given.4, label %json.default.4

json.default.4:
  %80 = getelementptr inbounds %struct.Ints, %struct.Ints* %v, i32 0, i32 4
  store i32 0, i32* %80, align 4, !tbaa !22
  br label %json.given.4

json.given.4:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Floats(%struct.JsonDecoder* %r, %struct.Floats* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  %seen.2 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  store i1 false, i1* %seen.2, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* %r)
  switch i32 %2, label %json.unknown [ i32 1, label %json.length ]

json.length:
  %3 = call i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* %r, i32 0)
  switch i32 %3, label %json.unknown [ i32 120, label %json.byte i32 121, label %json.byte.1 i32 122, label %json.byte.2 i32 -1, label %json.escaped ]

json.byte:
  %4 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.127 to i8*))
  br i1 %4, label %json.field, label %json.unknown

json.byte.1:
  %5 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.128 to i8*))
  br i1 %5, label %json.field.1, label %json.unknown

json.byte.2:
  %6 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.129 to i8*))
  br i1 %6, label %json.field.2, label %json.unknown

json.escaped:
  %7 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.127 to i8*))
  br i1 %7, label %json.field, label %json.next

json.next:
  %8 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.128 to i8*))
  br i1 %8, label %json.field.1, label %json.next.1

json.next.1:
  %9 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.129 to i8*))
  br i1 %9, label %json.field.2, label %json.unknown

json.field:
  %10 = load i1, i1* %seen, align 1
  br i1 %10, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %11 = call double @nish.JsonDecoder.f64(%struct.JsonDecoder* %r)
  %12 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 0
  store double %11, double* %12, align 8, !tbaa !25
  %13 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %14 = load i32, i32* %13, align 4, !tbaa !46
  %15 = icmp eq i32 %14, 0
  br i1 %15, label %json.check.1, label %json.checked

json.check.1:
  %16 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 0
  %17 = load double, double* %16, align 8, !tbaa !25
  %18 = fcmp ult double %17, 0x3FE0000000000000
  br i1 %18, label %json.broken, label %json.kept

json.broken:
  %19 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 1, i32 %19)
  br label %json.kept

json.kept:
  %20 = fcmp ugt double %17, 0x3FF8000000000000
  br i1 %20, label %json.broken.1, label %json.kept.1

json.broken.1:
  %21 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 2, i32 %21)
  br label %json.kept.1

json.kept.1:
  br label %json.checked

json.checked:
  br label %json.loop

json.field.1:
  %22 = load i1, i1* %seen.1, align 1
  br i1 %22, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %23 = call double @nish.JsonDecoder.f64(%struct.JsonDecoder* %r)
  %24 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 1
  store double %23, double* %24, align 8, !tbaa !26
  %25 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %26 = load i32, i32* %25, align 4, !tbaa !46
  %27 = icmp eq i32 %26, 0
  br i1 %27, label %json.check.2, label %json.checked.1

json.check.2:
  %28 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 1
  %29 = load double, double* %28, align 8, !tbaa !26
  %30 = fcmp ule double %29, 0xBFF0000000000000
  br i1 %30, label %json.broken.2, label %json.kept.2

json.broken.2:
  %31 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 3, i32 %31)
  br label %json.kept.2

json.kept.2:
  %32 = fcmp uge double %29, 0x3FF0000000000000
  br i1 %32, label %json.broken.3, label %json.kept.3

json.broken.3:
  %33 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 4, i32 %33)
  br label %json.kept.3

json.kept.3:
  br label %json.checked.1

json.checked.1:
  br label %json.loop

json.field.2:
  %34 = load i1, i1* %seen.2, align 1
  br i1 %34, label %json.duplicate, label %json.take.2

json.take.2:
  store i1 true, i1* %seen.2, align 1
  %35 = call double @nish.JsonDecoder.f64(%struct.JsonDecoder* %r)
  %36 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 2
  store double %35, double* %36, align 8, !tbaa !27
  %37 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %38 = load i32, i32* %37, align 4, !tbaa !46
  %39 = icmp eq i32 %38, 0
  br i1 %39, label %json.check.3, label %json.checked.2

json.check.3:
  %40 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 2
  %41 = load double, double* %40, align 8, !tbaa !27
  call void @nish.JsonDecoder.checkMultipleOf(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.130 to i8*))
  br label %json.checked.2

json.checked.2:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %42 = load i1, i1* %seen, align 1
  br i1 %42, label %json.given, label %json.default

json.default:
  %43 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 0
  store double 0x3FF0000000000000, double* %43, align 8, !tbaa !25
  br label %json.given

json.given:
  %44 = load i1, i1* %seen.1, align 1
  br i1 %44, label %json.given.1, label %json.default.1

json.default.1:
  %45 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 1
  store double 0x0000000000000000, double* %45, align 8, !tbaa !26
  br label %json.given.1

json.given.1:
  %46 = load i1, i1* %seen.2, align 1
  br i1 %46, label %json.given.2, label %json.default.2

json.default.2:
  %47 = getelementptr inbounds %struct.Floats, %struct.Floats* %v, i32 0, i32 2
  store double 0x0000000000000000, double* %47, align 8, !tbaa !27
  br label %json.given.2

json.given.2:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Big(%struct.JsonDecoder* %r, %struct.Big* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.131 to i8*))
  br i1 %2, label %json.field, label %json.unknown

json.field:
  %3 = load i1, i1* %seen, align 1
  br i1 %3, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %4 = getelementptr inbounds %struct.Big, %struct.Big* %v, i32 0, i32 0
  %5 = load %struct.JsonNumber*, %struct.JsonNumber** %4, align 8, !tbaa !50
  call void @.json.decode.JsonNumber(%struct.JsonDecoder* %r, %struct.JsonNumber* %5)
  %6 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !46
  %8 = icmp eq i32 %7, 0
  br i1 %8, label %json.check.1, label %json.checked

json.check.1:
  %9 = getelementptr inbounds %struct.Big, %struct.Big* %v, i32 0, i32 0
  %10 = load %struct.JsonNumber*, %struct.JsonNumber** %9, align 8, !tbaa !50
  call void @nish.JsonDecoder.checkNumber(%struct.JsonDecoder* %r, %struct.JsonNumber* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.132 to i8*), i32 1)
  call void @nish.JsonDecoder.checkNumber(%struct.JsonDecoder* %r, %struct.JsonNumber* %10, i8* bitcast ({ i64, [25 x i8] }* @.str.133 to i8*), i32 2)
  call void @nish.JsonDecoder.checkMultipleOf(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [4 x i8] }* @.str.134 to i8*))
  br label %json.checked

json.checked:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %11 = load i1, i1* %seen, align 1
  br i1 %11, label %json.given, label %json.missing

json.given:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Names(%struct.JsonDecoder* %r, %struct.Names* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  %seen.2 = alloca i1, align 1
  %seen.3 = alloca i1, align 1
  %seen.4 = alloca i1, align 1
  %seen.5 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  store i1 false, i1* %seen.2, align 1
  store i1 false, i1* %seen.3, align 1
  store i1 false, i1* %seen.4, align 1
  store i1 false, i1* %seen.5, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* %r)
  switch i32 %2, label %json.unknown [ i32 4, label %json.length ]

json.length:
  %3 = call i32 @nish.JsonDecoder.keyByte(%struct.JsonDecoder* %r, i32 2)
  switch i32 %3, label %json.unknown [ i32 109, label %json.byte i32 100, label %json.byte.1 i32 105, label %json.byte.2 i32 108, label %json.byte.3 i32 110, label %json.byte.4 i32 99, label %json.byte.5 i32 -1, label %json.escaped ]

json.byte:
  %4 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.135 to i8*))
  br i1 %4, label %json.field, label %json.unknown

json.byte.1:
  %5 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.136 to i8*))
  br i1 %5, label %json.field.1, label %json.unknown

json.byte.2:
  %6 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.137 to i8*))
  br i1 %6, label %json.field.2, label %json.unknown

json.byte.3:
  %7 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.138 to i8*))
  br i1 %7, label %json.field.3, label %json.unknown

json.byte.4:
  %8 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.139 to i8*))
  br i1 %8, label %json.field.4, label %json.unknown

json.byte.5:
  %9 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.140 to i8*))
  br i1 %9, label %json.field.5, label %json.unknown

json.escaped:
  %10 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.135 to i8*))
  br i1 %10, label %json.field, label %json.next

json.next:
  %11 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.136 to i8*))
  br i1 %11, label %json.field.1, label %json.next.1

json.next.1:
  %12 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.137 to i8*))
  br i1 %12, label %json.field.2, label %json.next.2

json.next.2:
  %13 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.138 to i8*))
  br i1 %13, label %json.field.3, label %json.next.3

json.next.3:
  %14 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.139 to i8*))
  br i1 %14, label %json.field.4, label %json.next.4

json.next.4:
  %15 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.140 to i8*))
  br i1 %15, label %json.field.5, label %json.unknown

json.field:
  %16 = load i1, i1* %seen, align 1
  br i1 %16, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %17 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 0
  %18 = load i8*, i8** %17, align 8, !tbaa !30
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  %22 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 0
  store i8* %21, i8** %22, align 8, !tbaa !30
  %23 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %24 = load i32, i32* %23, align 4, !tbaa !46
  %25 = icmp eq i32 %24, 0
  br i1 %25, label %json.check.1, label %json.checked

json.check.1:
  %26 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 0
  %27 = load i8*, i8** %26, align 8, !tbaa !30
  call void @nish.JsonDecoder.checkLength(%struct.JsonDecoder* %r, i8* %27, i32 2, i32 4)
  br label %json.checked

json.checked:
  br label %json.loop

json.field.1:
  %28 = load i1, i1* %seen.1, align 1
  br i1 %28, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %29 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 1
  %30 = load i8*, i8** %29, align 8, !tbaa !31
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 1
  store i8* %33, i8** %34, align 8, !tbaa !31
  %35 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %36 = load i32, i32* %35, align 4, !tbaa !46
  %37 = icmp eq i32 %36, 0
  br i1 %37, label %json.check.2, label %json.checked.1

json.check.2:
  %38 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 1
  %39 = load i8*, i8** %38, align 8, !tbaa !31
  call void @nish.JsonDecoder.checkPattern(%struct.JsonDecoder* %r, i8* %39, i8* bitcast ({ i64, [17 x i8] }* @.str.141 to i8*))
  br label %json.checked.1

json.checked.1:
  br label %json.loop

json.field.2:
  %40 = load i1, i1* %seen.2, align 1
  br i1 %40, label %json.duplicate, label %json.take.2

json.take.2:
  store i1 true, i1* %seen.2, align 1
  %41 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 2
  %42 = load i8*, i8** %41, align 8, !tbaa !32
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  %46 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 2
  store i8* %45, i8** %46, align 8, !tbaa !32
  %47 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %48 = load i32, i32* %47, align 4, !tbaa !46
  %49 = icmp eq i32 %48, 0
  br i1 %49, label %json.check.3, label %json.checked.2

json.check.3:
  %50 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 2
  %51 = load i8*, i8** %50, align 8, !tbaa !32
  call void @nish.JsonDecoder.checkFormat(%struct.JsonDecoder* %r, i8* %51, i32 4)
  br label %json.checked.2

json.checked.2:
  br label %json.loop

json.field.3:
  %52 = load i1, i1* %seen.3, align 1
  br i1 %52, label %json.duplicate, label %json.take.3

json.take.3:
  store i1 true, i1* %seen.3, align 1
  %53 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 3
  %54 = load i8*, i8** %53, align 8, !tbaa !33
  %55 = call i64 @nish_arena_mark()
  %56 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %54)
  %57 = call i8* @nish_arena_keep(i64 %55, i8* %56)
  %58 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 3
  store i8* %57, i8** %58, align 8, !tbaa !33
  %59 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %60 = load i32, i32* %59, align 4, !tbaa !46
  %61 = icmp eq i32 %60, 0
  br i1 %61, label %json.check.4, label %json.checked.3

json.check.4:
  %62 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 3
  %63 = load i8*, i8** %62, align 8, !tbaa !33
  %64 = call zeroext i1 @nish_str_eq(i8* %63, i8* bitcast ({ i64, [6 x i8] }* @.str.142 to i8*))
  br i1 %64, label %json.kept, label %json.next.5

json.next.5:
  %65 = call zeroext i1 @nish_str_eq(i8* %63, i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*))
  br i1 %65, label %json.kept, label %json.next.6

json.next.6:
  br label %json.broken

json.broken:
  %66 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 10, i32 %66)
  br label %json.kept

json.kept:
  br label %json.checked.3

json.checked.3:
  br label %json.loop

json.field.4:
  %67 = load i1, i1* %seen.4, align 1
  br i1 %67, label %json.duplicate, label %json.take.4

json.take.4:
  store i1 true, i1* %seen.4, align 1
  %68 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 4
  %69 = load i8*, i8** %68, align 8, !tbaa !34
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  %73 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 4
  store i8* %72, i8** %73, align 8, !tbaa !34
  %74 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %75 = load i32, i32* %74, align 4, !tbaa !46
  %76 = icmp eq i32 %75, 0
  br i1 %76, label %json.check.5, label %json.checked.4

json.check.5:
  %77 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 4
  %78 = load i8*, i8** %77, align 8, !tbaa !34
  %79 = call zeroext i1 @nish_str_eq(i8* %78, i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*))
  br i1 %79, label %json.kept.1, label %json.next.7

json.next.7:
  br label %json.broken.1

json.broken.1:
  %80 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 11, i32 %80)
  br label %json.kept.1

json.kept.1:
  br label %json.checked.4

json.checked.4:
  br label %json.loop

json.field.5:
  %81 = load i1, i1* %seen.5, align 1
  br i1 %81, label %json.duplicate, label %json.take.5

json.take.5:
  store i1 true, i1* %seen.5, align 1
  %82 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 5
  %83 = load i8*, i8** %82, align 8, !tbaa !35
  %84 = call i1 @nish.JsonDecoder.takeNull(%struct.JsonDecoder* %r)
  br i1 %84, label %json.null, label %json.value

json.null:
  %85 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 5
  store i8* null, i8** %85, align 8, !tbaa !35
  br label %json.stored

json.value:
  %86 = icmp eq i8* %83, null
  %87 = select i1 %86, i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8* %83
  %88 = call i64 @nish_arena_mark()
  %89 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %87)
  %90 = call i8* @nish_arena_keep(i64 %88, i8* %89)
  %91 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 5
  store i8* %90, i8** %91, align 8, !tbaa !35
  br label %json.stored

json.stored:
  %92 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %93 = load i32, i32* %92, align 4, !tbaa !46
  %94 = icmp eq i32 %93, 0
  br i1 %94, label %json.check.6, label %json.checked.5

json.check.6:
  %95 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 5
  %96 = load i8*, i8** %95, align 8, !tbaa !35
  %97 = icmp eq i8* %96, null
  br i1 %97, label %json.checked.5, label %json.present

json.present:
  call void @nish.JsonDecoder.checkLength(%struct.JsonDecoder* %r, i8* %96, i32 -1, i32 3)
  br label %json.checked.5

json.checked.5:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %98 = load i1, i1* %seen, align 1
  br i1 %98, label %json.given, label %json.default

json.default:
  %99 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.45 to i8*), i8** %99, align 8, !tbaa !30
  br label %json.given

json.given:
  %100 = load i1, i1* %seen.1, align 1
  br i1 %100, label %json.given.1, label %json.default.1

json.default.1:
  %101 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.46 to i8*), i8** %101, align 8, !tbaa !31
  br label %json.given.1

json.given.1:
  %102 = load i1, i1* %seen.2, align 1
  br i1 %102, label %json.given.2, label %json.default.2

json.default.2:
  %103 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.47 to i8*), i8** %103, align 8, !tbaa !32
  br label %json.given.2

json.given.2:
  %104 = load i1, i1* %seen.3, align 1
  br i1 %104, label %json.given.3, label %json.default.3

json.default.3:
  %105 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %105, align 8, !tbaa !33
  br label %json.given.3

json.given.3:
  %106 = load i1, i1* %seen.4, align 1
  br i1 %106, label %json.given.4, label %json.default.4

json.default.4:
  %107 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %107, align 8, !tbaa !34
  br label %json.given.4

json.given.4:
  %108 = load i1, i1* %seen.5, align 1
  br i1 %108, label %json.given.5, label %json.default.5

json.default.5:
  %109 = getelementptr inbounds %struct.Names, %struct.Names* %v, i32 0, i32 5
  store i8* null, i8** %109, align 8, !tbaa !35
  br label %json.given.5

json.given.5:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Levels(%struct.JsonDecoder* %r, %struct.Levels* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [6 x i8] }* @.str.143 to i8*))
  br i1 %2, label %json.field, label %json.next

json.next:
  %3 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [8 x i8] }* @.str.144 to i8*))
  br i1 %3, label %json.field.1, label %json.unknown

json.field:
  %4 = load i1, i1* %seen, align 1
  br i1 %4, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %5 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  %6 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 0
  store i32 %5, i32* %6, align 4, !tbaa !37
  %7 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %8 = load i32, i32* %7, align 4, !tbaa !46
  %9 = icmp eq i32 %8, 0
  br i1 %9, label %json.check.1, label %json.checked

json.check.1:
  %10 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !37
  switch i32 %11, label %json.broken [ i32 1, label %json.kept i32 2, label %json.kept i32 3, label %json.kept i32 -1, label %json.kept ]

json.broken:
  %12 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 10, i32 %12)
  br label %json.kept

json.kept:
  br label %json.checked

json.checked:
  br label %json.loop

json.field.1:
  %13 = load i1, i1* %seen.1, align 1
  br i1 %13, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %14 = call i64 @nish.JsonDecoder.i64(%struct.JsonDecoder* %r)
  %15 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 1
  store i64 %14, i64* %15, align 8, !tbaa !38
  %16 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %17 = load i32, i32* %16, align 4, !tbaa !46
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %json.check.2, label %json.checked.1

json.check.2:
  %19 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 1
  %20 = load i64, i64* %19, align 8, !tbaa !38
  switch i64 %20, label %json.broken.1 [ i64 2, label %json.kept.1 ]

json.broken.1:
  %21 = call i32 @nish.JsonDecoder.tokenAt(%struct.JsonDecoder* %r)
  call void @nish.JsonDecoder.constraintFailed(%struct.JsonDecoder* %r, i32 11, i32 %21)
  br label %json.kept.1

json.kept.1:
  br label %json.checked.1

json.checked.1:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %22 = load i1, i1* %seen, align 1
  br i1 %22, label %json.given, label %json.default

json.default:
  %23 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 0
  store i32 1, i32* %23, align 4, !tbaa !37
  br label %json.given

json.given:
  %24 = load i1, i1* %seen.1, align 1
  br i1 %24, label %json.given.1, label %json.default.1

json.default.1:
  %25 = getelementptr inbounds %struct.Levels, %struct.Levels* %v, i32 0, i32 1
  store i64 2, i64* %25, align 8, !tbaa !38
  br label %json.given.1

json.given.1:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Lists(%struct.JsonDecoder* %r, %struct.Lists* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  %seen.2 = alloca i1, align 1
  %seen.3 = alloca i1, align 1
  %seen.4 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  store i1 false, i1* %seen.2, align 1
  store i1 false, i1* %seen.3, align 1
  store i1 false, i1* %seen.4, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i32 @nish.JsonDecoder.keyLength(%struct.JsonDecoder* %r)
  switch i32 %2, label %json.unknown [ i32 4, label %json.length i32 3, label %json.length.1 i32 5, label %json.length.2 ]

json.length:
  %3 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [5 x i8] }* @.str.145 to i8*))
  br i1 %3, label %json.field, label %json.unknown

json.length.1:
  %4 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [4 x i8] }* @.str.146 to i8*))
  br i1 %4, label %json.field.1, label %json.next

json.next:
  %5 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [4 x i8] }* @.str.147 to i8*))
  br i1 %5, label %json.field.3, label %json.unknown

json.length.2:
  %6 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [6 x i8] }* @.str.148 to i8*))
  br i1 %6, label %json.field.2, label %json.next.1

json.next.1:
  %7 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [6 x i8] }* @.str.149 to i8*))
  br i1 %7, label %json.field.4, label %json.unknown

json.field:
  %8 = load i1, i1* %seen, align 1
  br i1 %8, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %9 = call i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* %r)
  %10 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 0
  %11 = load %struct.nish_array*, %struct.nish_array** %10, align 8, !tbaa !52
  %12 = call %struct.nish_array* @nish.JsonDecoder.stringArray(%struct.JsonDecoder* %r, %struct.nish_array* %11)
  %13 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 0
  store %struct.nish_array* %12, %struct.nish_array** %13, align 8, !tbaa !52
  %14 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %15 = load i32, i32* %14, align 4, !tbaa !46
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %json.check.1, label %json.checked

json.check.1:
  %17 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 0
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !tbaa !52
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  call void @nish.JsonDecoder.checkCount(%struct.JsonDecoder* %r, i32 %21, i32 1, i32 3, i32 %9, i32 12)
  call void @nish.JsonDecoder.uniqueString(%struct.JsonDecoder* %r, %struct.nish_array* %18, i32 %9)
  br label %json.checked

json.checked:
  br label %json.loop

json.field.1:
  %22 = load i1, i1* %seen.1, align 1
  br i1 %22, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %23 = call i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* %r)
  %24 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 1
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !53
  %26 = call %struct.nish_array* @nish.JsonDecoder.i32ArrayOrNull(%struct.JsonDecoder* %r, %struct.nish_array* %25)
  %27 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 1
  store %struct.nish_array* %26, %struct.nish_array** %27, align 8, !tbaa !53
  %28 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %29 = load i32, i32* %28, align 4, !tbaa !46
  %30 = icmp eq i32 %29, 0
  br i1 %30, label %json.check.2, label %json.checked.1

json.check.2:
  %31 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 1
  %32 = load %struct.nish_array*, %struct.nish_array** %31, align 8, !tbaa !53
  %33 = icmp eq %struct.nish_array* %32, null
  br i1 %33, label %json.checked.1, label %json.present

json.present:
  call void @nish.JsonDecoder.uniqueI32(%struct.JsonDecoder* %r, %struct.nish_array* %32, i32 %23)
  br label %json.checked.1

json.checked.1:
  br label %json.loop

json.field.2:
  %34 = load i1, i1* %seen.2, align 1
  br i1 %34, label %json.duplicate, label %json.take.2

json.take.2:
  store i1 true, i1* %seen.2, align 1
  %35 = call i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* %r)
  %36 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 2
  %37 = load %struct.nish_array*, %struct.nish_array** %36, align 8, !tbaa !54
  %38 = call %struct.nish_array* @nish.JsonDecoder.booleanArrayOrNull(%struct.JsonDecoder* %r, %struct.nish_array* %37)
  %39 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 2
  store %struct.nish_array* %38, %struct.nish_array** %39, align 8, !tbaa !54
  %40 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %41 = load i32, i32* %40, align 4, !tbaa !46
  %42 = icmp eq i32 %41, 0
  br i1 %42, label %json.check.3, label %json.checked.2

json.check.3:
  %43 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 2
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !54
  %45 = icmp eq %struct.nish_array* %44, null
  br i1 %45, label %json.checked.2, label %json.present.1

json.present.1:
  call void @nish.JsonDecoder.uniqueBoolean(%struct.JsonDecoder* %r, %struct.nish_array* %44, i32 %35)
  br label %json.checked.2

json.checked.2:
  br label %json.loop

json.field.3:
  %46 = load i1, i1* %seen.3, align 1
  br i1 %46, label %json.duplicate, label %json.take.3

json.take.3:
  store i1 true, i1* %seen.3, align 1
  %47 = call i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* %r)
  %48 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 3
  %49 = load %struct.nish_array*, %struct.nish_array** %48, align 8, !tbaa !55
  %50 = call %struct.nish_array* @nish.JsonDecoder.u64ArrayOrNull(%struct.JsonDecoder* %r, %struct.nish_array* %49)
  %51 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 3
  store %struct.nish_array* %50, %struct.nish_array** %51, align 8, !tbaa !55
  %52 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %53 = load i32, i32* %52, align 4, !tbaa !46
  %54 = icmp eq i32 %53, 0
  br i1 %54, label %json.check.4, label %json.checked.3

json.check.4:
  %55 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 3
  %56 = load %struct.nish_array*, %struct.nish_array** %55, align 8, !tbaa !55
  %57 = icmp eq %struct.nish_array* %56, null
  br i1 %57, label %json.checked.3, label %json.present.2

json.present.2:
  call void @nish.JsonDecoder.uniqueU64(%struct.JsonDecoder* %r, %struct.nish_array* %56, i32 %47)
  br label %json.checked.3

json.checked.3:
  br label %json.loop

json.field.4:
  %58 = load i1, i1* %seen.4, align 1
  br i1 %58, label %json.duplicate, label %json.take.4

json.take.4:
  store i1 true, i1* %seen.4, align 1
  %59 = call i32 @nish.JsonDecoder.valueAt(%struct.JsonDecoder* %r)
  %60 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 4
  %61 = load %struct.Map$str$i32*, %struct.Map$str$i32** %60, align 8, !tbaa !56
  %62 = call i1 @nish.JsonDecoder.takeNull(%struct.JsonDecoder* %r)
  br i1 %62, label %json.null, label %json.value

json.null:
  %63 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 4
  store %struct.Map$str$i32* null, %struct.Map$str$i32** %63, align 8, !tbaa !56
  br label %json.stored

json.value:
  %64 = icmp eq %struct.Map$str$i32* %61, null
  br i1 %64, label %json.make, label %json.into

json.make:
  %65 = call %struct.Map$str$i32* @.json.new.Map$str$i32()
  br label %json.into

json.into:
  %66 = phi %struct.Map$str$i32* [ %61, %json.value ], [ %65, %json.make ]
  call void @.json.decode.map.Map$str$i32(%struct.JsonDecoder* %r, %struct.Map$str$i32* %66)
  %67 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 4
  store %struct.Map$str$i32* %66, %struct.Map$str$i32** %67, align 8, !tbaa !56
  br label %json.stored

json.stored:
  %68 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %69 = load i32, i32* %68, align 4, !tbaa !46
  %70 = icmp eq i32 %69, 0
  br i1 %70, label %json.check.5, label %json.checked.4

json.check.5:
  %71 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 4
  %72 = load %struct.Map$str$i32*, %struct.Map$str$i32** %71, align 8, !tbaa !56
  %73 = icmp eq %struct.Map$str$i32* %72, null
  br i1 %73, label %json.checked.4, label %json.present.3

json.present.3:
  %74 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %72, i32 0, i32 0
  %75 = load i32, i32* %74, align 4, !tbaa !58
  call void @nish.JsonDecoder.checkCount(%struct.JsonDecoder* %r, i32 %75, i32 1, i32 2, i32 %59, i32 15)
  br label %json.checked.4

json.checked.4:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %76 = load i1, i1* %seen, align 1
  br i1 %76, label %json.given, label %json.default

json.default:
  %77 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 0
  %78 = load %struct.nish_array*, %struct.nish_array** %77, align 8, !tbaa !52
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  store i64 0, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %json.given

json.given:
  %80 = load i1, i1* %seen.1, align 1
  br i1 %80, label %json.given.1, label %json.default.1

json.default.1:
  %81 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 1
  store %struct.nish_array* null, %struct.nish_array** %81, align 8, !tbaa !53
  br label %json.given.1

json.given.1:
  %82 = load i1, i1* %seen.2, align 1
  br i1 %82, label %json.given.2, label %json.default.2

json.default.2:
  %83 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 2
  store %struct.nish_array* null, %struct.nish_array** %83, align 8, !tbaa !54
  br label %json.given.2

json.given.2:
  %84 = load i1, i1* %seen.3, align 1
  br i1 %84, label %json.given.3, label %json.default.3

json.default.3:
  %85 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 3
  store %struct.nish_array* null, %struct.nish_array** %85, align 8, !tbaa !55
  br label %json.given.3

json.given.3:
  %86 = load i1, i1* %seen.4, align 1
  br i1 %86, label %json.given.4, label %json.default.4

json.default.4:
  %87 = getelementptr inbounds %struct.Lists, %struct.Lists* %v, i32 0, i32 4
  store %struct.Map$str$i32* null, %struct.Map$str$i32** %87, align 8, !tbaa !56
  br label %json.given.4

json.given.4:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Evil(%struct.JsonDecoder* %r, %struct.Evil* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.150 to i8*))
  br i1 %2, label %json.field, label %json.unknown

json.field:
  %3 = load i1, i1* %seen, align 1
  br i1 %3, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %4 = getelementptr inbounds %struct.Evil, %struct.Evil* %v, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !40
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = getelementptr inbounds %struct.Evil, %struct.Evil* %v, i32 0, i32 0
  store i8* %8, i8** %9, align 8, !tbaa !40
  %10 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %11 = load i32, i32* %10, align 4, !tbaa !46
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %json.check.1, label %json.checked

json.check.1:
  %13 = getelementptr inbounds %struct.Evil, %struct.Evil* %v, i32 0, i32 0
  %14 = load i8*, i8** %13, align 8, !tbaa !40
  call void @nish.JsonDecoder.checkPattern(%struct.JsonDecoder* %r, i8* %14, i8* bitcast ({ i64, [9 x i8] }* @.str.151 to i8*))
  br label %json.checked

json.checked:
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %15 = load i1, i1* %seen, align 1
  br i1 %15, label %json.given, label %json.missing

json.given:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.Plain(%struct.JsonDecoder* %r, %struct.Plain* %v) "probe-stack"="inline-asm" {
entry:
  %seen = alloca i1, align 1
  %seen.1 = alloca i1, align 1
  store i1 false, i1* %seen, align 1
  store i1 false, i1* %seen.1, align 1
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.loop, label %json.done

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.key, label %json.check

json.key:
  %2 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.122 to i8*))
  br i1 %2, label %json.field, label %json.next

json.next:
  %3 = call i1 @nish.JsonDecoder.keyIs(%struct.JsonDecoder* %r, i8* bitcast ({ i64, [2 x i8] }* @.str.150 to i8*))
  br i1 %3, label %json.field.1, label %json.unknown

json.field:
  %4 = load i1, i1* %seen, align 1
  br i1 %4, label %json.duplicate, label %json.take

json.take:
  store i1 true, i1* %seen, align 1
  %5 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  %6 = getelementptr inbounds %struct.Plain, %struct.Plain* %v, i32 0, i32 0
  store i32 %5, i32* %6, align 4, !tbaa !42
  br label %json.loop

json.field.1:
  %7 = load i1, i1* %seen.1, align 1
  br i1 %7, label %json.duplicate, label %json.take.1

json.take.1:
  store i1 true, i1* %seen.1, align 1
  %8 = getelementptr inbounds %struct.Plain, %struct.Plain* %v, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8, !tbaa !43
  %10 = call i64 @nish_arena_mark()
  %11 = call i8* @nish.JsonDecoder.string(%struct.JsonDecoder* %r, i8* %9)
  %12 = call i8* @nish_arena_keep(i64 %10, i8* %11)
  %13 = getelementptr inbounds %struct.Plain, %struct.Plain* %v, i32 0, i32 1
  store i8* %12, i8** %13, align 8, !tbaa !43
  br label %json.loop

json.unknown:
  call void @nish.JsonDecoder.unknownField(%struct.JsonDecoder* %r)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.check:
  %14 = load i1, i1* %seen, align 1
  br i1 %14, label %json.given, label %json.default

json.default:
  %15 = getelementptr inbounds %struct.Plain, %struct.Plain* %v, i32 0, i32 0
  store i32 0, i32* %15, align 4, !tbaa !42
  br label %json.given

json.given:
  %16 = load i1, i1* %seen.1, align 1
  br i1 %16, label %json.given.1, label %json.default.1

json.default.1:
  %17 = getelementptr inbounds %struct.Plain, %struct.Plain* %v, i32 0, i32 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.112 to i8*), i8** %17, align 8, !tbaa !43
  br label %json.given.1

json.given.1:
  br label %json.done

json.missing:
  call void @nish.JsonDecoder.missingField(%struct.JsonDecoder* %r)
  br label %json.done

json.done:
  ret void
}

define internal void @.json.decode.JsonNumber(%struct.JsonDecoder* %r, %struct.JsonNumber* %v) "probe-stack"="inline-asm" {
entry:
  call void @nish.JsonDecoder.number(%struct.JsonDecoder* %r, %struct.JsonNumber* %v)
  ret void
}

define internal %struct.Map$str$i32* @.json.new.Map$str$i32() "probe-stack"="inline-asm" {
entry:
  %0 = call i8* @nish_alloc_struct(i64 56)
  %1 = bitcast i8* %0 to %struct.Map$str$i32*
  call void @nish.Map$str$i32.constructor(%struct.Map$str$i32* %1)
  ret %struct.Map$str$i32* %1
}

define internal void @.json.decode.map.Map$str$i32(%struct.JsonDecoder* %r, %struct.Map$str$i32* %v) "probe-stack"="inline-asm" {
entry:
  %value = alloca i32, align 4
  %0 = call i1 @nish.JsonDecoder.beginObject(%struct.JsonDecoder* %r)
  br i1 %0, label %json.empty, label %json.done

json.empty:
  call void @nish.Map$str$i32.clear(%struct.Map$str$i32* %v)
  br label %json.loop

json.loop:
  %1 = call i1 @nish.JsonDecoder.nextField(%struct.JsonDecoder* %r)
  br i1 %1, label %json.room, label %json.done

json.room:
  %2 = call i1 @nish.JsonDecoder.mapRoom(%struct.JsonDecoder* %r)
  br i1 %2, label %json.entry, label %json.loop

json.entry:
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @nish.JsonDecoder.key(%struct.JsonDecoder* %r)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = call i1 @nish.Map$str$i32.has(%struct.Map$str$i32* %v, i8* %5)
  br i1 %6, label %json.duplicate, label %json.fresh

json.fresh:
  store i32 0, i32* %value, align 4
  %7 = call i32 @nish.JsonDecoder.i32(%struct.JsonDecoder* %r)
  store i32 %7, i32* %value, align 4
  %8 = getelementptr inbounds %struct.JsonDecoder, %struct.JsonDecoder* %r, i32 0, i32 1
  %9 = load i32, i32* %8, align 4, !tbaa !46
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %json.keep, label %json.loop

json.keep:
  %11 = load i32, i32* %value, align 4
  %12 = call %struct.Map$str$i32* @nish.Map$str$i32.set(%struct.Map$str$i32* %v, i8* %5, i32 %11)
  br label %json.loop

json.duplicate:
  call void @nish.JsonDecoder.duplicateField(%struct.JsonDecoder* %r)
  br label %json.loop

json.done:
  ret void
}

define internal noundef i32 @nish.homeBucket(i32 noundef %h, i32 noundef %mask) #1 {
entry:
  %0 = lshr i32 %h, 16
  %1 = xor i32 %h, %0
  %2 = and i32 %1, %mask
  ret i32 %2
}

define internal noundef i32 @nish.slotWord(i32 noundef %h, i32 noundef %mask, i32 noundef %index) #1 {
entry:
  %0 = xor i32 %mask, -1
  %1 = and i32 %h, %0
  %2 = add i32 %index, 1
  %3 = or i32 %1, %2
  ret i32 %3
}

define internal noundef i64 @nish.foundAt(i32 noundef %bucket, i32 noundef %index) #1 {
entry:
  %0 = sext i32 %bucket to i64
  %1 = shl i64 %0, 32
  %2 = sext i32 %index to i64
  %3 = or i64 %1, %2
  ret i64 %3
}

define internal noundef i64 @nish.absentAt(i32 noundef %bucket, i32 noundef %h) #1 {
entry:
  %0 = sext i32 %bucket to i64
  %1 = shl i64 %0, 32
  %2 = zext i32 %h to i64
  %3 = or i64 %1, %2
  %4 = xor i64 %3, -1
  ret i64 %4
}

define internal void @nish.fileEntry(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %mask, i32 noundef %h, i32 noundef %index) #0 {
entry:
  %word.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %0 = call i32 @nish.slotWord(i32 %h, i32 %mask, i32 %index)
  store i32 %0, i32* %word.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %1 = call i32 @nish.homeBucket(i32 %h, i32 %mask)
  store i32 %1, i32* %bucket.addr, align 4
  %2 = load i32, i32* %bucket.addr, align 4
  store i32 %2, i32* %b.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %7 = load i32, i32* %b.addr, align 4
  %8 = icmp sge i32 %7, 0
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %b.addr, align 4
  %10 = trunc i64 %4 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %while.cond ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %b.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %6 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %14
  %17 = load i32, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load i32, i32* %b.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %word.addr, align 4
  %22 = bitcast i8* %6 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %20
  store i32 %21, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  ret void

if.end:
  %24 = load i32, i32* %bucket.addr, align 4
  %25 = add i32 %24, 1
  %26 = load i32, i32* %low.addr, align 4
  %27 = and i32 %25, %26
  store i32 %27, i32* %bucket.addr, align 4
  %28 = load i32, i32* %bucket.addr, align 4
  store i32 %28, i32* %b.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactHashes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hashes) #0 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %5 = load i32, i32* %from.addr, align 4
  %6 = load i32, i32* %used.addr, align 4
  %7 = icmp slt i32 %5, %6
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %from.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %4 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %9
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  store i32 %12, i32* %h.addr, align 4
  %13 = load i32, i32* %h.addr, align 4
  %14 = icmp ne i32 %13, 0
  br i1 %14, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %15 = load i32, i32* %to.addr, align 4
  %16 = icmp sge i32 %15, 0
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %for.body ], [ %16, %land.rhs.1 ]
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %to.addr, align 4
  %19 = load i32, i32* %used.addr, align 4
  %20 = icmp slt i32 %18, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %land.end.1 ], [ %20, %land.rhs ]
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i32, i32* %to.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = load i32, i32* %h.addr, align 4
  %25 = bitcast i8* %4 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %23
  store i32 %24, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %27 = load i32, i32* %to.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %29 = load i32, i32* %from.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = trunc i64 %32 to i32
  %34 = load i32, i32* %to.addr, align 4
  %35 = icmp sgt i32 %33, %34
  br i1 %35, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  %39 = icmp sgt i32 %38, 0
  br label %land.end.2

land.end.2:
  %40 = phi i1 [ false, %while.cond ], [ %39, %land.rhs.2 ]
  br i1 %40, label %while.body, label %while.end

while.body:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = sub i64 %42, 1
  store i64 %43, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %while.cond

while.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.rebuiltSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %slots, i32 noundef %live, i32 noundef %used) #0 {
entry:
  %n.addr = alloca i32, align 4
  %0 = sext i32 %live to i64
  %1 = mul nsw i64 %0, 2
  %2 = sext i32 %used to i64
  %3 = icmp slt i64 %1, %2
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish.clearSlots(%struct.nish_array* %slots)
  ret %struct.nish_array* %slots

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  store i32 %6, i32* %n.addr, align 4
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp sge i32 %7, 0
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %9, 32768
  br label %land.end

land.end:
  %11 = phi i1 [ false, %if.end ], [ %10, %land.rhs ]
  br i1 %11, label %if.then.1, label %if.end.1

if.then.1:
  %12 = load i32, i32* %n.addr, align 4
  %13 = mul nsw i32 %12, 2
  %14 = trunc i32 %13 to i16
  %15 = zext i16 %14 to i64
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 %15, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 %15, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = mul i64 %15, 4
  %21 = call i8* @nish_alloc_struct(i64 %20)
  call void @llvm.memset.p0i8.i64(i8* align 8 %21, i8 0, i64 %20, i1 false), !alias.scope !4, !noalias !3
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  ret %struct.nish_array* %17

if.end.1:
  call void @nish.widenSlots(%struct.nish_array* %slots, i32 2)
  call void @nish.clearSlots(%struct.nish_array* %slots)
  ret %struct.nish_array* %slots
}

define internal void @nish.widenSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %times) #2 {
entry:
  %n.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 1, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %k.addr, align 4
  %4 = icmp slt i32 %3, %times
  br i1 %4, label %for.body, label %for.end

for.body:
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %5 = load i32, i32* %i.addr, align 4
  %6 = load i32, i32* %n.addr, align 4
  %7 = icmp slt i32 %5, %6
  br i1 %7, label %for.body.1, label %for.end.1

for.body.1:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %slots, i64 4)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %9
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc.1

for.inc.1:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %k.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.refile(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #0 {
entry:
  %mask.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = sub nsw i32 %2, 1
  store i32 %3, i32* %mask.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = trunc i64 %5 to i32
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %7 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %12
  %15 = load i32, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  store i32 %15, i32* %h.addr, align 4
  %16 = load i32, i32* %h.addr, align 4
  %17 = icmp ne i32 %16, 0
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load i32, i32* %mask.addr, align 4
  %19 = load i32, i32* %h.addr, align 4
  %20 = load i32, i32* %i.addr, align 4
  call void @nish.fileEntry(%struct.nish_array* %slots, i32 %18, i32 %19, i32 %20)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.clearSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %8
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %for.inc

for.inc:
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef zeroext i1 @nish.fileAppended(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %mask, i32 noundef %bucket, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hashes) #2 {
entry:
  %used.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  store i32 %5, i32* %size.addr, align 4
  %6 = load i32, i32* %used.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = mul nsw i64 %7, 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = mul nsw i64 %10, 3
  %12 = icmp sgt i64 %8, %11
  br i1 %12, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %13 = icmp slt i32 %bucket, 0
  br label %lor.end.1

lor.end.1:
  %14 = phi i1 [ true, %entry ], [ %13, %lor.rhs.1 ]
  br i1 %14, label %lor.end, label %lor.rhs

lor.rhs:
  %15 = load i32, i32* %size.addr, align 4
  %16 = icmp sge i32 %bucket, %15
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %lor.end.1 ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %18 = load i32, i32* %used.addr, align 4
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = sext i32 %bucket to i64
  %21 = load i32, i32* %used.addr, align 4
  %22 = sub nsw i32 %21, 1
  %23 = sext i32 %22 to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %23
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %29 = load i32, i32* %used.addr, align 4
  %30 = sub nsw i32 %29, 1
  %31 = call i32 @nish.slotWord(i32 %28, i32 %mask, i32 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %20
  store i32 %31, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %if.end.1

if.end.1:
  ret i1 true
}

define internal void @nish.Map$str$i32.constructor(%struct.Map$str$i32* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !58
  %1 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !61
  %2 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !62
  %3 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !63
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !4, !noalias !3
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !64
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %17 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !65
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !66
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !67
  ret void
}

define internal noundef i64 @nish.Map$str$i32.probe(%struct.Map$str$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !64
  %2 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !61
  %4 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !67
  %6 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !65
  %8 = call i64 @nish.probeTable$str(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, i8* %key)
  ret i64 %8
}

define internal noundef zeroext i1 @nish.Map$str$i32.has(%struct.Map$str$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key) #3 {
entry:
  %0 = call i64 @nish.Map$str$i32.probe(%struct.Map$str$i32* %this, i8* %key)
  %1 = icmp sge i64 %0, 0
  ret i1 %1
}

define internal noundef nonnull align 8 dereferenceable(56) %struct.Map$str$i32* @nish.Map$str$i32.set(%struct.Map$str$i32* noundef nonnull align 8 dereferenceable(56) %this, i8* noundef nonnull noalias readonly align 8 %key, i32 noundef %value) #0 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Map$str$i32.probe(%struct.Map$str$i32* %this, i8* %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp sge i64 %1, 0
  br i1 %2, label %if.then, label %if.else

if.then:
  %3 = load i64, i64* %found.addr, align 8
  %4 = trunc i64 %3 to i32
  call void @nish.Map$str$i32.setValueAt(%struct.Map$str$i32* %this, i32 %4, i32 %value)
  br label %if.end

if.else:
  %5 = load i64, i64* %found.addr, align 8
  call void @nish.Map$str$i32.insertAt(%struct.Map$str$i32* %this, i64 %5, i8* %key, i32 %value)
  br label %if.end

if.end:
  ret %struct.Map$str$i32* %this
}

define internal void @nish.Map$str$i32.clear(%struct.Map$str$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !64
  call void @nish.clearSlots(%struct.nish_array* %1)
  %2 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 7
  %3 = load i32, i32* %2, align 4, !tbaa !63
  %4 = icmp ugt i32 %3, 0
  br i1 %4, label %if.then, label %if.else

if.then:
  %5 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8, !tbaa !67
  call void @nish.clearSlots(%struct.nish_array* %6)
  br label %if.end

if.else:
  %7 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  %8 = load %struct.nish_array*, %struct.nish_array** %7, align 8, !tbaa !65
  call void @nish.truncate$str(%struct.nish_array* %8)
  %9 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !66
  call void @nish.truncate$i32(%struct.nish_array* %10)
  %11 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !67
  call void @nish.truncate$u32(%struct.nish_array* %12)
  br label %if.end

if.end:
  %13 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  store i32 0, i32* %13, align 4, !tbaa !62
  %14 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 0
  store i32 0, i32* %14, align 4, !tbaa !58
  ret void
}

define internal void @nish.Map$str$i32.setValueAt(%struct.Map$str$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, i32 noundef %value) #2 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !66
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !66
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %10
  store i32 %value, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$str$i32.insertAt(%struct.Map$str$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this, i64 noundef %absent, i8* noundef nonnull noalias readonly align 8 %key, i32 noundef %value) #0 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !65
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 8)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %10 = bitcast i8* %9 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 %4
  store i8* %key, i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !66
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store.1

push.store.1:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 %17
  store i32 %value, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8, !tbaa !67
  %29 = load i64, i64* %packed.addr, align 8
  %30 = trunc i64 %29 to i32
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.2

push.store.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %32
  store i32 %30, i32* %39, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = trunc i64 %40 to i32
  call void @nish.Map$str$i32.addOne(%struct.Map$str$i32* %this)
  %42 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  %43 = load %struct.nish_array*, %struct.nish_array** %42, align 8, !tbaa !64
  %44 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 2
  %45 = load i32, i32* %44, align 4, !tbaa !61
  %46 = load i64, i64* %packed.addr, align 8
  %47 = ashr i64 %46, 32
  %48 = trunc i64 %47 to i32
  %49 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %50 = load %struct.nish_array*, %struct.nish_array** %49, align 8, !tbaa !67
  %51 = call i1 @nish.fileAppended(%struct.nish_array* %43, i32 %45, i32 %48, %struct.nish_array* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %if.then, label %if.end

if.then:
  call void @nish.Map$str$i32.rebuild(%struct.Map$str$i32* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$str$i32.addOne(%struct.Map$str$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #2 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !62
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !62
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !58
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !58
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$str$i32.rebuild(%struct.Map$str$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !65
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 7
  %6 = load i32, i32* %5, align 4, !tbaa !63
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !64
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !62
  br label %cond.end

cond.end:
  %14 = phi i32 [ %11, %cond.true ], [ %13, %cond.false ]
  %15 = load i32, i32* %used.addr, align 4
  %16 = call %struct.nish_array* @nish.rebuiltSlots(%struct.nish_array* %9, i32 %14, i32 %15)
  store %struct.nish_array* %16, %struct.nish_array** %slots.addr, align 8
  %17 = load i1, i1* %walking.addr, align 1
  %18 = xor i1 %17, true
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !62
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !65
  %26 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !67
  call void @nish.compactEntries$str(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !66
  %30 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !67
  call void @nish.compactEntries$i32(%struct.nish_array* %29, %struct.nish_array* %31)
  %32 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !67
  call void @nish.compactHashes(%struct.nish_array* %33)
  br label %if.end

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %35 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 1
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8, !tbaa !64
  %36 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = sub nsw i32 %39, 1
  %41 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 2
  store i32 %40, i32* %41, align 4, !tbaa !61
  %42 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %43 = getelementptr inbounds %struct.Map$str$i32, %struct.Map$str$i32* %this, i32 0, i32 6
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !67
  call void @nish.refile(%struct.nish_array* %42, %struct.nish_array* %44)
  ret void
}

define internal noundef i64 @nish.probeTable$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %keys, i8* noundef nonnull noalias readonly align 8 %key) #3 {
entry:
  %h.addr = alloca i32, align 4
  %hash.i = alloca i64, align 8
  %hash.v0 = alloca i64, align 8
  %hash.v1 = alloca i64, align 8
  %hash.v2 = alloca i64, align 8
  %hash.v3 = alloca i64, align 8
  %hash.b = alloca i64, align 8
  %low.addr = alloca i32, align 4
  %fingerprint.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %word.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = bitcast i8* %key to i64*
  %1 = load i64, i64* %0, align 8
  %2 = getelementptr inbounds i8, i8* %key, i64 8
  %3 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %4 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 1), align 8
  %5 = xor i64 %3, 8317987319222330741
  store i64 %5, i64* %hash.v0, align 8
  %6 = xor i64 %4, 7237128888997146477
  store i64 %6, i64* %hash.v1, align 8
  %7 = xor i64 %3, 7816392313619706465
  store i64 %7, i64* %hash.v2, align 8
  %8 = xor i64 %4, 8387220255154660723
  store i64 %8, i64* %hash.v3, align 8
  %9 = and i64 %1, -8
  store i64 0, i64* %hash.i, align 8
  br label %hash.test

hash.test:
  %10 = load i64, i64* %hash.i, align 8
  %11 = icmp ult i64 %10, %9
  br i1 %11, label %hash.word, label %hash.tail

hash.word:
  %12 = getelementptr inbounds i8, i8* %2, i64 %10
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 1
  %15 = load i64, i64* %hash.v3, align 8
  %16 = xor i64 %15, %14
  store i64 %16, i64* %hash.v3, align 8
  %17 = load i64, i64* %hash.v0, align 8
  %18 = load i64, i64* %hash.v1, align 8
  %19 = load i64, i64* %hash.v2, align 8
  %20 = load i64, i64* %hash.v3, align 8
  %21 = add i64 %17, %18
  %22 = shl i64 %18, 13
  %23 = lshr i64 %18, 51
  %24 = or i64 %22, %23
  %25 = xor i64 %24, %21
  %26 = shl i64 %21, 32
  %27 = lshr i64 %21, 32
  %28 = or i64 %26, %27
  %29 = add i64 %19, %20
  %30 = shl i64 %20, 16
  %31 = lshr i64 %20, 48
  %32 = or i64 %30, %31
  %33 = xor i64 %32, %29
  %34 = add i64 %28, %33
  %35 = shl i64 %33, 21
  %36 = lshr i64 %33, 43
  %37 = or i64 %35, %36
  %38 = xor i64 %37, %34
  %39 = add i64 %29, %25
  %40 = shl i64 %25, 17
  %41 = lshr i64 %25, 47
  %42 = or i64 %40, %41
  %43 = xor i64 %42, %39
  %44 = shl i64 %39, 32
  %45 = lshr i64 %39, 32
  %46 = or i64 %44, %45
  store i64 %34, i64* %hash.v0, align 8
  store i64 %43, i64* %hash.v1, align 8
  store i64 %46, i64* %hash.v2, align 8
  store i64 %38, i64* %hash.v3, align 8
  %47 = xor i64 %34, %14
  store i64 %47, i64* %hash.v0, align 8
  %48 = add i64 %10, 8
  store i64 %48, i64* %hash.i, align 8
  br label %hash.test

hash.tail:
  %49 = shl i64 %1, 56
  store i64 %49, i64* %hash.b, align 8
  br label %hash.more

hash.more:
  %50 = load i64, i64* %hash.i, align 8
  %51 = icmp ult i64 %50, %1
  br i1 %51, label %hash.byte, label %hash.done

hash.byte:
  %52 = getelementptr inbounds i8, i8* %2, i64 %50
  %53 = load i8, i8* %52
  %54 = zext i8 %53 to i64
  %55 = sub i64 %50, %9
  %56 = shl i64 %55, 3
  %57 = load i64, i64* %hash.b, align 8
  %58 = shl i64 %54, %56
  %59 = or i64 %57, %58
  store i64 %59, i64* %hash.b, align 8
  %60 = add i64 %50, 1
  store i64 %60, i64* %hash.i, align 8
  br label %hash.more

hash.done:
  %61 = load i64, i64* %hash.b, align 8
  %62 = load i64, i64* %hash.v3, align 8
  %63 = xor i64 %62, %61
  store i64 %63, i64* %hash.v3, align 8
  %64 = load i64, i64* %hash.v0, align 8
  %65 = load i64, i64* %hash.v1, align 8
  %66 = load i64, i64* %hash.v2, align 8
  %67 = load i64, i64* %hash.v3, align 8
  %68 = add i64 %64, %65
  %69 = shl i64 %65, 13
  %70 = lshr i64 %65, 51
  %71 = or i64 %69, %70
  %72 = xor i64 %71, %68
  %73 = shl i64 %68, 32
  %74 = lshr i64 %68, 32
  %75 = or i64 %73, %74
  %76 = add i64 %66, %67
  %77 = shl i64 %67, 16
  %78 = lshr i64 %67, 48
  %79 = or i64 %77, %78
  %80 = xor i64 %79, %76
  %81 = add i64 %75, %80
  %82 = shl i64 %80, 21
  %83 = lshr i64 %80, 43
  %84 = or i64 %82, %83
  %85 = xor i64 %84, %81
  %86 = add i64 %76, %72
  %87 = shl i64 %72, 17
  %88 = lshr i64 %72, 47
  %89 = or i64 %87, %88
  %90 = xor i64 %89, %86
  %91 = shl i64 %86, 32
  %92 = lshr i64 %86, 32
  %93 = or i64 %91, %92
  store i64 %81, i64* %hash.v0, align 8
  store i64 %90, i64* %hash.v1, align 8
  store i64 %93, i64* %hash.v2, align 8
  store i64 %85, i64* %hash.v3, align 8
  %94 = xor i64 %81, %61
  store i64 %94, i64* %hash.v0, align 8
  %95 = load i64, i64* %hash.v2, align 8
  %96 = xor i64 %95, 255
  store i64 %96, i64* %hash.v2, align 8
  %97 = load i64, i64* %hash.v0, align 8
  %98 = load i64, i64* %hash.v1, align 8
  %99 = load i64, i64* %hash.v2, align 8
  %100 = load i64, i64* %hash.v3, align 8
  %101 = add i64 %97, %98
  %102 = shl i64 %98, 13
  %103 = lshr i64 %98, 51
  %104 = or i64 %102, %103
  %105 = xor i64 %104, %101
  %106 = shl i64 %101, 32
  %107 = lshr i64 %101, 32
  %108 = or i64 %106, %107
  %109 = add i64 %99, %100
  %110 = shl i64 %100, 16
  %111 = lshr i64 %100, 48
  %112 = or i64 %110, %111
  %113 = xor i64 %112, %109
  %114 = add i64 %108, %113
  %115 = shl i64 %113, 21
  %116 = lshr i64 %113, 43
  %117 = or i64 %115, %116
  %118 = xor i64 %117, %114
  %119 = add i64 %109, %105
  %120 = shl i64 %105, 17
  %121 = lshr i64 %105, 47
  %122 = or i64 %120, %121
  %123 = xor i64 %122, %119
  %124 = shl i64 %119, 32
  %125 = lshr i64 %119, 32
  %126 = or i64 %124, %125
  %127 = add i64 %114, %123
  %128 = shl i64 %123, 13
  %129 = lshr i64 %123, 51
  %130 = or i64 %128, %129
  %131 = xor i64 %130, %127
  %132 = shl i64 %127, 32
  %133 = lshr i64 %127, 32
  %134 = or i64 %132, %133
  %135 = add i64 %126, %118
  %136 = shl i64 %118, 16
  %137 = lshr i64 %118, 48
  %138 = or i64 %136, %137
  %139 = xor i64 %138, %135
  %140 = add i64 %134, %139
  %141 = shl i64 %139, 21
  %142 = lshr i64 %139, 43
  %143 = or i64 %141, %142
  %144 = xor i64 %143, %140
  %145 = add i64 %135, %131
  %146 = shl i64 %131, 17
  %147 = lshr i64 %131, 47
  %148 = or i64 %146, %147
  %149 = xor i64 %148, %145
  %150 = shl i64 %145, 32
  %151 = lshr i64 %145, 32
  %152 = or i64 %150, %151
  %153 = add i64 %140, %149
  %154 = shl i64 %149, 13
  %155 = lshr i64 %149, 51
  %156 = or i64 %154, %155
  %157 = xor i64 %156, %153
  %158 = shl i64 %153, 32
  %159 = lshr i64 %153, 32
  %160 = or i64 %158, %159
  %161 = add i64 %152, %144
  %162 = shl i64 %144, 16
  %163 = lshr i64 %144, 48
  %164 = or i64 %162, %163
  %165 = xor i64 %164, %161
  %166 = add i64 %160, %165
  %167 = shl i64 %165, 21
  %168 = lshr i64 %165, 43
  %169 = or i64 %167, %168
  %170 = xor i64 %169, %166
  %171 = add i64 %161, %157
  %172 = shl i64 %157, 17
  %173 = lshr i64 %157, 47
  %174 = or i64 %172, %173
  %175 = xor i64 %174, %171
  %176 = shl i64 %171, 32
  %177 = lshr i64 %171, 32
  %178 = or i64 %176, %177
  store i64 %166, i64* %hash.v0, align 8
  store i64 %175, i64* %hash.v1, align 8
  store i64 %178, i64* %hash.v2, align 8
  store i64 %170, i64* %hash.v3, align 8
  %179 = xor i64 %166, %175
  %180 = xor i64 %178, %170
  %181 = xor i64 %179, %180
  %182 = trunc i64 %181 to i32
  %183 = lshr i64 %181, 32
  %184 = trunc i64 %183 to i32
  %185 = xor i32 %182, %184
  %186 = icmp eq i32 %185, 0
  %187 = select i1 %186, i32 1, i32 %185
  store i32 %187, i32* %h.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %188 = load i32, i32* %h.addr, align 4
  %189 = load i32, i32* %low.addr, align 4
  %190 = xor i32 %189, -1
  %191 = and i32 %188, %190
  store i32 %191, i32* %fingerprint.addr, align 4
  %192 = load i32, i32* %h.addr, align 4
  %193 = call i32 @nish.homeBucket(i32 %192, i32 %mask)
  store i32 %193, i32* %bucket.addr, align 4
  %194 = load i32, i32* %bucket.addr, align 4
  store i32 %194, i32* %b.addr, align 4
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %196 = load i64, i64* %195, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %198 = load i8*, i8** %197, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %200 = load i64, i64* %199, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %201 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %202 = load i8*, i8** %201, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %204 = load i64, i64* %203, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %206 = load i8*, i8** %205, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %207 = load i32, i32* %b.addr, align 4
  %208 = icmp sge i32 %207, 0
  br i1 %208, label %land.rhs, label %land.end

land.rhs:
  %209 = load i32, i32* %b.addr, align 4
  %210 = trunc i64 %196 to i32
  %211 = icmp slt i32 %209, %210
  br label %land.end

land.end:
  %212 = phi i1 [ false, %while.cond ], [ %211, %land.rhs ]
  br i1 %212, label %while.body, label %while.end

while.body:
  %213 = load i32, i32* %b.addr, align 4
  %214 = sext i32 %213 to i64
  %215 = bitcast i8* %198 to i32*
  %216 = getelementptr inbounds i32, i32* %215, i64 %214
  %217 = load i32, i32* %216, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  store i32 %217, i32* %word.addr, align 4
  %218 = load i32, i32* %word.addr, align 4
  %219 = icmp eq i32 %218, 0
  br i1 %219, label %if.then, label %if.end

if.then:
  %220 = load i32, i32* %b.addr, align 4
  %221 = load i32, i32* %h.addr, align 4
  %222 = tail call i64 @nish.absentAt(i32 %220, i32 %221)
  ret i64 %222

if.end:
  %223 = load i32, i32* %word.addr, align 4
  %224 = load i32, i32* %low.addr, align 4
  %225 = xor i32 %224, -1
  %226 = and i32 %223, %225
  %227 = load i32, i32* %fingerprint.addr, align 4
  %228 = icmp eq i32 %226, %227
  br i1 %228, label %if.then.1, label %if.end.1

if.then.1:
  %229 = load i32, i32* %word.addr, align 4
  %230 = load i32, i32* %low.addr, align 4
  %231 = and i32 %229, %230
  %232 = sub i32 %231, 1
  store i32 %232, i32* %at.addr, align 4
  %233 = load i32, i32* %at.addr, align 4
  %234 = icmp sge i32 %233, 0
  br i1 %234, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %235 = load i32, i32* %at.addr, align 4
  %236 = trunc i64 %200 to i32
  %237 = icmp slt i32 %235, %236
  br label %land.end.4

land.end.4:
  %238 = phi i1 [ false, %if.then.1 ], [ %237, %land.rhs.4 ]
  br i1 %238, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %239 = load i32, i32* %at.addr, align 4
  %240 = sext i32 %239 to i64
  %241 = bitcast i8* %202 to i32*
  %242 = getelementptr inbounds i32, i32* %241, i64 %240
  %243 = load i32, i32* %242, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %244 = load i32, i32* %h.addr, align 4
  %245 = icmp eq i32 %243, %244
  br label %land.end.3

land.end.3:
  %246 = phi i1 [ false, %land.end.4 ], [ %245, %land.rhs.3 ]
  br i1 %246, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %247 = load i32, i32* %at.addr, align 4
  %248 = trunc i64 %204 to i32
  %249 = icmp slt i32 %247, %248
  br label %land.end.2

land.end.2:
  %250 = phi i1 [ false, %land.end.3 ], [ %249, %land.rhs.2 ]
  br i1 %250, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %251 = load i32, i32* %at.addr, align 4
  %252 = sext i32 %251 to i64
  %253 = bitcast i8* %206 to i8**
  %254 = getelementptr inbounds i8*, i8** %253, i64 %252
  %255 = load i8*, i8** %254, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  %256 = call zeroext i1 @nish_str_eq(i8* %255, i8* %key)
  br label %land.end.1

land.end.1:
  %257 = phi i1 [ false, %land.end.2 ], [ %256, %land.rhs.1 ]
  br i1 %257, label %if.then.2, label %if.end.2

if.then.2:
  %258 = load i32, i32* %b.addr, align 4
  %259 = load i32, i32* %at.addr, align 4
  %260 = tail call i64 @nish.foundAt(i32 %258, i32 %259)
  ret i64 %260

if.end.2:
  br label %if.end.1

if.end.1:
  %261 = load i32, i32* %bucket.addr, align 4
  %262 = add i32 %261, 1
  %263 = load i32, i32* %low.addr, align 4
  %264 = and i32 %262, %263
  store i32 %264, i32* %bucket.addr, align 4
  %265 = load i32, i32* %bucket.addr, align 4
  store i32 %265, i32* %b.addr, align 4
  br label %while.cond

while.end:
  %266 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %267 = load i64, i64* %266, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %268 = trunc i64 %267 to i32
  %269 = load i32, i32* %h.addr, align 4
  %270 = tail call i64 @nish.absentAt(i32 %268, i32 %269)
  ret i64 %270
}

define internal void @nish.truncate$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items) #0 {
entry:
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %while.body, label %while.end

while.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = sub i64 %5, 1
  store i64 %6, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to i8**
  %10 = getelementptr inbounds i8*, i8** %9, i64 %6
  %11 = load i8*, i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.truncate$u32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items) #0 {
entry:
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %while.body, label %while.end

while.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = sub i64 %5, 1
  store i64 %6, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %6
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactEntries$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #0 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %11 = load i32, i32* %from.addr, align 4
  %12 = load i32, i32* %used.addr, align 4
  %13 = icmp slt i32 %11, %12
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %from.addr, align 4
  %15 = trunc i64 %4 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %from.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %6 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %19
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %24 = load i32, i32* %to.addr, align 4
  %25 = icmp sge i32 %24, 0
  br label %land.end.3

land.end.3:
  %26 = phi i1 [ false, %for.body ], [ %25, %land.rhs.3 ]
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = load i32, i32* %to.addr, align 4
  %28 = load i32, i32* %used.addr, align 4
  %29 = icmp slt i32 %27, %28
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %land.end.3 ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %from.addr, align 4
  %32 = trunc i64 %8 to i32
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end.2 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load i32, i32* %to.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = load i32, i32* %from.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = bitcast i8* %10 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %38
  %41 = load i8*, i8** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  %42 = bitcast i8* %10 to i8**
  %43 = getelementptr inbounds i8*, i8** %42, i64 %36
  store i8* %41, i8** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  %44 = load i32, i32* %to.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %46 = load i32, i32* %from.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 %60
  %65 = load i8*, i8** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !69
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.truncate$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items) #0 {
entry:
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %while.body, label %while.end

while.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = sub i64 %5, 1
  store i64 %6, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %6
  %11 = load i32, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactEntries$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #0 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %11 = load i32, i32* %from.addr, align 4
  %12 = load i32, i32* %used.addr, align 4
  %13 = icmp slt i32 %11, %12
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %from.addr, align 4
  %15 = trunc i64 %4 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %from.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %6 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %19
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %24 = load i32, i32* %to.addr, align 4
  %25 = icmp sge i32 %24, 0
  br label %land.end.3

land.end.3:
  %26 = phi i1 [ false, %for.body ], [ %25, %land.rhs.3 ]
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = load i32, i32* %to.addr, align 4
  %28 = load i32, i32* %used.addr, align 4
  %29 = icmp slt i32 %27, %28
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %land.end.3 ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %from.addr, align 4
  %32 = trunc i64 %8 to i32
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end.2 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load i32, i32* %to.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = load i32, i32* %from.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = bitcast i8* %10 to i32*
  %40 = getelementptr inbounds i32, i32* %39, i64 %38
  %41 = load i32, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %42 = bitcast i8* %10 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 %36
  store i32 %41, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  %44 = load i32, i32* %to.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %46 = load i32, i32* %from.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %60
  %65 = load i32, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !60
  br label %while.cond

while.end:
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind readnone "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #7 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #8 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #9 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!70, !71, !72, !73, !74}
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
!16 = !{!"i64", !6, i64 0}
!17 = !{!"Ints", !15, i64 0, !15, i64 4, !16, i64 8, !16, i64 16, !15, i64 24}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 4}
!20 = !{!17, !16, i64 8}
!21 = !{!17, !16, i64 16}
!22 = !{!17, !15, i64 24}
!23 = !{!"double", !6, i64 0}
!24 = !{!"Floats", !23, i64 0, !23, i64 8, !23, i64 16}
!25 = !{!24, !23, i64 0}
!26 = !{!24, !23, i64 8}
!27 = !{!24, !23, i64 16}
!28 = !{!"ptr", !6, i64 0}
!29 = !{!"Names", !28, i64 0, !28, i64 8, !28, i64 16, !28, i64 24, !28, i64 32, !28, i64 40}
!30 = !{!29, !28, i64 0}
!31 = !{!29, !28, i64 8}
!32 = !{!29, !28, i64 16}
!33 = !{!29, !28, i64 24}
!34 = !{!29, !28, i64 32}
!35 = !{!29, !28, i64 40}
!36 = !{!"Levels", !15, i64 0, !16, i64 8}
!37 = !{!36, !15, i64 0}
!38 = !{!36, !16, i64 8}
!39 = !{!"Evil", !28, i64 0}
!40 = !{!39, !28, i64 0}
!41 = !{!"Plain", !15, i64 0, !28, i64 8}
!42 = !{!41, !15, i64 0}
!43 = !{!41, !28, i64 8}
!44 = !{!"i1", !6, i64 0}
!45 = !{!"JsonDecoder", !28, i64 0, !15, i64 8, !15, i64 12, !15, i64 16, !15, i64 20, !44, i64 24, !44, i64 25, !15, i64 28, !28, i64 32}
!46 = !{!45, !15, i64 8}
!47 = !{!45, !15, i64 12}
!48 = !{!45, !15, i64 28}
!49 = !{!"Big", !28, i64 0}
!50 = !{!49, !28, i64 0}
!51 = !{!"Lists", !28, i64 0, !28, i64 8, !28, i64 16, !28, i64 24, !28, i64 32}
!52 = !{!51, !28, i64 0}
!53 = !{!51, !28, i64 8}
!54 = !{!51, !28, i64 16}
!55 = !{!51, !28, i64 24}
!56 = !{!51, !28, i64 32}
!57 = !{!"Map$str$i32", !15, i64 0, !28, i64 8, !15, i64 16, !15, i64 20, !28, i64 24, !28, i64 32, !28, i64 40, !15, i64 48}
!58 = !{!57, !15, i64 0}
!59 = !{!"element i32", !6, i64 0}
!60 = !{!59, !59, i64 0}
!61 = !{!57, !15, i64 16}
!62 = !{!57, !15, i64 20}
!63 = !{!57, !15, i64 48}
!64 = !{!57, !28, i64 8}
!65 = !{!57, !28, i64 24}
!66 = !{!57, !28, i64 32}
!67 = !{!57, !28, i64 40}
!68 = !{!"element ptr", !6, i64 0}
!69 = !{!68, !68, i64 0}
!70 = !{i32 8, !"cf-protection-branch", i32 1}
!71 = !{i32 8, !"cf-protection-return", i32 1}
!72 = !{i32 8, !"branch-target-enforcement", i32 1}
!73 = !{i32 8, !"sign-return-address", i32 1}
!74 = !{i32 4, !"probe-stack", !"inline-asm"}
