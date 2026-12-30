%struct.Packed = type { [19 x i8] }
%struct.Flags = type { [8 x i8] }
%struct.Overlay = type { [8 x i8] }
%struct.Wide = type { [64 x i8] }
%struct.Placed = type { [4 x i8] }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare double @packed_bump(%struct.Packed*)
declare void @packed_pass(%struct.Packed* sret(%struct.Packed) align 1, %struct.Packed* byval(%struct.Packed) align 8)
declare i32 @flags_flip(%struct.Flags*)
declare i64 @flags_pass(i64)
declare i32 @overlay_pass(i32)
declare i32 @wide_total(%struct.Wide*)
declare void @placed_swap(%struct.Placed*)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2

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

define internal void @showPacked(%struct.Packed* noundef nonnull readonly align 8 dereferenceable(19) nocapture %p) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Packed, %struct.Packed* %p, i32 0, i32 0, i64 0
  %1 = load i8, i8* %0, align 1
  %2 = zext i8 %1 to i64
  %3 = call i8* @nish_str_from_u64(i64 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = getelementptr inbounds %struct.Packed, %struct.Packed* %p, i32 0, i32 0, i64 1
  %6 = bitcast i8* %5 to i32*
  %7 = load i32, i32* %6, align 1
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = getelementptr inbounds %struct.Packed, %struct.Packed* %p, i32 0, i32 0, i64 5
  %12 = bitcast i8* %11 to double*
  %13 = load double, double* %12, align 1
  %14 = call i8* @nish_str_from_f64(double %13)
  %15 = call i8* @nish_str_concat(i8* %10, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %17 = getelementptr inbounds %struct.Packed, %struct.Packed* %p, i32 0, i32 0, i64 13
  %18 = bitcast i8* %17 to i16*
  %19 = getelementptr inbounds i16, i16* %18, i64 0
  %20 = load i16, i16* %19, align 1
  %21 = sext i16 %20 to i32
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %16, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %25 = getelementptr inbounds %struct.Packed, %struct.Packed* %p, i32 0, i32 0, i64 13
  %26 = bitcast i8* %25 to i16*
  %27 = getelementptr inbounds i16, i16* %26, i64 2
  %28 = load i16, i16* %27, align 1
  %29 = sext i16 %28 to i32
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %24, i8* %30)
  call void @nish_print(i8* %31)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @showFlags(%struct.Flags* noundef nonnull readonly align 8 dereferenceable(8) nocapture %f) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Flags, %struct.Flags* %f, i32 0, i32 0, i64 0
  %1 = load i8, i8* %0, align 1
  %2 = shl i8 %1, 7
  %3 = lshr i8 %2, 7
  %4 = zext i8 %3 to i32
  %5 = zext i32 %4 to i64
  %6 = call i8* @nish_str_from_u64(i64 %5)
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %8 = getelementptr inbounds %struct.Flags, %struct.Flags* %f, i32 0, i32 0, i64 0
  %9 = load i8, i8* %8, align 1
  %10 = shl i8 %9, 2
  %11 = ashr i8 %10, 3
  %12 = sext i8 %11 to i32
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %7, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %16 = getelementptr inbounds %struct.Flags, %struct.Flags* %f, i32 0, i32 0, i64 0
  %17 = bitcast i8* %16 to i32*
  %18 = load i32, i32* %17, align 1
  %19 = shl i32 %18, 6
  %20 = lshr i32 %19, 12
  %21 = zext i32 %20 to i64
  %22 = call i8* @nish_str_from_u64(i64 %21)
  %23 = call i8* @nish_str_concat(i8* %15, i8* %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %25 = getelementptr inbounds %struct.Flags, %struct.Flags* %f, i32 0, i32 0, i64 4
  %26 = bitcast i8* %25 to i16*
  %27 = load i16, i16* %26, align 1
  %28 = shl i16 %27, 4
  %29 = lshr i16 %28, 4
  %30 = zext i16 %29 to i32
  %31 = zext i32 %30 to i64
  %32 = call i8* @nish_str_from_u64(i64 %31)
  %33 = call i8* @nish_str_concat(i8* %24, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %35 = getelementptr inbounds %struct.Flags, %struct.Flags* %f, i32 0, i32 0, i64 6
  %36 = load i8, i8* %35, align 1
  %37 = zext i8 %36 to i64
  %38 = call i8* @nish_str_from_u64(i64 %37)
  %39 = call i8* @nish_str_concat(i8* %34, i8* %38)
  call void @nish_print(i8* %39)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @run() #0 {
entry:
  %p.addr = alloca %struct.Packed*, align 8
  %Packed.obj = alloca %struct.Packed, align 8
  %Packed.copy = alloca [3 x i64], align 16
  %Packed.copy.1 = alloca [3 x i64], align 16
  %f.addr = alloca %struct.Flags*, align 8
  %Flags.obj = alloca %struct.Flags, align 8
  %Flags.copy = alloca [1 x i64], align 16
  %Flags.copy.1 = alloca [1 x i64], align 16
  %o.addr = alloca %struct.Overlay*, align 8
  %Overlay.obj = alloca %struct.Overlay, align 8
  %back.addr = alloca %struct.Overlay*, align 8
  %Overlay.copy = alloca [1 x i64], align 16
  %Overlay.copy.1 = alloca [1 x i64], align 16
  %w.addr = alloca %struct.Wide*, align 8
  %Wide.obj = alloca %struct.Wide, align 32
  %s.addr = alloca %struct.Placed*, align 8
  %Placed.obj = alloca %struct.Placed, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Packed* %Packed.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 19, i1 false)
  store %struct.Packed* %Packed.obj, %struct.Packed** %p.addr, align 8
  %1 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %2 = getelementptr inbounds %struct.Packed, %struct.Packed* %1, i32 0, i32 0, i64 0
  store i8 200, i8* %2, align 1
  %3 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %4 = getelementptr inbounds %struct.Packed, %struct.Packed* %3, i32 0, i32 0, i64 1
  %5 = bitcast i8* %4 to i32*
  store i32 -5, i32* %5, align 1
  %6 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %7 = getelementptr inbounds %struct.Packed, %struct.Packed* %6, i32 0, i32 0, i64 5
  %8 = bitcast i8* %7 to double*
  store double 0x4004000000000000, double* %8, align 1
  %9 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %10 = getelementptr inbounds %struct.Packed, %struct.Packed* %9, i32 0, i32 0, i64 13
  %11 = bitcast i8* %10 to i16*
  %12 = getelementptr inbounds i16, i16* %11, i64 0
  store i16 -7, i16* %12, align 1
  %13 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %14 = getelementptr inbounds %struct.Packed, %struct.Packed* %13, i32 0, i32 0, i64 13
  %15 = bitcast i8* %14 to i16*
  %16 = getelementptr inbounds i16, i16* %15, i64 2
  store i16 300, i16* %16, align 1
  %17 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %18 = call double @packed_bump(%struct.Packed* %17)
  %19 = call i8* @nish_str_from_f64(double %18)
  call void @nish_print(i8* %19)
  %20 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  call void @showPacked(%struct.Packed* %20)
  %21 = load %struct.Packed*, %struct.Packed** %p.addr, align 8
  %22 = bitcast [3 x i64]* %Packed.copy to i8*
  %23 = bitcast i8* %22 to %struct.Packed*
  %24 = bitcast [3 x i64]* %Packed.copy.1 to i8*
  %25 = bitcast %struct.Packed* %21 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %24, i8* align 1 %25, i64 19, i1 false)
  %26 = bitcast i8* %24 to %struct.Packed*
  call void @packed_pass(%struct.Packed* sret(%struct.Packed) align 1 %23, %struct.Packed* byval(%struct.Packed) align 8 %26)
  %27 = call i8* @nish_alloc_struct(i64 19)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %27, i8* align 16 %22, i64 19, i1 false)
  %28 = bitcast i8* %27 to %struct.Packed*
  call void @showPacked(%struct.Packed* %28)
  %29 = bitcast %struct.Flags* %Flags.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %29, i8 0, i64 8, i1 false)
  store %struct.Flags* %Flags.obj, %struct.Flags** %f.addr, align 8
  %30 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %31 = trunc i32 1 to i8
  %32 = getelementptr inbounds %struct.Flags, %struct.Flags* %30, i32 0, i32 0, i64 0
  %33 = lshr i8 -1, 7
  %34 = and i8 %31, %33
  %35 = xor i8 %33, -1
  %36 = load i8, i8* %32, align 1
  %37 = and i8 %36, %35
  %38 = or i8 %37, %34
  store i8 %38, i8* %32, align 1
  %39 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %40 = trunc i32 -9 to i8
  %41 = getelementptr inbounds %struct.Flags, %struct.Flags* %39, i32 0, i32 0, i64 0
  %42 = lshr i8 -1, 3
  %43 = and i8 %40, %42
  %44 = shl i8 %42, 1
  %45 = shl i8 %43, 1
  %46 = xor i8 %44, -1
  %47 = load i8, i8* %41, align 1
  %48 = and i8 %47, %46
  %49 = or i8 %48, %45
  store i8 %49, i8* %41, align 1
  %50 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %51 = getelementptr inbounds %struct.Flags, %struct.Flags* %50, i32 0, i32 0, i64 0
  %52 = bitcast i8* %51 to i32*
  %53 = lshr i32 -1, 12
  %54 = and i32 1000000, %53
  %55 = shl i32 %53, 6
  %56 = shl i32 %54, 6
  %57 = xor i32 %55, -1
  %58 = load i32, i32* %52, align 1
  %59 = and i32 %58, %57
  %60 = or i32 %59, %56
  store i32 %60, i32* %52, align 1
  %61 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %62 = trunc i32 4000 to i16
  %63 = getelementptr inbounds %struct.Flags, %struct.Flags* %61, i32 0, i32 0, i64 4
  %64 = bitcast i8* %63 to i16*
  %65 = lshr i16 -1, 4
  %66 = and i16 %62, %65
  %67 = xor i16 %65, -1
  %68 = load i16, i16* %64, align 1
  %69 = and i16 %68, %67
  %70 = or i16 %69, %66
  store i16 %70, i16* %64, align 1
  %71 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %72 = getelementptr inbounds %struct.Flags, %struct.Flags* %71, i32 0, i32 0, i64 6
  store i8 77, i8* %72, align 1
  %73 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  call void @showFlags(%struct.Flags* %73)
  %74 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %75 = call i32 @flags_flip(%struct.Flags* %74)
  %76 = call i8* @nish_str_from_i32(i32 %75)
  call void @nish_print(i8* %76)
  %77 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  call void @showFlags(%struct.Flags* %77)
  %78 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %79 = bitcast [1 x i64]* %Flags.copy to i8*
  %80 = bitcast [1 x i64]* %Flags.copy.1 to i8*
  %81 = bitcast %struct.Flags* %78 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %80, i8* align 1 %81, i64 8, i1 false)
  %82 = bitcast i8* %80 to i64*
  %83 = load i64, i64* %82, align 8
  %84 = call i64 @flags_pass(i64 %83)
  %85 = bitcast i8* %79 to i64*
  store i64 %84, i64* %85, align 8
  %86 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %86, i8* align 16 %79, i64 8, i1 false)
  %87 = bitcast i8* %86 to %struct.Flags*
  call void @showFlags(%struct.Flags* %87)
  %88 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %89 = trunc i32 31 to i8
  %90 = getelementptr inbounds %struct.Flags, %struct.Flags* %88, i32 0, i32 0, i64 0
  %91 = lshr i8 -1, 3
  %92 = and i8 %89, %91
  %93 = shl i8 %91, 1
  %94 = shl i8 %92, 1
  %95 = xor i8 %93, -1
  %96 = load i8, i8* %90, align 1
  %97 = and i8 %96, %95
  %98 = or i8 %97, %94
  store i8 %98, i8* %90, align 1
  %99 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  %100 = trunc i32 6 to i8
  %101 = getelementptr inbounds %struct.Flags, %struct.Flags* %99, i32 0, i32 0, i64 0
  %102 = lshr i8 -1, 7
  %103 = and i8 %100, %102
  %104 = xor i8 %102, -1
  %105 = load i8, i8* %101, align 1
  %106 = and i8 %105, %104
  %107 = or i8 %106, %103
  store i8 %107, i8* %101, align 1
  %108 = load %struct.Flags*, %struct.Flags** %f.addr, align 8
  call void @showFlags(%struct.Flags* %108)
  %109 = bitcast %struct.Overlay* %Overlay.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %109, i8 0, i64 8, i1 false)
  store %struct.Overlay* %Overlay.obj, %struct.Overlay** %o.addr, align 8
  %110 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %111 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %110, i32 0, i32 0, i64 0
  %112 = bitcast i8* %111 to float*
  store float 0x3FF0000000000000, float* %112, align 4
  %113 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %114 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %113, i32 0, i32 0, i64 0
  %115 = bitcast i8* %114 to i32*
  %116 = load i32, i32* %115, align 4
  %117 = zext i32 %116 to i64
  %118 = call i8* @nish_str_from_u64(i64 %117)
  %119 = call i8* @nish_str_concat(i8* %118, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %120 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %121 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %120, i32 0, i32 0, i64 0
  %122 = getelementptr inbounds i8, i8* %121, i64 3
  %123 = load i8, i8* %122, align 1
  %124 = zext i8 %123 to i64
  %125 = call i8* @nish_str_from_u64(i64 %124)
  %126 = call i8* @nish_str_concat(i8* %119, i8* %125)
  %127 = call i8* @nish_str_concat(i8* %126, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %128 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %129 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %128, i32 0, i32 0, i64 0
  %130 = getelementptr inbounds i8, i8* %129, i64 2
  %131 = load i8, i8* %130, align 1
  %132 = zext i8 %131 to i64
  %133 = call i8* @nish_str_from_u64(i64 %132)
  %134 = call i8* @nish_str_concat(i8* %127, i8* %133)
  call void @nish_print(i8* %134)
  %135 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %136 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %135, i32 0, i32 0, i64 0
  %137 = getelementptr inbounds i8, i8* %136, i64 0
  store i8 5, i8* %137, align 1
  %138 = load %struct.Overlay*, %struct.Overlay** %o.addr, align 8
  %139 = bitcast [1 x i64]* %Overlay.copy to i8*
  %140 = bitcast [1 x i64]* %Overlay.copy.1 to i8*
  %141 = bitcast %struct.Overlay* %138 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %140, i8* align 1 %141, i64 8, i1 false)
  %142 = bitcast i8* %140 to i32*
  %143 = load i32, i32* %142, align 8
  %144 = call i32 @overlay_pass(i32 %143)
  %145 = bitcast i8* %139 to i32*
  store i32 %144, i32* %145, align 8
  %146 = call i8* @nish_alloc_struct(i64 8)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %146, i8* align 16 %139, i64 8, i1 false)
  %147 = bitcast i8* %146 to %struct.Overlay*
  store %struct.Overlay* %147, %struct.Overlay** %back.addr, align 8
  %148 = load %struct.Overlay*, %struct.Overlay** %back.addr, align 8
  %149 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %148, i32 0, i32 0, i64 0
  %150 = bitcast i8* %149 to i32*
  %151 = load i32, i32* %150, align 4
  %152 = zext i32 %151 to i64
  %153 = call i8* @nish_str_from_u64(i64 %152)
  %154 = call i8* @nish_str_concat(i8* %153, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %155 = load %struct.Overlay*, %struct.Overlay** %back.addr, align 8
  %156 = getelementptr inbounds %struct.Overlay, %struct.Overlay* %155, i32 0, i32 0, i64 0
  %157 = getelementptr inbounds i8, i8* %156, i64 0
  %158 = load i8, i8* %157, align 1
  %159 = zext i8 %158 to i64
  %160 = call i8* @nish_str_from_u64(i64 %159)
  %161 = call i8* @nish_str_concat(i8* %154, i8* %160)
  call void @nish_print(i8* %161)
  %162 = bitcast %struct.Wide* %Wide.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %162, i8 0, i64 64, i1 false)
  store %struct.Wide* %Wide.obj, %struct.Wide** %w.addr, align 8
  %163 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %164 = getelementptr inbounds %struct.Wide, %struct.Wide* %163, i32 0, i32 0, i64 0
  %165 = bitcast i8* %164 to i32*
  store i32 40, i32* %165, align 4
  %166 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %167 = getelementptr inbounds %struct.Wide, %struct.Wide* %166, i32 0, i32 0, i64 9
  %168 = bitcast i8* %167 to %struct.Packed*
  %169 = getelementptr inbounds %struct.Packed, %struct.Packed* %168, i32 0, i32 0, i64 1
  %170 = bitcast i8* %169 to i32*
  store i32 2, i32* %170, align 1
  %171 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %172 = getelementptr inbounds %struct.Wide, %struct.Wide* %171, i32 0, i32 0, i64 9
  %173 = bitcast i8* %172 to %struct.Packed*
  %174 = getelementptr inbounds %struct.Packed, %struct.Packed* %173, i32 0, i32 0, i64 13
  %175 = bitcast i8* %174 to i16*
  %176 = getelementptr inbounds i16, i16* %175, i64 1
  store i16 100, i16* %176, align 1
  %177 = load %struct.Wide*, %struct.Wide** %w.addr, align 8
  %178 = call i32 @wide_total(%struct.Wide* %177)
  %179 = call i8* @nish_str_from_i32(i32 %178)
  call void @nish_print(i8* %179)
  %180 = bitcast %struct.Placed* %Placed.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %180, i8 0, i64 4, i1 false)
  store %struct.Placed* %Placed.obj, %struct.Placed** %s.addr, align 8
  %181 = load %struct.Placed*, %struct.Placed** %s.addr, align 8
  %182 = trunc i16 5 to i8
  %183 = getelementptr inbounds %struct.Placed, %struct.Placed* %181, i32 0, i32 0, i64 0
  %184 = lshr i8 -1, 5
  %185 = and i8 %182, %184
  %186 = shl i8 %184, 2
  %187 = shl i8 %185, 2
  %188 = xor i8 %186, -1
  %189 = load i8, i8* %183, align 1
  %190 = and i8 %189, %188
  %191 = or i8 %190, %187
  store i8 %191, i8* %183, align 1
  %192 = load %struct.Placed*, %struct.Placed** %s.addr, align 8
  %193 = getelementptr inbounds %struct.Placed, %struct.Placed* %192, i32 0, i32 0, i64 1
  %194 = bitcast i8* %193 to i16*
  %195 = lshr i16 -1, 7
  %196 = and i16 400, %195
  %197 = shl i16 %195, 5
  %198 = shl i16 %196, 5
  %199 = xor i16 %197, -1
  %200 = load i16, i16* %194, align 1
  %201 = and i16 %200, %199
  %202 = or i16 %201, %198
  store i16 %202, i16* %194, align 1
  %203 = load %struct.Placed*, %struct.Placed** %s.addr, align 8
  call void @placed_swap(%struct.Placed* %203)
  %204 = load %struct.Placed*, %struct.Placed** %s.addr, align 8
  %205 = getelementptr inbounds %struct.Placed, %struct.Placed* %204, i32 0, i32 0, i64 0
  %206 = load i8, i8* %205, align 1
  %207 = shl i8 %206, 3
  %208 = lshr i8 %207, 5
  %209 = zext i8 %208 to i16
  %210 = zext i16 %209 to i64
  %211 = call i8* @nish_str_from_u64(i64 %210)
  %212 = call i8* @nish_str_concat(i8* %211, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %213 = load %struct.Placed*, %struct.Placed** %s.addr, align 8
  %214 = getelementptr inbounds %struct.Placed, %struct.Placed* %213, i32 0, i32 0, i64 1
  %215 = bitcast i8* %214 to i16*
  %216 = load i16, i16* %215, align 1
  %217 = shl i16 %216, 2
  %218 = lshr i16 %217, 7
  %219 = zext i16 %218 to i64
  %220 = call i8* @nish_str_from_u64(i64 %219)
  %221 = call i8* @nish_str_concat(i8* %212, i8* %220)
  call void @nish_print(i8* %221)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
