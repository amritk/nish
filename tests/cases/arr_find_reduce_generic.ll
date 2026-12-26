%struct.P = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i32.bool = type { i1, i32, i1 }
%struct.nish_result.f64.bool = type { i1, double, i1 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #5
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #5
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #5
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define hidden noundef zeroext i1 @isTwo$(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %p) #0 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, 2
  ret i1 %2
}

define noundef i32 @nish_main() #1 {
entry:
  %ints.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %floats.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x double], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x i8*], align 8
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %P.obj.2 = alloca %struct.P, align 8
  %none.addr = alloca %struct.P*, align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %want.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ints.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast [2 x double]* %arr.data.1 to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %10 to double*
  %13 = getelementptr inbounds double, double* %12, i64 0
  store double 0x3FF8000000000000, double* %13, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %14 = getelementptr inbounds double, double* %12, i64 1
  store double 0x4002000000000000, double* %14, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %floats.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast [2 x i8*]* %arr.data.2 to i8*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %17, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %17 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %21 = getelementptr inbounds i8*, i8** %19, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %21, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %words.addr, align 8
  %22 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 1, i32* %22, align 4
  %23 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 2, i32* %23, align 4
  %24 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 3, i32* %24, align 4
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_array*
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  store i64 3, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  store i64 3, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = call i8* @nish_alloc_struct(i64 12)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %31 = bitcast i8* %29 to %struct.P*
  %32 = getelementptr inbounds %struct.P, %struct.P* %31, i64 0
  %33 = bitcast %struct.P* %32 to i8*
  %34 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %33, i8* align 4 %34, i64 4, i1 false), !alias.scope !4, !noalias !3
  %35 = getelementptr inbounds %struct.P, %struct.P* %31, i64 1
  %36 = bitcast %struct.P* %35 to i8*
  %37 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %36, i8* align 4 %37, i64 4, i1 false), !alias.scope !4, !noalias !3
  %38 = getelementptr inbounds %struct.P, %struct.P* %31, i64 2
  %39 = bitcast %struct.P* %38 to i8*
  %40 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %39, i8* align 4 %40, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %26, %struct.nish_array** %ps.addr, align 8
  %41 = call i8* @nish_alloc_struct(i64 4)
  %42 = bitcast i8* %41 to %struct.P*
  %43 = getelementptr inbounds %struct.P, %struct.P* %42, i32 0, i32 0
  store i32 -7, i32* %43, align 4
  store %struct.P* %42, %struct.P** %none.addr, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_array*
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  store i64 0, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  store i64 0, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  store i8* null, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %45, %struct.nish_array** %empty.addr, align 8
  %49 = load %struct.nish_array*, %struct.nish_array** %ints.addr, align 8
  %50 = call i32 @first$i32(%struct.nish_array* %49, i32 0)
  %51 = call i8* @nish_str_from_i32(i32 %50)
  %52 = call i8* @nish_str_concat(i8* %51, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %53 = load %struct.nish_array*, %struct.nish_array** %floats.addr, align 8
  %54 = call double @first$f64(%struct.nish_array* %53, double 0x0000000000000000)
  %55 = call i8* @nish_str_from_f64(double %54)
  %56 = call i8* @nish_str_concat(i8* %52, i8* %55)
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %58 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %59 = call i8* @first$str(%struct.nish_array* %58, i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*))
  %60 = call i8* @nish_str_concat(i8* %57, i8* %59)
  call void @nish_print(i8* %60)
  %61 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %62 = load %struct.P*, %struct.P** %none.addr, align 8
  %63 = call %struct.P* @first$$P(%struct.nish_array* %61, %struct.P* %62)
  %64 = getelementptr inbounds %struct.P, %struct.P* %63, i32 0, i32 0
  %65 = load i32, i32* %64, align 4
  %66 = call i8* @nish_str_from_i32(i32 %65)
  %67 = call i8* @nish_str_concat(i8* %66, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %68 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %69 = load %struct.P*, %struct.P** %none.addr, align 8
  %70 = call %struct.P* @first$$P(%struct.nish_array* %68, %struct.P* %69)
  %71 = getelementptr inbounds %struct.P, %struct.P* %70, i32 0, i32 0
  %72 = load i32, i32* %71, align 4
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %67, i8* %73)
  call void @nish_print(i8* %74)
  %75 = load %struct.nish_array*, %struct.nish_array** %ints.addr, align 8
  %76 = call i1 @has$i32(%struct.nish_array* %75)
  %77 = select i1 %76, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %79 = load %struct.nish_array*, %struct.nish_array** %floats.addr, align 8
  %80 = call i1 @has$f64(%struct.nish_array* %79)
  %81 = select i1 %80, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %82 = call i8* @nish_str_concat(i8* %78, i8* %81)
  %83 = call i8* @nish_str_concat(i8* %82, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %84 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %85 = call i1 @has$str(%struct.nish_array* %84)
  %86 = select i1 %85, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %87 = call i8* @nish_str_concat(i8* %83, i8* %86)
  %88 = call i8* @nish_str_concat(i8* %87, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %89 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %90 = call i1 @has$$P(%struct.nish_array* %89)
  %91 = select i1 %90, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %92 = call i8* @nish_str_concat(i8* %88, i8* %91)
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %94 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %95 = call i1 @has$$P(%struct.nish_array* %94)
  %96 = select i1 %95, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %97 = call i8* @nish_str_concat(i8* %93, i8* %96)
  call void @nish_print(i8* %97)
  %98 = load %struct.nish_array*, %struct.nish_array** %ints.addr, align 8
  %99 = call i32 @sum$i32(%struct.nish_array* %98)
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* %100, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %102 = load %struct.nish_array*, %struct.nish_array** %floats.addr, align 8
  %103 = call double @sum$f64(%struct.nish_array* %102)
  %104 = call i8* @nish_str_from_f64(double %103)
  %105 = call i8* @nish_str_concat(i8* %101, i8* %104)
  call void @nish_print(i8* %105)
  store i32 3, i32* %want.addr, align 4
  %106 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %107 = call i32 @search$fn.5.isTwo(%struct.nish_array* %106)
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %110 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %111 = load i32, i32* %want.addr, align 4
  %112 = call i32 @search$fn.16.nish_main$arrow0(%struct.nish_array* %110, i32 %111)
  %113 = call i8* @nish_str_from_i32(i32 %112)
  %114 = call i8* @nish_str_concat(i8* %109, i8* %113)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %116 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %117 = call i32 @search$fn.5.isTwo(%struct.nish_array* %116)
  %118 = call i8* @nish_str_from_i32(i32 %117)
  %119 = call i8* @nish_str_concat(i8* %115, i8* %118)
  call void @nish_print(i8* %119)
  %120 = load %struct.nish_array*, %struct.nish_array** %ints.addr, align 8
  %121 = call i32 @fold$fn.16.nish_main$arrow1(%struct.nish_array* %120)
  %122 = call i8* @nish_str_from_i32(i32 %121)
  %123 = call i8* @nish_str_concat(i8* %122, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %124 = load %struct.nish_array*, %struct.nish_array** %ints.addr, align 8
  %125 = call i32 @fold$fn.16.nish_main$arrow2(%struct.nish_array* %124)
  %126 = call i8* @nish_str_from_i32(i32 %125)
  %127 = call i8* @nish_str_concat(i8* %123, i8* %126)
  call void @nish_print(i8* %127)
  ret i32 0
}

define hidden noundef zeroext i1 @nish_main$arrow0(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %p, i32 noundef %want) #0 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, %want
  ret i1 %2
}

define hidden noundef i32 @nish_main$arrow1(i32 noundef %a, i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %a, i32 %x)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define hidden noundef i32 @nish_main$arrow2(i32 noundef %a, i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %a, i32 %x)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i32 @first$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %none) #1 {
entry:
  %0 = call { i1, i32, i32 } @nish.findScalarIndexed$i32$fn.16.first$i32$arrow0(%struct.nish_array* %xs)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = extractvalue { i1, i32, i32 } %0, 1
  %3 = select i1 %1, i32 %2, i32 %none
  ret i32 %3
}

