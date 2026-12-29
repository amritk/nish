%struct.Rng = type { i32 }
%struct.Whole = type { %struct.nish_array*, %struct.LineTokens*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Selection = type { i32, i32, i32 }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.Highlighter = type { i32, i32, %struct.LineLexer*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32 }
%struct.LineTokens = type { i32, i1, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.LineLexer* }
%struct.TokenWalk = type { i32, i32, i32, i32, %struct.TextBuffer*, %struct.Highlighter*, %struct.LineTokens*, i32 }
%struct.LineLexer = type { %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i32, i32, i32 }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"/*\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"*/\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"`\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"${\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"}\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"{\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"(\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c")\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"'\5C\0A\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"//\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" \C3\A9 \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"[1]\0D\0A\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ab \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"#!a\0A\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a = `b$\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"{(1)}`\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"each edit is read in one call\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"each leaves the states of a full read\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [50 x i8] } { i64 49, [50 x i8] c"each reads no line after the state is what it was\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"each leaves the partners of a full read\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"none allocates\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"all read less than a third of \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" lines\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a = (1)\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a thousand lines are read at once\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"each once\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"and no more when nothing changed\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"at all\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a letter costs its line\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a letter taken away too\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a line break costs two\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and one taken away one\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a comment that closes on its line costs it\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"/**/\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"one that does not costs the rest\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"and so does closing it\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the last line costs one\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"undo is an edit\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"another text of as many lines is read\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"an empty one too\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a = `(${1})`\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"seven thousand lines take more than one call\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"which reads its share\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"with those in view\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a bracket that is not read has no partner\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"nor has the one that closes it\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a second\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"a third\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"and the fourth is the last\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a bracket then has one\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"and so has the other\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a view of every line ends too\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"a comment at the top is taken\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"and read from there\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a = `\0Ab`\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a template in view does not wait\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"for the lines above it\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"an edit above it\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"leaves it as it was until then\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"a text ends while letters are typed at its top\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"which read \00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c" lines more than it has\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a bracket at its end has a partner\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"a comment at its top is read to the end\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"a comment opens at the top\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and closes\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a line behind it changes\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and the next one with it\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"the end has the states of a full read\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"the walk stops before the end\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a text opens in it\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"a view past it keeps the comment\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"the lines in view are read once\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"it reaches the view\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the line before the view changes\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"the first line in view keeps its state\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"another text comes\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"b = [2]\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"a line that was never read is plain code\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a\0A\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\0Ab\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a long line is read\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"a walk goes into it\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"up to the last that is kept\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and no further\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nor back into it\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"a(`${{}}`)\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"many calls do not finish\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"and the last leaves the states of a full read\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"with its partners\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"f(a, [\0A  \22(\22, `${ {b} }`, // )\0A], (c)\0A)\0A}(\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"before the first read there are none\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"a text is read\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a bracket closed three lines on\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"and back\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a square one\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"a dollar\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"its brace\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"a brace in it\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one in a string is none\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"one that nothing opens\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"one that nothing closes\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a name\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a place before the text\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"a place past it\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a line the text does not have is empty\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"a partner allocates nothing\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"ui editor tokens update\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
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
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #1
declare noundef i32 @nish.TextBuffer.length(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.boundary(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #4
declare noundef i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.lineEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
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
declare noundef zeroext i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef zeroext i1 @nish.TextBuffer.undo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuffer.redo(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef nonnull align 8 i8* @nish.TextBuffer.held(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.gapSize(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #3
declare noundef i32 @nish.TextBuffer.fromEnd(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.TextBuffer.isRange(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #4
declare { i1, i32, i32 } @nish.TextBuffer.refusal(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #0
declare void @nish.TextBuffer.cut(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #1
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #1
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #1
declare void @nish.Highlighter.constructor(%struct.Highlighter* noundef nonnull noalias align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Highlighter.update(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.tokens(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, %struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare noundef i32 @nish.Highlighter.stateOf(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Highlighter.isInText(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Highlighter.isInTemplate(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Highlighter.partnerOf(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef i32 @nish.Highlighter.openerBefore(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Highlighter.closerAfter(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.open(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef i32 @nish.Highlighter.step(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Highlighter.openIn(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Highlighter.follows(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare void @nish.Highlighter.readLine(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare void @nish.Highlighter.unlink(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Highlighter.readView(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Highlighter.lex(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Highlighter.isKept(%struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare void @nish.Highlighter.compare(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture) #0
declare void @nish.Highlighter.keep(%struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.LineTokens.constructor(%struct.LineTokens* noundef nonnull noalias align 8 dereferenceable(40) nocapture) #1
declare noundef i32 @nish.LineTokens.startOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.endOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.kindOf(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #3
declare noundef i32 @nish.LineTokens.indexAt(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #4
declare noundef i32 @nish.LineTokens.startsBefore(%struct.LineTokens* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef) #4
declare noundef i32 @nish.LineTokens.read(%struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.lexLine(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.LineTokens* noundef nonnull align 8 dereferenceable(40) nocapture) #0
declare void @nish.TokenWalk.constructor(%struct.TokenWalk* noundef nonnull noalias align 8 dereferenceable(48) nocapture, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184), %struct.Highlighter* noundef nonnull align 8 dereferenceable(72)) #1
declare noundef zeroext i1 @nish.TokenWalk.before(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TokenWalk.after(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.TokenWalk.next(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.TokenWalk.previous(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare void @nish.TokenWalk.open(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #0
declare void @nish.TokenWalk.take(%struct.TokenWalk* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.LineLexer.constructor(%struct.LineLexer* noundef nonnull noalias align 8 dereferenceable(64) nocapture) #1
declare void @nish.LineLexer.begin(%struct.LineLexer* noundef nonnull align 8 dereferenceable(64) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef i32 @nish.LineLexer.state(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture) #3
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
declare noundef zeroext i1 @nish.LineLexer.hasSmall(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.LineLexer.isAfterModifier(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.LineLexer.isBeforeName(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #4
declare noundef zeroext i1 @nish.LineLexer.isKeyword(%struct.LineLexer* noundef nonnull readonly align 8 dereferenceable(64) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef, i32 noundef, i32 noundef, i1 noundef zeroext, i1 noundef zeroext, i1 noundef zeroext, i32 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare void @nish_panic_div(i1 noundef zeroext) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #2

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

define internal noundef nonnull align 8 i8* @linesOf(i8* noundef nonnull noalias readonly align 8 nocapture %line, i32 noundef %count) #1 {
entry:
  %lines.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %lines.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %count
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %line, i8** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.nish_array*, %struct.nish_array** %lines.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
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
  %31 = load i8*, i8** %30, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %28
  %34 = load i8*, i8** %33, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %52 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %49, i8* %52, i64 %51, i1 false)
  %53 = getelementptr inbounds i8, i8* %49, i64 %51
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %47
  %58 = load i8*, i8** %57, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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

define internal noundef nonnull align 8 i8* @pieceOf(i32 noundef %pick) #2 {
entry:
  switch i32 %pick, label %sw.default [
    i32 0, label %sw.case
    i32 1, label %sw.case.1
    i32 2, label %sw.case.2
    i32 3, label %sw.case.3
    i32 4, label %sw.case.4
    i32 5, label %sw.case.5
    i32 6, label %sw.case.6
    i32 7, label %sw.case.7
    i32 8, label %sw.case.8
    i32 9, label %sw.case.9
    i32 10, label %sw.case.10
    i32 11, label %sw.case.11
    i32 12, label %sw.case.12
    i32 13, label %sw.case.12
    i32 14, label %sw.case.12
    i32 15, label %sw.case.13
    i32 16, label %sw.case.14
    i32 17, label %sw.case.14
    i32 18, label %sw.case.14
  ]

sw.case:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*)

sw.case.1:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*)

sw.case.2:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*)

sw.case.3:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*)

sw.case.4:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*)

sw.case.5:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*)

sw.case.6:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*)

sw.case.7:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*)

sw.case.8:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*)

sw.case.9:
  ret i8* bitcast ({ i64, [3 x i8] }* @.str.11 to i8*)

sw.case.10:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*)

sw.case.11:
  ret i8* bitcast ({ i64, [6 x i8] }* @.str.13 to i8*)

sw.case.12:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*)

sw.case.13:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*)

sw.case.14:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*)

sw.default:
  ret i8* bitcast ({ i64, [4 x i8] }* @.str.16 to i8*)
}

define internal void @Whole.read(%struct.Whole* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, %struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer) #0 {
entry:
  %line.addr = alloca %struct.nish_array*, align 8
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %states.addr = alloca %struct.nish_array*, align 8
  %before.addr = alloca %struct.nish_array*, align 8
  %partners.addr = alloca %struct.nish_array*, align 8
  %depths.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %fill.at = alloca i64, align 8
  %fill.at.1 = alloca i64, align 8
  %state.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %length.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !20
  store %struct.nish_array* %1, %struct.nish_array** %line.addr, align 8
  %2 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 1
  %3 = load %struct.LineTokens*, %struct.LineTokens** %2, align 8, !tbaa !21
  store %struct.LineTokens* %3, %struct.LineTokens** %tokens.addr, align 8
  %4 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 2
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !22
  store %struct.nish_array* %5, %struct.nish_array** %states.addr, align 8
  %6 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 3
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !23
  store %struct.nish_array* %7, %struct.nish_array** %before.addr, align 8
  %8 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 4
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !24
  store %struct.nish_array* %9, %struct.nish_array** %partners.addr, align 8
  %10 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 6
  %11 = load %struct.nish_array*, %struct.nish_array** %10, align 8, !tbaa !25
  store %struct.nish_array* %11, %struct.nish_array** %depths.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %states.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = load %struct.nish_array*, %struct.nish_array** %before.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = trunc i64 %14 to i32
  %24 = icmp slt i32 %22, %23
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load i32, i32* %i.addr, align 4
  %26 = trunc i64 %19 to i32
  %27 = icmp slt i32 %25, %26
  br label %land.end

land.end:
  %28 = phi i1 [ false, %for.cond ], [ %27, %land.rhs ]
  br i1 %28, label %for.body, label %for.end

for.body:
  %29 = load i32, i32* %i.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = load i32, i32* %i.addr, align 4
  %32 = sext i32 %31 to i64
  %33 = bitcast i8* %16 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %32
  %35 = load i32, i32* %34, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %36 = bitcast i8* %21 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %30
  store i32 %35, i32* %37, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  br label %for.inc

for.inc:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %40 = load %struct.nish_array*, %struct.nish_array** %partners.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %fill.at, align 8
  br label %fill.cond

fill.cond:
  %43 = load i64, i64* %fill.at, align 8
  %44 = icmp slt i64 %43, %42
  br i1 %44, label %fill.body, label %fill.end

fill.body:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %47 = bitcast i8* %46 to i32*
  %48 = getelementptr inbounds i32, i32* %47, i64 %43
  store i32 -2, i32* %48, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %49 = add i64 %43, 1
  store i64 %49, i64* %fill.at, align 8
  br label %fill.cond

fill.end:
  %50 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %fill.at.1, align 8
  br label %fill.cond.1

fill.cond.1:
  %53 = load i64, i64* %fill.at.1, align 8
  %54 = icmp slt i64 %53, %52
  br i1 %54, label %fill.body.1, label %fill.end.1

fill.body.1:
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %57 = bitcast i8* %56 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 %53
  store i32 0, i32* %58, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %59 = add i64 %53, 1
  store i64 %59, i64* %fill.at.1, align 8
  br label %fill.cond.1

fill.end.1:
  store i32 6, i32* %state.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %60 = load %struct.nish_array*, %struct.nish_array** %states.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond.1

for.cond.1:
  %70 = load i32, i32* %i.addr.1, align 4
  %71 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %buffer)
  %72 = icmp slt i32 %70, %71
  br i1 %72, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %73 = load i32, i32* %i.addr.1, align 4
  %74 = trunc i64 %62 to i32
  %75 = icmp slt i32 %73, %74
  br label %land.end.1

land.end.1:
  %76 = phi i1 [ false, %for.cond.1 ], [ %75, %land.rhs.1 ]
  br i1 %76, label %for.body.1, label %for.end.1

for.body.1:
  %77 = load i32, i32* %i.addr.1, align 4
  %78 = sext i32 %77 to i64
  %79 = load i32, i32* %state.addr, align 4
  %80 = bitcast i8* %64 to i32*
  %81 = getelementptr inbounds i32, i32* %80, i64 %78
  store i32 %79, i32* %81, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %82 = load i32, i32* %i.addr.1, align 4
  %83 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %84 = call i32 @nish.TextBuffer.lineInto(%struct.TextBuffer* %buffer, i32 %82, %struct.nish_array* %83)
  store i32 %84, i32* %length.addr, align 4
  %85 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %86 = load i32, i32* %length.addr, align 4
  %87 = load i32, i32* %state.addr, align 4
  %88 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %89 = call i32 @nish.lexLine(%struct.nish_array* %85, i32 0, i32 %86, i32 %87, %struct.LineTokens* %88)
  store i32 %89, i32* %state.addr, align 4
  store i32 0, i32* %j.addr, align 4
  %90 = load %struct.nish_array*, %struct.nish_array** %line.addr, align 8
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  %92 = load i64, i64* %91, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond.2

for.cond.2:
  %95 = load i32, i32* %j.addr, align 4
  %96 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %97 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %96, i32 0, i32 0
  %98 = load i32, i32* %97, align 4, !tbaa !30
  %99 = icmp slt i32 %95, %98
  br i1 %99, label %for.body.2, label %for.end.2

for.body.2:
  %100 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %101 = load i32, i32* %j.addr, align 4
  %102 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %100, i32 %101)
  %103 = icmp eq i32 %102, 10
  br i1 %103, label %if.then, label %if.end

if.then:
  %104 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %105 = load i32, i32* %j.addr, align 4
  %106 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %104, i32 %105)
  %107 = sext i32 %106 to i64
  %108 = icmp ult i64 %107, %92
  br i1 %108, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %107, i64 %92)
  unreachable

bounds.ok:
  %109 = bitcast i8* %94 to i8*
  %110 = getelementptr inbounds i8, i8* %109, i64 %107
  %111 = load i8, i8* %110, align 1, !alias.scope !9, !noalias !8, !tbaa !32
  %112 = zext i8 %111 to i32
  %113 = load i32, i32* %i.addr.1, align 4
  %114 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %buffer, i32 %113)
  %115 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %116 = load i32, i32* %j.addr, align 4
  %117 = call i32 @nish.LineTokens.startOf(%struct.LineTokens* %115, i32 %116)
  %118 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %114, i32 %117)
  %119 = extractvalue { i32, i1 } %118, 0
  %120 = extractvalue { i32, i1 } %118, 1
  br i1 %120, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @Whole.bracket(%struct.Whole* %this, i32 %112, i32 %119)
  br label %if.end

if.end:
  br label %for.inc.2

for.inc.2:
  %121 = load i32, i32* %j.addr, align 4
  %122 = add nsw i32 %121, 1
  store i32 %122, i32* %j.addr, align 4
  br label %for.cond.2

for.end.2:
  br label %for.inc.1

for.inc.1:
  %123 = load i32, i32* %i.addr.1, align 4
  %124 = add nsw i32 %123, 1
  store i32 %124, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Whole.bracket(%struct.Whole* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %c, i32 noundef %at) #0 {
entry:
  %partners.addr = alloca %struct.nish_array*, align 8
  %stack.addr = alloca %struct.nish_array*, align 8
  %depths.addr = alloca %struct.nish_array*, align 8
  %family.addr = alloca i32, align 4
  %side.addr = alloca i32, align 4
  %open.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  store %struct.nish_array* %1, %struct.nish_array** %partners.addr, align 8
  %2 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 5
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !33
  store %struct.nish_array* %3, %struct.nish_array** %stack.addr, align 8
  %4 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !25
  store %struct.nish_array* %5, %struct.nish_array** %depths.addr, align 8
  store i32 0, i32* %family.addr, align 4
  store i32 0, i32* %side.addr, align 4
  %6 = icmp eq i32 %c, 40
  br i1 %6, label %lor.end, label %lor.rhs

lor.rhs:
  %7 = icmp eq i32 %c, 41
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %entry ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then, label %if.else

if.then:
  %9 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %c, i32 40)
  %10 = extractvalue { i32, i1 } %9, 0
  %11 = extractvalue { i32, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %10, i32* %side.addr, align 4
  br label %if.end

if.else:
  %12 = icmp eq i32 %c, 91
  br i1 %12, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %13 = icmp eq i32 %c, 93
  br label %lor.end.1

lor.end.1:
  %14 = phi i1 [ true, %if.else ], [ %13, %lor.rhs.1 ]
  br i1 %14, label %if.then.1, label %if.else.1

if.then.1:
  store i32 1, i32* %family.addr, align 4
  %15 = icmp eq i32 %c, 93
  br i1 %15, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  store i32 %16, i32* %side.addr, align 4
  br label %if.end.1

if.else.1:
  %17 = icmp eq i32 %c, 123
  br i1 %17, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %18 = icmp eq i32 %c, 125
  br label %lor.end.3

lor.end.3:
  %19 = phi i1 [ true, %if.else.1 ], [ %18, %lor.rhs.3 ]
  br i1 %19, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %20 = icmp eq i32 %c, 36
  br label %lor.end.2

lor.end.2:
  %21 = phi i1 [ true, %lor.end.3 ], [ %20, %lor.rhs.2 ]
  br i1 %21, label %if.then.2, label %if.else.2

if.then.2:
  store i32 2, i32* %family.addr, align 4
  %22 = icmp eq i32 %c, 125
  br i1 %22, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %23 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  store i32 %23, i32* %side.addr, align 4
  br label %if.end.2

if.else.2:
  ret void

if.end.2:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %24 = load %struct.nish_array*, %struct.nish_array** %partners.addr, align 8
  %25 = sext i32 %at to i64
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = icmp ult i64 %25, %27
  br i1 %28, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %25, i64 %27)
  unreachable

bounds.ok:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %31 = bitcast i8* %30 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 %25
  store i32 -1, i32* %32, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %33 = load i32, i32* %side.addr, align 4
  %34 = icmp eq i32 %33, 0
  br i1 %34, label %if.then.3, label %if.else.3

if.then.3:
  %35 = load %struct.nish_array*, %struct.nish_array** %stack.addr, align 8
  %36 = load i32, i32* %family.addr, align 4
  %37 = mul nsw i32 %36, 10000
  %38 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %39 = load i32, i32* %family.addr, align 4
  %40 = sext i32 %39 to i64
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %43 = icmp ult i64 %40, %42
  br i1 %43, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %40, i64 %42)
  unreachable

bounds.ok.1:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %40
  %48 = load i32, i32* %47, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %49 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %37, i32 %48)
  %50 = extractvalue { i32, i1 } %49, 0
  %51 = extractvalue { i32, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %52 = sext i32 %50 to i64
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = icmp ult i64 %52, %54
  br i1 %55, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %52, i64 %54)
  unreachable

bounds.ok.2:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %58 = bitcast i8* %57 to i32*
  %59 = getelementptr inbounds i32, i32* %58, i64 %52
  store i32 %at, i32* %59, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %60 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %61 = load i32, i32* %family.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = bitcast i8* %64 to i32*
  %66 = getelementptr inbounds i32, i32* %65, i64 %62
  %67 = load i32, i32* %66, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %67, i32 1)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %69, i32* %66, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  br label %if.end.3

if.else.3:
  %71 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %72 = load i32, i32* %family.addr, align 4
  %73 = sext i32 %72 to i64
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %76 = icmp ult i64 %73, %75
  br i1 %76, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 %73, i64 %75)
  unreachable

bounds.ok.3:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %79 = bitcast i8* %78 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 %73
  %81 = load i32, i32* %80, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %82 = icmp sgt i32 %81, 0
  br i1 %82, label %if.then.4, label %if.end.4

if.then.4:
  %83 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %84 = load i32, i32* %family.addr, align 4
  %85 = sext i32 %84 to i64
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %88 = bitcast i8* %87 to i32*
  %89 = getelementptr inbounds i32, i32* %88, i64 %85
  %90 = load i32, i32* %89, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %91 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %90, i32 1)
  %92 = extractvalue { i32, i1 } %91, 0
  %93 = extractvalue { i32, i1 } %91, 1
  br i1 %93, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %92, i32* %89, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %94 = load %struct.nish_array*, %struct.nish_array** %stack.addr, align 8
  %95 = load i32, i32* %family.addr, align 4
  %96 = mul nsw i32 %95, 10000
  %97 = load %struct.nish_array*, %struct.nish_array** %depths.addr, align 8
  %98 = load i32, i32* %family.addr, align 4
  %99 = sext i32 %98 to i64
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %102 = bitcast i8* %101 to i32*
  %103 = getelementptr inbounds i32, i32* %102, i64 %99
  %104 = load i32, i32* %103, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %105 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %96, i32 %104)
  %106 = extractvalue { i32, i1 } %105, 0
  %107 = extractvalue { i32, i1 } %105, 1
  br i1 %107, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %108 = sext i32 %106 to i64
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 0
  %110 = load i64, i64* %109, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %111 = icmp ult i64 %108, %110
  br i1 %111, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 %108, i64 %110)
  unreachable

bounds.ok.4:
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 2
  %113 = load i8*, i8** %112, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %114 = bitcast i8* %113 to i32*
  %115 = getelementptr inbounds i32, i32* %114, i64 %108
  %116 = load i32, i32* %115, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  store i32 %116, i32* %open.addr, align 4
  %117 = load %struct.nish_array*, %struct.nish_array** %partners.addr, align 8
  %118 = sext i32 %at to i64
  %119 = load i32, i32* %open.addr, align 4
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 2
  %121 = load i8*, i8** %120, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %122 = bitcast i8* %121 to i32*
  %123 = getelementptr inbounds i32, i32* %122, i64 %118
  store i32 %119, i32* %123, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %124 = load %struct.nish_array*, %struct.nish_array** %partners.addr, align 8
  %125 = load i32, i32* %open.addr, align 4
  %126 = sext i32 %125 to i64
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %129 = icmp ult i64 %126, %128
  br i1 %129, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 %126, i64 %128)
  unreachable

bounds.ok.5:
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %132 = bitcast i8* %131 to i32*
  %133 = getelementptr inbounds i32, i32* %132, i64 %126
  store i32 %at, i32* %133, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 1, %if.then ], [ 0, %bounds.ok.1 ], [ 0, %bounds.ok.2 ], [ 1, %if.then.4 ], [ 0, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @Whole.cost(%struct.Whole* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %first, i32 noundef %last, i32 noundef %moved, i32 noundef %count) #0 {
entry:
  %at.addr = alloca i32, align 4
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %last, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %1, i32* %at.addr, align 4
  %3 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 2
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !22, !nonnull !34, !dereferenceable !35, !align !36
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 3
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !23, !nonnull !34, !dereferenceable !35, !align !36
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %while.cond

while.cond:
  %15 = load i32, i32* %at.addr, align 4
  %16 = icmp slt i32 %15, %count
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %at.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = icmp ult i64 %18, %6
  br i1 %19, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %18, i64 %6)
  unreachable

bounds.ok:
  %20 = bitcast i8* %8 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %18
  %22 = load i32, i32* %21, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %23 = load i32, i32* %at.addr, align 4
  %24 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %23, i32 %moved)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %27 = sext i32 %25 to i64
  %28 = icmp ult i64 %27, %12
  br i1 %28, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %27, i64 %12)
  unreachable

bounds.ok.1:
  %29 = bitcast i8* %14 to i32*
  %30 = getelementptr inbounds i32, i32* %29, i64 %27
  %31 = load i32, i32* %30, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %32 = icmp ne i32 %22, %31
  br label %land.end

land.end:
  %33 = phi i1 [ false, %while.cond ], [ %32, %bounds.ok.1 ]
  br i1 %33, label %while.body, label %while.end

while.body:
  %34 = load i32, i32* %at.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %at.addr, align 4
  br label %while.cond

while.end:
  %36 = load i32, i32* %at.addr, align 4
  %37 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %36, i32 %first)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  ret i32 %38

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 1, %bounds.ok ], [ 1, %while.end ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @Whole.constructor(%struct.Whole* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.LineTokens*
  call void @nish.LineTokens.constructor(%struct.LineTokens* %1)
  %2 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 1
  store %struct.LineTokens* %1, %struct.LineTokens** %2, align 8, !tbaa !21
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 4096, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 4096, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = call i8* @nish_alloc_struct(i64 4096)
  call void @llvm.memset.p0i8.i64(i8* align 8 %7, i8 0, i64 4096, i1 false), !alias.scope !9, !noalias !8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 0
  store %struct.nish_array* %4, %struct.nish_array** %9, align 8, !tbaa !20
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 20000, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 20000, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = mul i64 20000, 4
  %15 = call i8* @nish_alloc_struct(i64 %14)
  call void @llvm.memset.p0i8.i64(i8* align 8 %15, i8 0, i64 %14, i1 false), !alias.scope !9, !noalias !8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 2
  store %struct.nish_array* %11, %struct.nish_array** %17, align 8, !tbaa !22
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 20000, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 20000, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = mul i64 20000, 4
  %23 = call i8* @nish_alloc_struct(i64 %22)
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !9, !noalias !8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 3
  store %struct.nish_array* %19, %struct.nish_array** %25, align 8, !tbaa !23
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 100000, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 100000, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %30 = mul i64 100000, 4
  %31 = call i8* @nish_alloc_struct(i64 %30)
  call void @llvm.memset.p0i8.i64(i8* align 8 %31, i8 0, i64 %30, i1 false), !alias.scope !9, !noalias !8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* %31, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 4
  store %struct.nish_array* %27, %struct.nish_array** %33, align 8, !tbaa !24
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_array*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  store i64 30000, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 1
  store i64 30000, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %38 = mul i64 30000, 4
  %39 = call i8* @nish_alloc_struct(i64 %38)
  call void @llvm.memset.p0i8.i64(i8* align 8 %39, i8 0, i64 %38, i1 false), !alias.scope !9, !noalias !8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  store i8* %39, i8** %40, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %41 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 5
  store %struct.nish_array* %35, %struct.nish_array** %41, align 8, !tbaa !33
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_array*
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  store i64 3, i64* %44, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  store i64 3, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %46 = call i8* @nish_alloc_struct(i64 12)
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %48 = bitcast i8* %46 to i32*
  %49 = getelementptr inbounds i32, i32* %48, i64 0
  store i32 0, i32* %49, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %50 = getelementptr inbounds i32, i32* %48, i64 1
  store i32 0, i32* %50, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %51 = getelementptr inbounds i32, i32* %48, i64 2
  store i32 0, i32* %51, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %52 = getelementptr inbounds %struct.Whole, %struct.Whole* %this, i32 0, i32 6
  store %struct.nish_array* %43, %struct.nish_array** %52, align 8, !tbaa !25
  ret void
}

define internal noundef zeroext i1 @isSame(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer, %struct.Highlighter* noundef nonnull readonly align 8 dereferenceable(72) nocapture %highlighter, %struct.Whole* noundef nonnull readonly align 8 dereferenceable(56) nocapture %whole) #0 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.Whole, %struct.Whole* %whole, i32 0, i32 2
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !22
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %buffer)
  %8 = icmp slt i32 %6, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = load i32, i32* %i.addr, align 4
  %10 = call i32 @nish.Highlighter.stateOf(%struct.Highlighter* %highlighter, i32 %9)
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = icmp ult i64 %12, %3
  br i1 %13, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %12, i64 %3)
  unreachable

bounds.ok:
  %14 = bitcast i8* %5 to i32*
  %15 = getelementptr inbounds i32, i32* %14, i64 %12
  %16 = load i32, i32* %15, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %17 = icmp ne i32 %10, %16
  br i1 %17, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i1 true
}

define internal noundef zeroext i1 @arePartners(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture %buffer, %struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture %highlighter, %struct.Whole* noundef nonnull readonly align 8 dereferenceable(56) nocapture %whole, i32 noundef %at) #0 {
entry:
  %wanted.addr = alloca i32, align 4
  %partner.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Whole, %struct.Whole* %whole, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %at to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = load i32, i32* %9, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  store i32 %10, i32* %wanted.addr, align 4
  %11 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %highlighter, %struct.TextBuffer* %buffer, i32 %at)
  store i32 %11, i32* %partner.addr, align 4
  %12 = load i32, i32* %wanted.addr, align 4
  %13 = icmp eq i32 %12, -2
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = icmp sgt i32 %at, 0
  br label %land.end.2

land.end.2:
  %15 = phi i1 [ false, %bounds.ok ], [ %14, %land.rhs.2 ]
  br i1 %15, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %16 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %buffer, i32 %at)
  %17 = icmp eq i32 %16, 123
  br label %land.end.1

land.end.1:
  %18 = phi i1 [ false, %land.end.2 ], [ %17, %land.rhs.1 ]
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = sub nsw i32 %at, 1
  %20 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %buffer, i32 %19)
  %21 = icmp eq i32 %20, 36
  br label %land.end

land.end:
  %22 = phi i1 [ false, %land.end.1 ], [ %21, %land.rhs ]
  br i1 %22, label %if.then, label %if.end

if.then:
  %23 = load i32, i32* %partner.addr, align 4
  %24 = getelementptr inbounds %struct.Whole, %struct.Whole* %whole, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !24
  %26 = sub nsw i32 %at, 1
  %27 = sext i32 %26 to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %29 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %27
  %32 = load i32, i32* %31, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  %33 = icmp slt i32 %32, 0
  br i1 %33, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %34 = getelementptr inbounds %struct.Whole, %struct.Whole* %whole, i32 0, i32 4
  %35 = load %struct.nish_array*, %struct.nish_array** %34, align 8, !tbaa !24
  %36 = sub nsw i32 %at, 1
  %37 = sext i32 %36 to i64
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %39 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 %37
  %42 = load i32, i32* %41, align 4, !alias.scope !9, !noalias !8, !tbaa !27
  br label %cond.end

cond.end:
  %43 = phi i32 [ -1, %cond.true ], [ %42, %cond.false ]
  %44 = icmp eq i32 %23, %43
  ret i1 %44

if.end:
  %45 = load i32, i32* %partner.addr, align 4
  %46 = load i32, i32* %wanted.addr, align 4
  %47 = icmp slt i32 %46, 0
  br i1 %47, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %48 = load i32, i32* %wanted.addr, align 4
  br label %cond.end.1

cond.end.1:
  %49 = phi i32 [ -1, %cond.true.1 ], [ %48, %cond.false.1 ]
  %50 = icmp eq i32 %45, %49
  ret i1 %50
}

define internal void @checkRandom(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rng.addr = alloca %struct.Rng*, align 8
  %Rng.obj = alloca %struct.Rng, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %whole.addr = alloca %struct.Whole*, align 8
  %Whole.obj = alloca %struct.Whole, align 8
  %isRead.addr = alloca i1, align 1
  %isRight.addr = alloca i1, align 1
  %isCheap.addr = alloca i1, align 1
  %isPaired.addr = alloca i1, align 1
  %isFree.addr = alloca i1, align 1
  %read.addr = alloca i32, align 4
  %lines.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %length.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %piece.addr = alloca i8*, align 8
  %count.addr = alloca i32, align 4
  %first.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %start.addr = alloca i32, align 4
  %marked.addr = alloca i64, align 8
  %cost.addr = alloca i32, align 4
  %last.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Rng, %struct.Rng* %Rng.obj, i32 0, i32 0
  store i32 40961, i32* %0, align 4, !tbaa !4
  store %struct.Rng* %Rng.obj, %struct.Rng** %rng.addr, align 8
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.18 to i8*), i8* bitcast ({ i64, [7 x i8] }* @.str.19 to i8*))
  %2 = call i64 @nish_arena_mark()
  %3 = call i8* @linesOf(i8* %1, i32 60)
  %4 = call i8* @nish_arena_keep(i64 %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.17 to i8*), i8* %4)
  %6 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %5)
  store %struct.TextBuffer* %6, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  call void @Whole.constructor(%struct.Whole* %Whole.obj)
  store %struct.Whole* %Whole.obj, %struct.Whole** %whole.addr, align 8
  %7 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @Whole.read(%struct.Whole* %7, %struct.TextBuffer* %8)
  %9 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = call i1 @nish.Highlighter.update(%struct.Highlighter* %9, %struct.TextBuffer* %10, i32 0, i32 10)
  store i1 %11, i1* %isRead.addr, align 1
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %13 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %14 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %15 = call i1 @isSame(%struct.TextBuffer* %12, %struct.Highlighter* %13, %struct.Whole* %14)
  store i1 %15, i1* %isRight.addr, align 1
  store i1 true, i1* %isCheap.addr, align 1
  store i1 true, i1* %isPaired.addr, align 1
  store i1 true, i1* %isFree.addr, align 1
  store i32 0, i32* %read.addr, align 4
  store i32 0, i32* %lines.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = icmp slt i32 %16, 4000
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %18)
  store i32 %19, i32* %length.addr, align 4
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %22 = load i32, i32* %length.addr, align 4
  %23 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 1)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok

