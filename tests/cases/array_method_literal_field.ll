%struct.Item = type { i32, i8* }
%struct.Shelf = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.Room = type { %struct.Shelf* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"y\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #4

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

define internal void @Shelf.add(%struct.Shelf* noundef nonnull readonly align 8 dereferenceable(24) nocapture %this, i32 noundef %id) #0 {
entry:
  %Item.obj = alloca %struct.Item, align 8
  %0 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 0
  store i32 %id, i32* %2, align 4
  %3 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i8** %3, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = icmp eq i64 %5, %7
  br i1 %8, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 16)
  br label %push.store

push.store:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = bitcast i8* %10 to %struct.Item*
  %12 = getelementptr inbounds %struct.Item, %struct.Item* %11, i64 %5
  %13 = bitcast %struct.Item* %12 to i8*
  %14 = bitcast %struct.Item* %Item.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %13, i8* align 8 %14, i64 16, i1 false), !alias.scope !9, !noalias !8
  %15 = add i64 %5, 1
  store i64 %15, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %this, i32 0, i32 1
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !tbaa !16
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  %22 = load i64, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = icmp eq i64 %20, %22
  br i1 %23, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %18, i64 8)
  br label %push.store.1

push.store.1:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %25 to double*
  %27 = getelementptr inbounds double, double* %26, i64 %20
  store double 0x3FF0000000000000, double* %27, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %28 = add i64 %20, 1
  store i64 %28, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = trunc i64 %28 to i32
  %30 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %this, i32 0, i32 1
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !16
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %35 = load i64, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %36 = icmp eq i64 %33, %35
  br i1 %36, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %31, i64 8)
  br label %push.store.2

push.store.2:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %39 = bitcast i8* %38 to double*
  %40 = getelementptr inbounds double, double* %39, i64 %33
  store double 0x3FE0000000000000, double* %40, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %41 = add i64 %33, 1
  store i64 %41, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %42 = trunc i64 %41 to i32
  %43 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %this, i32 0, i32 2
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !19
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 1
  %48 = load i64, i64* %47, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %49 = icmp eq i64 %46, %48
  br i1 %49, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %44, i64 1)
  br label %push.store.3

push.store.3:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = bitcast i8* %51 to i8*
  %53 = getelementptr inbounds i8, i8* %52, i64 %46
  store i8 200, i8* %53, align 1, !alias.scope !9, !noalias !8, !tbaa !21
  %54 = add i64 %46, 1
  store i64 %54, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = trunc i64 %54 to i32
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @marksOf(%struct.Room* noundef nonnull readonly align 8 dereferenceable(8) nocapture %room) #1 {
entry:
  %0 = getelementptr inbounds %struct.Room, %struct.Room* %room, i32 0, i32 0
  %1 = load %struct.Shelf*, %struct.Shelf** %0, align 8, !tbaa !23
  %2 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %1, i32 0, i32 1
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !16
  ret %struct.nish_array* %3
}

define noundef i32 @nish_main() #2 {
entry:
  %room.addr = alloca %struct.Room*, align 8
  %Item.obj = alloca %struct.Item, align 8
  %rows.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %list.addr = alloca %struct.nish_array*, align 8
  %idx.at = alloca i64, align 8
  %idx.at.1 = alloca i64, align 8
  %idx.at.2 = alloca i64, align 8
  %idx.at.3 = alloca i64, align 8
  %idx.at.4 = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Room*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.Shelf*
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %3, i32 0, i32 0
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !4
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %3, i32 0, i32 1
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !16
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %21 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %3, i32 0, i32 2
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !19
  %22 = getelementptr inbounds %struct.Room, %struct.Room* %1, i32 0, i32 0
  store %struct.Shelf* %3, %struct.Shelf** %22, align 8, !tbaa !23
  store %struct.Room* %1, %struct.Room** %room.addr, align 8
  %23 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %24 = getelementptr inbounds %struct.Room, %struct.Room* %23, i32 0, i32 0
  %25 = load %struct.Shelf*, %struct.Shelf** %24, align 8, !tbaa !23
  call void @Shelf.add(%struct.Shelf* %25, i32 1)
  %26 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %27 = getelementptr inbounds %struct.Room, %struct.Room* %26, i32 0, i32 0
  %28 = load %struct.Shelf*, %struct.Shelf** %27, align 8, !tbaa !23
  %29 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %28, i32 0, i32 0
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 8, !tbaa !4
  %31 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 0
  store i32 2, i32* %31, align 4
  %32 = getelementptr inbounds %struct.Item, %struct.Item* %Item.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %32, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 1
  %36 = load i64, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %37 = icmp eq i64 %34, %36
  br i1 %37, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %30, i64 16)
  br label %push.store