define hidden noundef zeroext i1 @first$i32$arrow0(i32 noundef %x, i32 noundef %i) #2 {
entry:
  %0 = icmp eq i32 %i, 1
  ret i1 %0
}

define internal noundef double @first$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, double noundef %none) #1 {
entry:
  %0 = call { i1, i64, i64 } @nish.findScalarIndexed$f64$fn.16.first$f64$arrow0(%struct.nish_array* %xs)
  %1 = extractvalue { i1, i64, i64 } %0, 0
  %2 = extractvalue { i1, i64, i64 } %0, 1
  %3 = bitcast i64 %2 to double
  %4 = select i1 %1, double %3, double %none
  ret double %4
}

define hidden noundef zeroext i1 @first$f64$arrow0(double noundef %x, i32 noundef %i) #2 {
entry:
  %0 = icmp eq i32 %i, 1
  ret i1 %0
}

define internal noundef nonnull align 8 i8* @first$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8* noundef nonnull noalias readonly align 8 %none) #3 {
entry:
  %0 = call i8* @nish.findIndexed$str$fn.16.first$str$arrow0(%struct.nish_array* %xs)
  %1 = icmp ne i8* %0, null
  %2 = select i1 %1, i8* %0, i8* %none
  ret i8* %2
}

define hidden noundef zeroext i1 @first$str$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %x, i32 noundef %i) #2 {
entry:
  %0 = icmp eq i32 %i, 1
  ret i1 %0
}

