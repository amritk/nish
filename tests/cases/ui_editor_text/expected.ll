%struct.Rng = type { i32 }
%struct.Edit = type { i32, i32, i8* }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.Selection = type { i32, i32, i32 }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\0D\0A\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"\C3\A9\E6\BC\A2\F0\9F\98\80\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"one\0Atwo\0A\0Athree\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0D\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"let b = 2\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"const a = 1\0A\09if (a) {\0D\0A}\0A\0A// \C3\A9 \E6\BC\A2 \F0\9F\98\80\0Aend\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"10,000 edits are all taken\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"each answers where its text ends\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"the text is the string after each\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"the lines are those of the string after each\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"text is all of it\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"edits, copies and lines read allocate nothing after makeBuffer\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"taken\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Range\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Utf8\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Bytes\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Lines\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"a\C3\A9\0Ab\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"a range that starts before the text\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a range that ends after it\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a range that is backwards\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a start inside a character\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"an end inside a character\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a copy to within its part\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a copy to outside the text\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a copy of a part of a character\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"none of them changed it\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"nor made an undo step\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a byte before the text\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a byte after it\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"the boundary in a character is its start\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"the boundary after the text is its end\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the boundary before it is its start\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a slice from inside a character\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"\C3\A9\0A\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ab\0Acd\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a copy to before its part ends after it\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"it is there\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"b\0Acab\0Acd\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"with its lines\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a copy to after its part\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"it is there too\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"b\0Acab\0Acdb\0Ac\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a copy to the start of its part\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"and there\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"b\0Acb\0Acab\0Acdb\0Ac\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"its lines\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"one\0D\0A\F0\9F\98\80\C3\A9\0A\0Afour\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a line without its CRLF\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"its bytes\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [55 x i8] } { i64 54, [55 x i8] c"a line longer than the array is cut between characters\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"its first character\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"\F0\9F\98\80\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"an empty line\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a line there is not\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a line before the first\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"an edit\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a line with the gap in it\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"its bytes from both sides\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"foxur\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a continuation byte alone\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a character cut short by the end\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a character cut short by another\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"two bytes for an ASCII one\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"three bytes for a two byte one\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"four bytes for a three byte one\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"a surrogate\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a code point past the last\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a byte that starts nothing\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"the last code point is taken\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"and the one before the surrogates\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the first of three bytes\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"and the first of four\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a text past MAX_BYTES\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one of MAX_BYTES opens\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one more byte does not fit\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"nor a copy of one\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"nor has room for one\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"one byte for another does\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"it is as long\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"and has the byte\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a text past MAX_LINES\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one of MAX_LINES opens\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one more line does not fit\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"one line for another does\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a\0A\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"the last line starts one on\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"load refuses as makeBuffer does\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and leaves the text\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\0Ab\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"load answers the lines\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"it is all of the text\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"and there is no undo to the one before\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"ui editor text\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish.Suite.constructor(%struct.Suite* noundef nonnull noalias align 8 dereferenceable(32) nocapture, i8* noundef nonnull noalias readonly align 8) #4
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
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #4
declare noundef i32 @nish.TextBuffer.length(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.boundary(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare noundef i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.text(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.slice(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.load(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #4
declare void @nish.TextBuffer.begin(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef, double noundef) #4
declare void @nish.TextBuffer.commit(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #4
declare void @nish.TextBuffer.endRun(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #4
declare noundef zeroext i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.TextBuffer.undo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuffer.redo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.held(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.gapSize(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.fromEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuffer.isRange(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare { i1, i32, i32 } @nish.TextBuffer.refusal(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuffer.cut(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #4
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #4
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #4
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #4
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #4
declare void @nish.Selection.place(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #4
declare void @nish.Selection.select(%struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef) #4
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #4
declare noundef i64 @nish_arena_mark() #4
declare void @nish_arena_release(i64 noundef) #4
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #4
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #7
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #7
declare void @nish_panic_div(i1 noundef zeroext) #7
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare i64 @llvm.smax.i64(i64, i64) #1
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1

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

define internal noundef i32 @Rng.below(%struct.Rng* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %limit) #0 {
entry:
  %0 = getelementptr inbounds %struct.Rng, %struct.Rng* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = mul i32 %1, 1664525
  %3 = add i32 %2, 1013904223
  %4 = getelementptr inbounds %struct.Rng, %struct.Rng* %this, i32 0, i32 0
  store i32 %3, i32* %4, align 4, !tbaa !4
  %5 = icmp sgt i32 %limit, 0
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = getelementptr inbounds %struct.Rng, %struct.Rng* %this, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !4
  %8 = lshr i32 %7, 8
  %9 = icmp eq i32 %limit, 0
  br i1 %9, label %div.fail, label %div.ok

div.fail:
  call void @nish_panic_div(i1 zeroext %9)
  unreachable

div.ok:
  %10 = urem i32 %8, %limit
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %11 = phi i32 [ %10, %div.ok ], [ 0, %cond.false ]
  ret i32 %11
}

define internal noundef nonnull align 8 i8* @pieceOf(i32 noundef %pick) #1 {
entry:
  %0 = icmp slt i32 %pick, 3
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %1 = icmp slt i32 %pick, 6
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*)

if.end.1:
  %2 = icmp eq i32 %pick, 6
  br i1 %2, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*)

if.end.2:
  %3 = icmp eq i32 %pick, 7
  br i1 %3, label %if.then.3, label %if.end.3

if.then.3:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*)

if.end.3:
  %4 = icmp eq i32 %pick, 8
  br i1 %4, label %if.then.4, label %if.end.4

if.then.4:
  ret i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*)

if.end.4:
  %5 = icmp eq i32 %pick, 9
  br i1 %5, label %if.then.5, label %if.end.5

if.then.5:
  ret i8* bitcast ({ i64, [15 x i8] }* @.str.5 to i8*)

if.end.5:
  %6 = icmp eq i32 %pick, 10
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %7 = phi i8* [ bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), %cond.true ], [ bitcast ({ i64, [10 x i8] }* @.str.7 to i8*), %cond.false ]
  ret i8* %7
}

define internal void @Edit.pick(%struct.Edit* noundef nonnull align 8 dereferenceable(16) nocapture %this, %struct.Rng* noundef nonnull align 8 dereferenceable(4) nocapture %rng, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer) #0 {
entry:
  %length.addr = alloca i32, align 4
  %0 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  store i32 %0, i32* %length.addr, align 4
  %1 = load i32, i32* %length.addr, align 4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = call i32 @Rng.below(%struct.Rng* %rng, i32 %3)
  %6 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %5)
  %7 = getelementptr inbounds %struct.Edit, %struct.Edit* %this, i32 0, i32 0
  store i32 %6, i32* %7, align 4, !tbaa !7
  %8 = getelementptr inbounds %struct.Edit, %struct.Edit* %this, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !7
  %10 = load i32, i32* %length.addr, align 4
  %11 = icmp sgt i32 %10, 1000
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i32 [ 60, %cond.true ], [ 8, %cond.false ]
  %13 = call i32 @Rng.below(%struct.Rng* %rng, i32 %12)
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %17 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %15)
  %18 = getelementptr inbounds %struct.Edit, %struct.Edit* %this, i32 0, i32 1
  store i32 %17, i32* %18, align 4, !tbaa !8
  %19 = call i32 @Rng.below(%struct.Rng* %rng, i32 12)
  %20 = call i8* @pieceOf(i32 %19)
  %21 = getelementptr inbounds %struct.Edit, %struct.Edit* %this, i32 0, i32 2
  store i8* %20, i8** %21, align 8, !tbaa !9
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef zeroext i1 @same(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer, i8* noundef nonnull noalias readonly align 8 nocapture %model) #2 {
entry:
  %i.addr = alloca i32, align 4
  %0 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  %1 = bitcast i8* %model to i64*
  %2 = load i64, i64* %1, align 8
  %3 = trunc i64 %2 to i32
  %4 = icmp ne i32 %0, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = bitcast i8* %model to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %5, %8
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %buffer, i32 %10)
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds i8, i8* %model, i64 8
  %15 = getelementptr inbounds i8, i8* %14, i64 %13
  %16 = load i8, i8* %15, align 1
  %17 = zext i8 %16 to i32
  %18 = icmp ne i32 %11, %17
  br i1 %18, label %if.then.1, label %if.end.1

if.then.1:
  ret i1 false

if.end.1:
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i1 true
}

define internal noundef zeroext i1 @sameLines(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer, i8* noundef nonnull noalias readonly align 8 nocapture %model) #0 {
entry:
  %length.addr = alloca i32, align 4
  %line.addr = alloca i32, align 4
  %start.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %isPair.addr = alloca i1, align 1
  %0 = bitcast i8* %model to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %length.addr, align 4
  store i32 0, i32* %line.addr, align 4
  store i32 0, i32* %start.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i32, i32* %length.addr, align 4
  %5 = icmp sle i32 %3, %4
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* %buffer, i32 %6)
  %8 = load i32, i32* %line.addr, align 4
  %9 = icmp ne i32 %7, %8
  br i1 %9, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %10 = load i32, i32* %i.addr, align 4
  %11 = load i32, i32* %length.addr, align 4
  %12 = icmp sge i32 %10, %11
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds i8, i8* %model, i64 8
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1
  %18 = zext i8 %17 to i32
  %19 = icmp eq i32 %18, 10
  br label %lor.end

lor.end:
  %20 = phi i1 [ true, %if.end ], [ %19, %lor.rhs ]
  br i1 %20, label %if.then.1, label %if.end.1

if.then.1:
  %21 = load i32, i32* %i.addr, align 4
  %22 = load i32, i32* %length.addr, align 4
  %23 = icmp slt i32 %21, %22
  br i1 %23, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %24 = load i32, i32* %i.addr, align 4
  %25 = load i32, i32* %start.addr, align 4
  %26 = icmp sgt i32 %24, %25
  br label %land.end.2

land.end.2:
  %27 = phi i1 [ false, %if.then.1 ], [ %26, %land.rhs.2 ]
  br i1 %27, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %28 = load i32, i32* %i.addr, align 4
  %29 = icmp sge i32 %28, 1
  br label %land.end.1

land.end.1:
  %30 = phi i1 [ false, %land.end.2 ], [ %29, %land.rhs.1 ]
  br i1 %30, label %land.rhs, label %land.end

land.rhs:
  %31 = load i32, i32* %i.addr, align 4
  %32 = sub nsw i32 %31, 1
  %33 = sext i32 %32 to i64
  %34 = getelementptr inbounds i8, i8* %model, i64 8
  %35 = getelementptr inbounds i8, i8* %34, i64 %33
  %36 = load i8, i8* %35, align 1
  %37 = zext i8 %36 to i32
  %38 = icmp eq i32 %37, 13
  br label %land.end

land.end:
  %39 = phi i1 [ false, %land.end.1 ], [ %38, %land.rhs ]
  store i1 %39, i1* %isPair.addr, align 1
  %40 = load i32, i32* %line.addr, align 4
  %41 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %buffer, i32 %40)
  %42 = load i32, i32* %start.addr, align 4
  %43 = icmp ne i32 %41, %42
  br i1 %43, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %44 = load i32, i32* %line.addr, align 4
  %45 = call i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* %buffer, i32 %44)
  %46 = load i1, i1* %isPair.addr, align 1
  br i1 %46, label %cond.true, label %cond.false

