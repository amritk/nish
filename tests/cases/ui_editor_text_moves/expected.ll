%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Selection = type { i32, i32, i32 }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.Set$i32 = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c", on\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", back\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"letters of one to four bytes\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E6\BC\A2\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9D\92\B3\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"an accent on its own code point\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"e\CC\81\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"o\CC\82\CC\A3\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a skin tone\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\F0\9F\91\8D\F0\9F\8F\BD\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\91\8D\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a family of joiners\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"\F0\9F\91\A9\E2\80\8D\F0\9F\91\A9\E2\80\8D\F0\9F\91\A7\E2\80\8D\F0\9F\91\A6\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"\F0\9F\91\A9\E2\80\8D\F0\9F\92\BB\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a joiner after a skin tone\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"\F0\9F\91\A9\F0\9F\8F\BD\E2\80\8D\F0\9F\92\BB\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\F0\9F\91\A9\F0\9F\8F\BD\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"a variation selector\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E2\9D\A4\EF\B8\8F\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\E2\9D\A4\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"1\EF\B8\8F\E2\83\A3\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"2\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a joiner after a variation selector\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"\E2\9D\A4\EF\B8\8F\E2\80\8D\F0\9F\94\A5\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\94\A5\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a flag\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\F0\9F\87\AB\F0\9F\87\B7\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a row of flags\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\F0\9F\87\AF\F0\9F\87\B5\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"\F0\9F\87\AE\F0\9F\87\B3\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\87\AB\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a flag after half of one and a letter\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a flag of tags\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"\F0\9F\8F\B4\F3\A0\81\A7\F3\A0\81\A2\F3\A0\81\A5\F3\A0\81\BF\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a joiner between letters\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"a\E2\80\8D\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a joiner between a picture and a letter\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"\F0\9F\91\A9\E2\80\8D\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"marks of other scripts\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E0\A4\A8\E0\A4\BF\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E0\B8\81\E0\B8\B4\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\D8\A8\D9\8E\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E3\81\8B\E3\82\99\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"marks past the first block of a script\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D8\A8\E0\A3\B0\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D8\A8\E0\A3\8A\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E0\A4\95\E1\B3\90\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E0\A4\95\EA\A3\A0\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D0\B0\E2\B7\A0\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D0\B0\EA\99\B4\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D0\B0\EA\9A\9E\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\D0\B0\F0\9E\82\8F\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"\D7\95\EF\AC\9E\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\E0\A6\95\E1\B3\B7\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"CRLF\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\0D\0A\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a carriage return or a line feed alone\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0D\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a mark after a line break\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\CC\81\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"nothing is before the start\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor after the end\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a place inside a character counts as its start\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"let x1 = foo.bar()\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"on by word\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"3 6 8 12 13 16 18\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"back by word\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"16 13 12 9 7 4 0\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"ab \0D\0A\09 cd\0A\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a line break is one move on\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"2 3 5 9 10\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"and one back\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"9 7 5 3 0\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"n\C3\A9 \E6\BC\A2\E5\AD\97 _a\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"what is not ASCII is part of a word\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"3 10 13\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"back too\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"11 4 0\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a)\CC\81bc\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a mark stays with its character\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"1 4 6\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"back from the word after it\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"4 1 0\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"=)\CC\81=\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a mark does not end a run of punctuation\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"5\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a \CC\81b\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"nor is one over a blank a word\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"1 5\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"4 0\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"nothing to go over\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"one\0D\0Atwo\0Athree\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"to the start of a line\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"to its end\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"which is before CRLF\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"to the start of the text\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"up from the first line\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"down from the last\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"left at the start\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"right at the end\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"right over CRLF\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"left over CRLF\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"a cursor past the end counts as at it\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a column counts visible characters\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"x\0A\F0\9F\91\8D\F0\9F\8F\BDe\CC\81z\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and is found by them\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"in a short line it is the end\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a0\0Ab1\0Ac2\0Ad3\0Ae4\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"down by the page\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"6 12 14\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"up by the page\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"8 2 0\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"a page past the end keeps the column\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"abc\0Adef\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and one past the start\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a page of no lines is one\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"one longer than the text goes to its last line\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"or its first\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"abcdef\0Axy\0A\0A\F0\9F\91\8D\F0\9F\8F\BDbcdef\0Alonger line\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"down to a short line is its end\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and to an empty one\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"the column comes back, by characters\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and after a page\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a move along the line sets another\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"one two\0Athree\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"extending keeps the anchor\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"down too\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"left goes to the start of it\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"right goes to the end of it\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"extending goes on from the head\00" }, align 8
@.str.141 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"any other move leaves nothing selected\00" }, align 8
@.str.142 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"l\00" }, align 8
@.str.143 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"t\00" }, align 8
@.str.144 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"=\00" }, align 8
@.str.145 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\22\00" }, align 8
@.str.146 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\09\00" }, align 8
@.str.147 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"(\00" }, align 8
@.str.148 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c")\CC\81\00" }, align 8
@.str.149 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@.str.150 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.151 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.152 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"there are places inside the visible characters\00" }, align 8
@.str.153 = private unnamed_addr constant { i64, [52 x i8] } { i64 51, [52 x i8] c"every move from every visible character ends at one\00" }, align 8
@.str.154 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"every move from every code point ends at one\00" }, align 8
@.str.155 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and allocates nothing\00" }, align 8
@.str.156 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"ui editor text moves\00" }, align 8
@nish_int_hash_key = linkonce_odr global [2 x i64] zeroinitializer, align 8
@.str.157 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"Map: the system's entropy source failed\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.int.hash.seed, i8* null }]
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare i32 @getentropy(i8* noundef, i64 noundef)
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
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #4
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #4
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #4
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.TextBuffer.length(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #4
declare noundef i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #4
declare noundef i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextBuffer.boundary(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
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
declare noundef zeroext i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #4
declare noundef zeroext i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #4
declare noundef zeroext i1 @nish.TextBuffer.undo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuffer.redo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.held(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.gapSize(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #4
declare noundef i32 @nish.TextBuffer.fromEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.TextBuffer.isRange(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #3
declare { i1, i32, i32 } @nish.TextBuffer.refusal(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuffer.cut(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare noundef i32 @nish.columnOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare void @nish.moveSelection(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i1 noundef zeroext, i32 noundef) #0
declare noundef i32 @nish.nextChar(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.offsetAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #3
declare noundef i32 @nish.prevChar(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1

define internal void @nish.int.hash.seed() nounwind {
entry:
  %k = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %got = call i32 @getentropy(i8* bitcast ([2 x i64]* @nish_int_hash_key to i8*), i64 16)
  %failed = icmp ne i32 %got, 0
  br i1 %failed, label %fail, label %mark
fail:
  call void @nish_panic(i8* bitcast ({ i64, [40 x i8] }* @.str.157 to i8*))
  unreachable
mark:
  %r0 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %r0.s1 = lshr i64 %r0, 30
  %r0.x1 = xor i64 %r0, %r0.s1
  %r0.m1 = mul i64 %r0.x1, -4658895280553007687
  %r0.s2 = lshr i64 %r0.m1, 27
  %r0.x2 = xor i64 %r0.m1, %r0.s2
  %r0.m2 = mul i64 %r0.x2, -7723592293110705685
  %r0.s3 = lshr i64 %r0.m2, 31
  %r0.x3 = xor i64 %r0.m2, %r0.s3
  store i64 %r0.x3, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %r1 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %r1.s1 = lshr i64 %r1, 30
  %r1.x1 = xor i64 %r1, %r1.s1
  %r1.m1 = mul i64 %r1.x1, -4658895280553007687
  %r1.s2 = lshr i64 %r1.m1, 27
  %r1.x2 = xor i64 %r1.m1, %r1.s2
  %r1.m2 = mul i64 %r1.x2, -7723592293110705685
  %r1.s3 = lshr i64 %r1.m2, 31
  %r1.x3 = xor i64 %r1.m2, %r1.s3
  store i64 %r1.x3, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %w = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %set = or i64 %w, 1
  store i64 %set, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  br label %done
done:
  ret void
}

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

define internal void @checkPieces(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, i8* noundef nonnull noalias readonly align 8 nocapture %name, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %pieces) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %isOn.addr = alloca i1, align 1
  %isBack.addr = alloca i1, align 1
  %at.addr = alloca i32, align 4
  %piece.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %end.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %pieces, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %3 = load i64, i64* %2, align 8
  %4 = sub i64 %1, 1
  %5 = mul i64 %3, %4
  %6 = icmp eq i64 %1, 0
  %7 = select i1 %6, i64 0, i64 %5
  store i64 %7, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %8 = load i64, i64* %join.at, align 8
  %9 = icmp ult i64 %8, %1
  br i1 %9, label %join.sum.body, label %join.copy

join.sum.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %pieces, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %8
  %14 = load i8*, i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %15 = load i64, i64* %join.total, align 8
  %16 = bitcast i8* %14 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = add i64 %15, %17
  store i64 %18, i64* %join.total, align 8
  %19 = add i64 %8, 1
  store i64 %19, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %20 = load i64, i64* %join.total, align 8
  %21 = icmp ugt i64 %20, 2147483647
  %22 = add i64 %20, 9
  %23 = select i1 %21, i64 4611686018427387904, i64 %22
  %24 = call i8* @nish_alloc_struct(i64 %23)
  %25 = bitcast i8* %24 to i64*
  store i64 %20, i64* %25, align 8
  %26 = getelementptr inbounds i8, i8* %24, i64 8
  store i8* %26, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %27 = load i64, i64* %join.at, align 8
  %28 = icmp ult i64 %27, %1
  br i1 %28, label %join.part, label %join.end

join.part:
  %29 = load i8*, i8** %join.p, align 8
  %30 = icmp eq i64 %27, 0
  %31 = select i1 %30, i64 0, i64 %3
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %29, i8* %32, i64 %31, i1 false)
  %33 = getelementptr inbounds i8, i8* %29, i64 %31
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %pieces, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %27
  %38 = load i8*, i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = getelementptr inbounds i8, i8* %38, i64 8
  %42 = icmp eq i64 %40, 1
  br i1 %42, label %join.byte, label %join.bulk

join.byte:
  %43 = load i8, i8* %41, align 1
  store i8 %43, i8* %33, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %33, i8* %41, i64 %40, i1 false)
  br label %join.next

join.next:
  %44 = getelementptr inbounds i8, i8* %33, i64 %40
  store i8* %44, i8** %join.p, align 8
  %45 = add i64 %27, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %46 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %46, align 1
  %47 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %24)
  store %struct.TextBuffer* %47, %struct.TextBuffer** %buffer.addr, align 8
  store i1 true, i1* %isOn.addr, align 1
  store i1 true, i1* %isBack.addr, align 1
  store i32 0, i32* %at.addr, align 4
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %48 = load i64, i64* %forof.idx, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %pieces, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp ult i64 %48, %50
  br i1 %51, label %forof.body, label %forof.end

forof.body:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %pieces, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = bitcast i8* %53 to i8**
  %55 = getelementptr inbounds i8*, i8** %54, i64 %48
  %56 = load i8*, i8** %55, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %56, i8** %piece.addr, align 8
  %57 = load i32, i32* %at.addr, align 4
  %58 = load i8*, i8** %piece.addr, align 8
  %59 = bitcast i8* %58 to i64*
  %60 = load i64, i64* %59, align 8
  %61 = trunc i64 %60 to i32
  %62 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %57, i32 %61)
  %63 = extractvalue { i32, i1 } %62, 0
  %64 = extractvalue { i32, i1 } %62, 1
  br i1 %64, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %63, i32* %end.addr, align 4
  %65 = load i1, i1* %isOn.addr, align 1
  br i1 %65, label %land.rhs, label %land.end

land.rhs:
  %66 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %67 = load i32, i32* %at.addr, align 4
  %68 = call i32 @nish.nextChar(%struct.TextBuffer* %66, i32 %67)
  %69 = load i32, i32* %end.addr, align 4
  %70 = icmp eq i32 %68, %69
  br label %land.end

land.end:
  %71 = phi i1 [ false, %ovf.ok ], [ %70, %land.rhs ]
  store i1 %71, i1* %isOn.addr, align 1
  %72 = load i1, i1* %isBack.addr, align 1
  br i1 %72, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %73 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %74 = load i32, i32* %end.addr, align 4
  %75 = call i32 @nish.prevChar(%struct.TextBuffer* %73, i32 %74)
  %76 = load i32, i32* %at.addr, align 4
  %77 = icmp eq i32 %75, %76
  br label %land.end.1

land.end.1:
  %78 = phi i1 [ false, %land.end ], [ %77, %land.rhs.1 ]
  store i1 %78, i1* %isBack.addr, align 1
  %79 = load i32, i32* %end.addr, align 4
  store i32 %79, i32* %at.addr, align 4
  br label %forof.inc

forof.inc:
  %80 = load i64, i64* %forof.idx, align 8
  %81 = add i64 %80, 1
  store i64 %81, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %82 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %83 = load i1, i1* %isOn.addr, align 1
  %84 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %82, i1 %83)
  %85 = call i8* @nish_str_concat(i8* %name, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %86 = load i1, i1* %isBack.addr, align 1
  %87 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %85, i1 %86)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkCharacters(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i8*], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x i8*], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [4 x i8*], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i8*], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [4 x i8*], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [2 x i8*], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [3 x i8*], align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [4 x i8*], align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [3 x i8*], align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [2 x i8*], align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [2 x i8*], align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [2 x i8*], align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [4 x i8*], align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [10 x i8*], align 8
  %arr.hdr.15 = alloca %struct.nish_array, align 8
  %arr.data.15 = alloca [4 x i8*], align 8
  %arr.hdr.16 = alloca %struct.nish_array, align 8
  %arr.data.16 = alloca [6 x i8*], align 8
  %arr.hdr.17 = alloca %struct.nish_array, align 8
  %arr.data.17 = alloca [6 x i8*], align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [5 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.7 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.4 to i8*), %struct.nish_array* %arr.hdr)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = bitcast [4 x i8*]* %arr.data.1 to i8*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %12 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = getelementptr inbounds i8*, i8** %14, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.12 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = getelementptr inbounds i8*, i8** %14, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.13 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = getelementptr inbounds i8*, i8** %14, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.10 to i8*), %struct.nish_array* %arr.hdr.1)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 4, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 4, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %21 = bitcast [4 x i8*]* %arr.data.2 to i8*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %21 to i8**
  %24 = getelementptr inbounds i8*, i8** %23, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = getelementptr inbounds i8*, i8** %23, i64 1
  store i8* bitcast ({ i64, [9 x i8] }* @.str.16 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = getelementptr inbounds i8*, i8** %23, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %27 = getelementptr inbounds i8*, i8** %23, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.15 to i8*), %struct.nish_array* %arr.hdr.2)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 4, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 4, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %30 = bitcast [4 x i8*]* %arr.data.3 to i8*
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %30, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %30 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = getelementptr inbounds i8*, i8** %32, i64 1
  store i8* bitcast ({ i64, [26 x i8] }* @.str.20 to i8*), i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = getelementptr inbounds i8*, i8** %32, i64 2
  store i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = getelementptr inbounds i8*, i8** %32, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.19 to i8*), %struct.nish_array* %arr.hdr.3)
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %39 = bitcast [2 x i8*]* %arr.data.4 to i8*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %39, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %39 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 0
  store i8* bitcast ({ i64, [16 x i8] }* @.str.23 to i8*), i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %43 = getelementptr inbounds i8*, i8** %41, i64 1
  store i8* bitcast ({ i64, [9 x i8] }* @.str.24 to i8*), i8** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.22 to i8*), %struct.nish_array* %arr.hdr.4)
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 4, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 4, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %46 = bitcast [4 x i8*]* %arr.data.5 to i8*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = bitcast i8* %46 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.26 to i8*), i8** %49, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %50 = getelementptr inbounds i8*, i8** %48, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.27 to i8*), i8** %50, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %51 = getelementptr inbounds i8*, i8** %48, i64 2
  store i8* bitcast ({ i64, [8 x i8] }* @.str.28 to i8*), i8** %51, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %52 = getelementptr inbounds i8*, i8** %48, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.29 to i8*), i8** %52, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.25 to i8*), %struct.nish_array* %arr.hdr.5)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %55 = bitcast [2 x i8*]* %arr.data.6 to i8*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = bitcast i8* %55 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 0
  store i8* bitcast ({ i64, [14 x i8] }* @.str.31 to i8*), i8** %58, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = getelementptr inbounds i8*, i8** %57, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.32 to i8*), i8** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.30 to i8*), %struct.nish_array* %arr.hdr.6)
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 3, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 3, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %62 = bitcast [3 x i8*]* %arr.data.7 to i8*
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %62, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %64 = bitcast i8* %62 to i8**
  %65 = getelementptr inbounds i8*, i8** %64, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %65, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %66 = getelementptr inbounds i8*, i8** %64, i64 1
  store i8* bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %67 = getelementptr inbounds i8*, i8** %64, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %67, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.33 to i8*), %struct.nish_array* %arr.hdr.7)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 4, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 4, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %70 = bitcast [4 x i8*]* %arr.data.8 to i8*
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %70, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %70 to i8**
  %73 = getelementptr inbounds i8*, i8** %72, i64 0
  store i8* bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), i8** %73, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %74 = getelementptr inbounds i8*, i8** %72, i64 1
  store i8* bitcast ({ i64, [9 x i8] }* @.str.36 to i8*), i8** %74, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %75 = getelementptr inbounds i8*, i8** %72, i64 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.37 to i8*), i8** %75, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %76 = getelementptr inbounds i8*, i8** %72, i64 3
  store i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i8** %76, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.35 to i8*), %struct.nish_array* %arr.hdr.8)
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 3, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 3, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %79 = bitcast [3 x i8*]* %arr.data.9 to i8*
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %79, i8** %80, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %81 = bitcast i8* %79 to i8**
  %82 = getelementptr inbounds i8*, i8** %81, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*), i8** %82, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = getelementptr inbounds i8*, i8** %81, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %83, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %84 = getelementptr inbounds i8*, i8** %81, i64 2
  store i8* bitcast ({ i64, [9 x i8] }* @.str.36 to i8*), i8** %84, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.39 to i8*), %struct.nish_array* %arr.hdr.9)
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %87 = bitcast [2 x i8*]* %arr.data.10 to i8*
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %87, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %89 = bitcast i8* %87 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 0
  store i8* bitcast ({ i64, [21 x i8] }* @.str.41 to i8*), i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %91 = getelementptr inbounds i8*, i8** %89, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %91, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.40 to i8*), %struct.nish_array* %arr.hdr.10)
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 2, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 2, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %94 = bitcast [2 x i8*]* %arr.data.11 to i8*
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %94, i8** %95, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %96 = bitcast i8* %94 to i8**
  %97 = getelementptr inbounds i8*, i8** %96, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.43 to i8*), i8** %97, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %98 = getelementptr inbounds i8*, i8** %96, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %98, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.42 to i8*), %struct.nish_array* %arr.hdr.11)
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 2, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 2, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %101 = bitcast [2 x i8*]* %arr.data.12 to i8*
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %101, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast i8* %101 to i8**
  %104 = getelementptr inbounds i8*, i8** %103, i64 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.45 to i8*), i8** %104, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %105 = getelementptr inbounds i8*, i8** %103, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %105, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.44 to i8*), %struct.nish_array* %arr.hdr.12)
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 4, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 4, i64* %107, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %108 = bitcast [4 x i8*]* %arr.data.13 to i8*
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %108, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %110 = bitcast i8* %108 to i8**
  %111 = getelementptr inbounds i8*, i8** %110, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.47 to i8*), i8** %111, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %112 = getelementptr inbounds i8*, i8** %110, i64 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.48 to i8*), i8** %112, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %113 = getelementptr inbounds i8*, i8** %110, i64 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.49 to i8*), i8** %113, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %114 = getelementptr inbounds i8*, i8** %110, i64 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.50 to i8*), i8** %114, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.46 to i8*), %struct.nish_array* %arr.hdr.13)
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 10, i64* %115, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 10, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %117 = bitcast [10 x i8*]* %arr.data.14 to i8*
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %117, i8** %118, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %119 = bitcast i8* %117 to i8**
  %120 = getelementptr inbounds i8*, i8** %119, i64 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.52 to i8*), i8** %120, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %121 = getelementptr inbounds i8*, i8** %119, i64 1
  store i8* bitcast ({ i64, [6 x i8] }* @.str.53 to i8*), i8** %121, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %122 = getelementptr inbounds i8*, i8** %119, i64 2
  store i8* bitcast ({ i64, [7 x i8] }* @.str.54 to i8*), i8** %122, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %123 = getelementptr inbounds i8*, i8** %119, i64 3
  store i8* bitcast ({ i64, [7 x i8] }* @.str.55 to i8*), i8** %123, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %124 = getelementptr inbounds i8*, i8** %119, i64 4
  store i8* bitcast ({ i64, [6 x i8] }* @.str.56 to i8*), i8** %124, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %125 = getelementptr inbounds i8*, i8** %119, i64 5
  store i8* bitcast ({ i64, [6 x i8] }* @.str.57 to i8*), i8** %125, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %126 = getelementptr inbounds i8*, i8** %119, i64 6
  store i8* bitcast ({ i64, [6 x i8] }* @.str.58 to i8*), i8** %126, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %127 = getelementptr inbounds i8*, i8** %119, i64 7
  store i8* bitcast ({ i64, [7 x i8] }* @.str.59 to i8*), i8** %127, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %128 = getelementptr inbounds i8*, i8** %119, i64 8
  store i8* bitcast ({ i64, [6 x i8] }* @.str.60 to i8*), i8** %128, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %129 = getelementptr inbounds i8*, i8** %119, i64 9
  store i8* bitcast ({ i64, [7 x i8] }* @.str.61 to i8*), i8** %129, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.51 to i8*), %struct.nish_array* %arr.hdr.14)
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 0
  store i64 4, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 1
  store i64 4, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %132 = bitcast [4 x i8*]* %arr.data.15 to i8*
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.15, i64 0, i32 2
  store i8* %132, i8** %133, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %134 = bitcast i8* %132 to i8**
  %135 = getelementptr inbounds i8*, i8** %134, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %135, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %136 = getelementptr inbounds i8*, i8** %134, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.63 to i8*), i8** %136, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %137 = getelementptr inbounds i8*, i8** %134, i64 2
  store i8* bitcast ({ i64, [3 x i8] }* @.str.63 to i8*), i8** %137, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %138 = getelementptr inbounds i8*, i8** %134, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %138, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.62 to i8*), %struct.nish_array* %arr.hdr.15)
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 0
  store i64 6, i64* %139, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 1
  store i64 6, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %141 = bitcast [6 x i8*]* %arr.data.16 to i8*
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.16, i64 0, i32 2
  store i8* %141, i8** %142, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %143 = bitcast i8* %141 to i8**
  %144 = getelementptr inbounds i8*, i8** %143, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8** %144, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %145 = getelementptr inbounds i8*, i8** %143, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8** %145, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %146 = getelementptr inbounds i8*, i8** %143, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %146, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %147 = getelementptr inbounds i8*, i8** %143, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*), i8** %147, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %148 = getelementptr inbounds i8*, i8** %143, i64 4
  store i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*), i8** %148, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %149 = getelementptr inbounds i8*, i8** %143, i64 5
  store i8* bitcast ({ i64, [2 x i8] }* @.str.65 to i8*), i8** %149, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.64 to i8*), %struct.nish_array* %arr.hdr.16)
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 0
  store i64 6, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 1
  store i64 6, i64* %151, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %152 = bitcast [6 x i8*]* %arr.data.17 to i8*
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.17, i64 0, i32 2
  store i8* %152, i8** %153, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %154 = bitcast i8* %152 to i8**
  %155 = getelementptr inbounds i8*, i8** %154, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %155, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %156 = getelementptr inbounds i8*, i8** %154, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.63 to i8*), i8** %156, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %157 = getelementptr inbounds i8*, i8** %154, i64 2
  store i8* bitcast ({ i64, [3 x i8] }* @.str.68 to i8*), i8** %157, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %158 = getelementptr inbounds i8*, i8** %154, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*), i8** %158, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %159 = getelementptr inbounds i8*, i8** %154, i64 4
  store i8* bitcast ({ i64, [3 x i8] }* @.str.68 to i8*), i8** %159, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %160 = getelementptr inbounds i8*, i8** %154, i64 5
  store i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  call void @checkPieces(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.67 to i8*), %struct.nish_array* %arr.hdr.17)
  %161 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  store %struct.TextBuffer* %161, %struct.TextBuffer** %buffer.addr, align 8
  %162 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %163 = call i32 @nish.prevChar(%struct.TextBuffer* %162, i32 0)
  %164 = icmp eq i32 %163, 0
  br i1 %164, label %land.rhs, label %land.end

