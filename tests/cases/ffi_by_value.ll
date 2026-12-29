%struct.Small = type { i32, i32 }
%struct.Mixed = type { i64, double }
%struct.Wide = type { %struct.Mixed, [3 x i8], float }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" then \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i64 @small_swap(i64)
declare { i64, double } @mixed_scale(i64, double, double)
declare void @wide_bump(%struct.Wide* sret(%struct.Wide) align 8, %struct.Wide* byval(%struct.Wide) align 8)
declare double @wide_total(%struct.Wide* byval(%struct.Wide) align 8, i64, double)
declare i32 @small_calls()
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal noundef nonnull align 8 dereferenceable(8) %struct.Small* @makeSmall(i32 noundef %a, i32 noundef %b) #0 {
entry:
  %s.addr = alloca %struct.Small*, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Small*
  %2 = bitcast %struct.Small* %1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 8, i1 false)
  store %struct.Small* %1, %struct.Small** %s.addr, align 8
  %3 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %4 = getelementptr inbounds %struct.Small, %struct.Small* %3, i32 0, i32 0
  store i32 %a, i32* %4, align 4
  %5 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %6 = getelementptr inbounds %struct.Small, %struct.Small* %5, i32 0, i32 1
  store i32 %b, i32* %6, align 4
  %7 = load %struct.Small*, %struct.Small** %s.addr, align 8
  ret %struct.Small* %7
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Small* @swapped(i32 noundef %a, i32 noundef %b) #1 {
entry:
  %Small.copy = alloca [1 x i64], align 16
  %Small.copy.1 = alloca [1 x i64], align 16
  %0 = call %struct.Small* @makeSmall(i32 %a, i32 %b)
  %1 = bitcast [1 x i64]* %Small.copy to i8*
  %2 = bitcast [1 x i64]* %Small.copy.1 to i8*
  %3 = bitcast %struct.Small* %0 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %2, i8* align 1 %3, i64 8, i1 false)
  %4 = bitcast i8* %2 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = call i64 @small_swap(i64 %5)
  %7 = bitcast i8* %1 to i64*
  store i64 %6, i64* %7, align 8
  %8 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %8, i8* align 16 %1, i64 8, i1 false)
  %9 = bitcast i8* %8 to %struct.Small*
  ret %struct.Small* %9
}

