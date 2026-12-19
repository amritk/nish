%struct.P = type { i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"c\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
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
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8], align 8
  %cut.addr = alloca %struct.nish_array*, align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [3 x i32], align 8
  %all.addr = alloca %struct.nish_array*, align 8
  %flags.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [3 x i8], align 8
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [3 x i8*], align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %points.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x %struct.P], align 8
  %moved.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [5 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 1, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 2, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 5, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %11 = call %struct.nish_array* @nish.slice$u8(%struct.nish_array* %10, i32 1, i32 4)
  store %struct.nish_array* %11, %struct.nish_array** %cut.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = icmp eq i64 %14, %16
  br i1 %17, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 1)
  br label %push.store

push.store:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %20 = bitcast i8* %19 to i8*
  %21 = getelementptr inbounds i8, i8* %20, i64 %14
  store i8 9, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = add i64 %14, 1
  store i64 %22, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = trunc i64 %22 to i32
  %24 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = icmp ult i64 0, %26
  br i1 %27, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %26)
  unreachable

bounds.ok:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %29 to i8*
  %31 = getelementptr inbounds i8, i8* %30, i64 0
  store i8 7, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %32 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %38 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = bitcast i8* %40 to i8*
  %42 = getelementptr inbounds i8, i8* %41, i64 0
  %43 = load i8, i8* %42, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = zext i8 %43 to i64
  %45 = call i8* @nish_str_from_u64(i64 %44)
  %46 = call i8* @nish_str_concat(i8* %37, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %48 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp ult i64 2, %50
  br i1 %51, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 2, i64 %50)
  unreachable

bounds.ok.1:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = bitcast i8* %53 to i8*
  %55 = getelementptr inbounds i8, i8* %54, i64 2
  %56 = load i8, i8* %55, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = zext i8 %56 to i64
  %58 = call i8* @nish_str_from_u64(i64 %57)
  %59 = call i8* @nish_str_concat(i8* %47, i8* %58)
  %60 = call i8* @nish_str_concat(i8* %59, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %61 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = icmp ult i64 3, %63
  br i1 %64, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 3, i64 %63)
  unreachable

bounds.ok.2:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %67 = bitcast i8* %66 to i8*
  %68 = getelementptr inbounds i8, i8* %67, i64 3
  %69 = load i8, i8* %68, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %70 = zext i8 %69 to i64
  %71 = call i8* @nish_str_from_u64(i64 %70)
  %72 = call i8* @nish_str_concat(i8* %60, i8* %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %74 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 0
  %76 = load i64, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %77 = icmp ult i64 1, %76
  br i1 %77, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 1, i64 %76)
  unreachable

bounds.ok.3:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %74, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %80 = bitcast i8* %79 to i8*
  %81 = getelementptr inbounds i8, i8* %80, i64 1
  %82 = load i8, i8* %81, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %83 = zext i8 %82 to i64
  %84 = call i8* @nish_str_from_u64(i64 %83)
  %85 = call i8* @nish_str_concat(i8* %73, i8* %84)
  call void @nish_print(i8* %85)
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 3, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 3, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %88 = bitcast [3 x i32]* %arr.data.1 to i8*
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %88, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %90 = bitcast i8* %88 to i32*
  %91 = getelementptr inbounds i32, i32* %90, i64 0
  store i32 10, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %92 = getelementptr inbounds i32, i32* %90, i64 1
  store i32 20, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %93 = getelementptr inbounds i32, i32* %90, i64 2
  store i32 30, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %words.addr, align 8
  %94 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %95 = call %struct.nish_array* @nish.sliceAll$i32(%struct.nish_array* %94)
  store %struct.nish_array* %95, %struct.nish_array** %all.addr, align 8
  %96 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %96, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %96, i64 0, i32 1
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = icmp eq i64 %98, %100
  br i1 %101, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %96, i64 4)
  br label %push.store.1

push.store.1:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %96, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %103 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 %98
  store i32 40, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %106 = add i64 %98, 1
  store i64 %106, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = trunc i64 %106 to i32
  %108 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 0
  %110 = load i64, i64* %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %111 = trunc i64 %110 to i32
  %112 = call i8* @nish_str_from_i32(i32 %111)
  %113 = call i8* @nish_str_concat(i8* %112, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %114 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %114, i64 0, i32 0
  %116 = load i64, i64* %115, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %117 = icmp ult i64 0, %116
  br i1 %117, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %116)
  unreachable