cond.true:
  %47 = load i32, i32* %i.addr, align 4
  %48 = sub nsw i32 %47, 1
  br label %cond.end

cond.false:
  %49 = load i32, i32* %i.addr, align 4
  br label %cond.end

cond.end:
  %50 = phi i32 [ %48, %cond.true ], [ %49, %cond.false ]
  %51 = icmp ne i32 %45, %50
  br label %lor.end.1

lor.end.1:
  %52 = phi i1 [ true, %land.end ], [ %51, %cond.end ]
  br i1 %52, label %if.then.2, label %if.end.2

if.then.2:
  ret i1 false

if.end.2:
  %53 = load i32, i32* %i.addr, align 4
  %54 = load i32, i32* %length.addr, align 4
  %55 = icmp slt i32 %53, %54
  br i1 %55, label %if.then.3, label %if.end.3

if.then.3:
  %56 = load i32, i32* %line.addr, align 4
  %57 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %56, i32 1)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %58, i32* %line.addr, align 4
  %60 = load i32, i32* %i.addr, align 4
  %61 = add nsw i32 %60, 1
  store i32 %61, i32* %start.addr, align 4
  br label %if.end.3

if.end.3:
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %62 = load i32, i32* %i.addr, align 4
  %63 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %62, i32 1)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %64, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %66 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %buffer)
  %67 = load i32, i32* %line.addr, align 4
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %67, i32 1)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %71 = icmp eq i32 %66, %69
  ret i1 %71

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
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
  %6 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), i1 false)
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

define internal void @checkModel(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %rng.addr = alloca %struct.Rng*, align 8
  %Rng.obj = alloca %struct.Rng, align 8
  %edit.addr = alloca %struct.Edit*, align 8
  %Edit.obj = alloca %struct.Edit, align 8
  %model.addr = alloca i8*, align 8
  %refused.addr = alloca i32, align 4
  %wrongText.addr = alloca i32, align 4
  %wrongLines.addr = alloca i32, align 4
  %wrongEnd.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %piece.addr = alloca i8*, align 8
  %end.addr = alloca %struct.nish_result.i32.en$BufferError*, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.9 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Rng, %struct.Rng* %Rng.obj, i32 0, i32 0
  store i32 20261, i32* %1, align 4, !tbaa !4
  store %struct.Rng* %Rng.obj, %struct.Rng** %rng.addr, align 8
  %2 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !7
  %3 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !8
  %4 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %4, align 8, !tbaa !9
  store %struct.Edit* %Edit.obj, %struct.Edit** %edit.addr, align 8
  store i8* bitcast ({ i64, [45 x i8] }* @.str.9 to i8*), i8** %model.addr, align 8
  store i32 0, i32* %refused.addr, align 4
  store i32 0, i32* %wrongText.addr, align 4
  store i32 0, i32* %wrongLines.addr, align 4
  store i32 0, i32* %wrongEnd.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 10000
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.Edit*, %struct.Edit** %edit.addr, align 8
  %8 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %9 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @Edit.pick(%struct.Edit* %7, %struct.Rng* %8, %struct.TextBuffer* %9)
  %10 = load %struct.Edit*, %struct.Edit** %edit.addr, align 8
  %11 = getelementptr inbounds %struct.Edit, %struct.Edit* %10, i32 0, i32 0
  %12 = load i32, i32* %11, align 4, !tbaa !7
  store i32 %12, i32* %from.addr, align 4
  %13 = load %struct.Edit*, %struct.Edit** %edit.addr, align 8
  %14 = getelementptr inbounds %struct.Edit, %struct.Edit* %13, i32 0, i32 1
  %15 = load i32, i32* %14, align 4, !tbaa !8
  store i32 %15, i32* %to.addr, align 4
  %16 = load %struct.Edit*, %struct.Edit** %edit.addr, align 8
  %17 = getelementptr inbounds %struct.Edit, %struct.Edit* %16, i32 0, i32 2
  %18 = load i8*, i8** %17, align 8, !tbaa !9
  store i8* %18, i8** %piece.addr, align 8
  %19 = load i8*, i8** %model.addr, align 8
  %20 = bitcast i8* %19 to i64*
  %21 = load i64, i64* %20, align 8
  %22 = load i32, i32* %from.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = icmp ule i64 0, %23
  %25 = icmp ule i64 %23, %21
  %26 = and i1 %24, %25
  br i1 %26, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 0, i64 %23, i64 %21)
  unreachable

slice.ok:
  %27 = sub i64 %23, 0
  %28 = getelementptr inbounds i8, i8* %19, i64 8
  %29 = getelementptr inbounds i8, i8* %28, i64 0
  %30 = call i8* @nish_str_new(i8* %29, i64 %27)
  %31 = load i8*, i8** %piece.addr, align 8
  %32 = call i8* @nish_str_concat(i8* %30, i8* %31)
  %33 = load i8*, i8** %model.addr, align 8
  %34 = bitcast i8* %33 to i64*
  %35 = load i64, i64* %34, align 8
  %36 = load i32, i32* %to.addr, align 4
  %37 = sext i32 %36 to i64
  %38 = icmp ule i64 %37, %35
  br i1 %38, label %slice.ok.1, label %slice.fail.1

slice.fail.1:
  call void @nish_panic_slice(i64 %37, i64 %35, i64 %35)
  unreachable

