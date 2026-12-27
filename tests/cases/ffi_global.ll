%struct.Origin = type { i32, i64 }
%struct.Cell = type {}
%struct.nish_arena = type { i8*, i64, i64, i8* }

@handle = external global i8*
@ratio = external global double
@counter = external global i32
@.str.0 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"counter \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" then \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", limit \00" }, align 8
@limit = external global i32
@.str.3 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c", shadowed \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"old \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", now \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", in C \00" }, align 8
@flags = external global i8
@big = external global i64
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"flags \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", big \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", ratio \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", none \00" }, align 8
@none = external global i8*
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"ticked \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"cell \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [69 x i8] } { i64 68, [69 x i8] c"`cellOf` returned NULL for a `Cell` result; declare it `Cell | null`\00" }, align 8
@held = external global i8*
@ready = external global i8
@.str.16 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"held \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c", was ready \00" }, align 8
@origin = external global [16 x i8]
@.str.18 = private unnamed_addr constant { i64, [49 x i8] } { i64 48, [49 x i8] c"`readStruct` read a NULL pointer into a `Origin`\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"origin \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", later \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @bump()
declare i32 @counterInC()
declare i32 @readyInC()
declare i8* @cellOf()
declare i32 @cellAt(i8*)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #1
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #0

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

define internal noundef i32 @shadow(i32 noundef %limit) #0 {
entry:
  %0 = add nsw i32 %limit, 1
  ret i32 %0
}

define internal void @keep() #1 {
entry:
  %was.addr = alloca i8*, align 8
  %0 = load i8*, i8** @handle, align 8
  store i8* %0, i8** %was.addr, align 8
  %1 = load i8*, i8** %was.addr, align 8
  store i8* %1, i8** @handle, align 8
  ret void
}

define internal void @tick() #1 {
entry:
  %0 = load double, double* @ratio, align 8
  %1 = fadd double %0, 0x3FF0000000000000
  store double %1, double* @ratio, align 8
  ret void
}

define internal void @untick() #1 {
entry:
  %0 = load double, double* @ratio, align 8
  %1 = fsub double %0, 0x3FF0000000000000
  store double %1, double* @ratio, align 8
  ret void
}

define noundef i32 @run() #2 {
entry:
  %before.addr = alloca i32, align 4
  %old.addr = alloca i32, align 4
  %now.addr = alloca i32, align 4
  %was.addr = alloca i1, align 1
  %at.addr = alloca %struct.Origin*, align 8
  %later.addr = alloca %struct.Origin*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* @counter, align 4
  store i32 %0, i32* %before.addr, align 4
  call void @bump()
  %1 = load i32, i32* %before.addr, align 4
  %2 = call i8* @nish_str_from_i32(i32 %1)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.0 to i8*), i8* %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  %5 = load i32, i32* @counter, align 4
  %6 = call i8* @nish_str_from_i32(i32 %5)
  %7 = call i8* @nish_str_concat(i8* %4, i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*))
  %9 = load i32, i32* @limit, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* %8, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [12 x i8] }* @.str.3 to i8*))
  %13 = call i32 @shadow(i32 1)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  call void @nish_print(i8* %15)
  store i32 5, i32* @counter, align 4
  %16 = load i32, i32* @counter, align 4
  %17 = load i32, i32* @limit, align 4
  %18 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 %17)
  %19 = extractvalue { i32, i1 } %18, 0
  %20 = extractvalue { i32, i1 } %18, 1
  br i1 %20, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %19, i32* @counter, align 4
  %21 = load i32, i32* @counter, align 4
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 1)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  br i1 %24, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %23, i32* @counter, align 4
  store i32 %21, i32* %old.addr, align 4
  %25 = load i32, i32* @counter, align 4
  %26 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %25, i32 1)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %27, i32* @counter, align 4
  store i32 %27, i32* %now.addr, align 4
  %29 = load i32, i32* @counter, align 4
  %30 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %29, i32 2)
  %31 = extractvalue { i32, i1 } %30, 0
  %32 = extractvalue { i32, i1 } %30, 1
  br i1 %32, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %31, i32* @counter, align 4
  %33 = load i32, i32* %old.addr, align 4
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %34)
  %36 = call i8* @nish_str_concat(i8* %35, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %37 = load i32, i32* %now.addr, align 4
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %36, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %41 = call i32 @counterInC()
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %40, i8* %42)
  call void @nish_print(i8* %43)
  %44 = load i8, i8* @flags, align 1
  %45 = or i8 %44, 48
  store i8 %45, i8* @flags, align 1
  %46 = load i8, i8* @flags, align 1
  %47 = and i8 %46, 243
  store i8 %47, i8* @flags, align 1
  %48 = load i64, i64* @big, align 8
  %49 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %48, i64 1)
  %50 = extractvalue { i64, i1 } %49, 0
  %51 = extractvalue { i64, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i64 %50, i64* @big, align 8
  %52 = load double, double* @ratio, align 8
  %53 = fadd double %52, 0x3FF0000000000000
  store double %53, double* @ratio, align 8
  %54 = load double, double* @ratio, align 8
  %55 = fmul double %54, 0x4000000000000000
  store double %55, double* @ratio, align 8
  %56 = load i8, i8* @flags, align 1
  %57 = zext i8 %56 to i64
  %58 = call i8* @nish_str_from_u64(i64 %57)
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %61 = load i64, i64* @big, align 8
  %62 = call i8* @nish_str_from_i64(i64 %61)
  %63 = call i8* @nish_str_concat(i8* %60, i8* %62)
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*))
  %65 = load double, double* @ratio, align 8
  %66 = call i8* @nish_str_from_f64(double %65)
  %67 = call i8* @nish_str_concat(i8* %64, i8* %66)
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %69 = load i8*, i8** @none, align 8
  %70 = icmp eq i8* %69, null
  %71 = select i1 %70, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %72 = call i8* @nish_str_concat(i8* %68, i8* %71)
  call void @nish_print(i8* %72)
  call void @keep()
  call void @tick()
  call void @tick()
  call void @untick()
  %73 = load double, double* @ratio, align 8
  %74 = call i8* @nish_str_from_f64(double %73)
  %75 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %74)
  call void @nish_print(i8* %75)
  %76 = load i8*, i8** @handle, align 8
  %77 = call i32 @cellAt(i8* %76)
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.14 to i8*), i8* %78)
  call void @nish_print(i8* %79)
  %80 = call i8* @cellOf()
  %81 = icmp eq i8* %80, null
  br i1 %81, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [69 x i8] }* @.str.15 to i8*))
  unreachable

