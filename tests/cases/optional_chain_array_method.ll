%struct.Point = type { i32 }
%struct.Holder = type { %struct.nish_array*, %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"from\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #3
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #3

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

define internal noundef i32 @from() #0 {
entry:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*))
  ret i32 1
}

define internal noundef i32 @indexOfTwo(%struct.Holder* noundef readonly align 8 nocapture %h) #1 {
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

define internal noundef i32 @total(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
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

define internal noundef zeroext i1 @anyTwo(%struct.Holder* noundef readonly align 8 nocapture %h) #1 {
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

define internal noundef i32 @rest(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 0
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call i32 @from()
  %4 = call %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* %2, i32 %3)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %8 = phi i32 [ %7, %chain.next ], [ -1, %nullish.default ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @tail(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call %struct.nish_array* @nish.sliceFrom$$Point(%struct.nish_array* %2, i32 1)
  br label %nullish.end

nullish.default:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %nullish.end

nullish.end:
  %9 = phi %struct.nish_array* [ %3, %chain.next ], [ %5, %nullish.default ]
  ret %struct.nish_array* %9
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @big(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
entry:
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call %struct.nish_array* @nish.filter$$Point$fn.10.big$arrow0(%struct.nish_array* %2)
  br label %nullish.end

nullish.default:
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %nullish.end

nullish.end:
  %9 = phi %struct.nish_array* [ %3, %chain.next ], [ %5, %nullish.default ]
  ret %struct.nish_array* %9
}

define internal noundef i32 @twice(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp eq %struct.Holder* %h, null
  br i1 %0, label %nullish.default, label %chain.next

chain.next:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %h, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8
  %3 = call %struct.nish_array* @nish.map$$Point$$Point$fn.12.twice$arrow0(%struct.nish_array* %2)
  %4 = call %struct.nish_array* @nish.slice$$Point(%struct.nish_array* %3, i32 0, i32 1)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %8 = phi i32 [ %7, %chain.next ], [ -1, %nullish.default ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @texts(%struct.Holder* noundef readonly align 8 nocapture %h) #2 {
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
  store i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8** %11, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %nullish.end

nullish.end:
  %12 = phi %struct.nish_array* [ %3, %chain.next ], [ %5, %nullish.default ]
  ret %struct.nish_array* %12
}

define noundef i32 @nish_main() #2 {
entry:
  %one.addr = alloca %struct.Point*, align 8
  %Point.obj = alloca %struct.Point, align 8
  %two.addr = alloca %struct.Point*, align 8
  %Point.obj.1 = alloca %struct.Point, align 8
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %join.total.1 = alloca i64, align 8
  %join.at.1 = alloca i64, align 8
  %join.p.1 = alloca i8*, align 8
  %cut.addr = alloca %struct.nish_array*, align 8
  %kept.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %Point.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4
  store %struct.Point* %Point.obj, %struct.Point** %one.addr, align 8
  %1 = getelementptr inbounds %struct.Point, %struct.Point* %Point.obj.1, i32 0, i32 0
  store i32 2, i32* %1, align 4
  store %struct.Point* %Point.obj.1, %struct.Point** %two.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 3, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 3, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = call i8* @nish_alloc_struct(i64 12)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %6 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 0
  store i32 1, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %10 = getelementptr inbounds i32, i32* %8, i64 1
  store i32 2, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = getelementptr inbounds i32, i32* %8, i64 2
  store i32 4, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %12 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %12, align 8
  %13 = load %struct.Point*, %struct.Point** %one.addr, align 8
  %14 = load %struct.Point*, %struct.Point** %two.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_array*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  store i64 2, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  store i64 2, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = call i8* @nish_alloc_struct(i64 8)
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %19 to %struct.Point*
  %22 = getelementptr inbounds %struct.Point, %struct.Point* %21, i64 0
  %23 = bitcast %struct.Point* %22 to i8*
  %24 = bitcast %struct.Point* %13 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %23, i8* align 4 %24, i64 4, i1 false), !alias.scope !4, !noalias !3
  %25 = getelementptr inbounds %struct.Point, %struct.Point* %21, i64 1
  %26 = bitcast %struct.Point* %25 to i8*
  %27 = bitcast %struct.Point* %14 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %26, i8* align 4 %27, i64 4, i1 false), !alias.scope !4, !noalias !3
  %28 = getelementptr inbounds %struct.Holder, %struct.Holder* %Holder.obj, i32 0, i32 1
  store %struct.nish_array* %16, %struct.nish_array** %28, align 8
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %29 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %30 = call i32 @indexOfTwo(%struct.Holder* %29)
  %31 = call i8* @nish_str_from_i32(i32 %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %33 = call i32 @indexOfTwo(%struct.Holder* null)
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %32, i8* %34)
  call void @nish_print(i8* %35)
  %36 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %37 = call i32 @total(%struct.Holder* %36)
  %38 = call i8* @nish_str_from_i32(i32 %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %40 = call i32 @total(%struct.Holder* null)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %39, i8* %41)
  call void @nish_print(i8* %42)
  %43 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %44 = call i1 @anyTwo(%struct.Holder* %43)
  %45 = select i1 %44, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %47 = call i1 @anyTwo(%struct.Holder* null)
  %48 = select i1 %47, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %49 = call i8* @nish_str_concat(i8* %46, i8* %48)
  call void @nish_print(i8* %49)
  %50 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %51 = call i32 @rest(%struct.Holder* %50)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %54 = call i32 @rest(%struct.Holder* null)
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* %53, i8* %55)
  call void @nish_print(i8* %56)
  %57 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %58 = call %struct.nish_array* @texts(%struct.Holder* %57)
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %62 = load i64, i64* %61, align 8
  %63 = sub i64 %60, 1
  %64 = mul i64 %62, %63
  %65 = icmp eq i64 %60, 0
  %66 = select i1 %65, i64 0, i64 %64
  store i64 %66, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %67 = load i64, i64* %join.at, align 8
  %68 = icmp ult i64 %67, %60
  br i1 %68, label %join.sum.body, label %join.copy

join.sum.body:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = bitcast i8* %70 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 %67
  %73 = load i8*, i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %74 = load i64, i64* %join.total, align 8
  %75 = bitcast i8* %73 to i64*
  %76 = load i64, i64* %75, align 8
  %77 = add i64 %74, %76
  store i64 %77, i64* %join.total, align 8
  %78 = add i64 %67, 1
  store i64 %78, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %79 = load i64, i64* %join.total, align 8
  %80 = icmp ugt i64 %79, 2147483647
  %81 = add i64 %79, 9
  %82 = select i1 %80, i64 4611686018427387904, i64 %81
  %83 = call i8* @nish_alloc_struct(i64 %82)
  %84 = bitcast i8* %83 to i64*
  store i64 %79, i64* %84, align 8
  %85 = getelementptr inbounds i8, i8* %83, i64 8
  store i8* %85, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %86 = load i64, i64* %join.at, align 8
  %87 = icmp ult i64 %86, %60
  br i1 %87, label %join.part, label %join.end

join.part:
  %88 = load i8*, i8** %join.p, align 8
  %89 = icmp eq i64 %86, 0
  %90 = select i1 %89, i64 0, i64 %62
  %91 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %88, i8* %91, i64 %90, i1 false)
  %92 = getelementptr inbounds i8, i8* %88, i64 %90
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %95 = bitcast i8* %94 to i8**
  %96 = getelementptr inbounds i8*, i8** %95, i64 %86
  %97 = load i8*, i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %98 = bitcast i8* %97 to i64*
  %99 = load i64, i64* %98, align 8
  %100 = getelementptr inbounds i8, i8* %97, i64 8
  %101 = icmp eq i64 %99, 1
  br i1 %101, label %join.byte, label %join.bulk