slice.ok.1:
  %39 = sub i64 %35, %37
  %40 = getelementptr inbounds i8, i8* %33, i64 8
  %41 = getelementptr inbounds i8, i8* %40, i64 %37
  %42 = call i8* @nish_str_new(i8* %41, i64 %39)
  %43 = call i8* @nish_str_concat(i8* %32, i8* %42)
  store i8* %43, i8** %model.addr, align 8
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = load i32, i32* %from.addr, align 4
  %46 = load i32, i32* %to.addr, align 4
  %47 = load i8*, i8** %piece.addr, align 8
  %48 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %44, i32 %45, i32 %46, i8* %47)
  %49 = extractvalue { i1, i32, i32 } %48, 0
  %50 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = extractvalue { i1, i32, i32 } %48, 1
  %52 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %51, i32* %52, align 4
  %53 = extractvalue { i1, i32, i32 } %48, 2
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %53, i32* %54, align 4
  store %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, %struct.nish_result.i32.en$BufferError** %end.addr, align 8
  %55 = load %struct.nish_result.i32.en$BufferError*, %struct.nish_result.i32.en$BufferError** %end.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %55, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  %58 = xor i1 %57, true
  %59 = call i1 @llvm.expect.i1(i1 %58, i1 false)
  br i1 %59, label %if.then, label %if.else

if.then:
  %60 = load i32, i32* %refused.addr, align 4
  %61 = add nsw i32 %60, 1
  store i32 %61, i32* %refused.addr, align 4
  br label %if.end

if.else:
  %62 = load %struct.nish_result.i32.en$BufferError*, %struct.nish_result.i32.en$BufferError** %end.addr, align 8
  %63 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %62, i32 0, i32 1
  %64 = load i32, i32* %63, align 4
  %65 = load i32, i32* %from.addr, align 4
  %66 = load i8*, i8** %piece.addr, align 8
  %67 = bitcast i8* %66 to i64*
  %68 = load i64, i64* %67, align 8
  %69 = trunc i64 %68 to i32
  %70 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %65, i32 %69)
  %71 = extractvalue { i32, i1 } %70, 0
  %72 = extractvalue { i32, i1 } %70, 1
  br i1 %72, label %ovf.fail, label %ovf.ok

ovf.ok:
  %73 = icmp ne i32 %64, %71
  br i1 %73, label %if.then.1, label %if.end.1

if.then.1:
  %74 = load i32, i32* %wrongEnd.addr, align 4
  %75 = add nsw i32 %74, 1
  store i32 %75, i32* %wrongEnd.addr, align 4
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %76 = load i32, i32* %wrongText.addr, align 4
  %77 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %78 = load i8*, i8** %model.addr, align 8
  %79 = call i1 @same(%struct.TextBuffer* %77, i8* %78)
  br i1 %79, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %80 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  %81 = add nsw i32 %76, %80
  store i32 %81, i32* %wrongText.addr, align 4
  %82 = load i32, i32* %wrongLines.addr, align 4
  %83 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %84 = load i8*, i8** %model.addr, align 8
  %85 = call i1 @sameLines(%struct.TextBuffer* %83, i8* %84)
  br i1 %85, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %86 = phi i32 [ 0, %cond.true.1 ], [ 1, %cond.false.1 ]
  %87 = add nsw i32 %82, %86
  store i32 %87, i32* %wrongLines.addr, align 4
  br label %for.inc

for.inc:
  %88 = load i32, i32* %i.addr, align 4
  %89 = add nsw i32 %88, 1
  store i32 %89, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %90 = load i32, i32* %refused.addr, align 4
  %91 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.10 to i8*), i32 %90, i32 0)
  %92 = load i32, i32* %wrongEnd.addr, align 4
  %93 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.11 to i8*), i32 %92, i32 0)
  %94 = load i32, i32* %wrongText.addr, align 4
  %95 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.12 to i8*), i32 %94, i32 0)
  %96 = load i32, i32* %wrongLines.addr, align 4
  %97 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.13 to i8*), i32 %96, i32 0)
  %98 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %99 = call i64 @nish_arena_mark()
  %100 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %98)
  %101 = call i8* @nish_arena_keep(i64 %99, i8* %100)
  %102 = load i8*, i8** %model.addr, align 8
  %103 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.14 to i8*), i8* %101, i8* %102)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @runEdits(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Rng* noundef nonnull align 8 dereferenceable(4) nocapture %rng, %struct.Edit* noundef nonnull align 8 dereferenceable(16) nocapture %edit, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %line) #0 {
entry:
  %sum.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 10000
  br i1 %1, label %for.body, label %for.end

for.body:
  call void @Edit.pick(%struct.Edit* %edit, %struct.Rng* %rng, %struct.TextBuffer* %buffer)
  %2 = getelementptr inbounds %struct.Edit, %struct.Edit* %edit, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !7
  %4 = getelementptr inbounds %struct.Edit, %struct.Edit* %edit, i32 0, i32 1
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = getelementptr inbounds %struct.Edit, %struct.Edit* %edit, i32 0, i32 2
  %7 = load i8*, i8** %6, align 8, !tbaa !9
  %8 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 %3, i32 %5, i8* %7)
  %9 = extractvalue { i1, i32, i32 } %8, 0
  %10 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = extractvalue { i1, i32, i32 } %8, 1
  %12 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %11, i32* %12, align 4
  %13 = extractvalue { i1, i32, i32 } %8, 2
  %14 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %13, i32* %14, align 4
  %15 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 false)
  br i1 %18, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %19 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 3)
  %20 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %buffer, i32 0, i32 0, i32 %19)
  %21 = extractvalue { i1, i32, i32 } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i32, i32 } %20, 1
  %24 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %23, i32* %24, align 4
  %25 = extractvalue { i1, i32, i32 } %20, 2
  %26 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %25, i32* %26, align 4
  %27 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  %29 = xor i1 %28, true
  %30 = call i1 @llvm.expect.i1(i1 %29, i1 false)
  br i1 %30, label %lor.end, label %lor.rhs

lor.rhs:
  %31 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 -1, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %32 = extractvalue { i1, i32, i32 } %31, 0
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %32, i1* %33, align 1
  %34 = extractvalue { i1, i32, i32 } %31, 1
  %35 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %34, i32* %35, align 4
  %36 = extractvalue { i1, i32, i32 } %31, 2
  %37 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %36, i32* %37, align 4
  %38 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = call i1 @llvm.expect.i1(i1 %39, i1 true)
  br label %lor.end

lor.end:
  %41 = phi i1 [ true, %if.end ], [ %40, %lor.rhs ]
  br i1 %41, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 -1

if.end.1:
  %42 = load i32, i32* %sum.addr, align 4
  %43 = getelementptr inbounds %struct.Edit, %struct.Edit* %edit, i32 0, i32 0
  %44 = load i32, i32* %43, align 4, !tbaa !7
  %45 = call i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* %buffer, i32 %44)
  %46 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %buffer, i32 %45, %struct.nish_array* %line)
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %42, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok

ovf.ok:
  %50 = and i32 %48, 65535
  store i32 %50, i32* %sum.addr, align 4
  br label %for.inc

for.inc:
  %51 = load i32, i32* %i.addr, align 4
  %52 = add nsw i32 %51, 1
  store i32 %52, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %53 = load i32, i32* %sum.addr, align 4
  ret i32 %53

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkArena(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %rng.addr = alloca %struct.Rng*, align 8
  %Rng.obj = alloca %struct.Rng, align 8
  %edit.addr = alloca %struct.Edit*, align 8
  %Edit.obj = alloca %struct.Edit, align 8
  %line.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [64 x i8], align 8
  %before.addr = alloca i64, align 8
  %sum.addr = alloca i32, align 4
  %isSame.addr = alloca i1, align 1
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.9 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Rng, %struct.Rng* %Rng.obj, i32 0, i32 0
  store i32 20261, i32* %1, align 4, !tbaa !4
  store %struct.Rng* %Rng.obj, %struct.Rng** %rng.addr, align 8
  %2 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !7
  %3 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !8
  %4 = getelementptr inbounds %struct.Edit, %struct.Edit* %Edit.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %4, align 8, !tbaa !9
  store %struct.Edit* %Edit.obj, %struct.Edit** %edit.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 64, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 64, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %7 = bitcast [64 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 64, i1 false), !alias.scope !14, !noalias !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %line.addr, align 8
  %9 = call i64 @nish_arena_mark()
  store i64 %9, i64* %before.addr, align 8
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %12 = load %struct.Edit*, %struct.Edit** %edit.addr, align 8
  %13 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %14 = call i32 @runEdits(%struct.TextBuffer* %10, %struct.Rng* %11, %struct.Edit* %12, %struct.nish_array* %13)
  store i32 %14, i32* %sum.addr, align 4
  %15 = call i64 @nish_arena_mark()
  %16 = load i64, i64* %before.addr, align 8
  %17 = icmp eq i64 %15, %16
  store i1 %17, i1* %isSame.addr, align 1
  %18 = load i1, i1* %isSame.addr, align 1
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load i32, i32* %sum.addr, align 4
  %20 = icmp sge i32 %19, 0
  br label %land.end

land.end:
  %21 = phi i1 [ false, %entry ], [ %20, %land.rhs ]
  %22 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [63 x i8] }* @.str.15 to i8*), i1 %21)
  ret void
}