ovf.ok:
  %26 = call i32 @Rng.below(%struct.Rng* %21, i32 %24)
  %27 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %20, i32 %26)
  store i32 %27, i32* %from.addr, align 4
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = load i32, i32* %from.addr, align 4
  %30 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %31 = load i32, i32* %length.addr, align 4
  %32 = icmp sgt i32 %31, 1200
  br i1 %32, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %33 = phi i32 [ 9, %cond.true ], [ 3, %cond.false ]
  %34 = call i32 @Rng.below(%struct.Rng* %30, i32 %33)
  %35 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %29, i32 %34)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %38 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %28, i32 %36)
  store i32 %38, i32* %to.addr, align 4
  %39 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %40 = call i32 @Rng.below(%struct.Rng* %39, i32 24)
  %41 = call i8* @pieceOf(i32 %40)
  store i8* %41, i8** %piece.addr, align 8
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %42)
  store i32 %43, i32* %count.addr, align 4
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = load i32, i32* %from.addr, align 4
  %46 = call i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* %44, i32 %45)
  store i32 %46, i32* %first.addr, align 4
  %47 = load i1, i1* %isRead.addr, align 1
  br i1 %47, label %land.rhs, label %land.end

land.rhs:
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %49 = load i32, i32* %from.addr, align 4
  %50 = load i32, i32* %to.addr, align 4
  %51 = load i8*, i8** %piece.addr, align 8
  %52 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %48, i32 %49, i32 %50, i8* %51)
  %53 = extractvalue { i1, i32, i32 } %52, 0
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = extractvalue { i1, i32, i32 } %52, 1
  %56 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %55, i32* %56, align 4
  %57 = extractvalue { i1, i32, i32 } %52, 2
  %58 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %57, i32* %58, align 4
  %59 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  %61 = call i1 @llvm.expect.i1(i1 %60, i1 true)
  br label %land.end