join.byte:
  %102 = load i8, i8* %100, align 1
  store i8 %102, i8* %92, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %92, i8* %100, i64 %99, i1 false)
  br label %join.next

join.next:
  %103 = getelementptr inbounds i8, i8* %92, i64 %99
  store i8* %103, i8** %join.p, align 8
  %104 = add i64 %86, 1
  store i64 %104, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %105 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %105, align 1
  %106 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %107 = call %struct.nish_array* @texts(%struct.Holder* null)
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %111 = load i64, i64* %110, align 8
  %112 = sub i64 %109, 1
  %113 = mul i64 %111, %112
  %114 = icmp eq i64 %109, 0
  %115 = select i1 %114, i64 0, i64 %113
  store i64 %115, i64* %join.total.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.sum.1

join.sum.1:
  %116 = load i64, i64* %join.at.1, align 8
  %117 = icmp ult i64 %116, %109
  br i1 %117, label %join.sum.body.1, label %join.copy.1

join.sum.body.1:
  %118 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %119 = load i8*, i8** %118, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %120 = bitcast i8* %119 to i8**
  %121 = getelementptr inbounds i8*, i8** %120, i64 %116
  %122 = load i8*, i8** %121, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %123 = load i64, i64* %join.total.1, align 8
  %124 = bitcast i8* %122 to i64*
  %125 = load i64, i64* %124, align 8
  %126 = add i64 %123, %125
  store i64 %126, i64* %join.total.1, align 8
  %127 = add i64 %116, 1
  store i64 %127, i64* %join.at.1, align 8
  br label %join.sum.1

