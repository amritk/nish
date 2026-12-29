%struct.Mixed = type { [16 x i8] }
%struct.Holder = type { [24 x i8] }
%struct.After = type { [4 x i8] }
%struct.UpperHalf = type { [8 x i8] }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare i32 @after_total(%struct.After*)
declare float @upper_half(double)
declare i64 @mixed_total(%struct.Mixed*)
declare i64 @holder_total(%struct.Holder*)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

define internal void @show(%struct.Mixed* noundef nonnull readonly align 8 dereferenceable(16) nocapture %m) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %m, i32 0, i32 0, i64 0
  %1 = bitcast i8* %0 to i64*
  %2 = load i64, i64* %1, align 8
  %3 = call i8* @nish_str_from_i64(i64 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %m, i32 0, i32 0, i64 8
  %6 = bitcast i8* %5 to i32*
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %m, i32 0, i32 0, i64 12
  %12 = load i8, i8* %11, align 1
  %13 = shl i8 %12, 5
  %14 = lshr i8 %13, 5
  %15 = zext i8 %14 to i32
  %16 = zext i32 %15 to i64
  %17 = call i8* @nish_str_from_u64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* %10, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %20 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %m, i32 0, i32 0, i64 12
  %21 = bitcast i8* %20 to i16*
  %22 = load i16, i16* %21, align 1
  %23 = shl i16 %22, 7
  %24 = ashr i16 %23, 10
  %25 = sext i16 %24 to i32
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* %19, i8* %26)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %29 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %m, i32 0, i32 0, i64 13
  %30 = bitcast i8* %29 to i24*
  %31 = load i24, i24* %30, align 1
  %32 = lshr i24 %31, 1
  %33 = zext i24 %32 to i32
  %34 = zext i32 %33 to i64
  %35 = call i8* @nish_str_from_u64(i64 %34)
  %36 = call i8* @nish_str_concat(i8* %28, i8* %35)
  call void @nish_print(i8* %36)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @run() #0 {
entry:
  %m.addr = alloca %struct.Mixed*, align 8
  %Mixed.obj = alloca %struct.Mixed, align 8
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %after.addr = alloca %struct.After*, align 8
  %After.obj = alloca %struct.After, align 8
  %upper.addr = alloca %struct.UpperHalf*, align 8
  %UpperHalf.obj = alloca %struct.UpperHalf, align 8
  %UpperHalf.copy = alloca [1 x i64], align 16
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Mixed* %Mixed.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 16, i1 false)
  store %struct.Mixed* %Mixed.obj, %struct.Mixed** %m.addr, align 8
  %1 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %2 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %1, i32 0, i32 0, i64 0
  %3 = bitcast i8* %2 to i64*
  store i64 100, i64* %3, align 8
  %4 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %5 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %4, i32 0, i32 0, i64 8
  %6 = bitcast i8* %5 to i32*
  store i32 20, i32* %6, align 4
  %7 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %8 = trunc i32 5 to i8
  %9 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %7, i32 0, i32 0, i64 12
  %10 = lshr i8 -1, 5
  %11 = and i8 %8, %10
  %12 = xor i8 %10, -1
  %13 = load i8, i8* %9, align 1
  %14 = and i8 %13, %12
  %15 = or i8 %14, %11
  store i8 %15, i8* %9, align 1
  %16 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %17 = trunc i32 -30 to i16
  %18 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %16, i32 0, i32 0, i64 12
  %19 = bitcast i8* %18 to i16*
  %20 = lshr i16 -1, 10
  %21 = and i16 %17, %20
  %22 = shl i16 %20, 3
  %23 = shl i16 %21, 3
  %24 = xor i16 %22, -1
  %25 = load i16, i16* %19, align 1
  %26 = and i16 %25, %24
  %27 = or i16 %26, %23
  store i16 %27, i16* %19, align 1
  %28 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %29 = trunc i32 1 to i24
  %30 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %28, i32 0, i32 0, i64 13
  %31 = bitcast i8* %30 to i24*
  %32 = lshr i24 -1, 1
  %33 = and i24 %29, %32
  %34 = shl i24 %32, 1
  %35 = shl i24 %33, 1
  %36 = xor i24 %34, -1
  %37 = load i24, i24* %31, align 1
  %38 = and i24 %37, %36
  %39 = or i24 %38, %35
  store i24 %39, i24* %31, align 1
  %40 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %41 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %40, i32 0, i32 0, i64 12
  %42 = load i8, i8* %41, align 1
  %43 = shl i8 %42, 5
  %44 = lshr i8 %43, 5
  %45 = zext i8 %44 to i32
  %46 = add i32 %45, 6
  %47 = trunc i32 %46 to i8
  %48 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %40, i32 0, i32 0, i64 12
  %49 = lshr i8 -1, 5
  %50 = and i8 %47, %49
  %51 = xor i8 %49, -1
  %52 = load i8, i8* %48, align 1
  %53 = and i8 %52, %51
  %54 = or i8 %53, %50
  store i8 %54, i8* %48, align 1
  %55 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %56 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %55, i32 0, i32 0, i64 12
  %57 = bitcast i8* %56 to i16*
  %58 = load i16, i16* %57, align 1
  %59 = shl i16 %58, 7
  %60 = ashr i16 %59, 10
  %61 = sext i16 %60 to i32
  %62 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %61, i32 1)
  %63 = extractvalue { i32, i1 } %62, 0
  %64 = extractvalue { i32, i1 } %62, 1
  br i1 %64, label %ovf.fail, label %ovf.ok

