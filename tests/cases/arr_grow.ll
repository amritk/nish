%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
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

define internal noundef i32 @sum(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %s.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %s.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %s.addr, align 4
  %8 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %7, i32 3)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %3 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %12
  %15 = load i32, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %17, i32* %s.addr, align 4
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i32, i32* %s.addr, align 4
  ret i32 %21

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define void @nish_main() #0 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %fs.addr = alloca %struct.nish_array*, align 8
  %bs.addr = alloca %struct.nish_array*, align 8
  %us.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 3, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 3, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 12)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %4 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  store i32 1, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = getelementptr inbounds i32, i32* %6, i64 1
  store i32 2, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = getelementptr inbounds i32, i32* %6, i64 2
  store i32 3, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %1, %struct.nish_array** %xs.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %11 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %10, i32 6)
  %12 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %18 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %19 = call i32 @sum(%struct.nish_array* %18)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %17, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %23 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %22, i32 2)
  %24 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = trunc i64 %26 to i32
  %28 = call i8* @nish_str_from_i32(i32 %27)
  call void @nish_print(i8* %28)
  %29 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = icmp eq i64 %31, 0
  br i1 %32, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %33 = sub i64 %31, 1
  store i64 %33, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %33
  %38 = load i32, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %39 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = icmp eq i64 %41, 0
  br i1 %42, label %pop.empty.1, label %pop.ok.1

pop.empty.1:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok.1:
  %43 = sub i64 %41, 1
  store i64 %43, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %49 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = icmp ult i64 3, %51
  br i1 %52, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 3, i64 %51)
  unreachable

bounds.ok:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = bitcast i8* %54 to i32*
  %56 = getelementptr inbounds i32, i32* %55, i64 3
  store i32 9, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %57 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %60
  %65 = load i32, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %66 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %67 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %66, i32 5)
  %68 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = trunc i64 %70 to i32
  %72 = call i8* @nish_str_from_i32(i32 %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %74 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 0
  %76 = load i64, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %77 = icmp ult i64 3, %76
  br i1 %77, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 3, i64 %76)
  unreachable

bounds.ok.1:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %80 = bitcast i8* %79 to i32*
  %81 = getelementptr inbounds i32, i32* %80, i64 3
  %82 = load i32, i32* %81, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = call i8* @nish_str_from_i32(i32 %82)
  %84 = call i8* @nish_str_concat(i8* %73, i8* %83)
  %85 = call i8* @nish_str_concat(i8* %84, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %86 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = icmp ult i64 4, %88
  br i1 %89, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 4, i64 %88)
  unreachable

bounds.ok.2:
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %92 = bitcast i8* %91 to i32*
  %93 = getelementptr inbounds i32, i32* %92, i64 4
  %94 = load i32, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %95 = call i8* @nish_str_from_i32(i32 %94)
  %96 = call i8* @nish_str_concat(i8* %85, i8* %95)
  call void @nish_print(i8* %96)
  %97 = call i8* @nish_alloc_struct(i64 24)
  %98 = bitcast i8* %97 to %struct.nish_array*
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  store i64 0, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 1
  store i64 0, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 2
  store i8* null, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %98, %struct.nish_array** %e.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %103 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %102, i32 4)
  %104 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 0
  %106 = load i64, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = trunc i64 %106 to i32
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %110 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %111 = call i32 @sum(%struct.nish_array* %110)
  %112 = call i8* @nish_str_from_i32(i32 %111)
  %113 = call i8* @nish_str_concat(i8* %109, i8* %112)
  call void @nish_print(i8* %113)
  %114 = call i8* @nish_alloc_struct(i64 24)
  %115 = bitcast i8* %114 to %struct.nish_array*
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 0
  store i64 1, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 1
  store i64 1, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %118 = call i8* @nish_alloc_struct(i64 8)
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %115, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %120 = bitcast i8* %118 to double*
  %121 = getelementptr inbounds double, double* %120, i64 0
  store double 0x3FF8000000000000, double* %121, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %115, %struct.nish_array** %fs.addr, align 8
  %122 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %123 = call %struct.nish_array* @nish.grow$f64(%struct.nish_array* %122, i32 3)
  %124 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  %126 = load i64, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %127 = trunc i64 %126 to i32
  %128 = call i8* @nish_str_from_i32(i32 %127)
  %129 = call i8* @nish_str_concat(i8* %128, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %130 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 0
  %132 = load i64, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = icmp ult i64 0, %132
  br i1 %133, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %132)
  unreachable

