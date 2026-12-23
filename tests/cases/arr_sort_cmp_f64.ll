%struct.Item = type { double, double }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare i32 @llvm.fptosi.sat.i32.f64(double) #3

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

define internal void @Item.constructor(%struct.Item* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, double noundef %key, double noundef %tag) #0 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 0
  store double %key, double* %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.Item, %struct.Item* %this, i32 0, i32 1
  store double %tag, double* %1, align 8, !tbaa !5
  ret void
}

define hidden noundef double @byKey$(%struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %a, %struct.Item* noundef nonnull readonly align 8 dereferenceable(16) nocapture %b) #1 {
entry:
  %0 = getelementptr inbounds %struct.Item, %struct.Item* %a, i32 0, i32 0
  %1 = load double, double* %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Item, %struct.Item* %b, i32 0, i32 0
  %3 = load double, double* %2, align 8, !tbaa !4
  %4 = fsub double %1, %3
  ret double %4
}

define void @nish_main() #2 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %items.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca double, align 8
  %sum.addr = alloca double, align 8
  %item.addr = alloca %struct.Item*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 7, i64* %2, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 7, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %4 = call i8* @nish_alloc_struct(i64 56)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %6 = bitcast i8* %4 to double*
  %7 = getelementptr inbounds double, double* %6, i64 0
  store double 0x3FE0000000000000, double* %7, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %8 = getelementptr inbounds double, double* %6, i64 1
  store double 0x3FD0000000000000, double* %8, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %9 = getelementptr inbounds double, double* %6, i64 2
  store double 0x3FE8000000000000, double* %9, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %10 = getelementptr inbounds double, double* %6, i64 3
  store double 0x3FD3333333333333, double* %10, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %11 = getelementptr inbounds double, double* %6, i64 4
  store double 0x3FB999999999999A, double* %11, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %12 = getelementptr inbounds double, double* %6, i64 5
  store double 0x3FECCCCCCCCCCCCD, double* %12, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %13 = getelementptr inbounds double, double* %6, i64 6
  store double 0x3FC999999999999A, double* %13, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store %struct.nish_array* %1, %struct.nish_array** %xs.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %15 = call %struct.nish_array* @nish.sortWith$f64$fn.16.nish_main$arrow0(%struct.nish_array* %14)
  %16 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %17 = fptosi double 0x0000000000000000 to i64
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %20 = icmp ult i64 %17, %19
  br i1 %20, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %17, i64 %19)
  unreachable

bounds.ok:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %23 = bitcast i8* %22 to double*
  %24 = getelementptr inbounds double, double* %23, i64 %17
  %25 = load double, double* %24, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %26 = call i8* @nish_str_from_f64(double %25)
  %27 = call i8* @nish_str_concat(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %28 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %29 = fptosi double 0x3FF0000000000000 to i64
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %32 = icmp ult i64 %29, %31
  br i1 %32, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %29, i64 %31)
  unreachable

bounds.ok.1:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %35 = bitcast i8* %34 to double*
  %36 = getelementptr inbounds double, double* %35, i64 %29
  %37 = load double, double* %36, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %38 = call i8* @nish_str_from_f64(double %37)
  %39 = call i8* @nish_str_concat(i8* %27, i8* %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %41 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %42 = fptosi double 0x4000000000000000 to i64
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %45 = icmp ult i64 %42, %44
  br i1 %45, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %42, i64 %44)
  unreachable

bounds.ok.2:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %48 = bitcast i8* %47 to double*
  %49 = getelementptr inbounds double, double* %48, i64 %42
  %50 = load double, double* %49, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %51 = call i8* @nish_str_from_f64(double %50)
  %52 = call i8* @nish_str_concat(i8* %40, i8* %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %54 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %55 = fptosi double 0x4008000000000000 to i64
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %58 = icmp ult i64 %55, %57
  br i1 %58, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 %55, i64 %57)
  unreachable

bounds.ok.3:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %61 = bitcast i8* %60 to double*
  %62 = getelementptr inbounds double, double* %61, i64 %55
  %63 = load double, double* %62, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %64 = call i8* @nish_str_from_f64(double %63)
  %65 = call i8* @nish_str_concat(i8* %53, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %67 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %68 = fptosi double 0x4010000000000000 to i64
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %71 = icmp ult i64 %68, %70
  br i1 %71, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 %68, i64 %70)
  unreachable

bounds.ok.4:
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %74 = bitcast i8* %73 to double*
  %75 = getelementptr inbounds double, double* %74, i64 %68
  %76 = load double, double* %75, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %77 = call i8* @nish_str_from_f64(double %76)
  %78 = call i8* @nish_str_concat(i8* %66, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %80 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %81 = fptosi double 0x4014000000000000 to i64
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %84 = icmp ult i64 %81, %83
  br i1 %84, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 %81, i64 %83)
  unreachable

bounds.ok.5:
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %87 = bitcast i8* %86 to double*
  %88 = getelementptr inbounds double, double* %87, i64 %81
  %89 = load double, double* %88, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %90 = call i8* @nish_str_from_f64(double %89)
  %91 = call i8* @nish_str_concat(i8* %79, i8* %90)
  %92 = call i8* @nish_str_concat(i8* %91, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %93 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %94 = fptosi double 0x4018000000000000 to i64
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %96 = load i64, i64* %95, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %97 = icmp ult i64 %94, %96
  br i1 %97, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 %94, i64 %96)
  unreachable

bounds.ok.6:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %100 = bitcast i8* %99 to double*
  %101 = getelementptr inbounds double, double* %100, i64 %94
  %102 = load double, double* %101, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %103 = call i8* @nish_str_from_f64(double %102)
  %104 = call i8* @nish_str_concat(i8* %92, i8* %103)
  call void @nish_print(i8* %104)
  %105 = call i8* @nish_alloc_struct(i64 24)
  %106 = bitcast i8* %105 to %struct.nish_array*
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 0
  store i64 4, i64* %107, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 1
  store i64 4, i64* %108, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %109 = call i8* @nish_alloc_struct(i64 32)
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 2
  store i8* %109, i8** %110, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %111 = bitcast i8* %109 to double*
  %112 = getelementptr inbounds double, double* %111, i64 0
  store double 0x4008000000000000, double* %112, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %113 = getelementptr inbounds double, double* %111, i64 1
  store double 0x3FF0000000000000, double* %113, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %114 = getelementptr inbounds double, double* %111, i64 2
  store double 0x4000000000000000, double* %114, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %115 = getelementptr inbounds double, double* %111, i64 3
  store double 0x4010000000000000, double* %115, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  store %struct.nish_array* %106, %struct.nish_array** %ys.addr, align 8
  %116 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %117 = call %struct.nish_array* @nish.sortWith$f64$fn.16.nish_main$arrow1(%struct.nish_array* %116)
  %118 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %119 = fptosi double 0x0000000000000000 to i64
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %121 = load i64, i64* %120, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %122 = icmp ult i64 %119, %121
  br i1 %122, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 %119, i64 %121)
  unreachable

bounds.ok.7:
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %125 = bitcast i8* %124 to double*
  %126 = getelementptr inbounds double, double* %125, i64 %119
  %127 = load double, double* %126, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %128 = call i8* @nish_str_from_f64(double %127)
  %129 = call i8* @nish_str_concat(i8* %128, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %130 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %131 = fptosi double 0x3FF0000000000000 to i64
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 0
  %133 = load i64, i64* %132, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %134 = icmp ult i64 %131, %133
  br i1 %134, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 %131, i64 %133)
  unreachable

bounds.ok.8:
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 2
  %136 = load i8*, i8** %135, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %137 = bitcast i8* %136 to double*
  %138 = getelementptr inbounds double, double* %137, i64 %131
  %139 = load double, double* %138, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %140 = call i8* @nish_str_from_f64(double %139)
  %141 = call i8* @nish_str_concat(i8* %129, i8* %140)
  %142 = call i8* @nish_str_concat(i8* %141, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %143 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %144 = fptosi double 0x4000000000000000 to i64
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %146 = load i64, i64* %145, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %147 = icmp ult i64 %144, %146
  br i1 %147, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 %144, i64 %146)
  unreachable

bounds.ok.9:
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %149 = load i8*, i8** %148, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %150 = bitcast i8* %149 to double*
  %151 = getelementptr inbounds double, double* %150, i64 %144
  %152 = load double, double* %151, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %153 = call i8* @nish_str_from_f64(double %152)
  %154 = call i8* @nish_str_concat(i8* %142, i8* %153)
  %155 = call i8* @nish_str_concat(i8* %154, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %156 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %157 = fptosi double 0x4008000000000000 to i64
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %160 = icmp ult i64 %157, %159
  br i1 %160, label %bounds.ok.10, label %bounds.fail.10

bounds.fail.10:
  call void @nish_panic_index(i64 %157, i64 %159)
  unreachable

bounds.ok.10:
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 2
  %162 = load i8*, i8** %161, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %163 = bitcast i8* %162 to double*
  %164 = getelementptr inbounds double, double* %163, i64 %157
  %165 = load double, double* %164, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %166 = call i8* @nish_str_from_f64(double %165)
  %167 = call i8* @nish_str_concat(i8* %155, i8* %166)
  call void @nish_print(i8* %167)
  %168 = call i8* @nish_alloc_struct(i64 24)
  %169 = bitcast i8* %168 to %struct.nish_array*
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 0
  store i64 0, i64* %170, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 1
  store i64 0, i64* %171, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  store i8* null, i8** %172, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  store %struct.nish_array* %169, %struct.nish_array** %items.addr, align 8
  store double 0x0000000000000000, double* %i.addr, align 8
  br label %for.cond

for.cond:
  %173 = load double, double* %i.addr, align 8
  %174 = fcmp olt double %173, 0x40C3880000000000
  br i1 %174, label %for.body, label %for.end

for.body:
  %175 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %176 = call i8* @nish_alloc_struct(i64 16)
  %177 = bitcast i8* %176 to %struct.Item*
  %178 = load double, double* %i.addr, align 8
  %179 = fmul double %178, 0x40BEEF0000000000
  %180 = frem double %179, 0x4058400000000000
  %181 = load double, double* %i.addr, align 8
  call void @Item.constructor(%struct.Item* %177, double %180, double %181)
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 0
  %183 = load i64, i64* %182, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 1
  %185 = load i64, i64* %184, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %186 = icmp eq i64 %183, %185
  br i1 %186, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %175, i64 8)
  br label %push.store