bounds.ok.4:
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %114, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %119 to i32*
  %121 = getelementptr inbounds i32, i32* %120, i64 0
  %122 = load i32, i32* %121, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* %113, i8* %123)
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %126 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = icmp ult i64 3, %128
  br i1 %129, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 3, i64 %128)
  unreachable

bounds.ok.5:
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %132 = bitcast i8* %131 to i32*
  %133 = getelementptr inbounds i32, i32* %132, i64 3
  %134 = load i32, i32* %133, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %135 = call i8* @nish_str_from_i32(i32 %134)
  %136 = call i8* @nish_str_concat(i8* %125, i8* %135)
  %137 = call i8* @nish_str_concat(i8* %136, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %138 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %139 = call %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* %138, i32 3)
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  %141 = load i64, i64* %140, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %142 = trunc i64 %141 to i32
  %143 = call i8* @nish_str_from_i32(i32 %142)
  %144 = call i8* @nish_str_concat(i8* %137, i8* %143)
  call void @nish_print(i8* %144)
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 3, i64* %145, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 3, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %147 = bitcast [3 x i8]* %arr.data.2 to i8*
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %147, i8** %148, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %149 = bitcast i8* %147 to i8*
  %150 = getelementptr inbounds i8, i8* %149, i64 0
  %151 = zext i1 true to i8
  store i8 %151, i8* %150, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %152 = getelementptr inbounds i8, i8* %149, i64 1
  %153 = zext i1 false to i8
  store i8 %153, i8* %152, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %154 = getelementptr inbounds i8, i8* %149, i64 2
  %155 = zext i1 true to i8
  store i8 %155, i8* %154, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %flags.addr, align 8
  %156 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %157 = call %struct.nish_array* @nish.sliceFrom$bool(%struct.nish_array* %156, i32 1)
  %158 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 0
  %159 = load i64, i64* %158, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %160 = icmp ult i64 0, %159
  br i1 %160, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 0, i64 %159)
  unreachable

bounds.ok.6:
  %161 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %157, i64 0, i32 2
  %162 = load i8*, i8** %161, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %163 = bitcast i8* %162 to i8*
  %164 = getelementptr inbounds i8, i8* %163, i64 0
  %165 = load i8, i8* %164, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %166 = trunc i8 %165 to i1
  %167 = select i1 %166, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %168 = call i8* @nish_str_concat(i8* %167, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %169 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %170 = call %struct.nish_array* @nish.sliceFrom$bool(%struct.nish_array* %169, i32 1)
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %170, i64 0, i32 0
  %172 = load i64, i64* %171, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %173 = icmp ult i64 1, %172
  br i1 %173, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 1, i64 %172)
  unreachable

bounds.ok.7:
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %170, i64 0, i32 2
  %175 = load i8*, i8** %174, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %176 = bitcast i8* %175 to i8*
  %177 = getelementptr inbounds i8, i8* %176, i64 1
  %178 = load i8, i8* %177, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %179 = trunc i8 %178 to i1
  %180 = select i1 %179, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %181 = call i8* @nish_str_concat(i8* %168, i8* %180)
  call void @nish_print(i8* %181)
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 3, i64* %182, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %183 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 3, i64* %183, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %184 = bitcast [3 x i8*]* %arr.data.3 to i8*
  %185 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %184, i8** %185, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %186 = bitcast i8* %184 to i8**
  %187 = getelementptr inbounds i8*, i8** %186, i64 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i8** %187, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %188 = getelementptr inbounds i8*, i8** %186, i64 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i8** %188, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %189 = getelementptr inbounds i8*, i8** %186, i64 2
  store i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8** %189, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %names.addr, align 8
  %190 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %191 = call %struct.nish_array* @nish.slice$str(%struct.nish_array* %190, i32 1, i32 3)
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 0
  %193 = load i64, i64* %192, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %194 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*) to i64*
  %195 = load i64, i64* %194, align 8
  %196 = sub i64 %193, 1
  %197 = mul i64 %195, %196
  %198 = icmp eq i64 %193, 0
  %199 = select i1 %198, i64 0, i64 %197
  store i64 %199, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %200 = load i64, i64* %join.at, align 8
  %201 = icmp ult i64 %200, %193
  br i1 %201, label %join.sum.body, label %join.copy