bounds.ok.3:
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 2
  %135 = load i8*, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %136 = bitcast i8* %135 to double*
  %137 = getelementptr inbounds double, double* %136, i64 0
  %138 = load double, double* %137, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %139 = call i8* @nish_str_from_f64(double %138)
  %140 = call i8* @nish_str_concat(i8* %129, i8* %139)
  %141 = call i8* @nish_str_concat(i8* %140, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %142 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 0
  %144 = load i64, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %145 = icmp ult i64 2, %144
  br i1 %145, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 2, i64 %144)
  unreachable

bounds.ok.4:
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 2
  %147 = load i8*, i8** %146, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %148 = bitcast i8* %147 to double*
  %149 = getelementptr inbounds double, double* %148, i64 2
  %150 = load double, double* %149, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %151 = call i8* @nish_str_from_f64(double %150)
  %152 = call i8* @nish_str_concat(i8* %141, i8* %151)
  call void @nish_print(i8* %152)
  %153 = call i8* @nish_alloc_struct(i64 24)
  %154 = bitcast i8* %153 to %struct.nish_array*
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 0
  store i64 1, i64* %155, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 1
  store i64 1, i64* %156, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %157 = call i8* @nish_alloc_struct(i64 1)
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %154, i64 0, i32 2
  store i8* %157, i8** %158, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %159 = bitcast i8* %157 to i8*
  %160 = getelementptr inbounds i8, i8* %159, i64 0
  %161 = zext i1 true to i8
  store i8 %161, i8* %160, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %154, %struct.nish_array** %bs.addr, align 8
  %162 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %163 = call %struct.nish_array* @nish.grow$bool(%struct.nish_array* %162, i32 2)
  %164 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %164, i64 0, i32 0
  %166 = load i64, i64* %165, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %167 = trunc i64 %166 to i32
  %168 = call i8* @nish_str_from_i32(i32 %167)
  %169 = call i8* @nish_str_concat(i8* %168, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %170 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %170, i64 0, i32 0
  %172 = load i64, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %173 = icmp ult i64 0, %172
  br i1 %173, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 0, i64 %172)
  unreachable

bounds.ok.5:
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %170, i64 0, i32 2
  %175 = load i8*, i8** %174, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %176 = bitcast i8* %175 to i8*
  %177 = getelementptr inbounds i8, i8* %176, i64 0
  %178 = load i8, i8* %177, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %179 = trunc i8 %178 to i1
  %180 = select i1 %179, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %181 = call i8* @nish_str_concat(i8* %169, i8* %180)
  %182 = call i8* @nish_str_concat(i8* %181, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %183 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 0
  %185 = load i64, i64* %184, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %186 = icmp ult i64 1, %185
  br i1 %186, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 1, i64 %185)
  unreachable

bounds.ok.6:
  %187 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 2
  %188 = load i8*, i8** %187, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %189 = bitcast i8* %188 to i8*
  %190 = getelementptr inbounds i8, i8* %189, i64 1
  %191 = load i8, i8* %190, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %192 = trunc i8 %191 to i1
  %193 = select i1 %192, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %194 = call i8* @nish_str_concat(i8* %182, i8* %193)
  call void @nish_print(i8* %194)
  %195 = call i8* @nish_alloc_struct(i64 24)
  %196 = bitcast i8* %195 to %struct.nish_array*
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 0
  store i64 1, i64* %197, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 1
  store i64 1, i64* %198, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %199 = call i8* @nish_alloc_struct(i64 1)
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %196, i64 0, i32 2
  store i8* %199, i8** %200, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %201 = bitcast i8* %199 to i8*
  %202 = getelementptr inbounds i8, i8* %201, i64 0
  store i8 255, i8* %202, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %196, %struct.nish_array** %us.addr, align 8
  %203 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %204 = call %struct.nish_array* @nish.grow$u8(%struct.nish_array* %203, i32 1000)
  %205 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %205, i64 0, i32 0
  %207 = load i64, i64* %206, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %208 = trunc i64 %207 to i32
  %209 = call i8* @nish_str_from_i32(i32 %208)
  %210 = call i8* @nish_str_concat(i8* %209, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %211 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %212 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %211, i64 0, i32 0
  %213 = load i64, i64* %212, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %214 = icmp ult i64 0, %213
  br i1 %214, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 0, i64 %213)
  unreachable