push.store:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %39 to %struct.Item*
  %41 = getelementptr inbounds %struct.Item, %struct.Item* %40, i64 %34
  %42 = bitcast %struct.Item* %41 to i8*
  %43 = bitcast %struct.Item* %Item.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %42, i8* align 8 %43, i64 16, i1 false), !alias.scope !9, !noalias !8
  %44 = add i64 %34, 1
  store i64 %44, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %45 = trunc i64 %44 to i32
  %46 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %47 = call %struct.nish_array* @marksOf(%struct.Room* %46)
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store.1

push.store.1:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %55 = bitcast i8* %54 to double*
  %56 = getelementptr inbounds double, double* %55, i64 %49
  store double 0x4000000000000000, double* %56, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %57 = add i64 %49, 1
  store i64 %57, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = trunc i64 %57 to i32
  %59 = call i8* @nish_alloc_struct(i64 24)
  %60 = bitcast i8* %59 to %struct.nish_array*
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  store i64 0, i64* %61, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 1
  store i64 0, i64* %62, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  store i8* null, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %64, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %65, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %66 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %66, i8** %67, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %68 = bitcast i8* %66 to %struct.nish_array**
  %69 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %68, i64 0
  store %struct.nish_array* %60, %struct.nish_array** %69, align 8, !alias.scope !9, !noalias !8, !tbaa !25
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %rows.addr, align 8
  %70 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %73 = bitcast i8* %72 to %struct.nish_array**
  %74 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %73, i64 0
  %75 = load %struct.nish_array*, %struct.nish_array** %74, align 8, !alias.scope !9, !noalias !8, !tbaa !25, !nonnull !26, !dereferenceable !27, !align !28
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 1
  %79 = load i64, i64* %78, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %80 = icmp eq i64 %77, %79
  br i1 %80, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %75, i64 8)
  br label %push.store.2

push.store.2:
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %83 = bitcast i8* %82 to double*
  %84 = getelementptr inbounds double, double* %83, i64 %77
  store double 0x3FD0000000000000, double* %84, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %85 = add i64 %77, 1
  store i64 %85, i64* %76, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %86 = trunc i64 %85 to i32
  %87 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %88 = getelementptr inbounds %struct.Room, %struct.Room* %87, i32 0, i32 0
  %89 = load %struct.Shelf*, %struct.Shelf** %88, align 8, !tbaa !23
  %90 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %89, i32 0, i32 0
  %91 = load %struct.nish_array*, %struct.nish_array** %90, align 8, !tbaa !4
  store %struct.nish_array* %91, %struct.nish_array** %list.addr, align 8
  %92 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %95 = trunc i64 %94 to i32
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* %96, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %98 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %101 = icmp ult i64 0, %100
  br i1 %101, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %100)
  unreachable

bounds.ok:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %104 = bitcast i8* %103 to %struct.Item*
  %105 = getelementptr inbounds %struct.Item, %struct.Item* %104, i64 0
  %106 = getelementptr inbounds %struct.Item, %struct.Item* %105, i32 0, i32 1
  %107 = load i8*, i8** %106, align 8
  %108 = call i8* @nish_str_concat(i8* %97, i8* %107)
  %109 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 2
  %111 = load i8*, i8** %110, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %112 = bitcast i8* %111 to %struct.Item*
  %113 = getelementptr inbounds %struct.Item, %struct.Item* %112, i64 0
  %114 = getelementptr inbounds %struct.Item, %struct.Item* %113, i32 0, i32 0
  %115 = load i32, i32* %114, align 4
  %116 = call i8* @nish_str_from_i32(i32 %115)
  %117 = call i8* @nish_str_concat(i8* %108, i8* %116)
  %118 = call i8* @nish_str_concat(i8* %117, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %119 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 0
  %121 = load i64, i64* %120, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %122 = icmp ult i64 1, %121
  br i1 %122, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %121)
  unreachable

