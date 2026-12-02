%struct.Opts = type { double, i8*, i8*, i8*, i32, i1 }
%struct.Outer = type { i8*, %struct.Opts* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"r\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"day\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"year\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"n\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"outer\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"f\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"g\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"week\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal noundef nonnull align 8 i8* @show(%struct.Opts* noundef nonnull readonly align 8 dereferenceable(40) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 3
  %1 = load i8*, i8** %0, align 8, !tbaa !7
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 2
  %4 = load i8*, i8** %3, align 8, !tbaa !8
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 4
  %8 = load i32, i32* %7, align 4, !tbaa !9
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %12 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 0
  %13 = load double, double* %12, align 8, !tbaa !10
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %11, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %17 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8, !tbaa !11
  %19 = icmp ne i8* %18, null
  %20 = select i1 %19, i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*)
  %21 = call i8* @nish_str_concat(i8* %16, i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %23 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 5
  %24 = load i1, i1* %23, align 1, !tbaa !12
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %26 = call i8* @nish_str_concat(i8* %22, i8* %25)
  ret i8* %26
}

define internal noundef double @weigh(%struct.Opts* noundef nonnull readonly align 8 dereferenceable(40) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 4
  %1 = load i32, i32* %0, align 4, !tbaa !9
  %2 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %1, i32 2)
  %3 = extractvalue { i32, i1 } %2, 0
  %4 = extractvalue { i32, i1 } %2, 1
  br i1 %4, label %ovf.fail, label %ovf.ok

ovf.ok:
  %5 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 2
  %6 = load i8*, i8** %5, align 8, !tbaa !8
  %7 = bitcast i8* %6 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = trunc i64 %8 to i32
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %3, i32 %9)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %13 = sitofp i32 %11 to double
  %14 = getelementptr inbounds %struct.Opts, %struct.Opts* %o, i32 0, i32 0
  %15 = load double, double* %14, align 8, !tbaa !10
  %16 = fadd double %13, %15
  ret double %16

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(40) %struct.Opts* @made() #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.Opts*
  %2 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %2, align 8, !tbaa !7
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 0
  store double 0xBFE0000000000000, double* %3, align 8, !tbaa !10
  %4 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 1
  store i8* null, i8** %4, align 8, !tbaa !11
  %5 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %5, align 8, !tbaa !8
  %6 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 4
  store i32 1, i32* %6, align 4, !tbaa !9
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %1, i32 0, i32 5
  store i1 false, i1* %7, align 1, !tbaa !12
  ret %struct.Opts* %1
}