define internal noundef nonnull align 4 dereferenceable(4) %struct.P* @first$$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, %struct.P* noundef nonnull align 4 dereferenceable(4) %none) #3 {
entry:
  %0 = call %struct.P* @nish.findIndexed$$P$fn.15.first$$P$arrow0(%struct.nish_array* %xs)
  %1 = icmp ne %struct.P* %0, null
  %2 = select i1 %1, %struct.P* %0, %struct.P* %none
  ret %struct.P* %2
}

define hidden noundef zeroext i1 @first$$P$arrow0(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %x, i32 noundef %i) #2 {
entry:
  %0 = icmp eq i32 %i, 1
  ret i1 %0
}

define internal noundef zeroext i1 @has$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %0 = call { i1, i32, i32 } @nish.findScalar$i32$fn.14.has$i32$arrow0(%struct.nish_array* %xs)
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = extractvalue { i1, i32, i32 } %0, 1
  ret i1 %1
}

define hidden noundef zeroext i1 @has$i32$arrow0(i32 noundef %x) #2 {
entry:
  ret i1 true
}

define internal noundef zeroext i1 @has$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
entry:
  %0 = call { i1, i64, i64 } @nish.findScalar$f64$fn.14.has$f64$arrow0(%struct.nish_array* %xs)
  %1 = extractvalue { i1, i64, i64 } %0, 0
  %2 = extractvalue { i1, i64, i64 } %0, 1
  %3 = bitcast i64 %2 to double
  ret i1 %1
}

define hidden noundef zeroext i1 @has$f64$arrow0(double noundef %x) #2 {
entry:
  ret i1 true
}

define internal noundef zeroext i1 @has$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %0 = call i8* @nish.find$str$fn.14.has$str$arrow0(%struct.nish_array* %xs)
  %1 = icmp ne i8* %0, null
  ret i1 %1
}

define hidden noundef zeroext i1 @has$str$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %x) #2 {
entry:
  ret i1 true
}

define internal noundef zeroext i1 @has$$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #3 {
entry:
  %0 = call %struct.P* @nish.find$$P$fn.13.has$$P$arrow0(%struct.nish_array* %xs)
  %1 = icmp ne %struct.P* %0, null
  ret i1 %1
}

define hidden noundef zeroext i1 @has$$P$arrow0(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %x) #2 {
entry:
  ret i1 true
}