join.sum.body:
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 2
  %203 = load i8*, i8** %202, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %204 = bitcast i8* %203 to i8**
  %205 = getelementptr inbounds i8*, i8** %204, i64 %200
  %206 = load i8*, i8** %205, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %207 = load i64, i64* %join.total, align 8
  %208 = bitcast i8* %206 to i64*
  %209 = load i64, i64* %208, align 8
  %210 = add i64 %207, %209
  store i64 %210, i64* %join.total, align 8
  %211 = add i64 %200, 1
  store i64 %211, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %212 = load i64, i64* %join.total, align 8
  %213 = icmp ugt i64 %212, 2147483647
  %214 = add i64 %212, 9
  %215 = select i1 %213, i64 4611686018427387904, i64 %214
  %216 = call i8* @nish_alloc_struct(i64 %215)
  %217 = bitcast i8* %216 to i64*
  store i64 %212, i64* %217, align 8
  %218 = getelementptr inbounds i8, i8* %216, i64 8
  store i8* %218, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %219 = load i64, i64* %join.at, align 8
  %220 = icmp ult i64 %219, %193
  br i1 %220, label %join.part, label %join.end

join.part:
  %221 = load i8*, i8** %join.p, align 8
  %222 = icmp eq i64 %219, 0
  %223 = select i1 %222, i64 0, i64 %195
  %224 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %221, i8* %224, i64 %223, i1 false)
  %225 = getelementptr inbounds i8, i8* %221, i64 %223
  %226 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 2
  %227 = load i8*, i8** %226, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %228 = bitcast i8* %227 to i8**
  %229 = getelementptr inbounds i8*, i8** %228, i64 %219
  %230 = load i8*, i8** %229, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %231 = bitcast i8* %230 to i64*
  %232 = load i64, i64* %231, align 8
  %233 = getelementptr inbounds i8, i8* %230, i64 8
  %234 = icmp eq i64 %232, 1
  br i1 %234, label %join.byte, label %join.bulk

join.byte:
  %235 = load i8, i8* %233, align 1
  store i8 %235, i8* %225, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %225, i8* %233, i64 %232, i1 false)
  br label %join.next

join.next:
  %236 = getelementptr inbounds i8, i8* %225, i64 %232
  store i8* %236, i8** %join.p, align 8
  %237 = add i64 %219, 1
  store i64 %237, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %238 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %238, align 1
  call void @nish_print(i8* %216)
  %239 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 1, i32* %239, align 4
  %240 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 1
  store i32 2, i32* %240, align 4
  %241 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 3, i32* %241, align 4
  %242 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 1
  store i32 4, i32* %242, align 4
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 2, i64* %243, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %244 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 2, i64* %244, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %245 = bitcast [2 x %struct.P]* %arr.data.4 to i8*
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %245, i8** %246, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %247 = bitcast i8* %245 to %struct.P*
  %248 = getelementptr inbounds %struct.P, %struct.P* %247, i64 0
  %249 = bitcast %struct.P* %248 to i8*
  %250 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %249, i8* align 4 %250, i64 8, i1 false), !alias.scope !4, !noalias !3
  %251 = getelementptr inbounds %struct.P, %struct.P* %247, i64 1
  %252 = bitcast %struct.P* %251 to i8*
  %253 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %252, i8* align 4 %253, i64 8, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %points.addr, align 8
  %254 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %255 = call %struct.nish_array* @nish.sliceFrom$$P(%struct.nish_array* %254, i32 1)
  store %struct.nish_array* %255, %struct.nish_array** %moved.addr, align 8
  %256 = load %struct.nish_array*, %struct.nish_array** %moved.addr, align 8
  %257 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %256, i64 0, i32 0
  %258 = load i64, i64* %257, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %259 = icmp ult i64 0, %258
  br i1 %259, label %bounds.ok.8, label %bounds.fail.8

