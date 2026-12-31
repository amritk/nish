target datalayout = "e-m:e-i8:8:32-i16:16:32-i64:64-i128:128-n32:64-S128"
target triple = "aarch64-unknown-linux-gnu"

%struct.Pair = type { i64, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"`make`: argument 3 holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"%d %ld %.3f %s\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"iid\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"five\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i32 @printf(i8*, ...)
declare i32 @show(i8*, ...)
declare i32 @take([2 x i64], ...)
declare [2 x i64] @make(i32, ...)
declare i8* @strchr(i8*, i32)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

define private i1 @nish.ffi.nul(i8* %p, i64 %n) {
entry:
  %k = sub i64 %n, 16
  %mid = icmp ult i64 %k, 17
  br i1 %mid, label %vec, label %rest

vec:
  %ap = bitcast i8* %p to <16 x i8>*
  %a = load <16 x i8>, <16 x i8>* %ap, align 1
  %zp = getelementptr inbounds i8, i8* %p, i64 %k
  %zq = bitcast i8* %zp to <16 x i8>*
  %z = load <16 x i8>, <16 x i8>* %zq, align 1
  %am = icmp eq <16 x i8> %a, zeroinitializer
  %zm = icmp eq <16 x i8> %z, zeroinitializer
  %m = or <16 x i1> %am, %zm
  %x = sext <16 x i1> %m to <16 x i8>
  %q = bitcast <16 x i8> %x to i128
  %hit = icmp ne i128 %q, 0
  ret i1 %hit

rest:
  %tiny = icmp ult i64 %n, 16
  br i1 %tiny, label %small, label %libc

libc:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %end = getelementptr inbounds i8, i8* %p, i64 %n
  %early = icmp ne i8* %nul, %end
  ret i1 %early

small:
  %e = icmp ult i64 %n, 8
  br i1 %e, label %byte, label %two

two:
  %last = sub i64 %n, 8
  %aq = bitcast i8* %p to i64*
  %wa = load i64, i64* %aq, align 1
  %aless = sub i64 %wa, 72340172838076673
  %aflip = xor i64 %wa, -1
  %aboth = and i64 %aless, %aflip
  %wzp = getelementptr inbounds i8, i8* %p, i64 %last
  %wzq = bitcast i8* %wzp to i64*
  %wz = load i64, i64* %wzq, align 1
  %zless = sub i64 %wz, 72340172838076673
  %zflip = xor i64 %wz, -1
  %zboth = and i64 %zless, %zflip
  %o = or i64 %aboth, %zboth
  %az = and i64 %o, -9187201950435737472
  %twohit = icmp ne i64 %az, 0
  ret i1 %twohit

byte:
  %j = phi i64 [ 0, %small ], [ %jnext, %bytenext ]
  %bmore = icmp ult i64 %j, %n
  br i1 %bmore, label %byteload, label %clean

byteload:
  %byp = getelementptr inbounds i8, i8* %p, i64 %j
  %byv = load i8, i8* %byp, align 1
  %jnext = add i64 %j, 1
  %bzero = icmp eq i8 %byv, 0
  br i1 %bzero, label %found, label %bytenext

bytenext:
  br label %byte

found:
  ret i1 true

clean:
  ret i1 false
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

define internal noundef i32 @each(%struct.Pair* noundef nonnull readonly align 8 dereferenceable(16) nocapture %pair, i8 noundef %narrow, i1 noundef zeroext %flag, i64 noundef %wide, double noundef %x, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %made.addr = alloca %struct.Pair*, align 8
  %Pair.copy = alloca [2 x i64], align 16
  %Pair.copy.1 = alloca [2 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* %name, i64 8
  %1 = bitcast i8* %name to i64*
  %2 = load i64, i64* %1, align 8
  %3 = call i1 @nish.ffi.nul(i8* %0, i64 %2)
  br i1 %3, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.0 to i8*))
  unreachable

ffi.ok:
  %4 = getelementptr inbounds i8, i8* %name, i64 8
  %5 = bitcast [2 x i64]* %Pair.copy to i8*
  %6 = call [2 x i64] (i32, ...) @make(i32 2, double %x, i8* %4)
  %7 = bitcast i8* %5 to [2 x i64]*
  store [2 x i64] %6, [2 x i64]* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %5, i64 16, i1 false)
  %9 = bitcast i8* %8 to %struct.Pair*
  store %struct.Pair* %9, %struct.Pair** %made.addr, align 8
  %10 = getelementptr inbounds i8, i8* bitcast ({ i64, [16 x i8] }* @.str.1 to i8*), i64 8
  %11 = zext i8 %narrow to i32
  %12 = getelementptr inbounds i8, i8* %name, i64 8
  %13 = call i32 (i8*, ...) @printf(i8* %10, i32 %11, i64 %wide, double %x, i8* %12)
  %14 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i64 8
  %15 = call i32 (i8*, ...) @show(i8* %14)
  %16 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i64 8
  %17 = zext i8 %narrow to i32
  %18 = zext i1 %flag to i32
  %19 = call i32 (i8*, ...) @show(i8* %16, i32 %17, i32 %18, double %x)
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 %19)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok

ovf.ok:
  %23 = bitcast [2 x i64]* %Pair.copy.1 to i8*
  %24 = bitcast %struct.Pair* %pair to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %23, i8* align 1 %24, i64 16, i1 false)
  %25 = bitcast i8* %23 to [2 x i64]*
  %26 = load [2 x i64], [2 x i64]* %25, align 8
  %27 = call i32 ([2 x i64], ...) @take([2 x i64] %26, i64 %wide)
  %28 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 %27)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %31 = load %struct.Pair*, %struct.Pair** %made.addr, align 8
  %32 = getelementptr inbounds %struct.Pair, %struct.Pair* %31, i32 0, i32 0
  %33 = load i64, i64* %32, align 8
  %34 = trunc i64 %33 to i32
  %35 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %29, i32 %34)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %36

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %Pair.obj = alloca %struct.Pair, align 8
  %0 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  %1 = call i32 @each(%struct.Pair* %Pair.obj, i8 3, i1 true, i64 4, double 0x3FE0000000000000, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  ret i32 %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