land.rhs:
  %165 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %166 = call i32 @nish.prevChar(%struct.TextBuffer* %165, i32 -5)
  %167 = icmp eq i32 %166, 0
  br label %land.end

land.end:
  %168 = phi i1 [ false, %entry ], [ %167, %land.rhs ]
  %169 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.69 to i8*), i1 %168)
  %170 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %171 = call i32 @nish.nextChar(%struct.TextBuffer* %170, i32 2)
  %172 = icmp eq i32 %171, 2
  br i1 %172, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %173 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %174 = call i32 @nish.nextChar(%struct.TextBuffer* %173, i32 99)
  %175 = icmp eq i32 %174, 2
  br label %land.end.1

land.end.1:
  %176 = phi i1 [ false, %land.end ], [ %175, %land.rhs.1 ]
  %177 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.70 to i8*), i1 %176)
  %178 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %179 = call i32 @nish.nextChar(%struct.TextBuffer* %178, i32 1)
  %180 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.71 to i8*), i32 %179, i32 2)
  ret void
}

define internal noundef nonnull align 8 i8* @walk(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, i32 noundef %move) #0 {
entry:
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isBack.addr = alloca i1, align 1
  %end.addr = alloca i32, align 4
  %places.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !17
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %1, align 4, !tbaa !18
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %2, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %3 = icmp eq i32 %move, 2
  br i1 %3, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %4 = icmp eq i32 %move, 0
  br label %lor.end.2