join.copy.1:
  %128 = load i64, i64* %join.total.1, align 8
  %129 = icmp ugt i64 %128, 2147483647
  %130 = add i64 %128, 9
  %131 = select i1 %129, i64 4611686018427387904, i64 %130
  %132 = call i8* @nish_alloc_struct(i64 %131)
  %133 = bitcast i8* %132 to i64*
  store i64 %128, i64* %133, align 8
  %134 = getelementptr inbounds i8, i8* %132, i64 8
  store i8* %134, i8** %join.p.1, align 8
  store i64 0, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.copy.body.1:
  %135 = load i64, i64* %join.at.1, align 8
  %136 = icmp ult i64 %135, %109
  br i1 %136, label %join.part.1, label %join.end.1

join.part.1:
  %137 = load i8*, i8** %join.p.1, align 8
  %138 = icmp eq i64 %135, 0
  %139 = select i1 %138, i64 0, i64 %111
  %140 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %137, i8* %140, i64 %139, i1 false)
  %141 = getelementptr inbounds i8, i8* %137, i64 %139
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %143 = load i8*, i8** %142, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %144 = bitcast i8* %143 to i8**
  %145 = getelementptr inbounds i8*, i8** %144, i64 %135
  %146 = load i8*, i8** %145, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %147 = bitcast i8* %146 to i64*
  %148 = load i64, i64* %147, align 8
  %149 = getelementptr inbounds i8, i8* %146, i64 8
  %150 = icmp eq i64 %148, 1
  br i1 %150, label %join.byte.1, label %join.bulk.1

join.byte.1:
  %151 = load i8, i8* %149, align 1
  store i8 %151, i8* %141, align 1
  br label %join.next.1

join.bulk.1:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %141, i8* %149, i64 %148, i1 false)
  br label %join.next.1

join.next.1:
  %152 = getelementptr inbounds i8, i8* %141, i64 %148
  store i8* %152, i8** %join.p.1, align 8
  %153 = add i64 %135, 1
  store i64 %153, i64* %join.at.1, align 8
  br label %join.copy.body.1

join.end.1:
  %154 = load i8*, i8** %join.p.1, align 8
  store i8 0, i8* %154, align 1
  %155 = call i8* @nish_str_concat(i8* %106, i8* %132)
  call void @nish_print(i8* %155)
  %156 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %157 = call %struct.nish_array* @tail(%struct.Holder* %156)
  store %struct.nish_array* %157, %struct.nish_array** %cut.addr, align 8
  %158 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %158, i64 0, i32 0
  %160 = load i64, i64* %159, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %161 = icmp ult i64 0, %160
  br i1 %161, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %160)
  unreachable

bounds.ok:
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %158, i64 0, i32 2
  %163 = load i8*, i8** %162, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %164 = bitcast i8* %163 to %struct.Point*
  %165 = getelementptr inbounds %struct.Point, %struct.Point* %164, i64 0
  %166 = getelementptr inbounds %struct.Point, %struct.Point* %165, i32 0, i32 0
  store i32 9, i32* %166, align 4
  %167 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %168 = call %struct.nish_array* @big(%struct.Holder* %167)
  store %struct.nish_array* %168, %struct.nish_array** %kept.addr, align 8
  %169 = load %struct.nish_array*, %struct.nish_array** %kept.addr, align 8
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %172 = icmp ult i64 0, %171
  br i1 %172, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %171)
  unreachable

