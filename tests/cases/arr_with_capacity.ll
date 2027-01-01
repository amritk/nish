%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define void @nish_main() #0 {
entry:
  %none.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %zs.addr = alloca %struct.nish_array*, align 8
  %small.addr = alloca %struct.nish_array*, align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %none.addr, align 8
  %3 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %4 = call %struct.nish_array* @nish.withCapacity$f64(%struct.nish_array* %3, i32 8)
  store %struct.nish_array* %4, %struct.nish_array** %ys.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, 8
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %8 = load i32, i32* %i.addr, align 4
  %9 = sitofp i32 %8 to double
  %10 = fadd double %9, 0x3FE0000000000000
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to double*
  %19 = getelementptr inbounds double, double* %18, i64 %12
  store double %10, double* %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = trunc i64 %26 to i32
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %30 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to double*
  %37 = getelementptr inbounds double, double* %36, i64 0
  %38 = load double, double* %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %29, i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %42 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = icmp ult i64 7, %44
  br i1 %45, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 7, i64 %44)
  unreachable

bounds.ok.1:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %47 to double*
  %49 = getelementptr inbounds double, double* %48, i64 7
  %50 = load double, double* %49, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %51 = call i8* @nish_str_from_f64(double %50)
  %52 = call i8* @nish_str_concat(i8* %41, i8* %51)
  call void @nish_print(i8* %52)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = bitcast [3 x i32]* %arr.data to i8*
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %57 = bitcast i8* %55 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 0
  store i32 4, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %59 = getelementptr inbounds i32, i32* %57, i64 1
  store i32 5, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %60 = getelementptr inbounds i32, i32* %57, i64 2
  store i32 6, i32* %60, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %xs.addr, align 8
  %61 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %62 = call %struct.nish_array* @nish.withCapacity$i32(%struct.nish_array* %61, i32 10)
  store %struct.nish_array* %62, %struct.nish_array** %zs.addr, align 8
  %63 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %68 = icmp eq i64 %65, %67
  br i1 %68, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %63, i64 4)
  br label %push.store.1

push.store.1:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %65
  store i32 7, i32* %72, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %73 = add i64 %65, 1
  store i64 %73, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = trunc i64 %73 to i32
  %75 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = icmp ult i64 0, %77
  br i1 %78, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %77)
  unreachable

bounds.ok.2:
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %80 to i32*
  %82 = getelementptr inbounds i32, i32* %81, i64 0
  store i32 1, i32* %82, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %83 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = trunc i64 %85 to i32
  %87 = call i8* @nish_str_from_i32(i32 %86)
  %88 = call i8* @nish_str_concat(i8* %87, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %89 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %92 = bitcast i8* %91 to i32*
  %93 = getelementptr inbounds i32, i32* %92, i64 0
  %94 = load i32, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %95 = call i8* @nish_str_from_i32(i32 %94)
  %96 = call i8* @nish_str_concat(i8* %88, i8* %95)
  %97 = call i8* @nish_str_concat(i8* %96, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %98 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = icmp ult i64 3, %100
  br i1 %101, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 3, i64 %100)
  unreachable

bounds.ok.3:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %103 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 3
  %106 = load i32, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %107 = call i8* @nish_str_from_i32(i32 %106)
  %108 = call i8* @nish_str_concat(i8* %97, i8* %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %110 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %110, i64 0, i32 0
  %112 = load i64, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = trunc i64 %112 to i32
  %114 = call i8* @nish_str_from_i32(i32 %113)
  %115 = call i8* @nish_str_concat(i8* %109, i8* %114)
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %117 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 0
  %119 = load i64, i64* %118, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %120 = icmp ult i64 0, %119
  br i1 %120, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %119)
  unreachable

bounds.ok.4:
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 2
  %122 = load i8*, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %123 = bitcast i8* %122 to i32*
  %124 = getelementptr inbounds i32, i32* %123, i64 0
  %125 = load i32, i32* %124, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %126 = call i8* @nish_str_from_i32(i32 %125)
  %127 = call i8* @nish_str_concat(i8* %116, i8* %126)
  call void @nish_print(i8* %127)
  %128 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %129 = call %struct.nish_array* @nish.withCapacity$i32(%struct.nish_array* %128, i32 1)
  store %struct.nish_array* %129, %struct.nish_array** %small.addr, align 8
  %130 = load %struct.nish_array*, %struct.nish_array** %small.addr, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 0
  %132 = load i64, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = trunc i64 %132 to i32
  %134 = call i8* @nish_str_from_i32(i32 %133)
  %135 = call i8* @nish_str_concat(i8* %134, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %136 = load %struct.nish_array*, %struct.nish_array** %small.addr, align 8
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %136, i64 0, i32 0
  %138 = load i64, i64* %137, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %139 = icmp ult i64 2, %138
  br i1 %139, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 2, i64 %138)
  unreachable

bounds.ok.5:
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %136, i64 0, i32 2
  %141 = load i8*, i8** %140, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %142 = bitcast i8* %141 to i32*
  %143 = getelementptr inbounds i32, i32* %142, i64 2
  %144 = load i32, i32* %143, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %145 = call i8* @nish_str_from_i32(i32 %144)
  %146 = call i8* @nish_str_concat(i8* %135, i8* %145)
  call void @nish_print(i8* %146)
  %147 = load %struct.nish_array*, %struct.nish_array** %none.addr, align 8
  %148 = call %struct.nish_array* @nish.withCapacity$f64(%struct.nish_array* %147, i32 0)
  store %struct.nish_array* %148, %struct.nish_array** %empty.addr, align 8
  %149 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 0
  %151 = load i64, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %152 = trunc i64 %151 to i32
  %153 = call i8* @nish_str_from_i32(i32 %152)
  call void @nish_print(i8* %153)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.withCapacity$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %_n) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %len.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = sext i32 %_n to i64
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = icmp sgt i64 %4, %6
  %8 = select i1 %7, i64 %4, i64 %6
  %9 = icmp eq i64 %8, 0
  %10 = mul nuw nsw i64 %8, 8
  br i1 %9, label %reserve.done, label %reserve.alloc