bounds.ok.1:
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %119, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %125 = bitcast i8* %124 to %struct.Item*
  %126 = getelementptr inbounds %struct.Item, %struct.Item* %125, i64 1
  %127 = getelementptr inbounds %struct.Item, %struct.Item* %126, i32 0, i32 1
  %128 = load i8*, i8** %127, align 8
  %129 = call i8* @nish_str_concat(i8* %118, i8* %128)
  %130 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %130, i64 0, i32 2
  %132 = load i8*, i8** %131, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %133 = bitcast i8* %132 to %struct.Item*
  %134 = getelementptr inbounds %struct.Item, %struct.Item* %133, i64 1
  %135 = getelementptr inbounds %struct.Item, %struct.Item* %134, i32 0, i32 0
  %136 = load i32, i32* %135, align 4
  %137 = call i8* @nish_str_from_i32(i32 %136)
  %138 = call i8* @nish_str_concat(i8* %129, i8* %137)
  call void @nish_print(i8* %138)
  %139 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %140 = getelementptr inbounds %struct.Room, %struct.Room* %139, i32 0, i32 0
  %141 = load %struct.Shelf*, %struct.Shelf** %140, align 8, !tbaa !23
  %142 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %141, i32 0, i32 1
  %143 = load %struct.nish_array*, %struct.nish_array** %142, align 8, !tbaa !16
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %146 = load i64, i64* %idx.at, align 8
  %147 = icmp ult i64 %146, %145
  br i1 %147, label %idx.test, label %idx.miss

idx.test:
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %149 = load i8*, i8** %148, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %150 = bitcast i8* %149 to double*
  %151 = getelementptr inbounds double, double* %150, i64 %146
  %152 = load double, double* %151, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %153 = fcmp oeq double %152, 0x3FE0000000000000
  br i1 %153, label %idx.found, label %idx.next

