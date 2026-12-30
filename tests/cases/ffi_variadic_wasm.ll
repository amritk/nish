target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"

%struct.Pair = type { i64, i64 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\00\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [81 x i8] } { i64 80, [81 x i8] c"`make`: argument 3 holds a NUL byte, which C would read as the end of the string\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"%d %zd %.3f %s\0A\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"iid\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"five\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i32 @printf(i8*, ...)
declare i32 @show(i8*, ...)
declare i32 @take(%struct.Pair* byval(%struct.Pair) align 8, ...)
declare void @make(%struct.Pair* sret(%struct.Pair) align 8, i32, ...)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare i64 @nish_str_index_of(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal noundef i32 @each(%struct.Pair* noundef nonnull readonly align 8 dereferenceable(16) nocapture %pair, i8 noundef %narrow, i1 noundef zeroext %flag, i32 noundef %wide, double noundef %x, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %made.addr = alloca %struct.Pair*, align 4
  %Pair.copy = alloca [2 x i64], align 16
  %Pair.copy.1 = alloca [2 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i64 @nish_str_index_of(i8* %name, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %1 = icmp sge i64 %0, 0
  br i1 %1, label %ffi.nul, label %ffi.ok

ffi.nul:
  call void @nish_panic(i8* bitcast ({ i64, [81 x i8] }* @.str.1 to i8*))
  unreachable

ffi.ok:
  %2 = getelementptr inbounds i8, i8* %name, i64 8
  %3 = bitcast [2 x i64]* %Pair.copy to i8*
  %4 = bitcast i8* %3 to %struct.Pair*
  call void (%struct.Pair*, i32, ...) @make(%struct.Pair* sret(%struct.Pair) align 8 %4, i32 2, double %x, i8* %2)
  %5 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %5, i8* align 16 %3, i64 16, i1 false)
  %6 = bitcast i8* %5 to %struct.Pair*
  store %struct.Pair* %6, %struct.Pair** %made.addr, align 4
  %7 = getelementptr inbounds i8, i8* bitcast ({ i64, [16 x i8] }* @.str.2 to i8*), i64 8
  %8 = zext i8 %narrow to i32
  %9 = getelementptr inbounds i8, i8* %name, i64 8
  %10 = call i32 (i8*, ...) @printf(i8* %7, i32 %8, i32 %wide, double %x, i8* %9)
  %11 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i64 8
  %12 = call i32 (i8*, ...) @show(i8* %11)
  %13 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i64 8
  %14 = zext i8 %narrow to i32
  %15 = zext i1 %flag to i32
  %16 = call i32 (i8*, ...) @show(i8* %13, i32 %14, i32 %15, double %x)
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %12, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok

ovf.ok:
  %20 = bitcast [2 x i64]* %Pair.copy.1 to i8*
  %21 = bitcast %struct.Pair* %pair to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %20, i8* align 1 %21, i64 16, i1 false)
  %22 = bitcast i8* %20 to %struct.Pair*
  %23 = call i32 (%struct.Pair*, ...) @take(%struct.Pair* byval(%struct.Pair) align 8 %22, i32 %wide)
  %24 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %18, i32 %23)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %27 = load %struct.Pair*, %struct.Pair** %made.addr, align 4
  %28 = getelementptr inbounds %struct.Pair, %struct.Pair* %27, i32 0, i32 0
  %29 = load i64, i64* %28, align 8
  %30 = trunc i64 %29 to i32
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %30)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %32

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %Pair.obj = alloca %struct.Pair, align 8
  %0 = bitcast %struct.Pair* %Pair.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  %1 = call i32 @each(%struct.Pair* %Pair.obj, i8 3, i1 true, i32 4, double 0x3FE0000000000000, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  ret i32 %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) }
attributes #2 = { nounwind willreturn }
attributes #3 = { nounwind willreturn memory(argmem: read) }
attributes #4 = { nounwind noreturn cold }
attributes #5 = { nounwind willreturn readnone }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) }