lor.end.2:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs.2 ]
  br i1 %5, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %6 = icmp eq i32 %move, 6
  br label %lor.end.1

lor.end.1:
  %7 = phi i1 [ true, %lor.end.2 ], [ %6, %lor.rhs.1 ]
  br i1 %7, label %lor.end, label %lor.rhs

lor.rhs:
  %8 = icmp eq i32 %move, 8
  br label %lor.end

lor.end:
  %9 = phi i1 [ true, %lor.end.1 ], [ %8, %lor.rhs ]
  store i1 %9, i1* %isBack.addr, align 1
  %10 = load i1, i1* %isBack.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  br label %cond.end

cond.end:
  %12 = phi i32 [ 0, %cond.true ], [ %11, %cond.false ]
  store i32 %12, i32* %end.addr, align 4
  %13 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %14 = load i1, i1* %isBack.addr, align 1
  br i1 %14, label %cond.true.1, label %cond.false.1

cond.true.1:
  %15 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %16 = phi i32 [ %15, %cond.true.1 ], [ 0, %cond.false.1 ]
  call void @nish.Selection.place(%struct.Selection* %13, i32 %16)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %places.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, 40
  br i1 %21, label %land.rhs, label %land.end

land.rhs:
  %22 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %23 = getelementptr inbounds %struct.Selection, %struct.Selection* %22, i32 0, i32 1
  %24 = load i32, i32* %23, align 4, !tbaa !18
  %25 = load i32, i32* %end.addr, align 4
  %26 = icmp ne i32 %24, %25
  br label %land.end