define internal noundef nonnull align 8 i8* @errorOf({ i1, i32, i32 } %done) #3 {
entry:
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %error.addr = alloca i32, align 4
  %0 = extractvalue { i1, i32, i32 } %done, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %done, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %done, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  br i1 %8, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*)

if.end:
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  store i32 %10, i32* %error.addr, align 4
  %11 = load i32, i32* %error.addr, align 4
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*)

if.end.1:
  %13 = load i32, i32* %error.addr, align 4
  %14 = icmp eq i32 %13, 1
  br i1 %14, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*)

if.end.2:
  %15 = load i32, i32* %error.addr, align 4
  %16 = icmp eq i32 %15, 2
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %17 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.19 to i8*), %cond.true ], [ bitcast ({ i64, [6 x i8] }* @.str.20 to i8*), %cond.false ]
  ret i8* %17
}

define internal noundef nonnull align 8 i8* @repeated(i8 noundef %byte, i32 noundef %count) #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %0 = sext i32 %count to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.21 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = call i8* @nish_alloc_struct(i64 %0)
  call void @llvm.memset.p0i8.i64(i8* align 8 %6, i8 0, i64 %0, i1 false), !alias.scope !14, !noalias !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %3, %struct.nish_array** %bytes.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = sub i64 %10, 0
  %12 = call i64 @llvm.smax.i64(i64 %11, i64 0)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 0
  call void @llvm.memset.p0i8.i64(i8* %16, i8 %byte, i64 %12, i1 false), !alias.scope !14, !noalias !13
  %17 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %21 = trunc i64 %20 to i32
  %22 = sext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %25 = getelementptr inbounds i8, i8* %24, i64 0
  %26 = sub i64 %22, 0
  %27 = call i8* @nish_str_new(i8* %25, i64 %26)
  ret i8* %27
}

define internal void @checkRanges(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.4 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.5 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.6 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.7 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %2 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %1, i32 -1, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %3 = extractvalue { i1, i32, i32 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i32, i32 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = extractvalue { i1, i32, i32 } %2, 2
  %8 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i32, i32 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = insertvalue { i1, i32, i32 } %11, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %13, 2
  %18 = call i8* @errorOf({ i1, i32, i32 } %17)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.23 to i8*), i8* %18, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %20, i32 0, i32 6, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %22 = extractvalue { i1, i32, i32 } %21, 0
  %23 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = extractvalue { i1, i32, i32 } %21, 1
  %25 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %24, i32* %25, align 4
  %26 = extractvalue { i1, i32, i32 } %21, 2
  %27 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %26, i32* %27, align 4
  %28 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i32, i32 } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  %32 = load i32, i32* %31, align 4
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  %34 = load i32, i32* %33, align 4
  %35 = insertvalue { i1, i32, i32 } %30, i32 %34, 1
  %36 = insertvalue { i1, i32, i32 } %35, i32 %32, 2
  %37 = call i8* @errorOf({ i1, i32, i32 } %36)
  %38 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.24 to i8*), i8* %37, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %39 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %40 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %39, i32 3, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %41 = extractvalue { i1, i32, i32 } %40, 0
  %42 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %41, i1* %42, align 1
  %43 = extractvalue { i1, i32, i32 } %40, 1
  %44 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %43, i32* %44, align 4
  %45 = extractvalue { i1, i32, i32 } %40, 2
  %46 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %45, i32* %46, align 4
  %47 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %48 = load i1, i1* %47, align 1
  %49 = insertvalue { i1, i32, i32 } undef, i1 %48, 0
  %50 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  %51 = load i32, i32* %50, align 4
  %52 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  %53 = load i32, i32* %52, align 4
  %54 = insertvalue { i1, i32, i32 } %49, i32 %53, 1
  %55 = insertvalue { i1, i32, i32 } %54, i32 %51, 2
  %56 = call i8* @errorOf({ i1, i32, i32 } %55)
  %57 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.25 to i8*), i8* %56, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %58 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %59 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %58, i32 2, i32 3, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %60 = extractvalue { i1, i32, i32 } %59, 0
  %61 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %60, i1* %61, align 1
  %62 = extractvalue { i1, i32, i32 } %59, 1
  %63 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %62, i32* %63, align 4
  %64 = extractvalue { i1, i32, i32 } %59, 2
  %65 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %64, i32* %65, align 4
  %66 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %67 = load i1, i1* %66, align 1
  %68 = insertvalue { i1, i32, i32 } undef, i1 %67, 0
  %69 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  %70 = load i32, i32* %69, align 4
  %71 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  %72 = load i32, i32* %71, align 4
  %73 = insertvalue { i1, i32, i32 } %68, i32 %72, 1
  %74 = insertvalue { i1, i32, i32 } %73, i32 %70, 2
  %75 = call i8* @errorOf({ i1, i32, i32 } %74)
  %76 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.26 to i8*), i8* %75, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %77 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %78 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %77, i32 1, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %79 = extractvalue { i1, i32, i32 } %78, 0
  %80 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 0
  store i1 %79, i1* %80, align 1
  %81 = extractvalue { i1, i32, i32 } %78, 1
  %82 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 1
  store i32 %81, i32* %82, align 4
  %83 = extractvalue { i1, i32, i32 } %78, 2
  %84 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 2
  store i32 %83, i32* %84, align 4
  %85 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 0
  %86 = load i1, i1* %85, align 1
  %87 = insertvalue { i1, i32, i32 } undef, i1 %86, 0
  %88 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 2
  %89 = load i32, i32* %88, align 4
  %90 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 1
  %91 = load i32, i32* %90, align 4
  %92 = insertvalue { i1, i32, i32 } %87, i32 %91, 1
  %93 = insertvalue { i1, i32, i32 } %92, i32 %89, 2
  %94 = call i8* @errorOf({ i1, i32, i32 } %93)
  %95 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.27 to i8*), i8* %94, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %96 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %97 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %96, i32 1, i32 0, i32 3)
  %98 = extractvalue { i1, i32, i32 } %97, 0
  %99 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 0
  store i1 %98, i1* %99, align 1
  %100 = extractvalue { i1, i32, i32 } %97, 1
  %101 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 1
  store i32 %100, i32* %101, align 4
  %102 = extractvalue { i1, i32, i32 } %97, 2
  %103 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 2
  store i32 %102, i32* %103, align 4
  %104 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 0
  %105 = load i1, i1* %104, align 1
  %106 = insertvalue { i1, i32, i32 } undef, i1 %105, 0
  %107 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 2
  %108 = load i32, i32* %107, align 4
  %109 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 1
  %110 = load i32, i32* %109, align 4
  %111 = insertvalue { i1, i32, i32 } %106, i32 %110, 1
  %112 = insertvalue { i1, i32, i32 } %111, i32 %108, 2
  %113 = call i8* @errorOf({ i1, i32, i32 } %112)
  %114 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.28 to i8*), i8* %113, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %115 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %116 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %115, i32 6, i32 0, i32 3)
  %117 = extractvalue { i1, i32, i32 } %116, 0
  %118 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 0
  store i1 %117, i1* %118, align 1
  %119 = extractvalue { i1, i32, i32 } %116, 1
  %120 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 1
  store i32 %119, i32* %120, align 4
  %121 = extractvalue { i1, i32, i32 } %116, 2
  %122 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 2
  store i32 %121, i32* %122, align 4
  %123 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 0
  %124 = load i1, i1* %123, align 1
  %125 = insertvalue { i1, i32, i32 } undef, i1 %124, 0
  %126 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 2
  %127 = load i32, i32* %126, align 4
  %128 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 1
  %129 = load i32, i32* %128, align 4
  %130 = insertvalue { i1, i32, i32 } %125, i32 %129, 1
  %131 = insertvalue { i1, i32, i32 } %130, i32 %127, 2
  %132 = call i8* @errorOf({ i1, i32, i32 } %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.29 to i8*), i8* %132, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %134 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %135 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %134, i32 0, i32 0, i32 2)
  %136 = extractvalue { i1, i32, i32 } %135, 0
  %137 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 0
  store i1 %136, i1* %137, align 1
  %138 = extractvalue { i1, i32, i32 } %135, 1
  %139 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 1
  store i32 %138, i32* %139, align 4
  %140 = extractvalue { i1, i32, i32 } %135, 2
  %141 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 2
  store i32 %140, i32* %141, align 4
  %142 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 0
  %143 = load i1, i1* %142, align 1
  %144 = insertvalue { i1, i32, i32 } undef, i1 %143, 0
  %145 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 2
  %146 = load i32, i32* %145, align 4
  %147 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 1
  %148 = load i32, i32* %147, align 4
  %149 = insertvalue { i1, i32, i32 } %144, i32 %148, 1
  %150 = insertvalue { i1, i32, i32 } %149, i32 %146, 2
  %151 = call i8* @errorOf({ i1, i32, i32 } %150)
  %152 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.30 to i8*), i8* %151, i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*))
  %153 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %154 = call i64 @nish_arena_mark()
  %155 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %153)
  %156 = call i8* @nish_arena_keep(i64 %154, i8* %155)
  %157 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.31 to i8*), i8* %156, i8* bitcast ({ i64, [6 x i8] }* @.str.22 to i8*))
  %158 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %159 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %158)
  %160 = xor i1 %159, true
  %161 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.32 to i8*), i1 %160)
  %162 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %163 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %162, i32 -1)
  %164 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.33 to i8*), i32 %163, i32 -1)
  %165 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %166 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %165, i32 5)
  %167 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.34 to i8*), i32 %166, i32 -1)
  %168 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %169 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %168, i32 2)
  %170 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.35 to i8*), i32 %169, i32 1)
  %171 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %172 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %171, i32 99)
  %173 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.36 to i8*), i32 %172, i32 5)
  %174 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %175 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %174, i32 -99)
  %176 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.37 to i8*), i32 %175, i32 0)
  %177 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %178 = call i64 @nish_arena_mark()
  %179 = call i8* @nish.TextBuffer.slice(%struct.TextBuffer* %177, i32 2, i32 4)
  %180 = call i8* @nish_arena_keep(i64 %178, i8* %179)
  %181 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.38 to i8*), i8* %180, i8* bitcast ({ i64, [4 x i8] }* @.str.39 to i8*))
  ret void
}

