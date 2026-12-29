target datalayout = "e-m:w-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"
target triple = "x86_64-w64-windows-gnu"

%struct.Outer = type { [12 x i8] }
%struct.EventBits = type { i32, %struct.Bits* }
%struct.EventCount = type { i32, i16 }
%struct.Event = type { [16 x i8] }
%struct.Bits = type { [8 x i8] }
%struct.Tight = type { [5 x i8] }
%struct.Placed = type { [16 x i8] }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare i64 @bits_echo(i64)
declare i32 @tight_use(%struct.Tight*)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define noundef i8 @flag() #0 {
entry:
  %Bits.obj = alloca %struct.Bits, align 8
  %Bits.copy = alloca [1 x i64], align 16
  %Bits.copy.1 = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Bits* %Bits.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 8, i1 false)
  %1 = bitcast [1 x i64]* %Bits.copy to i8*
  %2 = bitcast [1 x i64]* %Bits.copy.1 to i8*
  %3 = bitcast %struct.Bits* %Bits.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %2, i8* align 1 %3, i64 8, i1 false)
  %4 = bitcast i8* %2 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = call i64 @bits_echo(i64 %5)
  %7 = bitcast i8* %1 to i64*
  store i64 %6, i64* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %1, i64 8, i1 false)
  %9 = bitcast i8* %8 to %struct.Bits*
  %10 = getelementptr inbounds %struct.Bits, %struct.Bits* %9, i32 0, i32 0, i64 4
  %11 = load i8, i8* %10, align 1
  %12 = shl i8 %11, 7
  %13 = lshr i8 %12, 7
  call void @nish_arena_release(i64 %arena.mark)
  ret i8 %13
}

define noundef i32 @tight() #0 {
entry:
  %t.addr = alloca %struct.Tight*, align 8
  %Tight.obj = alloca %struct.Tight, align 8
  %Tight.copy = alloca [1 x i64], align 16
  %0 = bitcast %struct.Tight* %Tight.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 5, i1 false)
  store %struct.Tight* %Tight.obj, %struct.Tight** %t.addr, align 8
  %1 = load %struct.Tight*, %struct.Tight** %t.addr, align 8
  %2 = getelementptr inbounds %struct.Tight, %struct.Tight* %1, i32 0, i32 0, i64 1
  %3 = bitcast i8* %2 to i32*
  store i32 7, i32* %3, align 1
  %4 = load %struct.Tight*, %struct.Tight** %t.addr, align 8
  %5 = bitcast [1 x i64]* %Tight.copy to i8*
  %6 = bitcast %struct.Tight* %4 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %5, i8* align 1 %6, i64 5, i1 false)
  %7 = bitcast i8* %5 to %struct.Tight*
  %8 = call i32 @tight_use(%struct.Tight* %7)
  ret i32 %8
}

define noundef i32 @bitsOf(float noundef %x) #1 {
entry:
  %p.addr = alloca %struct.Placed*, align 8
  %Placed.obj = alloca %struct.Placed, align 8
  %0 = bitcast %struct.Placed* %Placed.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  store %struct.Placed* %Placed.obj, %struct.Placed** %p.addr, align 8
  %1 = load %struct.Placed*, %struct.Placed** %p.addr, align 8
  %2 = getelementptr inbounds %struct.Placed, %struct.Placed* %1, i32 0, i32 0, i64 0
  %3 = bitcast i8* %2 to float*
  store float %x, float* %3, align 4
  %4 = load %struct.Placed*, %struct.Placed** %p.addr, align 8
  %5 = getelementptr inbounds %struct.Placed, %struct.Placed* %4, i32 0, i32 0, i64 0
  %6 = bitcast i8* %5 to i32*
  %7 = load i32, i32* %6, align 4
  ret i32 %7
}

define noundef signext i16 @outerTail(i16 noundef %tail) #1 {
entry:
  %o.addr = alloca %struct.Outer*, align 8
  %Outer.obj = alloca %struct.Outer, align 8
  %0 = bitcast %struct.Outer* %Outer.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 12, i1 false)
  store %struct.Outer* %Outer.obj, %struct.Outer** %o.addr, align 8
  %1 = load %struct.Outer*, %struct.Outer** %o.addr, align 8
  %2 = getelementptr inbounds %struct.Outer, %struct.Outer* %1, i32 0, i32 0, i64 8
  %3 = bitcast i8* %2 to i16*
  store i16 %tail, i16* %3, align 2
  %4 = load %struct.Outer*, %struct.Outer** %o.addr, align 8
  %5 = getelementptr inbounds %struct.Outer, %struct.Outer* %4, i32 0, i32 0, i64 8
  %6 = bitcast i8* %5 to i16*
  %7 = load i16, i16* %6, align 2
  ret i16 %7
}

define noundef signext i16 @eventTail(i16 noundef %tail) #1 {
entry:
  %e.addr = alloca %struct.Event*, align 8
  %Event.obj = alloca %struct.Event, align 8
  %0 = bitcast %struct.Event* %Event.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  store %struct.Event* %Event.obj, %struct.Event** %e.addr, align 8
  %1 = load %struct.Event*, %struct.Event** %e.addr, align 8
  %2 = getelementptr inbounds %struct.Event, %struct.Event* %1, i32 0, i32 0, i64 12
  %3 = bitcast i8* %2 to i16*
  store i16 %tail, i16* %3, align 2
  %4 = load %struct.Event*, %struct.Event** %e.addr, align 8
  %5 = getelementptr inbounds %struct.Event, %struct.Event* %4, i32 0, i32 0, i64 12
  %6 = bitcast i8* %5 to i16*
  %7 = load i16, i16* %6, align 2
  ret i16 %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
