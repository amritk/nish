%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.u8.bool = type { i1, i8, i1 }
%struct.nish_result.i16.bool = type { i1, i16, i1 }
%struct.nish_result.u32.bool = type { i1, i32, i1 }
%struct.nish_result.i64.bool = type { i1, i64, i1 }
%struct.nish_result.u64.bool = type { i1, i64, i1 }
%struct.nish_result.f32.bool = type { i1, float, i1 }
%struct.nish_result.f64.bool = type { i1, double, i1 }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2

define noundef i32 @nish_main() #0 {
entry:
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8], align 8
  %shorts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i16], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x i32], align 8
  %wide.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x i64], align 8
  %huge.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i64], align 8
  %singles.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [2 x float], align 8
  %doubles.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [2 x double], align 8
  %packed.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [3 x double], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [2 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 1, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 250, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %8 = call { i1, i32, i32 } @nish.findScalar$u8$fn.16.nish_main$arrow0(%struct.nish_array* %7)
  %9 = extractvalue { i1, i32, i32 } %8, 0
  %10 = extractvalue { i1, i32, i32 } %8, 1
  %11 = trunc i32 %10 to i8
  %12 = select i1 %9, i8 %11, i8 0
  %13 = zext i8 %12 to i64
  %14 = call i8* @nish_str_from_u64(i64 %13)
  call void @nish_print(i8* %14)
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast [2 x i16]* %arr.data.1 to i8*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %17, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %17 to i16*
  %20 = getelementptr inbounds i16, i16* %19, i64 0
  store i16 5, i16* %20, align 2, !alias.scope !4, !noalias !3, !tbaa !16
  %21 = getelementptr inbounds i16, i16* %19, i64 1
  store i16 -300, i16* %21, align 2, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %shorts.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %shorts.addr, align 8
  %23 = call { i1, i32, i32 } @nish.findScalar$i16$fn.16.nish_main$arrow1(%struct.nish_array* %22)
  %24 = extractvalue { i1, i32, i32 } %23, 0
  %25 = extractvalue { i1, i32, i32 } %23, 1
  %26 = trunc i32 %25 to i16
  %27 = select i1 %24, i16 %26, i16 0
  %28 = sext i16 %27 to i32
  %29 = call i8* @nish_str_from_i32(i32 %28)
  call void @nish_print(i8* %29)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast [2 x i32]* %arr.data.2 to i8*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %32 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 0
  store i32 1, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !18
  %36 = getelementptr inbounds i32, i32* %34, i64 1
  store i32 4000000000, i32* %36, align 4, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %words.addr, align 8
  %37 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %38 = call { i1, i32, i32 } @nish.findScalar$u32$fn.16.nish_main$arrow2(%struct.nish_array* %37)
  %39 = extractvalue { i1, i32, i32 } %38, 0
  %40 = extractvalue { i1, i32, i32 } %38, 1
  %41 = select i1 %39, i32 %40, i32 0
  %42 = zext i32 %41 to i64
  %43 = call i8* @nish_str_from_u64(i64 %42)
  call void @nish_print(i8* %43)
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast [2 x i64]* %arr.data.3 to i8*
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %46, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %48 = bitcast i8* %46 to i64*
  %49 = getelementptr inbounds i64, i64* %48, i64 0
  store i64 1, i64* %49, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %50 = getelementptr inbounds i64, i64* %48, i64 1
  store i64 -9000000000, i64* %50, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %wide.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %52 = call { i1, i64, i64 } @nish.findScalar$i64$fn.16.nish_main$arrow3(%struct.nish_array* %51)
  %53 = extractvalue { i1, i64, i64 } %52, 0
  %54 = extractvalue { i1, i64, i64 } %52, 1
  %55 = xor i1 %53, true
  br i1 %55, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %56 = call i8* @nish_str_from_i64(i64 %54)
  br label %cond.end

cond.end:
  %57 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true ], [ %56, %cond.false ]
  call void @nish_print(i8* %57)
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast [2 x i64]* %arr.data.4 to i8*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %60, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %60 to i64*
  %63 = getelementptr inbounds i64, i64* %62, i64 0
  store i64 1, i64* %63, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %64 = getelementptr inbounds i64, i64* %62, i64 1
  store i64 9000000000000, i64* %64, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %huge.addr, align 8
  %65 = load %struct.nish_array*, %struct.nish_array** %huge.addr, align 8
  %66 = call { i1, i64, i64 } @nish.findScalar$u64$fn.16.nish_main$arrow4(%struct.nish_array* %65)
  %67 = extractvalue { i1, i64, i64 } %66, 0
  %68 = extractvalue { i1, i64, i64 } %66, 1
  %69 = xor i1 %67, true
  br i1 %69, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %70 = call i8* @nish_str_from_u64(i64 %68)
  br label %cond.end.1