bounds.ok.1:
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 2
  %174 = load i8*, i8** %173, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %175 = bitcast i8* %174 to %struct.Point*
  %176 = getelementptr inbounds %struct.Point, %struct.Point* %175, i64 0
  %177 = getelementptr inbounds %struct.Point, %struct.Point* %176, i32 0, i32 0
  store i32 8, i32* %177, align 4
  %178 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %179 = getelementptr inbounds %struct.Holder, %struct.Holder* %178, i32 0, i32 1
  %180 = load %struct.nish_array*, %struct.nish_array** %179, align 8
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %180, i64 0, i32 0
  %182 = load i64, i64* %181, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %183 = icmp ult i64 1, %182
  br i1 %183, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %182)
  unreachable

bounds.ok.2:
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %180, i64 0, i32 2
  %185 = load i8*, i8** %184, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %186 = bitcast i8* %185 to %struct.Point*
  %187 = getelementptr inbounds %struct.Point, %struct.Point* %186, i64 1
  %188 = getelementptr inbounds %struct.Point, %struct.Point* %187, i32 0, i32 0
  %189 = load i32, i32* %188, align 4
  %190 = call i8* @nish_str_from_i32(i32 %189)
  %191 = call i8* @nish_str_concat(i8* %190, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %192 = load %struct.nish_array*, %struct.nish_array** %cut.addr, align 8
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 0
  %194 = load i64, i64* %193, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %195 = icmp ult i64 0, %194
  br i1 %195, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %194)
  unreachable

bounds.ok.3:
  %196 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 2
  %197 = load i8*, i8** %196, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %198 = bitcast i8* %197 to %struct.Point*
  %199 = getelementptr inbounds %struct.Point, %struct.Point* %198, i64 0
  %200 = getelementptr inbounds %struct.Point, %struct.Point* %199, i32 0, i32 0
  %201 = load i32, i32* %200, align 4
  %202 = call i8* @nish_str_from_i32(i32 %201)
  %203 = call i8* @nish_str_concat(i8* %191, i8* %202)
  %204 = call i8* @nish_str_concat(i8* %203, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %205 = load %struct.nish_array*, %struct.nish_array** %kept.addr, align 8
  %206 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %205, i64 0, i32 2
  %207 = load i8*, i8** %206, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %208 = bitcast i8* %207 to %struct.Point*
  %209 = getelementptr inbounds %struct.Point, %struct.Point* %208, i64 0
  %210 = getelementptr inbounds %struct.Point, %struct.Point* %209, i32 0, i32 0
  %211 = load i32, i32* %210, align 4
  %212 = call i8* @nish_str_from_i32(i32 %211)
  %213 = call i8* @nish_str_concat(i8* %204, i8* %212)
  call void @nish_print(i8* %213)
  %214 = call %struct.nish_array* @tail(%struct.Holder* null)
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %214, i64 0, i32 0
  %216 = load i64, i64* %215, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %217 = trunc i64 %216 to i32
  %218 = call i8* @nish_str_from_i32(i32 %217)
  %219 = call i8* @nish_str_concat(i8* %218, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %220 = call %struct.nish_array* @big(%struct.Holder* null)
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %220, i64 0, i32 0
  %222 = load i64, i64* %221, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %223 = trunc i64 %222 to i32
  %224 = call i8* @nish_str_from_i32(i32 %223)
  %225 = call i8* @nish_str_concat(i8* %219, i8* %224)
  %226 = call i8* @nish_str_concat(i8* %225, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %227 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %228 = call i32 @twice(%struct.Holder* %227)
  %229 = call i8* @nish_str_from_i32(i32 %228)
  %230 = call i8* @nish_str_concat(i8* %226, i8* %229)
  %231 = call i8* @nish_str_concat(i8* %230, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %232 = call i32 @twice(%struct.Holder* null)
  %233 = call i8* @nish_str_from_i32(i32 %232)
  %234 = call i8* @nish_str_concat(i8* %231, i8* %233)
  call void @nish_print(i8* %234)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @indexOfTwo$arrow0(i32 noundef %x) #3 {
entry:
  %0 = icmp eq i32 %x, 2
  ret i1 %0
}

define hidden noundef i32 @total$arrow0(i32 noundef %sum, i32 noundef %x) #2 {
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

define hidden noundef zeroext i1 @anyTwo$arrow0(i32 noundef %x) #3 {
entry:
  %0 = icmp eq i32 %x, 2
  ret i1 %0
}

define hidden noundef zeroext i1 @big$arrow0(%struct.Point* noundef nonnull readonly align 4 dereferenceable(4) nocapture %p) #4 {
entry:
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp sgt i32 %1, 1
  ret i1 %2
}

define hidden noundef nonnull align 4 dereferenceable(4) %struct.Point* @twice$arrow0(%struct.Point* noundef nonnull align 4 dereferenceable(4) %p) #3 {
entry:
  ret %struct.Point* %p
}

