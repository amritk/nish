%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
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
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %fs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x double], align 8
  %us.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x i8], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %9 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %8, i32 6)
  %10 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %16 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %17 = call i32 @sum(%struct.nish_array* %16)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  call void @nish_print(i8* %19)
  %20 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %21 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %20, i32 2)
  %22 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = call i8* @nish_str_from_i32(i32 %25)
  call void @nish_print(i8* %26)
  %27 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp eq i64 %29, 0
  br i1 %30, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %31 = sub i64 %29, 1
  store i64 %31, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %31
  %36 = load i32, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = icmp eq i64 %39, 0
  br i1 %40, label %pop.empty.1, label %pop.ok.1

pop.empty.1:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok.1:
  %41 = sub i64 %39, 1
  store i64 %41, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %44 = bitcast i8* %43 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 %41
  %46 = load i32, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = icmp ult i64 3, %49
  br i1 %50, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 3, i64 %49)
  unreachable

bounds.ok:
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = bitcast i8* %52 to i32*
  %54 = getelementptr inbounds i32, i32* %53, i64 3
  store i32 9, i32* %54, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %55 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = sub i64 %57, 1
  store i64 %58, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i32*
  %62 = getelementptr inbounds i32, i32* %61, i64 %58
  %63 = load i32, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %64 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %65 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %64, i32 5)
  %66 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = trunc i64 %68 to i32
  %70 = call i8* @nish_str_from_i32(i32 %69)
  %71 = call i8* @nish_str_concat(i8* %70, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %72 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = icmp ult i64 3, %74
  br i1 %75, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 3, i64 %74)
  unreachable

bounds.ok.1:
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = bitcast i8* %77 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 3
  %80 = load i32, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %81 = call i8* @nish_str_from_i32(i32 %80)
  %82 = call i8* @nish_str_concat(i8* %71, i8* %81)
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %84 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %87 = icmp ult i64 4, %86
  br i1 %87, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 4, i64 %86)
  unreachable

bounds.ok.2:
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %90 = bitcast i8* %89 to i32*
  %91 = getelementptr inbounds i32, i32* %90, i64 4
  %92 = load i32, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %93 = call i8* @nish_str_from_i32(i32 %92)
  %94 = call i8* @nish_str_concat(i8* %83, i8* %93)
  call void @nish_print(i8* %94)
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %e.addr, align 8
  %98 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %99 = call %struct.nish_array* @nish.grow$i32(%struct.nish_array* %98, i32 4)
  %100 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %103 = trunc i64 %102 to i32
  %104 = call i8* @nish_str_from_i32(i32 %103)
  %105 = call i8* @nish_str_concat(i8* %104, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %106 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %107 = call i32 @sum(%struct.nish_array* %106)
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %105, i8* %108)
  call void @nish_print(i8* %109)
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %112 = bitcast [1 x double]* %arr.data.1 to i8*
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %112, i8** %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %114 = bitcast i8* %112 to double*
  %115 = getelementptr inbounds double, double* %114, i64 0
  store double 0x3FF8000000000000, double* %115, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %fs.addr, align 8
  %116 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %117 = call %struct.nish_array* @nish.grow$f64(%struct.nish_array* %116, i32 3)
  %118 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = trunc i64 %120 to i32
  %122 = call i8* @nish_str_from_i32(i32 %121)
  %123 = call i8* @nish_str_concat(i8* %122, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %124 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 0
  %126 = load i64, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %127 = icmp ult i64 0, %126
  br i1 %127, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %126)
  unreachable

bounds.ok.3:
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %124, i64 0, i32 2
  %129 = load i8*, i8** %128, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %130 = bitcast i8* %129 to double*
  %131 = getelementptr inbounds double, double* %130, i64 0
  %132 = load double, double* %131, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %133 = call i8* @nish_str_from_f64(double %132)
  %134 = call i8* @nish_str_concat(i8* %123, i8* %133)
  %135 = call i8* @nish_str_concat(i8* %134, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %136 = load %struct.nish_array*, %struct.nish_array** %fs.addr, align 8
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %136, i64 0, i32 0
  %138 = load i64, i64* %137, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %139 = icmp ult i64 2, %138
  br i1 %139, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 2, i64 %138)
  unreachable

bounds.ok.4:
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %136, i64 0, i32 2
  %141 = load i8*, i8** %140, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %142 = bitcast i8* %141 to double*
  %143 = getelementptr inbounds double, double* %142, i64 2
  %144 = load double, double* %143, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %145 = call i8* @nish_str_from_f64(double %144)
  %146 = call i8* @nish_str_concat(i8* %135, i8* %145)
  call void @nish_print(i8* %146)
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %147, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %149 = bitcast [1 x i8]* %arr.data.2 to i8*
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %149, i8** %150, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %151 = bitcast i8* %149 to i8*
  %152 = getelementptr inbounds i8, i8* %151, i64 0
  store i8 255, i8* %152, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %us.addr, align 8
  %153 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %154 = call %struct.nish_array* @nish.grow$u8(%struct.nish_array* %153, i32 1000)
  %155 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %156 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %155, i64 0, i32 0
  %157 = load i64, i64* %156, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %158 = trunc i64 %157 to i32
  %159 = call i8* @nish_str_from_i32(i32 %158)
  %160 = call i8* @nish_str_concat(i8* %159, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %161 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 0
  %163 = load i64, i64* %162, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %164 = icmp ult i64 0, %163
  br i1 %164, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 0, i64 %163)
  unreachable

bounds.ok.5:
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %161, i64 0, i32 2
  %166 = load i8*, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = bitcast i8* %166 to i8*
  %168 = getelementptr inbounds i8, i8* %167, i64 0
  %169 = load i8, i8* %168, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %170 = zext i8 %169 to i64
  %171 = call i8* @nish_str_from_u64(i64 %170)
  %172 = call i8* @nish_str_concat(i8* %160, i8* %171)
  %173 = call i8* @nish_str_concat(i8* %172, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %174 = load %struct.nish_array*, %struct.nish_array** %us.addr, align 8
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 0
  %176 = load i64, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %177 = icmp ult i64 999, %176
  br i1 %177, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 999, i64 %176)
  unreachable

bounds.ok.6:
  %178 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 2
  %179 = load i8*, i8** %178, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %180 = bitcast i8* %179 to i8*
  %181 = getelementptr inbounds i8, i8* %180, i64 999
  %182 = load i8, i8* %181, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %183 = zext i8 %182 to i64
  %184 = call i8* @nish_str_from_u64(i64 %183)
  %185 = call i8* @nish_str_concat(i8* %173, i8* %184)
  call void @nish_print(i8* %185)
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
  %95 = load i8, i8* %94, align 1, !alias.scope !4, !noalias !3, !tbaa !18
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
  store i8 %95, i8* %104, align 1, !alias.scope !4, !noalias !3, !tbaa !18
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

!llvm.module.flags = !{!19, !20, !21, !22, !23}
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
!17 = !{!"element i8", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