define internal void @checkCopies(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [6 x i8] }* @.str.40 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %2 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %1, i32 0, i32 1, i32 4)
  %3 = extractvalue { i1, i32, i32 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i32, i32 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = extractvalue { i1, i32, i32 } %2, 2
  %8 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i32, i32 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = insertvalue { i1, i32, i32 } %11, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %13, 2
  %18 = call i8* @errorOf({ i1, i32, i32 } %17)
  %19 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.41 to i8*), i8* %18, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.42 to i8*), i8* %23, i8* bitcast ({ i64, [9 x i8] }* @.str.43 to i8*))
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %25)
  %27 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.44 to i8*), i32 %26, i32 3)
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %28, i32 8, i32 0, i32 3)
  %30 = extractvalue { i1, i32, i32 } %29, 0
  %31 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %30, i1* %31, align 1
  %32 = extractvalue { i1, i32, i32 } %29, 1
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %32, i32* %33, align 4
  %34 = extractvalue { i1, i32, i32 } %29, 2
  %35 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %34, i32* %35, align 4
  %36 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = insertvalue { i1, i32, i32 } undef, i1 %37, 0
  %39 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  %40 = load i32, i32* %39, align 4
  %41 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  %42 = load i32, i32* %41, align 4
  %43 = insertvalue { i1, i32, i32 } %38, i32 %42, 1
  %44 = insertvalue { i1, i32, i32 } %43, i32 %40, 2
  %45 = call i8* @errorOf({ i1, i32, i32 } %44)
  %46 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.45 to i8*), i8* %45, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %47 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %47)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  %51 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.46 to i8*), i8* %50, i8* bitcast ({ i64, [12 x i8] }* @.str.47 to i8*))
  %52 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %53 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %52, i32 0, i32 0, i32 3)
  %54 = extractvalue { i1, i32, i32 } %53, 0
  %55 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %54, i1* %55, align 1
  %56 = extractvalue { i1, i32, i32 } %53, 1
  %57 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %56, i32* %57, align 4
  %58 = extractvalue { i1, i32, i32 } %53, 2
  %59 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %58, i32* %59, align 4
  %60 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = insertvalue { i1, i32, i32 } undef, i1 %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  %64 = load i32, i32* %63, align 4
  %65 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  %66 = load i32, i32* %65, align 4
  %67 = insertvalue { i1, i32, i32 } %62, i32 %66, 1
  %68 = insertvalue { i1, i32, i32 } %67, i32 %64, 2
  %69 = call i8* @errorOf({ i1, i32, i32 } %68)
  %70 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.48 to i8*), i8* %69, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %71 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %72 = call i64 @nish_arena_mark()
  %73 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %71)
  %74 = call i8* @nish_arena_keep(i64 %72, i8* %73)
  %75 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.49 to i8*), i8* %74, i8* bitcast ({ i64, [15 x i8] }* @.str.50 to i8*))
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %77 = call i1 @sameLines(%struct.TextBuffer* %76, i8* bitcast ({ i64, [15 x i8] }* @.str.50 to i8*))
  %78 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.51 to i8*), i1 %77)
  ret void
}

define internal void @checkLines(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8], align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.52 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %2, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %3 = bitcast [5 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 5, i1 false), !alias.scope !14, !noalias !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %7 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %5, i32 0, %struct.nish_array* %6)
  %8 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.53 to i8*), i32 %7, i32 3)
  %9 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %12 = icmp ule i64 0, 3
  %13 = icmp ule i64 3, %11
  %14 = and i1 %12, %13
  br i1 %14, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 3, i64 %11)
  unreachable

bytes.ok:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %17 = getelementptr inbounds i8, i8* %16, i64 0
  %18 = sub i64 3, 0
  %19 = call i8* @nish_str_new(i8* %17, i64 %18)
  %20 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.54 to i8*), i8* %19, i8* bitcast ({ i64, [4 x i8] }* @.str.55 to i8*))
  %21 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %23 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %21, i32 1, %struct.nish_array* %22)
  %24 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [55 x i8] }* @.str.56 to i8*), i32 %23, i32 4)
  %25 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %28 = icmp ule i64 0, 4
  %29 = icmp ule i64 4, %27
  %30 = and i1 %28, %29
  br i1 %30, label %bytes.ok.1, label %bytes.fail.1

bytes.fail.1:
  call void @nish_panic_slice(i64 0, i64 4, i64 %27)
  unreachable

bytes.ok.1:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %33 = getelementptr inbounds i8, i8* %32, i64 0
  %34 = sub i64 4, 0
  %35 = call i8* @nish_str_new(i8* %33, i64 %34)
  %36 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.57 to i8*), i8* %35, i8* bitcast ({ i64, [5 x i8] }* @.str.58 to i8*))
  %37 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %39 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %37, i32 2, %struct.nish_array* %38)
  %40 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.59 to i8*), i32 %39, i32 0)
  %41 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %42 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %43 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %41, i32 4, %struct.nish_array* %42)
  %44 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.60 to i8*), i32 %43, i32 0)
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %47 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %45, i32 -1, %struct.nish_array* %46)
  %48 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.61 to i8*), i32 %47, i32 0)
  %49 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %50 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %49, i32 15, i32 15, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %51 = extractvalue { i1, i32, i32 } %50, 0
  %52 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %51, i1* %52, align 1
  %53 = extractvalue { i1, i32, i32 } %50, 1
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %53, i32* %54, align 4
  %55 = extractvalue { i1, i32, i32 } %50, 2
  %56 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %55, i32* %56, align 4
  %57 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %58 = load i1, i1* %57, align 1
  %59 = insertvalue { i1, i32, i32 } undef, i1 %58, 0
  %60 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %61 = load i32, i32* %60, align 4
  %62 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %63 = load i32, i32* %62, align 4
  %64 = insertvalue { i1, i32, i32 } %59, i32 %63, 1
  %65 = insertvalue { i1, i32, i32 } %64, i32 %61, 2
  %66 = call i8* @errorOf({ i1, i32, i32 } %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.62 to i8*), i8* %66, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %70 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %68, i32 3, %struct.nish_array* %69)
  %71 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.63 to i8*), i32 %70, i32 5)
  %72 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %75 = icmp ule i64 0, 5
  %76 = icmp ule i64 5, %74
  %77 = and i1 %75, %76
  br i1 %77, label %bytes.ok.2, label %bytes.fail.2