ffi.copy:
  store i8* %80, i8** @held, align 8
  %82 = load i8, i8* @ready, align 1
  %83 = icmp ne i8 %82, 0
  store i1 %83, i1* %was.addr, align 1
  %84 = load i1, i1* %was.addr, align 1
  %85 = xor i1 %84, true
  %86 = zext i1 %85 to i8
  store i8 %86, i8* @ready, align 1
  %87 = load i8*, i8** @held, align 8
  %88 = icmp ne i8* %87, null
  %89 = select i1 %88, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [13 x i8] }* @.str.17 to i8*))
  %92 = load i1, i1* %was.addr, align 1
  %93 = select i1 %92, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %94 = call i8* @nish_str_concat(i8* %91, i8* %93)
  %95 = call i8* @nish_str_concat(i8* %94, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %96 = load i8, i8* @ready, align 1
  %97 = icmp ne i8 %96, 0
  %98 = select i1 %97, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %99 = call i8* @nish_str_concat(i8* %95, i8* %98)
  %100 = call i8* @nish_str_concat(i8* %99, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %101 = call i32 @readyInC()
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* %100, i8* %102)
  call void @nish_print(i8* %103)
  %104 = bitcast [16 x i8]* @origin to i8*
  %105 = icmp eq i8* %104, null
  br i1 %105, label %ffi.null.1, label %ffi.copy.1

ffi.null.1:
  call void @nish_panic(i8* bitcast ({ i64, [49 x i8] }* @.str.18 to i8*))
  unreachable

ffi.copy.1:
  %106 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %106, i8* align 1 %104, i64 16, i1 false)
  %107 = bitcast i8* %106 to %struct.Origin*
  store %struct.Origin* %107, %struct.Origin** %at.addr, align 8
  call void @bump()
  %108 = bitcast [16 x i8]* @origin to i8*
  %109 = icmp eq i8* %108, null
  br i1 %109, label %ffi.null.2, label %ffi.copy.2

ffi.null.2:
  call void @nish_panic(i8* bitcast ({ i64, [49 x i8] }* @.str.18 to i8*))
  unreachable

ffi.copy.2:
  %110 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %110, i8* align 1 %108, i64 16, i1 false)
  %111 = bitcast i8* %110 to %struct.Origin*
  store %struct.Origin* %111, %struct.Origin** %later.addr, align 8
  %112 = load %struct.Origin*, %struct.Origin** %at.addr, align 8
  %113 = getelementptr inbounds %struct.Origin, %struct.Origin* %112, i32 0, i32 0
  %114 = load i32, i32* %113, align 4
  %115 = call i8* @nish_str_from_i32(i32 %114)
  %116 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.19 to i8*), i8* %115)
  %117 = call i8* @nish_str_concat(i8* %116, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %118 = load %struct.Origin*, %struct.Origin** %at.addr, align 8
  %119 = getelementptr inbounds %struct.Origin, %struct.Origin* %118, i32 0, i32 1
  %120 = load i64, i64* %119, align 8
  %121 = call i8* @nish_str_from_i64(i64 %120)
  %122 = call i8* @nish_str_concat(i8* %117, i8* %121)
  %123 = call i8* @nish_str_concat(i8* %122, i8* bitcast ({ i64, [9 x i8] }* @.str.21 to i8*))
  %124 = load %struct.Origin*, %struct.Origin** %later.addr, align 8
  %125 = getelementptr inbounds %struct.Origin, %struct.Origin* %124, i32 0, i32 0
  %126 = load i32, i32* %125, align 4
  %127 = call i8* @nish_str_from_i32(i32 %126)
  %128 = call i8* @nish_str_concat(i8* %123, i8* %127)
  call void @nish_print(i8* %128)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 0, %entry ], [ 0, %ovf.ok ], [ 1, %ovf.ok.1 ], [ 2, %ovf.ok.2 ], [ 1, %ovf.ok.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