bounds.fail.8:
  call void @nish_panic_index(i64 0, i64 %258)
  unreachable

bounds.ok.8:
  %260 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %256, i64 0, i32 2
  %261 = load i8*, i8** %260, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %262 = bitcast i8* %261 to %struct.P*
  %263 = getelementptr inbounds %struct.P, %struct.P* %262, i64 0
  %264 = getelementptr inbounds %struct.P, %struct.P* %263, i32 0, i32 0
  store i32 8, i32* %264, align 4
  %265 = load %struct.nish_array*, %struct.nish_array** %moved.addr, align 8
  %266 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %265, i64 0, i32 0
  %267 = load i64, i64* %266, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %268 = trunc i64 %267 to i32
  %269 = call i8* @nish_str_from_i32(i32 %268)
  %270 = call i8* @nish_str_concat(i8* %269, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %271 = load %struct.nish_array*, %struct.nish_array** %moved.addr, align 8
  %272 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %271, i64 0, i32 2
  %273 = load i8*, i8** %272, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %274 = bitcast i8* %273 to %struct.P*
  %275 = getelementptr inbounds %struct.P, %struct.P* %274, i64 0
  %276 = getelementptr inbounds %struct.P, %struct.P* %275, i32 0, i32 0
  %277 = load i32, i32* %276, align 4
  %278 = call i8* @nish_str_from_i32(i32 %277)
  %279 = call i8* @nish_str_concat(i8* %270, i8* %278)
  %280 = call i8* @nish_str_concat(i8* %279, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %281 = load %struct.nish_array*, %struct.nish_array** %points.addr, align 8
  %282 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %281, i64 0, i32 0
  %283 = load i64, i64* %282, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %284 = icmp ult i64 1, %283
  br i1 %284, label %bounds.ok.9, label %bounds.fail.9

bounds.fail.9:
  call void @nish_panic_index(i64 1, i64 %283)
  unreachable

bounds.ok.9:
  %285 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %281, i64 0, i32 2
  %286 = load i8*, i8** %285, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %287 = bitcast i8* %286 to %struct.P*
  %288 = getelementptr inbounds %struct.P, %struct.P* %287, i64 1
  %289 = getelementptr inbounds %struct.P, %struct.P* %288, i32 0, i32 0
  %290 = load i32, i32* %289, align 4
  %291 = call i8* @nish_str_from_i32(i32 %290)
  %292 = call i8* @nish_str_concat(i8* %280, i8* %291)
  call void @nish_print(i8* %292)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$u8(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  %34 = load i64, i64* %to.addr, align 8
  %35 = trunc i64 %34 to i32
  %36 = load i32, i32* %i.addr, align 4
  %37 = icmp slt i32 %36, %35
  br i1 %37, label %append.check, label %append.slow

append.check:
  %38 = sub nsw i32 %35, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %36)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %38)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  %45 = or i1 %41, %44
  br i1 %45, label %append.slow, label %append.range

append.range:
  %46 = sext i32 %40 to i64
  %47 = sext i32 %43 to i64
  %48 = icmp slt i64 %46, 0
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp uge i64 %47, %50
  %52 = or i1 %48, %51
  br i1 %52, label %append.slow, label %append.room

append.room:
  %53 = sext i32 %35 to i64
  %54 = sext i32 %36 to i64
  %55 = sub nsw i64 %53, %54
  %56 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = add i64 %58, %55
  %60 = icmp ugt i64 %59, 2147483647
  br i1 %60, label %append.slow, label %append.cap

append.cap:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = icmp ult i64 %62, %59
  br i1 %63, label %append.empty, label %append.copy

append.empty:
  %64 = icmp eq i64 %58, 0
  br i1 %64, label %append.exact, label %append.grow

append.exact:
  %65 = call i8* @nish_alloc_struct(i64 %55)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* %65, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 %59, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %62, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %56, i64 1)
  br label %append.cap