land.end:
  %62 = phi i1 [ false, %ovf.ok.1 ], [ %61, %land.rhs ]
  store i1 %62, i1* %isRead.addr, align 1
  %63 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %64 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @Whole.read(%struct.Whole* %63, %struct.TextBuffer* %64)
  %65 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %66 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %65, i32 0, i32 0
  %67 = load i32, i32* %66, align 4, !tbaa !38
  store i32 %67, i32* %start.addr, align 4
  %68 = call i64 @nish_arena_mark()
  store i64 %68, i64* %marked.addr, align 8
  %69 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %70 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %71 = call i1 @nish.Highlighter.update(%struct.Highlighter* %69, %struct.TextBuffer* %70, i32 0, i32 10)
  br i1 %71, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %72 = load i1, i1* %isRead.addr, align 1
  br label %land.end.1

land.end.1:
  %73 = phi i1 [ false, %land.end ], [ %72, %land.rhs.1 ]
  store i1 %73, i1* %isRead.addr, align 1
  %74 = load i1, i1* %isFree.addr, align 1
  br i1 %74, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %75 = call i64 @nish_arena_mark()
  %76 = load i64, i64* %marked.addr, align 8
  %77 = icmp eq i64 %75, %76
  br label %land.end.2

land.end.2:
  %78 = phi i1 [ false, %land.end.1 ], [ %77, %land.rhs.2 ]
  store i1 %78, i1* %isFree.addr, align 1
  %79 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %80 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %79, i32 0, i32 0
  %81 = load i32, i32* %80, align 4, !tbaa !38
  %82 = load i32, i32* %start.addr, align 4
  %83 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %81, i32 %82)
  %84 = extractvalue { i32, i1 } %83, 0
  %85 = extractvalue { i32, i1 } %83, 1
  br i1 %85, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %84, i32* %cost.addr, align 4
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = load i32, i32* %from.addr, align 4
  %88 = load i8*, i8** %piece.addr, align 8
  %89 = bitcast i8* %88 to i64*
  %90 = load i64, i64* %89, align 8
  %91 = trunc i64 %90 to i32
  %92 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %87, i32 %91)
  %93 = extractvalue { i32, i1 } %92, 0
  %94 = extractvalue { i32, i1 } %92, 1
  br i1 %94, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %95 = call i32 @nish.TextBuffer.lineOf(%struct.TextBuffer* %86, i32 %93)
  store i32 %95, i32* %last.addr, align 4
  %96 = load i1, i1* %isCheap.addr, align 1
  br i1 %96, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %97 = load i32, i32* %cost.addr, align 4
  %98 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %99 = load i32, i32* %first.addr, align 4
  %100 = load i32, i32* %last.addr, align 4
  %101 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %102 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %101)
  %103 = load i32, i32* %count.addr, align 4
  %104 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %102, i32 %103)
  %105 = extractvalue { i32, i1 } %104, 0
  %106 = extractvalue { i32, i1 } %104, 1
  br i1 %106, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %107 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %108 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %107)
  %109 = call i32 @Whole.cost(%struct.Whole* %98, i32 %99, i32 %100, i32 %105, i32 %108)
  %110 = icmp sle i32 %97, %109
  br label %land.end.3