push.store:
  %187 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 2
  %188 = load i8*, i8** %187, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %189 = bitcast i8* %188 to %struct.Item**
  %190 = getelementptr inbounds %struct.Item*, %struct.Item** %189, i64 %183
  store %struct.Item* %177, %struct.Item** %190, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %191 = add i64 %183, 1
  store i64 %191, i64* %182, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %192 = sitofp i64 %191 to double
  br label %for.inc

for.inc:
  %193 = load double, double* %i.addr, align 8
  %194 = fadd double %193, 0x3FF0000000000000
  store double %194, double* %i.addr, align 8
  br label %for.cond

for.end:
  %195 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %196 = call %struct.nish_array* @nish.sortWith$$Item$fn.5.byKey(%struct.nish_array* %195)
  store double 0x0000000000000000, double* %sum.addr, align 8
  %197 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %198 = load i64, i64* %forof.idx, align 8
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %197, i64 0, i32 0
  %200 = load i64, i64* %199, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %201 = icmp ult i64 %198, %200
  br i1 %201, label %forof.body, label %forof.end

forof.body:
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %197, i64 0, i32 2
  %203 = load i8*, i8** %202, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %204 = bitcast i8* %203 to %struct.Item**
  %205 = getelementptr inbounds %struct.Item*, %struct.Item** %204, i64 %198
  %206 = load %struct.Item*, %struct.Item** %205, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  store %struct.Item* %206, %struct.Item** %item.addr, align 8
  %207 = load double, double* %sum.addr, align 8
  %208 = fmul double %207, 0x403F000000000000
  %209 = load %struct.Item*, %struct.Item** %item.addr, align 8
  %210 = getelementptr inbounds %struct.Item, %struct.Item* %209, i32 0, i32 0
  %211 = load double, double* %210, align 8, !tbaa !4
  %212 = fmul double %211, 0x40C38B8000000000
  %213 = fadd double %208, %212
  %214 = load %struct.Item*, %struct.Item** %item.addr, align 8
  %215 = getelementptr inbounds %struct.Item, %struct.Item* %214, i32 0, i32 1
  %216 = load double, double* %215, align 8, !tbaa !5
  %217 = fadd double %213, %216
  %218 = frem double %217, 0x41CDCD6503800000
  store double %218, double* %sum.addr, align 8
  br label %forof.inc

forof.inc:
  %219 = load i64, i64* %forof.idx, align 8
  %220 = add i64 %219, 1
  store i64 %220, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %221 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %222 = fptosi double 0x0000000000000000 to i64
  %223 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %221, i64 0, i32 0
  %224 = load i64, i64* %223, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %225 = icmp ult i64 %222, %224
  br i1 %225, label %bounds.ok.11, label %bounds.fail.11

bounds.fail.11:
  call void @nish_panic_index(i64 %222, i64 %224)
  unreachable