append.copy:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i8*
  %72 = getelementptr inbounds i8, i8* %71, i64 %58
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = bitcast i8* %74 to i8*
  %76 = getelementptr inbounds i8, i8* %75, i64 %46
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %72, i8* %76, i64 %55, i1 false), !alias.scope !4, !noalias !3
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %59, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %78 = load i32, i32* %i.addr, align 4
  %79 = icmp sge i32 %78, 0
  br i1 %79, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %80 = load i32, i32* %i.addr, align 4
  %81 = load i64, i64* %to.addr, align 8
  %82 = trunc i64 %81 to i32
  %83 = icmp slt i32 %80, %82
  br label %land.end.1

land.end.1:
  %84 = phi i1 [ false, %for.cond ], [ %83, %land.rhs.1 ]
  br i1 %84, label %land.rhs, label %land.end

land.rhs:
  %85 = load i32, i32* %i.addr, align 4
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %87 = load i64, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %88 = trunc i64 %87 to i32
  %89 = icmp slt i32 %85, %88
  br label %land.end

land.end:
  %90 = phi i1 [ false, %land.end.1 ], [ %89, %land.rhs ]
  br i1 %90, label %for.body, label %for.end

for.body:
  %91 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %92 = load i32, i32* %i.addr, align 4
  %93 = sext i32 %92 to i64
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %96 = bitcast i8* %95 to i8*
  %97 = getelementptr inbounds i8, i8* %96, i64 %93
  %98 = load i8, i8* %97, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 1
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %103 = icmp eq i64 %100, %102
  br i1 %103, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %91, i64 1)
  br label %push.store

push.store:
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %106 = bitcast i8* %105 to i8*
  %107 = getelementptr inbounds i8, i8* %106, i64 %100
  store i8 %98, i8* %107, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %108 = add i64 %100, 1
  store i64 %108, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %109 = trunc i64 %108 to i32
  br label %for.inc

for.inc:
  %110 = load i32, i32* %i.addr, align 4
  %111 = add nsw i32 %110, 1
  store i32 %111, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %112 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %112
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceAll$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, %8
  br i1 %10, label %append.check, label %append.slow

append.check:
  %11 = sub nsw i32 %8, 1
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %9)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  %15 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %11)
  %16 = extractvalue { i32, i1 } %15, 0
  %17 = extractvalue { i32, i1 } %15, 1
  %18 = or i1 %14, %17
  br i1 %18, label %append.slow, label %append.range

append.range:
  %19 = sext i32 %13 to i64
  %20 = sext i32 %16 to i64
  %21 = icmp slt i64 %19, 0
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = icmp uge i64 %20, %23
  %25 = or i1 %21, %24
  br i1 %25, label %append.slow, label %append.room

append.room:
  %26 = sext i32 %8 to i64
  %27 = sext i32 %9 to i64
  %28 = sub nsw i64 %26, %27
  %29 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = add i64 %31, %28
  %33 = icmp ugt i64 %32, 2147483647
  %34 = mul nuw nsw i64 %28, 4
  br i1 %33, label %append.slow, label %append.cap

append.cap:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = icmp ult i64 %36, %32
  br i1 %37, label %append.empty, label %append.copy

append.empty:
  %38 = icmp eq i64 %31, 0
  br i1 %38, label %append.exact, label %append.grow

append.exact:
  %39 = call i8* @nish_alloc_struct(i64 %34)
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  store i8* %39, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  store i64 %32, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 %36, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %29, i64 4)
  br label %append.cap

append.copy:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to i32*
  %46 = getelementptr inbounds i32, i32* %45, i64 %31
  %47 = bitcast i32* %46 to i8*
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %49 to i32*
  %51 = getelementptr inbounds i32, i32* %50, i64 %19
  %52 = bitcast i32* %51 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %47, i8* %52, i64 %34, i1 false), !alias.scope !4, !noalias !3
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 %32, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %54 = load i32, i32* %i.addr, align 4
  %55 = icmp sge i32 %54, 0
  br i1 %55, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %56 = load i32, i32* %i.addr, align 4
  %57 = load i32, i32* %n.addr, align 4
  %58 = icmp slt i32 %56, %57
  br label %land.end.1

land.end.1:
  %59 = phi i1 [ false, %for.cond ], [ %58, %land.rhs.1 ]
  br i1 %59, label %land.rhs, label %land.end

land.rhs:
  %60 = load i32, i32* %i.addr, align 4
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  %64 = icmp slt i32 %60, %63
  br label %land.end