idx.next:
  %154 = add i64 %146, 1
  store i64 %154, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %155 = phi i64 [ %146, %idx.test ], [ -1, %idx.miss ]
  %156 = trunc i64 %155 to i32
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = call i8* @nish_str_concat(i8* %157, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %159 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %160 = getelementptr inbounds %struct.Room, %struct.Room* %159, i32 0, i32 0
  %161 = load %struct.Shelf*, %struct.Shelf** %160, align 8, !tbaa !23
  %162 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %161, i32 0, i32 1
  %163 = load %struct.nish_array*, %struct.nish_array** %162, align 8, !tbaa !16
  %164 = fcmp uno double 0x4000000000000000, 0x4000000000000000
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %163, i64 0, i32 0
  %166 = load i64, i64* %165, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.scan.1:
  %167 = load i64, i64* %idx.at.1, align 8
  %168 = icmp ult i64 %167, %166
  br i1 %168, label %idx.test.1, label %idx.miss.1

idx.test.1:
  %169 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %163, i64 0, i32 2
  %170 = load i8*, i8** %169, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %171 = bitcast i8* %170 to double*
  %172 = getelementptr inbounds double, double* %171, i64 %167
  %173 = load double, double* %172, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %174 = fcmp oeq double %173, 0x4000000000000000
  %175 = fcmp uno double %173, %173
  %176 = and i1 %175, %164
  %177 = or i1 %174, %176
  br i1 %177, label %idx.found.1, label %idx.next.1

idx.next.1:
  %178 = add i64 %167, 1
  store i64 %178, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.miss.1:
  br label %idx.found.1

idx.found.1:
  %179 = phi i1 [ true, %idx.test.1 ], [ false, %idx.miss.1 ]
  %180 = select i1 %179, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %181 = call i8* @nish_str_concat(i8* %158, i8* %180)
  %182 = call i8* @nish_str_concat(i8* %181, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %183 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %184 = getelementptr inbounds %struct.Room, %struct.Room* %183, i32 0, i32 0
  %185 = load %struct.Shelf*, %struct.Shelf** %184, align 8, !tbaa !23
  %186 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %185, i32 0, i32 1
  %187 = load %struct.nish_array*, %struct.nish_array** %186, align 8, !tbaa !16
  %188 = fcmp uno double 0x4008000000000000, 0x4008000000000000
  %189 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %187, i64 0, i32 0
  %190 = load i64, i64* %189, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.scan.2:
  %191 = load i64, i64* %idx.at.2, align 8
  %192 = icmp ult i64 %191, %190
  br i1 %192, label %idx.test.2, label %idx.miss.2

idx.test.2:
  %193 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %187, i64 0, i32 2
  %194 = load i8*, i8** %193, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %195 = bitcast i8* %194 to double*
  %196 = getelementptr inbounds double, double* %195, i64 %191
  %197 = load double, double* %196, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %198 = fcmp oeq double %197, 0x4008000000000000
  %199 = fcmp uno double %197, %197
  %200 = and i1 %199, %188
  %201 = or i1 %198, %200
  br i1 %201, label %idx.found.2, label %idx.next.2

idx.next.2:
  %202 = add i64 %191, 1
  store i64 %202, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.miss.2:
  br label %idx.found.2

idx.found.2:
  %203 = phi i1 [ true, %idx.test.2 ], [ false, %idx.miss.2 ]
  %204 = select i1 %203, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %205 = call i8* @nish_str_concat(i8* %182, i8* %204)
  call void @nish_print(i8* %205)
  %206 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %207 = getelementptr inbounds %struct.Room, %struct.Room* %206, i32 0, i32 0
  %208 = load %struct.Shelf*, %struct.Shelf** %207, align 8, !tbaa !23
  %209 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %208, i32 0, i32 2
  %210 = load %struct.nish_array*, %struct.nish_array** %209, align 8, !tbaa !19
  %211 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %210, i64 0, i32 0
  %212 = load i64, i64* %211, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.scan.3:
  %213 = load i64, i64* %idx.at.3, align 8
  %214 = icmp ult i64 %213, %212
  br i1 %214, label %idx.test.3, label %idx.miss.3

idx.test.3:
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %210, i64 0, i32 2
  %216 = load i8*, i8** %215, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %217 = bitcast i8* %216 to i8*
  %218 = getelementptr inbounds i8, i8* %217, i64 %213
  %219 = load i8, i8* %218, align 1, !alias.scope !9, !noalias !8, !tbaa !21
  %220 = icmp eq i8 %219, 200
  br i1 %220, label %idx.found.3, label %idx.next.3

idx.next.3:
  %221 = add i64 %213, 1
  store i64 %221, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.miss.3:
  br label %idx.found.3

idx.found.3:
  %222 = phi i64 [ %213, %idx.test.3 ], [ -1, %idx.miss.3 ]
  %223 = trunc i64 %222 to i32
  %224 = call i8* @nish_str_from_i32(i32 %223)
  %225 = call i8* @nish_str_concat(i8* %224, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %226 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %227 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %226, i64 0, i32 0
  %228 = load i64, i64* %227, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %229 = icmp ult i64 0, %228
  br i1 %229, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %228)
  unreachable

bounds.ok.2:
  %230 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %226, i64 0, i32 2
  %231 = load i8*, i8** %230, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %232 = bitcast i8* %231 to %struct.nish_array**
  %233 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %232, i64 0
  %234 = load %struct.nish_array*, %struct.nish_array** %233, align 8, !alias.scope !9, !noalias !8, !tbaa !25, !nonnull !26, !dereferenceable !27, !align !28
  %235 = fcmp uno double 0x3FD0000000000000, 0x3FD0000000000000
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %234, i64 0, i32 0
  %237 = load i64, i64* %236, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.scan.4:
  %238 = load i64, i64* %idx.at.4, align 8
  %239 = icmp ult i64 %238, %237
  br i1 %239, label %idx.test.4, label %idx.miss.4

idx.test.4:
  %240 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %234, i64 0, i32 2
  %241 = load i8*, i8** %240, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %242 = bitcast i8* %241 to double*
  %243 = getelementptr inbounds double, double* %242, i64 %238
  %244 = load double, double* %243, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %245 = fcmp oeq double %244, 0x3FD0000000000000
  %246 = fcmp uno double %244, %244
  %247 = and i1 %246, %235
  %248 = or i1 %245, %247
  br i1 %248, label %idx.found.4, label %idx.next.4

idx.next.4:
  %249 = add i64 %238, 1
  store i64 %249, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.miss.4:
  br label %idx.found.4

idx.found.4:
  %250 = phi i1 [ true, %idx.test.4 ], [ false, %idx.miss.4 ]
  %251 = select i1 %250, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %252 = call i8* @nish_str_concat(i8* %225, i8* %251)
  call void @nish_print(i8* %252)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!29, !30, !31, !32, !33}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Shelf", !2, i64 0, !2, i64 8, !2, i64 16}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!3, !2, i64 8}
!17 = !{!"element double", !1, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!3, !2, i64 16}
!20 = !{!"element i8", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!"Room", !2, i64 0}
!23 = !{!22, !2, i64 0}
!24 = !{!"element ptr", !1, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{}
!27 = !{i64 24}
!28 = !{i64 8}
!29 = !{i32 8, !"cf-protection-branch", i32 1}
!30 = !{i32 8, !"cf-protection-return", i32 1}
!31 = !{i32 8, !"branch-target-enforcement", i32 1}
!32 = !{i32 8, !"sign-return-address", i32 1}
!33 = !{i32 4, !"probe-stack", !"inline-asm"}