cond.end.1:
  %71 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true.1 ], [ %70, %cond.false.1 ]
  call void @nish_print(i8* %71)
  %72 = fneg float 0x4002000000000000
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 2, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 2, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = bitcast [2 x float]* %arr.data.5 to i8*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %75, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %77 = bitcast i8* %75 to float*
  %78 = getelementptr inbounds float, float* %77, i64 0
  store float 0x3FE0000000000000, float* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !22
  %79 = getelementptr inbounds float, float* %77, i64 1
  store float %72, float* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !22
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %singles.addr, align 8
  %80 = load %struct.nish_array*, %struct.nish_array** %singles.addr, align 8
  %81 = call { i1, i32, i32 } @nish.findScalar$f32$fn.16.nish_main$arrow5(%struct.nish_array* %80)
  %82 = extractvalue { i1, i32, i32 } %81, 0
  %83 = extractvalue { i1, i32, i32 } %81, 1
  %84 = bitcast i32 %83 to float
  %85 = xor i1 %82, true
  br i1 %85, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %86 = fpext float %84 to double
  %87 = call i8* @nish_str_from_f64(double %86)
  br label %cond.end.2

cond.end.2:
  %88 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true.2 ], [ %87, %cond.false.2 ]
  call void @nish_print(i8* %88)
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %91 = bitcast [2 x double]* %arr.data.6 to i8*
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %91, i8** %92, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %93 = bitcast i8* %91 to double*
  %94 = getelementptr inbounds double, double* %93, i64 0
  store double 0x3FE0000000000000, double* %94, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %95 = getelementptr inbounds double, double* %93, i64 1
  store double 0x3FB999999999999A, double* %95, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %doubles.addr, align 8
  %96 = load %struct.nish_array*, %struct.nish_array** %doubles.addr, align 8
  %97 = call { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow6(%struct.nish_array* %96)
  %98 = extractvalue { i1, i64, i64 } %97, 0
  %99 = extractvalue { i1, i64, i64 } %97, 1
  %100 = bitcast i64 %99 to double
  %101 = xor i1 %98, true
  br i1 %101, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %102 = call i8* @nish_str_from_f64(double %100)
  br label %cond.end.3

cond.end.3:
  %103 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true.3 ], [ %102, %cond.false.3 ]
  call void @nish_print(i8* %103)
  %104 = load %struct.nish_array*, %struct.nish_array** %doubles.addr, align 8
  %105 = call { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow7(%struct.nish_array* %104)
  %106 = extractvalue { i1, i64, i64 } %105, 0
  %107 = extractvalue { i1, i64, i64 } %105, 1
  %108 = bitcast i64 %107 to double
  %109 = xor i1 %106, true
  br i1 %109, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  %110 = call i8* @nish_str_from_f64(double %108)
  br label %cond.end.4

cond.end.4:
  %111 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true.4 ], [ %110, %cond.false.4 ]
  call void @nish_print(i8* %111)
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 3, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 3, i64* %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %114 = mul i64 3, 8
  %115 = bitcast [3 x double]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %115, i8 0, i64 %114, i1 false), !alias.scope !4, !noalias !3
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %115, i8** %116, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %packed.addr, align 8
  %117 = load %struct.nish_array*, %struct.nish_array** %packed.addr, align 8
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %117, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %119 to double*
  %121 = getelementptr inbounds double, double* %120, i64 2
  store double 0x3FF8000000000000, double* %121, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  %122 = load %struct.nish_array*, %struct.nish_array** %packed.addr, align 8
  %123 = call { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow8(%struct.nish_array* %122)
  %124 = extractvalue { i1, i64, i64 } %123, 0
  %125 = extractvalue { i1, i64, i64 } %123, 1
  %126 = bitcast i64 %125 to double
  %127 = xor i1 %124, true
  br i1 %127, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  %128 = call i8* @nish_str_from_f64(double %126)
  br label %cond.end.5

cond.end.5:
  %129 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.true.5 ], [ %128, %cond.false.5 ]
  call void @nish_print(i8* %129)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @nish_main$arrow0(i8 noundef %x) #1 {
entry:
  %0 = icmp ugt i8 %x, 200
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow1(i16 noundef %x) #1 {
entry:
  %0 = icmp slt i16 %x, 0
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow2(i32 noundef %x) #1 {
entry:
  %0 = icmp ugt i32 %x, 5
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow3(i64 noundef %x) #1 {
entry:
  %0 = icmp slt i64 %x, 0
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow4(i64 noundef %x) #1 {
entry:
  %0 = icmp ugt i64 %x, 5
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow5(float noundef %x) #1 {
entry:
  %0 = fcmp olt float %x, 0x0000000000000000
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow6(double noundef %x) #1 {
entry:
  %0 = fcmp olt double %x, 0x3FE0000000000000
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow7(double noundef %x) #1 {
entry:
  %0 = fcmp ogt double %x, 0x3FF0000000000000
  ret i1 %0
}

