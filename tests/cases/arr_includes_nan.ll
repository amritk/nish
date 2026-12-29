%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define internal noundef zeroext i1 @holds(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, double noundef %x) #0 {
entry:
  %idx.at = alloca i64, align 8
  %0 = fcmp uno double %x, %x
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %3 = load i64, i64* %idx.at, align 8
  %4 = icmp ult i64 %3, %2
  br i1 %4, label %idx.test, label %idx.miss

idx.test:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %6 to double*
  %8 = getelementptr inbounds double, double* %7, i64 %3
  %9 = load double, double* %8, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = fcmp oeq double %9, %x
  %11 = fcmp uno double %9, %9
  %12 = and i1 %11, %0
  %13 = or i1 %10, %12
  br i1 %13, label %idx.found, label %idx.next

idx.next:
  %14 = add i64 %3, 1
  store i64 %14, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %15 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  ret i1 %15
}

define void @nish_main() #1 {
entry:
  %nan.addr = alloca double, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x double], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x double], align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x double], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x double], align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [3 x double], align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x double], align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x double], align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x double], align 8
  %idx.at = alloca i64, align 8
  %nan32.addr = alloca float, align 4
  %singles.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [2 x float], align 8
  %idx.at.1 = alloca i64, align 8
  %idx.at.2 = alloca i64, align 8
  %idx.at.3 = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = fdiv double 0x0000000000000000, 0x0000000000000000
  store double %0, double* %nan.addr, align 8
  %1 = load double, double* %nan.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = bitcast [1 x double]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %4 to double*
  %7 = getelementptr inbounds double, double* %6, i64 0
  store double %1, double* %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = load double, double* %nan.addr, align 8
  %9 = call i1 @holds(%struct.nish_array* %arr.hdr, double %8)
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %14 = bitcast [1 x double]* %arr.data.1 to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %14 to double*
  %17 = getelementptr inbounds double, double* %16, i64 0
  store double 0x3FF0000000000000, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = load double, double* %nan.addr, align 8
  %19 = call i1 @holds(%struct.nish_array* %arr.hdr.1, double %18)
  %20 = select i1 %19, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %21 = call i8* @nish_str_concat(i8* %11, i8* %20)
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %23 = load double, double* %nan.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %26 = bitcast [1 x double]* %arr.data.2 to i8*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %26, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = bitcast i8* %26 to double*
  %29 = getelementptr inbounds double, double* %28, i64 0
  store double %23, double* %29, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %30 = call i1 @holds(%struct.nish_array* %arr.hdr.2, double 0x3FF0000000000000)
  %31 = select i1 %30, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %32 = call i8* @nish_str_concat(i8* %22, i8* %31)
  call void @nish_print(i8* %32)
  %33 = load double, double* %nan.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %36 = bitcast [3 x double]* %arr.data.3 to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = bitcast i8* %36 to double*
  %39 = getelementptr inbounds double, double* %38, i64 0
  store double 0x3FF0000000000000, double* %39, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %40 = getelementptr inbounds double, double* %38, i64 1
  store double %33, double* %40, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %41 = getelementptr inbounds double, double* %38, i64 2
  store double 0x4000000000000000, double* %41, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %42 = call i1 @holds(%struct.nish_array* %arr.hdr.3, double 0x4000000000000000)
  %43 = select i1 %42, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %45 = load double, double* %nan.addr, align 8
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 3, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 3, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %48 = bitcast [3 x double]* %arr.data.4 to i8*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast i8* %48 to double*
  %51 = getelementptr inbounds double, double* %50, i64 0
  store double 0x3FF0000000000000, double* %51, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %52 = getelementptr inbounds double, double* %50, i64 1
  store double 0x4000000000000000, double* %52, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %53 = getelementptr inbounds double, double* %50, i64 2
  store double %45, double* %53, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %54 = load double, double* %nan.addr, align 8
  %55 = call i1 @holds(%struct.nish_array* %arr.hdr.4, double %54)
  %56 = select i1 %55, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %57 = call i8* @nish_str_concat(i8* %44, i8* %56)
  call void @nish_print(i8* %57)
  %58 = fneg double 0x0000000000000000
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 1, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 1, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %61 = bitcast [1 x double]* %arr.data.5 to i8*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %61, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %61 to double*
  %64 = getelementptr inbounds double, double* %63, i64 0
  store double %58, double* %64, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %65 = call i1 @holds(%struct.nish_array* %arr.hdr.5, double 0x0000000000000000)
  %66 = select i1 %65, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 1, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 1, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %70 = bitcast [1 x double]* %arr.data.6 to i8*
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %70, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %70 to double*
  %73 = getelementptr inbounds double, double* %72, i64 0
  store double 0x0000000000000000, double* %73, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %74 = fneg double 0x0000000000000000
  %75 = call i1 @holds(%struct.nish_array* %arr.hdr.6, double %74)
  %76 = select i1 %75, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %77 = call i8* @nish_str_concat(i8* %67, i8* %76)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 0, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 0, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* null, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %82 = load double, double* %nan.addr, align 8
  %83 = call i1 @holds(%struct.nish_array* %arr.hdr.7, double %82)
  %84 = select i1 %83, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %85 = call i8* @nish_str_concat(i8* %78, i8* %84)
  call void @nish_print(i8* %85)
  %86 = load double, double* %nan.addr, align 8
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %88, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %89 = bitcast [1 x double]* %arr.data.7 to i8*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %89, i8** %90, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %91 = bitcast i8* %89 to double*
  %92 = getelementptr inbounds double, double* %91, i64 0
  store double %86, double* %92, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %xs.addr, align 8
  %93 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %94 = load double, double* %nan.addr, align 8
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %96 = load i64, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %97 = load i64, i64* %idx.at, align 8
  %98 = icmp ult i64 %97, %96
  br i1 %98, label %idx.test, label %idx.miss

