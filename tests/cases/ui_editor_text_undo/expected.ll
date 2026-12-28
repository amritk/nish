%struct.Rng = type { i32 }
%struct.Suite = type { i8*, i32, i32, i32, %struct.nish_array* }
%struct.Selection = type { i32, i32, i32 }
%struct.TextBuffer = type { %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i1, i1, i1, i1, double, i32, i32, i32, i1, i32, i32, double, %struct.Selection* }
%struct.nish_result.i32.en$BufferError = type { i1, i32, i32 }
%struct.nish_result.$TextBuffer.en$BufferError = type { i1, %struct.TextBuffer*, i32 }
%struct.nish_result.bool.en$BufferError = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"\F0\9F\98\80\0D\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\C3\A9\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"a text opens\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"const a = 1\0D\0A// \C3\A9 \E6\BC\A2 \F0\9F\98\80\0A\0Aend\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"the steps allocate nothing but their generator\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"there are thousands of steps\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"each is undone\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"undo allocates nothing\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"the first text is back\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"with its lines\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"and its selection\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"with the cursor at its end\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"there is no more to undo\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"each is made again\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"redo allocates nothing\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"the last text is back\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"there is no more to redo\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"typing is taken\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"erasing is taken\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"erasing ahead is taken\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"typing with pauses of 500 ms is one step\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and there is nothing before it\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a redo makes all of it\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"with the cursor after it\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"typing after a redo is a new step\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"an edit after an undo ends what could be redone\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a longer pause ends a run\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"abcd\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"f\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"a clock that went back ends one\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"abcde\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"g\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"the cursor moved, and the text is typed there\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"abcdegf\00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"a cursor move ends a run\00" }, align 8
@.str.45 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"abcdef\00" }, align 8
@.str.46 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"the cursor is where it was moved to\00" }, align 8
@.str.47 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.48 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and one that comes back to where it was\00" }, align 8
@.str.49 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"abcdefg\00" }, align 8
@.str.50 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"with the typing before it a step\00" }, align 8
@.str.51 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"endRun ends a run\00" }, align 8
@.str.52 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"two characters are erased\00" }, align 8
@.str.53 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"erasing ends typing, and is one step\00" }, align 8
@.str.54 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"abcdefgh\00" }, align 8
@.str.55 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"with the cursor after them\00" }, align 8
@.str.56 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"the typing is the step before it\00" }, align 8
@.str.57 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"a line break ends a run\00" }, align 8
@.str.58 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a\0A\00" }, align 8
@.str.59 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"and is a step of its own\00" }, align 8
@.str.60 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"after the run before it\00" }, align 8
@.str.61 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"a\0Ab\00" }, align 8
@.str.62 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"a line break erased ends a run too\00" }, align 8
@.str.63 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and is a step of its own too\00" }, align 8
@.str.64 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"after the erasing before it\00" }, align 8
@.str.65 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"typing with a break in it is taken\00" }, align 8
@.str.66 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"nothing joins a run that has a break\00" }, align 8
@.str.67 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and the break is of the run\00" }, align 8
@.str.68 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ab\0Ac\00" }, align 8
@.str.69 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"erasing with a break in it is taken\00" }, align 8
@.str.70 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"nor one that cut a break\00" }, align 8
@.str.71 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"which is of the run too\00" }, align 8
@.str.72 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"the character alone comes back\00" }, align 8
@.str.73 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"and the typing goes in a step of its own\00" }, align 8
@.str.74 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"a step that changed nothing is no step\00" }, align 8
@.str.75 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"and leaves what can be redone\00" }, align 8
@.str.76 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"one two three\00" }, align 8
@.str.77 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"3\00" }, align 8
@.str.78 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"first\00" }, align 8
@.str.79 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"three places change\00" }, align 8
@.str.80 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"in one command\00" }, align 8
@.str.81 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c" twofirst two 3\00" }, align 8
@.str.82 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"which one undo takes back\00" }, align 8
@.str.83 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"with the selection before it\00" }, align 8
@.str.84 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and one redo makes\00" }, align 8
@.str.85 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"TWO\00" }, align 8
@.str.86 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a replace alone is a step\00" }, align 8
@.str.87 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"whose undo selects the part\00" }, align 8
@.str.88 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"a large text in place of another is taken\00" }, align 8
@.str.89 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"and empties the history\00" }, align 8
@.str.90 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"leaving the text\00" }, align 8
@.str.91 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"six steps of different bytes\00" }, align 8
@.str.92 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"of which two are dropped\00" }, align 8
@.str.93 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"are made again\00" }, align 8
@.str.94 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"each with its own bytes\00" }, align 8
@.str.95 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"six steps of different sizes\00" }, align 8
@.str.96 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"of which two are dropped too\00" }, align 8
@.str.97 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"leaving the first two\00" }, align 8
@.str.98 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the rest are made again\00" }, align 8
@.str.99 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"each in its own place\00" }, align 8
@.str.100 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"end\00" }, align 8
@.str.101 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.102 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"three edits that fit each are taken\00" }, align 8
@.str.103 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"and together empty the history\00" }, align 8
@.str.104 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"leaving the text whole\00" }, align 8
@.str.105 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a step of 65,536 edits\00" }, align 8
@.str.106 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"is kept\00" }, align 8
@.str.107 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"one of an edit more\00" }, align 8
@.str.108 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"empties the history\00" }, align 8
@.str.109 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"cd\00" }, align 8
@.str.110 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"a step in an open one is taken\00" }, align 8
@.str.111 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"after the open one\00" }, align 8
@.str.112 = private unnamed_addr constant { i64, [33 x i8] } { i64 32, [33 x i8] c"which ended where the next began\00" }, align 8
@.str.113 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"a step after an open one that is too large\00" }, align 8
@.str.114 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"is the only one\00" }, align 8
@.str.115 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"0123456789\00" }, align 8
@.str.116 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"typing after a step left open is taken\00" }, align 8
@.str.117 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"z\00" }, align 8
@.str.118 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"and does not join it past a cursor move\00" }, align 8
@.str.119 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"0a123456789\00" }, align 8
@.str.120 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"which is a step too\00" }, align 8
@.str.121 = private unnamed_addr constant { i64, [42 x i8] } { i64 41, [42 x i8] c"typing right after one left open is taken\00" }, align 8
@.str.122 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"and does not join it either\00" }, align 8
@.str.123 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"typing after a move in a step is taken\00" }, align 8
@.str.124 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"typing around endRun in a step is taken\00" }, align 8
@.str.125 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"endRun in a step ends its run\00" }, align 8
@.str.126 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"and leaves the step in the run it joined\00" }, align 8
@.str.127 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"typing after that is taken\00" }, align 8
@.str.128 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"and runs as before\00" }, align 8
@.str.129 = private unnamed_addr constant { i64, [39 x i8] } { i64 38, [39 x i8] c"five edits of a quarter of the history\00" }, align 8
@.str.130 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"leave four to undo\00" }, align 8
@.str.131 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"and the text of the first\00" }, align 8
@.str.132 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"which are all made again\00" }, align 8
@.str.133 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"in full\00" }, align 8
@.str.134 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"an edit larger than the history is taken\00" }, align 8
@.str.135 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"and empties it\00" }, align 8
@.str.136 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"one as large as it is kept\00" }, align 8
@.str.137 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"and undone\00" }, align 8
@.str.138 = private unnamed_addr constant { i64, [47 x i8] } { i64 46, [47 x i8] c"of 20,000 small steps the last 16,384 are kept\00" }, align 8
@.str.139 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"and the rest are in the text\00" }, align 8
@.str.140 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"ui editor text undo\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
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
declare noundef i32 @nish.Selection.start(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef i32 @nish.Selection.end(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare noundef zeroext i1 @nish.Selection.isEmpty(%struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #3
declare void @nish.TextBuffer.constructor(%struct.TextBuffer* noundef nonnull noalias align 8 dereferenceable(184) nocapture) #2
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
declare { i1, i32, i32 } @nish.TextBuffer.room(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextBuffer.begin(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef, double noundef) #2
declare void @nish.TextBuffer.commit(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare void @nish.TextBuffer.endRun(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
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
declare void @nish.TextBuffer.put(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef) #2
declare void @nish.TextBuffer.write(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i8* noundef nonnull noalias readonly align 8 nocapture) #0
declare void @nish.TextBuffer.restore(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.TextBuffer.keep(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuffer.note(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.TextBuffer.finish(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, i32 noundef, i1 noundef zeroext, i1 noundef zeroext) #2
declare noundef i32 @nish.TextBuffer.stepAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare noundef i32 @nish.TextBuffer.recordAt(%struct.TextBuffer* noundef nonnull readonly align 8 dereferenceable(184) nocapture, i32 noundef) #3
declare void @nish.TextBuffer.dropOldest(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare void @nish.TextBuffer.forget(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture) #2
declare { i1, i32, i32 } @nish.eraseAhead(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, double noundef) #0
declare { i1, i32, i32 } @nish.eraseBack(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, double noundef) #0
declare { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8, double noundef) #0
declare void @nish.moveSelection(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i1 noundef zeroext, i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #7
declare void @nish_panic_div(i1 noundef zeroext) #7
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare i64 @llvm.smax.i64(i64, i64) #1
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #1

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
  %0 = icmp slt i32 %pick, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %1 = icmp eq i32 %pick, 2
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  ret i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*)

if.end.1:
  %2 = icmp eq i32 %pick, 3
  br i1 %2, label %if.then.2, label %if.end.2

if.then.2:
  ret i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*)

if.end.2:
  %3 = icmp eq i32 %pick, 4
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), %cond.true ], [ bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), %cond.false ]
  ret i8* %4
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
  %6 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [13 x i8] }* @.str.5 to i8*), i1 false)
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

define internal noundef nonnull align 8 i8* @repeated(i8 noundef %byte, i32 noundef %count) #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %0 = sext i32 %count to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.6 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 %0)
  call void @llvm.memset.p0i8.i64(i8* align 8 %6, i8 0, i64 %0, i1 false), !alias.scope !9, !noalias !8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %3, %struct.nish_array** %bytes.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = sub i64 %10, 0
  %12 = call i64 @llvm.smax.i64(i64 %11, i64 0)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 0
  call void @llvm.memset.p0i8.i64(i8* %16, i8 %byte, i64 %12, i1 false), !alias.scope !9, !noalias !8
  %17 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = sext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = getelementptr inbounds i8, i8* %24, i64 0
  %26 = sub i64 %22, 0
  %27 = call i8* @nish_str_new(i8* %25, i64 %26)
  ret i8* %27
}

define internal noundef i32 @runSteps(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, %struct.Rng* noundef nonnull align 8 dereferenceable(4) nocapture %rng) #0 {
entry:
  %steps.addr = alloca i32, align 4
  %edits.addr = alloca i32, align 4
  %count.addr = alloca i32, align 4
  %isChanged.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %length.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %piece.addr = alloca i8*, align 8
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  store i32 0, i32* %steps.addr, align 4
  store i32 0, i32* %edits.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %edits.addr, align 4
  %1 = icmp slt i32 %0, 10000
  br i1 %1, label %while.body, label %while.end

while.body:
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i32 0, double 0x0000000000000000)
  %2 = call i32 @Rng.below(%struct.Rng* %rng, i32 3)
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 1, i32 %2)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %4, i32* %count.addr, align 4
  store i1 false, i1* %isChanged.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = load i32, i32* %count.addr, align 4
  %8 = icmp slt i32 %6, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %buffer)
  store i32 %9, i32* %length.addr, align 4
  %10 = load i32, i32* %length.addr, align 4
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 1)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %14 = call i32 @Rng.below(%struct.Rng* %rng, i32 %12)
  %15 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %14)
  store i32 %15, i32* %from.addr, align 4
  %16 = load i32, i32* %from.addr, align 4
  %17 = load i32, i32* %length.addr, align 4
  %18 = icmp sgt i32 %17, 300
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %19 = phi i32 [ 12, %cond.true ], [ 4, %cond.false ]
  %20 = call i32 @Rng.below(%struct.Rng* %rng, i32 %19)
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %24 = call i32 @nish.TextBuffer.boundary(%struct.TextBuffer* %buffer, i32 %22)
  store i32 %24, i32* %to.addr, align 4
  %25 = call i32 @Rng.below(%struct.Rng* %rng, i32 8)
  %26 = call i8* @pieceOf(i32 %25)
  store i8* %26, i8** %piece.addr, align 8
  %27 = load i32, i32* %from.addr, align 4
  %28 = load i32, i32* %to.addr, align 4
  %29 = load i8*, i8** %piece.addr, align 8
  %30 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 %27, i32 %28, i8* %29)
  %31 = extractvalue { i1, i32, i32 } %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = extractvalue { i1, i32, i32 } %30, 1
  %34 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %33, i32* %34, align 4
  %35 = extractvalue { i1, i32, i32 } %30, 2
  %36 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %35, i32* %36, align 4
  %37 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %38 = load i1, i1* %37, align 1
  %39 = xor i1 %38, true
  %40 = call i1 @llvm.expect.i1(i1 %39, i1 false)
  br i1 %40, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %41 = load i1, i1* %isChanged.addr, align 1
  br i1 %41, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %42 = load i32, i32* %to.addr, align 4
  %43 = load i32, i32* %from.addr, align 4
  %44 = icmp sgt i32 %42, %43
  br label %lor.end.1