define void @nish_main() #0 {
entry:
  %a.addr = alloca %struct.Opts*, align 8
  %Opts.obj = alloca %struct.Opts, align 8
  %b.addr = alloca %struct.Opts*, align 8
  %Opts.obj.1 = alloca %struct.Opts, align 8
  %c.addr = alloca %struct.Opts*, align 8
  %Opts.obj.2 = alloca %struct.Opts, align 8
  %Opts.obj.3 = alloca %struct.Opts, align 8
  %Opts.obj.4 = alloca %struct.Opts, align 8
  %o.addr = alloca %struct.Outer*, align 8
  %Outer.obj = alloca %struct.Outer, align 8
  %list.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x %struct.Opts*], align 8
  %item.addr = alloca %struct.Opts*, align 8
  %forof.idx = alloca i64, align 8
  %f.addr = alloca %struct.Opts*, align 8
  %Opts.obj.5 = alloca %struct.Opts, align 8
  %g.addr = alloca %struct.Opts*, align 8
  %Opts.obj.6 = alloca %struct.Opts, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8** %0, align 8, !tbaa !7
  %1 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 0
  store double 0xBFE0000000000000, double* %1, align 8, !tbaa !10
  %2 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 1
  store i8* null, i8** %2, align 8, !tbaa !11
  %3 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %3, align 8, !tbaa !8
  %4 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 4
  store i32 1, i32* %4, align 4, !tbaa !9
  %5 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj, i32 0, i32 5
  store i1 false, i1* %5, align 1, !tbaa !12
  store %struct.Opts* %Opts.obj, %struct.Opts** %a.addr, align 8
  %6 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i8** %6, align 8, !tbaa !7
  %7 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8** %7, align 8, !tbaa !8
  %8 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 4
  store i32 3, i32* %8, align 4, !tbaa !9
  %9 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 0
  store double 0xBFE0000000000000, double* %9, align 8, !tbaa !10
  %10 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 1
  store i8* null, i8** %10, align 8, !tbaa !11
  %11 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.1, i32 0, i32 5
  store i1 false, i1* %11, align 1, !tbaa !12
  store %struct.Opts* %Opts.obj.1, %struct.Opts** %b.addr, align 8
  %12 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %13 = getelementptr inbounds %struct.Opts, %struct.Opts* %12, i32 0, i32 0
  %14 = load double, double* %13, align 8, !tbaa !10
  %15 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 0
  store double %14, double* %15, align 8, !tbaa !10
  %16 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %17 = getelementptr inbounds %struct.Opts, %struct.Opts* %16, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8, !tbaa !11
  %19 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 1
  store i8* %18, i8** %19, align 8, !tbaa !11
  %20 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %21 = getelementptr inbounds %struct.Opts, %struct.Opts* %20, i32 0, i32 2
  %22 = load i8*, i8** %21, align 8, !tbaa !8
  %23 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 2
  store i8* %22, i8** %23, align 8, !tbaa !8
  %24 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %25 = getelementptr inbounds %struct.Opts, %struct.Opts* %24, i32 0, i32 4
  %26 = load i32, i32* %25, align 4, !tbaa !9
  %27 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 4
  store i32 %26, i32* %27, align 4, !tbaa !9
  %28 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %29 = getelementptr inbounds %struct.Opts, %struct.Opts* %28, i32 0, i32 5
  %30 = load i1, i1* %29, align 1, !tbaa !12
  %31 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 5
  store i1 %30, i1* %31, align 1, !tbaa !12
  %32 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.2, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %32, align 8, !tbaa !7
  store %struct.Opts* %Opts.obj.2, %struct.Opts** %c.addr, align 8
  %33 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @show(%struct.Opts* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @show(%struct.Opts* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @nish_print(i8* %40)
  %41 = load %struct.Opts*, %struct.Opts** %c.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @show(%struct.Opts* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  call void @nish_print(i8* %44)
  %45 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), i8** %45, align 8, !tbaa !7
  %46 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 5
  store i1 true, i1* %46, align 1, !tbaa !12
  %47 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %47, align 8, !tbaa !11
  %48 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 0
  store double 0xBFE0000000000000, double* %48, align 8, !tbaa !10
  %49 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %49, align 8, !tbaa !8
  %50 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.3, i32 0, i32 4
  store i32 1, i32* %50, align 4, !tbaa !9
  %51 = call i64 @nish_arena_mark()
  %52 = call i8* @show(%struct.Opts* %Opts.obj.3)
  %53 = call i8* @nish_arena_keep(i64 %51, i8* %52)
  call void @nish_print(i8* %53)
  %54 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 0
  store double 0xBFE0000000000000, double* %54, align 8, !tbaa !10
  %55 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 1
  store i8* null, i8** %55, align 8, !tbaa !11
  %56 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %56, align 8, !tbaa !8
  %57 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 3
  store i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), i8** %57, align 8, !tbaa !7
  %58 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 4
  store i32 1, i32* %58, align 4, !tbaa !9
  %59 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.4, i32 0, i32 5
  store i1 false, i1* %59, align 1, !tbaa !12
  %60 = call i64 @nish_arena_mark()
  %61 = call i8* @show(%struct.Opts* %Opts.obj.4)
  %62 = call i8* @nish_arena_keep(i64 %60, i8* %61)
  call void @nish_print(i8* %62)
  %63 = load %struct.Opts*, %struct.Opts** %a.addr, align 8
  %64 = call double @weigh(%struct.Opts* %63)
  %65 = call i8* @nish_str_from_f64(double %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %67 = load %struct.Opts*, %struct.Opts** %b.addr, align 8
  %68 = call double @weigh(%struct.Opts* %67)
  %69 = call i8* @nish_str_from_f64(double %68)
  %70 = call i8* @nish_str_concat(i8* %66, i8* %69)
  call void @nish_print(i8* %70)
  %71 = call i8* @nish_alloc_struct(i64 40)
  %72 = bitcast i8* %71 to %struct.Opts*
  %73 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i8** %73, align 8, !tbaa !7
  %74 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 0
  store double 0xBFE0000000000000, double* %74, align 8, !tbaa !10
  %75 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 1
  store i8* null, i8** %75, align 8, !tbaa !11
  %76 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %76, align 8, !tbaa !8
  %77 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 4
  store i32 1, i32* %77, align 4, !tbaa !9
  %78 = getelementptr inbounds %struct.Opts, %struct.Opts* %72, i32 0, i32 5
  store i1 false, i1* %78, align 1, !tbaa !12
  %79 = getelementptr inbounds %struct.Outer, %struct.Outer* %Outer.obj, i32 0, i32 1
  store %struct.Opts* %72, %struct.Opts** %79, align 8, !tbaa !14
  %80 = getelementptr inbounds %struct.Outer, %struct.Outer* %Outer.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.str.13 to i8*), i8** %80, align 8, !tbaa !15
  store %struct.Outer* %Outer.obj, %struct.Outer** %o.addr, align 8
  %81 = load %struct.Outer*, %struct.Outer** %o.addr, align 8
  %82 = getelementptr inbounds %struct.Outer, %struct.Outer* %81, i32 0, i32 0
  %83 = load i8*, i8** %82, align 8, !tbaa !15
  %84 = bitcast i8* %83 to i64*
  %85 = load i64, i64* %84, align 8
  %86 = trunc i64 %85 to i32
  %87 = call i8* @nish_str_from_i32(i32 %86)
  %88 = call i8* @nish_str_concat(i8* %87, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %89 = load %struct.Outer*, %struct.Outer** %o.addr, align 8
  %90 = getelementptr inbounds %struct.Outer, %struct.Outer* %89, i32 0, i32 1
  %91 = load %struct.Opts*, %struct.Opts** %90, align 8, !tbaa !14
  %92 = call i64 @nish_arena_mark()
  %93 = call i8* @show(%struct.Opts* %91)
  %94 = call i8* @nish_arena_keep(i64 %92, i8* %93)
  %95 = call i8* @nish_str_concat(i8* %88, i8* %94)
  call void @nish_print(i8* %95)
  %96 = call i8* @nish_alloc_struct(i64 40)
  %97 = bitcast i8* %96 to %struct.Opts*
  %98 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.14 to i8*), i8** %98, align 8, !tbaa !7
  %99 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 0
  store double 0xBFE0000000000000, double* %99, align 8, !tbaa !10
  %100 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 1
  store i8* null, i8** %100, align 8, !tbaa !11
  %101 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %101, align 8, !tbaa !8
  %102 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 4
  store i32 1, i32* %102, align 4, !tbaa !9
  %103 = getelementptr inbounds %struct.Opts, %struct.Opts* %97, i32 0, i32 5
  store i1 false, i1* %103, align 1, !tbaa !12
  %104 = call i8* @nish_alloc_struct(i64 40)
  %105 = bitcast i8* %104 to %struct.Opts*
  %106 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.15 to i8*), i8** %106, align 8, !tbaa !7
  %107 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 4
  store i32 7, i32* %107, align 4, !tbaa !9
  %108 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 0
  store double 0xBFE0000000000000, double* %108, align 8, !tbaa !10
  %109 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 1
  store i8* null, i8** %109, align 8, !tbaa !11
  %110 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %110, align 8, !tbaa !8
  %111 = getelementptr inbounds %struct.Opts, %struct.Opts* %105, i32 0, i32 5
  store i1 false, i1* %111, align 1, !tbaa !12
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %112, align 8, !alias.scope !19, !noalias !20, !tbaa !24
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %113, align 8, !alias.scope !19, !noalias !20, !tbaa !25
  %114 = bitcast [2 x %struct.Opts*]* %arr.data to i8*
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %114, i8** %115, align 8, !alias.scope !19, !noalias !20, !tbaa !26
  %116 = bitcast i8* %114 to %struct.Opts**
  %117 = getelementptr inbounds %struct.Opts*, %struct.Opts** %116, i64 0
  store %struct.Opts* %97, %struct.Opts** %117, align 8, !alias.scope !20, !noalias !19, !tbaa !28
  %118 = getelementptr inbounds %struct.Opts*, %struct.Opts** %116, i64 1
  store %struct.Opts* %105, %struct.Opts** %118, align 8, !alias.scope !20, !noalias !19, !tbaa !28
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %list.addr, align 8
  %119 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %120 = load i64, i64* %forof.idx, align 8
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  %122 = load i64, i64* %121, align 8, !alias.scope !19, !noalias !20, !tbaa !24
  %123 = icmp ult i64 %120, %122
  br i1 %123, label %forof.body, label %forof.end