land.end.3:
  %111 = phi i1 [ false, %ovf.ok.3 ], [ %110, %ovf.ok.4 ]
  store i1 %111, i1* %isCheap.addr, align 1
  %112 = load i1, i1* %isRight.addr, align 1
  br i1 %112, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %113 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %114 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %115 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %116 = call i1 @isSame(%struct.TextBuffer* %113, %struct.Highlighter* %114, %struct.Whole* %115)
  br label %land.end.4

land.end.4:
  %117 = phi i1 [ false, %land.end.3 ], [ %116, %land.rhs.4 ]
  store i1 %117, i1* %isRight.addr, align 1
  %118 = load i32, i32* %i.addr, align 4
  %119 = srem i32 %118, 7
  store i32 %119, i32* %at.addr, align 4
  br label %for.cond.1

for.cond.1:
  %120 = load i32, i32* %at.addr, align 4
  %121 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %122 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %121)
  %123 = icmp slt i32 %120, %122
  br i1 %123, label %for.body.1, label %for.end.1

for.body.1:
  %124 = load i1, i1* %isPaired.addr, align 1
  br i1 %124, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %125 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %126 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %127 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %128 = load i32, i32* %at.addr, align 4
  %129 = call i1 @arePartners(%struct.TextBuffer* %125, %struct.Highlighter* %126, %struct.Whole* %127, i32 %128)
  br label %land.end.5

land.end.5:
  %130 = phi i1 [ false, %for.body.1 ], [ %129, %land.rhs.5 ]
  store i1 %130, i1* %isPaired.addr, align 1
  br label %for.inc.1

for.inc.1:
  %131 = load i32, i32* %at.addr, align 4
  %132 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %131, i32 7)
  %133 = extractvalue { i32, i1 } %132, 0
  %134 = extractvalue { i32, i1 } %132, 1
  br i1 %134, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %133, i32* %at.addr, align 4
  br label %for.cond.1

for.end.1:
  %135 = load i32, i32* %read.addr, align 4
  %136 = load i32, i32* %cost.addr, align 4
  %137 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %135, i32 %136)
  %138 = extractvalue { i32, i1 } %137, 0
  %139 = extractvalue { i32, i1 } %137, 1
  br i1 %139, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %138, i32* %read.addr, align 4
  %140 = load i32, i32* %lines.addr, align 4
  %141 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %142 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %141)
  %143 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %140, i32 %142)
  %144 = extractvalue { i32, i1 } %143, 0
  %145 = extractvalue { i32, i1 } %143, 1
  br i1 %145, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i32 %144, i32* %lines.addr, align 4
  br label %for.inc

for.inc:
  %146 = load i32, i32* %i.addr, align 4
  %147 = add nsw i32 %146, 1
  store i32 %147, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %148 = load i1, i1* %isRead.addr, align 1
  %149 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.20 to i8*), i1 %148)
  %150 = load i1, i1* %isRight.addr, align 1
  %151 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.21 to i8*), i1 %150)
  %152 = load i1, i1* %isCheap.addr, align 1
  %153 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [50 x i8] }* @.str.22 to i8*), i1 %152)
  %154 = load i1, i1* %isPaired.addr, align 1
  %155 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.23 to i8*), i1 %154)
  %156 = load i1, i1* %isFree.addr, align 1
  %157 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.24 to i8*), i1 %156)
  %158 = load i32, i32* %lines.addr, align 4
  %159 = call i8* @nish_str_from_i32(i32 %158)
  %160 = call i8* @nish_str_concat(i8* bitcast ({ i64, [31 x i8] }* @.str.25 to i8*), i8* %159)
  %161 = call i8* @nish_str_concat(i8* %160, i8* bitcast ({ i64, [7 x i8] }* @.str.26 to i8*))
  %162 = load i32, i32* %read.addr, align 4
  %163 = load i32, i32* %lines.addr, align 4
  %164 = sdiv i32 %163, 3
  %165 = icmp slt i32 %162, %164
  %166 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %161, i1 %165)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 0, %for.body ], [ 0, %cond.end ], [ 1, %land.end.2 ], [ 0, %ovf.ok.2 ], [ 1, %land.rhs.3 ], [ 0, %for.inc.1 ], [ 0, %for.end.1 ], [ 0, %ovf.ok.6 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @costOf(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Highlighter* noundef nonnull align 8 dereferenceable(72) nocapture %highlighter, i32 noundef %from, i32 noundef %to, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %start.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %highlighter, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !38
  store i32 %1, i32* %start.addr, align 4
  %2 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 %from, i32 %to, i8* %text)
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
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = call i1 @nish.Highlighter.update(%struct.Highlighter* %highlighter, %struct.TextBuffer* %buffer, i32 0, i32 40)
  %14 = xor i1 %13, true
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %entry ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %16 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %highlighter, i32 0, i32 0
  %17 = load i32, i32* %16, align 4, !tbaa !38
  %18 = load i32, i32* %start.addr, align 4
  %19 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %17, i32 %18)
  %20 = extractvalue { i32, i1 } %19, 0
  %21 = extractvalue { i32, i1 } %19, 1
  br i1 %21, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %20

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @checkCosts(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 1000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 0, i32 40)
  %7 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.28 to i8*), i1 %6)
  %8 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %9 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !38
  %11 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.29 to i8*), i32 %10, i32 1000)
  %12 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %13 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %14 = call i1 @nish.Highlighter.update(%struct.Highlighter* %12, %struct.TextBuffer* %13, i32 500, i32 540)
  %15 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.30 to i8*), i1 %14)
  %16 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %17 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %16, i32 0, i32 0
  %18 = load i32, i32* %17, align 4, !tbaa !38
  %19 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.31 to i8*), i32 %18, i32 1000)
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %22 = call i32 @costOf(%struct.TextBuffer* %20, %struct.Highlighter* %21, i32 80, i32 80, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*))
  %23 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.32 to i8*), i32 %22, i32 1)
  %24 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %25 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %26 = call i32 @costOf(%struct.TextBuffer* %24, %struct.Highlighter* %25, i32 80, i32 81, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %27 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.34 to i8*), i32 %26, i32 1)
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %30 = call i32 @costOf(%struct.TextBuffer* %28, %struct.Highlighter* %29, i32 81, i32 81, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %31 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.35 to i8*), i32 %30, i32 2)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %34 = call i32 @costOf(%struct.TextBuffer* %32, %struct.Highlighter* %33, i32 81, i32 82, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %35 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.36 to i8*), i32 %34, i32 1)
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %38 = call i32 @costOf(%struct.TextBuffer* %36, %struct.Highlighter* %37, i32 80, i32 80, i8* bitcast ({ i64, [5 x i8] }* @.str.38 to i8*))
  %39 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.37 to i8*), i32 %38, i32 1)
  %40 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %41 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %42 = call i32 @costOf(%struct.TextBuffer* %40, %struct.Highlighter* %41, i32 82, i32 84, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %43 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.39 to i8*), i32 %42, i32 990)
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %46 = call i32 @costOf(%struct.TextBuffer* %44, %struct.Highlighter* %45, i32 82, i32 82, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %47 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.40 to i8*), i32 %46, i32 990)
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %49 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %50)
  %52 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %53 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %52)
  %54 = call i32 @costOf(%struct.TextBuffer* %48, %struct.Highlighter* %49, i32 %51, i32 %53, i8* bitcast ({ i64, [2 x i8] }* @.str.42 to i8*))
  %55 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.41 to i8*), i32 %54, i32 1)
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %57 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %57, align 4, !tbaa !40
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %58, align 4, !tbaa !41
  %59 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %59, align 4, !tbaa !42
  %60 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %56, %struct.Selection* %Selection.obj)
  br i1 %60, label %land.rhs, label %land.end

land.rhs:
  %61 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %62 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %63 = call i1 @nish.Highlighter.update(%struct.Highlighter* %61, %struct.TextBuffer* %62, i32 0, i32 40)
  br label %land.end

land.end:
  %64 = phi i1 [ false, %entry ], [ %63, %land.rhs ]
  %65 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.43 to i8*), i1 %64)
  %66 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %67 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %69 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %68)
  %70 = call i32 @costOf(%struct.TextBuffer* %66, %struct.Highlighter* %67, i32 0, i32 %69, i8* bitcast ({ i64, [2 x i8] }* @.str.45 to i8*))
  %71 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.44 to i8*), i32 %70, i32 1)
  %72 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %73 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %74 = call i32 @costOf(%struct.TextBuffer* %72, %struct.Highlighter* %73, i32 0, i32 1, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %75 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.46 to i8*), i32 %74, i32 1)
  ret void
}

