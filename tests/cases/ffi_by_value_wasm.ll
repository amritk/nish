target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"

%struct.Lone = type { double }
%struct.Pair = type { i32, i32 }
%struct.Quad = type { float, float, float, float }
%struct.Big = type { i64, i64, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare double @lone_echo(double)
declare void @pair_echo(%struct.Pair* sret(%struct.Pair) align 4, %struct.Pair* byval(%struct.Pair) align 4)
declare void @quad_echo(%struct.Quad* sret(%struct.Quad) align 4, %struct.Quad* byval(%struct.Quad) align 4)
declare void @big_echo(%struct.Big* sret(%struct.Big) align 8, %struct.Big* byval(%struct.Big) align 8)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define noundef double @lone() #0 {
entry:
  %Lone.obj = alloca %struct.Lone, align 8
  %Lone.copy = alloca [1 x i64], align 16
  %Lone.copy.1 = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Lone* %Lone.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  %1 = bitcast [1 x i64]* %Lone.copy to i8*
  %2 = bitcast [1 x i64]* %Lone.copy.1 to i8*
  %3 = bitcast %struct.Lone* %Lone.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %2, i8* align 1 %3, i64 8, i1 false)
  %4 = bitcast i8* %2 to double*
  %5 = load double, double* %4, align 8
  %6 = call double @lone_echo(double %5)
  %7 = bitcast i8* %1 to double*
  store double %6, double* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %1, i64 8, i1 false)
  %9 = bitcast i8* %8 to %struct.Lone*
  %10 = getelementptr inbounds %struct.Lone, %struct.Lone* %9, i32 0, i32 0
  %11 = load double, double* %10, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret double %11
}

define noundef i32 @pair() #0 {
entry:
  %Pair.obj = alloca %struct.Pair, align 8
  %Pair.copy = alloca [1 x i64], align 16
  %Pair.copy.1 = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  %1 = bitcast [1 x i64]* %Pair.copy to i8*
  %2 = bitcast i8* %1 to %struct.Pair*
  %3 = bitcast [1 x i64]* %Pair.copy.1 to i8*
  %4 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %3, i8* align 1 %4, i64 8, i1 false)
  %5 = bitcast i8* %3 to %struct.Pair*
  call void @pair_echo(%struct.Pair* sret(%struct.Pair) align 4 %2, %struct.Pair* byval(%struct.Pair) align 4 %5)
  %6 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 16 %1, i64 8, i1 false)
  %7 = bitcast i8* %6 to %struct.Pair*
  %8 = getelementptr inbounds %struct.Pair, %struct.Pair* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %9
}

define noundef float @quad() #0 {
entry:
  %Quad.obj = alloca %struct.Quad, align 8
  %Quad.copy = alloca [2 x i64], align 16
  %Quad.copy.1 = alloca [2 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Quad* %Quad.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  %1 = bitcast [2 x i64]* %Quad.copy to i8*
  %2 = bitcast i8* %1 to %struct.Quad*
  %3 = bitcast [2 x i64]* %Quad.copy.1 to i8*
  %4 = bitcast %struct.Quad* %Quad.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %3, i8* align 1 %4, i64 16, i1 false)
  %5 = bitcast i8* %3 to %struct.Quad*
  call void @quad_echo(%struct.Quad* sret(%struct.Quad) align 4 %2, %struct.Quad* byval(%struct.Quad) align 4 %5)
  %6 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 16 %1, i64 16, i1 false)
  %7 = bitcast i8* %6 to %struct.Quad*
  %8 = getelementptr inbounds %struct.Quad, %struct.Quad* %7, i32 0, i32 0
  %9 = load float, float* %8, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret float %9
}

define noundef i64 @big() #0 {
entry:
  %Big.obj = alloca %struct.Big, align 8
  %Big.copy = alloca [3 x i64], align 16
  %Big.copy.1 = alloca [3 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Big* %Big.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 24, i1 false)
  %1 = bitcast [3 x i64]* %Big.copy to i8*
  %2 = bitcast i8* %1 to %struct.Big*
  %3 = bitcast [3 x i64]* %Big.copy.1 to i8*
  %4 = bitcast %struct.Big* %Big.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %3, i8* align 1 %4, i64 24, i1 false)
  %5 = bitcast i8* %3 to %struct.Big*
  call void @big_echo(%struct.Big* sret(%struct.Big) align 8 %2, %struct.Big* byval(%struct.Big) align 8 %5)
  %6 = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 16 %1, i64 24, i1 false)
  %7 = bitcast i8* %6 to %struct.Big*
  %8 = getelementptr inbounds %struct.Big, %struct.Big* %7, i32 0, i32 0
  %9 = load i64, i64* %8, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %9
}

attributes #0 = { nounwind }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) }
attributes #2 = { nounwind willreturn }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) }