land.end:
  %27 = phi i1 [ false, %for.cond ], [ %26, %land.rhs ]
  br i1 %27, label %for.body, label %for.end

for.body:
  %28 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %buffer, %struct.Selection* %28, i32 %move, i1 false, i32 2)
  %29 = load %struct.nish_array*, %struct.nish_array** %places.addr, align 8
  %30 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %31 = getelementptr inbounds %struct.Selection, %struct.Selection* %30, i32 0, i32 1
  %32 = load i32, i32* %31, align 4, !tbaa !18
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %29, i64 8)
  br label %push.store

push.store:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %35
  store i8* %33, i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  br label %for.inc

for.inc:
  %45 = load i32, i32* %i.addr, align 4
  %46 = add nsw i32 %45, 1
  store i32 %46, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %47 = load %struct.nish_array*, %struct.nish_array** %places.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*) to i64*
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
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast i8* %59 to i8**
  %61 = getelementptr inbounds i8*, i8** %60, i64 %56
  %62 = load i8*, i8** %61, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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
  %80 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %80, i64 %79, i1 false)
  %81 = getelementptr inbounds i8, i8* %77, i64 %79
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %84 = bitcast i8* %83 to i8**
  %85 = getelementptr inbounds i8*, i8** %84, i64 %75
  %86 = load i8*, i8** %85, align 8, !alias.scope !4, !noalias !3, !tbaa !13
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
  ret i8* %72
}

define internal void @checkWords(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %code.addr = alloca %struct.TextBuffer*, align 8
  %lines.addr = alloca %struct.TextBuffer*, align 8
  %wide.addr = alloca %struct.TextBuffer*, align 8
  %marked.addr = alloca %struct.TextBuffer*, align 8
  %row.addr = alloca %struct.TextBuffer*, align 8
  %gap.addr = alloca %struct.TextBuffer*, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.73 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %code.addr, align 8
  %1 = load %struct.TextBuffer*, %struct.TextBuffer** %code.addr, align 8
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @walk(%struct.TextBuffer* %1, i32 3)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.74 to i8*), i8* %4, i8* bitcast ({ i64, [18 x i8] }* @.str.75 to i8*))
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %code.addr, align 8
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @walk(%struct.TextBuffer* %6, i32 2)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.76 to i8*), i8* %9, i8* bitcast ({ i64, [17 x i8] }* @.str.77 to i8*))
  %11 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.78 to i8*))
  store %struct.TextBuffer* %11, %struct.TextBuffer** %lines.addr, align 8
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @walk(%struct.TextBuffer* %12, i32 3)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.79 to i8*), i8* %15, i8* bitcast ({ i64, [11 x i8] }* @.str.80 to i8*))
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @walk(%struct.TextBuffer* %17, i32 2)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.81 to i8*), i8* %20, i8* bitcast ({ i64, [10 x i8] }* @.str.82 to i8*))
  %22 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.83 to i8*))
  store %struct.TextBuffer* %22, %struct.TextBuffer** %wide.addr, align 8
  %23 = load %struct.TextBuffer*, %struct.TextBuffer** %wide.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @walk(%struct.TextBuffer* %23, i32 3)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.84 to i8*), i8* %26, i8* bitcast ({ i64, [8 x i8] }* @.str.85 to i8*))
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %wide.addr, align 8
  %29 = call i64 @nish_arena_mark()
  %30 = call i8* @walk(%struct.TextBuffer* %28, i32 2)
  %31 = call i8* @nish_arena_keep(i64 %29, i8* %30)
  %32 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.86 to i8*), i8* %31, i8* bitcast ({ i64, [7 x i8] }* @.str.87 to i8*))
  %33 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.88 to i8*))
  store %struct.TextBuffer* %33, %struct.TextBuffer** %marked.addr, align 8
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %marked.addr, align 8
  %35 = call i64 @nish_arena_mark()
  %36 = call i8* @walk(%struct.TextBuffer* %34, i32 3)
  %37 = call i8* @nish_arena_keep(i64 %35, i8* %36)
  %38 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.89 to i8*), i8* %37, i8* bitcast ({ i64, [6 x i8] }* @.str.90 to i8*))
  %39 = load %struct.TextBuffer*, %struct.TextBuffer** %marked.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @walk(%struct.TextBuffer* %39, i32 2)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i8* %42, i8* bitcast ({ i64, [6 x i8] }* @.str.92 to i8*))
  %44 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.93 to i8*))
  store %struct.TextBuffer* %44, %struct.TextBuffer** %row.addr, align 8
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %row.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @walk(%struct.TextBuffer* %45, i32 3)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.94 to i8*), i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.95 to i8*))
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %row.addr, align 8
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @walk(%struct.TextBuffer* %50, i32 2)
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  %54 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.86 to i8*), i8* %53, i8* bitcast ({ i64, [2 x i8] }* @.str.96 to i8*))
  %55 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.97 to i8*))
  store %struct.TextBuffer* %55, %struct.TextBuffer** %gap.addr, align 8
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %gap.addr, align 8
  %57 = call i64 @nish_arena_mark()
  %58 = call i8* @walk(%struct.TextBuffer* %56, i32 3)
  %59 = call i8* @nish_arena_keep(i64 %57, i8* %58)
  %60 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.98 to i8*), i8* %59, i8* bitcast ({ i64, [4 x i8] }* @.str.99 to i8*))
  %61 = load %struct.TextBuffer*, %struct.TextBuffer** %gap.addr, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @walk(%struct.TextBuffer* %61, i32 2)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.86 to i8*), i8* %64, i8* bitcast ({ i64, [4 x i8] }* @.str.100 to i8*))
  %66 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*))
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @walk(%struct.TextBuffer* %66, i32 3)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  %70 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.101 to i8*), i8* %69, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*))
  ret void
}

define internal noundef i32 @moved(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, i32 noundef %from, i32 noundef %move) #0 {
entry:
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !17
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %1, align 4, !tbaa !18
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %2, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %3 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %3, i32 %from)
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %buffer, %struct.Selection* %4, i32 %move, i1 false, i32 2)
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %6 = getelementptr inbounds %struct.Selection, %struct.Selection* %5, i32 0, i32 1
  %7 = load i32, i32* %6, align 4, !tbaa !18
  ret i32 %7
}

define internal void @checkLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.102 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %2 = call i32 @moved(%struct.TextBuffer* %1, i32 7, i32 4)
  %3 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.103 to i8*), i32 %2, i32 5)
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = call i32 @moved(%struct.TextBuffer* %4, i32 5, i32 5)
  %6 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.104 to i8*), i32 %5, i32 8)
  %7 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %8 = call i32 @moved(%struct.TextBuffer* %7, i32 0, i32 5)
  %9 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.105 to i8*), i32 %8, i32 3)
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = call i32 @moved(%struct.TextBuffer* %10, i32 7, i32 10)
  %12 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.106 to i8*), i32 %11, i32 0)
  %13 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %14 = call i32 @moved(%struct.TextBuffer* %13, i32 7, i32 11)
  %15 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.104 to i8*), i32 %14, i32 14)
  %16 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %17 = call i32 @moved(%struct.TextBuffer* %16, i32 2, i32 6)
  %18 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.107 to i8*), i32 %17, i32 0)
  %19 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %20 = call i32 @moved(%struct.TextBuffer* %19, i32 10, i32 7)
  %21 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.108 to i8*), i32 %20, i32 14)
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %23 = call i32 @moved(%struct.TextBuffer* %22, i32 0, i32 0)
  %24 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.109 to i8*), i32 %23, i32 0)
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call i32 @moved(%struct.TextBuffer* %25, i32 14, i32 1)
  %27 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.110 to i8*), i32 %26, i32 14)
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = call i32 @moved(%struct.TextBuffer* %28, i32 3, i32 1)
  %30 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.111 to i8*), i32 %29, i32 5)
  %31 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %32 = call i32 @moved(%struct.TextBuffer* %31, i32 5, i32 0)
  %33 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.112 to i8*), i32 %32, i32 3)
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %35 = call i32 @moved(%struct.TextBuffer* %34, i32 99, i32 0)
  %36 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.113 to i8*), i32 %35, i32 13)
  %37 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.115 to i8*))
  %38 = call i32 @nish.columnOf(%struct.TextBuffer* %37, i32 13)
  %39 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.114 to i8*), i32 %38, i32 2)
  %40 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.115 to i8*))
  %41 = call i32 @nish.offsetAt(%struct.TextBuffer* %40, i32 1, i32 2)
  %42 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.116 to i8*), i32 %41, i32 13)
  %43 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %44 = call i32 @nish.offsetAt(%struct.TextBuffer* %43, i32 0, i32 50)
  %45 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.117 to i8*), i32 %44, i32 3)
  ret void
}