define internal void @checkCut(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %LineTokens.obj = alloca %struct.LineTokens, align 8
  %end.addr = alloca i32, align 4
  %wide.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj.1 = alloca %struct.Highlighter, align 8
  %calls.addr = alloca i32, align 4
  %isOpen.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [13 x i8] }* @.str.47 to i8*), i32 7000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.LineTokens.constructor(%struct.LineTokens* %LineTokens.obj)
  store %struct.LineTokens* %LineTokens.obj, %struct.LineTokens** %tokens.addr, align 8
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 5000, i32 5040)
  %7 = xor i1 %6, true
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [45 x i8] }* @.str.48 to i8*), i1 %7)
  %9 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %10 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !38
  %12 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.49 to i8*), i32 %11, i32 2000)
  %13 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %14 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %15 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %13, %struct.TextBuffer* %14, i32 5020, %struct.LineTokens* %15)
  %16 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %17 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %16, i32 0, i32 0
  %18 = load i32, i32* %17, align 4, !tbaa !30
  %19 = icmp eq i32 %18, 7
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %21 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %20, i32 4)
  %22 = icmp eq i32 %21, 5
  br label %land.end

land.end:
  %23 = phi i1 [ false, %entry ], [ %22, %land.rhs ]
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.50 to i8*), i1 %23)
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %25)
  store i32 %26, i32* %end.addr, align 4
  %27 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = load i32, i32* %end.addr, align 4
  %30 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %29, i32 6)
  %31 = extractvalue { i32, i1 } %30, 0
  %32 = extractvalue { i32, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok

ovf.ok:
  %33 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %27, %struct.TextBuffer* %28, i32 %31)
  %34 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.51 to i8*), i32 %33, i32 -1)
  %35 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = load i32, i32* %end.addr, align 4
  %38 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %37, i32 3)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %41 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %35, %struct.TextBuffer* %36, i32 %39)
  %42 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.52 to i8*), i32 %41, i32 -1)
  %43 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = call i1 @nish.Highlighter.update(%struct.Highlighter* %43, %struct.TextBuffer* %44, i32 5000, i32 5040)
  %46 = xor i1 %45, true
  %47 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.53 to i8*), i1 %46)
  %48 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %49 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %50 = call i1 @nish.Highlighter.update(%struct.Highlighter* %48, %struct.TextBuffer* %49, i32 5000, i32 5040)
  %51 = xor i1 %50, true
  %52 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.54 to i8*), i1 %51)
  %53 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %54 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %55 = call i1 @nish.Highlighter.update(%struct.Highlighter* %53, %struct.TextBuffer* %54, i32 5000, i32 5040)
  %56 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.55 to i8*), i1 %55)
  %57 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %58 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %59 = load i32, i32* %end.addr, align 4
  %60 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %59, i32 6)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %63 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %57, %struct.TextBuffer* %58, i32 %61)
  %64 = load i32, i32* %end.addr, align 4
  %65 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %64, i32 3)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %68 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.56 to i8*), i32 %63, i32 %66)
  %69 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %70 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %71 = load i32, i32* %end.addr, align 4
  %72 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %71, i32 3)
  %73 = extractvalue { i32, i1 } %72, 0
  %74 = extractvalue { i32, i1 } %72, 1
  br i1 %74, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %75 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %69, %struct.TextBuffer* %70, i32 %73)
  %76 = load i32, i32* %end.addr, align 4
  %77 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %76, i32 6)
  %78 = extractvalue { i32, i1 } %77, 0
  %79 = extractvalue { i32, i1 } %77, 1
  br i1 %79, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %80 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [21 x i8] }* @.str.57 to i8*), i32 %75, i32 %78)
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj.1)
  store %struct.Highlighter* %Highlighter.obj.1, %struct.Highlighter** %wide.addr, align 8
  store i32 1, i32* %calls.addr, align 4
  br label %while.cond

while.cond:
  %81 = load %struct.Highlighter*, %struct.Highlighter** %wide.addr, align 8
  %82 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %83 = call i1 @nish.Highlighter.update(%struct.Highlighter* %81, %struct.TextBuffer* %82, i32 1, i32 6999)
  %84 = xor i1 %83, true
  br i1 %84, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %85 = load i32, i32* %calls.addr, align 4
  %86 = icmp slt i32 %85, 100
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %while.cond ], [ %86, %land.rhs.1 ]
  br i1 %87, label %while.body, label %while.end

while.body:
  %88 = load i32, i32* %calls.addr, align 4
  %89 = add nsw i32 %88, 1
  store i32 %89, i32* %calls.addr, align 4
  br label %while.cond

while.end:
  %90 = load i32, i32* %calls.addr, align 4
  %91 = icmp slt i32 %90, 10
  %92 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.58 to i8*), i1 %91)
  %93 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %94 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %93, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %95 = extractvalue { i1, i32, i32 } %94, 0
  %96 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %95, i1* %96, align 1
  %97 = extractvalue { i1, i32, i32 } %94, 1
  %98 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %97, i32* %98, align 4
  %99 = extractvalue { i1, i32, i32 } %94, 2
  %100 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %99, i32* %100, align 4
  %101 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %102 = load i1, i1* %101, align 1
  %103 = call i1 @llvm.expect.i1(i1 %102, i1 true)
  store i1 %103, i1* %isOpen.addr, align 1
  %104 = load i1, i1* %isOpen.addr, align 1
  br i1 %104, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %105 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %106 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %107 = call i1 @nish.Highlighter.update(%struct.Highlighter* %105, %struct.TextBuffer* %106, i32 3000, i32 3040)
  %108 = xor i1 %107, true
  br label %land.end.2

land.end.2:
  %109 = phi i1 [ false, %while.end ], [ %108, %land.rhs.2 ]
  %110 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.59 to i8*), i1 %109)
  %111 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %112 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %113 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %111, %struct.TextBuffer* %112, i32 1, %struct.LineTokens* %113)
  %114 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %115 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %114, i32 0, i32 0
  %116 = load i32, i32* %115, align 4, !tbaa !30
  %117 = icmp eq i32 %116, 1
  br i1 %117, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %118 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %119 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %118, i32 0)
  %120 = icmp eq i32 %119, 9
  br label %land.end.3

land.end.3:
  %121 = phi i1 [ false, %land.end.2 ], [ %120, %land.rhs.3 ]
  %122 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.60 to i8*), i1 %121)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @checkView(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %LineTokens.obj = alloca %struct.LineTokens, align 8
  %isOpen.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [9 x i8] }* @.str.61 to i8*), i32 3500)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.LineTokens.constructor(%struct.LineTokens* %LineTokens.obj)
  store %struct.LineTokens* %LineTokens.obj, %struct.LineTokens** %tokens.addr, align 8
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 5000, i32 5040)
  %7 = xor i1 %6, true
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.62 to i8*), i1 %7)
  %9 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %9, %struct.TextBuffer* %10, i32 5001, %struct.LineTokens* %11)
  %12 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %13 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %12, i32 0, i32 0
  %14 = load i32, i32* %13, align 4, !tbaa !30
  %15 = icmp sgt i32 %14, 0
  br i1 %15, label %land.rhs, label %land.end

land.rhs:
  %16 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %17 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %16, i32 0)
  %18 = icmp eq i32 %17, 7
  br label %land.end

land.end:
  %19 = phi i1 [ false, %entry ], [ %18, %land.rhs ]
  %20 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.63 to i8*), i1 %19)
  br label %while.cond

while.cond:
  %21 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %23 = call i1 @nish.Highlighter.update(%struct.Highlighter* %21, %struct.TextBuffer* %22, i32 5000, i32 5040)
  %24 = xor i1 %23, true
  br i1 %24, label %while.body, label %while.end

while.body:
  br label %while.cond

while.end:
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %25, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %27 = extractvalue { i1, i32, i32 } %26, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = extractvalue { i1, i32, i32 } %26, 1
  %30 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %29, i32* %30, align 4
  %31 = extractvalue { i1, i32, i32 } %26, 2
  %32 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %31, i32* %32, align 4
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  %35 = call i1 @llvm.expect.i1(i1 %34, i1 true)
  store i1 %35, i1* %isOpen.addr, align 1
  %36 = load i1, i1* %isOpen.addr, align 1
  br i1 %36, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %37 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = call i1 @nish.Highlighter.update(%struct.Highlighter* %37, %struct.TextBuffer* %38, i32 5001, i32 5040)
  %40 = xor i1 %39, true
  br label %land.end.1

land.end.1:
  %41 = phi i1 [ false, %while.end ], [ %40, %land.rhs.1 ]
  %42 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.64 to i8*), i1 %41)
  %43 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %43, %struct.TextBuffer* %44, i32 5001, %struct.LineTokens* %45)
  %46 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %47 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %46, i32 0, i32 0
  %48 = load i32, i32* %47, align 4, !tbaa !30
  %49 = icmp sgt i32 %48, 0
  br i1 %49, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %50 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %51 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %50, i32 0)
  %52 = icmp eq i32 %51, 7
  br label %land.end.2

land.end.2:
  %53 = phi i1 [ false, %land.end.1 ], [ %52, %land.rhs.2 ]
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.65 to i8*), i1 %53)
  ret void
}

define internal void @checkTyping(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %calls.addr = alloca i32, align 4
  %typed.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %extra.addr = alloca i32, align 4
  %other.addr = alloca %struct.TextBuffer*, align 8
  %half.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj.1 = alloca %struct.Highlighter, align 8
  %isOpen.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 40000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  store i32 1, i32* %calls.addr, align 4
  store i32 0, i32* %typed.addr, align 4
  br label %while.cond

while.cond:
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 0, i32 40)
  %7 = xor i1 %6, true
  br i1 %7, label %land.rhs, label %land.end

land.rhs:
  %8 = load i32, i32* %calls.addr, align 4
  %9 = icmp slt i32 %8, 100
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load i32, i32* %calls.addr, align 4
  %12 = srem i32 %11, 3
  %13 = icmp eq i32 %12, 0
  br i1 %13, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %14 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %15 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %14, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*))
  %16 = extractvalue { i1, i32, i32 } %15, 0
  %17 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = extractvalue { i1, i32, i32 } %15, 1
  %19 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %18, i32* %19, align 4
  %20 = extractvalue { i1, i32, i32 } %15, 2
  %21 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %20, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  br label %land.end.1

land.end.1:
  %25 = phi i1 [ false, %while.body ], [ %24, %land.rhs.1 ]
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = load i32, i32* %typed.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %typed.addr, align 4
  br label %if.end

if.end:
  %28 = load i32, i32* %calls.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %calls.addr, align 4
  br label %while.cond

while.end:
  %30 = load i32, i32* %calls.addr, align 4
  %31 = icmp slt i32 %30, 100
  br i1 %31, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %32 = load i32, i32* %typed.addr, align 4
  %33 = icmp sgt i32 %32, 2
  br label %land.end.2

land.end.2:
  %34 = phi i1 [ false, %while.end ], [ %33, %land.rhs.2 ]
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.66 to i8*), i1 %34)
  %36 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %37 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %36, i32 0, i32 0
  %38 = load i32, i32* %37, align 4, !tbaa !38
  %39 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %38, i32 40000)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  br i1 %41, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %40, i32* %extra.addr, align 4
  %42 = load i32, i32* %extra.addr, align 4
  %43 = call i8* @nish_str_from_i32(i32 %42)
  %44 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.67 to i8*), i8* %43)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [24 x i8] }* @.str.68 to i8*))
  %46 = load i32, i32* %extra.addr, align 4
  %47 = load i32, i32* %typed.addr, align 4
  %48 = icmp sge i32 %46, %47
  br i1 %48, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %49 = load i32, i32* %extra.addr, align 4
  %50 = load i32, i32* %calls.addr, align 4
  %51 = mul nsw i32 41, %50
  %52 = icmp slt i32 %49, %51
  br label %land.end.3