land.end:
  %65 = phi i1 [ false, %land.end.1 ], [ %64, %land.rhs ]
  br i1 %65, label %for.body, label %for.end

for.body:
  %66 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %67 = load i32, i32* %i.addr, align 4
  %68 = sext i32 %67 to i64
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %68
  %73 = load i32, i32* %72, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 1
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = icmp eq i64 %75, %77
  br i1 %78, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %66, i64 4)
  br label %push.store

push.store:
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %81 = bitcast i8* %80 to i32*
  %82 = getelementptr inbounds i32, i32* %81, i64 %75
  store i32 %73, i32* %82, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %83 = add i64 %75, 1
  store i64 %83, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = trunc i64 %83 to i32
  br label %for.inc

for.inc:
  %85 = load i32, i32* %i.addr, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %87 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %87
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$i32(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$bool(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$bool(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = load i64, i64* %to.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = icmp slt i32 %36, %38
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load i32, i32* %i.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  %45 = icmp slt i32 %41, %44
  br label %land.end

land.end:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs ]
  br i1 %46, label %for.body, label %for.end

for.body:
  %47 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 %49
  %54 = load i8*, i8** %53, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !4, !noalias !3, !tbaa !21
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %65 = trunc i64 %64 to i32
  br label %for.inc

for.inc:
  %66 = load i32, i32* %i.addr, align 4
  %67 = add nsw i32 %66, 1
  store i32 %67, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %68 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %68
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$$P(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  %34 = load i64, i64* %to.addr, align 8
  %35 = trunc i64 %34 to i32
  %36 = load i32, i32* %i.addr, align 4
  %37 = icmp slt i32 %36, %35
  br i1 %37, label %append.check, label %append.slow

append.check:
  %38 = sub nsw i32 %35, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %36)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %38)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  %45 = or i1 %41, %44
  br i1 %45, label %append.slow, label %append.range

append.range:
  %46 = sext i32 %40 to i64
  %47 = sext i32 %43 to i64
  %48 = icmp slt i64 %46, 0
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp uge i64 %47, %50
  %52 = or i1 %48, %51
  br i1 %52, label %append.slow, label %append.room

append.room:
  %53 = sext i32 %35 to i64
  %54 = sext i32 %36 to i64
  %55 = sub nsw i64 %53, %54
  %56 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = add i64 %58, %55
  %60 = icmp ugt i64 %59, 2147483647
  %61 = mul nuw nsw i64 %55, 4
  br i1 %60, label %append.slow, label %append.cap

append.cap:
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %64 = icmp ult i64 %63, %59
  br i1 %64, label %append.empty, label %append.copy

append.empty:
  %65 = icmp eq i64 %58, 0
  br i1 %65, label %append.exact, label %append.grow

append.exact:
  %66 = call i8* @nish_alloc_struct(i64 %61)
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* %66, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 %59, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %63, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %56, i64 4)
  br label %append.cap

append.copy:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %72 = bitcast i8* %71 to i32*
  %73 = getelementptr inbounds i32, i32* %72, i64 %58
  %74 = bitcast i32* %73 to i8*
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %77 = bitcast i8* %76 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 %46
  %79 = bitcast i32* %78 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %74, i8* %79, i64 %61, i1 false), !alias.scope !4, !noalias !3
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %59, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %81 = load i32, i32* %i.addr, align 4
  %82 = icmp sge i32 %81, 0
  br i1 %82, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %83 = load i32, i32* %i.addr, align 4
  %84 = load i64, i64* %to.addr, align 8
  %85 = trunc i64 %84 to i32
  %86 = icmp slt i32 %83, %85
  br label %land.end.1

land.end.1:
  %87 = phi i1 [ false, %for.cond ], [ %86, %land.rhs.1 ]
  br i1 %87, label %land.rhs, label %land.end

land.rhs:
  %88 = load i32, i32* %i.addr, align 4
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %90 = load i64, i64* %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = trunc i64 %90 to i32
  %92 = icmp slt i32 %88, %91
  br label %land.end

land.end:
  %93 = phi i1 [ false, %land.end.1 ], [ %92, %land.rhs ]
  br i1 %93, label %for.body, label %for.end