define internal noundef i32 @sum$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %0 = call i32 @nish.reduce$i32$i32$fn.14.sum$i32$arrow0(%struct.nish_array* %xs, i32 0)
  ret i32 %0
}

define hidden noundef i32 @sum$i32$arrow0(i32 noundef %a, i32 noundef %v) #1 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %a, i32 %v)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef double @sum$f64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #3 {
entry:
  %0 = call double @nish.reduce$f64$f64$fn.14.sum$f64$arrow0(%struct.nish_array* %xs, double 0x0000000000000000)
  ret double %0
}

define hidden noundef double @sum$f64$arrow0(double noundef %a, double noundef %v) #2 {
entry:
  %0 = fadd double %a, %v
  ret double %0
}

define internal noundef i32 @search$fn.5.isTwo(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %ps) #3 {
entry:
  %0 = call %struct.P* @nish.find$$P$fn.5.isTwo(%struct.nish_array* %ps)
  %1 = icmp ne %struct.P* %0, null
  %2 = xor i1 %1, true
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.P, %struct.P* %0, i32 0, i32 0
  %4 = load i32, i32* %3, align 4
  br label %cond.end

cond.end:
  %5 = phi i32 [ -1, %cond.true ], [ %4, %cond.false ]
  ret i32 %5
}

define internal noundef i32 @search$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %ps, i32 noundef %cap.0) #3 {
entry:
  %0 = call %struct.P* @nish.find$$P$fn.16.nish_main$arrow0(%struct.nish_array* %ps, i32 %cap.0)
  %1 = icmp ne %struct.P* %0, null
  %2 = xor i1 %1, true
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.P, %struct.P* %0, i32 0, i32 0
  %4 = load i32, i32* %3, align 4
  br label %cond.end

cond.end:
  %5 = phi i32 [ -1, %cond.true ], [ %4, %cond.false ]
  ret i32 %5
}

define internal noundef i32 @fold$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %0 = call i32 @nish.reduce$i32$i32$fn.16.nish_main$arrow1(%struct.nish_array* %xs, i32 1)
  ret i32 %0
}

define internal noundef i32 @fold$fn.16.nish_main$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %0 = call i32 @nish.reduce$i32$i32$fn.16.nish_main$arrow2(%struct.nish_array* %xs, i32 1)
  ret i32 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal { i1, i32, i32 } @nish.findScalarIndexed$i32$fn.16.first$i32$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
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
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @first$i32$arrow0(i32 %19, i32 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i32, i32* %x.addr, align 4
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

define internal { i1, i64, i64 } @nish.findScalarIndexed$f64$fn.16.first$f64$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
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
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @first$f64$arrow0(double %19, i32 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load double, double* %x.addr, align 8
  %23 = bitcast double %22 to i64
  %24 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %23, 1
  ret { i1, i64, i64 } %24

if.end:
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = zext i1 false to i64
  %28 = insertvalue { i1, i64, i64 } { i1 false, i64 undef, i64 undef }, i64 %27, 2
  ret { i1, i64, i64 } %28
}

define internal noundef align 8 i8* @nish.findIndexed$str$fn.16.first$str$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i8*, align 8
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
  %16 = bitcast i8* %6 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %15
  %18 = load i8*, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store i8* %18, i8** %x.addr, align 8
  %19 = load i8*, i8** %x.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i1 @first$str$arrow0(i8* %19, i32 %20)
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i8*, i8** %x.addr, align 8
  ret i8* %22

if.end:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* null
}

define internal noundef align 4 %struct.P* @nish.findIndexed$$P$fn.15.first$$P$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.P*, align 8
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
  %16 = bitcast i8* %6 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %15
  store %struct.P* %17, %struct.P** %x.addr, align 8
  %18 = load %struct.P*, %struct.P** %x.addr, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = call i1 @first$$P$arrow0(%struct.P* %18, i32 %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load %struct.P*, %struct.P** %x.addr, align 8
  ret %struct.P* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.P* null
}

define internal { i1, i32, i32 } @nish.findScalar$i32$fn.14.has$i32$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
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
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = call i1 @has$i32$arrow0(i32 %19)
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