forof.body:
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 2
  %125 = load i8*, i8** %124, align 8, !alias.scope !19, !noalias !20, !tbaa !26
  %126 = bitcast i8* %125 to %struct.Opts**
  %127 = getelementptr inbounds %struct.Opts*, %struct.Opts** %126, i64 %120
  %128 = load %struct.Opts*, %struct.Opts** %127, align 8, !alias.scope !20, !noalias !19, !tbaa !28
  store %struct.Opts* %128, %struct.Opts** %item.addr, align 8
  %129 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %130 = load i8*, i8** %129, align 8
  %131 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %132 = load i64, i64* %131, align 8
  %133 = load %struct.Opts*, %struct.Opts** %item.addr, align 8
  %134 = call i64 @nish_arena_mark()
  %135 = call i8* @show(%struct.Opts* %133)
  %136 = call i8* @nish_arena_keep(i64 %134, i8* %135)
  call void @nish_print(i8* %136)
  %137 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %138 = load i8*, i8** %137, align 8
  %139 = icmp eq i8* %138, %130
  br i1 %139, label %pass.rewind, label %pass.free

pass.rewind:
  %140 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %132, i64* %140, align 8
  br label %pass.done

pass.free:
  %141 = ptrtoint i8* %130 to i64
  %142 = add i64 %141, %132
  call void @nish_arena_release(i64 %142)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %143 = load i64, i64* %forof.idx, align 8
  %144 = add i64 %143, 1
  store i64 %144, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %145 = call %struct.Opts* @made()
  %146 = call i64 @nish_arena_mark()
  %147 = call i8* @show(%struct.Opts* %145)
  %148 = call i8* @nish_arena_keep(i64 %146, i8* %147)
  call void @nish_print(i8* %148)
  %149 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i8** %149, align 8, !tbaa !7
  %150 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 0
  store double 0xBFE0000000000000, double* %150, align 8, !tbaa !10
  %151 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 1
  store i8* null, i8** %151, align 8, !tbaa !11
  %152 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 2
  store i8* bitcast ({ i64, [4 x i8] }* @.str.5 to i8*), i8** %152, align 8, !tbaa !8
  %153 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 4
  store i32 1, i32* %153, align 4, !tbaa !9
  %154 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.5, i32 0, i32 5
  store i1 false, i1* %154, align 1, !tbaa !12
  store %struct.Opts* %Opts.obj.5, %struct.Opts** %f.addr, align 8
  %155 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 3
  store i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*), i8** %155, align 8, !tbaa !7
  %156 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 2
  store i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i8** %156, align 8, !tbaa !8
  %157 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 0
  store double 0xBFE0000000000000, double* %157, align 8, !tbaa !10
  %158 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 1
  store i8* null, i8** %158, align 8, !tbaa !11
  %159 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 4
  store i32 1, i32* %159, align 4, !tbaa !9
  %160 = getelementptr inbounds %struct.Opts, %struct.Opts* %Opts.obj.6, i32 0, i32 5
  store i1 false, i1* %160, align 1, !tbaa !12
  store %struct.Opts* %Opts.obj.6, %struct.Opts** %g.addr, align 8
  %161 = load %struct.Opts*, %struct.Opts** %f.addr, align 8
  %162 = call i64 @nish_arena_mark()
  %163 = call i8* @show(%struct.Opts* %161)
  %164 = call i8* @nish_arena_keep(i64 %162, i8* %163)
  call void @nish_print(i8* %164)
  %165 = load %struct.Opts*, %struct.Opts** %g.addr, align 8
  %166 = call i64 @nish_arena_mark()
  %167 = call i8* @show(%struct.Opts* %165)
  %168 = call i8* @nish_arena_keep(i64 %166, i8* %167)
  call void @nish_print(i8* %168)
  %169 = load %struct.Opts*, %struct.Opts** %f.addr, align 8
  %170 = getelementptr inbounds %struct.Opts, %struct.Opts* %169, i32 0, i32 4
  %171 = load i32, i32* %170, align 4, !tbaa !9
  %172 = load %struct.Opts*, %struct.Opts** %g.addr, align 8
  %173 = getelementptr inbounds %struct.Opts, %struct.Opts* %172, i32 0, i32 4
  %174 = load i32, i32* %173, align 4, !tbaa !9
  %175 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %171, i32 %174)
  %176 = extractvalue { i32, i1 } %175, 0
  %177 = extractvalue { i32, i1 } %175, 1
  br i1 %177, label %ovf.fail, label %ovf.ok