bounds.ok.11:
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %221, i64 0, i32 2
  %227 = load i8*, i8** %226, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %228 = bitcast i8* %227 to %struct.Item**
  %229 = getelementptr inbounds %struct.Item*, %struct.Item** %228, i64 %222
  %230 = load %struct.Item*, %struct.Item** %229, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %231 = getelementptr inbounds %struct.Item, %struct.Item* %230, i32 0, i32 1
  %232 = load double, double* %231, align 8, !tbaa !5
  %233 = call i8* @nish_str_from_f64(double %232)
  %234 = call i8* @nish_str_concat(i8* %233, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %235 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %236 = fptosi double 0x3FF0000000000000 to i64
  %237 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %235, i64 0, i32 0
  %238 = load i64, i64* %237, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %239 = icmp ult i64 %236, %238
  br i1 %239, label %bounds.ok.12, label %bounds.fail.12

bounds.fail.12:
  call void @nish_panic_index(i64 %236, i64 %238)
  unreachable

bounds.ok.12:
  %240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %235, i64 0, i32 2
  %241 = load i8*, i8** %240, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %242 = bitcast i8* %241 to %struct.Item**
  %243 = getelementptr inbounds %struct.Item*, %struct.Item** %242, i64 %236
  %244 = load %struct.Item*, %struct.Item** %243, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %245 = getelementptr inbounds %struct.Item, %struct.Item* %244, i32 0, i32 1
  %246 = load double, double* %245, align 8, !tbaa !5
  %247 = call i8* @nish_str_from_f64(double %246)
  %248 = call i8* @nish_str_concat(i8* %234, i8* %247)
  %249 = call i8* @nish_str_concat(i8* %248, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %250 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %251 = fptosi double 0x40C3878000000000 to i64
  %252 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %250, i64 0, i32 0
  %253 = load i64, i64* %252, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %254 = icmp ult i64 %251, %253
  br i1 %254, label %bounds.ok.13, label %bounds.fail.13

bounds.fail.13:
  call void @nish_panic_index(i64 %251, i64 %253)
  unreachable

bounds.ok.13:
  %255 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %250, i64 0, i32 2
  %256 = load i8*, i8** %255, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %257 = bitcast i8* %256 to %struct.Item**
  %258 = getelementptr inbounds %struct.Item*, %struct.Item** %257, i64 %251
  %259 = load %struct.Item*, %struct.Item** %258, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %260 = getelementptr inbounds %struct.Item, %struct.Item* %259, i32 0, i32 0
  %261 = load double, double* %260, align 8, !tbaa !4
  %262 = call i8* @nish_str_from_f64(double %261)
  %263 = call i8* @nish_str_concat(i8* %249, i8* %262)
  %264 = call i8* @nish_str_concat(i8* %263, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %265 = load %struct.nish_array*, %struct.nish_array** %items.addr, align 8
  %266 = fptosi double 0x40C3878000000000 to i64
  %267 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %265, i64 0, i32 2
  %268 = load i8*, i8** %267, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %269 = bitcast i8* %268 to %struct.Item**
  %270 = getelementptr inbounds %struct.Item*, %struct.Item** %269, i64 %266
  %271 = load %struct.Item*, %struct.Item** %270, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %272 = getelementptr inbounds %struct.Item, %struct.Item* %271, i32 0, i32 1
  %273 = load double, double* %272, align 8, !tbaa !5
  %274 = call i8* @nish_str_from_f64(double %273)
  %275 = call i8* @nish_str_concat(i8* %264, i8* %274)
  %276 = call i8* @nish_str_concat(i8* %275, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %277 = load double, double* %sum.addr, align 8
  %278 = call i8* @nish_str_from_f64(double %277)
  %279 = call i8* @nish_str_concat(i8* %276, i8* %278)
  call void @nish_print(i8* %279)
  ret void
}

define hidden noundef double @nish_main$arrow0(double noundef %a, double noundef %b) #3 {
entry:
  %0 = fsub double %a, %b
  %1 = fdiv double %0, 0x4010000000000000
  ret double %1
}

define hidden noundef double @nish_main$arrow1(double noundef %a, double noundef %b) #3 {
entry:
  %0 = fsub double %a, %b
  %1 = fdiv double 0x0000000000000000, 0x0000000000000000
  %2 = fmul double %0, %1
  ret double %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef i32 @nish.stepTo(i32 noundef %lo, i32 noundef %step, i32 noundef %n) #3 {
entry:
  %0 = sub i32 %n, %lo
  %1 = icmp sgt i32 %0, %step
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = add i32 %lo, %step
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i32 [ %2, %cond.true ], [ %n, %cond.false ]
  ret i32 %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$f64$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = sitofp i64 %1 to double
  %3 = call i32 @llvm.fptosi.sat.i32.f64(double %2)
  store i32 %3, i32* %n.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %4, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs

if.end:
  %6 = load i32, i32* %n.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 %7, i64* %10, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 %7, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %12 = mul i64 %7, 8
  %13 = call i8* @nish_alloc_struct(i64 %12)
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  store %struct.nish_array* %9, %struct.nish_array** %tmp.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %16 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$f64(%struct.nish_array* %xs, %struct.nish_array* %15, i32 0, i32 %16)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %17 = load i32, i32* %lo.addr, align 4
  %18 = icmp sge i32 %17, 0
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load i32, i32* %lo.addr, align 4
  %20 = load i32, i32* %n.addr, align 4
  %21 = icmp slt i32 %19, %20
  br label %land.end

land.end:
  %22 = phi i1 [ false, %while.cond ], [ %21, %land.rhs ]
  br i1 %22, label %while.body, label %while.end

while.body:
  %23 = load i32, i32* %lo.addr, align 4
  %24 = load i32, i32* %n.addr, align 4
  %25 = call i32 @nish.stepTo(i32 %23, i32 32, i32 %24)
  store i32 %25, i32* %hi.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %27 = load i32, i32* %lo.addr, align 4
  %28 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$f64$fn.16.nish_main$arrow0(%struct.nish_array* %26, %struct.nish_array* %xs, i32 %27, i32 %28)
  %29 = load i32, i32* %hi.addr, align 4
  store i32 %29, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %30 = load i32, i32* %width.addr, align 4
  %31 = icmp sgt i32 %30, 0
  br i1 %31, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %32 = load i32, i32* %width.addr, align 4
  %33 = load i32, i32* %n.addr, align 4
  %34 = icmp slt i32 %32, %33
  br label %land.end.1

land.end.1:
  %35 = phi i1 [ false, %while.cond.1 ], [ %34, %land.rhs.1 ]
  br i1 %35, label %while.body.1, label %while.end.1

while.body.1:
  %36 = load i1, i1* %inTmp.addr, align 1
  br i1 %36, label %if.then.1, label %if.else

if.then.1:
  %37 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %38 = load i32, i32* %n.addr, align 4
  %39 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$f64$fn.16.nish_main$arrow0(%struct.nish_array* %37, %struct.nish_array* %xs, i32 %38, i32 %39)
  br label %if.end.1

if.else:
  %40 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %41 = load i32, i32* %n.addr, align 4
  %42 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$f64$fn.16.nish_main$arrow0(%struct.nish_array* %xs, %struct.nish_array* %40, i32 %41, i32 %42)
  br label %if.end.1

if.end.1:
  %43 = load i1, i1* %inTmp.addr, align 1
  %44 = xor i1 %43, true
  store i1 %44, i1* %inTmp.addr, align 1
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %width.addr, align 4
  %47 = load i32, i32* %n.addr, align 4
  %48 = call i32 @nish.stepTo(i32 %45, i32 %46, i32 %47)
  store i32 %48, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %49 = load i1, i1* %inTmp.addr, align 1
  br i1 %49, label %if.then.2, label %if.end.2

if.then.2:
  %50 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %51 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$f64(%struct.nish_array* %50, %struct.nish_array* %xs, i32 0, i32 %51)
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$f64$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = sitofp i64 %1 to double
  %3 = call i32 @llvm.fptosi.sat.i32.f64(double %2)
  store i32 %3, i32* %n.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %4, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs

if.end:
  %6 = load i32, i32* %n.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 %7, i64* %10, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 %7, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %12 = mul i64 %7, 8
  %13 = call i8* @nish_alloc_struct(i64 %12)
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  store %struct.nish_array* %9, %struct.nish_array** %tmp.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %16 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$f64(%struct.nish_array* %xs, %struct.nish_array* %15, i32 0, i32 %16)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %17 = load i32, i32* %lo.addr, align 4
  %18 = icmp sge i32 %17, 0
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load i32, i32* %lo.addr, align 4
  %20 = load i32, i32* %n.addr, align 4
  %21 = icmp slt i32 %19, %20
  br label %land.end

land.end:
  %22 = phi i1 [ false, %while.cond ], [ %21, %land.rhs ]
  br i1 %22, label %while.body, label %while.end

while.body:
  %23 = load i32, i32* %lo.addr, align 4
  %24 = load i32, i32* %n.addr, align 4
  %25 = call i32 @nish.stepTo(i32 %23, i32 32, i32 %24)
  store i32 %25, i32* %hi.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %27 = load i32, i32* %lo.addr, align 4
  %28 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$f64$fn.16.nish_main$arrow1(%struct.nish_array* %26, %struct.nish_array* %xs, i32 %27, i32 %28)
  %29 = load i32, i32* %hi.addr, align 4
  store i32 %29, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %30 = load i32, i32* %width.addr, align 4
  %31 = icmp sgt i32 %30, 0
  br i1 %31, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %32 = load i32, i32* %width.addr, align 4
  %33 = load i32, i32* %n.addr, align 4
  %34 = icmp slt i32 %32, %33
  br label %land.end.1

land.end.1:
  %35 = phi i1 [ false, %while.cond.1 ], [ %34, %land.rhs.1 ]
  br i1 %35, label %while.body.1, label %while.end.1

while.body.1:
  %36 = load i1, i1* %inTmp.addr, align 1
  br i1 %36, label %if.then.1, label %if.else

if.then.1:
  %37 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %38 = load i32, i32* %n.addr, align 4
  %39 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$f64$fn.16.nish_main$arrow1(%struct.nish_array* %37, %struct.nish_array* %xs, i32 %38, i32 %39)
  br label %if.end.1

if.else:
  %40 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %41 = load i32, i32* %n.addr, align 4
  %42 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$f64$fn.16.nish_main$arrow1(%struct.nish_array* %xs, %struct.nish_array* %40, i32 %41, i32 %42)
  br label %if.end.1

if.end.1:
  %43 = load i1, i1* %inTmp.addr, align 1
  %44 = xor i1 %43, true
  store i1 %44, i1* %inTmp.addr, align 1
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %width.addr, align 4
  %47 = load i32, i32* %n.addr, align 4
  %48 = call i32 @nish.stepTo(i32 %45, i32 %46, i32 %47)
  store i32 %48, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %49 = load i1, i1* %inTmp.addr, align 1
  br i1 %49, label %if.then.2, label %if.end.2

if.then.2:
  %50 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %51 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$f64(%struct.nish_array* %50, %struct.nish_array* %xs, i32 0, i32 %51)
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$$Item$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #2 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = sitofp i64 %1 to double
  %3 = call i32 @llvm.fptosi.sat.i32.f64(double %2)
  store i32 %3, i32* %n.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %4, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs

if.end:
  %6 = load i32, i32* %n.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 %7, i64* %10, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 %7, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !15
  %12 = mul i64 %7, 8
  %13 = call i8* @nish_alloc_struct(i64 %12)
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  store %struct.nish_array* %9, %struct.nish_array** %tmp.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %16 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$$Item(%struct.nish_array* %xs, %struct.nish_array* %15, i32 0, i32 %16)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %17 = load i32, i32* %lo.addr, align 4
  %18 = icmp sge i32 %17, 0
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load i32, i32* %lo.addr, align 4
  %20 = load i32, i32* %n.addr, align 4
  %21 = icmp slt i32 %19, %20
  br label %land.end

land.end:
  %22 = phi i1 [ false, %while.cond ], [ %21, %land.rhs ]
  br i1 %22, label %while.body, label %while.end

while.body:
  %23 = load i32, i32* %lo.addr, align 4
  %24 = load i32, i32* %n.addr, align 4
  %25 = call i32 @nish.stepTo(i32 %23, i32 32, i32 %24)
  store i32 %25, i32* %hi.addr, align 4
  %26 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %27 = load i32, i32* %lo.addr, align 4
  %28 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$$Item$fn.5.byKey(%struct.nish_array* %26, %struct.nish_array* %xs, i32 %27, i32 %28)
  %29 = load i32, i32* %hi.addr, align 4
  store i32 %29, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %30 = load i32, i32* %width.addr, align 4
  %31 = icmp sgt i32 %30, 0
  br i1 %31, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %32 = load i32, i32* %width.addr, align 4
  %33 = load i32, i32* %n.addr, align 4
  %34 = icmp slt i32 %32, %33
  br label %land.end.1

land.end.1:
  %35 = phi i1 [ false, %while.cond.1 ], [ %34, %land.rhs.1 ]
  br i1 %35, label %while.body.1, label %while.end.1

while.body.1:
  %36 = load i1, i1* %inTmp.addr, align 1
  br i1 %36, label %if.then.1, label %if.else

if.then.1:
  %37 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %38 = load i32, i32* %n.addr, align 4
  %39 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$$Item$fn.5.byKey(%struct.nish_array* %37, %struct.nish_array* %xs, i32 %38, i32 %39)
  br label %if.end.1

if.else:
  %40 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %41 = load i32, i32* %n.addr, align 4
  %42 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$$Item$fn.5.byKey(%struct.nish_array* %xs, %struct.nish_array* %40, i32 %41, i32 %42)
  br label %if.end.1

if.end.1:
  %43 = load i1, i1* %inTmp.addr, align 1
  %44 = xor i1 %43, true
  store i1 %44, i1* %inTmp.addr, align 1
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %width.addr, align 4
  %47 = load i32, i32* %n.addr, align 4
  %48 = call i32 @nish.stepTo(i32 %45, i32 %46, i32 %47)
  store i32 %48, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %49 = load i1, i1* %inTmp.addr, align 1
  br i1 %49, label %if.then.2, label %if.end.2

if.then.2:
  %50 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %51 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$$Item(%struct.nish_array* %50, %struct.nish_array* %xs, i32 0, i32 %51)
  br label %if.end.2

if.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.nish_array* %xs
}

define internal void @nish.copyRun$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #2 {
entry:
  %k.addr = alloca i32, align 4
  store i32 %lo, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp slt i32 %10, %hi
  br label %land.end.2

land.end.2:
  %12 = phi i1 [ false, %for.cond ], [ %11, %land.rhs.2 ]
  br i1 %12, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %13 = load i32, i32* %k.addr, align 4
  %14 = sitofp i64 %1 to double
  %15 = call i32 @llvm.fptosi.sat.i32.f64(double %14)
  %16 = icmp slt i32 %13, %15
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %land.end.2 ], [ %16, %land.rhs.1 ]
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %k.addr, align 4
  %19 = sitofp i64 %5 to double
  %20 = call i32 @llvm.fptosi.sat.i32.f64(double %19)
  %21 = icmp slt i32 %18, %20
  br label %land.end

land.end:
  %22 = phi i1 [ false, %land.end.1 ], [ %21, %land.rhs ]
  br i1 %22, label %for.body, label %for.end

for.body:
  %23 = load i32, i32* %k.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = load i32, i32* %k.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %3 to double*
  %28 = getelementptr inbounds double, double* %27, i64 %26
  %29 = load double, double* %28, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %30 = bitcast i8* %7 to double*
  %31 = getelementptr inbounds double, double* %30, i64 %24
  store double %29, double* %31, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %for.inc

for.inc:
  %32 = load i32, i32* %k.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.insertionRun$f64$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #2 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond

while.cond:
  %5 = load i32, i32* %d.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %d.addr, align 4
  %8 = icmp slt i32 %7, %hi
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %while.cond ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %d.addr, align 4
  %11 = sitofp i64 %2 to double
  %12 = call i32 @llvm.fptosi.sat.i32.f64(double %11)
  %13 = icmp slt i32 %10, %12
  br label %land.end

land.end:
  %14 = phi i1 [ false, %land.end.1 ], [ %13, %land.rhs ]
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load i32, i32* %d.addr, align 4
  %16 = sub nsw i32 %15, 1
  store i32 %16, i32* %p.addr, align 4
  %17 = load i32, i32* %p.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = bitcast i8* %4 to double*
  %20 = getelementptr inbounds double, double* %19, i64 %18
  %21 = load double, double* %20, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %22 = load i32, i32* %d.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %4 to double*
  %25 = getelementptr inbounds double, double* %24, i64 %23
  %26 = load double, double* %25, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %27 = call double @nish_main$arrow0(double %21, double %26)
  %28 = fcmp ogt double %27, 0x0000000000000000
  %29 = xor i1 %28, true
  br i1 %29, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %30 = load i32, i32* %d.addr, align 4
  %31 = add i32 %30, 1
  store i32 %31, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %32 = load i32, i32* %d.addr, align 4
  %33 = icmp sge i32 %32, %hi
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = sub i32 %hi, 1
  store i32 %34, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp sge i32 %43, 0
  br i1 %44, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %45 = load i32, i32* %k.addr, align 4
  %46 = icmp slt i32 %45, %hi
  br label %land.end.5