land.end.3:
  %53 = phi i1 [ false, %ovf.ok ], [ %52, %land.rhs.3 ]
  %54 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* %45, i1 %53)
  %55 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %57 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %58 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %57)
  %59 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %58, i32 1)
  %60 = extractvalue { i32, i1 } %59, 0
  %61 = extractvalue { i32, i1 } %59, 1
  br i1 %61, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %62 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %55, %struct.TextBuffer* %56, i32 %60)
  %63 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %64 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %63)
  %65 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %64, i32 3)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %68 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.69 to i8*), i32 %62, i32 %66)
  %69 = call i64 @nish_arena_mark()
  %70 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 40000)
  %71 = call i8* @nish_arena_keep(i64 %69, i8* %70)
  %72 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %71)
  store %struct.TextBuffer* %72, %struct.TextBuffer** %other.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj.1)
  store %struct.Highlighter* %Highlighter.obj.1, %struct.Highlighter** %half.addr, align 8
  %73 = load %struct.Highlighter*, %struct.Highlighter** %half.addr, align 8
  %74 = load %struct.TextBuffer*, %struct.TextBuffer** %other.addr, align 8
  %75 = call i1 @nish.Highlighter.update(%struct.Highlighter* %73, %struct.TextBuffer* %74, i32 0, i32 40)
  %76 = load %struct.Highlighter*, %struct.Highlighter** %half.addr, align 8
  %77 = load %struct.TextBuffer*, %struct.TextBuffer** %other.addr, align 8
  %78 = call i1 @nish.Highlighter.update(%struct.Highlighter* %76, %struct.TextBuffer* %77, i32 0, i32 40)
  %79 = load %struct.TextBuffer*, %struct.TextBuffer** %other.addr, align 8
  %80 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %79, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %81 = extractvalue { i1, i32, i32 } %80, 0
  %82 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %81, i1* %82, align 1
  %83 = extractvalue { i1, i32, i32 } %80, 1
  %84 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %83, i32* %84, align 4
  %85 = extractvalue { i1, i32, i32 } %80, 2
  %86 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %85, i32* %86, align 4
  %87 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %88 = load i1, i1* %87, align 1
  %89 = call i1 @llvm.expect.i1(i1 %88, i1 true)
  store i1 %89, i1* %isOpen.addr, align 1
  store i32 1, i32* %calls.addr, align 4
  br label %while.cond.1

while.cond.1:
  %90 = load %struct.Highlighter*, %struct.Highlighter** %half.addr, align 8
  %91 = load %struct.TextBuffer*, %struct.TextBuffer** %other.addr, align 8
  %92 = call i1 @nish.Highlighter.update(%struct.Highlighter* %90, %struct.TextBuffer* %91, i32 0, i32 40)
  %93 = xor i1 %92, true
  br i1 %93, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %94 = load i32, i32* %calls.addr, align 4
  %95 = icmp slt i32 %94, 100
  br label %land.end.4

land.end.4:
  %96 = phi i1 [ false, %while.cond.1 ], [ %95, %land.rhs.4 ]
  br i1 %96, label %while.body.1, label %while.end.1

while.body.1:
  %97 = load i32, i32* %calls.addr, align 4
  %98 = add nsw i32 %97, 1
  store i32 %98, i32* %calls.addr, align 4
  br label %while.cond.1

while.end.1:
  %99 = load i1, i1* %isOpen.addr, align 1
  br i1 %99, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %100 = load i32, i32* %calls.addr, align 4
  %101 = icmp slt i32 %100, 100
  br label %land.end.6

land.end.6:
  %102 = phi i1 [ false, %while.end.1 ], [ %101, %land.rhs.6 ]
  br i1 %102, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %103 = load %struct.Highlighter*, %struct.Highlighter** %half.addr, align 8
  %104 = call i32 @nish.Highlighter.stateOf(%struct.Highlighter* %103, i32 39999)
  %105 = load %struct.Highlighter*, %struct.Highlighter** %half.addr, align 8
  %106 = call i32 @nish.Highlighter.stateOf(%struct.Highlighter* %105, i32 1)
  %107 = icmp eq i32 %104, %106
  br label %land.end.5

land.end.5:
  %108 = phi i1 [ false, %land.end.6 ], [ %107, %land.rhs.5 ]
  %109 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.70 to i8*), i1 %108)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @checkBehind(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %whole.addr = alloca %struct.Whole*, align 8
  %Whole.obj = alloca %struct.Whole, align 8
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %LineTokens.obj = alloca %struct.LineTokens, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %calls.addr = alloca i32, align 4
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 10000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  call void @Whole.constructor(%struct.Whole* %Whole.obj)
  store %struct.Whole* %Whole.obj, %struct.Whole** %whole.addr, align 8
  call void @nish.LineTokens.constructor(%struct.LineTokens* %LineTokens.obj)
  store %struct.LineTokens* %LineTokens.obj, %struct.LineTokens** %tokens.addr, align 8
  br label %while.cond

while.cond:
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 5000, i32 5040)
  %7 = xor i1 %6, true
  br i1 %7, label %while.body, label %while.end

while.body:
  br label %while.cond

while.end:
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %8, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %10 = extractvalue { i1, i32, i32 } %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = extractvalue { i1, i32, i32 } %9, 1
  %13 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %12, i32* %13, align 4
  %14 = extractvalue { i1, i32, i32 } %9, 2
  %15 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %14, i32* %15, align 4
  %16 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = call i1 @nish.Highlighter.update(%struct.Highlighter* %19, %struct.TextBuffer* %20, i32 5000, i32 5040)
  %22 = xor i1 %21, true
  br label %land.end

land.end:
  %23 = phi i1 [ false, %while.end ], [ %22, %land.rhs ]
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.71 to i8*), i1 %23)
  %25 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %26 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %25, i32 0, i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %27 = extractvalue { i1, i32, i32 } %26, 0
  %28 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = extractvalue { i1, i32, i32 } %26, 1
  %30 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %29, i32* %30, align 4
  %31 = extractvalue { i1, i32, i32 } %26, 2
  %32 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %31, i32* %32, align 4
  %33 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  %35 = call i1 @llvm.expect.i1(i1 %34, i1 true)
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %37 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %38 = call i1 @nish.Highlighter.update(%struct.Highlighter* %36, %struct.TextBuffer* %37, i32 5000, i32 5040)
  %39 = xor i1 %38, true
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %land.end ], [ %39, %land.rhs.1 ]
  %41 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.72 to i8*), i1 %40)
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %44 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %43, i32 5020)
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %46 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %45, i32 5020)
  %47 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %42, i32 %44, i32 %46, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %48 = extractvalue { i1, i32, i32 } %47, 0
  %49 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %48, i1* %49, align 1
  %50 = extractvalue { i1, i32, i32 } %47, 1
  %51 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %50, i32* %51, align 4
  %52 = extractvalue { i1, i32, i32 } %47, 2
  %53 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %52, i32* %53, align 4
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %55 = load i1, i1* %54, align 1
  %56 = call i1 @llvm.expect.i1(i1 %55, i1 true)
  %57 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.73 to i8*), i1 %56)
  %58 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %59 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %60 = call i1 @nish.Highlighter.update(%struct.Highlighter* %58, %struct.TextBuffer* %59, i32 5000, i32 5040)
  %61 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %62 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %63 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %61, %struct.TextBuffer* %62, i32 5021, %struct.LineTokens* %63)
  %64 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %65 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %64, i32 0, i32 0
  %66 = load i32, i32* %65, align 4, !tbaa !30
  %67 = icmp sgt i32 %66, 0
  br i1 %67, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %68 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %69 = call i32 @nish.LineTokens.kindOf(%struct.LineTokens* %68, i32 0)
  %70 = icmp eq i32 %69, 7
  br label %land.end.2

land.end.2:
  %71 = phi i1 [ false, %land.end.1 ], [ %70, %land.rhs.2 ]
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.74 to i8*), i1 %71)
  store i32 0, i32* %calls.addr, align 4
  br label %while.cond.1

while.cond.1:
  %73 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %74 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %75 = call i1 @nish.Highlighter.update(%struct.Highlighter* %73, %struct.TextBuffer* %74, i32 5000, i32 5040)
  %76 = xor i1 %75, true
  br i1 %76, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %77 = load i32, i32* %calls.addr, align 4
  %78 = icmp slt i32 %77, 100
  br label %land.end.3

land.end.3:
  %79 = phi i1 [ false, %while.cond.1 ], [ %78, %land.rhs.3 ]
  br i1 %79, label %while.body.1, label %while.end.1

while.body.1:
  %80 = load i32, i32* %calls.addr, align 4
  %81 = add nsw i32 %80, 1
  store i32 %81, i32* %calls.addr, align 4
  br label %while.cond.1

while.end.1:
  %82 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %83 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @Whole.read(%struct.Whole* %82, %struct.TextBuffer* %83)
  %84 = load i32, i32* %calls.addr, align 4
  %85 = icmp slt i32 %84, 100
  br i1 %85, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %88 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %89 = call i1 @isSame(%struct.TextBuffer* %86, %struct.Highlighter* %87, %struct.Whole* %88)
  br label %land.end.4

land.end.4:
  %90 = phi i1 [ false, %while.end.1 ], [ %89, %land.rhs.4 ]
  %91 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [38 x i8] }* @.str.75 to i8*), i1 %90)
  ret void
}

define internal void @checkStale(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 10000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  br label %while.cond

while.cond:
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 0, i32 40)
  %7 = xor i1 %6, true
  br i1 %7, label %while.body, label %while.end

while.body:
  br label %while.cond

while.end:
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %8, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %10 = extractvalue { i1, i32, i32 } %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = extractvalue { i1, i32, i32 } %9, 1
  %13 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %12, i32* %13, align 4
  %14 = extractvalue { i1, i32, i32 } %9, 2
  %15 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %14, i32* %15, align 4
  %16 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 true)
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = call i1 @nish.Highlighter.update(%struct.Highlighter* %19, %struct.TextBuffer* %20, i32 0, i32 40)
  %22 = xor i1 %21, true
  br label %land.end

land.end:
  %23 = phi i1 [ false, %while.end ], [ %22, %land.rhs ]
  %24 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.71 to i8*), i1 %23)
  %25 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %26 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %25, i32 5000)
  %27 = xor i1 %26, true
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.76 to i8*), i1 %27)
  %29 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %30 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %29, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %31 = extractvalue { i1, i32, i32 } %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = extractvalue { i1, i32, i32 } %30, 1
  %34 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %33, i32* %34, align 4
  %35 = extractvalue { i1, i32, i32 } %30, 2
  %36 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %35, i32* %36, align 4
  %37 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %38 = load i1, i1* %37, align 1
  %39 = call i1 @llvm.expect.i1(i1 %38, i1 true)
  br i1 %39, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %40 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %41 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %42 = call i1 @nish.Highlighter.update(%struct.Highlighter* %40, %struct.TextBuffer* %41, i32 2000, i32 2040)
  %43 = xor i1 %42, true
  br label %land.end.1

land.end.1:
  %44 = phi i1 [ false, %land.end ], [ %43, %land.rhs.1 ]
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.77 to i8*), i1 %44)
  %46 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %47 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %46, i32 2000)
  %48 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.78 to i8*), i1 %47)
  ret void
}

define internal void @checkFirst(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %before.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.27 to i8*), i32 10000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  br label %while.cond

while.cond:
  %4 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = call i1 @nish.Highlighter.update(%struct.Highlighter* %4, %struct.TextBuffer* %5, i32 5000, i32 5040)
  %7 = xor i1 %6, true
  br i1 %7, label %while.body, label %while.end

while.body:
  br label %while.cond

while.end:
  %8 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %9 = getelementptr inbounds %struct.Highlighter, %struct.Highlighter* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !38
  %11 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %12 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %11)
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %12, i32 1)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  %16 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.79 to i8*), i32 %10, i32 %14)
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %18 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %17, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %19 = extractvalue { i1, i32, i32 } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i32, i32 } %18, 1
  %22 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %21, i32* %22, align 4
  %23 = extractvalue { i1, i32, i32 } %18, 2
  %24 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %23, i32* %24, align 4
  %25 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %26 = load i1, i1* %25, align 1
  %27 = call i1 @llvm.expect.i1(i1 %26, i1 true)
  %28 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.71 to i8*), i1 %27)
  br label %while.cond.1

