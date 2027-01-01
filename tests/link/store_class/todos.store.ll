target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"

%struct.Nb0Watch = type { i32, i32, %struct.Todos*, i1 }
%struct.Nb0Slot = type { %struct.Todos*, %struct.Scope*, %struct.nish_array*, i1 }
%struct.NbApp = type { %struct.Rt*, %struct.nish_array*, %struct.Store$$ListSignal$$Todo*, %struct.Store$$Nb0Watch*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Todo = type { i32, i8*, i1 }
%struct.Todos = type { %struct.ListSignal$$Todo*, %struct.Ref$i32*, i32 }
%struct.Rt = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1 }
%struct.Scope = type { %struct.Rt*, i32, i32 }
%struct.Effect = type { %struct.Rt*, i32, i32 }
%struct.ListSignal$$Todo = type { %struct.Ref$i32*, %struct.Ref$i32*, %struct.nish_array*, %struct.nish_array*, i32, i1 }
%struct.Ref$i32 = type { %struct.Rt*, i32, i32, i32 }
%struct.Store$$ListSignal$$Todo = type { %struct.Rt*, i32, %struct.Cells$$ListSignal$$Todo$i32*, %struct.Cells$$ListSignal$$Todo$f64*, %struct.Cells$$ListSignal$$Todo$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$ListSignal$$Todo$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$ListSignal$$Todo$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$ListSignal$$Todo$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.TextBuf = type { %struct.nish_array*, i32, i1 }
%struct.Ref$$TextBuf = type { %struct.Rt*, i32, i32, %struct.TextBuf* }
%struct.Ref$f64 = type { %struct.Rt*, i32, i32, double }
%struct.Ref$bool = type { %struct.Rt*, i32, i32, i1 }
%struct.Handler = type { %struct.Rt*, i32, i32 }
%struct.Store$$Nb0Watch = type { %struct.Rt*, i32, %struct.Cells$$Nb0Watch$i32*, %struct.Cells$$Nb0Watch$f64*, %struct.Cells$$Nb0Watch$bool*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Nb0Watch$i32 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Nb0Watch$f64 = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Cells$$Nb0Watch$bool = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_result.i32.en$Stale = type { i1, i32, i32 }
%struct.nish_result.$TextBuf.en$Stale = type { i1, %struct.TextBuf*, i32 }
%struct.nish_result.f64.en$Stale = type { i1, double, i32 }
%struct.nish_result.bool.en$Stale = type { i1, i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%nish.trace = type { i32, i32, i32, i32*, i8** }
%nish.root = type { i8*, i32, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_storage_3_Nbroot.data = internal global [1 x %struct.NbApp*] zeroinitializer, align 16
@nish.trace.2 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.3 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.4 = internal constant %nish.trace { i32 2, i32 ptrtoint (i1* getelementptr (i1, i1* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.5 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.6 = internal constant %nish.trace { i32 2, i32 ptrtoint (i64* getelementptr (i64, i64* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.1.at = internal constant [29 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 3) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 4) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 5) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 6) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 7) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 8) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 9) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 10) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 11) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 12) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 13) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 14) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 15) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 16) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 17) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 18) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 19) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 20) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 21) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 22) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 23) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 24) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 25) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 26) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 27) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Rt, %struct.Rt* null, i32 0, i32 28) to i32)]
@nish.trace.1.to = internal constant [29 x i8*] [i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.3 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*), i8* bitcast (%nish.trace* @nish.trace.5 to i8*), i8* bitcast (%nish.trace* @nish.trace.6 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*)]
@nish.trace.1 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Rt* getelementptr (%struct.Rt, %struct.Rt* null, i32 1) to i32), i32 29, i32* getelementptr inbounds ([29 x i32], [29 x i32]* @nish.trace.1.at, i32 0, i32 0), i8** getelementptr inbounds ([29 x i8*], [29 x i8*]* @nish.trace.1.to, i32 0, i32 0) }
@nish.trace.11.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Ref$i32, %struct.Ref$i32* null, i32 0, i32 0) to i32)]
@nish.trace.11.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*)]
@nish.trace.11 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Ref$i32* getelementptr (%struct.Ref$i32, %struct.Ref$i32* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.11.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.11.to, i32 0, i32 0) }
@nish.trace.14 = internal constant %nish.trace { i32 1, i32 0, i32 0, i32* null, i8** null }
@nish.trace.13.at = internal constant [1 x i32] [i32 ptrtoint (i8** getelementptr (%struct.Todo, %struct.Todo* null, i32 0, i32 1) to i32)]
@nish.trace.13.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.14 to i8*)]
@nish.trace.13 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Todo* getelementptr (%struct.Todo, %struct.Todo* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.13.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.13.to, i32 0, i32 0) }
@nish.trace.12.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.13 to i8*)]
@nish.trace.12 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Todo** getelementptr (%struct.Todo*, %struct.Todo** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.12.to, i32 0, i32 0) }
@nish.trace.10.at = internal constant [4 x i32] [i32 ptrtoint (%struct.Ref$i32** getelementptr (%struct.ListSignal$$Todo, %struct.ListSignal$$Todo* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.Ref$i32** getelementptr (%struct.ListSignal$$Todo, %struct.ListSignal$$Todo* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.ListSignal$$Todo, %struct.ListSignal$$Todo* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.ListSignal$$Todo, %struct.ListSignal$$Todo* null, i32 0, i32 3) to i32)]
@nish.trace.10.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.11 to i8*), i8* bitcast (%nish.trace* @nish.trace.11 to i8*), i8* bitcast (%nish.trace* @nish.trace.12 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*)]
@nish.trace.10 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.ListSignal$$Todo* getelementptr (%struct.ListSignal$$Todo, %struct.ListSignal$$Todo* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.10.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.10.to, i32 0, i32 0) }
@nish.trace.9.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.10 to i8*)]
@nish.trace.9 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.ListSignal$$Todo** getelementptr (%struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.9.to, i32 0, i32 0) }
@nish.trace.15 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.16.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.11 to i8*)]
@nish.trace.16 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Ref$i32** getelementptr (%struct.Ref$i32*, %struct.Ref$i32** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.16.to, i32 0, i32 0) }
@nish.trace.8.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$i32, %struct.Cells$$ListSignal$$Todo$i32* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$i32, %struct.Cells$$ListSignal$$Todo$i32* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$i32, %struct.Cells$$ListSignal$$Todo$i32* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$i32, %struct.Cells$$ListSignal$$Todo$i32* null, i32 0, i32 3) to i32)]
@nish.trace.8.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.9 to i8*), i8* bitcast (%nish.trace* @nish.trace.15 to i8*), i8* bitcast (%nish.trace* @nish.trace.16 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.8 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$i32* getelementptr (%struct.Cells$$ListSignal$$Todo$i32, %struct.Cells$$ListSignal$$Todo$i32* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.8.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.8.to, i32 0, i32 0) }
@nish.trace.18 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.20.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Ref$f64, %struct.Ref$f64* null, i32 0, i32 0) to i32)]
@nish.trace.20.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*)]
@nish.trace.20 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Ref$f64* getelementptr (%struct.Ref$f64, %struct.Ref$f64* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.20.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.20.to, i32 0, i32 0) }
@nish.trace.19.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.20 to i8*)]
@nish.trace.19 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Ref$f64** getelementptr (%struct.Ref$f64*, %struct.Ref$f64** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.19.to, i32 0, i32 0) }
@nish.trace.17.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$f64, %struct.Cells$$ListSignal$$Todo$f64* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$f64, %struct.Cells$$ListSignal$$Todo$f64* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$f64, %struct.Cells$$ListSignal$$Todo$f64* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$f64, %struct.Cells$$ListSignal$$Todo$f64* null, i32 0, i32 3) to i32)]
@nish.trace.17.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.9 to i8*), i8* bitcast (%nish.trace* @nish.trace.18 to i8*), i8* bitcast (%nish.trace* @nish.trace.19 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.17 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$f64* getelementptr (%struct.Cells$$ListSignal$$Todo$f64, %struct.Cells$$ListSignal$$Todo$f64* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.17.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.17.to, i32 0, i32 0) }
@nish.trace.22 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.24.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Ref$bool, %struct.Ref$bool* null, i32 0, i32 0) to i32)]
@nish.trace.24.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*)]
@nish.trace.24 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Ref$bool* getelementptr (%struct.Ref$bool, %struct.Ref$bool* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.24.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.24.to, i32 0, i32 0) }
@nish.trace.23.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.24 to i8*)]
@nish.trace.23 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Ref$bool** getelementptr (%struct.Ref$bool*, %struct.Ref$bool** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.23.to, i32 0, i32 0) }
@nish.trace.21.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$bool, %struct.Cells$$ListSignal$$Todo$bool* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$bool, %struct.Cells$$ListSignal$$Todo$bool* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$bool, %struct.Cells$$ListSignal$$Todo$bool* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$ListSignal$$Todo$bool, %struct.Cells$$ListSignal$$Todo$bool* null, i32 0, i32 3) to i32)]
@nish.trace.21.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.9 to i8*), i8* bitcast (%nish.trace* @nish.trace.22 to i8*), i8* bitcast (%nish.trace* @nish.trace.23 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.21 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$bool* getelementptr (%struct.Cells$$ListSignal$$Todo$bool, %struct.Cells$$ListSignal$$Todo$bool* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.21.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.21.to, i32 0, i32 0) }
@nish.trace.25 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.29 = internal constant %nish.trace { i32 2, i32 ptrtoint (i8* getelementptr (i8, i8* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.28.at = internal constant [1 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.TextBuf, %struct.TextBuf* null, i32 0, i32 0) to i32)]
@nish.trace.28.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.29 to i8*)]
@nish.trace.28 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.TextBuf* getelementptr (%struct.TextBuf, %struct.TextBuf* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.28.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.28.to, i32 0, i32 0) }
@nish.trace.27.at = internal constant [2 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Ref$$TextBuf, %struct.Ref$$TextBuf* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.TextBuf** getelementptr (%struct.Ref$$TextBuf, %struct.Ref$$TextBuf* null, i32 0, i32 3) to i32)]
@nish.trace.27.to = internal constant [2 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*), i8* bitcast (%nish.trace* @nish.trace.28 to i8*)]
@nish.trace.27 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Ref$$TextBuf* getelementptr (%struct.Ref$$TextBuf, %struct.Ref$$TextBuf* null, i32 1) to i32), i32 2, i32* getelementptr inbounds ([2 x i32], [2 x i32]* @nish.trace.27.at, i32 0, i32 0), i8** getelementptr inbounds ([2 x i8*], [2 x i8*]* @nish.trace.27.to, i32 0, i32 0) }
@nish.trace.26.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.27 to i8*)]
@nish.trace.26 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Ref$$TextBuf** getelementptr (%struct.Ref$$TextBuf*, %struct.Ref$$TextBuf** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.26.to, i32 0, i32 0) }
@nish.trace.30.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.28 to i8*)]
@nish.trace.30 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.TextBuf** getelementptr (%struct.TextBuf*, %struct.TextBuf** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.30.to, i32 0, i32 0) }
@nish.trace.31 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.7.at = internal constant [10 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$i32** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$f64** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 3) to i32), i32 ptrtoint (%struct.Cells$$ListSignal$$Todo$bool** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 4) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 5) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 6) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 7) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 8) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 10) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 0, i32 11) to i32)]
@nish.trace.7.to = internal constant [10 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*), i8* bitcast (%nish.trace* @nish.trace.8 to i8*), i8* bitcast (%nish.trace* @nish.trace.17 to i8*), i8* bitcast (%nish.trace* @nish.trace.21 to i8*), i8* bitcast (%nish.trace* @nish.trace.9 to i8*), i8* bitcast (%nish.trace* @nish.trace.25 to i8*), i8* bitcast (%nish.trace* @nish.trace.26 to i8*), i8* bitcast (%nish.trace* @nish.trace.30 to i8*), i8* bitcast (%nish.trace* @nish.trace.9 to i8*), i8* bitcast (%nish.trace* @nish.trace.31 to i8*)]
@nish.trace.7 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Store$$ListSignal$$Todo* getelementptr (%struct.Store$$ListSignal$$Todo, %struct.Store$$ListSignal$$Todo* null, i32 1) to i32), i32 10, i32* getelementptr inbounds ([10 x i32], [10 x i32]* @nish.trace.7.at, i32 0, i32 0), i8** getelementptr inbounds ([10 x i8*], [10 x i8*]* @nish.trace.7.to, i32 0, i32 0) }
@nish.trace.36.at = internal constant [2 x i32] [i32 ptrtoint (%struct.ListSignal$$Todo** getelementptr (%struct.Todos, %struct.Todos* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.Ref$i32** getelementptr (%struct.Todos, %struct.Todos* null, i32 0, i32 1) to i32)]
@nish.trace.36.to = internal constant [2 x i8*] [i8* bitcast (%nish.trace* @nish.trace.10 to i8*), i8* bitcast (%nish.trace* @nish.trace.11 to i8*)]
@nish.trace.36 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Todos* getelementptr (%struct.Todos, %struct.Todos* null, i32 1) to i32), i32 2, i32* getelementptr inbounds ([2 x i32], [2 x i32]* @nish.trace.36.at, i32 0, i32 0), i8** getelementptr inbounds ([2 x i8*], [2 x i8*]* @nish.trace.36.to, i32 0, i32 0) }
@nish.trace.35.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Todos** getelementptr (%struct.Nb0Watch, %struct.Nb0Watch* null, i32 0, i32 2) to i32)]
@nish.trace.35.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.36 to i8*)]
@nish.trace.35 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Nb0Watch* getelementptr (%struct.Nb0Watch, %struct.Nb0Watch* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.35.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.35.to, i32 0, i32 0) }
@nish.trace.34.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.35 to i8*)]
@nish.trace.34 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Nb0Watch** getelementptr (%struct.Nb0Watch*, %struct.Nb0Watch** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.34.to, i32 0, i32 0) }
@nish.trace.37 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.33.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$i32, %struct.Cells$$Nb0Watch$i32* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$i32, %struct.Cells$$Nb0Watch$i32* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$i32, %struct.Cells$$Nb0Watch$i32* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$i32, %struct.Cells$$Nb0Watch$i32* null, i32 0, i32 3) to i32)]
@nish.trace.33.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.34 to i8*), i8* bitcast (%nish.trace* @nish.trace.37 to i8*), i8* bitcast (%nish.trace* @nish.trace.16 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.33 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$Nb0Watch$i32* getelementptr (%struct.Cells$$Nb0Watch$i32, %struct.Cells$$Nb0Watch$i32* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.33.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.33.to, i32 0, i32 0) }
@nish.trace.39 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.38.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$f64, %struct.Cells$$Nb0Watch$f64* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$f64, %struct.Cells$$Nb0Watch$f64* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$f64, %struct.Cells$$Nb0Watch$f64* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$f64, %struct.Cells$$Nb0Watch$f64* null, i32 0, i32 3) to i32)]
@nish.trace.38.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.34 to i8*), i8* bitcast (%nish.trace* @nish.trace.39 to i8*), i8* bitcast (%nish.trace* @nish.trace.19 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.38 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$Nb0Watch$f64* getelementptr (%struct.Cells$$Nb0Watch$f64, %struct.Cells$$Nb0Watch$f64* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.38.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.38.to, i32 0, i32 0) }
@nish.trace.41 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.40.at = internal constant [4 x i32] [i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$bool, %struct.Cells$$Nb0Watch$bool* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$bool, %struct.Cells$$Nb0Watch$bool* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$bool, %struct.Cells$$Nb0Watch$bool* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Cells$$Nb0Watch$bool, %struct.Cells$$Nb0Watch$bool* null, i32 0, i32 3) to i32)]
@nish.trace.40.to = internal constant [4 x i8*] [i8* bitcast (%nish.trace* @nish.trace.34 to i8*), i8* bitcast (%nish.trace* @nish.trace.41 to i8*), i8* bitcast (%nish.trace* @nish.trace.23 to i8*), i8* bitcast (%nish.trace* @nish.trace.4 to i8*)]
@nish.trace.40 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Cells$$Nb0Watch$bool* getelementptr (%struct.Cells$$Nb0Watch$bool, %struct.Cells$$Nb0Watch$bool* null, i32 1) to i32), i32 4, i32* getelementptr inbounds ([4 x i32], [4 x i32]* @nish.trace.40.at, i32 0, i32 0), i8** getelementptr inbounds ([4 x i8*], [4 x i8*]* @nish.trace.40.to, i32 0, i32 0) }
@nish.trace.42 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.43 = internal constant %nish.trace { i32 2, i32 ptrtoint (i32* getelementptr (i32, i32* null, i32 1) to i32), i32 0, i32* null, i8** null }
@nish.trace.32.at = internal constant [10 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.Cells$$Nb0Watch$i32** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.Cells$$Nb0Watch$f64** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 3) to i32), i32 ptrtoint (%struct.Cells$$Nb0Watch$bool** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 4) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 5) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 6) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 7) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 8) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 10) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 0, i32 11) to i32)]
@nish.trace.32.to = internal constant [10 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*), i8* bitcast (%nish.trace* @nish.trace.33 to i8*), i8* bitcast (%nish.trace* @nish.trace.38 to i8*), i8* bitcast (%nish.trace* @nish.trace.40 to i8*), i8* bitcast (%nish.trace* @nish.trace.34 to i8*), i8* bitcast (%nish.trace* @nish.trace.42 to i8*), i8* bitcast (%nish.trace* @nish.trace.26 to i8*), i8* bitcast (%nish.trace* @nish.trace.30 to i8*), i8* bitcast (%nish.trace* @nish.trace.34 to i8*), i8* bitcast (%nish.trace* @nish.trace.43 to i8*)]
@nish.trace.32 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Store$$Nb0Watch* getelementptr (%struct.Store$$Nb0Watch, %struct.Store$$Nb0Watch* null, i32 1) to i32), i32 10, i32* getelementptr inbounds ([10 x i32], [10 x i32]* @nish.trace.32.at, i32 0, i32 0), i8** getelementptr inbounds ([10 x i8*], [10 x i8*]* @nish.trace.32.to, i32 0, i32 0) }
@nish.trace.46.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Scope, %struct.Scope* null, i32 0, i32 0) to i32)]
@nish.trace.46.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*)]
@nish.trace.46 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Scope* getelementptr (%struct.Scope, %struct.Scope* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.46.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.46.to, i32 0, i32 0) }
@nish.trace.48.at = internal constant [1 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.Effect, %struct.Effect* null, i32 0, i32 0) to i32)]
@nish.trace.48.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*)]
@nish.trace.48 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Effect* getelementptr (%struct.Effect, %struct.Effect* null, i32 1) to i32), i32 1, i32* getelementptr inbounds ([1 x i32], [1 x i32]* @nish.trace.48.at, i32 0, i32 0), i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.48.to, i32 0, i32 0) }
@nish.trace.47.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.48 to i8*)]
@nish.trace.47 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Effect** getelementptr (%struct.Effect*, %struct.Effect** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.47.to, i32 0, i32 0) }
@nish.trace.45.at = internal constant [3 x i32] [i32 ptrtoint (%struct.Todos** getelementptr (%struct.Nb0Slot, %struct.Nb0Slot* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.Scope** getelementptr (%struct.Nb0Slot, %struct.Nb0Slot* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.Nb0Slot, %struct.Nb0Slot* null, i32 0, i32 2) to i32)]
@nish.trace.45.to = internal constant [3 x i8*] [i8* bitcast (%nish.trace* @nish.trace.36 to i8*), i8* bitcast (%nish.trace* @nish.trace.46 to i8*), i8* bitcast (%nish.trace* @nish.trace.47 to i8*)]
@nish.trace.45 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.Nb0Slot* getelementptr (%struct.Nb0Slot, %struct.Nb0Slot* null, i32 1) to i32), i32 3, i32* getelementptr inbounds ([3 x i32], [3 x i32]* @nish.trace.45.at, i32 0, i32 0), i8** getelementptr inbounds ([3 x i8*], [3 x i8*]* @nish.trace.45.to, i32 0, i32 0) }
@nish.trace.44.to = internal constant [1 x i8*] [i8* bitcast (%nish.trace* @nish.trace.45 to i8*)]
@nish.trace.44 = internal constant %nish.trace { i32 2, i32 ptrtoint (%struct.Nb0Slot** getelementptr (%struct.Nb0Slot*, %struct.Nb0Slot** null, i32 1) to i32), i32 1, i32* null, i8** getelementptr inbounds ([1 x i8*], [1 x i8*]* @nish.trace.44.to, i32 0, i32 0) }
@nish.trace.0.at = internal constant [7 x i32] [i32 ptrtoint (%struct.Rt** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 0) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 1) to i32), i32 ptrtoint (%struct.Store$$ListSignal$$Todo** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 2) to i32), i32 ptrtoint (%struct.Store$$Nb0Watch** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 3) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 4) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 5) to i32), i32 ptrtoint (%struct.nish_array** getelementptr (%struct.NbApp, %struct.NbApp* null, i32 0, i32 6) to i32)]
@nish.trace.0.to = internal constant [7 x i8*] [i8* bitcast (%nish.trace* @nish.trace.1 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.7 to i8*), i8* bitcast (%nish.trace* @nish.trace.32 to i8*), i8* bitcast (%nish.trace* @nish.trace.44 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*), i8* bitcast (%nish.trace* @nish.trace.2 to i8*)]
@nish.trace.0 = internal constant %nish.trace { i32 0, i32 ptrtoint (%struct.NbApp* getelementptr (%struct.NbApp, %struct.NbApp* null, i32 1) to i32), i32 7, i32* getelementptr inbounds ([7 x i32], [7 x i32]* @nish.trace.0.at, i32 0, i32 0), i8** getelementptr inbounds ([7 x i8*], [7 x i8*]* @nish.trace.0.to, i32 0, i32 0) }
@nish_storage_3_Nbroot.root = constant %nish.root { i8* bitcast ([1 x %struct.NbApp*]* @nish_storage_3_Nbroot.data to i8*), i32 1, i8* bitcast (%nish.trace* @nish.trace.0 to i8*) }
@nish.roots = internal constant [1 x %nish.root*] [%nish.root* @nish_storage_3_Nbroot.root]
@nish_storage_3_Nbroot = internal global %struct.nish_array { i64 1, i64 1, i8* bitcast ([1 x %struct.NbApp*]* @nish_storage_3_Nbroot.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @Todo.constructor(%struct.Todo* noundef nonnull noalias align 8 dereferenceable(12) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8, i1 noundef zeroext) #0
declare void @nish.Rt.constructor(%struct.Rt* noundef nonnull noalias align 8 dereferenceable(168) nocapture) #1
declare void @nish.Rt.addColumns(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.addStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.claim(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef i32 @nish.Rt.freeListOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare noundef i32 @nish.Rt.node(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Rt.slotOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.kindOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.storeOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.genOf(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare void @nish.Rt.adopt(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.canChange(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare noundef zeroext i1 @nish.Rt.computing(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare noundef zeroext i1 @nish.Rt.live(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.link(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.Rt.stamp(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.stamped(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #2
declare noundef i32 @nish.Rt.takeLink(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare noundef i32 @nish.Rt.unlink(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.unwatched(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.purge(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.propagate(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i1 noundef zeroext) #1
declare noundef zeroext i1 @nish.Rt.isReadThisRun(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #3
declare void @nish.Rt.shallowPropagate(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.notify(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.checkDirty(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.callStore(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.refresh(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.runEffect(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.settleDeps(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.runHandler(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.runBody(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare void @nish.Rt.flush(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Rt.begin(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #0
declare void @nish.Rt.end(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare noundef zeroext i1 @nish.Rt.track(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.writable(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #2
declare void @nish.Rt.settle(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.changed(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.invalidate(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.enterScope(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #0
declare noundef zeroext i1 @nish.Rt.leaveScope(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.closeScopes(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.dropClosed(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Rt.forgetOwner(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Rt.dispose(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef) #1
declare void @nish.Rt.disposeOwned(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare void @nish.Rt.freeOne(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture, i32 noundef) #1
declare noundef i32 @nish.Rt.room(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture) #2
declare noundef zeroext i1 @nish.Rt.close(%struct.Rt* noundef nonnull align 8 dereferenceable(168) nocapture) #1
declare void @nish.Scope.constructor(%struct.Scope* noundef nonnull noalias align 8 dereferenceable(12) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168)) #0
declare noundef zeroext i1 @nish.Scope.enter(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.Scope.leave(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef zeroext i1 @nish.Scope.dispose(%struct.Scope* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare void @nish.Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(12) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef) #0
declare noundef zeroext i1 @nish.Effect.dispose(%struct.Effect* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare void @Todos.constructor(%struct.Todos* noundef nonnull noalias align 8 dereferenceable(12) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), %struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture) #0
declare void @Todos.add(%struct.Todos* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @Todos.toggle(%struct.Todos* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare void @Todos.rename(%struct.Todos* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.ListSignal$$Todo.constructor(%struct.ListSignal$$Todo* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef) #0
declare noundef i32 @nish.ListSignal$$Todo.length(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef align 8 %struct.Todo* @nish.ListSignal$$Todo.at(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare noundef i32 @nish.ListSignal$$Todo.stamp(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare noundef i32 @nish.ListSignal$$Todo.epoch(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.ListSignal$$Todo.push(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture, %struct.Todo* noundef nonnull align 8 dereferenceable(12)) #1
declare noundef zeroext i1 @nish.ListSignal$$Todo.set(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Todo* noundef nonnull align 8 dereferenceable(12)) #1
declare noundef zeroext i1 @nish.ListSignal$$Todo.insert(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Todo* noundef nonnull align 8 dereferenceable(12)) #1
declare noundef zeroext i1 @nish.ListSignal$$Todo.remove(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare void @nish.ListSignal$$Todo.clear(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.ListSignal$$Todo.dispose(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.ListSignal$$Todo.follow(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.ListSignal$$Todo.writable(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare void @nish.ListSignal$$Todo.move(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture, i32 noundef, i32 noundef) #0
declare void @nish.ListSignal$$Todo.cut(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef) #1
declare noundef i32 @nish.ListSignal$$Todo.nextStamp(%struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24) nocapture) #1
declare void @nish.ListSignal$$Todo.wrote(%struct.ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$i32.constructor(%struct.Ref$i32* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Ref$i32.live(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef i32 @nish.Ref$i32.get(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef i32 @nish.Ref$i32.peek(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$i32.read(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Ref$i32.dispose(%struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Store$$ListSignal$$Todo.constructor(%struct.Store$$ListSignal$$Todo* noundef nonnull noalias align 8 dereferenceable(48) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef) #0
declare noundef i32 @nish.Store$$ListSignal$$Todo.node(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$i32* @nish.Store$$ListSignal$$Todo.computedI32(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$ListSignal$$Todo.computedF64(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$bool* @nish.Store$$ListSignal$$Todo.computedBool(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$$TextBuf* @nish.Store$$ListSignal$$Todo.computedStr(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(12) %struct.TextBuf* @nish.Store$$ListSignal$$Todo.spareText(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$ListSignal$$Todo.act(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(12) %struct.Effect* @nish.Store$$ListSignal$$Todo.effect(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(12) %struct.Handler* @nish.Store$$ListSignal$$Todo.handler(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.mine(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.repoint(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.setCtxI32(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.setCtxF64(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.setCtxBool(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.setCtxStr(%struct.Store$$ListSignal$$Todo* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.updateText(%struct.Store$$ListSignal$$Todo* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$ListSignal$$Todo.update(%struct.Store$$ListSignal$$Todo* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$i32* @nish.Cells$$ListSignal$$Todo$i32.make(%struct.Cells$$ListSignal$$Todo$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$ListSignal$$Todo$i32.update(%struct.Cells$$ListSignal$$Todo$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$ListSignal$$Todo$f64.make(%struct.Cells$$ListSignal$$Todo$f64* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$ListSignal$$Todo$f64.update(%struct.Cells$$ListSignal$$Todo$f64* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$bool* @nish.Cells$$ListSignal$$Todo$bool.make(%struct.Cells$$ListSignal$$Todo$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.ListSignal$$Todo* noundef nonnull align 8 dereferenceable(24), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$ListSignal$$Todo$bool.update(%struct.Cells$$ListSignal$$Todo$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare void @nish.TextBuf.constructor(%struct.TextBuf* noundef nonnull noalias align 8 dereferenceable(12) nocapture) #0
declare void @nish.TextBuf.clear(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare noundef zeroext i1 @nish.TextBuf.take(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef zeroext i1 @nish.TextBuf.edited(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #2
declare void @nish.TextBuf.ensure(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.fits(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare void @nish.TextBuf.poke(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i8 noundef) #0
declare void @nish.TextBuf.write(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.put(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i8 noundef) #1
declare void @nish.TextBuf.str(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.TextBuf.i32(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef) #1
declare void @nish.TextBuf.f64(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, double noundef) #1
declare void @nish.TextBuf.text(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, %struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef i8 @nish.TextBuf.byte(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef) #2
declare void @nish.TextBuf.shift(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.TextBuf.isEdge(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture, i32 noundef) #2
declare noundef zeroext i1 @nish.TextBuf.splice(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture, i32 noundef, i32 noundef, i8* noundef nonnull noalias readonly align 8) #1
declare noundef nonnull align 8 i8* @nish.TextBuf.toStr(%struct.TextBuf* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef nonnull align 8 dereferenceable(12) %struct.TextBuf* @nish.TextBuf.moveOut(%struct.TextBuf* noundef nonnull align 8 dereferenceable(12) nocapture) #0
declare void @nish.Ref$$TextBuf.constructor(%struct.Ref$$TextBuf* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, %struct.TextBuf* noundef nonnull align 8 dereferenceable(12)) #0
declare noundef zeroext i1 @nish.Ref$$TextBuf.live(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef nonnull align 8 dereferenceable(12) %struct.TextBuf* @nish.Ref$$TextBuf.get(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(12) %struct.TextBuf* @nish.Ref$$TextBuf.peek(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef nonnull align 8 dereferenceable(12) %struct.nish_result.$TextBuf.en$Stale* @nish.Ref$$TextBuf.read(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Ref$$TextBuf.dispose(%struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Ref$f64.constructor(%struct.Ref$f64* noundef nonnull noalias align 8 dereferenceable(24) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Ref$f64.live(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #2
declare noundef double @nish.Ref$f64.get(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef double @nish.Ref$f64.peek(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare { i1, i64, i64 } @nish.Ref$f64.read(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare noundef zeroext i1 @nish.Ref$f64.dispose(%struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture) #1
declare void @nish.Ref$bool.constructor(%struct.Ref$bool* noundef nonnull noalias align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Ref$bool.live(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #2
declare noundef zeroext i1 @nish.Ref$bool.get(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.peek(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare { i1, i32, i32 } @nish.Ref$bool.read(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare noundef zeroext i1 @nish.Ref$bool.dispose(%struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture) #1
declare void @nish.Handler.constructor(%struct.Handler* noundef nonnull noalias align 8 dereferenceable(12) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef) #0
declare noundef zeroext i1 @nish.Handler.fire(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare noundef zeroext i1 @nish.Handler.dispose(%struct.Handler* noundef nonnull readonly align 8 dereferenceable(12) nocapture) #1
declare void @nish.Store$$Nb0Watch.constructor(%struct.Store$$Nb0Watch* noundef nonnull noalias align 8 dereferenceable(48) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef) #0
declare noundef i32 @nish.Store$$Nb0Watch.node(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$i32* @nish.Store$$Nb0Watch.computedI32(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Store$$Nb0Watch.computedF64(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$bool* @nish.Store$$Nb0Watch.computedBool(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$$TextBuf* @nish.Store$$Nb0Watch.computedStr(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(12) %struct.TextBuf* @nish.Store$$Nb0Watch.spareText(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, i32 noundef) #0
declare noundef i32 @nish.Store$$Nb0Watch.act(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef nonnull align 8 dereferenceable(12) %struct.Effect* @nish.Store$$Nb0Watch.effect(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(12) %struct.Handler* @nish.Store$$Nb0Watch.handler(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef) #0
declare noundef zeroext i1 @nish.Store$$Nb0Watch.mine(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture, i32 noundef, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Store$$Nb0Watch.repoint(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture, i32 noundef, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.setCtxI32(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.setCtxF64(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$f64* noundef nonnull readonly align 8 dereferenceable(24) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.setCtxBool(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.setCtxStr(%struct.Store$$Nb0Watch* noundef nonnull readonly align 8 dereferenceable(48) nocapture, %struct.Ref$$TextBuf* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16)) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.updateText(%struct.Store$$Nb0Watch* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Store$$Nb0Watch.update(%struct.Store$$Nb0Watch* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$i32* @nish.Cells$$Nb0Watch$i32.make(%struct.Cells$$Nb0Watch$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef, i32 noundef) #0
declare noundef zeroext i1 @nish.Cells$$Nb0Watch$i32.update(%struct.Cells$$Nb0Watch$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.Ref$f64* @nish.Cells$$Nb0Watch$f64.make(%struct.Cells$$Nb0Watch$f64* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef, double noundef) #0
declare noundef zeroext i1 @nish.Cells$$Nb0Watch$f64.update(%struct.Cells$$Nb0Watch$f64* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(16) %struct.Ref$bool* @nish.Cells$$Nb0Watch$bool.make(%struct.Cells$$Nb0Watch$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, %struct.Rt* noundef nonnull align 8 dereferenceable(168), i32 noundef, i32 noundef, %struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16), i32 noundef, i1 noundef zeroext) #0
declare noundef zeroext i1 @nish.Cells$$Nb0Watch$bool.update(%struct.Cells$$Nb0Watch$bool* noundef nonnull readonly align 8 dereferenceable(16) nocapture, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_runtime_root_keep(i64 noundef, i8* noundef, i32 noundef) #0
declare void @nish_runtime_root_reset(i8* noundef, i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

define void @nish_root_keep(i64 %mark) {
  call void @nish_runtime_root_keep(i64 %mark, i8* bitcast ([1 x %nish.root*]* @nish.roots to i8*), i32 1)
  ret void
}

define void @nish_reset_arena() {
  call void @nish_runtime_root_reset(i8* bitcast ([1 x %nish.root*]* @nish.roots to i8*), i32 1)
  ret void
}

define void @nish_free_arena() {
  call void @nish_runtime_root_reset(i8* bitcast ([1 x %nish.root*]* @nish.roots to i8*), i32 1)
  ret void
}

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

define internal void @Nb0Watch.constructor(%struct.Nb0Watch* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %handle, i32 noundef %id, %struct.Todos* noundef nonnull align 8 dereferenceable(12) %store) #0 {
entry:
  %0 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %this, i32 0, i32 0
  store i32 %handle, i32* %0, align 4, !tbaa !6
  %1 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %this, i32 0, i32 1
  store i32 %id, i32* %1, align 4, !tbaa !7
  %2 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %this, i32 0, i32 2
  store %struct.Todos* %store, %struct.Todos** %2, align 4, !tbaa !8
  %3 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %this, i32 0, i32 3
  store i1 false, i1* %3, align 1, !tbaa !9
  ret void
}

define internal void @Nb0Slot.constructor(%struct.Nb0Slot* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Todos* noundef nonnull align 8 dereferenceable(12) %store, %struct.Scope* noundef nonnull align 8 dereferenceable(12) %scope) #0 {
entry:
  %0 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %this, i32 0, i32 0
  store %struct.Todos* %store, %struct.Todos** %0, align 4, !tbaa !11
  %1 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %this, i32 0, i32 1
  store %struct.Scope* %scope, %struct.Scope** %1, align 4, !tbaa !12
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 2, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 2, i64* %5, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %6 to %struct.Effect**
  %9 = getelementptr inbounds %struct.Effect*, %struct.Effect** %8, i64 0
  store %struct.Effect* null, %struct.Effect** %9, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %10 = getelementptr inbounds %struct.Effect*, %struct.Effect** %8, i64 1
  store %struct.Effect* null, %struct.Effect** %10, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %11 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %this, i32 0, i32 2
  store %struct.nish_array* %3, %struct.nish_array** %11, align 4, !tbaa !26
  %12 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %this, i32 0, i32 3
  store i1 false, i1* %12, align 1, !tbaa !27
  ret void
}

define internal void @NbApp.constructor(%struct.NbApp* noundef nonnull noalias align 8 dereferenceable(28) nocapture %this) #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 4
  %0 = call i8* @nish_alloc_struct(i64 168)
  %1 = bitcast i8* %0 to %struct.Rt*
  call void @nish.Rt.constructor(%struct.Rt* %1)
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 4
  %2 = load %struct.Rt*, %struct.Rt** %rt.addr, align 4
  %3 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 0
  store %struct.Rt* %2, %struct.Rt** %3, align 4, !tbaa !29
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %9 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %9, align 4, !tbaa !30
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.Store$$ListSignal$$Todo*
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 4
  %13 = load %struct.Rt*, %struct.Rt** %rt.addr, align 4
  %14 = call i32 @nish.Rt.addStore(%struct.Rt* %13, i32 2)
  call void @nish.Store$$ListSignal$$Todo.constructor(%struct.Store$$ListSignal$$Todo* %11, %struct.Rt* %12, i32 %14)
  %15 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 2
  store %struct.Store$$ListSignal$$Todo* %11, %struct.Store$$ListSignal$$Todo** %15, align 4, !tbaa !31
  %16 = call i8* @nish_alloc_struct(i64 48)
  %17 = bitcast i8* %16 to %struct.Store$$Nb0Watch*
  %18 = load %struct.Rt*, %struct.Rt** %rt.addr, align 4
  %19 = load %struct.Rt*, %struct.Rt** %rt.addr, align 4
  %20 = call i32 @nish.Rt.addStore(%struct.Rt* %19, i32 3)
  call void @nish.Store$$Nb0Watch.constructor(%struct.Store$$Nb0Watch* %17, %struct.Rt* %18, i32 %20)
  %21 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 3
  store %struct.Store$$Nb0Watch* %17, %struct.Store$$Nb0Watch** %21, align 4, !tbaa !32
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %27 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 4
  store %struct.nish_array* %23, %struct.nish_array** %27, align 4, !tbaa !33
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_array*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 0, i64* %30, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  store i64 0, i64* %31, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  store i8* null, i8** %32, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %33 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 5
  store %struct.nish_array* %29, %struct.nish_array** %33, align 4, !tbaa !34
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_array*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  store i64 0, i64* %36, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 1
  store i64 0, i64* %37, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  store i8* null, i8** %38, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %39 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %this, i32 0, i32 6
  store %struct.nish_array* %35, %struct.nish_array** %39, align 4, !tbaa !35
  ret void
}

define internal noundef nonnull align 8 dereferenceable(28) %struct.NbApp* @Nbapp() #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %made.addr = alloca %struct.NbApp*, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_3_Nbroot, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %2 = bitcast i8* %1 to %struct.NbApp**
  %3 = getelementptr inbounds %struct.NbApp*, %struct.NbApp** %2, i64 0
  %4 = load %struct.NbApp*, %struct.NbApp** %3, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  store %struct.NbApp* %4, %struct.NbApp** %app.addr, align 4
  %5 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %6 = icmp ne %struct.NbApp* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  ret %struct.NbApp* %7

if.end:
  %8 = call i8* @nish_alloc_struct(i64 28)
  %9 = bitcast i8* %8 to %struct.NbApp*
  call void @NbApp.constructor(%struct.NbApp* %9)
  store %struct.NbApp* %9, %struct.NbApp** %made.addr, align 4
  %10 = load %struct.NbApp*, %struct.NbApp** %made.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_3_Nbroot, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %13 = bitcast i8* %12 to %struct.NbApp**
  %14 = getelementptr inbounds %struct.NbApp*, %struct.NbApp** %13, i64 0
  store %struct.NbApp* %10, %struct.NbApp** %14, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %15 = load %struct.NbApp*, %struct.NbApp** %made.addr, align 4
  ret %struct.NbApp* %15
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Nbdirty() #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %dirty.addr = alloca %struct.nish_array*, align 4
  %0 = call %struct.NbApp* @Nbapp()
  store %struct.NbApp* %0, %struct.NbApp** %app.addr, align 4
  %1 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %2 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %1, i32 0, i32 1
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 4, !tbaa !30
  store %struct.nish_array* %3, %struct.nish_array** %dirty.addr, align 4
  %4 = load %struct.nish_array*, %struct.nish_array** %dirty.addr, align 4
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %7 = trunc i64 %6 to i32
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %15 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %9, i32 0, i32 1
  store %struct.nish_array* %11, %struct.nish_array** %15, align 4, !tbaa !30
  br label %if.end

if.end:
  %16 = load %struct.nish_array*, %struct.nish_array** %dirty.addr, align 4
  ret %struct.nish_array* %16
}

define hidden noundef zeroext i1 @Nbx0(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_3_Nbroot, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %2 = bitcast i8* %1 to %struct.NbApp**
  %3 = getelementptr inbounds %struct.NbApp*, %struct.NbApp** %2, i64 0
  %4 = load %struct.NbApp*, %struct.NbApp** %3, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  store %struct.NbApp* %4, %struct.NbApp** %app.addr, align 4
  %5 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %6 = icmp ne %struct.NbApp* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %8 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %7, i32 0, i32 2
  %9 = load %struct.Store$$ListSignal$$Todo*, %struct.Store$$ListSignal$$Todo** %8, align 4, !tbaa !31
  %10 = call i1 @nish.Store$$ListSignal$$Todo.update(%struct.Store$$ListSignal$$Todo* %9, i32 %n)
  br label %land.end

land.end:
  %11 = phi i1 [ false, %entry ], [ %10, %land.rhs ]
  ret i1 %11
}

define hidden noundef zeroext i1 @Nbw0(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(168) nocapture %_rt, i32 noundef %n) #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_3_Nbroot, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %2 = bitcast i8* %1 to %struct.NbApp**
  %3 = getelementptr inbounds %struct.NbApp*, %struct.NbApp** %2, i64 0
  %4 = load %struct.NbApp*, %struct.NbApp** %3, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  store %struct.NbApp* %4, %struct.NbApp** %app.addr, align 4
  %5 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %6 = icmp ne %struct.NbApp* %5, null
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %8 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %7, i32 0, i32 3
  %9 = load %struct.Store$$Nb0Watch*, %struct.Store$$Nb0Watch** %8, align 4, !tbaa !32
  %10 = call i1 @nish.Store$$Nb0Watch.update(%struct.Store$$Nb0Watch* %9, i32 %n)
  br label %land.end

land.end:
  %11 = phi i1 [ false, %entry ], [ %10, %land.rhs ]
  ret i1 %11
}

define internal noundef align 8 %struct.Nb0Slot* @Nb0at(i32 noundef %h) #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %i.addr = alloca i32, align 4
  %t.addr = alloca %struct.nish_array*, align 4
  %g.addr = alloca %struct.nish_array*, align 4
  %0 = call %struct.NbApp* @Nbapp()
  store %struct.NbApp* %0, %struct.NbApp** %app.addr, align 4
  %1 = and i32 %h, 65535
  store i32 %1, i32* %i.addr, align 4
  %2 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %3 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %2, i32 0, i32 4
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 4, !tbaa !33
  store %struct.nish_array* %4, %struct.nish_array** %t.addr, align 4
  %5 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %6 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %5, i32 0, i32 5
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 4, !tbaa !34
  store %struct.nish_array* %7, %struct.nish_array** %g.addr, align 4
  %8 = icmp slt i32 %h, 0
  br i1 %8, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %9 = load i32, i32* %i.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %13 = trunc i64 %12 to i32
  %14 = icmp sge i32 %9, %13
  br label %lor.end.2

lor.end.2:
  %15 = phi i1 [ true, %entry ], [ %14, %lor.rhs.2 ]
  br i1 %15, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %16 = load i32, i32* %i.addr, align 4
  %17 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %20 = trunc i64 %19 to i32
  %21 = icmp sge i32 %16, %20
  br label %lor.end.1

lor.end.1:
  %22 = phi i1 [ true, %lor.end.2 ], [ %21, %lor.rhs.1 ]
  br i1 %22, label %lor.end, label %lor.rhs

lor.rhs:
  %23 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %28 = bitcast i8* %27 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %25
  %30 = load i32, i32* %29, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %31 = ashr i32 %h, 16
  %32 = icmp ne i32 %30, %31
  br label %lor.end

lor.end:
  %33 = phi i1 [ true, %lor.end.1 ], [ %32, %lor.rhs ]
  br i1 %33, label %if.then, label %if.end

if.then:
  ret %struct.Nb0Slot* null

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %35 = load i32, i32* %i.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %39 = bitcast i8* %38 to %struct.Nb0Slot**
  %40 = getelementptr inbounds %struct.Nb0Slot*, %struct.Nb0Slot** %39, i64 %36
  %41 = load %struct.Nb0Slot*, %struct.Nb0Slot** %40, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  ret %struct.Nb0Slot* %41
}

define internal noundef align 8 %struct.Nb0Slot* @Nb0open(i32 noundef %h) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret %struct.Nb0Slot* null

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %5 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %4, i32 0, i32 1
  %6 = load %struct.Scope*, %struct.Scope** %5, align 4, !tbaa !12
  %7 = call i1 @nish.Scope.enter(%struct.Scope* %6)
  %8 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 3
  store i1 %7, i1* %8, align 1, !tbaa !27
  %9 = call %struct.NbApp* @Nbapp()
  %10 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %9, i32 0, i32 0
  %11 = load %struct.Rt*, %struct.Rt** %10, align 4, !tbaa !29
  call void @nish.Rt.begin(%struct.Rt* %11)
  %12 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  ret %struct.Nb0Slot* %12
}

define internal void @Nb0close(%struct.Nb0Slot* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s) #1 {
entry:
  %0 = call %struct.NbApp* @Nbapp()
  %1 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %0, i32 0, i32 0
  %2 = load %struct.Rt*, %struct.Rt** %1, align 4, !tbaa !29
  call void @nish.Rt.end(%struct.Rt* %2)
  %3 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %s, i32 0, i32 3
  %4 = load i1, i1* %3, align 1, !tbaa !27
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %s, i32 0, i32 1
  %6 = load %struct.Scope*, %struct.Scope** %5, align 4, !tbaa !12
  %7 = call i1 @nish.Scope.leave(%struct.Scope* %6)
  br label %if.end

if.end:
  ret void
}

define noundef i32 @Nb0new() #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %t.addr = alloca %struct.nish_array*, align 4
  %g.addr = alloca %struct.nish_array*, align 4
  %free.addr = alloca %struct.nish_array*, align 4
  %i.addr = alloca i32, align 4
  %scope.addr = alloca %struct.Scope*, align 4
  %entered.addr = alloca i1, align 1
  %store.addr = alloca %struct.Todos*, align 4
  %0 = call %struct.NbApp* @Nbapp()
  store %struct.NbApp* %0, %struct.NbApp** %app.addr, align 4
  %1 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %2 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %1, i32 0, i32 4
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 4, !tbaa !33
  store %struct.nish_array* %3, %struct.nish_array** %t.addr, align 4
  %4 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %5 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %4, i32 0, i32 5
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 4, !tbaa !34
  store %struct.nish_array* %6, %struct.nish_array** %g.addr, align 4
  %7 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %8 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %7, i32 0, i32 6
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 4, !tbaa !35
  store %struct.nish_array* %9, %struct.nish_array** %free.addr, align 4
  %10 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %13 = trunc i64 %12 to i32
  store i32 %13, i32* %i.addr, align 4
  %14 = load %struct.nish_array*, %struct.nish_array** %free.addr, align 4
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %17 = trunc i64 %16 to i32
  %18 = icmp sgt i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load %struct.nish_array*, %struct.nish_array** %free.addr, align 4
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %22 = sub i64 %21, 1
  store i64 %22, i64* %20, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %22
  %27 = load i32, i32* %26, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  store i32 %27, i32* %i.addr, align 4
  br label %if.end

if.end:
  %28 = load i32, i32* %i.addr, align 4
  %29 = icmp slt i32 %28, 0
  br i1 %29, label %lor.end, label %lor.rhs

lor.rhs:
  %30 = load i32, i32* %i.addr, align 4
  %31 = icmp sgt i32 %30, 65535
  br label %lor.end

lor.end:
  %32 = phi i1 [ true, %if.end ], [ %31, %lor.rhs ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 -1

if.end.1:
  %33 = load i32, i32* %i.addr, align 4
  %34 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %37 = trunc i64 %36 to i32
  %38 = icmp sge i32 %33, %37
  br i1 %38, label %if.then.2, label %if.end.2

if.then.2:
  %39 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %42 = trunc i64 %41 to i32
  store i32 %42, i32* %i.addr, align 4
  %43 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 1
  %47 = load i64, i64* %46, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %48 = icmp eq i64 %45, %47
  br i1 %48, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %43, i64 8)
  br label %push.store

push.store:
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %51 = bitcast i8* %50 to %struct.Nb0Slot**
  %52 = getelementptr inbounds %struct.Nb0Slot*, %struct.Nb0Slot** %51, i64 %45
  store %struct.Nb0Slot* null, %struct.Nb0Slot** %52, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %53 = add i64 %45, 1
  store i64 %53, i64* %44, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %54 = trunc i64 %53 to i32
  %55 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  %59 = load i64, i64* %58, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %60 = icmp eq i64 %57, %59
  br i1 %60, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %55, i64 4)
  br label %push.store.1

push.store.1:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %57
  store i32 0, i32* %64, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %65 = add i64 %57, 1
  store i64 %65, i64* %56, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %66 = trunc i64 %65 to i32
  br label %if.end.2

if.end.2:
  %67 = call i8* @nish_alloc_struct(i64 12)
  %68 = bitcast i8* %67 to %struct.Scope*
  %69 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %70 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %69, i32 0, i32 0
  %71 = load %struct.Rt*, %struct.Rt** %70, align 4, !tbaa !29
  call void @nish.Scope.constructor(%struct.Scope* %68, %struct.Rt* %71)
  store %struct.Scope* %68, %struct.Scope** %scope.addr, align 4
  %72 = load %struct.Scope*, %struct.Scope** %scope.addr, align 4
  %73 = call i1 @nish.Scope.enter(%struct.Scope* %72)
  store i1 %73, i1* %entered.addr, align 1
  %74 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %75 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %74, i32 0, i32 0
  %76 = load %struct.Rt*, %struct.Rt** %75, align 4, !tbaa !29
  call void @nish.Rt.begin(%struct.Rt* %76)
  %77 = call i8* @nish_alloc_struct(i64 12)
  %78 = bitcast i8* %77 to %struct.Todos*
  %79 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %80 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %79, i32 0, i32 0
  %81 = load %struct.Rt*, %struct.Rt** %80, align 4, !tbaa !29
  %82 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %83 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %82, i32 0, i32 2
  %84 = load %struct.Store$$ListSignal$$Todo*, %struct.Store$$ListSignal$$Todo** %83, align 4, !tbaa !31
  call void @Todos.constructor(%struct.Todos* %78, %struct.Rt* %81, %struct.Store$$ListSignal$$Todo* %84)
  store %struct.Todos* %78, %struct.Todos** %store.addr, align 4
  %85 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %86 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %85, i32 0, i32 0
  %87 = load %struct.Rt*, %struct.Rt** %86, align 4, !tbaa !29
  call void @nish.Rt.end(%struct.Rt* %87)
  %88 = load i1, i1* %entered.addr, align 1
  br i1 %88, label %if.then.3, label %if.end.3

if.then.3:
  %89 = load %struct.Scope*, %struct.Scope** %scope.addr, align 4
  %90 = call i1 @nish.Scope.leave(%struct.Scope* %89)
  br label %if.end.3

if.end.3:
  %91 = load i32, i32* %i.addr, align 4
  %92 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %95 = trunc i64 %94 to i32
  %96 = icmp sge i32 %91, %95
  br i1 %96, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %97 = load i32, i32* %i.addr, align 4
  %98 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %101 = trunc i64 %100 to i32
  %102 = icmp sge i32 %97, %101
  br label %lor.end.1

lor.end.1:
  %103 = phi i1 [ true, %if.end.3 ], [ %102, %lor.rhs.1 ]
  br i1 %103, label %if.then.4, label %if.end.4

if.then.4:
  ret i32 -1

if.end.4:
  %104 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %105 = load i32, i32* %i.addr, align 4
  %106 = sext i32 %105 to i64
  %107 = call i8* @nish_alloc_struct(i64 16)
  %108 = bitcast i8* %107 to %struct.Nb0Slot*
  %109 = load %struct.Todos*, %struct.Todos** %store.addr, align 4
  %110 = load %struct.Scope*, %struct.Scope** %scope.addr, align 4
  call void @Nb0Slot.constructor(%struct.Nb0Slot* %108, %struct.Todos* %109, %struct.Scope* %110)
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 2
  %112 = load i8*, i8** %111, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %113 = bitcast i8* %112 to %struct.Nb0Slot**
  %114 = getelementptr inbounds %struct.Nb0Slot*, %struct.Nb0Slot** %113, i64 %106
  store %struct.Nb0Slot* %108, %struct.Nb0Slot** %114, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %115 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %116 = load i32, i32* %i.addr, align 4
  %117 = sext i32 %116 to i64
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %120 = bitcast i8* %119 to i32*
  %121 = getelementptr inbounds i32, i32* %120, i64 %117
  %122 = load i32, i32* %121, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %123 = shl i32 %122, 16
  %124 = load i32, i32* %i.addr, align 4
  %125 = or i32 %123, %124
  ret i32 %125
}

define void @Nb0free(i32 noundef %h) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %app.addr = alloca %struct.NbApp*, align 4
  %t.addr = alloca %struct.nish_array*, align 4
  %g.addr = alloca %struct.nish_array*, align 4
  %i.addr = alloca i32, align 4
  %made.addr = alloca i32, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = call %struct.NbApp* @Nbapp()
  store %struct.NbApp* %3, %struct.NbApp** %app.addr, align 4
  %4 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %5 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %4, i32 0, i32 4
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 4, !tbaa !33
  store %struct.nish_array* %6, %struct.nish_array** %t.addr, align 4
  %7 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %8 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %7, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 4, !tbaa !34
  store %struct.nish_array* %9, %struct.nish_array** %g.addr, align 4
  %10 = and i32 %h, 65535
  store i32 %10, i32* %i.addr, align 4
  %11 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %12 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %11, i32 0, i32 1
  %13 = load %struct.Scope*, %struct.Scope** %12, align 4, !tbaa !12
  %14 = call i1 @nish.Scope.dispose(%struct.Scope* %13)
  %15 = load i32, i32* %i.addr, align 4
  %16 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %19 = trunc i64 %18 to i32
  %20 = icmp sge i32 %15, %19
  br i1 %20, label %lor.end, label %lor.rhs

lor.rhs:
  %21 = load i32, i32* %i.addr, align 4
  %22 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %25 = trunc i64 %24 to i32
  %26 = icmp sge i32 %21, %25
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %if.end ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then.1, label %if.end.1

if.then.1:
  ret void

if.end.1:
  %28 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 4
  %29 = load i32, i32* %i.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %33 = bitcast i8* %32 to %struct.Nb0Slot**
  %34 = getelementptr inbounds %struct.Nb0Slot*, %struct.Nb0Slot** %33, i64 %30
  store %struct.Nb0Slot* null, %struct.Nb0Slot** %34, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %35 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %36 = load i32, i32* %i.addr, align 4
  %37 = sext i32 %36 to i64
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %40 = bitcast i8* %39 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 %37
  %42 = load i32, i32* %41, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  store i32 %42, i32* %made.addr, align 4
  %43 = load i32, i32* %made.addr, align 4
  %44 = icmp sge i32 %43, 0
  br i1 %44, label %land.rhs, label %land.end

land.rhs:
  %45 = load i32, i32* %made.addr, align 4
  %46 = icmp slt i32 %45, 32767
  br label %land.end

land.end:
  %47 = phi i1 [ false, %if.end.1 ], [ %46, %land.rhs ]
  br i1 %47, label %if.then.2, label %if.else

if.then.2:
  %48 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %49 = load i32, i32* %i.addr, align 4
  %50 = sext i32 %49 to i64
  %51 = load i32, i32* %made.addr, align 4
  %52 = add nsw i32 %51, 1
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %55 = bitcast i8* %54 to i32*
  %56 = getelementptr inbounds i32, i32* %55, i64 %50
  store i32 %52, i32* %56, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %57 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %58 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %57, i32 0, i32 6
  %59 = load %struct.nish_array*, %struct.nish_array** %58, align 4, !tbaa !35
  %60 = load i32, i32* %i.addr, align 4
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 1
  %64 = load i64, i64* %63, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %65 = icmp eq i64 %62, %64
  br i1 %65, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %59, i64 4)
  br label %push.store

push.store:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %68 = bitcast i8* %67 to i32*
  %69 = getelementptr inbounds i32, i32* %68, i64 %62
  store i32 %60, i32* %69, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %70 = add i64 %62, 1
  store i64 %70, i64* %61, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %71 = trunc i64 %70 to i32
  br label %if.end.2

if.else:
  %72 = load %struct.nish_array*, %struct.nish_array** %g.addr, align 4
  %73 = load i32, i32* %i.addr, align 4
  %74 = sext i32 %73 to i64
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %77 = bitcast i8* %76 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 %74
  store i32 -1, i32* %78, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  br label %if.end.2

if.end.2:
  ret void
}

define hidden void @Nb0run(%struct.Nb0Watch* noundef nonnull align 8 dereferenceable(16) nocapture %w) #1 {
entry:
  %app.addr = alloca %struct.NbApp*, align 4
  %0 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !7
  %2 = icmp eq i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 2
  %4 = load %struct.Todos*, %struct.Todos** %3, align 4, !tbaa !8
  %5 = getelementptr inbounds %struct.Todos, %struct.Todos* %4, i32 0, i32 0
  %6 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %5, align 4, !tbaa !39
  %7 = getelementptr inbounds %struct.ListSignal$$Todo, %struct.ListSignal$$Todo* %6, i32 0, i32 1
  %8 = load %struct.Ref$i32*, %struct.Ref$i32** %7, align 4, !tbaa !41
  %9 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %8)
  br label %if.end

if.end:
  %10 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 1
  %11 = load i32, i32* %10, align 4, !tbaa !7
  %12 = icmp eq i32 %11, 1
  br i1 %12, label %if.then.1, label %if.end.1

if.then.1:
  %13 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 2
  %14 = load %struct.Todos*, %struct.Todos** %13, align 4, !tbaa !8
  %15 = getelementptr inbounds %struct.Todos, %struct.Todos* %14, i32 0, i32 1
  %16 = load %struct.Ref$i32*, %struct.Ref$i32** %15, align 4, !tbaa !42
  %17 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %16)
  br label %if.end.1

if.end.1:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_storage_3_Nbroot, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %20 = bitcast i8* %19 to %struct.NbApp**
  %21 = getelementptr inbounds %struct.NbApp*, %struct.NbApp** %20, i64 0
  %22 = load %struct.NbApp*, %struct.NbApp** %21, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  store %struct.NbApp* %22, %struct.NbApp** %app.addr, align 4
  %23 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 3
  %24 = load i1, i1* %23, align 1, !tbaa !9
  br i1 %24, label %land.rhs, label %land.end

land.rhs:
  %25 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %26 = icmp ne %struct.NbApp* %25, null
  br label %land.end

land.end:
  %27 = phi i1 [ false, %if.end.1 ], [ %26, %land.rhs ]
  br i1 %27, label %if.then.2, label %if.end.2

if.then.2:
  %28 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %29 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %28, i32 0, i32 1
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 4, !tbaa !30
  %31 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 0
  %32 = load i32, i32* %31, align 4, !tbaa !6
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 1
  %36 = load i64, i64* %35, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %37 = icmp eq i64 %34, %36
  br i1 %37, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %30, i64 4)
  br label %push.store

push.store:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %40 = bitcast i8* %39 to i32*
  %41 = getelementptr inbounds i32, i32* %40, i64 %34
  store i32 %32, i32* %41, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %42 = add i64 %34, 1
  store i64 %42, i64* %33, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %43 = trunc i64 %42 to i32
  %44 = load %struct.NbApp*, %struct.NbApp** %app.addr, align 4
  %45 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %44, i32 0, i32 1
  %46 = load %struct.nish_array*, %struct.nish_array** %45, align 4, !tbaa !30
  %47 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 1
  %48 = load i32, i32* %47, align 4, !tbaa !7
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  %52 = load i64, i64* %51, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %53 = icmp eq i64 %50, %52
  br i1 %53, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %46, i64 4)
  br label %push.store.1

push.store.1:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %56 = bitcast i8* %55 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 %50
  store i32 %48, i32* %57, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %58 = add i64 %50, 1
  store i64 %58, i64* %49, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %59 = trunc i64 %58 to i32
  br label %if.end.2

if.end.2:
  %60 = getelementptr inbounds %struct.Nb0Watch, %struct.Nb0Watch* %w, i32 0, i32 3
  store i1 true, i1* %60, align 1, !tbaa !9
  ret void
}

define void @Nb0watch(i32 noundef %h, i32 noundef %j, i1 noundef zeroext %on) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %watches.addr = alloca %struct.nish_array*, align 4
  %old.addr = alloca %struct.Effect*, align 4
  %entered.addr = alloca i1, align 1
  %made.addr = alloca %struct.Effect*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 2
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 4, !tbaa !26
  store %struct.nish_array* %5, %struct.nish_array** %watches.addr, align 4
  %6 = icmp slt i32 %j, 0
  br i1 %6, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %7 = load %struct.nish_array*, %struct.nish_array** %watches.addr, align 4
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %10 = trunc i64 %9 to i32
  %11 = icmp sge i32 %j, %10
  br label %lor.end.1

lor.end.1:
  %12 = phi i1 [ true, %if.end ], [ %11, %lor.rhs.1 ]
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = icmp sge i32 %j, 2
  br label %lor.end

lor.end:
  %14 = phi i1 [ true, %lor.end.1 ], [ %13, %lor.rhs ]
  br i1 %14, label %if.then.1, label %if.end.1

if.then.1:
  ret void

if.end.1:
  %15 = load %struct.nish_array*, %struct.nish_array** %watches.addr, align 4
  %16 = sext i32 %j to i64
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %19 = bitcast i8* %18 to %struct.Effect**
  %20 = getelementptr inbounds %struct.Effect*, %struct.Effect** %19, i64 %16
  %21 = load %struct.Effect*, %struct.Effect** %20, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  store %struct.Effect* %21, %struct.Effect** %old.addr, align 4
  %22 = load %struct.Effect*, %struct.Effect** %old.addr, align 4
  %23 = icmp ne %struct.Effect* %22, null
  br i1 %23, label %if.then.2, label %if.end.2

if.then.2:
  br i1 %on, label %if.then.3, label %if.end.3

if.then.3:
  ret void

if.end.3:
  %24 = load %struct.nish_array*, %struct.nish_array** %watches.addr, align 4
  %25 = sext i32 %j to i64
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %28 = bitcast i8* %27 to %struct.Effect**
  %29 = getelementptr inbounds %struct.Effect*, %struct.Effect** %28, i64 %25
  store %struct.Effect* null, %struct.Effect** %29, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %30 = load %struct.Effect*, %struct.Effect** %old.addr, align 4
  %31 = call i1 @nish.Effect.dispose(%struct.Effect* %30)
  ret void

if.end.2:
  %32 = xor i1 %on, true
  br i1 %32, label %if.then.4, label %if.end.4

if.then.4:
  ret void

if.end.4:
  %33 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %34 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %33, i32 0, i32 1
  %35 = load %struct.Scope*, %struct.Scope** %34, align 4, !tbaa !12
  %36 = call i1 @nish.Scope.enter(%struct.Scope* %35)
  store i1 %36, i1* %entered.addr, align 1
  %37 = call %struct.NbApp* @Nbapp()
  %38 = getelementptr inbounds %struct.NbApp, %struct.NbApp* %37, i32 0, i32 3
  %39 = load %struct.Store$$Nb0Watch*, %struct.Store$$Nb0Watch** %38, align 4, !tbaa !32
  %40 = call i8* @nish_alloc_struct(i64 16)
  %41 = bitcast i8* %40 to %struct.Nb0Watch*
  %42 = add nsw i32 %j, 0
  %43 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %44 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %43, i32 0, i32 0
  %45 = load %struct.Todos*, %struct.Todos** %44, align 4, !tbaa !11
  call void @Nb0Watch.constructor(%struct.Nb0Watch* %41, i32 %h, i32 %42, %struct.Todos* %45)
  %46 = call %struct.Effect* @nish.Store$$Nb0Watch.effect(%struct.Store$$Nb0Watch* %39, %struct.Nb0Watch* %41, i32 1)
  store %struct.Effect* %46, %struct.Effect** %made.addr, align 4
  %47 = load i1, i1* %entered.addr, align 1
  br i1 %47, label %if.then.5, label %if.end.5

if.then.5:
  %48 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %49 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %48, i32 0, i32 1
  %50 = load %struct.Scope*, %struct.Scope** %49, align 4, !tbaa !12
  %51 = call i1 @nish.Scope.leave(%struct.Scope* %50)
  br label %if.end.5

if.end.5:
  %52 = load %struct.nish_array*, %struct.nish_array** %watches.addr, align 4
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %55 = trunc i64 %54 to i32
  %56 = icmp slt i32 %j, %55
  br i1 %56, label %if.then.6, label %if.end.6

if.then.6:
  %57 = load %struct.nish_array*, %struct.nish_array** %watches.addr, align 4
  %58 = sext i32 %j to i64
  %59 = load %struct.Effect*, %struct.Effect** %made.addr, align 4
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %62 = bitcast i8* %61 to %struct.Effect**
  %63 = getelementptr inbounds %struct.Effect*, %struct.Effect** %62, i64 %58
  store %struct.Effect* %59, %struct.Effect** %63, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  br label %if.end.6

if.end.6:
  ret void
}

define void @Nb0m0(i32 noundef %h, i8* noundef nonnull noalias readonly align 8 %a1) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0open(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  call void @Todos.add(%struct.Todos* %5, i8* %a1)
  %6 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  call void @Nb0close(%struct.Nb0Slot* %6)
  ret void
}

define void @Nb0m1(i32 noundef %h, i32 noundef %a1) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0open(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  call void @Todos.toggle(%struct.Todos* %5, i32 %a1)
  %6 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  call void @Nb0close(%struct.Nb0Slot* %6)
  ret void
}

define void @Nb0m2(i32 noundef %h, i32 noundef %a1, i8* noundef nonnull noalias readonly align 8 %a2) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0open(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  call void @Todos.rename(%struct.Todos* %5, i32 %a1, i8* %a2)
  %6 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  call void @Nb0close(%struct.Nb0Slot* %6)
  ret void
}

define noundef i32 @Nb0e0(i32 noundef %h) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  %6 = getelementptr inbounds %struct.Todos, %struct.Todos* %5, i32 0, i32 0
  %7 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %6, align 4, !tbaa !39
  %8 = call i32 @nish.ListSignal$$Todo.epoch(%struct.ListSignal$$Todo* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ 0, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Nb0t0(i32 noundef %h) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %stamps.addr = alloca %struct.nish_array*, align 4
  %list.addr = alloca %struct.ListSignal$$Todo*, align 4
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  store %struct.nish_array* %2, %struct.nish_array** %stamps.addr, align 4
  %6 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %7 = icmp eq %struct.Nb0Slot* %6, null
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = load %struct.nish_array*, %struct.nish_array** %stamps.addr, align 4
  ret %struct.nish_array* %8

if.end:
  %9 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %10 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %9, i32 0, i32 0
  %11 = load %struct.Todos*, %struct.Todos** %10, align 4, !tbaa !11
  %12 = getelementptr inbounds %struct.Todos, %struct.Todos* %11, i32 0, i32 0
  %13 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %12, align 4, !tbaa !39
  store %struct.ListSignal$$Todo* %13, %struct.ListSignal$$Todo** %list.addr, align 4
  %14 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %list.addr, align 4
  %15 = call i32 @nish.ListSignal$$Todo.length(%struct.ListSignal$$Todo* %14)
  store i32 %15, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %16 = load i32, i32* %i.addr, align 4
  %17 = load i32, i32* %n.addr, align 4
  %18 = icmp slt i32 %16, %17
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.nish_array*, %struct.nish_array** %stamps.addr, align 4
  %20 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %list.addr, align 4
  %21 = load i32, i32* %i.addr, align 4
  %22 = call i32 @nish.ListSignal$$Todo.stamp(%struct.ListSignal$$Todo* %20, i32 %21)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %26 = load i64, i64* %25, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %27 = icmp eq i64 %24, %26
  br i1 %27, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 4)
  br label %push.store

push.store:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %30 = bitcast i8* %29 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %24
  store i32 %22, i32* %31, align 4, !alias.scope !17, !noalias !16, !tbaa !37
  %32 = add i64 %24, 1
  store i64 %32, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %33 = trunc i64 %32 to i32
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %36 = load %struct.nish_array*, %struct.nish_array** %stamps.addr, align 4
  ret %struct.nish_array* %36
}

define noundef i32 @Nb0i0_0(i32 noundef %h, i32 noundef %i) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %t.addr = alloca %struct.Todo*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  %6 = getelementptr inbounds %struct.Todos, %struct.Todos* %5, i32 0, i32 0
  %7 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %6, align 4, !tbaa !39
  %8 = call %struct.Todo* @nish.ListSignal$$Todo.at(%struct.ListSignal$$Todo* %7, i32 %i)
  store %struct.Todo* %8, %struct.Todo** %t.addr, align 4
  %9 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %10 = icmp eq %struct.Todo* %9, null
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %12 = getelementptr inbounds %struct.Todo, %struct.Todo* %11, i32 0, i32 0
  %13 = load i32, i32* %12, align 4, !tbaa !44
  br label %cond.end

cond.end:
  %14 = phi i32 [ 0, %cond.true ], [ %13, %cond.false ]
  ret i32 %14
}

define noundef nonnull align 8 i8* @Nb0i0_1(i32 noundef %h, i32 noundef %i) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %t.addr = alloca %struct.Todo*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  %6 = getelementptr inbounds %struct.Todos, %struct.Todos* %5, i32 0, i32 0
  %7 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %6, align 4, !tbaa !39
  %8 = call %struct.Todo* @nish.ListSignal$$Todo.at(%struct.ListSignal$$Todo* %7, i32 %i)
  store %struct.Todo* %8, %struct.Todo** %t.addr, align 4
  %9 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %10 = icmp eq %struct.Todo* %9, null
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %12 = getelementptr inbounds %struct.Todo, %struct.Todo* %11, i32 0, i32 1
  %13 = load i8*, i8** %12, align 4, !tbaa !45
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define noundef zeroext i1 @Nb0i0_2(i32 noundef %h, i32 noundef %i) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %t.addr = alloca %struct.Todo*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  %6 = getelementptr inbounds %struct.Todos, %struct.Todos* %5, i32 0, i32 0
  %7 = load %struct.ListSignal$$Todo*, %struct.ListSignal$$Todo** %6, align 4, !tbaa !39
  %8 = call %struct.Todo* @nish.ListSignal$$Todo.at(%struct.ListSignal$$Todo* %7, i32 %i)
  store %struct.Todo* %8, %struct.Todo** %t.addr, align 4
  %9 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %10 = icmp eq %struct.Todo* %9, null
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load %struct.Todo*, %struct.Todo** %t.addr, align 4
  %12 = getelementptr inbounds %struct.Todo, %struct.Todo* %11, i32 0, i32 2
  %13 = load i1, i1* %12, align 1, !tbaa !46
  br label %cond.end

cond.end:
  %14 = phi i1 [ false, %cond.true ], [ %13, %cond.false ]
  ret i1 %14
}

define noundef i32 @Nb0g1(i32 noundef %h) #1 {
entry:
  %s.addr = alloca %struct.Nb0Slot*, align 4
  %0 = call %struct.Nb0Slot* @Nb0at(i32 %h)
  store %struct.Nb0Slot* %0, %struct.Nb0Slot** %s.addr, align 4
  %1 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %2 = icmp eq %struct.Nb0Slot* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = load %struct.Nb0Slot*, %struct.Nb0Slot** %s.addr, align 4
  %4 = getelementptr inbounds %struct.Nb0Slot, %struct.Nb0Slot* %3, i32 0, i32 0
  %5 = load %struct.Todos*, %struct.Todos** %4, align 4, !tbaa !11
  %6 = getelementptr inbounds %struct.Todos, %struct.Todos* %5, i32 0, i32 1
  %7 = load %struct.Ref$i32*, %struct.Ref$i32** %6, align 4, !tbaa !42
  %8 = call i32 @nish.Ref$i32.get(%struct.Ref$i32* %7)
  br label %cond.end

cond.end:
  %9 = phi i32 [ 0, %cond.true ], [ %8, %cond.false ]
  ret i32 %9
}

attributes #0 = { nounwind willreturn }
attributes #1 = { nounwind }
attributes #2 = { nounwind willreturn readonly }
attributes #3 = { nounwind readonly }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) }

!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"i1", !1, i64 0}
!5 = !{!"Nb0Watch", !2, i64 0, !2, i64 4, !3, i64 8, !4, i64 12}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 4}
!8 = !{!5, !3, i64 8}
!9 = !{!5, !4, i64 12}
!10 = !{!"Nb0Slot", !3, i64 0, !3, i64 4, !3, i64 8, !4, i64 12}
!11 = !{!10, !3, i64 0}
!12 = !{!10, !3, i64 4}
!13 = !{!"nish array"}
!14 = !{!"header", !13}
!15 = !{!"elements", !13}
!16 = !{!14}
!17 = !{!15}
!18 = !{!"header i64", !1, i64 0}
!19 = !{!"header ptr", !1, i64 0}
!20 = !{!"array header", !18, i64 0, !18, i64 8, !19, i64 16}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 8}
!23 = !{!20, !19, i64 16}
!24 = !{!"element ptr", !1, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{!10, !3, i64 8}
!27 = !{!10, !4, i64 12}
!28 = !{!"NbApp", !3, i64 0, !3, i64 4, !3, i64 8, !3, i64 12, !3, i64 16, !3, i64 20, !3, i64 24}
!29 = !{!28, !3, i64 0}
!30 = !{!28, !3, i64 4}
!31 = !{!28, !3, i64 8}
!32 = !{!28, !3, i64 12}
!33 = !{!28, !3, i64 16}
!34 = !{!28, !3, i64 20}
!35 = !{!28, !3, i64 24}
!36 = !{!"element i32", !1, i64 0}
!37 = !{!36, !36, i64 0}
!38 = !{!"Todos", !3, i64 0, !3, i64 4, !2, i64 8}
!39 = !{!38, !3, i64 0}
!40 = !{!"ListSignal$$Todo", !3, i64 0, !3, i64 4, !3, i64 8, !3, i64 12, !2, i64 16, !4, i64 20}
!41 = !{!40, !3, i64 4}
!42 = !{!38, !3, i64 4}
!43 = !{!"Todo", !2, i64 0, !3, i64 4, !4, i64 8}
!44 = !{!43, !2, i64 0}
!45 = !{!43, !3, i64 4}
!46 = !{!43, !4, i64 8}