define internal void @checkPages(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.118 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @walk(%struct.TextBuffer* %1, i32 9)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.119 to i8*), i8* %4, i8* bitcast ({ i64, [8 x i8] }* @.str.120 to i8*))
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @walk(%struct.TextBuffer* %6, i32 8)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  %10 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.121 to i8*), i8* %9, i8* bitcast ({ i64, [6 x i8] }* @.str.122 to i8*))
  %11 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.124 to i8*))
  %12 = call i32 @moved(%struct.TextBuffer* %11, i32 1, i32 9)
  %13 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.123 to i8*), i32 %12, i32 5)
  %14 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.124 to i8*))
  %15 = call i32 @moved(%struct.TextBuffer* %14, i32 5, i32 8)
  %16 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.125 to i8*), i32 %15, i32 1)
  %17 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %17, align 4, !tbaa !17
  %18 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %18, align 4, !tbaa !18
  %19 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %19, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %20, %struct.Selection* %21, i32 9, i1 false, i32 0)
  %22 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %23 = getelementptr inbounds %struct.Selection, %struct.Selection* %22, i32 0, i32 1
  %24 = load i32, i32* %23, align 4, !tbaa !18
  %25 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.126 to i8*), i32 %24, i32 3)
  %26 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %27 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %26, %struct.Selection* %27, i32 9, i1 false, i32 2147483647)
  %28 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %29 = getelementptr inbounds %struct.Selection, %struct.Selection* %28, i32 0, i32 1
  %30 = load i32, i32* %29, align 4, !tbaa !18
  %31 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.127 to i8*), i32 %30, i32 12)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %32, %struct.Selection* %33, i32 8, i1 false, i32 2147483647)
  %34 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %35 = getelementptr inbounds %struct.Selection, %struct.Selection* %34, i32 0, i32 1
  %36 = load i32, i32* %35, align 4, !tbaa !18
  %37 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.128 to i8*), i32 %36, i32 0)
  ret void
}

define internal void @checkGoal(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.129 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %4, i32 5)
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %5, %struct.Selection* %6, i32 7, i1 false, i32 2)
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %8 = getelementptr inbounds %struct.Selection, %struct.Selection* %7, i32 0, i32 1
  %9 = load i32, i32* %8, align 4, !tbaa !18
  %10 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.130 to i8*), i32 %9, i32 9)
  %11 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %12 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %11, %struct.Selection* %12, i32 7, i1 false, i32 2)
  %13 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %14 = getelementptr inbounds %struct.Selection, %struct.Selection* %13, i32 0, i32 1
  %15 = load i32, i32* %14, align 4, !tbaa !18
  %16 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.131 to i8*), i32 %15, i32 10)
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %18 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %17, %struct.Selection* %18, i32 7, i1 false, i32 2)
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %20 = getelementptr inbounds %struct.Selection, %struct.Selection* %19, i32 0, i32 1
  %21 = load i32, i32* %20, align 4, !tbaa !18
  %22 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.132 to i8*), i32 %21, i32 23)
  %23 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %24 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %23, %struct.Selection* %24, i32 8, i1 false, i32 3)
  %25 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %26 = getelementptr inbounds %struct.Selection, %struct.Selection* %25, i32 0, i32 1
  %27 = load i32, i32* %26, align 4, !tbaa !18
  %28 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.133 to i8*), i32 %27, i32 5)
  %29 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %30 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %29, %struct.Selection* %30, i32 7, i1 false, i32 2)
  %31 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %32 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %31, %struct.Selection* %32, i32 0, i1 false, i32 2)
  %33 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %34 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %33, %struct.Selection* %34, i32 6, i1 false, i32 2)
  %35 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %36 = getelementptr inbounds %struct.Selection, %struct.Selection* %35, i32 0, i32 1
  %37 = load i32, i32* %36, align 4, !tbaa !18
  %38 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.134 to i8*), i32 %37, i32 1)
  ret void
}

define internal void @checkSelecting(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.135 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %4, i32 4)
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %5, %struct.Selection* %6, i32 3, i1 true, i32 2)
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %8 = getelementptr inbounds %struct.Selection, %struct.Selection* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !17
  %10 = icmp eq i32 %9, 4
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %12 = getelementptr inbounds %struct.Selection, %struct.Selection* %11, i32 0, i32 1
  %13 = load i32, i32* %12, align 4, !tbaa !18
  %14 = icmp eq i32 %13, 7
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.136 to i8*), i1 %15)
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %18 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %17, %struct.Selection* %18, i32 7, i1 true, i32 2)
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %20 = getelementptr inbounds %struct.Selection, %struct.Selection* %19, i32 0, i32 0
  %21 = load i32, i32* %20, align 4, !tbaa !17
  %22 = icmp eq i32 %21, 4
  br i1 %22, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %23 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %24 = getelementptr inbounds %struct.Selection, %struct.Selection* %23, i32 0, i32 1
  %25 = load i32, i32* %24, align 4, !tbaa !18
  %26 = icmp eq i32 %25, 13
  br label %land.end.1

land.end.1:
  %27 = phi i1 [ false, %land.end ], [ %26, %land.rhs.1 ]
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.137 to i8*), i1 %27)
  %29 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %30 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %29, %struct.Selection* %30, i32 0, i1 false, i32 2)
  %31 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %32 = call i1 @nish.Selection.isEmpty(%struct.Selection* %31)
  br i1 %32, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %34 = getelementptr inbounds %struct.Selection, %struct.Selection* %33, i32 0, i32 1
  %35 = load i32, i32* %34, align 4, !tbaa !18
  %36 = icmp eq i32 %35, 4
  br label %land.end.2

land.end.2:
  %37 = phi i1 [ false, %land.end.1 ], [ %36, %land.rhs.2 ]
  %38 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.138 to i8*), i1 %37)
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %39, i32 7, i32 4)
  %40 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %41 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %40, %struct.Selection* %41, i32 1, i1 false, i32 2)
  %42 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %43 = call i1 @nish.Selection.isEmpty(%struct.Selection* %42)
  br i1 %43, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %44 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %45 = getelementptr inbounds %struct.Selection, %struct.Selection* %44, i32 0, i32 1
  %46 = load i32, i32* %45, align 4, !tbaa !18
  %47 = icmp eq i32 %46, 7
  br label %land.end.3

land.end.3:
  %48 = phi i1 [ false, %land.end.2 ], [ %47, %land.rhs.3 ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.139 to i8*), i1 %48)
  %50 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %50, i32 7, i32 4)
  %51 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %52 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %51, %struct.Selection* %52, i32 0, i1 true, i32 2)
  %53 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %54 = getelementptr inbounds %struct.Selection, %struct.Selection* %53, i32 0, i32 0
  %55 = load i32, i32* %54, align 4, !tbaa !17
  %56 = icmp eq i32 %55, 7
  br i1 %56, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %57 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %57, i32 0, i32 1
  %59 = load i32, i32* %58, align 4, !tbaa !18
  %60 = icmp eq i32 %59, 3
  br label %land.end.4

land.end.4:
  %61 = phi i1 [ false, %land.end.3 ], [ %60, %land.rhs.4 ]
  %62 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.140 to i8*), i1 %61)
  %63 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %64 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %63, %struct.Selection* %64, i32 11, i1 false, i32 2)
  %65 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %66 = call i1 @nish.Selection.isEmpty(%struct.Selection* %65)
  br i1 %66, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %67 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %68 = getelementptr inbounds %struct.Selection, %struct.Selection* %67, i32 0, i32 1
  %69 = load i32, i32* %68, align 4, !tbaa !18
  %70 = icmp eq i32 %69, 13
  br label %land.end.5

land.end.5:
  %71 = phi i1 [ false, %land.end.4 ], [ %70, %land.rhs.5 ]
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.141 to i8*), i1 %71)
  ret void
}