lor.end.1:
  %45 = phi i1 [ true, %if.end ], [ %44, %lor.rhs.1 ]
  br i1 %45, label %lor.end, label %lor.rhs

lor.rhs:
  %46 = load i8*, i8** %piece.addr, align 8
  %47 = call zeroext i1 @nish_str_eq(i8* %46, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %48 = xor i1 %47, true
  br label %lor.end

lor.end:
  %49 = phi i1 [ true, %lor.end.1 ], [ %48, %lor.rhs ]
  store i1 %49, i1* %isChanged.addr, align 1
  %50 = load i32, i32* %from.addr, align 4
  %51 = load i32, i32* %from.addr, align 4
  %52 = load i8*, i8** %piece.addr, align 8
  %53 = bitcast i8* %52 to i64*
  %54 = load i64, i64* %53, align 8
  %55 = trunc i64 %54 to i32
  %56 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %51, i32 %55)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  call void @nish.Selection.select(%struct.Selection* %cursor, i32 %50, i32 %57)
  %59 = load i32, i32* %edits.addr, align 4
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %59, i32 1)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %61, i32* %edits.addr, align 4
  br label %for.inc

for.inc:
  %63 = load i32, i32* %i.addr, align 4
  %64 = add nsw i32 %63, 1
  store i32 %64, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %65 = load i32, i32* %steps.addr, align 4
  %66 = load i1, i1* %isChanged.addr, align 1
  br i1 %66, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %67 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %65, i32 %67)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %69, i32* %steps.addr, align 4
  br label %while.cond

while.end:
  %71 = load i32, i32* %steps.addr, align 4
  ret i32 %71

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @undoAll(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor) #0 {
entry:
  %steps.addr = alloca i32, align 4
  store i32 0, i32* %steps.addr, align 4
  br label %while.cond

while.cond:
  %0 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  br i1 %0, label %while.body, label %while.end

while.body:
  %1 = load i32, i32* %steps.addr, align 4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %steps.addr, align 4
  br label %while.cond

while.end:
  %5 = load i32, i32* %steps.addr, align 4
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @redoAll(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor) #0 {
entry:
  %steps.addr = alloca i32, align 4
  store i32 0, i32* %steps.addr, align 4
  br label %while.cond

while.cond:
  %0 = call i1 @nish.TextBuffer.redo(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  br i1 %0, label %while.body, label %while.end

while.body:
  %1 = load i32, i32* %steps.addr, align 4
  %2 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 1)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %3, i32* %steps.addr, align 4
  br label %while.cond

while.end:
  %5 = load i32, i32* %steps.addr, align 4
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkRun(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %before.addr = alloca i64, align 8
  %steps.addr = alloca i32, align 4
  %Rng.obj = alloca %struct.Rng, align 8
  %isRunFree.addr = alloca i1, align 1
  %last.addr = alloca i8*, align 8
  %anchor.addr = alloca i32, align 4
  %head.addr = alloca i32, align 4
  %lines.addr = alloca i32, align 4
  %marked.addr = alloca i64, align 8
  %undone.addr = alloca i32, align 4
  %isUndoFree.addr = alloca i1, align 1
  %again.addr = alloca i64, align 8
  %redone.addr = alloca i32, align 4
  %isRedoFree.addr = alloca i1, align 1
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %4, i32 3, i32 7)
  %5 = call i64 @nish_arena_mark()
  store i64 %5, i64* %before.addr, align 8
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %8 = getelementptr inbounds %struct.Rng, %struct.Rng* %Rng.obj, i32 0, i32 0
  store i32 77003, i32* %8, align 4, !tbaa !4
  %9 = call i32 @runSteps(%struct.TextBuffer* %6, %struct.Selection* %7, %struct.Rng* %Rng.obj)
  store i32 %9, i32* %steps.addr, align 4
  %10 = call i64 @nish_arena_mark()
  %11 = load i64, i64* %before.addr, align 8
  %12 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %10, i64 %11)
  %13 = extractvalue { i64, i1 } %12, 0
  %14 = extractvalue { i64, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  %15 = icmp sle i64 %13, 64
  store i1 %15, i1* %isRunFree.addr, align 1
  %16 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  store i8* %19, i8** %last.addr, align 8
  %20 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %21 = getelementptr inbounds %struct.Selection, %struct.Selection* %20, i32 0, i32 0
  %22 = load i32, i32* %21, align 4, !tbaa !17
  store i32 %22, i32* %anchor.addr, align 4
  %23 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %24 = getelementptr inbounds %struct.Selection, %struct.Selection* %23, i32 0, i32 1
  %25 = load i32, i32* %24, align 4, !tbaa !18
  store i32 %25, i32* %head.addr, align 4
  %26 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %27 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %26)
  store i32 %27, i32* %lines.addr, align 4
  %28 = call i64 @nish_arena_mark()
  store i64 %28, i64* %marked.addr, align 8
  %29 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %30 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %31 = call i32 @undoAll(%struct.TextBuffer* %29, %struct.Selection* %30)
  store i32 %31, i32* %undone.addr, align 4
  %32 = call i64 @nish_arena_mark()
  %33 = load i64, i64* %marked.addr, align 8
  %34 = icmp eq i64 %32, %33
  store i1 %34, i1* %isUndoFree.addr, align 1
  %35 = load i1, i1* %isRunFree.addr, align 1
  %36 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.8 to i8*), i1 %35)
  %37 = load i32, i32* %steps.addr, align 4
  %38 = icmp sgt i32 %37, 4000
  %39 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.9 to i8*), i1 %38)
  %40 = load i32, i32* %undone.addr, align 4
  %41 = load i32, i32* %steps.addr, align 4
  %42 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.10 to i8*), i32 %40, i32 %41)
  %43 = load i1, i1* %isUndoFree.addr, align 1
  %44 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*), i1 %43)
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.12 to i8*), i8* %48, i8* bitcast ({ i64, [33 x i8] }* @.str.7 to i8*))
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %50)
  %52 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.13 to i8*), i32 %51, i32 4)
  %53 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %54 = getelementptr inbounds %struct.Selection, %struct.Selection* %53, i32 0, i32 0
  %55 = load i32, i32* %54, align 4, !tbaa !17
  %56 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.14 to i8*), i32 %55, i32 3)
  %57 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %58 = getelementptr inbounds %struct.Selection, %struct.Selection* %57, i32 0, i32 1
  %59 = load i32, i32* %58, align 4, !tbaa !18
  %60 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.15 to i8*), i32 %59, i32 7)
  %61 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %62 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %61)
  %63 = xor i1 %62, true
  br i1 %63, label %land.rhs, label %land.end

land.rhs:
  %64 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %65 = call i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* %64)
  br label %land.end

land.end:
  %66 = phi i1 [ false, %ovf.ok ], [ %65, %land.rhs ]
  %67 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.16 to i8*), i1 %66)
  %68 = call i64 @nish_arena_mark()
  store i64 %68, i64* %again.addr, align 8
  %69 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %70 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %71 = call i32 @redoAll(%struct.TextBuffer* %69, %struct.Selection* %70)
  store i32 %71, i32* %redone.addr, align 4
  %72 = call i64 @nish_arena_mark()
  %73 = load i64, i64* %again.addr, align 8
  %74 = icmp eq i64 %72, %73
  store i1 %74, i1* %isRedoFree.addr, align 1
  %75 = load i32, i32* %redone.addr, align 4
  %76 = load i32, i32* %steps.addr, align 4
  %77 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.17 to i8*), i32 %75, i32 %76)
  %78 = load i1, i1* %isRedoFree.addr, align 1
  %79 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.18 to i8*), i1 %78)
  %80 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %81 = call i64 @nish_arena_mark()
  %82 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %80)
  %83 = call i8* @nish_arena_keep(i64 %81, i8* %82)
  %84 = load i8*, i8** %last.addr, align 8
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.19 to i8*), i8* %83, i8* %84)
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = call i32 @nish.TextBuffer.lineCount(%struct.TextBuffer* %86)
  %88 = load i32, i32* %lines.addr, align 4
  %89 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.13 to i8*), i32 %87, i32 %88)
  %90 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %91 = getelementptr inbounds %struct.Selection, %struct.Selection* %90, i32 0, i32 0
  %92 = load i32, i32* %91, align 4, !tbaa !17
  %93 = load i32, i32* %anchor.addr, align 4
  %94 = icmp eq i32 %92, %93
  br i1 %94, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %95 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %96 = getelementptr inbounds %struct.Selection, %struct.Selection* %95, i32 0, i32 1
  %97 = load i32, i32* %96, align 4, !tbaa !18
  %98 = load i32, i32* %head.addr, align 4
  %99 = icmp eq i32 %97, %98
  br label %land.end.1