while.cond.1:
  %29 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %31 = call i1 @nish.Highlighter.update(%struct.Highlighter* %29, %struct.TextBuffer* %30, i32 5000, i32 5040)
  %32 = xor i1 %31, true
  br i1 %32, label %while.body.1, label %while.end.1

while.body.1:
  br label %while.cond.1

while.end.1:
  %33 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %34 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %33, i32 5000)
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.80 to i8*), i1 %34)
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %36, i32 0, i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*))
  %38 = extractvalue { i1, i32, i32 } %37, 0
  %39 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = extractvalue { i1, i32, i32 } %37, 1
  %41 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %40, i32* %41, align 4
  %42 = extractvalue { i1, i32, i32 } %37, 2
  %43 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %42, i32* %43, align 4
  %44 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %45 = load i1, i1* %44, align 1
  %46 = call i1 @llvm.expect.i1(i1 %45, i1 true)
  br i1 %46, label %land.rhs, label %land.end

land.rhs:
  %47 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %49 = call i1 @nish.Highlighter.update(%struct.Highlighter* %47, %struct.TextBuffer* %48, i32 5000, i32 5040)
  %50 = xor i1 %49, true
  br label %land.end

land.end:
  %51 = phi i1 [ false, %while.end.1 ], [ %50, %land.rhs ]
  %52 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.72 to i8*), i1 %51)
  %53 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %54 = call i32 @nish.TextBuffer.lineStart(%struct.TextBuffer* %53, i32 4999)
  store i32 %54, i32* %before.addr, align 4
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %56 = load i32, i32* %before.addr, align 4
  %57 = load i32, i32* %before.addr, align 4
  %58 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %55, i32 %56, i32 %57, i8* bitcast ({ i64, [2 x i8] }* @.str.33 to i8*))
  %59 = extractvalue { i1, i32, i32 } %58, 0
  %60 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = extractvalue { i1, i32, i32 } %58, 1
  %62 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %61, i32* %62, align 4
  %63 = extractvalue { i1, i32, i32 } %58, 2
  %64 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %63, i32* %64, align 4
  %65 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %66 = load i1, i1* %65, align 1
  %67 = call i1 @llvm.expect.i1(i1 %66, i1 true)
  %68 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.81 to i8*), i1 %67)
  %69 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %70 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %71 = call i1 @nish.Highlighter.update(%struct.Highlighter* %69, %struct.TextBuffer* %70, i32 5000, i32 5040)
  %72 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %73 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %72, i32 5000)
  %74 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.82 to i8*), i1 %73)
  %75 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %77 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %76)
  %78 = call i64 @nish_arena_mark()
  %79 = call i8* @linesOf(i8* bitcast ({ i64, [8 x i8] }* @.str.84 to i8*), i32 10000)
  %80 = call i8* @nish_arena_keep(i64 %78, i8* %79)
  %81 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %75, i32 0, i32 %77, i8* %80)
  %82 = extractvalue { i1, i32, i32 } %81, 0
  %83 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %82, i1* %83, align 1
  %84 = extractvalue { i1, i32, i32 } %81, 1
  %85 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %84, i32* %85, align 4
  %86 = extractvalue { i1, i32, i32 } %81, 2
  %87 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %86, i32* %87, align 4
  %88 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %89 = load i1, i1* %88, align 1
  %90 = call i1 @llvm.expect.i1(i1 %89, i1 true)
  %91 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.83 to i8*), i1 %90)
  %92 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %93 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %94 = call i1 @nish.Highlighter.update(%struct.Highlighter* %92, %struct.TextBuffer* %93, i32 5000, i32 5040)
  %95 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %96 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %95, i32 5000)
  %97 = xor i1 %96, true
  br i1 %97, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %98 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %99 = call i1 @nish.Highlighter.isInText(%struct.Highlighter* %98, i32 5040)
  %100 = xor i1 %99, true
  br label %land.end.1

land.end.1:
  %101 = phi i1 [ false, %land.end ], [ %100, %land.rhs.1 ]
  %102 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.85 to i8*), i1 %101)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkWalk(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %commas.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %walk.addr = alloca %struct.TokenWalk*, align 8
  %TokenWalk.obj = alloca %struct.TokenWalk, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %commas.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp sle i32 %3, 8192
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %commas.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* bitcast ({ i64, [2 x i8] }* @.str.86 to i8*), i8** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = trunc i64 %15 to i32
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = load %struct.nish_array*, %struct.nish_array** %commas.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*) to i64*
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
  %31 = load i8*, i8** %30, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %32 = bitcast i8* %31 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 %28
  %34 = load i8*, i8** %33, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %52 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.15 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %49, i8* %52, i64 %51, i1 false)
  %53 = getelementptr inbounds i8, i8* %49, i64 %51
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %47
  %58 = load i8*, i8** %57, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %67 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.87 to i8*), i8* %44)
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [3 x i8] }* @.str.88 to i8*))
  %69 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %68)
  store %struct.TextBuffer* %69, %struct.TextBuffer** %buffer.addr, align 8
  %70 = call i8* @nish_alloc_struct(i64 72)
  %71 = bitcast i8* %70 to %struct.Highlighter*
  call void @nish.Highlighter.constructor(%struct.Highlighter* %71)
  store %struct.Highlighter* %71, %struct.Highlighter** %highlighter.addr, align 8
  %72 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %73 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %74 = call i1 @nish.Highlighter.update(%struct.Highlighter* %72, %struct.TextBuffer* %73, i32 0, i32 3)
  %75 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.89 to i8*), i1 %74)
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %77 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  call void @nish.TokenWalk.constructor(%struct.TokenWalk* %TokenWalk.obj, %struct.TextBuffer* %76, %struct.Highlighter* %77)
  store %struct.TokenWalk* %TokenWalk.obj, %struct.TokenWalk** %walk.addr, align 8
  %78 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %79 = call i1 @nish.TokenWalk.after(%struct.TokenWalk* %78, i32 0)
  br i1 %79, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %80 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %81 = call i1 @nish.TokenWalk.next(%struct.TokenWalk* %80)
  br label %land.end.1

land.end.1:
  %82 = phi i1 [ false, %join.end ], [ %81, %land.rhs.1 ]
  br i1 %82, label %land.rhs, label %land.end

land.rhs:
  %83 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %84 = getelementptr inbounds %struct.TokenWalk, %struct.TokenWalk* %83, i32 0, i32 1
  %85 = load i32, i32* %84, align 4, !tbaa !44
  %86 = icmp eq i32 %85, 2
  br label %land.end

land.end:
  %87 = phi i1 [ false, %land.end.1 ], [ %86, %land.rhs ]
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.90 to i8*), i1 %87)
  %89 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %90 = add nsw i32 8192, 1
  %91 = call i1 @nish.TokenWalk.after(%struct.TokenWalk* %89, i32 %90)
  br i1 %91, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %92 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %93 = getelementptr inbounds %struct.TokenWalk, %struct.TokenWalk* %92, i32 0, i32 1
  %94 = load i32, i32* %93, align 4, !tbaa !44
  %95 = add nsw i32 8192, 1
  %96 = icmp eq i32 %94, %95
  br label %land.end.2

land.end.2:
  %97 = phi i1 [ false, %land.end ], [ %96, %land.rhs.2 ]
  %98 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.91 to i8*), i1 %97)
  %99 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %100 = call i1 @nish.TokenWalk.next(%struct.TokenWalk* %99)
  %101 = xor i1 %100, true
  %102 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.92 to i8*), i1 %101)
  %103 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %104 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %105 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %104)
  %106 = call i1 @nish.TokenWalk.before(%struct.TokenWalk* %103, i32 %105)
  br i1 %106, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %107 = load %struct.TokenWalk*, %struct.TokenWalk** %walk.addr, align 8
  %108 = call i1 @nish.TokenWalk.previous(%struct.TokenWalk* %107)
  %109 = xor i1 %108, true
  br label %land.end.3

land.end.3:
  %110 = phi i1 [ false, %land.end.2 ], [ %109, %land.rhs.3 ]
  %111 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.93 to i8*), i1 %110)
  ret void
}

define internal void @checkInterrupted(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %rng.addr = alloca %struct.Rng*, align 8
  %Rng.obj = alloca %struct.Rng, align 8
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %whole.addr = alloca %struct.Whole*, align 8
  %Whole.obj = alloca %struct.Whole, align 8
  %isRight.addr = alloca i1, align 1
  %isPaired.addr = alloca i1, align 1
  %unfinished.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %edits.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %view.addr = alloca i32, align 4
  %calls.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Rng, %struct.Rng* %Rng.obj, i32 0, i32 0
  store i32 40961, i32* %0, align 4, !tbaa !4
  store %struct.Rng* %Rng.obj, %struct.Rng** %rng.addr, align 8
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @linesOf(i8* bitcast ({ i64, [11 x i8] }* @.str.94 to i8*), i32 5000)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  %4 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %3)
  store %struct.TextBuffer* %4, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  call void @Whole.constructor(%struct.Whole* %Whole.obj)
  store %struct.Whole* %Whole.obj, %struct.Whole** %whole.addr, align 8
  store i1 true, i1* %isRight.addr, align 1
  store i1 true, i1* %isPaired.addr, align 1
  store i32 0, i32* %unfinished.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 150
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %8 = call i32 @Rng.below(%struct.Rng* %7, i32 4)
  %9 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 1, i32 %8)
  %10 = extractvalue { i32, i1 } %9, 0
  %11 = extractvalue { i32, i1 } %9, 1
  br i1 %11, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %10, i32* %edits.addr, align 4
  store i32 0, i32* %j.addr, align 4
  br label %for.cond.1

for.cond.1:
  %12 = load i32, i32* %j.addr, align 4
  %13 = load i32, i32* %edits.addr, align 4
  %14 = icmp slt i32 %12, %13
  br i1 %14, label %for.body.1, label %for.end.1

for.body.1:
  %15 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %16 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %18 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %17)
  %19 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %18, i32 1)
  %20 = extractvalue { i32, i1 } %19, 0
  %21 = extractvalue { i32, i1 } %19, 1
  br i1 %21, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %22 = call i32 @Rng.below(%struct.Rng* %16, i32 %20)
  %23 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %15, i32 %22)
  store i32 %23, i32* %from.addr, align 4
  %24 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %25 = load i32, i32* %from.addr, align 4
  %26 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %27 = call i32 @Rng.below(%struct.Rng* %26, i32 30)
  %28 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %27)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %31 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %24, i32 %29)
  store i32 %31, i32* %to.addr, align 4
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load i32, i32* %from.addr, align 4
  %34 = load i32, i32* %to.addr, align 4
  %35 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %36 = call i32 @Rng.below(%struct.Rng* %35, i32 24)
  %37 = call i8* @pieceOf(i32 %36)
  %38 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %32, i32 %33, i32 %34, i8* %37)
  %39 = extractvalue { i1, i32, i32 } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i32, i32 } %38, 1
  %42 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %41, i32* %42, align 4
  %43 = extractvalue { i1, i32, i32 } %38, 2
  %44 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %43, i32* %44, align 4
  %45 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = call i1 @llvm.expect.i1(i1 %46, i1 true)
  br i1 %47, label %land.rhs, label %land.end

land.rhs:
  %48 = load i1, i1* %isRight.addr, align 1
  br label %land.end