for.body:
  %94 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %95 = load i32, i32* %i.addr, align 4
  %96 = sext i32 %95 to i64
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %99 = bitcast i8* %98 to i32*
  %100 = getelementptr inbounds i32, i32* %99, i64 %96
  %101 = load i32, i32* %100, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 0
  %103 = load i64, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 1
  %105 = load i64, i64* %104, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %106 = icmp eq i64 %103, %105
  br i1 %106, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %94, i64 4)
  br label %push.store

push.store:
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %109 = bitcast i8* %108 to i32*
  %110 = getelementptr inbounds i32, i32* %109, i64 %103
  store i32 %101, i32* %110, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %111 = add i64 %103, 1
  store i64 %111, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = trunc i64 %111 to i32
  br label %for.inc

for.inc:
  %113 = load i32, i32* %i.addr, align 4
  %114 = add nsw i32 %113, 1
  store i32 %114, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %115 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %115
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$bool(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  %34 = load i64, i64* %to.addr, align 8
  %35 = trunc i64 %34 to i32
  %36 = load i32, i32* %i.addr, align 4
  %37 = icmp slt i32 %36, %35
  br i1 %37, label %append.check, label %append.slow

append.check:
  %38 = sub nsw i32 %35, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %36)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %38)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  %45 = or i1 %41, %44
  br i1 %45, label %append.slow, label %append.range

append.range:
  %46 = sext i32 %40 to i64
  %47 = sext i32 %43 to i64
  %48 = icmp slt i64 %46, 0
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp uge i64 %47, %50
  %52 = or i1 %48, %51
  br i1 %52, label %append.slow, label %append.room

append.room:
  %53 = sext i32 %35 to i64
  %54 = sext i32 %36 to i64
  %55 = sub nsw i64 %53, %54
  %56 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = add i64 %58, %55
  %60 = icmp ugt i64 %59, 2147483647
  br i1 %60, label %append.slow, label %append.cap

append.cap:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = icmp ult i64 %62, %59
  br i1 %63, label %append.empty, label %append.copy

append.empty:
  %64 = icmp eq i64 %58, 0
  br i1 %64, label %append.exact, label %append.grow

append.exact:
  %65 = call i8* @nish_alloc_struct(i64 %55)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  store i8* %65, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 1
  store i64 %59, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %62, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %56, i64 1)
  br label %append.cap

append.copy:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i8*
  %72 = getelementptr inbounds i8, i8* %71, i64 %58
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = bitcast i8* %74 to i8*
  %76 = getelementptr inbounds i8, i8* %75, i64 %46
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %72, i8* %76, i64 %55, i1 false), !alias.scope !4, !noalias !3
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  store i64 %59, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %78 = load i32, i32* %i.addr, align 4
  %79 = icmp sge i32 %78, 0
  br i1 %79, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %80 = load i32, i32* %i.addr, align 4
  %81 = load i64, i64* %to.addr, align 8
  %82 = trunc i64 %81 to i32
  %83 = icmp slt i32 %80, %82
  br label %land.end.1

land.end.1:
  %84 = phi i1 [ false, %for.cond ], [ %83, %land.rhs.1 ]
  br i1 %84, label %land.rhs, label %land.end

land.rhs:
  %85 = load i32, i32* %i.addr, align 4
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %87 = load i64, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %88 = trunc i64 %87 to i32
  %89 = icmp slt i32 %85, %88
  br label %land.end

land.end:
  %90 = phi i1 [ false, %land.end.1 ], [ %89, %land.rhs ]
  br i1 %90, label %for.body, label %for.end

for.body:
  %91 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %92 = load i32, i32* %i.addr, align 4
  %93 = sext i32 %92 to i64
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %96 = bitcast i8* %95 to i8*
  %97 = getelementptr inbounds i8, i8* %96, i64 %93
  %98 = load i8, i8* %97, align 1, !alias.scope !4, !noalias !3, !tbaa !18, !range !19
  %99 = trunc i8 %98 to i1
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 0
  %101 = load i64, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 1
  %103 = load i64, i64* %102, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %104 = icmp eq i64 %101, %103
  br i1 %104, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %91, i64 1)
  br label %push.store