bounds.ok.7:
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %211, i64 0, i32 2
  %216 = load i8*, i8** %215, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %217 = bitcast i8* %216 to i8*
  %218 = getelementptr inbounds i8, i8* %217, i64 0
  %219 = load i8, i8* %218, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  %220 = zext i8 %219 to i64
  %221 = call i8* @nish_str_from_u64(i64 %220)
  %222 = call i8* @nish_str_concat(i8* %210, i8* %221)
  %223 = call i8* @nish_str_concat(i8* %222, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %224 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %225 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %224, i64 0, i32 0
  %226 = load i64, i64* %225, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %227 = icmp ult i64 999, %226
  br i1 %227, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 999, i64 %226)
  unreachable

bounds.ok.8:
  %228 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %224, i64 0, i32 2
  %229 = load i8*, i8** %228, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %230 = bitcast i8* %229 to i8*
  %231 = getelementptr inbounds i8, i8* %230, i64 999
  %232 = load i8, i8* %231, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  %233 = zext i8 %232 to i64
  %234 = call i8* @nish_str_from_u64(i64 %233)
  %235 = call i8* @nish_str_concat(i8* %223, i8* %234)
  call void @nish_print(i8* %235)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.grow$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %n) #0 {
entry:
  %len.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fresh.addr = alloca %struct.nish_array*, align 8
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %len.addr, align 4
  %3 = load i32, i32* %len.addr, align 4
  %4 = icmp sgt i32 %n, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %len.addr, align 4
  %6 = sub nsw i32 %n, %5
  store i32 %6, i32* %k.addr, align 4
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = add nsw i64 %12, %10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = icmp ult i64 %15, %13
  br i1 %16, label %grow.move, label %grow.fill

grow.move:
  %17 = mul nuw nsw i64 %13, 4
  %18 = call i8* @nish_alloc_struct(i64 %17)
  %19 = mul nuw nsw i64 %12, 4
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %18, i8* %21, i64 %19, i1 false), !alias.scope !4, !noalias !3
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %18, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %13, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %grow.fill

grow.fill:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %12
  %28 = bitcast i32* %27 to i8*
  %29 = mul nuw nsw i64 %10, 4
  call void @llvm.memset.p0i8.i64(i8* %28, i8 0, i64 %29, i1 false), !alias.scope !4, !noalias !3
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %13, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %32, %struct.nish_array** %fresh.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %36 = load i32, i32* %k.addr, align 4
  %37 = load i32, i32* %j.addr, align 4
  %38 = icmp slt i32 %37, %36
  br i1 %38, label %append.check, label %append.slow

append.check:
  %39 = sub nsw i32 %36, 1
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %37)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %39)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  %46 = or i1 %42, %45
  br i1 %46, label %append.slow, label %append.range

append.range:
  %47 = sext i32 %41 to i64
  %48 = sext i32 %44 to i64
  %49 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %50 = icmp slt i64 %47, 0
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = icmp uge i64 %48, %52
  %54 = or i1 %50, %53
  br i1 %54, label %append.slow, label %append.room

append.room:
  %55 = sext i32 %36 to i64
  %56 = sext i32 %37 to i64
  %57 = sub nsw i64 %55, %56
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = add i64 %59, %57
  %61 = icmp ugt i64 %60, 2147483647
  %62 = mul nuw nsw i64 %57, 4
  br i1 %61, label %append.slow, label %append.cap