land.end.1:
  %100 = phi i1 [ false, %land.end ], [ %99, %land.rhs.1 ]
  %101 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.14 to i8*), i1 %100)
  %102 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %103 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %102)
  br i1 %103, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %104 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %105 = call i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* %104)
  %106 = xor i1 %105, true
  br label %land.end.2

land.end.2:
  %107 = phi i1 [ false, %land.end.1 ], [ %106, %land.rhs.2 ]
  %108 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.20 to i8*), i1 %107)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @typeAt(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, i8* noundef nonnull noalias readonly align 8 %text, double noundef %now) #0 {
entry:
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %0 = call { i1, i32, i32 } @nish.typeText(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i8* %text, double %now)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.21 to i8*), i1 false)
  br label %if.end

if.end:
  ret void
}

define internal void @back(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, double noundef %now) #0 {
entry:
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %0 = call { i1, i32, i32 } @nish.eraseBack(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double %now)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.22 to i8*), i1 false)
  br label %if.end

if.end:
  ret void
}

define internal void @ahead(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t, %struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, double noundef %now) #0 {
entry:
  %nish_result.bool.en$BufferError.obj = alloca %struct.nish_result.bool.en$BufferError, align 8
  %0 = call { i1, i32, i32 } @nish.eraseAhead(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, double %now)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = trunc i32 %3 to i1
  %5 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 1
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.bool.en$BufferError, %struct.nish_result.bool.en$BufferError* %nish_result.bool.en$BufferError.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.23 to i8*), i1 false)
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 i8* @undone(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor) #0 {
entry:
  %0 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %buffer)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  ret i8* %3
}

define internal void @checkRuns(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %4, %struct.Selection* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*), double 0x408F400000000000)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %6, %struct.Selection* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*), double 0x4097700000000000)
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %8, %struct.Selection* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*), double 0x409F400000000000)
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @undone(%struct.TextBuffer* %10, %struct.Selection* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.27 to i8*), i8* %14, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %16 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %17 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %16)
  %18 = xor i1 %17, true
  %19 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.28 to i8*), i1 %18)
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %22 = call i1 @nish.TextBuffer.redo(%struct.TextBuffer* %20, %struct.Selection* %21)
  %23 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.29 to i8*), i8* %26, i8* bitcast ({ i64, [4 x i8] }* @.str.30 to i8*))
  %28 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %29 = getelementptr inbounds %struct.Selection, %struct.Selection* %28, i32 0, i32 1
  %30 = load i32, i32* %29, align 4, !tbaa !18
  %31 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.31 to i8*), i32 %30, i32 3)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %32, %struct.Selection* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.32 to i8*), double 0x40A0680000000000)
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %35 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @undone(%struct.TextBuffer* %34, %struct.Selection* %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  %39 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [34 x i8] }* @.str.33 to i8*), i8* %38, i8* bitcast ({ i64, [4 x i8] }* @.str.30 to i8*))
  %40 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %41 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %40, %struct.Selection* %41, i8* bitcast ({ i64, [2 x i8] }* @.str.32 to i8*), double 0x40A7700000000000)
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = call i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* %42)
  %44 = xor i1 %43, true
  %45 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [48 x i8] }* @.str.34 to i8*), i1 %44)
  %46 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %47 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %46, %struct.Selection* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), double 0x40AB5A0000000000)
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %49 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @undone(%struct.TextBuffer* %48, %struct.Selection* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  %53 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.36 to i8*), i8* %52, i8* bitcast ({ i64, [5 x i8] }* @.str.37 to i8*))
  %54 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %55 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %54, %struct.Selection* %55, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), double 0x40AF400000000000)
  %56 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %57 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %56, %struct.Selection* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*), double 0x40AF3E0000000000)
  %58 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %59 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @undone(%struct.TextBuffer* %58, %struct.Selection* %59)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  %63 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [32 x i8] }* @.str.39 to i8*), i8* %62, i8* bitcast ({ i64, [6 x i8] }* @.str.40 to i8*))
  %64 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %65 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %64, %struct.Selection* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.38 to i8*), double 0x40B3880000000000)
  %66 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %67 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %66, %struct.Selection* %67, i32 0, i1 false, i32 10)
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %69 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %68, %struct.Selection* %69, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), double 0x40B3890000000000)
  %70 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %71 = call i64 @nish_arena_mark()
  %72 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %70)
  %73 = call i8* @nish_arena_keep(i64 %71, i8* %72)
  %74 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [46 x i8] }* @.str.42 to i8*), i8* %73, i8* bitcast ({ i64, [8 x i8] }* @.str.43 to i8*))
  %75 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %76 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %77 = call i64 @nish_arena_mark()
  %78 = call i8* @undone(%struct.TextBuffer* %75, %struct.Selection* %76)
  %79 = call i8* @nish_arena_keep(i64 %77, i8* %78)
  %80 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.44 to i8*), i8* %79, i8* bitcast ({ i64, [7 x i8] }* @.str.45 to i8*))
  %81 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %82 = getelementptr inbounds %struct.Selection, %struct.Selection* %81, i32 0, i32 1
  %83 = load i32, i32* %82, align 4, !tbaa !18
  %84 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.46 to i8*), i32 %83, i32 5)
  %85 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %85, i32 6)
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %87 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %86, %struct.Selection* %87, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), double 0x40B57C0000000000)
  %88 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %89 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %88, %struct.Selection* %89, i32 0, i1 false, i32 10)
  %90 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %91 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %90, %struct.Selection* %91, i32 1, i1 false, i32 10)
  %92 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %93 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %92, %struct.Selection* %93, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*), double 0x40B57D0000000000)
  %94 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %95 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %96 = call i64 @nish_arena_mark()
  %97 = call i8* @undone(%struct.TextBuffer* %94, %struct.Selection* %95)
  %98 = call i8* @nish_arena_keep(i64 %96, i8* %97)
  %99 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.48 to i8*), i8* %98, i8* bitcast ({ i64, [8 x i8] }* @.str.49 to i8*))
  %100 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %101 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %102 = call i64 @nish_arena_mark()
  %103 = call i8* @undone(%struct.TextBuffer* %100, %struct.Selection* %101)
  %104 = call i8* @nish_arena_keep(i64 %102, i8* %103)
  %105 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.50 to i8*), i8* %104, i8* bitcast ({ i64, [7 x i8] }* @.str.45 to i8*))
  %106 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %107 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %106, %struct.Selection* %107, i8* bitcast ({ i64, [2 x i8] }* @.str.41 to i8*), double 0x40B7700000000000)
  %108 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  call void @nish.TextBuffer.endRun(%struct.TextBuffer* %108)
  %109 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %110 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %109, %struct.Selection* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*), double 0x40B7710000000000)
  %111 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %112 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %113 = call i64 @nish_arena_mark()
  %114 = call i8* @undone(%struct.TextBuffer* %111, %struct.Selection* %112)
  %115 = call i8* @nish_arena_keep(i64 %113, i8* %114)
  %116 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [18 x i8] }* @.str.51 to i8*), i8* %115, i8* bitcast ({ i64, [8 x i8] }* @.str.49 to i8*))
  %117 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %118 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %117, %struct.Selection* %118, i8* bitcast ({ i64, [2 x i8] }* @.str.47 to i8*), double 0x40BB580000000000)
  %119 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %120 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %119, %struct.Selection* %120, double 0x40BB590000000000)
  %121 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %122 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %121, %struct.Selection* %122, double 0x40BB5A0000000000)
  %123 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %124 = call i64 @nish_arena_mark()
  %125 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %123)
  %126 = call i8* @nish_arena_keep(i64 %124, i8* %125)
  %127 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.52 to i8*), i8* %126, i8* bitcast ({ i64, [7 x i8] }* @.str.45 to i8*))
  %128 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %129 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %130 = call i64 @nish_arena_mark()
  %131 = call i8* @undone(%struct.TextBuffer* %128, %struct.Selection* %129)
  %132 = call i8* @nish_arena_keep(i64 %130, i8* %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.53 to i8*), i8* %132, i8* bitcast ({ i64, [9 x i8] }* @.str.54 to i8*))
  %134 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %135 = getelementptr inbounds %struct.Selection, %struct.Selection* %134, i32 0, i32 1
  %136 = load i32, i32* %135, align 4, !tbaa !18
  %137 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.55 to i8*), i32 %136, i32 8)
  %138 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %139 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %140 = call i64 @nish_arena_mark()
  %141 = call i8* @undone(%struct.TextBuffer* %138, %struct.Selection* %139)
  %142 = call i8* @nish_arena_keep(i64 %140, i8* %141)
  %143 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.56 to i8*), i8* %142, i8* bitcast ({ i64, [8 x i8] }* @.str.49 to i8*))
  ret void
}

define internal void @checkBreaks(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %joined.addr = alloca %struct.TextBuffer*, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %4, %struct.Selection* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*), double 0x0000000000000000)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %6, %struct.Selection* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), double 0x3FF0000000000000)
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %8, %struct.Selection* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*), double 0x4000000000000000)
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @undone(%struct.TextBuffer* %10, %struct.Selection* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.57 to i8*), i8* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %16 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %17 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @undone(%struct.TextBuffer* %16, %struct.Selection* %17)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  %21 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.59 to i8*), i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %23 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @undone(%struct.TextBuffer* %22, %struct.Selection* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.60 to i8*), i8* %26, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %28 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*))
  store %struct.TextBuffer* %28, %struct.TextBuffer** %joined.addr, align 8
  %29 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %29, i32 3)
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %31 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %30, %struct.Selection* %31, double 0x0000000000000000)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %32, %struct.Selection* %33, double 0x3FF0000000000000)
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %35 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %34, %struct.Selection* %35, double 0x4000000000000000)
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %37 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @undone(%struct.TextBuffer* %36, %struct.Selection* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  %41 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.62 to i8*), i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %43 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @undone(%struct.TextBuffer* %42, %struct.Selection* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  %47 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.63 to i8*), i8* %46, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %joined.addr, align 8
  %49 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @undone(%struct.TextBuffer* %48, %struct.Selection* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  %53 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.64 to i8*), i8* %52, i8* bitcast ({ i64, [4 x i8] }* @.str.61 to i8*))
  ret void
}