ovf.ok:
  %65 = trunc i32 %63 to i16
  %66 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %55, i32 0, i32 0, i64 12
  %67 = bitcast i8* %66 to i16*
  %68 = lshr i16 -1, 10
  %69 = and i16 %65, %68
  %70 = shl i16 %68, 3
  %71 = shl i16 %69, 3
  %72 = xor i16 %70, -1
  %73 = load i16, i16* %67, align 1
  %74 = and i16 %73, %72
  %75 = or i16 %74, %71
  store i16 %75, i16* %67, align 1
  %76 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %77 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %76, i32 0, i32 0, i64 13
  %78 = bitcast i8* %77 to i24*
  %79 = load i24, i24* %78, align 1
  %80 = lshr i24 %79, 1
  %81 = zext i24 %80 to i32
  %82 = shl i32 %81, 22
  %83 = trunc i32 %82 to i24
  %84 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %76, i32 0, i32 0, i64 13
  %85 = bitcast i8* %84 to i24*
  %86 = lshr i24 -1, 1
  %87 = and i24 %83, %86
  %88 = shl i24 %86, 1
  %89 = shl i24 %87, 1
  %90 = xor i24 %88, -1
  %91 = load i24, i24* %85, align 1
  %92 = and i24 %91, %90
  %93 = or i24 %92, %89
  store i24 %93, i24* %85, align 1
  %94 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %95 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %94, i32 0, i32 0, i64 13
  %96 = bitcast i8* %95 to i24*
  %97 = load i24, i24* %96, align 1
  %98 = lshr i24 %97, 1
  %99 = zext i24 %98 to i32
  %100 = or i32 %99, 9
  %101 = trunc i32 %100 to i24
  %102 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %94, i32 0, i32 0, i64 13
  %103 = bitcast i8* %102 to i24*
  %104 = lshr i24 -1, 1
  %105 = and i24 %101, %104
  %106 = shl i24 %104, 1
  %107 = shl i24 %105, 1
  %108 = xor i24 %106, -1
  %109 = load i24, i24* %103, align 1
  %110 = and i24 %109, %108
  %111 = or i24 %110, %107
  store i24 %111, i24* %103, align 1
  %112 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  call void @show(%struct.Mixed* %112)
  %113 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %114 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %113, i32 0, i32 0, i64 12
  %115 = load i8, i8* %114, align 1
  %116 = shl i8 %115, 5
  %117 = lshr i8 %116, 5
  %118 = zext i8 %117 to i32
  %119 = add i32 %118, 1
  %120 = trunc i32 %119 to i8
  %121 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %113, i32 0, i32 0, i64 12
  %122 = lshr i8 -1, 5
  %123 = and i8 %120, %122
  %124 = xor i8 %122, -1
  %125 = load i8, i8* %121, align 1
  %126 = and i8 %125, %124
  %127 = or i8 %126, %123
  store i8 %127, i8* %121, align 1
  %128 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %129 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %128, i32 0, i32 0, i64 12
  %130 = bitcast i8* %129 to i16*
  %131 = load i16, i16* %130, align 1
  %132 = shl i16 %131, 7
  %133 = ashr i16 %132, 10
  %134 = sext i16 %133 to i32
  %135 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %134, i32 1)
  %136 = extractvalue { i32, i1 } %135, 0
  %137 = extractvalue { i32, i1 } %135, 1
  br i1 %137, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %138 = trunc i32 %136 to i16
  %139 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %128, i32 0, i32 0, i64 12
  %140 = bitcast i8* %139 to i16*
  %141 = lshr i16 -1, 10
  %142 = and i16 %138, %141
  %143 = shl i16 %141, 3
  %144 = shl i16 %142, 3
  %145 = xor i16 %143, -1
  %146 = load i16, i16* %140, align 1
  %147 = and i16 %146, %145
  %148 = or i16 %147, %144
  store i16 %148, i16* %140, align 1
  %149 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %150 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %149, i32 0, i32 0, i64 12
  %151 = load i8, i8* %150, align 1
  %152 = shl i8 %151, 5
  %153 = lshr i8 %152, 5
  %154 = zext i8 %153 to i32
  %155 = zext i32 %154 to i64
  %156 = call i8* @nish_str_from_u64(i64 %155)
  call void @nish_print(i8* %156)
  %157 = load %struct.Mixed*, %struct.Mixed** %m.addr, align 8
  %158 = call i64 @mixed_total(%struct.Mixed* %157)
  %159 = call i8* @nish_str_from_i64(i64 %158)
  call void @nish_print(i8* %159)
  %160 = bitcast %struct.Holder* %Holder.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %160, i8 0, i64 24, i1 false)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %161 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %162 = getelementptr inbounds %struct.Holder, %struct.Holder* %161, i32 0, i32 0, i64 0
  store i8 1, i8* %162, align 1
  %163 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %164 = getelementptr inbounds %struct.Holder, %struct.Holder* %163, i32 0, i32 0, i64 8
  %165 = bitcast i8* %164 to %struct.Mixed*
  %166 = trunc i32 3 to i16
  %167 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %165, i32 0, i32 0, i64 12
  %168 = bitcast i8* %167 to i16*
  %169 = lshr i16 -1, 10
  %170 = and i16 %166, %169
  %171 = shl i16 %169, 3
  %172 = shl i16 %170, 3
  %173 = xor i16 %171, -1
  %174 = load i16, i16* %168, align 1
  %175 = and i16 %174, %173
  %176 = or i16 %175, %172
  store i16 %176, i16* %168, align 1
  %177 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %178 = getelementptr inbounds %struct.Holder, %struct.Holder* %177, i32 0, i32 0, i64 8
  %179 = bitcast i8* %178 to %struct.Mixed*
  %180 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %179, i32 0, i32 0, i64 12
  %181 = bitcast i8* %180 to i16*
  %182 = load i16, i16* %181, align 1
  %183 = shl i16 %182, 7
  %184 = ashr i16 %183, 10
  %185 = sext i16 %184 to i32
  %186 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %185, i32 -4)
  %187 = extractvalue { i32, i1 } %186, 0
  %188 = extractvalue { i32, i1 } %186, 1
  br i1 %188, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %189 = trunc i32 %187 to i16
  %190 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %179, i32 0, i32 0, i64 12
  %191 = bitcast i8* %190 to i16*
  %192 = lshr i16 -1, 10
  %193 = and i16 %189, %192
  %194 = shl i16 %192, 3
  %195 = shl i16 %193, 3
  %196 = xor i16 %194, -1
  %197 = load i16, i16* %191, align 1
  %198 = and i16 %197, %196
  %199 = or i16 %198, %195
  store i16 %199, i16* %191, align 1
  %200 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %201 = getelementptr inbounds %struct.Holder, %struct.Holder* %200, i32 0, i32 0, i64 8
  %202 = bitcast i8* %201 to %struct.Mixed*
  %203 = trunc i32 2 to i24
  %204 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %202, i32 0, i32 0, i64 13
  %205 = bitcast i8* %204 to i24*
  %206 = lshr i24 -1, 1
  %207 = and i24 %203, %206
  %208 = shl i24 %206, 1
  %209 = shl i24 %207, 1
  %210 = xor i24 %208, -1
  %211 = load i24, i24* %205, align 1
  %212 = and i24 %211, %210
  %213 = or i24 %212, %209
  store i24 %213, i24* %205, align 1
  %214 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %215 = getelementptr inbounds %struct.Holder, %struct.Holder* %214, i32 0, i32 0, i64 8
  %216 = bitcast i8* %215 to %struct.Mixed*
  %217 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %216, i32 0, i32 0, i64 13
  %218 = bitcast i8* %217 to i24*
  %219 = load i24, i24* %218, align 1
  %220 = lshr i24 %219, 1
  %221 = zext i24 %220 to i32
  %222 = sub i32 %221, 1
  %223 = trunc i32 %222 to i24
  %224 = getelementptr inbounds %struct.Mixed, %struct.Mixed* %216, i32 0, i32 0, i64 13
  %225 = bitcast i8* %224 to i24*
  %226 = lshr i24 -1, 1
  %227 = and i24 %223, %226
  %228 = shl i24 %226, 1
  %229 = shl i24 %227, 1
  %230 = xor i24 %228, -1
  %231 = load i24, i24* %225, align 1
  %232 = and i24 %231, %230
  %233 = or i24 %232, %229
  store i24 %233, i24* %225, align 1
  %234 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %235 = call i64 @holder_total(%struct.Holder* %234)
  %236 = call i8* @nish_str_from_i64(i64 %235)
  call void @nish_print(i8* %236)
  %237 = bitcast %struct.After* %After.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %237, i8 0, i64 4, i1 false)
  store %struct.After* %After.obj, %struct.After** %after.addr, align 8
  %238 = load %struct.After*, %struct.After** %after.addr, align 8
  %239 = trunc i32 5 to i8
  %240 = getelementptr inbounds %struct.After, %struct.After* %238, i32 0, i32 0, i64 0
  %241 = lshr i8 -1, 5
  %242 = and i8 %239, %241
  %243 = xor i8 %241, -1
  %244 = load i8, i8* %240, align 1
  %245 = and i8 %244, %243
  %246 = or i8 %245, %242
  store i8 %246, i8* %240, align 1
  %247 = load %struct.After*, %struct.After** %after.addr, align 8
  %248 = trunc i32 19 to i8
  %249 = getelementptr inbounds %struct.After, %struct.After* %247, i32 0, i32 0, i64 0
  %250 = lshr i8 -1, 3
  %251 = and i8 %248, %250
  %252 = shl i8 %250, 3
  %253 = shl i8 %251, 3
  %254 = xor i8 %252, -1
  %255 = load i8, i8* %249, align 1
  %256 = and i8 %255, %254
  %257 = or i8 %256, %253
  store i8 %257, i8* %249, align 1
  %258 = load %struct.After*, %struct.After** %after.addr, align 8
  %259 = call i32 @after_total(%struct.After* %258)
  %260 = call i8* @nish_str_from_i32(i32 %259)
  call void @nish_print(i8* %260)
  %261 = bitcast %struct.UpperHalf* %UpperHalf.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %261, i8 0, i64 8, i1 false)
  store %struct.UpperHalf* %UpperHalf.obj, %struct.UpperHalf** %upper.addr, align 8
  %262 = load %struct.UpperHalf*, %struct.UpperHalf** %upper.addr, align 8
  %263 = getelementptr inbounds %struct.UpperHalf, %struct.UpperHalf* %262, i32 0, i32 0, i64 4
  %264 = bitcast i8* %263 to float*
  store float 0x4004000000000000, float* %264, align 4
  %265 = load %struct.UpperHalf*, %struct.UpperHalf** %upper.addr, align 8
  %266 = bitcast [1 x i64]* %UpperHalf.copy to i8*
  %267 = bitcast %struct.UpperHalf* %265 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 16 %266, i8* align 1 %267, i64 8, i1 false)
  %268 = bitcast i8* %266 to double*
  %269 = load double, double* %268, align 8
  %270 = call float @upper_half(double %269)
  %271 = fpext float %270 to double
  %272 = call i8* @nish_str_from_f64(double %271)
  call void @nish_print(i8* %272)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 1, %entry ], [ 1, %ovf.ok ], [ 2, %ovf.ok.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
