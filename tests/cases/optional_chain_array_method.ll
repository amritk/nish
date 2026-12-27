%struct.Holder = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #4
declare noundef i64 @nish_arena_mark() #4
declare void @nish_arena_release(i64 noundef) #4
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #4
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #4
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #4
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #2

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

define internal noundef i32 @indexOfTwo(%struct.Holder* noundef readonly align 8 nocapture %h) #0 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call i32 @nish.findIndex$i32$fn.17.indexOfTwo$arrow0(%struct.nish_array* %2)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %4 = phi i32 [ %3, %chain.next ], [ -1, %nullish.default ]
  ret i32 %4
}

define internal noundef i32 @total(%struct.Holder* noundef readonly align 8 nocapture %h) #1 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call i32 @nish.reduce$i32$i32$fn.12.total$arrow0(%struct.nish_array* %2, i32 0)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %4 = phi i32 [ %3, %chain.next ], [ -1, %nullish.default ]
  ret i32 %4
}

define internal noundef zeroext i1 @anyTwo(%struct.Holder* noundef readonly align 8 nocapture %h) #0 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call i1 @nish.some$i32$fn.13.anyTwo$arrow0(%struct.nish_array* %2)
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %4 = phi i1 [ %3, %chain.next ], [ false, %nullish.default ]
  ret i1 %4
}

define internal noundef i32 @rest(%struct.Holder* noundef readonly align 8 nocapture %h) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* %2, i32 1)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %7 = phi i32 [ %6, %chain.next ], [ -1, %nullish.default ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %7
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @texts(%struct.Holder* noundef readonly align 8 nocapture %h) #1 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call %struct.nish_array* @nish.map$i32$str$fn.12.texts$arrow0(%struct.nish_array* %2)
  br label %nullish.end

nullish.default:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = call i8* @nish_alloc_struct(i64 8)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %10 = bitcast i8* %8 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %nullish.end

nullish.end:
  %12 = phi %struct.nish_array* [ %3, %chain.next ], [ %5, %nullish.default ]
  ret %struct.nish_array* %12
}

define noundef i32 @nish_main() #1 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 3, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 3, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = call i8* @nish_alloc_struct(i64 12)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %4 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  store i32 1, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %8 = getelementptr inbounds i32, i32* %6, i64 1
  store i32 2, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %9 = getelementptr inbounds i32, i32* %6, i64 2
  store i32 4, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %10 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 0
  store %struct.nish_array* %1, %struct.nish_array** %10, align 8
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %11 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %12 = call i32 @indexOfTwo(%struct.Holder* %11)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %15 = call i32 @indexOfTwo(%struct.Holder* null)
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  call void @nish_print(i8* %17)
  %18 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %19 = call i32 @total(%struct.Holder* %18)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %22 = call i32 @total(%struct.Holder* null)
  %23 = call i8* @nish_str_from_i32(i32 %22)
  %24 = call i8* @nish_str_concat(i8* %21, i8* %23)
  call void @nish_print(i8* %24)
  %25 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %26 = call i1 @anyTwo(%struct.Holder* %25)
  %27 = select i1 %26, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %28 = call i8* @nish_str_concat(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %29 = call i1 @anyTwo(%struct.Holder* null)
  %30 = select i1 %29, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %31 = call i8* @nish_str_concat(i8* %28, i8* %30)
  call void @nish_print(i8* %31)
  %32 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %33 = call i32 @rest(%struct.Holder* %32)
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %36 = call i32 @rest(%struct.Holder* null)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %35, i8* %37)
  call void @nish_print(i8* %38)
  %39 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %40 = call %struct.nish_array* @texts(%struct.Holder* %39)
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %44 = load i64, i64* %43, align 8
  %45 = sub i64 %42, 1
  %46 = mul i64 %44, %45
  %47 = icmp eq i64 %42, 0
  %48 = select i1 %47, i64 0, i64 %46
  store i64 %48, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %49 = load i64, i64* %join.at, align 8
  %50 = icmp ult i64 %49, %42
  br i1 %50, label %join.sum.body, label %join.copy

join.sum.body:
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %53 = bitcast i8* %52 to i8**
  %54 = getelementptr inbounds i8*, i8** %53, i64 %49
  %55 = load i8*, i8** %54, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %56 = load i64, i64* %join.total, align 8
  %57 = bitcast i8* %55 to i64*
  %58 = load i64, i64* %57, align 8
  %59 = add i64 %56, %58
  store i64 %59, i64* %join.total, align 8
  %60 = add i64 %49, 1
  store i64 %60, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %61 = load i64, i64* %join.total, align 8
  %62 = icmp ugt i64 %61, 2147483647
  %63 = add i64 %61, 9
  %64 = select i1 %62, i64 4611686018427387904, i64 %63
  %65 = call i8* @nish_alloc_struct(i64 %64)
  %66 = bitcast i8* %65 to i64*
  store i64 %61, i64* %66, align 8
  %67 = getelementptr inbounds i8, i8* %65, i64 8
  store i8* %67, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %68 = load i64, i64* %join.at, align 8
  %69 = icmp ult i64 %68, %42
  br i1 %69, label %join.part, label %join.end