define internal noundef zeroext i1 @stepAt(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull align 8 dereferenceable(12) nocapture %cursor, i32 noundef %from, i32 noundef %to, i8* noundef nonnull noalias readonly align 8 %text, i32 noundef %kind) #0 {
entry:
  %isTaken.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i32 %kind, double 0x0000000000000000)
  %0 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 %from, i32 %to, i8* %text)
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
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  store i1 %9, i1* %isTaken.addr, align 1
  %10 = bitcast i8* %text to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %from, i32 %12)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish.Selection.place(%struct.Selection* %cursor, i32 %14)
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %16 = load i1, i1* %isTaken.addr, align 1
  ret i1 %16

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @checkOwnBreaks(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isTyped.addr = alloca i1, align 1
  %cut.addr = alloca %struct.TextBuffer*, align 8
  %isCut.addr = alloca i1, align 1
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %6 = call i1 @stepAt(%struct.TextBuffer* %4, %struct.Selection* %5, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*), i32 1)
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %8 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %9 = call i1 @stepAt(%struct.TextBuffer* %7, %struct.Selection* %8, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i32 1)
  br label %land.end.1

land.end.1:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs.1 ]
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %12 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %13 = call i1 @stepAt(%struct.TextBuffer* %11, %struct.Selection* %12, i32 2, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*), i32 1)
  br label %land.end

land.end:
  %14 = phi i1 [ false, %land.end.1 ], [ %13, %land.rhs ]
  store i1 %14, i1* %isTyped.addr, align 1
  %15 = load i1, i1* %isTyped.addr, align 1
  %16 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [35 x i8] }* @.str.65 to i8*), i1 %15)
  %17 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %18 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @undone(%struct.TextBuffer* %17, %struct.Selection* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  %22 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [37 x i8] }* @.str.66 to i8*), i8* %21, i8* bitcast ({ i64, [3 x i8] }* @.str.58 to i8*))
  %23 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %24 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @undone(%struct.TextBuffer* %23, %struct.Selection* %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.67 to i8*), i8* %27, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %29 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [5 x i8] }* @.str.68 to i8*))
  store %struct.TextBuffer* %29, %struct.TextBuffer** %cut.addr, align 8
  %30 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %30, i32 4)
  %31 = load %struct.TextBuffer*, %struct.TextBuffer** %cut.addr, align 8
  %32 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %33 = call i1 @stepAt(%struct.TextBuffer* %31, %struct.Selection* %32, i32 3, i32 4, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 2)
  br i1 %33, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %cut.addr, align 8
  %35 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %36 = call i1 @stepAt(%struct.TextBuffer* %34, %struct.Selection* %35, i32 2, i32 3, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 2)
  br label %land.end.3

land.end.3:
  %37 = phi i1 [ false, %land.end ], [ %36, %land.rhs.3 ]
  br i1 %37, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %cut.addr, align 8
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %40 = call i1 @stepAt(%struct.TextBuffer* %38, %struct.Selection* %39, i32 1, i32 2, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i32 2)
  br label %land.end.2

land.end.2:
  %41 = phi i1 [ false, %land.end.3 ], [ %40, %land.rhs.2 ]
  store i1 %41, i1* %isCut.addr, align 1
  %42 = load i1, i1* %isCut.addr, align 1
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.69 to i8*), i1 %42)
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %cut.addr, align 8
  %45 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @undone(%struct.TextBuffer* %44, %struct.Selection* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.70 to i8*), i8* %48, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %cut.addr, align 8
  %51 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %52 = call i64 @nish_arena_mark()
  %53 = call i8* @undone(%struct.TextBuffer* %50, %struct.Selection* %51)
  %54 = call i8* @nish_arena_keep(i64 %52, i8* %53)
  %55 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.71 to i8*), i8* %54, i8* bitcast ({ i64, [5 x i8] }* @.str.68 to i8*))
  ret void
}

define internal void @checkNothing(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %4, %struct.Selection* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*), double 0x0000000000000000)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @typeAt(%struct.Suite* %t, %struct.TextBuffer* %6, %struct.Selection* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*), double 0x3FF0000000000000)
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @ahead(%struct.Suite* %t, %struct.TextBuffer* %8, %struct.Selection* %9, double 0x4000000000000000)
  %10 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %11 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @back(%struct.Suite* %t, %struct.TextBuffer* %10, %struct.Selection* %11, double 0x4008000000000000)
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %13 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @undone(%struct.TextBuffer* %12, %struct.Selection* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.72 to i8*), i8* %16, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %20 = call i64 @nish_arena_mark()
  %21 = call i8* @undone(%struct.TextBuffer* %18, %struct.Selection* %19)
  %22 = call i8* @nish_arena_keep(i64 %20, i8* %21)
  %23 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.73 to i8*), i8* %22, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %24 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %25 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %24, %struct.Selection* %25, i32 0, double 0x0000000000000000)
  %26 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %27 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %26, %struct.Selection* %27)
  %28 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %29 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %28)
  %30 = xor i1 %29, true
  %31 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.74 to i8*), i1 %30)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = call i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* %32)
  %34 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.75 to i8*), i1 %33)
  ret void
}

define internal void @checkMany(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isTaken.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isAlone.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [14 x i8] }* @.str.76 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.select(%struct.Selection* %4, i32 13, i32 4)
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %6 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %5, %struct.Selection* %6, i32 0, double 0x0000000000000000)
  %7 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %8 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %7, i32 8, i32 13, i8* bitcast ({ i64, [2 x i8] }* @.str.77 to i8*))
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
  %17 = call i1 @llvm.expect.i1(i1 %16, i1 true)
  br i1 %17, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %18, i32 0, i32 3, i8* bitcast ({ i64, [6 x i8] }* @.str.78 to i8*))
  %20 = extractvalue { i1, i32, i32 } %19, 0
  %21 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %20, i1* %21, align 1
  %22 = extractvalue { i1, i32, i32 } %19, 1
  %23 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %22, i32* %23, align 4
  %24 = extractvalue { i1, i32, i32 } %19, 2
  %25 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %24, i32* %25, align 4
  %26 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %27 = load i1, i1* %26, align 1
  %28 = call i1 @llvm.expect.i1(i1 %27, i1 true)
  br label %land.end.1

land.end.1:
  %29 = phi i1 [ false, %entry ], [ %28, %land.rhs.1 ]
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %31 = call { i1, i32, i32 } @nish.TextBuffer.copy(%struct.TextBuffer* %30, i32 0, i32 5, i32 9)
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
  br label %land.end

land.end:
  %41 = phi i1 [ false, %land.end.1 ], [ %40, %land.rhs ]
  store i1 %41, i1* %isTaken.addr, align 1
  %42 = load i1, i1* %isTaken.addr, align 1
  br i1 %42, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %43 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %44 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %45 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %43, %struct.Selection* %44)
  %46 = xor i1 %45, true
  br label %land.end.3

land.end.3:
  %47 = phi i1 [ false, %land.end ], [ %46, %land.rhs.3 ]
  br i1 %47, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %48 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %49 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %50 = call i1 @nish.TextBuffer.redo(%struct.TextBuffer* %48, %struct.Selection* %49)
  %51 = xor i1 %50, true
  br label %land.end.2

land.end.2:
  %52 = phi i1 [ false, %land.end.3 ], [ %51, %land.rhs.2 ]
  %53 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.79 to i8*), i1 %52)
  %54 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %54, i32 1)
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %56 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %55, %struct.Selection* %56)
  %57 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %58 = call i64 @nish_arena_mark()
  %59 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %57)
  %60 = call i8* @nish_arena_keep(i64 %58, i8* %59)
  %61 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.80 to i8*), i8* %60, i8* bitcast ({ i64, [16 x i8] }* @.str.81 to i8*))
  %62 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %63 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %64 = call i64 @nish_arena_mark()
  %65 = call i8* @undone(%struct.TextBuffer* %62, %struct.Selection* %63)
  %66 = call i8* @nish_arena_keep(i64 %64, i8* %65)
  %67 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.82 to i8*), i8* %66, i8* bitcast ({ i64, [14 x i8] }* @.str.76 to i8*))
  %68 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %69 = getelementptr inbounds %struct.Selection, %struct.Selection* %68, i32 0, i32 0
  %70 = load i32, i32* %69, align 4, !tbaa !17
  %71 = icmp eq i32 %70, 13
  br i1 %71, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %72 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %73 = getelementptr inbounds %struct.Selection, %struct.Selection* %72, i32 0, i32 1
  %74 = load i32, i32* %73, align 4, !tbaa !18
  %75 = icmp eq i32 %74, 4
  br label %land.end.4

land.end.4:
  %76 = phi i1 [ false, %land.end.2 ], [ %75, %land.rhs.4 ]
  %77 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.83 to i8*), i1 %76)
  %78 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %79 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %80 = call i1 @nish.TextBuffer.redo(%struct.TextBuffer* %78, %struct.Selection* %79)
  %81 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %82 = call i64 @nish_arena_mark()
  %83 = call i8* @nish.TextBuffer.text(%struct.TextBuffer* %81)
  %84 = call i8* @nish_arena_keep(i64 %82, i8* %83)
  %85 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.84 to i8*), i8* %84, i8* bitcast ({ i64, [16 x i8] }* @.str.81 to i8*))
  %86 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %87 = getelementptr inbounds %struct.Selection, %struct.Selection* %86, i32 0, i32 1
  %88 = load i32, i32* %87, align 4, !tbaa !18
  %89 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.31 to i8*), i32 %88, i32 1)
  %90 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %91 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %90, i32 0, i32 4, i8* bitcast ({ i64, [4 x i8] }* @.str.85 to i8*))
  %92 = extractvalue { i1, i32, i32 } %91, 0
  %93 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %92, i1* %93, align 1
  %94 = extractvalue { i1, i32, i32 } %91, 1
  %95 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %94, i32* %95, align 4
  %96 = extractvalue { i1, i32, i32 } %91, 2
  %97 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %96, i32* %97, align 4
  %98 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %99 = load i1, i1* %98, align 1
  %100 = call i1 @llvm.expect.i1(i1 %99, i1 true)
  store i1 %100, i1* %isAlone.addr, align 1
  %101 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %102 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @undone(%struct.TextBuffer* %101, %struct.Selection* %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.86 to i8*), i8* %105, i8* bitcast ({ i64, [16 x i8] }* @.str.81 to i8*))
  %107 = load i1, i1* %isAlone.addr, align 1
  br i1 %107, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %108 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %109 = getelementptr inbounds %struct.Selection, %struct.Selection* %108, i32 0, i32 0
  %110 = load i32, i32* %109, align 4, !tbaa !17
  %111 = icmp eq i32 %110, 0
  br label %land.end.6