ovf.ok:
  %178 = call i8* @nish_str_from_i32(i32 %176)
  %179 = call i8* @nish_str_concat(i8* %178, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %180 = load %struct.Opts*, %struct.Opts** %g.addr, align 8
  %181 = getelementptr inbounds %struct.Opts, %struct.Opts* %180, i32 0, i32 2
  %182 = load i8*, i8** %181, align 8, !tbaa !8
  %183 = bitcast i8* %182 to i64*
  %184 = load i64, i64* %183, align 8
  %185 = trunc i64 %184 to i32
  %186 = call i8* @nish_str_from_i32(i32 %185)
  %187 = call i8* @nish_str_concat(i8* %179, i8* %186)
  call void @nish_print(i8* %187)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!29, !30, !31, !32, !33}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"ptr", !1, i64 0}
!4 = !{!"i32", !1, i64 0}
!5 = !{!"i1", !1, i64 0}
!6 = !{!"Opts", !2, i64 0, !3, i64 8, !3, i64 16, !3, i64 24, !4, i64 32, !5, i64 36}
!7 = !{!6, !3, i64 24}
!8 = !{!6, !3, i64 16}
!9 = !{!6, !4, i64 32}
!10 = !{!6, !2, i64 0}
!11 = !{!6, !3, i64 8}
!12 = !{!6, !5, i64 36}
!13 = !{!"Outer", !3, i64 0, !3, i64 8}
!14 = !{!13, !3, i64 8}
!15 = !{!13, !3, i64 0}
!16 = !{!"nish array"}
!17 = !{!"header", !16}
!18 = !{!"elements", !16}
!19 = !{!17}
!20 = !{!18}
!21 = !{!"header i64", !1, i64 0}
!22 = !{!"header ptr", !1, i64 0}
!23 = !{!"array header", !21, i64 0, !21, i64 8, !22, i64 16}
!24 = !{!23, !21, i64 0}
!25 = !{!23, !21, i64 8}
!26 = !{!23, !22, i64 16}
!27 = !{!"element ptr", !1, i64 0}
!28 = !{!27, !27, i64 0}
!29 = !{i32 8, !"cf-protection-branch", i32 1}
!30 = !{i32 8, !"cf-protection-return", i32 1}
!31 = !{i32 8, !"branch-target-enforcement", i32 1}
!32 = !{i32 8, !"sign-return-address", i32 1}
!33 = !{i32 4, !"probe-stack", !"inline-asm"}