idx.test:
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 2
  %100 = load i8*, i8** %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = bitcast i8* %100 to double*
  %102 = getelementptr inbounds double, double* %101, i64 %97
  %103 = load double, double* %102, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %104 = fcmp oeq double %103, %94
  br i1 %104, label %idx.found, label %idx.next

idx.next:
  %105 = add i64 %97, 1
  store i64 %105, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %106 = phi i64 [ %97, %idx.test ], [ -1, %idx.miss ]
  %107 = trunc i64 %106 to i32
  %108 = call i8* @nish_str_from_i32(i32 %107)
  call void @nish_print(i8* %108)
  %109 = load double, double* %nan.addr, align 8
  %110 = fptrunc double %109 to float
  store float %110, float* %nan32.addr, align 4
  %111 = load float, float* %nan32.addr, align 4
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 2, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 2, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %114 = bitcast [2 x float]* %arr.data.8 to i8*
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %114, i8** %115, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %116 = bitcast i8* %114 to float*
  %117 = getelementptr inbounds float, float* %116, i64 0
  store float 0x3FE0000000000000, float* %117, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %118 = getelementptr inbounds float, float* %116, i64 1
  store float %111, float* %118, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %singles.addr, align 8
  %119 = load %struct.nish_array*, %struct.nish_array** %singles.addr, align 8
  %120 = load float, float* %nan32.addr, align 4
  %121 = fcmp uno float %120, %120
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  %123 = load i64, i64* %122, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.scan.1:
  %124 = load i64, i64* %idx.at.1, align 8
  %125 = icmp ult i64 %124, %123
  br i1 %125, label %idx.test.1, label %idx.miss.1

idx.test.1:
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 2
  %127 = load i8*, i8** %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %128 = bitcast i8* %127 to float*
  %129 = getelementptr inbounds float, float* %128, i64 %124
  %130 = load float, float* %129, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %131 = fcmp oeq float %130, %120
  %132 = fcmp uno float %130, %130
  %133 = and i1 %132, %121
  %134 = or i1 %131, %133
  br i1 %134, label %idx.found.1, label %idx.next.1

idx.next.1:
  %135 = add i64 %124, 1
  store i64 %135, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.miss.1:
  br label %idx.found.1

idx.found.1:
  %136 = phi i1 [ true, %idx.test.1 ], [ false, %idx.miss.1 ]
  %137 = select i1 %136, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %138 = call i8* @nish_str_concat(i8* %137, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %139 = load %struct.nish_array*, %struct.nish_array** %singles.addr, align 8
  %140 = fcmp uno float 0x3FE0000000000000, 0x3FE0000000000000
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  %142 = load i64, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.scan.2:
  %143 = load i64, i64* %idx.at.2, align 8
  %144 = icmp ult i64 %143, %142
  br i1 %144, label %idx.test.2, label %idx.miss.2

idx.test.2:
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  %146 = load i8*, i8** %145, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %147 = bitcast i8* %146 to float*
  %148 = getelementptr inbounds float, float* %147, i64 %143
  %149 = load float, float* %148, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %150 = fcmp oeq float %149, 0x3FE0000000000000
  %151 = fcmp uno float %149, %149
  %152 = and i1 %151, %140
  %153 = or i1 %150, %152
  br i1 %153, label %idx.found.2, label %idx.next.2

idx.next.2:
  %154 = add i64 %143, 1
  store i64 %154, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.miss.2:
  br label %idx.found.2

idx.found.2:
  %155 = phi i1 [ true, %idx.test.2 ], [ false, %idx.miss.2 ]
  %156 = select i1 %155, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %157 = call i8* @nish_str_concat(i8* %138, i8* %156)
  %158 = call i8* @nish_str_concat(i8* %157, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %159 = load %struct.nish_array*, %struct.nish_array** %singles.addr, align 8
  %160 = fcmp uno float 0x3FF0000000000000, 0x3FF0000000000000
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 0
  %162 = load i64, i64* %161, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.scan.3:
  %163 = load i64, i64* %idx.at.3, align 8
  %164 = icmp ult i64 %163, %162
  br i1 %164, label %idx.test.3, label %idx.miss.3

idx.test.3:
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 2
  %166 = load i8*, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %167 = bitcast i8* %166 to float*
  %168 = getelementptr inbounds float, float* %167, i64 %163
  %169 = load float, float* %168, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %170 = fcmp oeq float %169, 0x3FF0000000000000
  %171 = fcmp uno float %169, %169
  %172 = and i1 %171, %160
  %173 = or i1 %170, %172
  br i1 %173, label %idx.found.3, label %idx.next.3

idx.next.3:
  %174 = add i64 %163, 1
  store i64 %174, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.miss.3:
  br label %idx.found.3

idx.found.3:
  %175 = phi i1 [ true, %idx.test.3 ], [ false, %idx.miss.3 ]
  %176 = select i1 %175, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %177 = call i8* @nish_str_concat(i8* %158, i8* %176)
  call void @nish_print(i8* %177)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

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
!11 = !{!9, !8, i64 16}
!12 = !{!"element double", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element float", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