land.end.5:
  %47 = phi i1 [ false, %for.cond ], [ %46, %land.rhs.5 ]
  br i1 %47, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %48 = load i32, i32* %k.addr, align 4
  %49 = sitofp i64 %36 to double
  %50 = call i32 @llvm.fptosi.sat.i32.f64(double %49)
  %51 = icmp slt i32 %48, %50
  br label %land.end.4

land.end.4:
  %52 = phi i1 [ false, %land.end.5 ], [ %51, %land.rhs.4 ]
  br i1 %52, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %53 = load i32, i32* %r.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.3 ]
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load i32, i32* %r.addr, align 4
  %57 = sitofp i64 %40 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.2

land.end.2:
  %60 = phi i1 [ false, %land.end.3 ], [ %59, %land.rhs.2 ]
  br i1 %60, label %for.body, label %for.end

for.body:
  %61 = load i32, i32* %k.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = load i32, i32* %r.addr, align 4
  %64 = sext i32 %63 to i64
  %65 = bitcast i8* %42 to double*
  %66 = getelementptr inbounds double, double* %65, i64 %64
  %67 = load double, double* %66, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %68 = bitcast i8* %38 to double*
  %69 = getelementptr inbounds double, double* %68, i64 %62
  store double %67, double* %69, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %70 = load i32, i32* %r.addr, align 4
  %71 = sub i32 %70, 1
  store i32 %71, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %72 = load i32, i32* %k.addr, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond.1

for.cond.1:
  %82 = load i32, i32* %i.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %84 = load i32, i32* %i.addr, align 4
  %85 = icmp slt i32 %84, %hi
  br label %land.end.6

land.end.6:
  %86 = phi i1 [ false, %for.cond.1 ], [ %85, %land.rhs.6 ]
  br i1 %86, label %for.body.1, label %for.end.1

for.body.1:
  %87 = load i32, i32* %i.addr, align 4
  store i32 %87, i32* %j.addr, align 4
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond.1

while.cond.1:
  %96 = load i32, i32* %j.addr, align 4
  %97 = icmp sgt i32 %96, %lo
  br i1 %97, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %98 = load i32, i32* %j.addr, align 4
  %99 = icmp sgt i32 %98, 0
  br label %land.end.9

land.end.9:
  %100 = phi i1 [ false, %while.cond.1 ], [ %99, %land.rhs.9 ]
  br i1 %100, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %101 = load i32, i32* %j.addr, align 4
  %102 = sitofp i64 %89 to double
  %103 = call i32 @llvm.fptosi.sat.i32.f64(double %102)
  %104 = icmp slt i32 %101, %103
  br label %land.end.8

land.end.8:
  %105 = phi i1 [ false, %land.end.9 ], [ %104, %land.rhs.8 ]
  br i1 %105, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %106 = load i32, i32* %i.addr, align 4
  %107 = sitofp i64 %93 to double
  %108 = call i32 @llvm.fptosi.sat.i32.f64(double %107)
  %109 = icmp slt i32 %106, %108
  br label %land.end.7

land.end.7:
  %110 = phi i1 [ false, %land.end.8 ], [ %109, %land.rhs.7 ]
  br i1 %110, label %while.body.1, label %while.end.1

while.body.1:
  %111 = load i32, i32* %j.addr, align 4
  %112 = sub nsw i32 %111, 1
  store i32 %112, i32* %k.addr.1, align 4
  %113 = load i32, i32* %k.addr.1, align 4
  %114 = sext i32 %113 to i64
  %115 = bitcast i8* %91 to double*
  %116 = getelementptr inbounds double, double* %115, i64 %114
  %117 = load double, double* %116, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %118 = load i32, i32* %i.addr, align 4
  %119 = sext i32 %118 to i64
  %120 = bitcast i8* %95 to double*
  %121 = getelementptr inbounds double, double* %120, i64 %119
  %122 = load double, double* %121, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %123 = call double @nish_main$arrow0(double %117, double %122)
  %124 = fcmp ogt double %123, 0x0000000000000000
  %125 = xor i1 %124, true
  br i1 %125, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %126 = load i32, i32* %k.addr.1, align 4
  %127 = icmp slt i32 %126, 0
  br label %lor.end.2

lor.end.2:
  %128 = phi i1 [ true, %while.body.1 ], [ %127, %lor.rhs.2 ]
  br i1 %128, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %129 = load i32, i32* %k.addr.1, align 4
  %130 = sitofp i64 %89 to double
  %131 = call i32 @llvm.fptosi.sat.i32.f64(double %130)
  %132 = icmp sge i32 %129, %131
  br label %lor.end.1

lor.end.1:
  %133 = phi i1 [ true, %lor.end.2 ], [ %132, %lor.rhs.1 ]
  br i1 %133, label %lor.end, label %lor.rhs

lor.rhs:
  %134 = load i32, i32* %j.addr, align 4
  %135 = sitofp i64 %89 to double
  %136 = call i32 @llvm.fptosi.sat.i32.f64(double %135)
  %137 = icmp sge i32 %134, %136
  br label %lor.end

lor.end:
  %138 = phi i1 [ true, %lor.end.1 ], [ %137, %lor.rhs ]
  br i1 %138, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %139 = load i32, i32* %j.addr, align 4
  %140 = sext i32 %139 to i64
  %141 = load i32, i32* %k.addr.1, align 4
  %142 = sext i32 %141 to i64
  %143 = bitcast i8* %91 to double*
  %144 = getelementptr inbounds double, double* %143, i64 %142
  %145 = load double, double* %144, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %146 = bitcast i8* %91 to double*
  %147 = getelementptr inbounds double, double* %146, i64 %140
  store double %145, double* %147, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %148 = load i32, i32* %k.addr.1, align 4
  store i32 %148, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %149 = load i32, i32* %i.addr, align 4
  %150 = sitofp i64 %79 to double
  %151 = call i32 @llvm.fptosi.sat.i32.f64(double %150)
  %152 = icmp slt i32 %149, %151
  br i1 %152, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %153 = load i32, i32* %j.addr, align 4
  %154 = icmp sge i32 %153, 0
  br label %land.end.11

land.end.11:
  %155 = phi i1 [ false, %while.end.1 ], [ %154, %land.rhs.11 ]
  br i1 %155, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %156 = load i32, i32* %j.addr, align 4
  %157 = sitofp i64 %75 to double
  %158 = call i32 @llvm.fptosi.sat.i32.f64(double %157)
  %159 = icmp slt i32 %156, %158
  br label %land.end.10

land.end.10:
  %160 = phi i1 [ false, %land.end.11 ], [ %159, %land.rhs.10 ]
  br i1 %160, label %if.then.3, label %if.end.3

if.then.3:
  %161 = load i32, i32* %j.addr, align 4
  %162 = sext i32 %161 to i64
  %163 = load i32, i32* %i.addr, align 4
  %164 = sext i32 %163 to i64
  %165 = bitcast i8* %81 to double*
  %166 = getelementptr inbounds double, double* %165, i64 %164
  %167 = load double, double* %166, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %168 = bitcast i8* %77 to double*
  %169 = getelementptr inbounds double, double* %168, i64 %162
  store double %167, double* %169, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %170 = load i32, i32* %i.addr, align 4
  %171 = add nsw i32 %170, 1
  store i32 %171, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$f64$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width) #2 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$f64$fn.16.nish_main$arrow0(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.insertionRun$f64$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #2 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond

while.cond:
  %5 = load i32, i32* %d.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %d.addr, align 4
  %8 = icmp slt i32 %7, %hi
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %while.cond ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %d.addr, align 4
  %11 = sitofp i64 %2 to double
  %12 = call i32 @llvm.fptosi.sat.i32.f64(double %11)
  %13 = icmp slt i32 %10, %12
  br label %land.end

land.end:
  %14 = phi i1 [ false, %land.end.1 ], [ %13, %land.rhs ]
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load i32, i32* %d.addr, align 4
  %16 = sub nsw i32 %15, 1
  store i32 %16, i32* %p.addr, align 4
  %17 = load i32, i32* %p.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = bitcast i8* %4 to double*
  %20 = getelementptr inbounds double, double* %19, i64 %18
  %21 = load double, double* %20, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %22 = load i32, i32* %d.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %4 to double*
  %25 = getelementptr inbounds double, double* %24, i64 %23
  %26 = load double, double* %25, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %27 = call double @nish_main$arrow1(double %21, double %26)
  %28 = fcmp ogt double %27, 0x0000000000000000
  %29 = xor i1 %28, true
  br i1 %29, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %30 = load i32, i32* %d.addr, align 4
  %31 = add i32 %30, 1
  store i32 %31, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %32 = load i32, i32* %d.addr, align 4
  %33 = icmp sge i32 %32, %hi
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = sub i32 %hi, 1
  store i32 %34, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp sge i32 %43, 0
  br i1 %44, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %45 = load i32, i32* %k.addr, align 4
  %46 = icmp slt i32 %45, %hi
  br label %land.end.5

land.end.5:
  %47 = phi i1 [ false, %for.cond ], [ %46, %land.rhs.5 ]
  br i1 %47, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %48 = load i32, i32* %k.addr, align 4
  %49 = sitofp i64 %36 to double
  %50 = call i32 @llvm.fptosi.sat.i32.f64(double %49)
  %51 = icmp slt i32 %48, %50
  br label %land.end.4

land.end.4:
  %52 = phi i1 [ false, %land.end.5 ], [ %51, %land.rhs.4 ]
  br i1 %52, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %53 = load i32, i32* %r.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.3 ]
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load i32, i32* %r.addr, align 4
  %57 = sitofp i64 %40 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.2

land.end.2:
  %60 = phi i1 [ false, %land.end.3 ], [ %59, %land.rhs.2 ]
  br i1 %60, label %for.body, label %for.end