reserve.alloc:
  %11 = call i8* @nish_alloc_struct(i64 %10)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 %8, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %reserve.done

reserve.done:
  %13 = phi i8* [ null, %entry ], [ %11, %reserve.alloc ]
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = trunc i64 %16 to i32
  store i32 %17, i32* %len.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %18 = load i32, i32* %len.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = icmp slt i32 %19, %18
  br i1 %20, label %append.check, label %append.slow

append.check:
  %21 = sub nsw i32 %18, 1
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %19)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %21)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  %28 = or i1 %24, %27
  br i1 %28, label %append.slow, label %append.range

append.range:
  %29 = sext i32 %23 to i64
  %30 = sext i32 %26 to i64
  %31 = icmp slt i64 %29, 0
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = icmp uge i64 %30, %33
  %35 = or i1 %31, %34
  br i1 %35, label %append.slow, label %append.room

append.room:
  %36 = sext i32 %18 to i64
  %37 = sext i32 %19 to i64
  %38 = sub nsw i64 %36, %37
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = add i64 %41, %38
  %43 = icmp ugt i64 %42, 2147483647
  %44 = mul nuw nsw i64 %38, 8
  br i1 %43, label %append.slow, label %append.cap

append.cap:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = icmp ult i64 %46, %42
  br i1 %47, label %append.empty, label %append.copy

append.empty:
  %48 = icmp eq i64 %41, 0
  br i1 %48, label %append.exact, label %append.grow

append.exact:
  %49 = call i8* @nish_alloc_struct(i64 %44)
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* %49, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 %42, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 %46, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %39, i64 8)
  br label %append.cap

append.copy:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %54 to double*
  %56 = getelementptr inbounds double, double* %55, i64 %41
  %57 = bitcast double* %56 to i8*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to double*
  %61 = getelementptr inbounds double, double* %60, i64 %29
  %62 = bitcast double* %61 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %57, i8* %62, i64 %44, i1 false), !alias.scope !4, !noalias !3
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 %42, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %64 = load i32, i32* %i.addr, align 4
  %65 = icmp sge i32 %64, 0
  br i1 %65, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %66 = load i32, i32* %i.addr, align 4
  %67 = load i32, i32* %len.addr, align 4
  %68 = icmp slt i32 %66, %67
  br label %land.end.1

land.end.1:
  %69 = phi i1 [ false, %for.cond ], [ %68, %land.rhs.1 ]
  br i1 %69, label %land.rhs, label %land.end

land.rhs:
  %70 = load i32, i32* %i.addr, align 4
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = trunc i64 %72 to i32
  %74 = icmp slt i32 %70, %73
  br label %land.end

land.end:
  %75 = phi i1 [ false, %land.end.1 ], [ %74, %land.rhs ]
  br i1 %75, label %for.body, label %for.end

for.body:
  %76 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %77 = load i32, i32* %i.addr, align 4
  %78 = sext i32 %77 to i64
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %80 to double*
  %82 = getelementptr inbounds double, double* %81, i64 %78
  %83 = load double, double* %82, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 1
  %87 = load i64, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %88 = icmp eq i64 %85, %87
  br i1 %88, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %76, i64 8)
  br label %push.store