land.end.6:
  %112 = phi i1 [ false, %land.end.4 ], [ %111, %land.rhs.6 ]
  br i1 %112, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %113 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %114 = getelementptr inbounds %struct.Selection, %struct.Selection* %113, i32 0, i32 1
  %115 = load i32, i32* %114, align 4, !tbaa !18
  %116 = icmp eq i32 %115, 4
  br label %land.end.5

land.end.5:
  %117 = phi i1 [ false, %land.end.6 ], [ %116, %land.rhs.5 ]
  %118 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.87 to i8*), i1 %117)
  ret void
}

define internal void @checkSwap(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isSwapped.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @repeated(i8 97, i32 600000)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* %2)
  store %struct.TextBuffer* %3, %struct.TextBuffer** %buffer.addr, align 8
  %4 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %4, align 4, !tbaa !17
  %5 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %5, align 4, !tbaa !18
  %6 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %6, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %7 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @repeated(i8 98, i32 600000)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  %11 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %7, i32 0, i32 600000, i8* %10)
  %12 = extractvalue { i1, i32, i32 } %11, 0
  %13 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %12, i1* %13, align 1
  %14 = extractvalue { i1, i32, i32 } %11, 1
  %15 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %14, i32* %15, align 4
  %16 = extractvalue { i1, i32, i32 } %11, 2
  %17 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %16, i32* %17, align 4
  %18 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  %20 = call i1 @llvm.expect.i1(i1 %19, i1 true)
  store i1 %20, i1* %isSwapped.addr, align 1
  %21 = load i1, i1* %isSwapped.addr, align 1
  br i1 %21, label %land.rhs, label %land.end

land.rhs:
  %22 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %23 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %22, i32 0)
  %24 = icmp eq i32 %23, 98
  br label %land.end

land.end:
  %25 = phi i1 [ false, %entry ], [ %24, %land.rhs ]
  %26 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.88 to i8*), i1 %25)
  %27 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %28 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %27)
  %29 = xor i1 %28, true
  br i1 %29, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %31 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %32 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %30, %struct.Selection* %31)
  %33 = xor i1 %32, true
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end ], [ %33, %land.rhs.1 ]
  %35 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.89 to i8*), i1 %34)
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %36)
  %38 = icmp eq i32 %37, 600000
  br i1 %38, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %39 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %40 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %39, i32 599999)
  %41 = icmp eq i32 %40, 98
  br label %land.end.2

land.end.2:
  %42 = phi i1 [ false, %land.end.1 ], [ %41, %land.rhs.2 ]
  %43 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [17 x i8] }* @.str.90 to i8*), i1 %42)
  ret void
}

define internal void @checkDropped(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %part.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %taken.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isRight.addr = alloca i1, align 1
  %i.addr.1 = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = sdiv i32 262144, 4
  store i32 %0, i32* %part.addr, align 4
  %1 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %1, %struct.TextBuffer** %buffer.addr, align 8
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !17
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !18
  %4 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %4, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  store i32 0, i32* %taken.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 6
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %taken.addr, align 4
  %8 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 97, %9
  %11 = trunc i32 %10 to i8
  %12 = load i32, i32* %part.addr, align 4
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @repeated(i8 %11, i32 %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %8, i32 0, i32 0, i8* %15)
  %17 = extractvalue { i1, i32, i32 } %16, 0
  %18 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = extractvalue { i1, i32, i32 } %16, 1
  %20 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %19, i32* %20, align 4
  %21 = extractvalue { i1, i32, i32 } %16, 2
  %22 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %21, i32* %22, align 4
  %23 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %24 = load i1, i1* %23, align 1
  %25 = call i1 @llvm.expect.i1(i1 %24, i1 true)
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %27 = add nsw i32 %7, %26
  store i32 %27, i32* %taken.addr, align 4
  br label %for.inc

for.inc:
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %30 = load i32, i32* %taken.addr, align 4
  %31 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.91 to i8*), i32 %30, i32 6)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %34 = call i32 @undoAll(%struct.TextBuffer* %32, %struct.Selection* %33)
  %35 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.92 to i8*), i32 %34, i32 4)
  %36 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %37 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %38 = call i32 @redoAll(%struct.TextBuffer* %36, %struct.Selection* %37)
  %39 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.93 to i8*), i32 %38, i32 4)
  %40 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %41 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %40)
  %42 = load i32, i32* %part.addr, align 4
  %43 = mul nsw i32 6, %42
  %44 = icmp eq i32 %41, %43
  store i1 %44, i1* %isRight.addr, align 1
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %45 = load i32, i32* %i.addr.1, align 4
  %46 = icmp slt i32 %45, 6
  br i1 %46, label %for.body.1, label %for.end.1

for.body.1:
  %47 = load i32, i32* %i.addr.1, align 4
  %48 = sub nsw i32 5, %47
  %49 = load i32, i32* %part.addr, align 4
  %50 = mul nsw i32 %48, %49
  store i32 %50, i32* %at.addr, align 4
  %51 = load i1, i1* %isRight.addr, align 1
  br i1 %51, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %52 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %53 = load i32, i32* %at.addr, align 4
  %54 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %52, i32 %53)
  %55 = load i32, i32* %i.addr.1, align 4
  %56 = add nsw i32 97, %55
  %57 = icmp eq i32 %54, %56
  br label %land.end.1

land.end.1:
  %58 = phi i1 [ false, %for.body.1 ], [ %57, %land.rhs.1 ]
  br i1 %58, label %land.rhs, label %land.end

land.rhs:
  %59 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %60 = load i32, i32* %at.addr, align 4
  %61 = load i32, i32* %part.addr, align 4
  %62 = add nsw i32 %60, %61
  %63 = sub nsw i32 %62, 1
  %64 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %59, i32 %63)
  %65 = load i32, i32* %i.addr.1, align 4
  %66 = add nsw i32 97, %65
  %67 = icmp eq i32 %64, %66
  br label %land.end

land.end:
  %68 = phi i1 [ false, %land.end.1 ], [ %67, %land.rhs ]
  store i1 %68, i1* %isRight.addr, align 1
  br label %for.inc.1

for.inc.1:
  %69 = load i32, i32* %i.addr.1, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %71 = load i1, i1* %isRight.addr, align 1
  %72 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.94 to i8*), i1 %71)
  ret void
}

define internal void @checkSizes(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %taken.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isRight.addr = alloca i1, align 1
  %at.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %end.addr.1 = alloca i32, align 4
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  store i32 0, i32* %taken.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 6
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %6)
  store i32 %7, i32* %end.addr, align 4
  %8 = load i32, i32* %i.addr, align 4
  %9 = mul nsw i32 %8, 1000
  %10 = add nsw i32 %9, 50000
  store i32 %10, i32* %size.addr, align 4
  %11 = load i32, i32* %taken.addr, align 4
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %13 = load i32, i32* %end.addr, align 4
  %14 = load i32, i32* %end.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 97, %15
  %17 = trunc i32 %16 to i8
  %18 = load i32, i32* %size.addr, align 4
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @repeated(i8 %17, i32 %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  %22 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %12, i32 %13, i32 %14, i8* %21)
  %23 = extractvalue { i1, i32, i32 } %22, 0
  %24 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %23, i1* %24, align 1
  %25 = extractvalue { i1, i32, i32 } %22, 1
  %26 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %25, i32* %26, align 4
  %27 = extractvalue { i1, i32, i32 } %22, 2
  %28 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %27, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  %31 = call i1 @llvm.expect.i1(i1 %30, i1 true)
  br i1 %31, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %32 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %33 = add nsw i32 %11, %32
  store i32 %33, i32* %taken.addr, align 4
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %36 = load i32, i32* %taken.addr, align 4
  %37 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.95 to i8*), i32 %36, i32 6)
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %40 = call i32 @undoAll(%struct.TextBuffer* %38, %struct.Selection* %39)
  %41 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.96 to i8*), i32 %40, i32 4)
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %42)
  %44 = icmp eq i32 %43, 101000
  br i1 %44, label %land.rhs, label %land.end

land.rhs:
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %46 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %45, i32 100999)
  %47 = icmp eq i32 %46, 98
  br label %land.end

land.end:
  %48 = phi i1 [ false, %for.end ], [ %47, %land.rhs ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.97 to i8*), i1 %48)
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %52 = call i32 @redoAll(%struct.TextBuffer* %50, %struct.Selection* %51)
  %53 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [24 x i8] }* @.str.98 to i8*), i32 %52, i32 4)
  %54 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %55 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %54)
  %56 = icmp eq i32 %55, 315000
  store i1 %56, i1* %isRight.addr, align 1
  store i32 0, i32* %at.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %57 = load i32, i32* %i.addr.1, align 4
  %58 = icmp slt i32 %57, 6
  br i1 %58, label %for.body.1, label %for.end.1

for.body.1:
  %59 = load i32, i32* %at.addr, align 4
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %59, i32 50000)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok

ovf.ok:
  %63 = load i32, i32* %i.addr.1, align 4
  %64 = mul nsw i32 %63, 1000
  %65 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %64)
  %66 = extractvalue { i32, i1 } %65, 0
  %67 = extractvalue { i32, i1 } %65, 1
  br i1 %67, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %66, i32* %end.addr.1, align 4
  %68 = load i1, i1* %isRight.addr, align 1
  br i1 %68, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %69 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %70 = load i32, i32* %at.addr, align 4
  %71 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %69, i32 %70)
  %72 = load i32, i32* %i.addr.1, align 4
  %73 = add nsw i32 97, %72
  %74 = icmp eq i32 %71, %73
  br label %land.end.2

land.end.2:
  %75 = phi i1 [ false, %ovf.ok.1 ], [ %74, %land.rhs.2 ]
  br i1 %75, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %77 = load i32, i32* %end.addr.1, align 4
  %78 = sub nsw i32 %77, 1
  %79 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %76, i32 %78)
  %80 = load i32, i32* %i.addr.1, align 4
  %81 = add nsw i32 97, %80
  %82 = icmp eq i32 %79, %81
  br label %land.end.1