append.cap:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %64 = load i64, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %65 = icmp ult i64 %64, %60
  br i1 %65, label %append.empty, label %append.copy

append.empty:
  %66 = icmp eq i64 %59, 0
  br i1 %66, label %append.exact, label %append.grow

append.exact:
  %67 = call i8* @nish_alloc_struct(i64 %62)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %60, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %append.copy

append.grow:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %xs, i64 4)
  br label %append.cap

append.copy:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i32*
  %74 = getelementptr inbounds i32, i32* %73, i64 %59
  %75 = bitcast i32* %74 to i8*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = bitcast i8* %77 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %47
  %80 = bitcast i32* %79 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %75, i8* %80, i64 %62, i1 false), !alias.scope !4, !noalias !3
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %60, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %82 = load i32, i32* %j.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %84 = load i32, i32* %j.addr, align 4
  %85 = load i32, i32* %k.addr, align 4
  %86 = icmp slt i32 %84, %85
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %for.cond ], [ %86, %land.rhs.1 ]
  br i1 %87, label %land.rhs, label %land.end

land.rhs:
  %88 = load i32, i32* %j.addr, align 4
  %89 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = trunc i64 %91 to i32
  %93 = icmp slt i32 %88, %92
  br label %land.end

land.end:
  %94 = phi i1 [ false, %land.end.1 ], [ %93, %land.rhs ]
  br i1 %94, label %for.body, label %for.end

for.body:
  %95 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %96 = load i32, i32* %j.addr, align 4
  %97 = sext i32 %96 to i64
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = bitcast i8* %99 to i32*
  %101 = getelementptr inbounds i32, i32* %100, i64 %97
  %102 = load i32, i32* %101, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %104 = load i64, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %106 = load i64, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %107 = icmp eq i64 %104, %106
  br i1 %107, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 4)
  br label %push.store

push.store:
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %109 = load i8*, i8** %108, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %110 = bitcast i8* %109 to i32*
  %111 = getelementptr inbounds i32, i32* %110, i64 %104
  store i32 %102, i32* %111, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %112 = add i64 %104, 1
  store i64 %112, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = trunc i64 %112 to i32
  br label %for.inc

for.inc:
  %114 = load i32, i32* %j.addr, align 4
  %115 = add nsw i32 %114, 1
  store i32 %115, i32* %j.addr, align 4
  br label %for.cond

for.end:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.grow$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %n) #0 {
entry:
  %len.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fresh.addr = alloca %struct.nish_array*, align 8
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %len.addr, align 4
  %3 = load i32, i32* %len.addr, align 4
  %4 = icmp sgt i32 %n, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %len.addr, align 4
  %6 = sub nsw i32 %n, %5
  store i32 %6, i32* %k.addr, align 4
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = add nsw i64 %12, %10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = icmp ult i64 %15, %13
  br i1 %16, label %grow.move, label %grow.fill

grow.move:
  %17 = mul nuw nsw i64 %13, 8
  %18 = call i8* @nish_alloc_struct(i64 %17)
  %19 = mul nuw nsw i64 %12, 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %18, i8* %21, i64 %19, i1 false), !alias.scope !4, !noalias !3
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %18, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %13, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %grow.fill

grow.fill:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to double*
  %27 = getelementptr inbounds double, double* %26, i64 %12
  %28 = bitcast double* %27 to i8*
  %29 = mul nuw nsw i64 %10, 8
  call void @llvm.memset.p0i8.i64(i8* %28, i8 0, i64 %29, i1 false), !alias.scope !4, !noalias !3
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %13, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %32, %struct.nish_array** %fresh.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %36 = load i32, i32* %k.addr, align 4
  %37 = load i32, i32* %j.addr, align 4
  %38 = icmp slt i32 %37, %36
  br i1 %38, label %append.check, label %append.slow

append.check:
  %39 = sub nsw i32 %36, 1
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %37)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %39)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  %46 = or i1 %42, %45
  br i1 %46, label %append.slow, label %append.range