push.store:
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %91 = bitcast i8* %90 to double*
  %92 = getelementptr inbounds double, double* %91, i64 %85
  store double %83, double* %92, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %93 = add i64 %85, 1
  store i64 %93, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = trunc i64 %93 to i32
  br label %for.inc

for.inc:
  %95 = load i32, i32* %i.addr, align 4
  %96 = add nsw i32 %95, 1
  store i32 %96, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %97 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %97
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.withCapacity$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %_n) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %len.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = sext i32 %_n to i64
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = icmp sgt i64 %4, %6
  %8 = select i1 %7, i64 %4, i64 %6
  %9 = icmp eq i64 %8, 0
  %10 = mul nuw nsw i64 %8, 4
  br i1 %9, label %reserve.done, label %reserve.alloc

reserve.alloc:
  %11 = call i8* @nish_alloc_struct(i64 %10)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 %8, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %reserve.done

reserve.done:
  %13 = phi i8* [ null, %entry ], [ %11, %reserve.alloc ]
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = trunc i64 %16 to i32
  store i32 %17, i32* %len.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %18 = load i32, i32* %len.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = icmp slt i32 %19, %18
  br i1 %20, label %append.check, label %append.slow

append.check:
  %21 = sub nsw i32 %18, 1
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %19)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %21)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  %28 = or i1 %24, %27
  br i1 %28, label %append.slow, label %append.range

append.range:
  %29 = sext i32 %23 to i64
  %30 = sext i32 %26 to i64
  %31 = icmp slt i64 %29, 0
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = icmp uge i64 %30, %33
  %35 = or i1 %31, %34
  br i1 %35, label %append.slow, label %append.room

append.room:
  %36 = sext i32 %18 to i64
  %37 = sext i32 %19 to i64
  %38 = sub nsw i64 %36, %37
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = add i64 %41, %38
  %43 = icmp ugt i64 %42, 2147483647
  %44 = mul nuw nsw i64 %38, 4
  br i1 %43, label %append.slow, label %append.cap

append.cap:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = icmp ult i64 %46, %42
  br i1 %47, label %append.empty, label %append.copy

append.empty:
  %48 = icmp eq i64 %41, 0
  br i1 %48, label %append.exact, label %append.grow

append.exact:
  %49 = call i8* @nish_alloc_struct(i64 %44)
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  store i8* %49, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  store i64 %42, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 %46, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %39, i64 4)
  br label %append.cap

append.copy:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %54 to i32*
  %56 = getelementptr inbounds i32, i32* %55, i64 %41
  %57 = bitcast i32* %56 to i8*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %60 = bitcast i8* %59 to i32*
  %61 = getelementptr inbounds i32, i32* %60, i64 %29
  %62 = bitcast i32* %61 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %57, i8* %62, i64 %44, i1 false), !alias.scope !4, !noalias !3
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  store i64 %42, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %64 = load i32, i32* %i.addr, align 4
  %65 = icmp sge i32 %64, 0
  br i1 %65, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %66 = load i32, i32* %i.addr, align 4
  %67 = load i32, i32* %len.addr, align 4
  %68 = icmp slt i32 %66, %67
  br label %land.end.1

land.end.1:
  %69 = phi i1 [ false, %for.cond ], [ %68, %land.rhs.1 ]
  br i1 %69, label %land.rhs, label %land.end

land.rhs:
  %70 = load i32, i32* %i.addr, align 4
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = trunc i64 %72 to i32
  %74 = icmp slt i32 %70, %73
  br label %land.end

land.end:
  %75 = phi i1 [ false, %land.end.1 ], [ %74, %land.rhs ]
  br i1 %75, label %for.body, label %for.end

for.body:
  %76 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %77 = load i32, i32* %i.addr, align 4
  %78 = sext i32 %77 to i64
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %80 to i32*
  %82 = getelementptr inbounds i32, i32* %81, i64 %78
  %83 = load i32, i32* %82, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 1
  %87 = load i64, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %88 = icmp eq i64 %85, %87
  br i1 %88, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %76, i64 4)
  br label %push.store

push.store:
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %91 = bitcast i8* %90 to i32*
  %92 = getelementptr inbounds i32, i32* %91, i64 %85
  store i32 %83, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %93 = add i64 %85, 1
  store i64 %93, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = trunc i64 %93 to i32
  br label %for.inc

for.inc:
  %95 = load i32, i32* %i.addr, align 4
  %96 = add nsw i32 %95, 1
  store i32 %96, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %97 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %97
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element double", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