bytes.fail.2:
  call void @nish_panic_slice(i64 0, i64 5, i64 %74)
  unreachable

bytes.ok.2:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %80 = getelementptr inbounds i8, i8* %79, i64 0
  %81 = sub i64 5, 0
  %82 = call i8* @nish_str_new(i8* %80, i64 %81)
  %83 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.64 to i8*), i8* %82, i8* bitcast ({ i64, [6 x i8] }* @.str.65 to i8*))
  ret void
}

define internal noundef nonnull align 8 i8* @bytesOf(i32 noundef %a, i32 noundef %b, i32 noundef %c, i32 noundef %d) #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i8], align 8
  %0 = and i32 %a, 255
  %1 = trunc i32 %0 to i8
  %2 = and i32 %b, 255
  %3 = trunc i32 %2 to i8
  %4 = and i32 %c, 255
  %5 = trunc i32 %4 to i8
  %6 = and i32 %d, 255
  %7 = trunc i32 %6 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %8, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %10 = bitcast [4 x i8]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %12 = bitcast i8* %10 to i8*
  %13 = getelementptr inbounds i8, i8* %12, i64 0
  store i8 %1, i8* %13, align 1, !alias.scope !14, !noalias !13, !tbaa !22
  %14 = getelementptr inbounds i8, i8* %12, i64 1
  store i8 %3, i8* %14, align 1, !alias.scope !14, !noalias !13, !tbaa !22
  %15 = getelementptr inbounds i8, i8* %12, i64 2
  store i8 %5, i8* %15, align 1, !alias.scope !14, !noalias !13, !tbaa !22
  %16 = getelementptr inbounds i8, i8* %12, i64 3
  store i8 %7, i8* %16, align 1, !alias.scope !14, !noalias !13, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %20 = getelementptr inbounds i8, i8* %19, i64 0
  %21 = sub i64 4, 0
  %22 = call i8* @nish_str_new(i8* %20, i64 %21)
  ret i8* %22
}

define internal void @checkUtf8(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %isRefused.addr = alloca { i32, [1 x i64] }, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [3 x i8] }* @.str.66 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %2 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %3 = ptrtoint %struct.TextBuffer* %2 to i64
  %4 = insertvalue { i32, [1 x i64] } %1, i64 %3, 1, 0
  store { i32, [1 x i64] } %4, { i32, [1 x i64] }* %isRefused.addr, align 8
  %5 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @bytesOf(i32 97, i32 128, i32 97, i32 97)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  %9 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %5, i8* %8)
  %10 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.67 to i8*), i1 %9)
  %11 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @bytesOf(i32 97, i32 97, i32 230, i32 188)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %11, i8* %14)
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.68 to i8*), i1 %15)
  %17 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @bytesOf(i32 230, i32 188, i32 97, i32 97)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %17, i8* %20)
  %22 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.69 to i8*), i1 %21)
  %23 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @bytesOf(i32 193, i32 191, i32 97, i32 97)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %23, i8* %26)
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.70 to i8*), i1 %27)
  %29 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %30 = call i64 @nish_arena_mark()
  %31 = call i8* @bytesOf(i32 224, i32 159, i32 191, i32 97)
  %32 = call i8* @nish_arena_keep(i64 %30, i8* %31)
  %33 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %29, i8* %32)
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.71 to i8*), i1 %33)
  %35 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @bytesOf(i32 240, i32 143, i32 191, i32 191)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  %39 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %35, i8* %38)
  %40 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.72 to i8*), i1 %39)
  %41 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @bytesOf(i32 237, i32 160, i32 128, i32 97)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  %45 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %41, i8* %44)
  %46 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [12 x i8] }* @.str.73 to i8*), i1 %45)
  %47 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %48 = call i64 @nish_arena_mark()
  %49 = call i8* @bytesOf(i32 244, i32 144, i32 128, i32 128)
  %50 = call i8* @nish_arena_keep(i64 %48, i8* %49)
  %51 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %47, i8* %50)
  %52 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.74 to i8*), i1 %51)
  %53 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %isRefused.addr, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @bytesOf(i32 245, i32 128, i32 128, i32 128)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %53, i8* %56)
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.75 to i8*), i1 %57)
  %59 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  %63 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.31 to i8*), i8* %62, i8* bitcast ({ i64, [3 x i8] }* @.str.66 to i8*))
  %64 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %65 = call i64 @nish_arena_mark()
  %66 = call i8* @bytesOf(i32 244, i32 143, i32 191, i32 191)
  %67 = call i8* @nish_arena_keep(i64 %65, i8* %66)
  %68 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %64, i32 1, i32 1, i8* %67)
  %69 = extractvalue { i1, i32, i32 } %68, 0
  %70 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %69, i1* %70, align 1
  %71 = extractvalue { i1, i32, i32 } %68, 1
  %72 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %71, i32* %72, align 4
  %73 = extractvalue { i1, i32, i32 } %68, 2
  %74 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %73, i32* %74, align 4
  %75 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  %77 = insertvalue { i1, i32, i32 } undef, i1 %76, 0
  %78 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %79 = load i32, i32* %78, align 4
  %80 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %81 = load i32, i32* %80, align 4
  %82 = insertvalue { i1, i32, i32 } %77, i32 %81, 1
  %83 = insertvalue { i1, i32, i32 } %82, i32 %79, 2
  %84 = call i8* @errorOf({ i1, i32, i32 } %83)
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.76 to i8*), i8* %84, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @bytesOf(i32 237, i32 159, i32 191, i32 97)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  %90 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %86, i32 1, i32 1, i8* %89)
  %91 = extractvalue { i1, i32, i32 } %90, 0
  %92 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %91, i1* %92, align 1
  %93 = extractvalue { i1, i32, i32 } %90, 1
  %94 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %93, i32* %94, align 4
  %95 = extractvalue { i1, i32, i32 } %90, 2
  %96 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %95, i32* %96, align 4
  %97 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %98 = load i1, i1* %97, align 1
  %99 = insertvalue { i1, i32, i32 } undef, i1 %98, 0
  %100 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  %101 = load i32, i32* %100, align 4
  %102 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  %103 = load i32, i32* %102, align 4
  %104 = insertvalue { i1, i32, i32 } %99, i32 %103, 1
  %105 = insertvalue { i1, i32, i32 } %104, i32 %101, 2
  %106 = call i8* @errorOf({ i1, i32, i32 } %105)
  %107 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.77 to i8*), i8* %106, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %108 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %109 = call i64 @nish_arena_mark()
  %110 = call i8* @bytesOf(i32 224, i32 160, i32 128, i32 97)
  %111 = call i8* @nish_arena_keep(i64 %109, i8* %110)
  %112 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %108, i32 1, i32 1, i8* %111)
  %113 = extractvalue { i1, i32, i32 } %112, 0
  %114 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = extractvalue { i1, i32, i32 } %112, 1
  %116 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %115, i32* %116, align 4
  %117 = extractvalue { i1, i32, i32 } %112, 2
  %118 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %117, i32* %118, align 4
  %119 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %120 = load i1, i1* %119, align 1
  %121 = insertvalue { i1, i32, i32 } undef, i1 %120, 0
  %122 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  %123 = load i32, i32* %122, align 4
  %124 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  %125 = load i32, i32* %124, align 4
  %126 = insertvalue { i1, i32, i32 } %121, i32 %125, 1
  %127 = insertvalue { i1, i32, i32 } %126, i32 %123, 2
  %128 = call i8* @errorOf({ i1, i32, i32 } %127)
  %129 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.78 to i8*), i8* %128, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %130 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %131 = call i64 @nish_arena_mark()
  %132 = call i8* @bytesOf(i32 240, i32 144, i32 128, i32 128)
  %133 = call i8* @nish_arena_keep(i64 %131, i8* %132)
  %134 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %130, i32 1, i32 1, i8* %133)
  %135 = extractvalue { i1, i32, i32 } %134, 0
  %136 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %135, i1* %136, align 1
  %137 = extractvalue { i1, i32, i32 } %134, 1
  %138 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %137, i32* %138, align 4
  %139 = extractvalue { i1, i32, i32 } %134, 2
  %140 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %139, i32* %140, align 4
  %141 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %142 = load i1, i1* %141, align 1
  %143 = insertvalue { i1, i32, i32 } undef, i1 %142, 0
  %144 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  %145 = load i32, i32* %144, align 4
  %146 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  %147 = load i32, i32* %146, align 4
  %148 = insertvalue { i1, i32, i32 } %143, i32 %147, 1
  %149 = insertvalue { i1, i32, i32 } %148, i32 %145, 2
  %150 = call i8* @errorOf({ i1, i32, i32 } %149)
  %151 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.79 to i8*), i8* %150, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  ret void
}