define hidden noundef nonnull align 8 i8* @texts$arrow0(i32 noundef %x) #2 {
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

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i32 @nish.findIndex$i32$fn.17.indexOfTwo$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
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

define internal noundef i32 @nish.reduce$i32$i32$fn.12.total$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, i32 noundef %init) #2 {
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

define internal noundef zeroext i1 @nish.some$i32$fn.13.anyTwo$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #2 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$i32(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sliceFrom$$Point(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start) #2 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = call %struct.nish_array* @nish.slice$$Point(%struct.nish_array* %xs, i32 %start, i32 %2)
  ret %struct.nish_array* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.filter$$Point$fn.10.big$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #2 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.Point*, align 8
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
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %20 to %struct.Point*
  %22 = getelementptr inbounds %struct.Point, %struct.Point* %21, i64 %18
  store %struct.Point* %22, %struct.Point** %x.addr, align 8
  %23 = load %struct.Point*, %struct.Point** %x.addr, align 8
  %24 = call i1 @big$arrow0(%struct.Point* %23)
  br i1 %24, label %if.then, label %if.end

if.then:
  %25 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %26 = load %struct.Point*, %struct.Point** %x.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = icmp eq i64 %28, %30
  br i1 %31, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %25, i64 4)
  br label %push.store

push.store:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to %struct.Point*
  %35 = getelementptr inbounds %struct.Point, %struct.Point* %34, i64 %28
  %36 = bitcast %struct.Point* %35 to i8*
  %37 = bitcast %struct.Point* %26 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %36, i8* align 4 %37, i64 4, i1 false), !alias.scope !4, !noalias !3
  %38 = add i64 %28, 1
  store i64 %38, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %40 = load i32, i32* %i.addr, align 4
  %41 = add nsw i32 %40, 1
  store i32 %41, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %42 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %42
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$$Point$$Point$fn.12.twice$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #2 {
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
  %22 = bitcast i8* %21 to %struct.Point*
  %23 = getelementptr inbounds %struct.Point, %struct.Point* %22, i64 %19
  %24 = call %struct.Point* @twice$arrow0(%struct.Point* %23)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to %struct.Point*
  %33 = getelementptr inbounds %struct.Point, %struct.Point* %32, i64 %26
  %34 = bitcast %struct.Point* %33 to i8*
  %35 = bitcast %struct.Point* %24 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %34, i8* align 4 %35, i64 4, i1 false), !alias.scope !4, !noalias !3
  %36 = add i64 %26, 1
  store i64 %36, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = trunc i64 %36 to i32
  br label %for.inc

for.inc:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %40 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %40
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$$Point(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #2 {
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
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.6 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*))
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
  %52 = bitcast i8* %51 to %struct.Point*
  %53 = getelementptr inbounds %struct.Point, %struct.Point* %52, i64 %49
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %58 = icmp eq i64 %55, %57
  br i1 %58, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %47, i64 4)
  br label %push.store

push.store:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %61 = bitcast i8* %60 to %struct.Point*
  %62 = getelementptr inbounds %struct.Point, %struct.Point* %61, i64 %55
  %63 = bitcast %struct.Point* %62 to i8*
  %64 = bitcast %struct.Point* %53 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %63, i8* align 4 %64, i64 4, i1 false), !alias.scope !4, !noalias !3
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$str$fn.12.texts$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #2 {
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.slice$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %start, i32 noundef %end) #2 {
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
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.6 to i8*), i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*))
  %20 = load i64, i64* %to.addr, align 8
  %21 = call i8* @nish_str_from_i64(i64 %20)
  %22 = call i8* @nish_str_concat(i8* %19, i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*))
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

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