join.part:
  %70 = load i8*, i8** %join.p, align 8
  %71 = icmp eq i64 %68, 0
  %72 = select i1 %71, i64 0, i64 %44
  %73 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %70, i8* %73, i64 %72, i1 false)
  %74 = getelementptr inbounds i8, i8* %70, i64 %72
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %77 = bitcast i8* %76 to i8**
  %78 = getelementptr inbounds i8*, i8** %77, i64 %68
  %79 = load i8*, i8** %78, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %80 = bitcast i8* %79 to i64*
  %81 = load i64, i64* %80, align 8
  %82 = getelementptr inbounds i8, i8* %79, i64 8
  %83 = icmp eq i64 %81, 1
  br i1 %83, label %join.byte, label %join.bulk

join.byte:
  %84 = load i8, i8* %82, align 1
  store i8 %84, i8* %74, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %74, i8* %82, i64 %81, i1 false)
  br label %join.next

join.next:
  %85 = getelementptr inbounds i8, i8* %74, i64 %81
  store i8* %85, i8** %join.p, align 8
  %86 = add i64 %68, 1
  store i64 %86, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %87 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %87, align 1
  %88 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %89 = call %struct.nish_array* @texts(%struct.Holder* null)
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %93 = load i64, i64* %92, align 8
  %94 = sub i64 %91, 1
  %95 = mul i64 %93, %94
  %96 = icmp eq i64 %91, 0
  %97 = select i1 %96, i64 0, i64 %95
  store i64 %97, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %98 = load i64, i64* %join.at.1, align 8
  %99 = icmp ult i64 %98, %91
  br i1 %99, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %102 = bitcast i8* %101 to i8**
  %103 = getelementptr inbounds i8*, i8** %102, i64 %98
  %104 = load i8*, i8** %103, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %105 = load i64, i64* %join.total.1, align 8
  %106 = bitcast i8* %104 to i64*
  %107 = load i64, i64* %106, align 8
  %108 = add i64 %105, %107
  store i64 %108, i64* %join.total.1, align 8
  %109 = add i64 %98, 1
  store i64 %109, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %110 = load i64, i64* %join.total.1, align 8
  %111 = icmp ugt i64 %110, 2147483647
  %112 = add i64 %110, 9
  %113 = select i1 %111, i64 4611686018427387904, i64 %112
  %114 = call i8* @nish_alloc_struct(i64 %113)
  %115 = bitcast i8* %114 to i64*
  store i64 %110, i64* %115, align 8
  %116 = getelementptr inbounds i8, i8* %114, i64 8
  store i8* %116, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %117 = load i64, i64* %join.at.1, align 8
  %118 = icmp ult i64 %117, %91
  br i1 %118, label %join.part.1, label %join.end.1

join.part.1:
  %119 = load i8*, i8** %join.p.1, align 8
  %120 = icmp eq i64 %117, 0
  %121 = select i1 %120, i64 0, i64 %93
  %122 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %119, i8* %122, i64 %121, i1 false)
  %123 = getelementptr inbounds i8, i8* %119, i64 %121
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %125 = load i8*, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %126 = bitcast i8* %125 to i8**
  %127 = getelementptr inbounds i8*, i8** %126, i64 %117
  %128 = load i8*, i8** %127, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %129 = bitcast i8* %128 to i64*
  %130 = load i64, i64* %129, align 8
  %131 = getelementptr inbounds i8, i8* %128, i64 8
  %132 = icmp eq i64 %130, 1
  br i1 %132, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %133 = load i8, i8* %131, align 1
  store i8 %133, i8* %123, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %123, i8* %131, i64 %130, i1 false)
  br label %join.next.1

join.next.1:
  %134 = getelementptr inbounds i8, i8* %123, i64 %130
  store i8* %134, i8** %join.p.1, align 8
  %135 = add i64 %117, 1
  store i64 %135, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %136 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %136, align 1
  %137 = call i8* @nish_str_concat(i8* %88, i8* %114)
  call void @nish_print(i8* %137)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @indexOfTwo$arrow0(i32 noundef %x) #2 {
entry:
  %0 = icmp eq i32 %x, 2
  ret i1 %0
}

define hidden noundef i32 @total$arrow0(i32 noundef %sum, i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %sum, i32 %x)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden noundef zeroext i1 @anyTwo$arrow0(i32 noundef %x) #2 {
entry:
  %0 = icmp eq i32 %x, 2
  ret i1 %0
}

define hidden noundef nonnull align 8 i8* @texts$arrow0(i32 noundef %x) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %x, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = call i8* @nish_str_from_i32(i32 %1)
  ret i8* %3

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i32 @nish.findIndex$i32$fn.17.indexOfTwo$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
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
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %19 = call i1 @indexOfTwo$arrow0(i32 %18)
  br i1 %19, label %if.then, label %if.end

if.then:
  %20 = load i32, i32* %i.addr, align 4
  ret i32 %20

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i32 -1
}

define internal noundef i32 @nish.reduce$i32$i32$fn.12.total$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %init) #1 {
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
  %19 = load i32, i32* %18, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %20 = call i32 @total$arrow0(i32 %14, i32 %19)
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

define internal noundef zeroext i1 @nish.some$i32$fn.13.anyTwo$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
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
  %18 = load i32, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %19 = call i1 @anyTwo$arrow0(i32 %18)
  br i1 %19, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i1 false
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$i32(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$str$fn.12.texts$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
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
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @texts$arrow0(i32 %24)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %35 = bitcast i8* %34 to i8**
  %36 = getelementptr inbounds i8*, i8** %35, i64 %29
  store i8* %27, i8** %36, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  br label %for.inc

for.inc:
  %39 = load i32, i32* %i.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %41
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #1 {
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
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.5 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.7 to i8*))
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

attributes #0 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