push.store:
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 2
  %106 = load i8*, i8** %105, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %107 = bitcast i8* %106 to i8*
  %108 = getelementptr inbounds i8, i8* %107, i64 %101
  %109 = zext i1 %99 to i8
  store i8 %109, i8* %108, align 1, !alias.scope !4, !noalias !3, !tbaa !18
  %110 = add i64 %101, 1
  store i64 %110, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %111 = trunc i64 %110 to i32
  br label %for.inc

for.inc:
  %112 = load i32, i32* %i.addr, align 4
  %113 = add nsw i32 %112, 1
  store i32 %113, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %114 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %114
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %from.addr = alloca i64, align 8
  %to.addr = alloca i64, align 8
  %len.addr = alloca i64, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %0 = sext i32 %start to i64
  store i64 %0, i64* %from.addr, align 8
  %1 = sext i32 %end to i64
  store i64 %1, i64* %to.addr, align 8
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = sext i32 %4 to i64
  store i64 %5, i64* %len.addr, align 8
  %6 = load i64, i64* %from.addr, align 8
  %7 = icmp slt i64 %6, 0
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = load i64, i64* %from.addr, align 8
  %9 = load i64, i64* %to.addr, align 8
  %10 = icmp sgt i64 %8, %9
  br label %lor.end.1

lor.end.1:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs.1 ]
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = load i64, i64* %to.addr, align 8
  %13 = load i64, i64* %len.addr, align 8
  %14 = icmp sgt i64 %12, %13
  br label %lor.end

lor.end:
  %15 = phi i1 [ true, %lor.end.1 ], [ %14, %lor.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i64, i64* %from.addr, align 8
  %17 = call i8* @nish_str_from_i64(i64 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.7 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %24 = load i64, i64* %len.addr, align 8
  %25 = call i8* @nish_str_from_i64(i64 %24)
  %26 = call i8* @nish_str_concat(i8* %23, i8* %25)
  call void @nish_panic(i8* %26)
  unreachable

if.end:
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %out.addr, align 8
  %32 = load i64, i64* %from.addr, align 8
  %33 = trunc i64 %32 to i32
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %36 = load i32, i32* %i.addr, align 4
  %37 = load i64, i64* %to.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = icmp slt i32 %36, %38
  br label %land.end.1

land.end.1:
  %40 = phi i1 [ false, %for.cond ], [ %39, %land.rhs.1 ]
  br i1 %40, label %land.rhs, label %land.end

land.rhs:
  %41 = load i32, i32* %i.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = trunc i64 %43 to i32
  %45 = icmp slt i32 %41, %44
  br label %land.end

land.end:
  %46 = phi i1 [ false, %land.end.1 ], [ %45, %land.rhs ]
  br i1 %46, label %for.body, label %for.end

for.body:
  %47 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %48 = load i32, i32* %i.addr, align 4
  %49 = sext i32 %48 to i64
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %52 = bitcast i8* %51 to %struct.P*
  %53 = getelementptr inbounds %struct.P, %struct.P* %52, i64 %49
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %58 = icmp eq i64 %55, %57
  br i1 %58, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store

push.store:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %61 = bitcast i8* %60 to %struct.P*
  %62 = getelementptr inbounds %struct.P, %struct.P* %61, i64 %55
  %63 = bitcast %struct.P* %62 to i8*
  %64 = bitcast %struct.P* %53 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %63, i8* align 4 %64, i64 8, i1 false), !alias.scope !4, !noalias !3
  %65 = add i64 %55, 1
  store i64 %65, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = trunc i64 %65 to i32
  br label %for.inc

for.inc:
  %67 = load i32, i32* %i.addr, align 4
  %68 = add nsw i32 %67, 1
  store i32 %68, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %69 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %69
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element i1", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i8 0, i8 2}
!20 = !{!"element ptr", !6, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{i32 8, !"cf-protection-branch", i32 1}
!23 = !{i32 8, !"cf-protection-return", i32 1}
!24 = !{i32 8, !"branch-target-enforcement", i32 1}
!25 = !{i32 8, !"sign-return-address", i32 1}
!26 = !{i32 4, !"probe-stack", !"inline-asm"}