land.end.1:
  %83 = phi i1 [ false, %land.end.2 ], [ %82, %land.rhs.1 ]
  store i1 %83, i1* %isRight.addr, align 1
  %84 = load i32, i32* %end.addr.1, align 4
  store i32 %84, i32* %at.addr, align 4
  br label %for.inc.1

for.inc.1:
  %85 = load i32, i32* %i.addr.1, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %87 = load i1, i1* %isRight.addr, align 1
  %88 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [22 x i8] }* @.str.99 to i8*), i1 %87)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @manyEdits(%struct.TextBuffer* noundef nonnull align 8 dereferenceable(184) nocapture %buffer, %struct.Selection* noundef nonnull readonly align 8 dereferenceable(12) nocapture %cursor, i32 noundef %count) #0 {
entry:
  %taken.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  store i32 0, i32* %taken.addr, align 4
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %buffer, %struct.Selection* %cursor, i32 0, double 0x0000000000000000)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %count
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %taken.addr, align 4
  %3 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %buffer, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %4 = extractvalue { i1, i32, i32 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i32, i32 } %3, 1
  %7 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = extractvalue { i1, i32, i32 } %3, 2
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 true)
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %13 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %14 = add nsw i32 %2, %13
  store i32 %14, i32* %taken.addr, align 4
  br label %for.inc

for.inc:
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %buffer, %struct.Selection* %cursor)
  %17 = load i32, i32* %taken.addr, align 4
  ret i32 %17
}

define internal void @checkLargeSteps(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isBefore.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %part.addr = alloca i8*, align 8
  %taken.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %most.addr = alloca %struct.TextBuffer*, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [4 x i8] }* @.str.100 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %4, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.101 to i8*))
  %6 = extractvalue { i1, i32, i32 } %5, 0
  %7 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = extractvalue { i1, i32, i32 } %5, 1
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %8, i32* %9, align 4
  %10 = extractvalue { i1, i32, i32 } %5, 2
  %11 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %10, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  store i1 %14, i1* %isBefore.addr, align 1
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @repeated(i8 97, i32 100000)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  store i8* %17, i8** %part.addr, align 8
  store i32 0, i32* %taken.addr, align 4
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %18, %struct.Selection* %19, i32 0, double 0x0000000000000000)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, 3
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load i32, i32* %taken.addr, align 4
  %23 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %24 = load i8*, i8** %part.addr, align 8
  %25 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %23, i32 0, i32 0, i8* %24)
  %26 = extractvalue { i1, i32, i32 } %25, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = extractvalue { i1, i32, i32 } %25, 1
  %29 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %28, i32* %29, align 4
  %30 = extractvalue { i1, i32, i32 } %25, 2
  %31 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %30, i32* %31, align 4
  %32 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %33 = load i1, i1* %32, align 1
  %34 = call i1 @llvm.expect.i1(i1 %33, i1 true)
  br i1 %34, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %35 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %36 = add nsw i32 %22, %35
  store i32 %36, i32* %taken.addr, align 4
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %40 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %39, %struct.Selection* %40)
  %41 = load i1, i1* %isBefore.addr, align 1
  br i1 %41, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %42 = load i32, i32* %taken.addr, align 4
  %43 = icmp eq i32 %42, 3
  br label %land.end.1

land.end.1:
  %44 = phi i1 [ false, %for.end ], [ %43, %land.rhs.1 ]
  br i1 %44, label %land.rhs, label %land.end

land.rhs:
  %45 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %46 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %45)
  %47 = icmp eq i32 %46, 300004
  br label %land.end

land.end:
  %48 = phi i1 [ false, %land.end.1 ], [ %47, %land.rhs ]
  %49 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [36 x i8] }* @.str.102 to i8*), i1 %48)
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %53 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %54 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %55 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %53, %struct.Selection* %54)
  %56 = xor i1 %55, true
  br label %land.end.2

land.end.2:
  %57 = phi i1 [ false, %land.end ], [ %56, %land.rhs.2 ]
  %58 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.103 to i8*), i1 %57)
  %59 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %60 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %59)
  %61 = icmp eq i32 %60, 300004
  br i1 %61, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %62 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %63 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %62, i32 300000)
  %64 = icmp eq i32 %63, 120
  br label %land.end.3

land.end.3:
  %65 = phi i1 [ false, %land.end.2 ], [ %64, %land.rhs.3 ]
  %66 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.104 to i8*), i1 %65)
  %67 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %67, %struct.TextBuffer** %most.addr, align 8
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %69 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %70 = call i32 @manyEdits(%struct.TextBuffer* %68, %struct.Selection* %69, i32 65536)
  %71 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [23 x i8] }* @.str.105 to i8*), i32 %70, i32 65536)
  %72 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %73 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %74 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %72, %struct.Selection* %73)
  br i1 %74, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %75 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %76 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %75)
  %77 = icmp eq i32 %76, 0
  br label %land.end.5

land.end.5:
  %78 = phi i1 [ false, %land.end.3 ], [ %77, %land.rhs.5 ]
  br i1 %78, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %79 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %80 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %79)
  %81 = xor i1 %80, true
  br label %land.end.4

land.end.4:
  %82 = phi i1 [ false, %land.end.5 ], [ %81, %land.rhs.4 ]
  %83 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.106 to i8*), i1 %82)
  %84 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %85 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %86 = call i32 @manyEdits(%struct.TextBuffer* %84, %struct.Selection* %85, i32 65537)
  %87 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.107 to i8*), i32 %86, i32 65537)
  %88 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %89 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %88)
  %90 = xor i1 %89, true
  br i1 %90, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %91 = load %struct.TextBuffer*, %struct.TextBuffer** %most.addr, align 8
  %92 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %91)
  %93 = icmp eq i32 %92, 65537
  br label %land.end.6

land.end.6:
  %94 = phi i1 [ false, %land.end.4 ], [ %93, %land.rhs.6 ]
  %95 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.108 to i8*), i1 %94)
  ret void
}

define internal void @checkLeftOpen(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %isFirst.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isSecond.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %large.addr = alloca %struct.TextBuffer*, align 8
  %isLarge.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isSmall.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %0, %struct.TextBuffer** %buffer.addr, align 8
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %1, align 4, !tbaa !17
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %2, align 4, !tbaa !18
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %4 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %5 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %4, %struct.Selection* %5, i32 0, double 0x0000000000000000)
  %6 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %7 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %6, i32 0, i32 0, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %8 = extractvalue { i1, i32, i32 } %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = extractvalue { i1, i32, i32 } %7, 1
  %11 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %10, i32* %11, align 4
  %12 = extractvalue { i1, i32, i32 } %7, 2
  %13 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %12, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 true)
  store i1 %16, i1* %isFirst.addr, align 1
  %17 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %17, i32 2)
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %18, %struct.Selection* %19, i32 0, double 0x0000000000000000)
  %20 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %21 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %20, i32 2, i32 2, i8* bitcast ({ i64, [3 x i8] }* @.str.109 to i8*))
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
  %30 = call i1 @llvm.expect.i1(i1 %29, i1 true)
  store i1 %30, i1* %isSecond.addr, align 1
  %31 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %31, i32 4)
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %32, %struct.Selection* %33)
  %34 = load i1, i1* %isFirst.addr, align 1
  br i1 %34, label %land.rhs, label %land.end

land.rhs:
  %35 = load i1, i1* %isSecond.addr, align 1
  br label %land.end

land.end:
  %36 = phi i1 [ false, %entry ], [ %35, %land.rhs ]
  %37 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [31 x i8] }* @.str.110 to i8*), i1 %36)
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %40 = call i64 @nish_arena_mark()
  %41 = call i8* @undone(%struct.TextBuffer* %38, %struct.Selection* %39)
  %42 = call i8* @nish_arena_keep(i64 %40, i8* %41)
  %43 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.59 to i8*), i8* %42, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %44 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %45 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @undone(%struct.TextBuffer* %44, %struct.Selection* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  %49 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.111 to i8*), i8* %48, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %50 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %51 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %52 = call i1 @nish.TextBuffer.redo(%struct.TextBuffer* %50, %struct.Selection* %51)
  %53 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %54 = getelementptr inbounds %struct.Selection, %struct.Selection* %53, i32 0, i32 1
  %55 = load i32, i32* %54, align 4, !tbaa !18
  %56 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [33 x i8] }* @.str.112 to i8*), i32 %55, i32 2)
  %57 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %57, %struct.TextBuffer** %large.addr, align 8
  %58 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %58, i32 0)
  %59 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %60 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %59, %struct.Selection* %60, i32 0, double 0x0000000000000000)
  %61 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %62 = add nsw i32 262144, 1
  %63 = call i64 @nish_arena_mark()
  %64 = call i8* @repeated(i8 97, i32 %62)
  %65 = call i8* @nish_arena_keep(i64 %63, i8* %64)
  %66 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %61, i32 0, i32 0, i8* %65)
  %67 = extractvalue { i1, i32, i32 } %66, 0
  %68 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %67, i1* %68, align 1
  %69 = extractvalue { i1, i32, i32 } %66, 1
  %70 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %69, i32* %70, align 4
  %71 = extractvalue { i1, i32, i32 } %66, 2
  %72 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %71, i32* %72, align 4
  %73 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %74 = load i1, i1* %73, align 1
  %75 = call i1 @llvm.expect.i1(i1 %74, i1 true)
  store i1 %75, i1* %isLarge.addr, align 1
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %77 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %76, %struct.Selection* %77, i32 0, double 0x0000000000000000)
  %78 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %79 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %78, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*))
  %80 = extractvalue { i1, i32, i32 } %79, 0
  %81 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %80, i1* %81, align 1
  %82 = extractvalue { i1, i32, i32 } %79, 1
  %83 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %82, i32* %83, align 4
  %84 = extractvalue { i1, i32, i32 } %79, 2
  %85 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %84, i32* %85, align 4
  %86 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = call i1 @llvm.expect.i1(i1 %87, i1 true)
  store i1 %88, i1* %isSmall.addr, align 1
  %89 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %90 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %89, %struct.Selection* %90)
  %91 = load i1, i1* %isLarge.addr, align 1
  br i1 %91, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %92 = load i1, i1* %isSmall.addr, align 1
  br label %land.end.2

land.end.2:
  %93 = phi i1 [ false, %land.end ], [ %92, %land.rhs.2 ]
  br i1 %93, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %94 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %95 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %96 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %94, %struct.Selection* %95)
  br label %land.end.1