for.body:
  %61 = load i32, i32* %k.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = load i32, i32* %r.addr, align 4
  %64 = sext i32 %63 to i64
  %65 = bitcast i8* %42 to double*
  %66 = getelementptr inbounds double, double* %65, i64 %64
  %67 = load double, double* %66, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %68 = bitcast i8* %38 to double*
  %69 = getelementptr inbounds double, double* %68, i64 %62
  store double %67, double* %69, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %70 = load i32, i32* %r.addr, align 4
  %71 = sub i32 %70, 1
  store i32 %71, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %72 = load i32, i32* %k.addr, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond.1

for.cond.1:
  %82 = load i32, i32* %i.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %84 = load i32, i32* %i.addr, align 4
  %85 = icmp slt i32 %84, %hi
  br label %land.end.6

land.end.6:
  %86 = phi i1 [ false, %for.cond.1 ], [ %85, %land.rhs.6 ]
  br i1 %86, label %for.body.1, label %for.end.1

for.body.1:
  %87 = load i32, i32* %i.addr, align 4
  store i32 %87, i32* %j.addr, align 4
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond.1

while.cond.1:
  %96 = load i32, i32* %j.addr, align 4
  %97 = icmp sgt i32 %96, %lo
  br i1 %97, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %98 = load i32, i32* %j.addr, align 4
  %99 = icmp sgt i32 %98, 0
  br label %land.end.9

land.end.9:
  %100 = phi i1 [ false, %while.cond.1 ], [ %99, %land.rhs.9 ]
  br i1 %100, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %101 = load i32, i32* %j.addr, align 4
  %102 = sitofp i64 %89 to double
  %103 = call i32 @llvm.fptosi.sat.i32.f64(double %102)
  %104 = icmp slt i32 %101, %103
  br label %land.end.8

land.end.8:
  %105 = phi i1 [ false, %land.end.9 ], [ %104, %land.rhs.8 ]
  br i1 %105, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %106 = load i32, i32* %i.addr, align 4
  %107 = sitofp i64 %93 to double
  %108 = call i32 @llvm.fptosi.sat.i32.f64(double %107)
  %109 = icmp slt i32 %106, %108
  br label %land.end.7

land.end.7:
  %110 = phi i1 [ false, %land.end.8 ], [ %109, %land.rhs.7 ]
  br i1 %110, label %while.body.1, label %while.end.1

while.body.1:
  %111 = load i32, i32* %j.addr, align 4
  %112 = sub nsw i32 %111, 1
  store i32 %112, i32* %k.addr.1, align 4
  %113 = load i32, i32* %k.addr.1, align 4
  %114 = sext i32 %113 to i64
  %115 = bitcast i8* %91 to double*
  %116 = getelementptr inbounds double, double* %115, i64 %114
  %117 = load double, double* %116, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %118 = load i32, i32* %i.addr, align 4
  %119 = sext i32 %118 to i64
  %120 = bitcast i8* %95 to double*
  %121 = getelementptr inbounds double, double* %120, i64 %119
  %122 = load double, double* %121, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %123 = call double @nish_main$arrow1(double %117, double %122)
  %124 = fcmp ogt double %123, 0x0000000000000000
  %125 = xor i1 %124, true
  br i1 %125, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %126 = load i32, i32* %k.addr.1, align 4
  %127 = icmp slt i32 %126, 0
  br label %lor.end.2

lor.end.2:
  %128 = phi i1 [ true, %while.body.1 ], [ %127, %lor.rhs.2 ]
  br i1 %128, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %129 = load i32, i32* %k.addr.1, align 4
  %130 = sitofp i64 %89 to double
  %131 = call i32 @llvm.fptosi.sat.i32.f64(double %130)
  %132 = icmp sge i32 %129, %131
  br label %lor.end.1

lor.end.1:
  %133 = phi i1 [ true, %lor.end.2 ], [ %132, %lor.rhs.1 ]
  br i1 %133, label %lor.end, label %lor.rhs

lor.rhs:
  %134 = load i32, i32* %j.addr, align 4
  %135 = sitofp i64 %89 to double
  %136 = call i32 @llvm.fptosi.sat.i32.f64(double %135)
  %137 = icmp sge i32 %134, %136
  br label %lor.end

lor.end:
  %138 = phi i1 [ true, %lor.end.1 ], [ %137, %lor.rhs ]
  br i1 %138, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %139 = load i32, i32* %j.addr, align 4
  %140 = sext i32 %139 to i64
  %141 = load i32, i32* %k.addr.1, align 4
  %142 = sext i32 %141 to i64
  %143 = bitcast i8* %91 to double*
  %144 = getelementptr inbounds double, double* %143, i64 %142
  %145 = load double, double* %144, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %146 = bitcast i8* %91 to double*
  %147 = getelementptr inbounds double, double* %146, i64 %140
  store double %145, double* %147, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %148 = load i32, i32* %k.addr.1, align 4
  store i32 %148, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %149 = load i32, i32* %i.addr, align 4
  %150 = sitofp i64 %79 to double
  %151 = call i32 @llvm.fptosi.sat.i32.f64(double %150)
  %152 = icmp slt i32 %149, %151
  br i1 %152, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %153 = load i32, i32* %j.addr, align 4
  %154 = icmp sge i32 %153, 0
  br label %land.end.11

land.end.11:
  %155 = phi i1 [ false, %while.end.1 ], [ %154, %land.rhs.11 ]
  br i1 %155, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %156 = load i32, i32* %j.addr, align 4
  %157 = sitofp i64 %75 to double
  %158 = call i32 @llvm.fptosi.sat.i32.f64(double %157)
  %159 = icmp slt i32 %156, %158
  br label %land.end.10

land.end.10:
  %160 = phi i1 [ false, %land.end.11 ], [ %159, %land.rhs.10 ]
  br i1 %160, label %if.then.3, label %if.end.3

if.then.3:
  %161 = load i32, i32* %j.addr, align 4
  %162 = sext i32 %161 to i64
  %163 = load i32, i32* %i.addr, align 4
  %164 = sext i32 %163 to i64
  %165 = bitcast i8* %81 to double*
  %166 = getelementptr inbounds double, double* %165, i64 %164
  %167 = load double, double* %166, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %168 = bitcast i8* %77 to double*
  %169 = getelementptr inbounds double, double* %168, i64 %162
  store double %167, double* %169, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %170 = load i32, i32* %i.addr, align 4
  %171 = add nsw i32 %170, 1
  store i32 %171, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$f64$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width) #2 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$f64$fn.16.nish_main$arrow1(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.copyRun$$Item(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #2 {
entry:
  %k.addr = alloca i32, align 4
  store i32 %lo, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp slt i32 %10, %hi
  br label %land.end.2

land.end.2:
  %12 = phi i1 [ false, %for.cond ], [ %11, %land.rhs.2 ]
  br i1 %12, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %13 = load i32, i32* %k.addr, align 4
  %14 = sitofp i64 %1 to double
  %15 = call i32 @llvm.fptosi.sat.i32.f64(double %14)
  %16 = icmp slt i32 %13, %15
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %land.end.2 ], [ %16, %land.rhs.1 ]
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %k.addr, align 4
  %19 = sitofp i64 %5 to double
  %20 = call i32 @llvm.fptosi.sat.i32.f64(double %19)
  %21 = icmp slt i32 %18, %20
  br label %land.end

land.end:
  %22 = phi i1 [ false, %land.end.1 ], [ %21, %land.rhs ]
  br i1 %22, label %for.body, label %for.end

for.body:
  %23 = load i32, i32* %k.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = load i32, i32* %k.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %3 to %struct.Item**
  %28 = getelementptr inbounds %struct.Item*, %struct.Item** %27, i64 %26
  %29 = load %struct.Item*, %struct.Item** %28, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %30 = bitcast i8* %7 to %struct.Item**
  %31 = getelementptr inbounds %struct.Item*, %struct.Item** %30, i64 %24
  store %struct.Item* %29, %struct.Item** %31, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  br label %for.inc

for.inc:
  %32 = load i32, i32* %k.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.insertionRun$$Item$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #2 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond

while.cond:
  %5 = load i32, i32* %d.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %7 = load i32, i32* %d.addr, align 4
  %8 = icmp slt i32 %7, %hi
  br label %land.end.1

land.end.1:
  %9 = phi i1 [ false, %while.cond ], [ %8, %land.rhs.1 ]
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %d.addr, align 4
  %11 = sitofp i64 %2 to double
  %12 = call i32 @llvm.fptosi.sat.i32.f64(double %11)
  %13 = icmp slt i32 %10, %12
  br label %land.end

land.end:
  %14 = phi i1 [ false, %land.end.1 ], [ %13, %land.rhs ]
  br i1 %14, label %while.body, label %while.end

while.body:
  %15 = load i32, i32* %d.addr, align 4
  %16 = sub nsw i32 %15, 1
  store i32 %16, i32* %p.addr, align 4
  %17 = load i32, i32* %p.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = bitcast i8* %4 to %struct.Item**
  %20 = getelementptr inbounds %struct.Item*, %struct.Item** %19, i64 %18
  %21 = load %struct.Item*, %struct.Item** %20, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %22 = load i32, i32* %d.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %4 to %struct.Item**
  %25 = getelementptr inbounds %struct.Item*, %struct.Item** %24, i64 %23
  %26 = load %struct.Item*, %struct.Item** %25, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %27 = call double @byKey$(%struct.Item* %21, %struct.Item* %26)
  %28 = fcmp ogt double %27, 0x0000000000000000
  %29 = xor i1 %28, true
  br i1 %29, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %30 = load i32, i32* %d.addr, align 4
  %31 = add i32 %30, 1
  store i32 %31, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %32 = load i32, i32* %d.addr, align 4
  %33 = icmp sge i32 %32, %hi
  br i1 %33, label %if.then.1, label %if.end.1

if.then.1:
  %34 = sub i32 %hi, 1
  store i32 %34, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp sge i32 %43, 0
  br i1 %44, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %45 = load i32, i32* %k.addr, align 4
  %46 = icmp slt i32 %45, %hi
  br label %land.end.5

land.end.5:
  %47 = phi i1 [ false, %for.cond ], [ %46, %land.rhs.5 ]
  br i1 %47, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %48 = load i32, i32* %k.addr, align 4
  %49 = sitofp i64 %36 to double
  %50 = call i32 @llvm.fptosi.sat.i32.f64(double %49)
  %51 = icmp slt i32 %48, %50
  br label %land.end.4