append.range:
  %47 = sext i32 %41 to i64
  %48 = sext i32 %44 to i64
  %49 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %50 = icmp slt i64 %47, 0
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = icmp uge i64 %48, %52
  %54 = or i1 %50, %53
  br i1 %54, label %append.slow, label %append.room

append.room:
  %55 = sext i32 %36 to i64
  %56 = sext i32 %37 to i64
  %57 = sub nsw i64 %55, %56
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = add i64 %59, %57
  %61 = icmp ugt i64 %60, 2147483647
  %62 = mul nuw nsw i64 %57, 8
  br i1 %61, label %append.slow, label %append.cap

append.cap:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %64 = load i64, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %65 = icmp ult i64 %64, %60
  br i1 %65, label %append.empty, label %append.copy

append.empty:
  %66 = icmp eq i64 %59, 0
  br i1 %66, label %append.exact, label %append.grow

append.exact:
  %67 = call i8* @nish_alloc_struct(i64 %62)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %60, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %append.copy

append.grow:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %xs, i64 8)
  br label %append.cap

append.copy:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to double*
  %74 = getelementptr inbounds double, double* %73, i64 %59
  %75 = bitcast double* %74 to i8*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = bitcast i8* %77 to double*
  %79 = getelementptr inbounds double, double* %78, i64 %47
  %80 = bitcast double* %79 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %75, i8* %80, i64 %62, i1 false), !alias.scope !4, !noalias !3
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %60, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %82 = load i32, i32* %j.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %84 = load i32, i32* %j.addr, align 4
  %85 = load i32, i32* %k.addr, align 4
  %86 = icmp slt i32 %84, %85
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %for.cond ], [ %86, %land.rhs.1 ]
  br i1 %87, label %land.rhs, label %land.end

land.rhs:
  %88 = load i32, i32* %j.addr, align 4
  %89 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = trunc i64 %91 to i32
  %93 = icmp slt i32 %88, %92
  br label %land.end

land.end:
  %94 = phi i1 [ false, %land.end.1 ], [ %93, %land.rhs ]
  br i1 %94, label %for.body, label %for.end

for.body:
  %95 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %96 = load i32, i32* %j.addr, align 4
  %97 = sext i32 %96 to i64
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %100 = bitcast i8* %99 to double*
  %101 = getelementptr inbounds double, double* %100, i64 %97
  %102 = load double, double* %101, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %104 = load i64, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %106 = load i64, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %107 = icmp eq i64 %104, %106
  br i1 %107, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 8)
  br label %push.store

push.store:
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %109 = load i8*, i8** %108, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %110 = bitcast i8* %109 to double*
  %111 = getelementptr inbounds double, double* %110, i64 %104
  store double %102, double* %111, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %112 = add i64 %104, 1
  store i64 %112, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = trunc i64 %112 to i32
  br label %for.inc

for.inc:
  %114 = load i32, i32* %j.addr, align 4
  %115 = add nsw i32 %114, 1
  store i32 %115, i32* %j.addr, align 4
  br label %for.cond

for.end:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.grow$bool(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %n) #0 {
entry:
  %len.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fresh.addr = alloca %struct.nish_array*, align 8
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %len.addr, align 4
  %3 = load i32, i32* %len.addr, align 4
  %4 = icmp sgt i32 %n, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %len.addr, align 4
  %6 = sub nsw i32 %n, %5
  store i32 %6, i32* %k.addr, align 4
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = add nsw i64 %12, %10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = icmp ult i64 %15, %13
  br i1 %16, label %grow.move, label %grow.fill

grow.move:
  %17 = call i8* @nish_alloc_struct(i64 %13)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %17, i8* %19, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %17, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %13, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %grow.fill

grow.fill:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %12
  call void @llvm.memset.p0i8.i64(i8* %25, i8 0, i64 %10, i1 false), !alias.scope !4, !noalias !3
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %13, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %28, %struct.nish_array** %fresh.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %32 = load i32, i32* %k.addr, align 4
  %33 = load i32, i32* %j.addr, align 4
  %34 = icmp slt i32 %33, %32
  br i1 %34, label %append.check, label %append.slow