land.end.1:
  %97 = phi i1 [ false, %land.end.2 ], [ %96, %land.rhs.1 ]
  %98 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [43 x i8] }* @.str.113 to i8*), i1 %97)
  %99 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %100 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %99)
  %101 = add nsw i32 262144, 1
  %102 = icmp eq i32 %100, %101
  br i1 %102, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %103 = load %struct.TextBuffer*, %struct.TextBuffer** %large.addr, align 8
  %104 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %103)
  %105 = xor i1 %104, true
  br label %land.end.3

land.end.3:
  %106 = phi i1 [ false, %land.end.1 ], [ %105, %land.rhs.3 ]
  %107 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [16 x i8] }* @.str.114 to i8*), i1 %106)
  ret void
}

define internal void @checkRunInOpen(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %left.addr = alloca %struct.TextBuffer*, align 8
  %isLeft.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %near.addr = alloca %struct.TextBuffer*, align 8
  %isNear.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %moved.addr = alloca %struct.TextBuffer*, align 8
  %isMoved.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %ended.addr = alloca %struct.TextBuffer*, align 8
  %isFirst.addr = alloca i1, align 1
  %isSecond.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isThird.addr = alloca i1, align 1
  %isAgain.addr = alloca i1, align 1
  %0 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !17
  %1 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %1, align 4, !tbaa !18
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %2, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %3 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.115 to i8*))
  store %struct.TextBuffer* %3, %struct.TextBuffer** %left.addr, align 8
  %4 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %4, i32 1)
  %5 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %6 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %5, %struct.Selection* %6, i32 1, double 0x0000000000000000)
  %7 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %8 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %7, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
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
  %17 = call i1 @llvm.expect.i1(i1 %16, i1 true)
  store i1 %17, i1* %isLeft.addr, align 1
  %18 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %19 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %18, %struct.Selection* %19, i32 11, i1 false, i32 10)
  %20 = load i1, i1* %isLeft.addr, align 1
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %22 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %23 = call i1 @stepAt(%struct.TextBuffer* %21, %struct.Selection* %22, i32 11, i32 11, i8* bitcast ({ i64, [2 x i8] }* @.str.117 to i8*), i32 1)
  br label %land.end

land.end:
  %24 = phi i1 [ false, %entry ], [ %23, %land.rhs ]
  %25 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.116 to i8*), i1 %24)
  %26 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %27 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @undone(%struct.TextBuffer* %26, %struct.Selection* %27)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.118 to i8*), i8* %30, i8* bitcast ({ i64, [12 x i8] }* @.str.119 to i8*))
  %32 = load %struct.TextBuffer*, %struct.TextBuffer** %left.addr, align 8
  %33 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @undone(%struct.TextBuffer* %32, %struct.Selection* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  %37 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [20 x i8] }* @.str.120 to i8*), i8* %36, i8* bitcast ({ i64, [11 x i8] }* @.str.115 to i8*))
  %38 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %38, %struct.TextBuffer** %near.addr, align 8
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %39, i32 0)
  %40 = load %struct.TextBuffer*, %struct.TextBuffer** %near.addr, align 8
  %41 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %40, %struct.Selection* %41, i32 1, double 0x0000000000000000)
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %near.addr, align 8
  %43 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %42, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %44 = extractvalue { i1, i32, i32 } %43, 0
  %45 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %44, i1* %45, align 1
  %46 = extractvalue { i1, i32, i32 } %43, 1
  %47 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %46, i32* %47, align 4
  %48 = extractvalue { i1, i32, i32 } %43, 2
  %49 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %48, i32* %49, align 4
  %50 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = call i1 @llvm.expect.i1(i1 %51, i1 true)
  store i1 %52, i1* %isNear.addr, align 1
  %53 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %53, i32 1)
  %54 = load i1, i1* %isNear.addr, align 1
  br i1 %54, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %55 = load %struct.TextBuffer*, %struct.TextBuffer** %near.addr, align 8
  %56 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %57 = call i1 @stepAt(%struct.TextBuffer* %55, %struct.Selection* %56, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*), i32 1)
  br label %land.end.1

land.end.1:
  %58 = phi i1 [ false, %land.end ], [ %57, %land.rhs.1 ]
  %59 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [42 x i8] }* @.str.121 to i8*), i1 %58)
  %60 = load %struct.TextBuffer*, %struct.TextBuffer** %near.addr, align 8
  %61 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %62 = call i64 @nish_arena_mark()
  %63 = call i8* @undone(%struct.TextBuffer* %60, %struct.Selection* %61)
  %64 = call i8* @nish_arena_keep(i64 %62, i8* %63)
  %65 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [28 x i8] }* @.str.122 to i8*), i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %66 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.115 to i8*))
  store %struct.TextBuffer* %66, %struct.TextBuffer** %moved.addr, align 8
  %67 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %67, i32 1)
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %69 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %68, %struct.Selection* %69, i32 1, double 0x0000000000000000)
  %70 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %71 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %70, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %72 = extractvalue { i1, i32, i32 } %71, 0
  %73 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %72, i1* %73, align 1
  %74 = extractvalue { i1, i32, i32 } %71, 1
  %75 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %74, i32* %75, align 4
  %76 = extractvalue { i1, i32, i32 } %71, 2
  %77 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %76, i32* %77, align 4
  %78 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %79 = load i1, i1* %78, align 1
  %80 = call i1 @llvm.expect.i1(i1 %79, i1 true)
  store i1 %80, i1* %isMoved.addr, align 1
  %81 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %82 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.moveSelection(%struct.TextBuffer* %81, %struct.Selection* %82, i32 11, i1 false, i32 10)
  %83 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %84 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %83, %struct.Selection* %84)
  %85 = load i1, i1* %isMoved.addr, align 1
  br i1 %85, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %86 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %87 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %88 = call i1 @stepAt(%struct.TextBuffer* %86, %struct.Selection* %87, i32 11, i32 11, i8* bitcast ({ i64, [2 x i8] }* @.str.117 to i8*), i32 1)
  br label %land.end.2

land.end.2:
  %89 = phi i1 [ false, %land.end.1 ], [ %88, %land.rhs.2 ]
  %90 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.123 to i8*), i1 %89)
  %91 = load %struct.TextBuffer*, %struct.TextBuffer** %moved.addr, align 8
  %92 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %93 = call i64 @nish_arena_mark()
  %94 = call i8* @undone(%struct.TextBuffer* %91, %struct.Selection* %92)
  %95 = call i8* @nish_arena_keep(i64 %93, i8* %94)
  %96 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.59 to i8*), i8* %95, i8* bitcast ({ i64, [12 x i8] }* @.str.119 to i8*))
  %97 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %97, %struct.TextBuffer** %ended.addr, align 8
  %98 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %98, i32 0)
  %99 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %100 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %101 = call i1 @stepAt(%struct.TextBuffer* %99, %struct.Selection* %100, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*), i32 1)
  store i1 %101, i1* %isFirst.addr, align 1
  %102 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %103 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.begin(%struct.TextBuffer* %102, %struct.Selection* %103, i32 1, double 0x0000000000000000)
  %104 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %105 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %104, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.25 to i8*))
  %106 = extractvalue { i1, i32, i32 } %105, 0
  %107 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %106, i1* %107, align 1
  %108 = extractvalue { i1, i32, i32 } %105, 1
  %109 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %108, i32* %109, align 4
  %110 = extractvalue { i1, i32, i32 } %105, 2
  %111 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %110, i32* %111, align 4
  %112 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  %114 = call i1 @llvm.expect.i1(i1 %113, i1 true)
  store i1 %114, i1* %isSecond.addr, align 1
  %115 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  call void @nish.TextBuffer.endRun(%struct.TextBuffer* %115)
  %116 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.Selection.place(%struct.Selection* %116, i32 2)
  %117 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %118 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  call void @nish.TextBuffer.commit(%struct.TextBuffer* %117, %struct.Selection* %118)
  %119 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %120 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %121 = call i1 @stepAt(%struct.TextBuffer* %119, %struct.Selection* %120, i32 2, i32 2, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*), i32 1)
  store i1 %121, i1* %isThird.addr, align 1
  %122 = load i1, i1* %isFirst.addr, align 1
  br i1 %122, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %123 = load i1, i1* %isSecond.addr, align 1
  br label %land.end.4

land.end.4:
  %124 = phi i1 [ false, %land.end.2 ], [ %123, %land.rhs.4 ]
  br i1 %124, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %125 = load i1, i1* %isThird.addr, align 1
  br label %land.end.3

land.end.3:
  %126 = phi i1 [ false, %land.end.4 ], [ %125, %land.rhs.3 ]
  %127 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [40 x i8] }* @.str.124 to i8*), i1 %126)
  %128 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %129 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %130 = call i64 @nish_arena_mark()
  %131 = call i8* @undone(%struct.TextBuffer* %128, %struct.Selection* %129)
  %132 = call i8* @nish_arena_keep(i64 %130, i8* %131)
  %133 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [30 x i8] }* @.str.125 to i8*), i8* %132, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %134 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %135 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %136 = call i64 @nish_arena_mark()
  %137 = call i8* @undone(%struct.TextBuffer* %134, %struct.Selection* %135)
  %138 = call i8* @nish_arena_keep(i64 %136, i8* %137)
  %139 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.126 to i8*), i8* %138, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %140 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %141 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %142 = call i1 @stepAt(%struct.TextBuffer* %140, %struct.Selection* %141, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.32 to i8*), i32 1)
  br i1 %142, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %143 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %144 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %145 = call i1 @stepAt(%struct.TextBuffer* %143, %struct.Selection* %144, i32 1, i32 1, i8* bitcast ({ i64, [2 x i8] }* @.str.35 to i8*), i32 1)
  br label %land.end.5

land.end.5:
  %146 = phi i1 [ false, %land.end.3 ], [ %145, %land.rhs.5 ]
  store i1 %146, i1* %isAgain.addr, align 1
  %147 = load i1, i1* %isAgain.addr, align 1
  %148 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.127 to i8*), i1 %147)
  %149 = load %struct.TextBuffer*, %struct.TextBuffer** %ended.addr, align 8
  %150 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %151 = call i64 @nish_arena_mark()
  %152 = call i8* @undone(%struct.TextBuffer* %149, %struct.Selection* %150)
  %153 = call i8* @nish_arena_keep(i64 %151, i8* %152)
  %154 = call i1 @nish.Suite.eqStr(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.128 to i8*), i8* %153, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  ret void
}