define internal void @checkLimits(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %isOver.addr = alloca %struct.nish_result.$TextBuffer.en$BufferError*, align 8
  %full.addr = alloca %struct.TextBuffer*, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isLong.addr = alloca %struct.nish_result.$TextBuffer.en$BufferError*, align 8
  %lines.addr = alloca %struct.TextBuffer*, align 8
  %nish_result.i32.en$BufferError.obj.4 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.5 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.6 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.7 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.8 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %loaded.addr = alloca %struct.nish_result.i32.en$BufferError*, align 8
  %nish_result.i32.en$BufferError.obj.9 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @repeated(i8 120, i32 1048577)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* %2)
  store %struct.nish_result.$TextBuffer.en$BufferError* %3, %struct.nish_result.$TextBuffer.en$BufferError** %isOver.addr, align 8
  %4 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %isOver.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %4, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = xor i1 %6, true
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 false)
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %isOver.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %9, i32 0, i32 2
  %11 = load i32, i32* %10, align 4
  %12 = icmp eq i32 %11, 2
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  %14 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.80 to i8*), i1 %13)
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @repeated(i8 120, i32 1048576)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %17)
  store %struct.TextBuffer* %18, %struct.TextBuffer** %full.addr, align 8
  %19 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %20 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %19)
  %21 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.81 to i8*), i32 %20, i32 1048576)
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %23 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %22, i32 5, i32 5, i8* bitcast ({ i64, [2 x i8] }* @.str.83 to i8*))
  %24 = extractvalue { i1, i32, i32 } %23, 0
  %25 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = extractvalue { i1, i32, i32 } %23, 1
  %27 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %26, i32* %27, align 4
  %28 = extractvalue { i1, i32, i32 } %23, 2
  %29 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %28, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = insertvalue { i1, i32, i32 } undef, i1 %31, 0
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %34 = load i32, i32* %33, align 4
  %35 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %36 = load i32, i32* %35, align 4
  %37 = insertvalue { i1, i32, i32 } %32, i32 %36, 1
  %38 = insertvalue { i1, i32, i32 } %37, i32 %34, 2
  %39 = call i8* @errorOf({ i1, i32, i32 } %38)
  %40 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.82 to i8*), i8* %39, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %41 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %42 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %41, i32 5, i32 0, i32 1)
  %43 = extractvalue { i1, i32, i32 } %42, 0
  %44 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %43, i1* %44, align 1
  %45 = extractvalue { i1, i32, i32 } %42, 1
  %46 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %45, i32* %46, align 4
  %47 = extractvalue { i1, i32, i32 } %42, 2
  %48 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %47, i32* %48, align 4
  %49 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = insertvalue { i1, i32, i32 } undef, i1 %50, 0
  %52 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  %53 = load i32, i32* %52, align 4
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  %55 = load i32, i32* %54, align 4
  %56 = insertvalue { i1, i32, i32 } %51, i32 %55, 1
  %57 = insertvalue { i1, i32, i32 } %56, i32 %53, 2
  %58 = call i8* @errorOf({ i1, i32, i32 } %57)
  %59 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.84 to i8*), i8* %58, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %60 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %61 = call { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* %60, i32 1, i32 0)
  %62 = extractvalue { i1, i32, i32 } %61, 0
  %63 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %62, i1* %63, align 1
  %64 = extractvalue { i1, i32, i32 } %61, 1
  %65 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %64, i32* %65, align 4
  %66 = extractvalue { i1, i32, i32 } %61, 2
  %67 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %66, i32* %67, align 4
  %68 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %69 = load i1, i1* %68, align 1
  %70 = insertvalue { i1, i32, i32 } undef, i1 %69, 0
  %71 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  %72 = load i32, i32* %71, align 4
  %73 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  %74 = load i32, i32* %73, align 4
  %75 = insertvalue { i1, i32, i32 } %70, i32 %74, 1
  %76 = insertvalue { i1, i32, i32 } %75, i32 %72, 2
  %77 = call i8* @errorOf({ i1, i32, i32 } %76)
  %78 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.85 to i8*), i8* %77, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %79 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %80 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %79, i32 5, i32 6, i8* bitcast ({ i64, [2 x i8] }* @.str.83 to i8*))
  %81 = extractvalue { i1, i32, i32 } %80, 0
  %82 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %81, i1* %82, align 1
  %83 = extractvalue { i1, i32, i32 } %80, 1
  %84 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %83, i32* %84, align 4
  %85 = extractvalue { i1, i32, i32 } %80, 2
  %86 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %85, i32* %86, align 4
  %87 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %88 = load i1, i1* %87, align 1
  %89 = insertvalue { i1, i32, i32 } undef, i1 %88, 0
  %90 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  %91 = load i32, i32* %90, align 4
  %92 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  %93 = load i32, i32* %92, align 4
  %94 = insertvalue { i1, i32, i32 } %89, i32 %93, 1
  %95 = insertvalue { i1, i32, i32 } %94, i32 %91, 2
  %96 = call i8* @errorOf({ i1, i32, i32 } %95)
  %97 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.86 to i8*), i8* %96, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %98 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %99 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %98)
  %100 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.87 to i8*), i32 %99, i32 1048576)
  %101 = load %struct.TextBuffer*, %struct.TextBuffer** %full.addr, align 8
  %102 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %101, i32 5)
  %103 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.88 to i8*), i32 %102, i32 121)
  %104 = call i64 @nish_arena_mark()
  %105 = call i8* @repeated(i8 10, i32 50000)
  %106 = call i8* @nish_arena_keep(i64 %104, i8* %105)
  %107 = call %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* %106)
  store %struct.nish_result.$TextBuffer.en$BufferError* %107, %struct.nish_result.$TextBuffer.en$BufferError** %isLong.addr, align 8
  %108 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %isLong.addr, align 8
  %109 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %108, i32 0, i32 0
  %110 = load i1, i1* %109, align 1
  %111 = xor i1 %110, true
  %112 = call i1 @llvm.expect.i1(i1 %111, i1 false)
  br i1 %112, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %113 = load %struct.nish_result.$TextBuffer.en$BufferError*, %struct.nish_result.$TextBuffer.en$BufferError** %isLong.addr, align 8
  %114 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %113, i32 0, i32 2
  %115 = load i32, i32* %114, align 4
  %116 = icmp eq i32 %115, 3
  br label %land.end.1