append.check:
  %35 = sub nsw i32 %32, 1
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %33)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %35)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = or i1 %38, %41
  br i1 %42, label %append.slow, label %append.range

append.range:
  %43 = sext i32 %37 to i64
  %44 = sext i32 %40 to i64
  %45 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %46 = icmp slt i64 %43, 0
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = icmp uge i64 %44, %48
  %50 = or i1 %46, %49
  br i1 %50, label %append.slow, label %append.room

append.room:
  %51 = sext i32 %32 to i64
  %52 = sext i32 %33 to i64
  %53 = sub nsw i64 %51, %52
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = add i64 %55, %53
  %57 = icmp ugt i64 %56, 2147483647
  br i1 %57, label %append.slow, label %append.cap

append.cap:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %60 = icmp ult i64 %59, %56
  br i1 %60, label %append.empty, label %append.copy

append.empty:
  %61 = icmp eq i64 %55, 0
  br i1 %61, label %append.exact, label %append.grow

append.exact:
  %62 = call i8* @nish_alloc_struct(i64 %53)
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %62, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %56, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %append.copy

append.grow:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %59, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %append.cap

append.copy:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %68 = bitcast i8* %67 to i8*
  %69 = getelementptr inbounds i8, i8* %68, i64 %55
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %71 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 %43
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %69, i8* %73, i64 %53, i1 false), !alias.scope !4, !noalias !3
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %56, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %75 = load i32, i32* %j.addr, align 4
  %76 = icmp sge i32 %75, 0
  br i1 %76, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %77 = load i32, i32* %j.addr, align 4
  %78 = load i32, i32* %k.addr, align 4
  %79 = icmp slt i32 %77, %78
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %for.cond ], [ %79, %land.rhs.1 ]
  br i1 %80, label %land.rhs, label %land.end

land.rhs:
  %81 = load i32, i32* %j.addr, align 4
  %82 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %84 = load i64, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = trunc i64 %84 to i32
  %86 = icmp slt i32 %81, %85
  br label %land.end

land.end:
  %87 = phi i1 [ false, %land.end.1 ], [ %86, %land.rhs ]
  br i1 %87, label %for.body, label %for.end

for.body:
  %88 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %89 = load i32, i32* %j.addr, align 4
  %90 = sext i32 %89 to i64
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %93 = bitcast i8* %92 to i8*
  %94 = getelementptr inbounds i8, i8* %93, i64 %90
  %95 = load i8, i8* %94, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %96 = trunc i8 %95 to i1
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %101 = icmp eq i64 %98, %100
  br i1 %101, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %push.store

push.store:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %104 = bitcast i8* %103 to i8*
  %105 = getelementptr inbounds i8, i8* %104, i64 %98
  %106 = zext i1 %96 to i8
  store i8 %106, i8* %105, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %107 = add i64 %98, 1
  store i64 %107, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %108 = trunc i64 %107 to i32
  br label %for.inc

for.inc:
  %109 = load i32, i32* %j.addr, align 4
  %110 = add nsw i32 %109, 1
  store i32 %110, i32* %j.addr, align 4
  br label %for.cond

for.end:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.grow$u8(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %n) #0 {
entry:
  %len.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fresh.addr = alloca %struct.nish_array*, align 8
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %len.addr, align 4
  %3 = load i32, i32* %len.addr, align 4
  %4 = icmp sgt i32 %n, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %len.addr, align 4
  %6 = sub nsw i32 %n, %5
  store i32 %6, i32* %k.addr, align 4
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = add nsw i64 %12, %10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = icmp ult i64 %15, %13
  br i1 %16, label %grow.move, label %grow.fill

grow.move:
  %17 = call i8* @nish_alloc_struct(i64 %13)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %17, i8* %19, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %17, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %13, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %grow.fill