define hidden noundef zeroext i1 @nish_main$arrow8(double noundef %x) #1 {
entry:
  %0 = fcmp ogt double %x, 0x3FF0000000000000
  ret i1 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal { i1, i32, i32 } @nish.findScalar$u8$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i8, align 1
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store i8 %18, i8* %x.addr, align 1
  %19 = load i8, i8* %x.addr, align 1
  %20 = call i1 @nish_main$arrow0(i8 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i8, i8* %x.addr, align 1
  %22 = zext i8 %21 to i32
  %23 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %22, 1
  ret { i1, i32, i32 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i32
  %27 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %26, 2
  ret { i1, i32, i32 } %27
}

define internal { i1, i32, i32 } @nish.findScalar$i16$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i16, align 2
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i16*
  %17 = getelementptr inbounds i16, i16* %16, i64 %15
  %18 = load i16, i16* %17, align 2, !alias.scope !4, !noalias !3, !tbaa !16
  store i16 %18, i16* %x.addr, align 2
  %19 = load i16, i16* %x.addr, align 2
  %20 = call i1 @nish_main$arrow1(i16 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i16, i16* %x.addr, align 2
  %22 = zext i16 %21 to i32
  %23 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %22, 1
  ret { i1, i32, i32 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i32
  %27 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %26, 2
  ret { i1, i32, i32 } %27
}

define internal { i1, i32, i32 } @nish.findScalar$u32$fn.16.nish_main$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !18
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @nish_main$arrow2(i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %x.addr, align 4
  %22 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %21, 1
  ret { i1, i32, i32 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i32
  %26 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %25, 2
  ret { i1, i32, i32 } %26
}

define internal { i1, i64, i64 } @nish.findScalar$i64$fn.16.nish_main$arrow3(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store i64 %18, i64* %x.addr, align 8
  %19 = load i64, i64* %x.addr, align 8
  %20 = call i1 @nish_main$arrow3(i64 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i64, i64* %x.addr, align 8
  %22 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %21, 1
  ret { i1, i64, i64 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i64
  %26 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %25, 2
  ret { i1, i64, i64 } %26
}

define internal { i1, i64, i64 } @nish.findScalar$u64$fn.16.nish_main$arrow4(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store i64 %18, i64* %x.addr, align 8
  %19 = load i64, i64* %x.addr, align 8
  %20 = call i1 @nish_main$arrow4(i64 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i64, i64* %x.addr, align 8
  %22 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %21, 1
  ret { i1, i64, i64 } %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = zext i1 false to i64
  %26 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %25, 2
  ret { i1, i64, i64 } %26
}

define internal { i1, i32, i32 } @nish.findScalar$f32$fn.16.nish_main$arrow5(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca float, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to float*
  %17 = getelementptr inbounds float, float* %16, i64 %15
  %18 = load float, float* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !22
  store float %18, float* %x.addr, align 4
  %19 = load float, float* %x.addr, align 4
  %20 = call i1 @nish_main$arrow5(float %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load float, float* %x.addr, align 4
  %22 = bitcast float %21 to i32
  %23 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %22, 1
  ret { i1, i32, i32 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i32
  %27 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %26, 2
  ret { i1, i32, i32 } %27
}

define internal { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to double*
  %17 = getelementptr inbounds double, double* %16, i64 %15
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = call i1 @nish_main$arrow6(double %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load double, double* %x.addr, align 8
  %22 = bitcast double %21 to i64
  %23 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %22, 1
  ret { i1, i64, i64 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i64
  %27 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %26, 2
  ret { i1, i64, i64 } %27
}

define internal { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow7(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to double*
  %17 = getelementptr inbounds double, double* %16, i64 %15
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = call i1 @nish_main$arrow7(double %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load double, double* %x.addr, align 8
  %22 = bitcast double %21 to i64
  %23 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %22, 1
  ret { i1, i64, i64 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i64
  %27 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %26, 2
  ret { i1, i64, i64 } %27
}

define internal { i1, i64, i64 } @nish.findScalar$f64$fn.16.nish_main$arrow8(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to double*
  %17 = getelementptr inbounds double, double* %16, i64 %15
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !24
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = call i1 @nish_main$arrow8(double %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load double, double* %x.addr, align 8
  %22 = bitcast double %21 to i64
  %23 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %22, 1
  ret { i1, i64, i64 } %23

if.end:
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = zext i1 false to i64
  %27 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %26, 2
  ret { i1, i64, i64 } %27
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!25, !26, !27, !28, !29}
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element i16", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element i32", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element i64", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{!"element float", !6, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{!"element double", !6, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{i32 8, !"cf-protection-branch", i32 1}
!26 = !{i32 8, !"cf-protection-return", i32 1}
!27 = !{i32 8, !"branch-target-enforcement", i32 1}
!28 = !{i32 8, !"sign-return-address", i32 1}
!29 = !{i32 4, !"probe-stack", !"inline-asm"}