land.end:
  %49 = phi i1 [ false, %ovf.ok.2 ], [ %48, %land.rhs ]
  store i1 %49, i1* %isRight.addr, align 1
  %50 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %51 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %52 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %51)
  %53 = call i32 @Rng.below(%struct.Rng* %50, i32 %52)
  store i32 %53, i32* %view.addr, align 4
  %54 = load i32, i32* %unfinished.addr, align 4
  %55 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %57 = load i32, i32* %view.addr, align 4
  %58 = load i32, i32* %view.addr, align 4
  %59 = load %struct.Rng*, %struct.Rng** %rng.addr, align 8
  %60 = call i32 @Rng.below(%struct.Rng* %59, i32 60)
  %61 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %60)
  %62 = extractvalue { i32, i1 } %61, 0
  %63 = extractvalue { i32, i1 } %61, 1
  br i1 %63, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %64 = call i1 @nish.Highlighter.update(%struct.Highlighter* %55, %struct.TextBuffer* %56, i32 %57, i32 %62)
  br i1 %64, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %65 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  %66 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %54, i32 %65)
  %67 = extractvalue { i32, i1 } %66, 0
  %68 = extractvalue { i32, i1 } %66, 1
  br i1 %68, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %67, i32* %unfinished.addr, align 4
  br label %for.inc.1

for.inc.1:
  %69 = load i32, i32* %j.addr, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %calls.addr, align 4
  br label %while.cond

while.cond:
  %71 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %72 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %73 = call i1 @nish.Highlighter.update(%struct.Highlighter* %71, %struct.TextBuffer* %72, i32 100, i32 140)
  %74 = xor i1 %73, true
  br i1 %74, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %75 = load i32, i32* %calls.addr, align 4
  %76 = icmp slt i32 %75, 10
  br label %land.end.1

land.end.1:
  %77 = phi i1 [ false, %while.cond ], [ %76, %land.rhs.1 ]
  br i1 %77, label %while.body, label %while.end

while.body:
  %78 = load i32, i32* %calls.addr, align 4
  %79 = add nsw i32 %78, 1
  store i32 %79, i32* %calls.addr, align 4
  br label %while.cond

while.end:
  %80 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %81 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @Whole.read(%struct.Whole* %80, %struct.TextBuffer* %81)
  %82 = load i1, i1* %isRight.addr, align 1
  br i1 %82, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %83 = load i32, i32* %calls.addr, align 4
  %84 = icmp slt i32 %83, 10
  br label %land.end.3

land.end.3:
  %85 = phi i1 [ false, %while.end ], [ %84, %land.rhs.3 ]
  br i1 %85, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %88 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %89 = call i1 @isSame(%struct.TextBuffer* %86, %struct.Highlighter* %87, %struct.Whole* %88)
  br label %land.end.2

land.end.2:
  %90 = phi i1 [ false, %land.end.3 ], [ %89, %land.rhs.2 ]
  store i1 %90, i1* %isRight.addr, align 1
  %91 = load i32, i32* %i.addr, align 4
  store i32 %91, i32* %at.addr, align 4
  br label %for.cond.2

for.cond.2:
  %92 = load i32, i32* %at.addr, align 4
  %93 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %94 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %93)
  %95 = icmp slt i32 %92, %94
  br i1 %95, label %for.body.2, label %for.end.2

for.body.2:
  %96 = load i1, i1* %isPaired.addr, align 1
  br i1 %96, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %97 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %98 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %99 = load %struct.Whole*, %struct.Whole** %whole.addr, align 8
  %100 = load i32, i32* %at.addr, align 4
  %101 = call i1 @arePartners(%struct.TextBuffer* %97, %struct.Highlighter* %98, %struct.Whole* %99, i32 %100)
  br label %land.end.4

land.end.4:
  %102 = phi i1 [ false, %for.body.2 ], [ %101, %land.rhs.4 ]
  store i1 %102, i1* %isPaired.addr, align 1
  br label %for.inc.2

for.inc.2:
  %103 = load i32, i32* %at.addr, align 4
  %104 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %103, i32 997)
  %105 = extractvalue { i32, i1 } %104, 0
  %106 = extractvalue { i32, i1 } %104, 1
  br i1 %106, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %105, i32* %at.addr, align 4
  br label %for.cond.2

for.end.2:
  br label %for.inc

for.inc:
  %107 = load i32, i32* %i.addr, align 4
  %108 = add nsw i32 %107, 1
  store i32 %108, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %109 = load i32, i32* %unfinished.addr, align 4
  %110 = icmp sgt i32 %109, 50
  %111 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.95 to i8*), i1 %110)
  %112 = load i1, i1* %isRight.addr, align 1
  %113 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.96 to i8*), i1 %112)
  %114 = load i1, i1* %isPaired.addr, align 1
  %115 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.97 to i8*), i1 %114)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkPartners(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %highlighter.addr = alloca %struct.Highlighter*, align 8
  %Highlighter.obj = alloca %struct.Highlighter, align 8
  %tokens.addr = alloca %struct.LineTokens*, align 8
  %LineTokens.obj = alloca %struct.LineTokens, align 8
  %marked.addr = alloca i64, align 8
  %sum.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.98 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.Highlighter.constructor(%struct.Highlighter* %Highlighter.obj)
  store %struct.Highlighter* %Highlighter.obj, %struct.Highlighter** %highlighter.addr, align 8
  %1 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %2 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %3 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %1, %struct.TextBuffer* %2, i32 1)
  %4 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.99 to i8*), i32 %3, i32 -1)
  %5 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = call i1 @nish.Highlighter.update(%struct.Highlighter* %5, %struct.TextBuffer* %6, i32 0, i32 10)
  %8 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.100 to i8*), i1 %7)
  %9 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %9, %struct.TextBuffer* %10, i32 1)
  %12 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.101 to i8*), i32 %11, i32 38)
  %13 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %14 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %15 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %13, %struct.TextBuffer* %14, i32 38)
  %16 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.102 to i8*), i32 %15, i32 1)
  %17 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %17, %struct.TextBuffer* %18, i32 5)
  %20 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.103 to i8*), i32 %19, i32 31)
  %21 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %23 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %21, %struct.TextBuffer* %22, i32 31)
  %24 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.102 to i8*), i32 %23, i32 5)
  %25 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %26 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %27 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %25, %struct.TextBuffer* %26, i32 15)
  %28 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.104 to i8*), i32 %27, i32 22)
  %29 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %31 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %29, %struct.TextBuffer* %30, i32 16)
  %32 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [10 x i8] }* @.str.105 to i8*), i32 %31, i32 22)
  %33 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %35 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %33, %struct.TextBuffer* %34, i32 22)
  %36 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [9 x i8] }* @.str.102 to i8*), i32 %35, i32 15)
  %37 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %37, %struct.TextBuffer* %38, i32 18)
  %40 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.106 to i8*), i32 %39, i32 20)
  %41 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %41, %struct.TextBuffer* %42, i32 10)
  %44 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.107 to i8*), i32 %43, i32 -1)
  %45 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %46 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %47 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %45, %struct.TextBuffer* %46, i32 40)
  %48 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.108 to i8*), i32 %47, i32 -1)
  %49 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %49, %struct.TextBuffer* %50, i32 41)
  %52 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.109 to i8*), i32 %51, i32 -1)
  %53 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %54 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %55 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %53, %struct.TextBuffer* %54, i32 0)
  %56 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [7 x i8] }* @.str.110 to i8*), i32 %55, i32 -1)
  %57 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %58 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %59 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %57, %struct.TextBuffer* %58, i32 -1)
  %60 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.111 to i8*), i32 %59, i32 -1)
  %61 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %62 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %63 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %61, %struct.TextBuffer* %62, i32 100)
  %64 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.112 to i8*), i32 %63, i32 -1)
  call void @nish.LineTokens.constructor(%struct.LineTokens* %LineTokens.obj)
  store %struct.LineTokens* %LineTokens.obj, %struct.LineTokens** %tokens.addr, align 8
  %65 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %66 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %67 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  call void @nish.Highlighter.tokens(%struct.Highlighter* %65, %struct.TextBuffer* %66, i32 99, %struct.LineTokens* %67)
  %68 = load %struct.LineTokens*, %struct.LineTokens** %tokens.addr, align 8
  %69 = getelementptr inbounds %struct.LineTokens, %struct.LineTokens* %68, i32 0, i32 0
  %70 = load i32, i32* %69, align 4, !tbaa !30
  %71 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.113 to i8*), i32 %70, i32 0)
  %72 = call i64 @nish_arena_mark()
  store i64 %72, i64* %marked.addr, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %at.addr, align 4
  br label %for.cond

for.cond:
  %73 = load i32, i32* %at.addr, align 4
  %74 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %75 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %74)
  %76 = icmp slt i32 %73, %75
  br i1 %76, label %for.body, label %for.end

for.body:
  %77 = load i32, i32* %sum.addr, align 4
  %78 = load %struct.Highlighter*, %struct.Highlighter** %highlighter.addr, align 8
  %79 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %80 = load i32, i32* %at.addr, align 4
  %81 = call i32 @nish.Highlighter.partnerOf(%struct.Highlighter* %78, %struct.TextBuffer* %79, i32 %80)
  %82 = icmp sgt i32 %81, 0
  br i1 %82, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %83 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %84 = add nsw i32 %77, %83
  store i32 %84, i32* %sum.addr, align 4
  br label %for.inc

for.inc:
  %85 = load i32, i32* %at.addr, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %at.addr, align 4
  br label %for.cond

for.end:
  %87 = load i32, i32* %sum.addr, align 4
  %88 = icmp sgt i32 %87, 8
  br i1 %88, label %land.rhs, label %land.end

land.rhs:
  %89 = call i64 @nish_arena_mark()
  %90 = load i64, i64* %marked.addr, align 8
  %91 = icmp eq i64 %89, %90
  br label %land.end

land.end:
  %92 = phi i1 [ false, %for.end ], [ %91, %land.rhs ]
  %93 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.114 to i8*), i1 %92)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [24 x i8] }* @.str.115 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRandom(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCosts(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkCut(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkView(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkTyping(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkBehind(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkStale(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkFirst(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkWalk(%struct.Suite* %8)
  %9 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkInterrupted(%struct.Suite* %9)
  %10 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkPartners(%struct.Suite* %10)
  %11 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  %12 = call i32 @nish.Suite.done(%struct.Suite* %11)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!45, !46, !47, !48, !49}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Rng", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"ptr", !1, i64 0}
!19 = !{!"Whole", !18, i64 0, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32, !18, i64 40, !18, i64 48}
!20 = !{!19, !18, i64 0}
!21 = !{!19, !18, i64 8}
!22 = !{!19, !18, i64 16}
!23 = !{!19, !18, i64 24}
!24 = !{!19, !18, i64 32}
!25 = !{!19, !18, i64 48}
!26 = !{!"element i32", !1, i64 0}
!27 = !{!26, !26, i64 0}
!28 = !{!"i1", !1, i64 0}
!29 = !{!"LineTokens", !2, i64 0, !28, i64 4, !18, i64 8, !18, i64 16, !18, i64 24, !18, i64 32}
!30 = !{!29, !2, i64 0}
!31 = !{!"element i8", !1, i64 0}
!32 = !{!31, !31, i64 0}
!33 = !{!19, !18, i64 40}
!34 = !{}
!35 = !{i64 24}
!36 = !{i64 8}
!37 = !{!"Highlighter", !2, i64 0, !2, i64 4, !18, i64 8, !18, i64 16, !18, i64 24, !2, i64 32, !2, i64 36, !18, i64 40, !18, i64 48, !18, i64 56, !2, i64 64, !2, i64 68}
!38 = !{!37, !2, i64 0}
!39 = !{!"Selection", !2, i64 0, !2, i64 4, !2, i64 8}
!40 = !{!39, !2, i64 0}
!41 = !{!39, !2, i64 4}
!42 = !{!39, !2, i64 8}
!43 = !{!"TokenWalk", !2, i64 0, !2, i64 4, !2, i64 8, !2, i64 12, !18, i64 16, !18, i64 24, !18, i64 32, !2, i64 40}
!44 = !{!43, !2, i64 4}
!45 = !{i32 8, !"cf-protection-branch", i32 1}
!46 = !{i32 8, !"cf-protection-return", i32 1}
!47 = !{i32 8, !"branch-target-enforcement", i32 1}
!48 = !{i32 8, !"sign-return-address", i32 1}
!49 = !{i32 4, !"probe-stack", !"inline-asm"}