grow.fill:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %12
  call void @llvm.memset.p0i8.i64(i8* %25, i8 0, i64 %10, i1 false), !alias.scope !4, !noalias !3
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %13, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %28, %struct.nish_array** %fresh.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %32 = load i32, i32* %k.addr, align 4
  %33 = load i32, i32* %j.addr, align 4
  %34 = icmp slt i32 %33, %32
  br i1 %34, label %append.check, label %append.slow

append.check:
  %35 = sub nsw i32 %32, 1
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %33)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %35)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = or i1 %38, %41
  br i1 %42, label %append.slow, label %append.range

append.range:
  %43 = sext i32 %37 to i64
  %44 = sext i32 %40 to i64
  %45 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %46 = icmp slt i64 %43, 0
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = icmp uge i64 %44, %48
  %50 = or i1 %46, %49
  br i1 %50, label %append.slow, label %append.room

append.room:
  %51 = sext i32 %32 to i64
  %52 = sext i32 %33 to i64
  %53 = sub nsw i64 %51, %52
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = add i64 %55, %53
  %57 = icmp ugt i64 %56, 2147483647
  br i1 %57, label %append.slow, label %append.cap

append.cap:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %60 = icmp ult i64 %59, %56
  br i1 %60, label %append.empty, label %append.copy

append.empty:
  %61 = icmp eq i64 %55, 0
  br i1 %61, label %append.exact, label %append.grow

append.exact:
  %62 = call i8* @nish_alloc_struct(i64 %53)
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %62, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %56, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  br label %append.copy

append.grow:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %59, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %append.cap

append.copy:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %68 = bitcast i8* %67 to i8*
  %69 = getelementptr inbounds i8, i8* %68, i64 %55
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %71 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 %43
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %69, i8* %73, i64 %53, i1 false), !alias.scope !4, !noalias !3
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %56, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %75 = load i32, i32* %j.addr, align 4
  %76 = icmp sge i32 %75, 0
  br i1 %76, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %77 = load i32, i32* %j.addr, align 4
  %78 = load i32, i32* %k.addr, align 4
  %79 = icmp slt i32 %77, %78
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %for.cond ], [ %79, %land.rhs.1 ]
  br i1 %80, label %land.rhs, label %land.end

land.rhs:
  %81 = load i32, i32* %j.addr, align 4
  %82 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %84 = load i64, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = trunc i64 %84 to i32
  %86 = icmp slt i32 %81, %85
  br label %land.end

land.end:
  %87 = phi i1 [ false, %land.end.1 ], [ %86, %land.rhs ]
  br i1 %87, label %for.body, label %for.end

for.body:
  %88 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %89 = load i32, i32* %j.addr, align 4
  %90 = sext i32 %89 to i64
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %93 = bitcast i8* %92 to i8*
  %94 = getelementptr inbounds i8, i8* %93, i64 %90
  %95 = load i8, i8* %94, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %97 = load i64, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %99 = load i64, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %100 = icmp eq i64 %97, %99
  br i1 %100, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %push.store

push.store:
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = bitcast i8* %102 to i8*
  %104 = getelementptr inbounds i8, i8* %103, i64 %97
  store i8 %95, i8* %104, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  %105 = add i64 %97, 1
  store i64 %105, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = trunc i64 %105 to i32
  br label %for.inc

for.inc:
  %107 = load i32, i32* %j.addr, align 4
  %108 = add nsw i32 %107, 1
  store i32 %108, i32* %j.addr, align 4
  br label %for.cond

for.end:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret %struct.nish_array* %xs
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!22, !23, !24, !25, !26}
!0 = !{!"nish array"}
!1 = !{!"header", !0}
!2 = !{!"elements", !0}
!3 = !{!1}
!4 = !{!2}
!5 = !{!"nish TBAA"}
!6 = !{!"omnipotent char", !5, i64 0}
!7 = !{!"header i64", !6, i64 0}
!8 = !{!"header ptr", !6, i64 0}
!9 = !{!"array header", !7, i64 0, !7, i64 8, !8, i64 16}
!10 = !{!9, !7, i64 0}
!11 = !{!9, !8, i64 16}
!12 = !{!"element i32", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element double", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element i1", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i8 0, i8 2}
!20 = !{!"element i8", !6, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