define noundef i32 @run() #1 {
entry:
  %s.addr = alloca %struct.Small*, align 8
  %t.addr = alloca %struct.Small*, align 8
  %Small.copy = alloca [1 x i64], align 16
  %Small.copy.1 = alloca [1 x i64], align 16
  %last.addr = alloca %struct.Small*, align 8
  %i.addr = alloca i32, align 4
  %before.addr = alloca %struct.Small*, align 8
  %m.addr = alloca %struct.Mixed*, align 8
  %Mixed.obj = alloca %struct.Mixed, align 8
  %scaled.addr = alloca %struct.Mixed*, align 8
  %Mixed.copy = alloca [2 x i64], align 16
  %Mixed.copy.1 = alloca [2 x i64], align 16
  %w.addr = alloca %struct.Wide*, align 8
  %Wide.obj = alloca %struct.Wide, align 8
  %bumped.addr = alloca %struct.Wide*, align 8
  %Wide.copy = alloca [3 x i64], align 16
  %Wide.copy.1 = alloca [3 x i64], align 16
  %Wide.copy.2 = alloca [3 x i64], align 16
  %Mixed.copy.2 = alloca [2 x i64], align 16
  %before.addr.1 = alloca i32, align 4
  %Small.copy.2 = alloca [1 x i64], align 16
  %Small.copy.3 = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Small* @makeSmall(i32 3, i32 4)
  store %struct.Small* %0, %struct.Small** %s.addr, align 8
  %1 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %2 = bitcast [1 x i64]* %Small.copy to i8*
  %3 = bitcast [1 x i64]* %Small.copy.1 to i8*
  %4 = bitcast %struct.Small* %1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %3, i8* align 1 %4, i64 8, i1 false)
  %5 = bitcast i8* %3 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = call i64 @small_swap(i64 %6)
  %8 = bitcast i8* %2 to i64*
  store i64 %7, i64* %8, align 8
  %9 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %9, i8* align 16 %2, i64 8, i1 false)
  %10 = bitcast i8* %9 to %struct.Small*
  store %struct.Small* %10, %struct.Small** %t.addr, align 8
  %11 = load %struct.Small*, %struct.Small** %t.addr, align 8
  %12 = getelementptr inbounds %struct.Small, %struct.Small* %11, i32 0, i32 0
  store i32 14, i32* %12, align 4
  %13 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %14 = getelementptr inbounds %struct.Small, %struct.Small* %13, i32 0, i32 0
  %15 = load i32, i32* %14, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %18 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %19 = getelementptr inbounds %struct.Small, %struct.Small* %18, i32 0, i32 1
  %20 = load i32, i32* %19, align 4
  %21 = call i8* @nish_str_from_i32(i32 %20)
  %22 = call i8* @nish_str_concat(i8* %17, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %24 = load %struct.Small*, %struct.Small** %t.addr, align 8
  %25 = getelementptr inbounds %struct.Small, %struct.Small* %24, i32 0, i32 0
  %26 = load i32, i32* %25, align 4
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* %23, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %30 = load %struct.Small*, %struct.Small** %t.addr, align 8
  %31 = getelementptr inbounds %struct.Small, %struct.Small* %30, i32 0, i32 1
  %32 = load i32, i32* %31, align 4
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  call void @nish_print(i8* %34)
  %35 = call %struct.Small* @swapped(i32 0, i32 0)
  store %struct.Small* %35, %struct.Small** %last.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %36 = load i32, i32* %i.addr, align 4
  %37 = icmp slt i32 %36, 3
  br i1 %37, label %for.body, label %for.end

for.body:
  %38 = load %struct.Small*, %struct.Small** %last.addr, align 8
  store %struct.Small* %38, %struct.Small** %before.addr, align 8
  %39 = load i32, i32* %i.addr, align 4
  %40 = load i32, i32* %i.addr, align 4
  %41 = mul nsw i32 %40, 10
  %42 = call %struct.Small* @swapped(i32 %39, i32 %41)
  store %struct.Small* %42, %struct.Small** %last.addr, align 8
  %43 = load %struct.Small*, %struct.Small** %before.addr, align 8
  %44 = getelementptr inbounds %struct.Small, %struct.Small* %43, i32 0, i32 0
  %45 = load i32, i32* %44, align 4
  %46 = call i8* @nish_str_from_i32(i32 %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %48 = load %struct.Small*, %struct.Small** %before.addr, align 8
  %49 = getelementptr inbounds %struct.Small, %struct.Small* %48, i32 0, i32 1
  %50 = load i32, i32* %49, align 4
  %51 = call i8* @nish_str_from_i32(i32 %50)
  %52 = call i8* @nish_str_concat(i8* %47, i8* %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  %54 = load %struct.Small*, %struct.Small** %last.addr, align 8
  %55 = getelementptr inbounds %struct.Small, %struct.Small* %54, i32 0, i32 0
  %56 = load i32, i32* %55, align 4
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %53, i8* %57)
  %59 = call i8* @nish_str_concat(i8* %58, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %60 = load %struct.Small*, %struct.Small** %last.addr, align 8
  %61 = getelementptr inbounds %struct.Small, %struct.Small* %60, i32 0, i32 1
  %62 = load i32, i32* %61, align 4
  %63 = call i8* @nish_str_from_i32(i32 %62)
  %64 = call i8* @nish_str_concat(i8* %59, i8* %63)
  call void @nish_print(i8* %64)
  br label %for.inc

for.inc:
  %65 = load i32, i32* %i.addr, align 4
  %66 = add nsw i32 %65, 1
  store i32 %66, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %67 = bitcast %struct.Mixed* %Mixed.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %67, i8 0, i64 16, i1 false)
  store %struct.Mixed* %Mixed.obj, %struct.Mixed** %m.addr, align 8
  %68 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %69 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %68, i32 0, i32 0
  store i64 7, i64* %69, align 8
  %70 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %71 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %70, i32 0, i32 1
  store double 0x3FF8000000000000, double* %71, align 8
  %72 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %73 = bitcast [2 x i64]* %Mixed.copy to i8*
  %74 = bitcast [2 x i64]* %Mixed.copy.1 to i8*
  %75 = bitcast %struct.Mixed* %72 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %74, i8* align 1 %75, i64 16, i1 false)
  %76 = bitcast i8* %74 to i64*
  %77 = load i64, i64* %76, align 8
  %78 = getelementptr inbounds i8, i8* %74, i64 8
  %79 = bitcast i8* %78 to double*
  %80 = load double, double* %79, align 8
  %81 = call { i64, double } @mixed_scale(i64 %77, double %80, double 0x4010000000000000)
  %82 = extractvalue { i64, double } %81, 0
  %83 = bitcast i8* %73 to i64*
  store i64 %82, i64* %83, align 8
  %84 = extractvalue { i64, double } %81, 1
  %85 = getelementptr inbounds i8, i8* %73, i64 8
  %86 = bitcast i8* %85 to double*
  store double %84, double* %86, align 8
  %87 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %87, i8* align 16 %73, i64 16, i1 false)
  %88 = bitcast i8* %87 to %struct.Mixed*
  store %struct.Mixed* %88, %struct.Mixed** %scaled.addr, align 8
  %89 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %90 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %89, i32 0, i32 0
  %91 = load i64, i64* %90, align 8
  %92 = call i8* @nish_str_from_i64(i64 %91)
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %94 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %95 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %94, i32 0, i32 1
  %96 = load double, double* %95, align 8
  %97 = call i8* @nish_str_from_f64(double %96)
  %98 = call i8* @nish_str_concat(i8* %93, i8* %97)
  %99 = call i8* @nish_str_concat(i8* %98, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %100 = load %struct.Mixed*, %struct.Mixed** %scaled.addr, align 8
  %101 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %100, i32 0, i32 0
  %102 = load i64, i64* %101, align 8
  %103 = call i8* @nish_str_from_i64(i64 %102)
  %104 = call i8* @nish_str_concat(i8* %99, i8* %103)
  %105 = call i8* @nish_str_concat(i8* %104, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %106 = load %struct.Mixed*, %struct.Mixed** %scaled.addr, align 8
  %107 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %106, i32 0, i32 1
  %108 = load double, double* %107, align 8
  %109 = call i8* @nish_str_from_f64(double %108)
  %110 = call i8* @nish_str_concat(i8* %105, i8* %109)
  call void @nish_print(i8* %110)
  %111 = bitcast %struct.Wide* %Wide.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %111, i8 0, i64 24, i1 false)
  store %struct.Wide* %Wide.obj, %struct.Wide** %w.addr, align 8
  %112 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %113 = getelementptr inbounds %struct.Wide, %struct.Wide* %112, i32 0, i32 0
  %114 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %113, i32 0, i32 0
  store i64 100, i64* %114, align 8
  %115 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %116 = getelementptr inbounds %struct.Wide, %struct.Wide* %115, i32 0, i32 0
  %117 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %116, i32 0, i32 1
  store double 0x3FD0000000000000, double* %117, align 8
  %118 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %119 = getelementptr inbounds %struct.Wide, %struct.Wide* %118, i32 0, i32 1, i64 0
  store i8 1, i8* %119, align 1
  %120 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %121 = getelementptr inbounds %struct.Wide, %struct.Wide* %120, i32 0, i32 1, i64 1
  store i8 2, i8* %121, align 1
  %122 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %123 = getelementptr inbounds %struct.Wide, %struct.Wide* %122, i32 0, i32 1, i64 2
  store i8 3, i8* %123, align 1
  %124 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %125 = getelementptr inbounds %struct.Wide, %struct.Wide* %124, i32 0, i32 2
  store float 0x4020000000000000, float* %125, align 4
  %126 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %127 = bitcast [3 x i64]* %Wide.copy to i8*
  %128 = bitcast i8* %127 to %struct.Wide*
  %129 = bitcast [3 x i64]* %Wide.copy.1 to i8*
  %130 = bitcast %struct.Wide* %126 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %129, i8* align 1 %130, i64 24, i1 false)
  %131 = bitcast i8* %129 to %struct.Wide*
  call void @wide_bump(%struct.Wide* sret(%struct.Wide) align 8 %128, %struct.Wide* byval(%struct.Wide) align 8 %131)
  %132 = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %132, i8* align 16 %127, i64 24, i1 false)
  %133 = bitcast i8* %132 to %struct.Wide*
  store %struct.Wide* %133, %struct.Wide** %bumped.addr, align 8
  %134 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %135 = getelementptr inbounds %struct.Wide, %struct.Wide* %134, i32 0, i32 0
  %136 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %135, i32 0, i32 0
  %137 = load i64, i64* %136, align 8
  %138 = call i8* @nish_str_from_i64(i64 %137)
  %139 = call i8* @nish_str_concat(i8* %138, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %140 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %141 = getelementptr inbounds %struct.Wide, %struct.Wide* %140, i32 0, i32 1, i64 2
  %142 = load i8, i8* %141, align 1
  %143 = zext i8 %142 to i64
  %144 = call i8* @nish_str_from_u64(i64 %143)
  %145 = call i8* @nish_str_concat(i8* %139, i8* %144)
  %146 = call i8* @nish_str_concat(i8* %145, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %147 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %148 = getelementptr inbounds %struct.Wide, %struct.Wide* %147, i32 0, i32 2
  %149 = load float, float* %148, align 4
  %150 = fpext float %149 to double
  %151 = call i8* @nish_str_from_f64(double %150)
  %152 = call i8* @nish_str_concat(i8* %146, i8* %151)
  call void @nish_print(i8* %152)
  %153 = load %struct.Wide*, %struct.Wide** %bumped.addr, align 8
  %154 = getelementptr inbounds %struct.Wide, %struct.Wide* %153, i32 0, i32 0
  %155 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %154, i32 0, i32 0
  %156 = load i64, i64* %155, align 8
  %157 = call i8* @nish_str_from_i64(i64 %156)
  %158 = call i8* @nish_str_concat(i8* %157, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %159 = load %struct.Wide*, %struct.Wide** %bumped.addr, align 8
  %160 = getelementptr inbounds %struct.Wide, %struct.Wide* %159, i32 0, i32 0
  %161 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %160, i32 0, i32 1
  %162 = load double, double* %161, align 8
  %163 = call i8* @nish_str_from_f64(double %162)
  %164 = call i8* @nish_str_concat(i8* %158, i8* %163)
  %165 = call i8* @nish_str_concat(i8* %164, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %166 = load %struct.Wide*, %struct.Wide** %bumped.addr, align 8
  %167 = getelementptr inbounds %struct.Wide, %struct.Wide* %166, i32 0, i32 1, i64 2
  %168 = load i8, i8* %167, align 1
  %169 = zext i8 %168 to i64
  %170 = call i8* @nish_str_from_u64(i64 %169)
  %171 = call i8* @nish_str_concat(i8* %165, i8* %170)
  %172 = call i8* @nish_str_concat(i8* %171, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %173 = load %struct.Wide*, %struct.Wide** %bumped.addr, align 8
  %174 = getelementptr inbounds %struct.Wide, %struct.Wide* %173, i32 0, i32 2
  %175 = load float, float* %174, align 4
  %176 = fpext float %175 to double
  %177 = call i8* @nish_str_from_f64(double %176)
  %178 = call i8* @nish_str_concat(i8* %172, i8* %177)
  call void @nish_print(i8* %178)
  %179 = load %struct.Wide*, %struct.Wide** %bumped.addr, align 8
  %180 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %181 = getelementptr inbounds %struct.Wide, %struct.Wide* %180, i32 0, i32 0
  %182 = bitcast [3 x i64]* %Wide.copy.2 to i8*
  %183 = bitcast %struct.Wide* %179 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %182, i8* align 1 %183, i64 24, i1 false)
  %184 = bitcast i8* %182 to %struct.Wide*
  %185 = bitcast [2 x i64]* %Mixed.copy.2 to i8*
  %186 = bitcast %struct.Mixed* %181 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %185, i8* align 1 %186, i64 16, i1 false)
  %187 = bitcast i8* %185 to i64*
  %188 = load i64, i64* %187, align 8
  %189 = getelementptr inbounds i8, i8* %185, i64 8
  %190 = bitcast i8* %189 to double*
  %191 = load double, double* %190, align 8
  %192 = call double @wide_total(%struct.Wide* byval(%struct.Wide) align 8 %184, i64 %188, double %191)
  %193 = call i8* @nish_str_from_f64(double %192)
  call void @nish_print(i8* %193)
  %194 = call i32 @small_calls()
  store i32 %194, i32* %before.addr.1, align 4
  %195 = load %struct.Small*, %struct.Small** %s.addr, align 8
  %196 = bitcast [1 x i64]* %Small.copy.2 to i8*
  %197 = bitcast [1 x i64]* %Small.copy.3 to i8*
  %198 = bitcast %struct.Small* %195 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %197, i8* align 1 %198, i64 8, i1 false)
  %199 = bitcast i8* %197 to i64*
  %200 = load i64, i64* %199, align 8
  %201 = call i64 @small_swap(i64 %200)
  %202 = bitcast i8* %196 to i64*
  store i64 %201, i64* %202, align 8
  %203 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %203, i8* align 16 %196, i64 8, i1 false)
  %204 = bitcast i8* %203 to %struct.Small*
  %205 = load i32, i32* %before.addr.1, align 4
  %206 = call i8* @nish_str_from_i32(i32 %205)
  %207 = call i8* @nish_str_concat(i8* %206, i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*))
  %208 = call i32 @small_calls()
  %209 = call i8* @nish_str_from_i32(i32 %208)
  %210 = call i8* @nish_str_concat(i8* %207, i8* %209)
  call void @nish_print(i8* %210)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