define internal noundef zeroext i1 @moveAll(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %stops, %struct.Set$i32* noundef nonnull readonly align 8 dereferenceable(48) nocapture %starts) #0 {
entry:
  %moves.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [12 x i32], align 8
  %isAtStart.addr = alloca i1, align 1
  %at.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %move.addr = alloca i32, align 4
  %forof.idx.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 12, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 12, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [12 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 0, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 2, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 3, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 4, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 5, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 6, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 7, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 8, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 9, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 10, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 11, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %moves.addr, align 8
  store i1 true, i1* %isAtStart.addr, align 1
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %17 = load i64, i64* %forof.idx, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %stops, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = icmp ult i64 %17, %19
  br i1 %20, label %forof.body, label %forof.end

forof.body:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %stops, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 %17
  %25 = load i32, i32* %24, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store i32 %25, i32* %at.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %moves.addr, align 8
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %27 = load i64, i64* %forof.idx.1, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %forof.body.1, label %forof.end.1

forof.body.1:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  %35 = load i32, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store i32 %35, i32* %move.addr, align 4
  %36 = load i32, i32* %at.addr, align 4
  call void @nish.Selection.place(%struct.Selection* %cursor, i32 %36)
  %37 = load i32, i32* %move.addr, align 4
  %38 = load i32, i32* %at.addr, align 4
  %39 = and i32 %38, 1
  %40 = icmp eq i32 %39, 0
  call void @nish.moveSelection(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i32 %37, i1 %40, i32 2)
  %41 = load i1, i1* %isAtStart.addr, align 1
  br i1 %41, label %land.rhs, label %land.end

land.rhs:
  %42 = getelementptr inbounds %struct.Selection, %struct.Selection* %cursor, i32 0, i32 1
  %43 = load i32, i32* %42, align 4, !tbaa !18
  %44 = call i1 @nish.Set$i32.has(%struct.Set$i32* %starts, i32 %43)
  br label %land.end

land.end:
  %45 = phi i1 [ false, %forof.body.1 ], [ %44, %land.rhs ]
  store i1 %45, i1* %isAtStart.addr, align 1
  br label %forof.inc.1

forof.inc.1:
  %46 = load i64, i64* %forof.idx.1, align 8
  %47 = add i64 %46, 1
  store i64 %47, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  br label %forof.inc

forof.inc:
  %48 = load i64, i64* %forof.idx, align 8
  %49 = add i64 %48, 1
  store i64 %49, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %50 = load i1, i1* %isAtStart.addr, align 1
  ret i1 %50
}

define internal void @checkArena(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %pieces.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [24 x i8*], align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %stops.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %starts.addr = alloca %struct.Set$i32*, align 8
  %end.addr = alloca i32, align 4
  %piece.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %points.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %pointStarts.addr = alloca %struct.Set$i32*, align 8
  %at.addr = alloca i32, align 4
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %before.addr = alloca i64, align 8
  %isAtStart.addr = alloca i1, align 1
  %isAtPoint.addr = alloca i1, align 1
  %isFree.addr = alloca i1, align 1
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 24, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 24, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [24 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.142 to i8*), i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i8*, i8** %4, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.12 to i8*), i8** %6, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i8*, i8** %4, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.143 to i8*), i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = getelementptr inbounds i8*, i8** %4, i64 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i8** %8, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = getelementptr inbounds i8*, i8** %4, i64 4
  store i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*), i8** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = getelementptr inbounds i8*, i8** %4, i64 5
  store i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i8** %10, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %11 = getelementptr inbounds i8*, i8** %4, i64 6
  store i8* bitcast ({ i64, [2 x i8] }* @.str.144 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %12 = getelementptr inbounds i8*, i8** %4, i64 7
  store i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i8** %12, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %13 = getelementptr inbounds i8*, i8** %4, i64 8
  store i8* bitcast ({ i64, [2 x i8] }* @.str.145 to i8*), i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = getelementptr inbounds i8*, i8** %4, i64 9
  store i8* bitcast ({ i64, [12 x i8] }* @.str.21 to i8*), i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %15 = getelementptr inbounds i8*, i8** %4, i64 10
  store i8* bitcast ({ i64, [2 x i8] }* @.str.145 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = getelementptr inbounds i8*, i8** %4, i64 11
  store i8* bitcast ({ i64, [3 x i8] }* @.str.63 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = getelementptr inbounds i8*, i8** %4, i64 12
  store i8* bitcast ({ i64, [2 x i8] }* @.str.146 to i8*), i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = getelementptr inbounds i8*, i8** %4, i64 13
  store i8* bitcast ({ i64, [9 x i8] }* @.str.34 to i8*), i8** %18, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = getelementptr inbounds i8*, i8** %4, i64 14
  store i8* bitcast ({ i64, [9 x i8] }* @.str.36 to i8*), i8** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = getelementptr inbounds i8*, i8** %4, i64 15
  store i8* bitcast ({ i64, [2 x i8] }* @.str.72 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %21 = getelementptr inbounds i8*, i8** %4, i64 16
  store i8* bitcast ({ i64, [2 x i8] }* @.str.147 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %22 = getelementptr inbounds i8*, i8** %4, i64 17
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %23 = getelementptr inbounds i8*, i8** %4, i64 18
  store i8* bitcast ({ i64, [4 x i8] }* @.str.148 to i8*), i8** %23, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %24 = getelementptr inbounds i8*, i8** %4, i64 19
  store i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = getelementptr inbounds i8*, i8** %4, i64 20
  store i8* bitcast ({ i64, [2 x i8] }* @.str.66 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = getelementptr inbounds i8*, i8** %4, i64 21
  store i8* bitcast ({ i64, [2 x i8] }* @.str.149 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %27 = getelementptr inbounds i8*, i8** %4, i64 22
  store i8* bitcast ({ i64, [2 x i8] }* @.str.150 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %28 = getelementptr inbounds i8*, i8** %4, i64 23
  store i8* bitcast ({ i64, [2 x i8] }* @.str.151 to i8*), i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %pieces.addr, align 8
  %29 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*) to i64*
  %33 = load i64, i64* %32, align 8
  %34 = sub i64 %31, 1
  %35 = mul i64 %33, %34
  %36 = icmp eq i64 %31, 0
  %37 = select i1 %36, i64 0, i64 %35
  store i64 %37, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %38 = load i64, i64* %join.at, align 8
  %39 = icmp ult i64 %38, %31
  br i1 %39, label %join.sum.body, label %join.copy

join.sum.body:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = bitcast i8* %41 to i8**
  %43 = getelementptr inbounds i8*, i8** %42, i64 %38
  %44 = load i8*, i8** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %45 = load i64, i64* %join.total, align 8
  %46 = bitcast i8* %44 to i64*
  %47 = load i64, i64* %46, align 8
  %48 = add i64 %45, %47
  store i64 %48, i64* %join.total, align 8
  %49 = add i64 %38, 1
  store i64 %49, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %50 = load i64, i64* %join.total, align 8
  %51 = icmp ugt i64 %50, 2147483647
  %52 = add i64 %50, 9
  %53 = select i1 %51, i64 4611686018427387904, i64 %52
  %54 = call i8* @nish_alloc_struct(i64 %53)
  %55 = bitcast i8* %54 to i64*
  store i64 %50, i64* %55, align 8
  %56 = getelementptr inbounds i8, i8* %54, i64 8
  store i8* %56, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %57 = load i64, i64* %join.at, align 8
  %58 = icmp ult i64 %57, %31
  br i1 %58, label %join.part, label %join.end

join.part:
  %59 = load i8*, i8** %join.p, align 8
  %60 = icmp eq i64 %57, 0
  %61 = select i1 %60, i64 0, i64 %33
  %62 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %59, i8* %62, i64 %61, i1 false)
  %63 = getelementptr inbounds i8, i8* %59, i64 %61
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %66 = bitcast i8* %65 to i8**
  %67 = getelementptr inbounds i8*, i8** %66, i64 %57
  %68 = load i8*, i8** %67, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %69 = bitcast i8* %68 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = getelementptr inbounds i8, i8* %68, i64 8
  %72 = icmp eq i64 %70, 1
  br i1 %72, label %join.byte, label %join.bulk

join.byte:
  %73 = load i8, i8* %71, align 1
  store i8 %73, i8* %63, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %63, i8* %71, i64 %70, i1 false)
  br label %join.next

join.next:
  %74 = getelementptr inbounds i8, i8* %63, i64 %70
  store i8* %74, i8** %join.p, align 8
  %75 = add i64 %57, 1
  store i64 %75, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %76 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %76, align 1
  %77 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %54)
  store %struct.TextBuffer* %77, %struct.TextBuffer** %buffer.addr, align 8
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %80 = bitcast [1 x i32]* %arr.data.1 to i8*
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %80, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %82 = bitcast i8* %80 to i32*
  %83 = getelementptr inbounds i32, i32* %82, i64 0
  store i32 0, i32* %83, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %stops.addr, align 8
  %84 = call i8* @nish_alloc_struct(i64 48)
  %85 = bitcast i8* %84 to %struct.Set$i32*
  call void @nish.Set$i32.constructor(%struct.Set$i32* %85)
  store %struct.Set$i32* %85, %struct.Set$i32** %starts.addr, align 8
  %86 = load %struct.Set$i32*, %struct.Set$i32** %starts.addr, align 8
  %87 = call %struct.Set$i32* @nish.Set$i32.add(%struct.Set$i32* %86, i32 0)
  store i32 0, i32* %end.addr, align 4
  %88 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %89 = load i64, i64* %forof.idx, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = icmp ult i64 %89, %91
  br i1 %92, label %forof.body, label %forof.end

forof.body:
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %95 = bitcast i8* %94 to i8**
  %96 = getelementptr inbounds i8*, i8** %95, i64 %89
  %97 = load i8*, i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %97, i8** %piece.addr, align 8
  %98 = load i32, i32* %end.addr, align 4
  %99 = load i8*, i8** %piece.addr, align 8
  %100 = bitcast i8* %99 to i64*
  %101 = load i64, i64* %100, align 8
  %102 = trunc i64 %101 to i32
  %103 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %98, i32 %102)
  %104 = extractvalue { i32, i1 } %103, 0
  %105 = extractvalue { i32, i1 } %103, 1
  br i1 %105, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %104, i32* %end.addr, align 4
  %106 = load %struct.nish_array*, %struct.nish_array** %stops.addr, align 8
  %107 = load i32, i32* %end.addr, align 4
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 1
  %111 = load i64, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %112 = icmp eq i64 %109, %111
  br i1 %112, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %106, i64 4)
  br label %push.store

push.store:
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 2
  %114 = load i8*, i8** %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %115 = bitcast i8* %114 to i32*
  %116 = getelementptr inbounds i32, i32* %115, i64 %109
  store i32 %107, i32* %116, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %117 = add i64 %109, 1
  store i64 %117, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %118 = trunc i64 %117 to i32
  %119 = load %struct.Set$i32*, %struct.Set$i32** %starts.addr, align 8
  %120 = load i32, i32* %end.addr, align 4
  %121 = call %struct.Set$i32* @nish.Set$i32.add(%struct.Set$i32* %119, i32 %120)
  br label %forof.inc

forof.inc:
  %122 = load i64, i64* %forof.idx, align 8
  %123 = add i64 %122, 1
  store i64 %123, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %points.addr, align 8
  %127 = call i8* @nish_alloc_struct(i64 48)
  %128 = bitcast i8* %127 to %struct.Set$i32*
  call void @nish.Set$i32.constructor(%struct.Set$i32* %128)
  store %struct.Set$i32* %128, %struct.Set$i32** %pointStarts.addr, align 8
  store i32 0, i32* %at.addr, align 4
  br label %for.cond

for.cond:
  %129 = load i32, i32* %at.addr, align 4
  %130 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %131 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %130)
  %132 = icmp sle i32 %129, %131
  br i1 %132, label %for.body, label %for.end

for.body:
  %133 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %134 = load i32, i32* %at.addr, align 4
  %135 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %133, i32 %134)
  %136 = load i32, i32* %at.addr, align 4
  %137 = icmp eq i32 %135, %136
  br i1 %137, label %if.then, label %if.end