land.end.4:
  %52 = phi i1 [ false, %land.end.5 ], [ %51, %land.rhs.4 ]
  br i1 %52, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %53 = load i32, i32* %r.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.3 ]
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load i32, i32* %r.addr, align 4
  %57 = sitofp i64 %40 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.2

land.end.2:
  %60 = phi i1 [ false, %land.end.3 ], [ %59, %land.rhs.2 ]
  br i1 %60, label %for.body, label %for.end

for.body:
  %61 = load i32, i32* %k.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = load i32, i32* %r.addr, align 4
  %64 = sext i32 %63 to i64
  %65 = bitcast i8* %42 to %struct.Item**
  %66 = getelementptr inbounds %struct.Item*, %struct.Item** %65, i64 %64
  %67 = load %struct.Item*, %struct.Item** %66, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %68 = bitcast i8* %38 to %struct.Item**
  %69 = getelementptr inbounds %struct.Item*, %struct.Item** %68, i64 %62
  store %struct.Item* %67, %struct.Item** %69, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %70 = load i32, i32* %r.addr, align 4
  %71 = sub i32 %70, 1
  store i32 %71, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %72 = load i32, i32* %k.addr, align 4
  %73 = add nsw i32 %72, 1
  store i32 %73, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %79 = load i64, i64* %78, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond.1

for.cond.1:
  %82 = load i32, i32* %i.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %84 = load i32, i32* %i.addr, align 4
  %85 = icmp slt i32 %84, %hi
  br label %land.end.6

land.end.6:
  %86 = phi i1 [ false, %for.cond.1 ], [ %85, %land.rhs.6 ]
  br i1 %86, label %for.body.1, label %for.end.1

for.body.1:
  %87 = load i32, i32* %i.addr, align 4
  store i32 %87, i32* %j.addr, align 4
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %89 = load i64, i64* %88, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %while.cond.1

while.cond.1:
  %96 = load i32, i32* %j.addr, align 4
  %97 = icmp sgt i32 %96, %lo
  br i1 %97, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %98 = load i32, i32* %j.addr, align 4
  %99 = icmp sgt i32 %98, 0
  br label %land.end.9

land.end.9:
  %100 = phi i1 [ false, %while.cond.1 ], [ %99, %land.rhs.9 ]
  br i1 %100, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %101 = load i32, i32* %j.addr, align 4
  %102 = sitofp i64 %89 to double
  %103 = call i32 @llvm.fptosi.sat.i32.f64(double %102)
  %104 = icmp slt i32 %101, %103
  br label %land.end.8

land.end.8:
  %105 = phi i1 [ false, %land.end.9 ], [ %104, %land.rhs.8 ]
  br i1 %105, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %106 = load i32, i32* %i.addr, align 4
  %107 = sitofp i64 %93 to double
  %108 = call i32 @llvm.fptosi.sat.i32.f64(double %107)
  %109 = icmp slt i32 %106, %108
  br label %land.end.7

land.end.7:
  %110 = phi i1 [ false, %land.end.8 ], [ %109, %land.rhs.7 ]
  br i1 %110, label %while.body.1, label %while.end.1

while.body.1:
  %111 = load i32, i32* %j.addr, align 4
  %112 = sub nsw i32 %111, 1
  store i32 %112, i32* %k.addr.1, align 4
  %113 = load i32, i32* %k.addr.1, align 4
  %114 = sext i32 %113 to i64
  %115 = bitcast i8* %91 to %struct.Item**
  %116 = getelementptr inbounds %struct.Item*, %struct.Item** %115, i64 %114
  %117 = load %struct.Item*, %struct.Item** %116, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %118 = load i32, i32* %i.addr, align 4
  %119 = sext i32 %118 to i64
  %120 = bitcast i8* %95 to %struct.Item**
  %121 = getelementptr inbounds %struct.Item*, %struct.Item** %120, i64 %119
  %122 = load %struct.Item*, %struct.Item** %121, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %123 = call double @byKey$(%struct.Item* %117, %struct.Item* %122)
  %124 = fcmp ogt double %123, 0x0000000000000000
  %125 = xor i1 %124, true
  br i1 %125, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %126 = load i32, i32* %k.addr.1, align 4
  %127 = icmp slt i32 %126, 0
  br label %lor.end.2

lor.end.2:
  %128 = phi i1 [ true, %while.body.1 ], [ %127, %lor.rhs.2 ]
  br i1 %128, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %129 = load i32, i32* %k.addr.1, align 4
  %130 = sitofp i64 %89 to double
  %131 = call i32 @llvm.fptosi.sat.i32.f64(double %130)
  %132 = icmp sge i32 %129, %131
  br label %lor.end.1

lor.end.1:
  %133 = phi i1 [ true, %lor.end.2 ], [ %132, %lor.rhs.1 ]
  br i1 %133, label %lor.end, label %lor.rhs

lor.rhs:
  %134 = load i32, i32* %j.addr, align 4
  %135 = sitofp i64 %89 to double
  %136 = call i32 @llvm.fptosi.sat.i32.f64(double %135)
  %137 = icmp sge i32 %134, %136
  br label %lor.end

lor.end:
  %138 = phi i1 [ true, %lor.end.1 ], [ %137, %lor.rhs ]
  br i1 %138, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %139 = load i32, i32* %j.addr, align 4
  %140 = sext i32 %139 to i64
  %141 = load i32, i32* %k.addr.1, align 4
  %142 = sext i32 %141 to i64
  %143 = bitcast i8* %91 to %struct.Item**
  %144 = getelementptr inbounds %struct.Item*, %struct.Item** %143, i64 %142
  %145 = load %struct.Item*, %struct.Item** %144, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %146 = bitcast i8* %91 to %struct.Item**
  %147 = getelementptr inbounds %struct.Item*, %struct.Item** %146, i64 %140
  store %struct.Item* %145, %struct.Item** %147, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %148 = load i32, i32* %k.addr.1, align 4
  store i32 %148, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %149 = load i32, i32* %i.addr, align 4
  %150 = sitofp i64 %79 to double
  %151 = call i32 @llvm.fptosi.sat.i32.f64(double %150)
  %152 = icmp slt i32 %149, %151
  br i1 %152, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %153 = load i32, i32* %j.addr, align 4
  %154 = icmp sge i32 %153, 0
  br label %land.end.11

land.end.11:
  %155 = phi i1 [ false, %while.end.1 ], [ %154, %land.rhs.11 ]
  br i1 %155, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %156 = load i32, i32* %j.addr, align 4
  %157 = sitofp i64 %75 to double
  %158 = call i32 @llvm.fptosi.sat.i32.f64(double %157)
  %159 = icmp slt i32 %156, %158
  br label %land.end.10

land.end.10:
  %160 = phi i1 [ false, %land.end.11 ], [ %159, %land.rhs.10 ]
  br i1 %160, label %if.then.3, label %if.end.3

if.then.3:
  %161 = load i32, i32* %j.addr, align 4
  %162 = sext i32 %161 to i64
  %163 = load i32, i32* %i.addr, align 4
  %164 = sext i32 %163 to i64
  %165 = bitcast i8* %81 to %struct.Item**
  %166 = getelementptr inbounds %struct.Item*, %struct.Item** %165, i64 %164
  %167 = load %struct.Item*, %struct.Item** %166, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %168 = bitcast i8* %77 to %struct.Item**
  %169 = getelementptr inbounds %struct.Item*, %struct.Item** %168, i64 %162
  store %struct.Item* %167, %struct.Item** %169, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %170 = load i32, i32* %i.addr, align 4
  %171 = add nsw i32 %170, 1
  store i32 %171, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$$Item$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width) #2 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$$Item$fn.5.byKey(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.mergeRuns$f64$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi) #2 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = sitofp i64 %4 to double
  %6 = call i32 @llvm.fptosi.sat.i32.f64(double %5)
  %7 = icmp slt i32 %mid, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = sub nsw i32 %mid, 1
  store i32 %9, i32* %last.addr, align 4
  %10 = load i32, i32* %last.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %13 = sitofp i64 %12 to double
  %14 = call i32 @llvm.fptosi.sat.i32.f64(double %13)
  %15 = icmp slt i32 %10, %14
  br i1 %15, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %16 = load i32, i32* %last.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %20 = bitcast i8* %19 to double*
  %21 = getelementptr inbounds double, double* %20, i64 %17
  %22 = load double, double* %21, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %23 = sext i32 %mid to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %26 = bitcast i8* %25 to double*
  %27 = getelementptr inbounds double, double* %26, i64 %23
  %28 = load double, double* %27, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %29 = call double @nish_main$arrow0(double %22, double %28)
  %30 = fcmp ogt double %29, 0x0000000000000000
  %31 = xor i1 %30, true
  br label %land.end.2

