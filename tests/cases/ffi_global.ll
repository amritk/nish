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
  store i32 %21, i32* %old.addr, align 4
  %22 = load i32, i32* @counter, align 4
  %23 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 1)
  %24 = extractvalue { i32, i1 } %23, 0
  %25 = extractvalue { i32, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %24, i32* @counter, align 4
  %26 = load i32, i32* @counter, align 4
  %27 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %26, i32 1)
  %28 = extractvalue { i32, i1 } %27, 0
  %29 = extractvalue { i32, i1 } %27, 1
  br i1 %29, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %28, i32* @counter, align 4
  %30 = load i32, i32* @counter, align 4
  store i32 %30, i32* %now.addr, align 4
  %31 = load i32, i32* @counter, align 4
  %32 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %31, i32 2)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %33, i32* @counter, align 4
  %35 = load i32, i32* %old.addr, align 4
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %39 = load i32, i32* %now.addr, align 4
  %40 = call i8* @nish_str_from_i32(i32 %39)
  %41 = call i8* @nish_str_concat(i8* %38, i8* %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %43 = call i32 @counterInC()
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* %42, i8* %44)
  call void @nish_print(i8* %45)
  %46 = load i8, i8* @flags, align 1
  %47 = or i8 %46, 48
  store i8 %47, i8* @flags, align 1
  %48 = load i8, i8* @flags, align 1
  %49 = and i8 %48, 243
  store i8 %49, i8* @flags, align 1
  %50 = load i64, i64* @big, align 8
  %51 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %50, i64 1)
  %52 = extractvalue { i64, i1 } %51, 0
  %53 = extractvalue { i64, i1 } %51, 1
  br i1 %53, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i64 %52, i64* @big, align 8
  %54 = load double, double* @ratio, align 8
  %55 = fadd double %54, 0x3FF0000000000000
  store double %55, double* @ratio, align 8
  %56 = load double, double* @ratio, align 8
  %57 = fmul double %56, 0x4000000000000000
  store double %57, double* @ratio, align 8
  %58 = load i8, i8* @flags, align 1
  %59 = zext i8 %58 to i64
  %60 = call i8* @nish_str_from_u64(i64 %59)
  %61 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %60)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %63 = load i64, i64* @big, align 8
  %64 = call i8* @nish_str_from_i64(i64 %63)
  %65 = call i8* @nish_str_concat(i8* %62, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [9 x i8] }* @.str.9 to i8*))
  %67 = load double, double* @ratio, align 8
  %68 = call i8* @nish_str_from_f64(double %67)
  %69 = call i8* @nish_str_concat(i8* %66, i8* %68)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %71 = load i8*, i8** @none, align 8
  %72 = icmp eq i8* %71, null
  %73 = select i1 %72, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %74 = call i8* @nish_str_concat(i8* %70, i8* %73)
  call void @nish_print(i8* %74)
  call void @keep()
  call void @tick()
  call void @tick()
  call void @untick()
  %75 = load double, double* @ratio, align 8
  %76 = call i8* @nish_str_from_f64(double %75)
  %77 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %76)
  call void @nish_print(i8* %77)
  %78 = load i8*, i8** @handle, align 8
  %79 = call i32 @cellAt(i8* %78)
  %80 = call i8* @nish_str_from_i32(i32 %79)
  %81 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.14 to i8*), i8* %80)
  call void @nish_print(i8* %81)
  %82 = call i8* @cellOf()
  %83 = icmp eq i8* %82, null
  br i1 %83, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [69 x i8] }* @.str.15 to i8*))
  unreachable

ffi.copy:
  store i8* %82, i8** @held, align 8
  %84 = load i8, i8* @ready, align 1
  %85 = icmp ne i8 %84, 0
  store i1 %85, i1* %was.addr, align 1
  %86 = load i1, i1* %was.addr, align 1
  %87 = xor i1 %86, true
  %88 = zext i1 %87 to i8
  store i8 %88, i8* @ready, align 1
  %89 = load i8*, i8** @held, align 8
  %90 = icmp ne i8* %89, null
  %91 = select i1 %90, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %92 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %91)
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [13 x i8] }* @.str.17 to i8*))
  %94 = load i1, i1* %was.addr, align 1
  %95 = select i1 %94, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %96 = call i8* @nish_str_concat(i8* %93, i8* %95)
  %97 = call i8* @nish_str_concat(i8* %96, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %98 = load i8, i8* @ready, align 1
  %99 = icmp ne i8 %98, 0
  %100 = select i1 %99, i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.12 to i8*)
  %101 = call i8* @nish_str_concat(i8* %97, i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %103 = call i32 @readyInC()
  %104 = call i8* @nish_str_from_i32(i32 %103)
  %105 = call i8* @nish_str_concat(i8* %102, i8* %104)
  call void @nish_print(i8* %105)
  %106 = bitcast [16 x i8]* @origin to i8*
  %107 = icmp eq i8* %106, null
  br i1 %107, label %ffi.null.1, label %ffi.copy.1

ffi.null.1:
  call void @nish_panic(i8* bitcast ({ i64, [49 x i8] }* @.str.18 to i8*))
  unreachable

ffi.copy.1:
  %108 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %108, i8* align 1 %106, i64 16, i1 false)
  %109 = bitcast i8* %108 to %struct.Origin*
  store %struct.Origin* %109, %struct.Origin** %at.addr, align 8
  call void @bump()
  %110 = bitcast [16 x i8]* @origin to i8*
  %111 = icmp eq i8* %110, null
  br i1 %111, label %ffi.null.2, label %ffi.copy.2

ffi.null.2:
  call void @nish_panic(i8* bitcast ({ i64, [49 x i8] }* @.str.18 to i8*))
  unreachable

ffi.copy.2:
  %112 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %112, i8* align 1 %110, i64 16, i1 false)
  %113 = bitcast i8* %112 to %struct.Origin*
  store %struct.Origin* %113, %struct.Origin** %later.addr, align 8
  %114 = load %struct.Origin*, %struct.Origin** %at.addr, align 8
  %115 = getelementptr inbounds %struct.Origin, %struct.Origin* %114, i32 0, i32 0
  %116 = load i32, i32* %115, align 4
  %117 = call i8* @nish_str_from_i32(i32 %116)
  %118 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.19 to i8*), i8* %117)
  %119 = call i8* @nish_str_concat(i8* %118, i8* bitcast ({ i64, [2 x i8] }* @.str.20 to i8*))
  %120 = load %struct.Origin*, %struct.Origin** %at.addr, align 8
  %121 = getelementptr inbounds %struct.Origin, %struct.Origin* %120, i32 0, i32 1
  %122 = load i64, i64* %121, align 8
  %123 = call i8* @nish_str_from_i64(i64 %122)
  %124 = call i8* @nish_str_concat(i8* %119, i8* %123)
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [9 x i8] }* @.str.21 to i8*))
  %126 = load %struct.Origin*, %struct.Origin** %later.addr, align 8
  %127 = getelementptr inbounds %struct.Origin, %struct.Origin* %126, i32 0, i32 0
  %128 = load i32, i32* %127, align 4
  %129 = call i8* @nish_str_from_i32(i32 %128)
  %130 = call i8* @nish_str_concat(i8* %125, i8* %129)
  call void @nish_print(i8* %130)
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