if.then:
  %138 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %139 = load i32, i32* %at.addr, align 4
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 0
  %141 = load i64, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 1
  %143 = load i64, i64* %142, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %144 = icmp eq i64 %141, %143
  br i1 %144, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %138, i64 4)
  br label %push.store.1

push.store.1:
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %138, i64 0, i32 2
  %146 = load i8*, i8** %145, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %147 = bitcast i8* %146 to i32*
  %148 = getelementptr inbounds i32, i32* %147, i64 %141
  store i32 %139, i32* %148, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %149 = add i64 %141, 1
  store i64 %149, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %150 = trunc i64 %149 to i32
  %151 = load %struct.Set$i32*, %struct.Set$i32** %pointStarts.addr, align 8
  %152 = load i32, i32* %at.addr, align 4
  %153 = call %struct.Set$i32* @nish.Set$i32.add(%struct.Set$i32* %151, i32 %152)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %154 = load i32, i32* %at.addr, align 4
  %155 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %154, i32 1)
  %156 = extractvalue { i32, i1 } %155, 0
  %157 = extractvalue { i32, i1 } %155, 1
  br i1 %157, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %156, i32* %at.addr, align 4
  br label %for.cond

for.end:
  %158 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %158, i64 0, i32 0
  %160 = load i64, i64* %159, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %161 = trunc i64 %160 to i32
  %162 = load %struct.nish_array*, %struct.nish_array** %stops.addr, align 8
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %162, i64 0, i32 0
  %164 = load i64, i64* %163, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %165 = trunc i64 %164 to i32
  %166 = icmp sgt i32 %161, %165
  %167 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.152 to i8*), i1 %166)
  %168 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %168, align 4, !tbaa !17
  %169 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %169, align 4, !tbaa !18
  %170 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %170, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %171 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %172 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %173 = load %struct.nish_array*, %struct.nish_array** %stops.addr, align 8
  %174 = load %struct.Set$i32*, %struct.Set$i32** %starts.addr, align 8
  %175 = call i1 @moveAll(%struct.TextBuffer* %171, %struct.Selection* %172, %struct.nish_array* %173, %struct.Set$i32* %174)
  %176 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %177 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %178 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %179 = load %struct.Set$i32*, %struct.Set$i32** %pointStarts.addr, align 8
  %180 = call i1 @moveAll(%struct.TextBuffer* %176, %struct.Selection* %177, %struct.nish_array* %178, %struct.Set$i32* %179)
  %181 = call i64 @nish_arena_mark()
  store i64 %181, i64* %before.addr, align 8
  %182 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %183 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %184 = load %struct.nish_array*, %struct.nish_array** %stops.addr, align 8
  %185 = load %struct.Set$i32*, %struct.Set$i32** %starts.addr, align 8
  %186 = call i1 @moveAll(%struct.TextBuffer* %182, %struct.Selection* %183, %struct.nish_array* %184, %struct.Set$i32* %185)
  store i1 %186, i1* %isAtStart.addr, align 1
  %187 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %188 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %189 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %190 = load %struct.Set$i32*, %struct.Set$i32** %pointStarts.addr, align 8
  %191 = call i1 @moveAll(%struct.TextBuffer* %187, %struct.Selection* %188, %struct.nish_array* %189, %struct.Set$i32* %190)
  store i1 %191, i1* %isAtPoint.addr, align 1
  %192 = call i64 @nish_arena_mark()
  %193 = load i64, i64* %before.addr, align 8
  %194 = icmp eq i64 %192, %193
  store i1 %194, i1* %isFree.addr, align 1
  %195 = load i1, i1* %isAtStart.addr, align 1
  %196 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [52 x i8] }* @.str.153 to i8*), i1 %195)
  %197 = load i1, i1* %isAtPoint.addr, align 1
  %198 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.154 to i8*), i1 %197)
  %199 = load i1, i1* %isFree.addr, align 1
  %200 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.155 to i8*), i1 %199)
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
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [21 x i8] }* @.str.156 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCharacters(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkWords(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkLines(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkPages(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkGoal(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkSelecting(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkArena(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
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
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  %17 = load i32, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load i32, i32* %b.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %word.addr, align 4
  %22 = bitcast i8* %6 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %20
  store i32 %21, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  store i32 %24, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  store i64 %15, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %20 = mul i64 %15, 4
  %21 = call i8* @nish_alloc_struct(i64 %20)
  call void @llvm.memset.p0i8.i64(i8* align 8 %21, i8 0, i64 %20, i1 false), !alias.scope !4, !noalias !3
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %slots, i64 4)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %9
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  %15 = load i32, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %23
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %29 = load i32, i32* %used.addr, align 4
  %30 = sub nsw i32 %29, 1
  %31 = call i32 @nish.slotWord(i32 %28, i32 %mask, i32 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %20
  store i32 %31, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  br label %if.end.1

if.end.1:
  ret i1 true
}

define internal void @nish.Set$i32.constructor(%struct.Set$i32* noundef nonnull noalias align 8 dereferenceable(48) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !24
  %1 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !25
  %2 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !26
  %3 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 6
  store i32 0, i32* %3, align 4, !tbaa !27
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !4, !noalias !3
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !28
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !29
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !30
  ret void
}

define internal noundef i64 @nish.Set$i32.probe(%struct.Set$i32* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this, i32 noundef %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !28
  %2 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !25
  %4 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !30
  %6 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !29
  %8 = call i64 @nish.probeTable$i32(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, i32 %key)
  ret i64 %8
}

define internal noundef zeroext i1 @nish.Set$i32.has(%struct.Set$i32* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this, i32 noundef %key) #3 {
entry:
  %0 = call i64 @nish.Set$i32.probe(%struct.Set$i32* %this, i32 %key)
  %1 = icmp sge i64 %0, 0
  ret i1 %1
}

define internal noundef nonnull align 8 dereferenceable(48) %struct.Set$i32* @nish.Set$i32.add(%struct.Set$i32* noundef nonnull align 8 dereferenceable(48) %this, i32 noundef %key) #0 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Set$i32.probe(%struct.Set$i32* %this, i32 %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp slt i64 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = load i64, i64* %found.addr, align 8
  call void @nish.Set$i32.insertAt(%struct.Set$i32* %this, i64 %3, i32 %key)
  br label %if.end

if.end:
  ret %struct.Set$i32* %this
}

define internal void @nish.Set$i32.insertAt(%struct.Set$i32* noundef nonnull align 8 dereferenceable(48) nocapture %this, i64 noundef %absent, i32 noundef %key) #0 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !29
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 4)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast i8* %9 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %4
  store i32 %key, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !30
  %16 = load i64, i64* %packed.addr, align 8
  %17 = trunc i64 %16 to i32
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store.1

push.store.1:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %19
  store i32 %17, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = trunc i64 %27 to i32
  call void @nish.Set$i32.addOne(%struct.Set$i32* %this)
  %29 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 1
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 8, !tbaa !28
  %31 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 2
  %32 = load i32, i32* %31, align 4, !tbaa !25
  %33 = load i64, i64* %packed.addr, align 8
  %34 = ashr i64 %33, 32
  %35 = trunc i64 %34 to i32
  %36 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %37 = load %struct.nish_array*, %struct.nish_array** %36, align 8, !tbaa !30
  %38 = call i1 @nish.fileAppended(%struct.nish_array* %30, i32 %32, i32 %35, %struct.nish_array* %37)
  %39 = xor i1 %38, true
  br i1 %39, label %if.then, label %if.end

if.then:
  call void @nish.Set$i32.rebuild(%struct.Set$i32* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Set$i32.addOne(%struct.Set$i32* noundef nonnull align 8 dereferenceable(48) nocapture %this) #2 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !26
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !26
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !24
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !24
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Set$i32.rebuild(%struct.Set$i32* noundef nonnull align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 6
  %6 = load i32, i32* %5, align 4, !tbaa !27
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !28
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !26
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
  %19 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !26
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !29
  %26 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !30
  call void @nish.compactEntries$i32(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !30
  call void @nish.compactHashes(%struct.nish_array* %29)
  br label %if.end

if.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %31 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 1
  store %struct.nish_array* %30, %struct.nish_array** %31, align 8, !tbaa !28
  %32 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = sub nsw i32 %35, 1
  %37 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 2
  store i32 %36, i32* %37, align 4, !tbaa !25
  %38 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %39 = getelementptr inbounds %struct.Set$i32, %struct.Set$i32* %this, i32 0, i32 5
  %40 = load %struct.nish_array*, %struct.nish_array** %39, align 8, !tbaa !30
  call void @nish.refile(%struct.nish_array* %38, %struct.nish_array* %40)
  ret void
}

define internal noundef i64 @nish.probeTable$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %keys, i32 noundef %key) #3 {
entry:
  %h.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %fingerprint.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %word.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = zext i32 %key to i64
  %1 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %2 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %3 = mul i64 %0, %1
  %4 = add i64 %3, %2
  %5 = lshr i64 %4, 32
  %6 = trunc i64 %5 to i32
  %7 = icmp eq i32 %6, 0
  %8 = select i1 %7, i32 1, i32 %6
  store i32 %8, i32* %h.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %9 = load i32, i32* %h.addr, align 4
  %10 = load i32, i32* %low.addr, align 4
  %11 = xor i32 %10, -1
  %12 = and i32 %9, %11
  store i32 %12, i32* %fingerprint.addr, align 4
  %13 = load i32, i32* %h.addr, align 4
  %14 = call i32 @nish.homeBucket(i32 %13, i32 %mask)
  store i32 %14, i32* %bucket.addr, align 4
  %15 = load i32, i32* %bucket.addr, align 4
  store i32 %15, i32* %b.addr, align 4
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %28 = load i32, i32* %b.addr, align 4
  %29 = icmp sge i32 %28, 0
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load i32, i32* %b.addr, align 4
  %31 = trunc i64 %17 to i32
  %32 = icmp slt i32 %30, %31
  br label %land.end

land.end:
  %33 = phi i1 [ false, %while.cond ], [ %32, %land.rhs ]
  br i1 %33, label %while.body, label %while.end

while.body:
  %34 = load i32, i32* %b.addr, align 4
  %35 = sext i32 %34 to i64
  %36 = bitcast i8* %19 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %35
  %38 = load i32, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  store i32 %38, i32* %word.addr, align 4
  %39 = load i32, i32* %word.addr, align 4
  %40 = icmp eq i32 %39, 0
  br i1 %40, label %if.then, label %if.end

if.then:
  %41 = load i32, i32* %b.addr, align 4
  %42 = load i32, i32* %h.addr, align 4
  %43 = tail call i64 @nish.absentAt(i32 %41, i32 %42)
  ret i64 %43

if.end:
  %44 = load i32, i32* %word.addr, align 4
  %45 = load i32, i32* %low.addr, align 4
  %46 = xor i32 %45, -1
  %47 = and i32 %44, %46
  %48 = load i32, i32* %fingerprint.addr, align 4
  %49 = icmp eq i32 %47, %48
  br i1 %49, label %if.then.1, label %if.end.1

if.then.1:
  %50 = load i32, i32* %word.addr, align 4
  %51 = load i32, i32* %low.addr, align 4
  %52 = and i32 %50, %51
  %53 = sub i32 %52, 1
  store i32 %53, i32* %at.addr, align 4
  %54 = load i32, i32* %at.addr, align 4
  %55 = icmp sge i32 %54, 0
  br i1 %55, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %56 = load i32, i32* %at.addr, align 4
  %57 = trunc i64 %21 to i32
  %58 = icmp slt i32 %56, %57
  br label %land.end.4

land.end.4:
  %59 = phi i1 [ false, %if.then.1 ], [ %58, %land.rhs.4 ]
  br i1 %59, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %60 = load i32, i32* %at.addr, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %23 to i32*
  %63 = getelementptr inbounds i32, i32* %62, i64 %61
  %64 = load i32, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %65 = load i32, i32* %h.addr, align 4
  %66 = icmp eq i32 %64, %65
  br label %land.end.3

land.end.3:
  %67 = phi i1 [ false, %land.end.4 ], [ %66, %land.rhs.3 ]
  br i1 %67, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %68 = load i32, i32* %at.addr, align 4
  %69 = trunc i64 %25 to i32
  %70 = icmp slt i32 %68, %69
  br label %land.end.2

land.end.2:
  %71 = phi i1 [ false, %land.end.3 ], [ %70, %land.rhs.2 ]
  br i1 %71, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %72 = load i32, i32* %at.addr, align 4
  %73 = sext i32 %72 to i64
  %74 = bitcast i8* %27 to i32*
  %75 = getelementptr inbounds i32, i32* %74, i64 %73
  %76 = load i32, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %77 = icmp eq i32 %76, %key
  br label %land.end.1

land.end.1:
  %78 = phi i1 [ false, %land.end.2 ], [ %77, %land.rhs.1 ]
  br i1 %78, label %if.then.2, label %if.end.2

if.then.2:
  %79 = load i32, i32* %b.addr, align 4
  %80 = load i32, i32* %at.addr, align 4
  %81 = tail call i64 @nish.foundAt(i32 %79, i32 %80)
  ret i64 %81

if.end.2:
  br label %if.end.1

if.end.1:
  %82 = load i32, i32* %bucket.addr, align 4
  %83 = add i32 %82, 1
  %84 = load i32, i32* %low.addr, align 4
  %85 = and i32 %83, %84
  store i32 %85, i32* %bucket.addr, align 4
  %86 = load i32, i32* %bucket.addr, align 4
  store i32 %86, i32* %b.addr, align 4
  br label %while.cond

while.end:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = trunc i64 %88 to i32
  %90 = load i32, i32* %h.addr, align 4
  %91 = tail call i64 @nish.absentAt(i32 %89, i32 %90)
  ret i64 %91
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
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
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
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %41 = load i32, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  %42 = bitcast i8* %10 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 %36
  store i32 %41, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !21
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
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %60
  %65 = load i32, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !21
  br label %while.cond

while.end:
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!31, !32, !33, !34, !35}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"Selection", !15, i64 0, !15, i64 4, !15, i64 8}
!17 = !{!16, !15, i64 0}
!18 = !{!16, !15, i64 4}
!19 = !{!16, !15, i64 8}
!20 = !{!"element i32", !6, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!"ptr", !6, i64 0}
!23 = !{!"Set$i32", !15, i64 0, !22, i64 8, !15, i64 16, !15, i64 20, !22, i64 24, !22, i64 32, !15, i64 40}
!24 = !{!23, !15, i64 0}
!25 = !{!23, !15, i64 16}
!26 = !{!23, !15, i64 20}
!27 = !{!23, !15, i64 40}
!28 = !{!23, !22, i64 8}
!29 = !{!23, !22, i64 24}
!30 = !{!23, !22, i64 32}
!31 = !{i32 8, !"cf-protection-branch", i32 1}
!32 = !{i32 8, !"cf-protection-return", i32 1}
!33 = !{i32 8, !"branch-target-enforcement", i32 1}
!34 = !{i32 8, !"sign-return-address", i32 1}
!35 = !{i32 4, !"probe-stack", !"inline-asm"}
