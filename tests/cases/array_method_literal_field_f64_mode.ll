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
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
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
  %16 = sitofp i64 %15 to double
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
  %29 = sitofp i64 %28 to double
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
  %42 = sitofp i64 %41 to double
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
  %55 = sitofp i64 %54 to double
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
  %45 = sitofp i64 %44 to double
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
  %58 = sitofp i64 %57 to double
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
  %71 = fptosi double 0x0000000000000000 to i64
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %74 = bitcast i8* %73 to %struct.nish_array**
  %75 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %74, i64 %71
  %76 = load %struct.nish_array*, %struct.nish_array** %75, align 8, !alias.scope !9, !noalias !8, !tbaa !25, !nonnull !26, !dereferenceable !27, !align !28
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 1
  %80 = load i64, i64* %79, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %81 = icmp eq i64 %78, %80
  br i1 %81, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %76, i64 8)
  br label %push.store.2

push.store.2:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %84 = bitcast i8* %83 to double*
  %85 = getelementptr inbounds double, double* %84, i64 %78
  store double 0x3FD0000000000000, double* %85, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %86 = add i64 %78, 1
  store i64 %86, i64* %77, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %87 = sitofp i64 %86 to double
  %88 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %89 = getelementptr inbounds %struct.Room, %struct.Room* %88, i32 0, i32 0
  %90 = load %struct.Shelf*, %struct.Shelf** %89, align 8, !tbaa !23
  %91 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %90, i32 0, i32 0
  %92 = load %struct.nish_array*, %struct.nish_array** %91, align 8, !tbaa !4
  store %struct.nish_array* %92, %struct.nish_array** %list.addr, align 8
  %93 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %95 = load i64, i64* %94, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %96 = sitofp i64 %95 to double
  %97 = call i8* @nish_str_from_f64(double %96)
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %99 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %100 = fptosi double 0x0000000000000000 to i64
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %103 = icmp ult i64 %100, %102
  br i1 %103, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %100, i64 %102)
  unreachable

bounds.ok:
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %99, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %106 = bitcast i8* %105 to %struct.Item*
  %107 = getelementptr inbounds %struct.Item, %struct.Item* %106, i64 %100
  %108 = getelementptr inbounds %struct.Item, %struct.Item* %107, i32 0, i32 1
  %109 = load i8*, i8** %108, align 8
  %110 = call i8* @nish_str_concat(i8* %98, i8* %109)
  %111 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %112 = fptosi double 0x0000000000000000 to i64
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 2
  %114 = load i8*, i8** %113, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %115 = bitcast i8* %114 to %struct.Item*
  %116 = getelementptr inbounds %struct.Item, %struct.Item* %115, i64 %112
  %117 = getelementptr inbounds %struct.Item, %struct.Item* %116, i32 0, i32 0
  %118 = load i32, i32* %117, align 4
  %119 = call i8* @nish_str_from_i32(i32 %118)
  %120 = call i8* @nish_str_concat(i8* %110, i8* %119)
  %121 = call i8* @nish_str_concat(i8* %120, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %122 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %123 = fptosi double 0x3FF0000000000000 to i64
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 0
  %125 = load i64, i64* %124, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %126 = icmp ult i64 %123, %125
  br i1 %126, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %123, i64 %125)
  unreachable

bounds.ok.1:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %129 = bitcast i8* %128 to %struct.Item*
  %130 = getelementptr inbounds %struct.Item, %struct.Item* %129, i64 %123
  %131 = getelementptr inbounds %struct.Item, %struct.Item* %130, i32 0, i32 1
  %132 = load i8*, i8** %131, align 8
  %133 = call i8* @nish_str_concat(i8* %121, i8* %132)
  %134 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %135 = fptosi double 0x3FF0000000000000 to i64
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %134, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %138 = bitcast i8* %137 to %struct.Item*
  %139 = getelementptr inbounds %struct.Item, %struct.Item* %138, i64 %135
  %140 = getelementptr inbounds %struct.Item, %struct.Item* %139, i32 0, i32 0
  %141 = load i32, i32* %140, align 4
  %142 = call i8* @nish_str_from_i32(i32 %141)
  %143 = call i8* @nish_str_concat(i8* %133, i8* %142)
  call void @nish_print(i8* %143)
  %144 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %145 = getelementptr inbounds %struct.Room, %struct.Room* %144, i32 0, i32 0
  %146 = load %struct.Shelf*, %struct.Shelf** %145, align 8, !tbaa !23
  %147 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %146, i32 0, i32 1
  %148 = load %struct.nish_array*, %struct.nish_array** %147, align 8, !tbaa !16
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %148, i64 0, i32 0
  %150 = load i64, i64* %149, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %151 = load i64, i64* %idx.at, align 8
  %152 = icmp ult i64 %151, %150
  br i1 %152, label %idx.test, label %idx.miss