define internal void @checkHistory(%struct.Suite* noundef nonnull align 8 dereferenceable(32) nocapture %t) #0 {
entry:
  %quarter.addr = alloca i32, align 4
  %buffer.addr = alloca %struct.TextBuffer*, align 8
  %cursor.addr = alloca %struct.Selection*, align 8
  %Selection.obj = alloca %struct.Selection, align 8
  %part.addr = alloca i8*, align 8
  %taken.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isLarge.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.1 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %isExact.addr = alloca i1, align 1
  %nish_result.i32.en$BufferError.obj.2 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %small.addr = alloca %struct.TextBuffer*, align 8
  %count.addr = alloca i32, align 4
  %nish_result.i32.en$BufferError.obj.3 = alloca %struct.nish_result.i32.en$BufferError, align 8
  %0 = sdiv i32 262144, 4
  store i32 %0, i32* %quarter.addr, align 4
  %1 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %1, %struct.TextBuffer** %buffer.addr, align 8
  %2 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !17
  %3 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !18
  %4 = getelementptr inbounds %struct.Selection, %struct.Selection* %Selection.obj, i32 0, i32 2
  store i32 -1, i32* %4, align 4, !tbaa !19
  store %struct.Selection* %Selection.obj, %struct.Selection** %cursor.addr, align 8
  %5 = load i32, i32* %quarter.addr, align 4
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @repeated(i8 120, i32 %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  store i8* %8, i8** %part.addr, align 8
  store i32 0, i32* %taken.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 5
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %taken.addr, align 4
  %12 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %13 = load i8*, i8** %part.addr, align 8
  %14 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %12, i32 0, i32 0, i8* %13)
  %15 = extractvalue { i1, i32, i32 } %14, 0
  %16 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  store i1 %15, i1* %16, align 1
  %17 = extractvalue { i1, i32, i32 } %14, 1
  %18 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 1
  store i32 %17, i32* %18, align 4
  %19 = extractvalue { i1, i32, i32 } %14, 2
  %20 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 2
  store i32 %19, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = call i1 @llvm.expect.i1(i1 %22, i1 true)
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %24 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %25 = add nsw i32 %11, %24
  store i32 %25, i32* %taken.addr, align 4
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %28 = load i32, i32* %taken.addr, align 4
  %29 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [39 x i8] }* @.str.129 to i8*), i32 %28, i32 5)
  %30 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %31 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %32 = call i32 @undoAll(%struct.TextBuffer* %30, %struct.Selection* %31)
  %33 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [19 x i8] }* @.str.130 to i8*), i32 %32, i32 4)
  %34 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %35 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %34)
  %36 = load i32, i32* %quarter.addr, align 4
  %37 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [26 x i8] }* @.str.131 to i8*), i32 %35, i32 %36)
  %38 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %39 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %40 = call i32 @redoAll(%struct.TextBuffer* %38, %struct.Selection* %39)
  %41 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [25 x i8] }* @.str.132 to i8*), i32 %40, i32 4)
  %42 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %43 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %42)
  %44 = load i32, i32* %quarter.addr, align 4
  %45 = mul nsw i32 5, %44
  %46 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [8 x i8] }* @.str.133 to i8*), i32 %43, i32 %45)
  %47 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %48 = add nsw i32 262144, 1
  %49 = call i64 @nish_arena_mark()
  %50 = call i8* @repeated(i8 121, i32 %48)
  %51 = call i8* @nish_arena_keep(i64 %49, i8* %50)
  %52 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %47, i32 0, i32 0, i8* %51)
  %53 = extractvalue { i1, i32, i32 } %52, 0
  %54 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = extractvalue { i1, i32, i32 } %52, 1
  %56 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 1
  store i32 %55, i32* %56, align 4
  %57 = extractvalue { i1, i32, i32 } %52, 2
  %58 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 2
  store i32 %57, i32* %58, align 4
  %59 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.1, i32 0, i32 0
  %60 = load i1, i1* %59, align 1
  %61 = call i1 @llvm.expect.i1(i1 %60, i1 true)
  store i1 %61, i1* %isLarge.addr, align 1
  %62 = load i1, i1* %isLarge.addr, align 1
  br i1 %62, label %land.rhs, label %land.end

land.rhs:
  %63 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %64 = call i32 @nish.TextBuffer.byteAt(%struct.TextBuffer* %63, i32 0)
  %65 = icmp eq i32 %64, 121
  br label %land.end

land.end:
  %66 = phi i1 [ false, %for.end ], [ %65, %land.rhs ]
  %67 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [41 x i8] }* @.str.134 to i8*), i1 %66)
  %68 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %69 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %68)
  %70 = xor i1 %69, true
  br i1 %70, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %71 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %72 = call i1 @nish.TextBuffer.canRedo(%struct.TextBuffer* %71)
  %73 = xor i1 %72, true
  br label %land.end.1

land.end.1:
  %74 = phi i1 [ false, %land.end ], [ %73, %land.rhs.1 ]
  %75 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [15 x i8] }* @.str.135 to i8*), i1 %74)
  %76 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %77 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %76, i32 0, i32 262144, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %78 = extractvalue { i1, i32, i32 } %77, 0
  %79 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  store i1 %78, i1* %79, align 1
  %80 = extractvalue { i1, i32, i32 } %77, 1
  %81 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 1
  store i32 %80, i32* %81, align 4
  %82 = extractvalue { i1, i32, i32 } %77, 2
  %83 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 2
  store i32 %82, i32* %83, align 4
  %84 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.2, i32 0, i32 0
  %85 = load i1, i1* %84, align 1
  %86 = call i1 @llvm.expect.i1(i1 %85, i1 true)
  store i1 %86, i1* %isExact.addr, align 1
  %87 = load i1, i1* %isExact.addr, align 1
  br i1 %87, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %88 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %89 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %90 = call i1 @nish.TextBuffer.undo(%struct.TextBuffer* %88, %struct.Selection* %89)
  br label %land.end.3

land.end.3:
  %91 = phi i1 [ false, %land.end.1 ], [ %90, %land.rhs.3 ]
  br i1 %91, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %92 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %93 = call i1 @nish.TextBuffer.canUndo(%struct.TextBuffer* %92)
  %94 = xor i1 %93, true
  br label %land.end.2

land.end.2:
  %95 = phi i1 [ false, %land.end.3 ], [ %94, %land.rhs.2 ]
  %96 = call i1 @nish.Suite.ok(%struct.Suite* %t, i8* bitcast ({ i64, [27 x i8] }* @.str.136 to i8*), i1 %95)
  %97 = load %struct.TextBuffer*, %struct.TextBuffer** %buffer.addr, align 8
  %98 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %97)
  %99 = load i32, i32* %quarter.addr, align 4
  %100 = mul nsw i32 5, %99
  %101 = add nsw i32 %100, 262144
  %102 = add nsw i32 %101, 1
  %103 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [11 x i8] }* @.str.137 to i8*), i32 %98, i32 %102)
  call void @checkSwap(%struct.Suite* %t)
  call void @checkDropped(%struct.Suite* %t)
  call void @checkSizes(%struct.Suite* %t)
  call void @checkLargeSteps(%struct.Suite* %t)
  %104 = call %struct.TextBuffer* @opened(%struct.Suite* %t, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.TextBuffer* %104, %struct.TextBuffer** %small.addr, align 8
  store i32 0, i32* %count.addr, align 4
  br label %while.cond

while.cond:
  %105 = load i32, i32* %count.addr, align 4
  %106 = icmp slt i32 %105, 20000
  br i1 %106, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %107 = load %struct.TextBuffer*, %struct.TextBuffer** %small.addr, align 8
  %108 = call { i1, i32, i32 } @nish.TextBuffer.replace(%struct.TextBuffer* %107, i32 0, i32 0, i8* bitcast ({ i64, [2 x i8] }* @.str.24 to i8*))
  %109 = extractvalue { i1, i32, i32 } %108, 0
  %110 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  store i1 %109, i1* %110, align 1
  %111 = extractvalue { i1, i32, i32 } %108, 1
  %112 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 1
  store i32 %111, i32* %112, align 4
  %113 = extractvalue { i1, i32, i32 } %108, 2
  %114 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 2
  store i32 %113, i32* %114, align 4
  %115 = getelementptr inbounds %struct.nish_result.i32.en$BufferError, %struct.nish_result.i32.en$BufferError* %nish_result.i32.en$BufferError.obj.3, i32 0, i32 0
  %116 = load i1, i1* %115, align 1
  %117 = call i1 @llvm.expect.i1(i1 %116, i1 true)
  br label %land.end.4

land.end.4:
  %118 = phi i1 [ false, %while.cond ], [ %117, %land.rhs.4 ]
  br i1 %118, label %while.body, label %while.end

while.body:
  %119 = load i32, i32* %count.addr, align 4
  %120 = add nsw i32 %119, 1
  store i32 %120, i32* %count.addr, align 4
  br label %while.cond

while.end:
  %121 = load %struct.TextBuffer*, %struct.TextBuffer** %small.addr, align 8
  %122 = load %struct.Selection*, %struct.Selection** %cursor.addr, align 8
  %123 = call i32 @undoAll(%struct.TextBuffer* %121, %struct.Selection* %122)
  %124 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [47 x i8] }* @.str.138 to i8*), i32 %123, i32 16384)
  %125 = load %struct.TextBuffer*, %struct.TextBuffer** %small.addr, align 8
  %126 = call i32 @nish.TextBuffer.length(%struct.TextBuffer* %125)
  %127 = call i1 @nish.Suite.eqI32(%struct.Suite* %t, i8* bitcast ({ i64, [29 x i8] }* @.str.139 to i8*), i32 %126, i32 3616)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %t.addr = alloca %struct.Suite*, align 8
  %Suite.obj = alloca %struct.Suite, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @nish.Suite.constructor(%struct.Suite* %Suite.obj, i8* bitcast ({ i64, [20 x i8] }* @.str.140 to i8*))
  store %struct.Suite* %Suite.obj, %struct.Suite** %t.addr, align 8
  %0 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRun(%struct.Suite* %0)
  %1 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRuns(%struct.Suite* %1)
  %2 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkBreaks(%struct.Suite* %2)
  %3 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkOwnBreaks(%struct.Suite* %3)
  %4 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkNothing(%struct.Suite* %4)
  %5 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkMany(%struct.Suite* %5)
  %6 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkLeftOpen(%struct.Suite* %6)
  %7 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkRunInOpen(%struct.Suite* %7)
  %8 = load %struct.Suite*, %struct.Suite** %t.addr, align 8
  call void @checkHistory(%struct.Suite* %8)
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
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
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
!16 = !{!"Selection", !2, i64 0, !2, i64 4, !2, i64 8}
!17 = !{!16, !2, i64 0}
!18 = !{!16, !2, i64 4}
!19 = !{!16, !2, i64 8}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