land.end.2:
  %32 = phi i1 [ false, %if.then ], [ %31, %land.rhs.2 ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$f64(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %41 = load i32, i32* %k.addr, align 4
  %42 = icmp sge i32 %41, 0
  br i1 %42, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp slt i32 %43, %hi
  br label %land.end.3

land.end.3:
  %45 = phi i1 [ false, %for.cond ], [ %44, %land.rhs.3 ]
  br i1 %45, label %for.body, label %for.end

for.body:
  %46 = load i32, i32* %i.addr, align 4
  %47 = icmp sge i32 %46, %mid
  store i1 %47, i1* %right.addr, align 1
  %48 = load i1, i1* %right.addr, align 1
  %49 = xor i1 %48, true
  br i1 %49, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %50 = load i32, i32* %j.addr, align 4
  %51 = icmp slt i32 %50, %hi
  br label %land.end.8

land.end.8:
  %52 = phi i1 [ false, %for.body ], [ %51, %land.rhs.8 ]
  br i1 %52, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %53 = load i32, i32* %i.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.7

land.end.7:
  %55 = phi i1 [ false, %land.end.8 ], [ %54, %land.rhs.7 ]
  br i1 %55, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %56 = load i32, i32* %i.addr, align 4
  %57 = sitofp i64 %34 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.6

land.end.6:
  %60 = phi i1 [ false, %land.end.7 ], [ %59, %land.rhs.6 ]
  br i1 %60, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %61 = load i32, i32* %j.addr, align 4
  %62 = icmp sge i32 %61, 0
  br label %land.end.5

land.end.5:
  %63 = phi i1 [ false, %land.end.6 ], [ %62, %land.rhs.5 ]
  br i1 %63, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %64 = load i32, i32* %j.addr, align 4
  %65 = sitofp i64 %34 to double
  %66 = call i32 @llvm.fptosi.sat.i32.f64(double %65)
  %67 = icmp slt i32 %64, %66
  br label %land.end.4

land.end.4:
  %68 = phi i1 [ false, %land.end.5 ], [ %67, %land.rhs.4 ]
  br i1 %68, label %if.then.2, label %if.end.2

if.then.2:
  %69 = load i32, i32* %i.addr, align 4
  %70 = sext i32 %69 to i64
  %71 = bitcast i8* %36 to double*
  %72 = getelementptr inbounds double, double* %71, i64 %70
  %73 = load double, double* %72, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %74 = load i32, i32* %j.addr, align 4
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %36 to double*
  %77 = getelementptr inbounds double, double* %76, i64 %75
  %78 = load double, double* %77, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %79 = call double @nish_main$arrow0(double %73, double %78)
  %80 = fcmp ogt double %79, 0x0000000000000000
  store i1 %80, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %81 = load i1, i1* %right.addr, align 1
  br i1 %81, label %if.then.3, label %if.else

if.then.3:
  %82 = load i32, i32* %j.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %84 = load i32, i32* %j.addr, align 4
  %85 = sitofp i64 %34 to double
  %86 = call i32 @llvm.fptosi.sat.i32.f64(double %85)
  %87 = icmp slt i32 %84, %86
  br label %land.end.10

land.end.10:
  %88 = phi i1 [ false, %if.then.3 ], [ %87, %land.rhs.10 ]
  br i1 %88, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %89 = load i32, i32* %k.addr, align 4
  %90 = sitofp i64 %38 to double
  %91 = call i32 @llvm.fptosi.sat.i32.f64(double %90)
  %92 = icmp slt i32 %89, %91
  br label %land.end.9

land.end.9:
  %93 = phi i1 [ false, %land.end.10 ], [ %92, %land.rhs.9 ]
  br i1 %93, label %if.then.4, label %if.end.4

if.then.4:
  %94 = load i32, i32* %k.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = load i32, i32* %j.addr, align 4
  %97 = sext i32 %96 to i64
  %98 = bitcast i8* %36 to double*
  %99 = getelementptr inbounds double, double* %98, i64 %97
  %100 = load double, double* %99, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %101 = bitcast i8* %40 to double*
  %102 = getelementptr inbounds double, double* %101, i64 %95
  store double %100, double* %102, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.4

if.end.4:
  %103 = load i32, i32* %j.addr, align 4
  %104 = add i32 %103, 1
  store i32 %104, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %105 = load i32, i32* %i.addr, align 4
  %106 = icmp sge i32 %105, 0
  br i1 %106, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %107 = load i32, i32* %i.addr, align 4
  %108 = sitofp i64 %34 to double
  %109 = call i32 @llvm.fptosi.sat.i32.f64(double %108)
  %110 = icmp slt i32 %107, %109
  br label %land.end.12

land.end.12:
  %111 = phi i1 [ false, %if.else ], [ %110, %land.rhs.12 ]
  br i1 %111, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %112 = load i32, i32* %k.addr, align 4
  %113 = sitofp i64 %38 to double
  %114 = call i32 @llvm.fptosi.sat.i32.f64(double %113)
  %115 = icmp slt i32 %112, %114
  br label %land.end.11

land.end.11:
  %116 = phi i1 [ false, %land.end.12 ], [ %115, %land.rhs.11 ]
  br i1 %116, label %if.then.5, label %if.end.5

if.then.5:
  %117 = load i32, i32* %k.addr, align 4
  %118 = sext i32 %117 to i64
  %119 = load i32, i32* %i.addr, align 4
  %120 = sext i32 %119 to i64
  %121 = bitcast i8* %36 to double*
  %122 = getelementptr inbounds double, double* %121, i64 %120
  %123 = load double, double* %122, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %124 = bitcast i8* %40 to double*
  %125 = getelementptr inbounds double, double* %124, i64 %118
  store double %123, double* %125, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.5

if.end.5:
  %126 = load i32, i32* %i.addr, align 4
  %127 = add i32 %126, 1
  store i32 %127, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %128 = load i32, i32* %k.addr, align 4
  %129 = add nsw i32 %128, 1
  store i32 %129, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.mergeRuns$f64$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi) #2 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = sitofp i64 %4 to double
  %6 = call i32 @llvm.fptosi.sat.i32.f64(double %5)
  %7 = icmp slt i32 %mid, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = sub nsw i32 %mid, 1
  store i32 %9, i32* %last.addr, align 4
  %10 = load i32, i32* %last.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %13 = sitofp i64 %12 to double
  %14 = call i32 @llvm.fptosi.sat.i32.f64(double %13)
  %15 = icmp slt i32 %10, %14
  br i1 %15, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %16 = load i32, i32* %last.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %20 = bitcast i8* %19 to double*
  %21 = getelementptr inbounds double, double* %20, i64 %17
  %22 = load double, double* %21, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %23 = sext i32 %mid to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %26 = bitcast i8* %25 to double*
  %27 = getelementptr inbounds double, double* %26, i64 %23
  %28 = load double, double* %27, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %29 = call double @nish_main$arrow1(double %22, double %28)
  %30 = fcmp ogt double %29, 0x0000000000000000
  %31 = xor i1 %30, true
  br label %land.end.2

land.end.2:
  %32 = phi i1 [ false, %if.then ], [ %31, %land.rhs.2 ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$f64(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %41 = load i32, i32* %k.addr, align 4
  %42 = icmp sge i32 %41, 0
  br i1 %42, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp slt i32 %43, %hi
  br label %land.end.3

land.end.3:
  %45 = phi i1 [ false, %for.cond ], [ %44, %land.rhs.3 ]
  br i1 %45, label %for.body, label %for.end

for.body:
  %46 = load i32, i32* %i.addr, align 4
  %47 = icmp sge i32 %46, %mid
  store i1 %47, i1* %right.addr, align 1
  %48 = load i1, i1* %right.addr, align 1
  %49 = xor i1 %48, true
  br i1 %49, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %50 = load i32, i32* %j.addr, align 4
  %51 = icmp slt i32 %50, %hi
  br label %land.end.8

land.end.8:
  %52 = phi i1 [ false, %for.body ], [ %51, %land.rhs.8 ]
  br i1 %52, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %53 = load i32, i32* %i.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.7

land.end.7:
  %55 = phi i1 [ false, %land.end.8 ], [ %54, %land.rhs.7 ]
  br i1 %55, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %56 = load i32, i32* %i.addr, align 4
  %57 = sitofp i64 %34 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.6

land.end.6:
  %60 = phi i1 [ false, %land.end.7 ], [ %59, %land.rhs.6 ]
  br i1 %60, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %61 = load i32, i32* %j.addr, align 4
  %62 = icmp sge i32 %61, 0
  br label %land.end.5

land.end.5:
  %63 = phi i1 [ false, %land.end.6 ], [ %62, %land.rhs.5 ]
  br i1 %63, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %64 = load i32, i32* %j.addr, align 4
  %65 = sitofp i64 %34 to double
  %66 = call i32 @llvm.fptosi.sat.i32.f64(double %65)
  %67 = icmp slt i32 %64, %66
  br label %land.end.4

land.end.4:
  %68 = phi i1 [ false, %land.end.5 ], [ %67, %land.rhs.4 ]
  br i1 %68, label %if.then.2, label %if.end.2

if.then.2:
  %69 = load i32, i32* %i.addr, align 4
  %70 = sext i32 %69 to i64
  %71 = bitcast i8* %36 to double*
  %72 = getelementptr inbounds double, double* %71, i64 %70
  %73 = load double, double* %72, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %74 = load i32, i32* %j.addr, align 4
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %36 to double*
  %77 = getelementptr inbounds double, double* %76, i64 %75
  %78 = load double, double* %77, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %79 = call double @nish_main$arrow1(double %73, double %78)
  %80 = fcmp ogt double %79, 0x0000000000000000
  store i1 %80, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %81 = load i1, i1* %right.addr, align 1
  br i1 %81, label %if.then.3, label %if.else

if.then.3:
  %82 = load i32, i32* %j.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %84 = load i32, i32* %j.addr, align 4
  %85 = sitofp i64 %34 to double
  %86 = call i32 @llvm.fptosi.sat.i32.f64(double %85)
  %87 = icmp slt i32 %84, %86
  br label %land.end.10

land.end.10:
  %88 = phi i1 [ false, %if.then.3 ], [ %87, %land.rhs.10 ]
  br i1 %88, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %89 = load i32, i32* %k.addr, align 4
  %90 = sitofp i64 %38 to double
  %91 = call i32 @llvm.fptosi.sat.i32.f64(double %90)
  %92 = icmp slt i32 %89, %91
  br label %land.end.9

land.end.9:
  %93 = phi i1 [ false, %land.end.10 ], [ %92, %land.rhs.9 ]
  br i1 %93, label %if.then.4, label %if.end.4

if.then.4:
  %94 = load i32, i32* %k.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = load i32, i32* %j.addr, align 4
  %97 = sext i32 %96 to i64
  %98 = bitcast i8* %36 to double*
  %99 = getelementptr inbounds double, double* %98, i64 %97
  %100 = load double, double* %99, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %101 = bitcast i8* %40 to double*
  %102 = getelementptr inbounds double, double* %101, i64 %95
  store double %100, double* %102, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.4

if.end.4:
  %103 = load i32, i32* %j.addr, align 4
  %104 = add i32 %103, 1
  store i32 %104, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %105 = load i32, i32* %i.addr, align 4
  %106 = icmp sge i32 %105, 0
  br i1 %106, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %107 = load i32, i32* %i.addr, align 4
  %108 = sitofp i64 %34 to double
  %109 = call i32 @llvm.fptosi.sat.i32.f64(double %108)
  %110 = icmp slt i32 %107, %109
  br label %land.end.12

land.end.12:
  %111 = phi i1 [ false, %if.else ], [ %110, %land.rhs.12 ]
  br i1 %111, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %112 = load i32, i32* %k.addr, align 4
  %113 = sitofp i64 %38 to double
  %114 = call i32 @llvm.fptosi.sat.i32.f64(double %113)
  %115 = icmp slt i32 %112, %114
  br label %land.end.11

land.end.11:
  %116 = phi i1 [ false, %land.end.12 ], [ %115, %land.rhs.11 ]
  br i1 %116, label %if.then.5, label %if.end.5

if.then.5:
  %117 = load i32, i32* %k.addr, align 4
  %118 = sext i32 %117 to i64
  %119 = load i32, i32* %i.addr, align 4
  %120 = sext i32 %119 to i64
  %121 = bitcast i8* %36 to double*
  %122 = getelementptr inbounds double, double* %121, i64 %120
  %123 = load double, double* %122, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  %124 = bitcast i8* %40 to double*
  %125 = getelementptr inbounds double, double* %124, i64 %118
  store double %123, double* %125, align 8, !alias.scope !10, !noalias !9, !tbaa !18
  br label %if.end.5

if.end.5:
  %126 = load i32, i32* %i.addr, align 4
  %127 = add i32 %126, 1
  store i32 %127, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %128 = load i32, i32* %k.addr, align 4
  %129 = add nsw i32 %128, 1
  store i32 %129, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.mergeRuns$$Item$fn.5.byKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi) #2 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %5 = sitofp i64 %4 to double
  %6 = call i32 @llvm.fptosi.sat.i32.f64(double %5)
  %7 = icmp slt i32 %mid, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = sub nsw i32 %mid, 1
  store i32 %9, i32* %last.addr, align 4
  %10 = load i32, i32* %last.addr, align 4
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %13 = sitofp i64 %12 to double
  %14 = call i32 @llvm.fptosi.sat.i32.f64(double %13)
  %15 = icmp slt i32 %10, %14
  br i1 %15, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %16 = load i32, i32* %last.addr, align 4
  %17 = sext i32 %16 to i64
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %20 = bitcast i8* %19 to %struct.Item**
  %21 = getelementptr inbounds %struct.Item*, %struct.Item** %20, i64 %17
  %22 = load %struct.Item*, %struct.Item** %21, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %23 = sext i32 %mid to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %26 = bitcast i8* %25 to %struct.Item**
  %27 = getelementptr inbounds %struct.Item*, %struct.Item** %26, i64 %23
  %28 = load %struct.Item*, %struct.Item** %27, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %29 = call double @byKey$(%struct.Item* %22, %struct.Item* %28)
  %30 = fcmp ogt double %29, 0x0000000000000000
  %31 = xor i1 %30, true
  br label %land.end.2

land.end.2:
  %32 = phi i1 [ false, %if.then ], [ %31, %land.rhs.2 ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$$Item(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !9, !noalias !10, !tbaa !14
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !9, !noalias !10, !tbaa !16
  br label %for.cond

for.cond:
  %41 = load i32, i32* %k.addr, align 4
  %42 = icmp sge i32 %41, 0
  br i1 %42, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %43 = load i32, i32* %k.addr, align 4
  %44 = icmp slt i32 %43, %hi
  br label %land.end.3

land.end.3:
  %45 = phi i1 [ false, %for.cond ], [ %44, %land.rhs.3 ]
  br i1 %45, label %for.body, label %for.end

for.body:
  %46 = load i32, i32* %i.addr, align 4
  %47 = icmp sge i32 %46, %mid
  store i1 %47, i1* %right.addr, align 1
  %48 = load i1, i1* %right.addr, align 1
  %49 = xor i1 %48, true
  br i1 %49, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %50 = load i32, i32* %j.addr, align 4
  %51 = icmp slt i32 %50, %hi
  br label %land.end.8

land.end.8:
  %52 = phi i1 [ false, %for.body ], [ %51, %land.rhs.8 ]
  br i1 %52, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %53 = load i32, i32* %i.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.7

land.end.7:
  %55 = phi i1 [ false, %land.end.8 ], [ %54, %land.rhs.7 ]
  br i1 %55, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %56 = load i32, i32* %i.addr, align 4
  %57 = sitofp i64 %34 to double
  %58 = call i32 @llvm.fptosi.sat.i32.f64(double %57)
  %59 = icmp slt i32 %56, %58
  br label %land.end.6

land.end.6:
  %60 = phi i1 [ false, %land.end.7 ], [ %59, %land.rhs.6 ]
  br i1 %60, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %61 = load i32, i32* %j.addr, align 4
  %62 = icmp sge i32 %61, 0
  br label %land.end.5

land.end.5:
  %63 = phi i1 [ false, %land.end.6 ], [ %62, %land.rhs.5 ]
  br i1 %63, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %64 = load i32, i32* %j.addr, align 4
  %65 = sitofp i64 %34 to double
  %66 = call i32 @llvm.fptosi.sat.i32.f64(double %65)
  %67 = icmp slt i32 %64, %66
  br label %land.end.4

land.end.4:
  %68 = phi i1 [ false, %land.end.5 ], [ %67, %land.rhs.4 ]
  br i1 %68, label %if.then.2, label %if.end.2

if.then.2:
  %69 = load i32, i32* %i.addr, align 4
  %70 = sext i32 %69 to i64
  %71 = bitcast i8* %36 to %struct.Item**
  %72 = getelementptr inbounds %struct.Item*, %struct.Item** %71, i64 %70
  %73 = load %struct.Item*, %struct.Item** %72, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %74 = load i32, i32* %j.addr, align 4
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %36 to %struct.Item**
  %77 = getelementptr inbounds %struct.Item*, %struct.Item** %76, i64 %75
  %78 = load %struct.Item*, %struct.Item** %77, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %79 = call double @byKey$(%struct.Item* %73, %struct.Item* %78)
  %80 = fcmp ogt double %79, 0x0000000000000000
  store i1 %80, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %81 = load i1, i1* %right.addr, align 1
  br i1 %81, label %if.then.3, label %if.else

if.then.3:
  %82 = load i32, i32* %j.addr, align 4
  %83 = icmp sge i32 %82, 0
  br i1 %83, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %84 = load i32, i32* %j.addr, align 4
  %85 = sitofp i64 %34 to double
  %86 = call i32 @llvm.fptosi.sat.i32.f64(double %85)
  %87 = icmp slt i32 %84, %86
  br label %land.end.10

land.end.10:
  %88 = phi i1 [ false, %if.then.3 ], [ %87, %land.rhs.10 ]
  br i1 %88, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %89 = load i32, i32* %k.addr, align 4
  %90 = sitofp i64 %38 to double
  %91 = call i32 @llvm.fptosi.sat.i32.f64(double %90)
  %92 = icmp slt i32 %89, %91
  br label %land.end.9

land.end.9:
  %93 = phi i1 [ false, %land.end.10 ], [ %92, %land.rhs.9 ]
  br i1 %93, label %if.then.4, label %if.end.4

if.then.4:
  %94 = load i32, i32* %k.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = load i32, i32* %j.addr, align 4
  %97 = sext i32 %96 to i64
  %98 = bitcast i8* %36 to %struct.Item**
  %99 = getelementptr inbounds %struct.Item*, %struct.Item** %98, i64 %97
  %100 = load %struct.Item*, %struct.Item** %99, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %101 = bitcast i8* %40 to %struct.Item**
  %102 = getelementptr inbounds %struct.Item*, %struct.Item** %101, i64 %95
  store %struct.Item* %100, %struct.Item** %102, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  br label %if.end.4

if.end.4:
  %103 = load i32, i32* %j.addr, align 4
  %104 = add i32 %103, 1
  store i32 %104, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %105 = load i32, i32* %i.addr, align 4
  %106 = icmp sge i32 %105, 0
  br i1 %106, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %107 = load i32, i32* %i.addr, align 4
  %108 = sitofp i64 %34 to double
  %109 = call i32 @llvm.fptosi.sat.i32.f64(double %108)
  %110 = icmp slt i32 %107, %109
  br label %land.end.12

land.end.12:
  %111 = phi i1 [ false, %if.else ], [ %110, %land.rhs.12 ]
  br i1 %111, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %112 = load i32, i32* %k.addr, align 4
  %113 = sitofp i64 %38 to double
  %114 = call i32 @llvm.fptosi.sat.i32.f64(double %113)
  %115 = icmp slt i32 %112, %114
  br label %land.end.11

land.end.11:
  %116 = phi i1 [ false, %land.end.12 ], [ %115, %land.rhs.11 ]
  br i1 %116, label %if.then.5, label %if.end.5

if.then.5:
  %117 = load i32, i32* %k.addr, align 4
  %118 = sext i32 %117 to i64
  %119 = load i32, i32* %i.addr, align 4
  %120 = sext i32 %119 to i64
  %121 = bitcast i8* %36 to %struct.Item**
  %122 = getelementptr inbounds %struct.Item*, %struct.Item** %121, i64 %120
  %123 = load %struct.Item*, %struct.Item** %122, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  %124 = bitcast i8* %40 to %struct.Item**
  %125 = getelementptr inbounds %struct.Item*, %struct.Item** %124, i64 %118
  store %struct.Item* %123, %struct.Item** %125, align 8, !alias.scope !10, !noalias !9, !tbaa !20
  br label %if.end.5

if.end.5:
  %126 = load i32, i32* %i.addr, align 4
  %127 = add i32 %126, 1
  store i32 %127, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %128 = load i32, i32* %k.addr, align 4
  %129 = add nsw i32 %128, 1
  store i32 %129, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"double", !1, i64 0}
!3 = !{!"Item", !2, i64 0, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{!"nish array"}
!7 = !{!"header", !6}
!8 = !{!"elements", !6}
!9 = !{!7}
!10 = !{!8}
!11 = !{!"header i64", !1, i64 0}
!12 = !{!"header ptr", !1, i64 0}
!13 = !{!"array header", !11, i64 0, !11, i64 8, !12, i64 16}
!14 = !{!13, !11, i64 0}
!15 = !{!13, !11, i64 8}
!16 = !{!13, !12, i64 16}
!17 = !{!"element double", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element ptr", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
