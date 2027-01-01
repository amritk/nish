target datalayout = "e-m:e-i8:8:32-i16:16:32-i64:64-i128:128-n32:64-S128"
target triple = "aarch64-unknown-linux-gnu"

%struct.Pair = type { i32, i32 }
%struct.Quad = type { float, float, float, float }
%struct.Big = type { i64, i64, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare i64 @pair_echo(i64)
declare %struct.Quad @quad_echo([4 x float] alignstack(8))
declare void @big_echo(%struct.Big* sret(%struct.Big) align 8, %struct.Big*)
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

define noundef i32 @pair() #0 {
entry:
  %Pair.obj = alloca %struct.Pair, align 8
  %Pair.copy = alloca [1 x i64], align 16
  %Pair.copy.1 = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  %1 = bitcast [1 x i64]* %Pair.copy to i8*
  %2 = bitcast [1 x i64]* %Pair.copy.1 to i8*
  %3 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %2, i8* align 1 %3, i64 8, i1 false)
  %4 = bitcast i8* %2 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = call i64 @pair_echo(i64 %5)
  %7 = bitcast i8* %1 to i64*
  store i64 %6, i64* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %1, i64 8, i1 false)
  %9 = bitcast i8* %8 to %struct.Pair*
  %10 = getelementptr inbounds %struct.Pair, %struct.Pair* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %11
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
  %2 = bitcast [2 x i64]* %Quad.copy.1 to i8*
  %3 = bitcast %struct.Quad* %Quad.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %2, i8* align 1 %3, i64 16, i1 false)
  %4 = bitcast i8* %2 to [4 x float]*
  %5 = load [4 x float], [4 x float]* %4, align 8
  %6 = call %struct.Quad @quad_echo([4 x float] alignstack(8) %5)
  %7 = bitcast i8* %1 to %struct.Quad*
  store %struct.Quad %6, %struct.Quad* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %1, i64 16, i1 false)
  %9 = bitcast i8* %8 to %struct.Quad*
  %10 = getelementptr inbounds %struct.Quad, %struct.Quad* %9, i32 0, i32 0
  %11 = load float, float* %10, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret float %11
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
  call void @big_echo(%struct.Big* sret(%struct.Big) align 8 %2, %struct.Big* %5)
  %6 = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %6, i8* align 16 %1, i64 24, i1 false)
  %7 = bitcast i8* %6 to %struct.Big*
  %8 = getelementptr inbounds %struct.Big, %struct.Big* %7, i32 0, i32 0
  %9 = load i64, i64* %8, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %9
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