land.end.1:
  %117 = phi i1 [ false, %land.end ], [ %116, %land.rhs.1 ]
  %118 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.89 to i8*), i1 %117)
  %119 = call i64 @nish_arena_mark()
  %120 = call i8* @repeated(i8 10, i32 49999)
  %121 = call i8* @nish_arena_keep(i64 %119, i8* %120)
  %122 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %121)
  store %struct.TextBuffer* %122, %struct.TextBuffer** %lines.addr, align 8
  %123 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %124 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %123)
  %125 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.90 to i8*), i32 %124, i32 50000)
  %126 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %127 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %126, i32 7, i32 7, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %128 = extractvalue { i1, i32, i32 } %127, 0
  %129 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 0
  store i1 %128, i1* %129, align 1
  %130 = extractvalue { i1, i32, i32 } %127, 1
  %131 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 1
  store i32 %130, i32* %131, align 4
  %132 = extractvalue { i1, i32, i32 } %127, 2
  %133 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 2
  store i32 %132, i32* %133, align 4
  %134 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 0
  %135 = load i1, i1* %134, align 1
  %136 = insertvalue { i1, i32, i32 } undef, i1 %135, 0
  %137 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 2
  %138 = load i32, i32* %137, align 4
  %139 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.4, i32 0, i32 1
  %140 = load i32, i32* %139, align 4
  %141 = insertvalue { i1, i32, i32 } %136, i32 %140, 1
  %142 = insertvalue { i1, i32, i32 } %141, i32 %138, 2
  %143 = call i8* @errorOf({ i1, i32, i32 } %142)
  %144 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.91 to i8*), i8* %143, i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*))
  %145 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %146 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %145, i32 7, i32 0, i32 1)
  %147 = extractvalue { i1, i32, i32 } %146, 0
  %148 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 0
  store i1 %147, i1* %148, align 1
  %149 = extractvalue { i1, i32, i32 } %146, 1
  %150 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 1
  store i32 %149, i32* %150, align 4
  %151 = extractvalue { i1, i32, i32 } %146, 2
  %152 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 2
  store i32 %151, i32* %152, align 4
  %153 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 0
  %154 = load i1, i1* %153, align 1
  %155 = insertvalue { i1, i32, i32 } undef, i1 %154, 0
  %156 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 2
  %157 = load i32, i32* %156, align 4
  %158 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.5, i32 0, i32 1
  %159 = load i32, i32* %158, align 4
  %160 = insertvalue { i1, i32, i32 } %155, i32 %159, 1
  %161 = insertvalue { i1, i32, i32 } %160, i32 %157, 2
  %162 = call i8* @errorOf({ i1, i32, i32 } %161)
  %163 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.84 to i8*), i8* %162, i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*))
  %164 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %165 = call { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* %164, i32 1, i32 1)
  %166 = extractvalue { i1, i32, i32 } %165, 0
  %167 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 0
  store i1 %166, i1* %167, align 1
  %168 = extractvalue { i1, i32, i32 } %165, 1
  %169 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 1
  store i32 %168, i32* %169, align 4
  %170 = extractvalue { i1, i32, i32 } %165, 2
  %171 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 2
  store i32 %170, i32* %171, align 4
  %172 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 0
  %173 = load i1, i1* %172, align 1
  %174 = insertvalue { i1, i32, i32 } undef, i1 %173, 0
  %175 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 2
  %176 = load i32, i32* %175, align 4
  %177 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.6, i32 0, i32 1
  %178 = load i32, i32* %177, align 4
  %179 = insertvalue { i1, i32, i32 } %174, i32 %178, 1
  %180 = insertvalue { i1, i32, i32 } %179, i32 %176, 2
  %181 = call i8* @errorOf({ i1, i32, i32 } %180)
  %182 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.85 to i8*), i8* %181, i8* bitcast ({ i64, [6 x i8] }* @.str.20 to i8*))
  %183 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %184 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %183, i32 7, i32 8, i8* bitcast ({ i64, [3 x i8] }* @.str.93 to i8*))
  %185 = extractvalue { i1, i32, i32 } %184, 0
  %186 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 0
  store i1 %185, i1* %186, align 1
  %187 = extractvalue { i1, i32, i32 } %184, 1
  %188 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 1
  store i32 %187, i32* %188, align 4
  %189 = extractvalue { i1, i32, i32 } %184, 2
  %190 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 2
  store i32 %189, i32* %190, align 4
  %191 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 0
  %192 = load i1, i1* %191, align 1
  %193 = insertvalue { i1, i32, i32 } undef, i1 %192, 0
  %194 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 2
  %195 = load i32, i32* %194, align 4
  %196 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.7, i32 0, i32 1
  %197 = load i32, i32* %196, align 4
  %198 = insertvalue { i1, i32, i32 } %193, i32 %197, 1
  %199 = insertvalue { i1, i32, i32 } %198, i32 %195, 2
  %200 = call i8* @errorOf({ i1, i32, i32 } %199)
  %201 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.92 to i8*), i8* %200, i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*))
  %202 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %203 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %202, i32 49999)
  %204 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.94 to i8*), i32 %203, i32 50000)
  %205 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %206 = call i64 @nish_arena_mark()
  %207 = call i8* @repeated(i8 120, i32 1048577)
  %208 = call i8* @nish_arena_keep(i64 %206, i8* %207)
  %209 = call { i1, i32, i32 } @nish.TextBuffer.load(%struct.TextBuffer* %205, i8* %208)
  %210 = extractvalue { i1, i32, i32 } %209, 0
  %211 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 0
  store i1 %210, i1* %211, align 1
  %212 = extractvalue { i1, i32, i32 } %209, 1
  %213 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 1
  store i32 %212, i32* %213, align 4
  %214 = extractvalue { i1, i32, i32 } %209, 2
  %215 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 2
  store i32 %214, i32* %215, align 4
  %216 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 0
  %217 = load i1, i1* %216, align 1
  %218 = insertvalue { i1, i32, i32 } undef, i1 %217, 0
  %219 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 2
  %220 = load i32, i32* %219, align 4
  %221 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.8, i32 0, i32 1
  %222 = load i32, i32* %221, align 4
  %223 = insertvalue { i1, i32, i32 } %218, i32 %222, 1
  %224 = insertvalue { i1, i32, i32 } %223, i32 %220, 2
  %225 = call i8* @errorOf({ i1, i32, i32 } %224)
  %226 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.95 to i8*), i8* %225, i8* bitcast ({ i64, [6 x i8] }* @.str.19 to i8*))
  %227 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %228 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %227)
  %229 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.96 to i8*), i32 %228, i32 50000)
  %230 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %231 = call { i1, i32, i32 } @nish.TextBuffer.load(%struct.TextBuffer* %230, i8* bitcast ({ i64, [4 x i8] }* @.str.97 to i8*))
  %232 = extractvalue { i1, i32, i32 } %231, 0
  %233 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.9, i32 0, i32 0
  store i1 %232, i1* %233, align 1
  %234 = extractvalue { i1, i32, i32 } %231, 1
  %235 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.9, i32 0, i32 1
  store i32 %234, i32* %235, align 4
  %236 = extractvalue { i1, i32, i32 } %231, 2
  %237 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.9, i32 0, i32 2
  store i32 %236, i32* %237, align 4
  store %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.9, %struct.nish_result.i32.en$BufferError** %loaded.addr, align 8
  %238 = load %struct.nish_result.i32.en$BufferError*, %struct.nish_result.i32.en$BufferError** %loaded.addr, align 8
  %239 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %238, i32 0, i32 0
  %240 = load i1, i1* %239, align 1
  %241 = xor i1 %240, true
  %242 = call i1 @llvm.expect.i1(i1 %241, i1 false)
  br i1 %242, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %243 = load %struct.nish_result.i32.en$BufferError*, %struct.nish_result.i32.en$BufferError** %loaded.addr, align 8
  %244 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %243, i32 0, i32 1
  %245 = load i32, i32* %244, align 4
  br label %cond.end

cond.end:
  %246 = phi i32 [ -1, %cond.true ], [ %245, %cond.false ]
  %247 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.98 to i8*), i32 %246, i32 2)
  %248 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %249 = call i64 @nish_arena_mark()
  %250 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %248)
  %251 = call i8* @nish_arena_keep(i64 %249, i8* %250)
  %252 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.99 to i8*), i8* %251, i8* bitcast ({ i64, [4 x i8] }* @.str.97 to i8*))
  %253 = load %struct.TextBuffer*, %struct.TextBuffer** %lines.addr, align 8
  %254 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %253)
  %255 = xor i1 %254, true
  %256 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.100 to i8*), i1 %255)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [15 x i8] }* @.str.101 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkModel(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkArena(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRanges(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCopies(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkLines(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkUtf8(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkLimits(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %8 = call i32 @nish.Suite.done(%struct.Suite* %7)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef zeroext i1 @checkUtf8$arrow0(i8* noundef nonnull noalias readonly align 8 %text, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer) #0 {
entry:
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 1, i32 1, i8* %text)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i32, i32 } %0, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = insertvalue { i1, i32, i32 } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  %11 = load i32, i32* %10, align 4
  %12 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  %13 = load i32, i32* %12, align 4
  %14 = insertvalue { i1, i32, i32 } %9, i32 %13, 1
  %15 = insertvalue { i1, i32, i32 } %14, i32 %11, 2
  %16 = call i8* @errorOf({ i1, i32, i32 } %15)
  %17 = call zeroext i1 @nish_str_eq(i8* %16, i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*))
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = call %struct.nish_result.$TextBuffer.en$BufferError* @nish.makeBuffer(i8* %text)
  %19 = getelementptr inbounds %struct.nish_result.$TextBuffer.en$BufferError, %struct.nish_result.$TextBuffer.en$BufferError* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 false)
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  ret i1 %23
}

define internal noundef zeroext i1 @$ref.0.fr1.str.bool.0({ i32, [1 x i64] } %$env, i8* noundef nonnull noalias readonly align 8 %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.TextBuffer*
  %2 = call i1 @checkUtf8$arrow0(i8* %$a0, %struct.TextBuffer* %1)
  ret i1 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Rng", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"ptr", !1, i64 0}
!6 = !{!"Edit", !2, i64 0, !2, i64 4, !5, i64 8}
!7 = !{!6, !2, i64 0}
!8 = !{!6, !2, i64 4}
!9 = !{!6, !5, i64 8}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"element i8", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