idx.test:
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %148, i64 0, i32 2
  %154 = load i8*, i8** %153, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %155 = bitcast i8* %154 to double*
  %156 = getelementptr inbounds double, double* %155, i64 %151
  %157 = load double, double* %156, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %158 = fcmp oeq double %157, 0x3FE0000000000000
  br i1 %158, label %idx.found, label %idx.next

idx.next:
  %159 = add i64 %151, 1
  store i64 %159, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %160 = phi i64 [ %151, %idx.test ], [ -1, %idx.miss ]
  %161 = sitofp i64 %160 to double
  %162 = call i8* @nish_str_from_f64(double %161)
  %163 = call i8* @nish_str_concat(i8* %162, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %164 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %165 = getelementptr inbounds %struct.Room, %struct.Room* %164, i32 0, i32 0
  %166 = load %struct.Shelf*, %struct.Shelf** %165, align 8, !tbaa !23
  %167 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %166, i32 0, i32 1
  %168 = load %struct.nish_array*, %struct.nish_array** %167, align 8, !tbaa !16
  %169 = fcmp uno double 0x4000000000000000, 0x4000000000000000
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %168, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.scan.1:
  %172 = load i64, i64* %idx.at.1, align 8
  %173 = icmp ult i64 %172, %171
  br i1 %173, label %idx.test.1, label %idx.miss.1

idx.test.1:
  %174 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %168, i64 0, i32 2
  %175 = load i8*, i8** %174, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %176 = bitcast i8* %175 to double*
  %177 = getelementptr inbounds double, double* %176, i64 %172
  %178 = load double, double* %177, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %179 = fcmp oeq double %178, 0x4000000000000000
  %180 = fcmp uno double %178, %178
  %181 = and i1 %180, %169
  %182 = or i1 %179, %181
  br i1 %182, label %idx.found.1, label %idx.next.1

idx.next.1:
  %183 = add i64 %172, 1
  store i64 %183, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.miss.1:
  br label %idx.found.1

idx.found.1:
  %184 = phi i1 [ true, %idx.test.1 ], [ false, %idx.miss.1 ]
  %185 = select i1 %184, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %186 = call i8* @nish_str_concat(i8* %163, i8* %185)
  %187 = call i8* @nish_str_concat(i8* %186, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %188 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %189 = getelementptr inbounds %struct.Room, %struct.Room* %188, i32 0, i32 0
  %190 = load %struct.Shelf*, %struct.Shelf** %189, align 8, !tbaa !23
  %191 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %190, i32 0, i32 1
  %192 = load %struct.nish_array*, %struct.nish_array** %191, align 8, !tbaa !16
  %193 = fcmp uno double 0x4008000000000000, 0x4008000000000000
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 0
  %195 = load i64, i64* %194, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.scan.2:
  %196 = load i64, i64* %idx.at.2, align 8
  %197 = icmp ult i64 %196, %195
  br i1 %197, label %idx.test.2, label %idx.miss.2

idx.test.2:
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %192, i64 0, i32 2
  %199 = load i8*, i8** %198, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %200 = bitcast i8* %199 to double*
  %201 = getelementptr inbounds double, double* %200, i64 %196
  %202 = load double, double* %201, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %203 = fcmp oeq double %202, 0x4008000000000000
  %204 = fcmp uno double %202, %202
  %205 = and i1 %204, %193
  %206 = or i1 %203, %205
  br i1 %206, label %idx.found.2, label %idx.next.2

idx.next.2:
  %207 = add i64 %196, 1
  store i64 %207, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.miss.2:
  br label %idx.found.2

idx.found.2:
  %208 = phi i1 [ true, %idx.test.2 ], [ false, %idx.miss.2 ]
  %209 = select i1 %208, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %210 = call i8* @nish_str_concat(i8* %187, i8* %209)
  call void @nish_print(i8* %210)
  %211 = load %struct.Room*, %struct.Room** %room.addr, align 8
  %212 = getelementptr inbounds %struct.Room, %struct.Room* %211, i32 0, i32 0
  %213 = load %struct.Shelf*, %struct.Shelf** %212, align 8, !tbaa !23
  %214 = getelementptr inbounds %struct.Shelf, %struct.Shelf* %213, i32 0, i32 2
  %215 = load %struct.nish_array*, %struct.nish_array** %214, align 8, !tbaa !19
  %216 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %215, i64 0, i32 0
  %217 = load i64, i64* %216, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.scan.3:
  %218 = load i64, i64* %idx.at.3, align 8
  %219 = icmp ult i64 %218, %217
  br i1 %219, label %idx.test.3, label %idx.miss.3

idx.test.3:
  %220 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %215, i64 0, i32 2
  %221 = load i8*, i8** %220, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %222 = bitcast i8* %221 to i8*
  %223 = getelementptr inbounds i8, i8* %222, i64 %218
  %224 = load i8, i8* %223, align 1, !alias.scope !9, !noalias !8, !tbaa !21
  %225 = icmp eq i8 %224, 200
  br i1 %225, label %idx.found.3, label %idx.next.3

idx.next.3:
  %226 = add i64 %218, 1
  store i64 %226, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.miss.3:
  br label %idx.found.3

idx.found.3:
  %227 = phi i64 [ %218, %idx.test.3 ], [ -1, %idx.miss.3 ]
  %228 = sitofp i64 %227 to double
  %229 = call i8* @nish_str_from_f64(double %228)
  %230 = call i8* @nish_str_concat(i8* %229, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %231 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %232 = fptosi double 0x0000000000000000 to i64
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %231, i64 0, i32 0
  %234 = load i64, i64* %233, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %235 = icmp ult i64 %232, %234
  br i1 %235, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %232, i64 %234)
  unreachable

bounds.ok.2:
  %236 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %231, i64 0, i32 2
  %237 = load i8*, i8** %236, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %238 = bitcast i8* %237 to %struct.nish_array**
  %239 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %238, i64 %232
  %240 = load %struct.nish_array*, %struct.nish_array** %239, align 8, !alias.scope !9, !noalias !8, !tbaa !25, !nonnull !26, !dereferenceable !27, !align !28
  %241 = fcmp uno double 0x3FD0000000000000, 0x3FD0000000000000
  %242 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %240, i64 0, i32 0
  %243 = load i64, i64* %242, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  store i64 0, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.scan.4:
  %244 = load i64, i64* %idx.at.4, align 8
  %245 = icmp ult i64 %244, %243
  br i1 %245, label %idx.test.4, label %idx.miss.4

idx.test.4:
  %246 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %240, i64 0, i32 2
  %247 = load i8*, i8** %246, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %248 = bitcast i8* %247 to double*
  %249 = getelementptr inbounds double, double* %248, i64 %244
  %250 = load double, double* %249, align 8, !alias.scope !9, !noalias !8, !tbaa !18
  %251 = fcmp oeq double %250, 0x3FD0000000000000
  %252 = fcmp uno double %250, %250
  %253 = and i1 %252, %241
  %254 = or i1 %251, %253
  br i1 %254, label %idx.found.4, label %idx.next.4

idx.next.4:
  %255 = add i64 %244, 1
  store i64 %255, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.miss.4:
  br label %idx.found.4

idx.found.4:
  %256 = phi i1 [ true, %idx.test.4 ], [ false, %idx.miss.4 ]
  %257 = select i1 %256, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %258 = call i8* @nish_str_concat(i8* %230, i8* %257)
  call void @nish_print(i8* %258)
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