define internal { i1, i64, i64 } @nish.findScalar$f64$fn.14.has$f64$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #1 {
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
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = call i1 @has$f64$arrow0(double %19)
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

define internal noundef align 8 i8* @nish.find$str$fn.14.has$str$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i8*, align 8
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
  %16 = bitcast i8* %6 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %15
  %18 = load i8*, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  store i8* %18, i8** %x.addr, align 8
  %19 = load i8*, i8** %x.addr, align 8
  %20 = call i1 @has$str$arrow0(i8* %19)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i8*, i8** %x.addr, align 8
  ret i8* %21

if.end:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i8* null
}

define internal noundef align 4 %struct.P* @nish.find$$P$fn.13.has$$P$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.P*, align 8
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
  %16 = bitcast i8* %6 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %15
  store %struct.P* %17, %struct.P** %x.addr, align 8
  %18 = load %struct.P*, %struct.P** %x.addr, align 8
  %19 = call i1 @has$$P$arrow0(%struct.P* %18)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.P*, %struct.P** %x.addr, align 8
  ret %struct.P* %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.P* null
}

define internal noundef i32 @nish.reduce$i32$i32$fn.14.sum$i32$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %init) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 %init, i32* %acc.addr, align 4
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
  %14 = load i32, i32* %acc.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %6 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %16
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = call i32 @sum$i32$arrow0(i32 %14, i32 %19)
  store i32 %20, i32* %acc.addr, align 4
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load i32, i32* %acc.addr, align 4
  ret i32 %23
}

define internal noundef double @nish.reduce$f64$f64$fn.14.sum$f64$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, double noundef %init) #3 {
entry:
  %acc.addr = alloca double, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store double %init, double* %acc.addr, align 8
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
  %14 = load double, double* %acc.addr, align 8
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %6 to double*
  %18 = getelementptr inbounds double, double* %17, i64 %16
  %19 = load double, double* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %20 = call double @sum$f64$arrow0(double %14, double %19)
  store double %20, double* %acc.addr, align 8
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load double, double* %acc.addr, align 8
  ret double %23
}

define internal noundef align 4 %struct.P* @nish.find$$P$fn.5.isTwo(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.P*, align 8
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
  %16 = bitcast i8* %6 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %15
  store %struct.P* %17, %struct.P** %x.addr, align 8
  %18 = load %struct.P*, %struct.P** %x.addr, align 8
  %19 = call i1 @isTwo$(%struct.P* %18)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.P*, %struct.P** %x.addr, align 8
  ret %struct.P* %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.P* null
}

define internal noundef align 4 %struct.P* @nish.find$$P$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %cap.0) #3 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.P*, align 8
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
  %16 = bitcast i8* %6 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %15
  store %struct.P* %17, %struct.P** %x.addr, align 8
  %18 = load %struct.P*, %struct.P** %x.addr, align 8
  %19 = call i1 @nish_main$arrow0(%struct.P* %18, i32 %cap.0)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load %struct.P*, %struct.P** %x.addr, align 8
  ret %struct.P* %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret %struct.P* null
}

define internal noundef i32 @nish.reduce$i32$i32$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %init) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 %init, i32* %acc.addr, align 4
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
  %14 = load i32, i32* %acc.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %6 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %16
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = call i32 @nish_main$arrow1(i32 %14, i32 %19)
  store i32 %20, i32* %acc.addr, align 4
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load i32, i32* %acc.addr, align 4
  ret i32 %23
}

define internal noundef i32 @nish.reduce$i32$i32$fn.16.nish_main$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %init) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 %init, i32* %acc.addr, align 4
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
  %14 = load i32, i32* %acc.addr, align 4
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %6 to i32*
  %18 = getelementptr inbounds i32, i32* %17, i64 %16
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = call i32 @nish_main$arrow2(i32 %14, i32 %19)
  store i32 %20, i32* %acc.addr, align 4
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %23 = load i32, i32* %acc.addr, align 4
  ret i32 %23
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element double", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
