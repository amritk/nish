%struct.Bag = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @keep(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
entry:
  ret %struct.nish_array* %xs
}

define internal void @Bag.constructor(%struct.Bag* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %items) #1 {
entry:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  store %struct.nish_array* %items, %struct.nish_array** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @Bag.size(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  ret i32 %4
}

define void @nish_main() #3 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i32], align 8
  %bag.addr = alloca %struct.Bag*, align 8
  %Bag.obj = alloca %struct.Bag, align 8
  %empty.addr = alloca %struct.Bag*, align 8
  %Bag.obj.1 = alloca %struct.Bag, align 8
  %outer.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %sum.addr = alloca i32, align 4
  %row.addr = alloca %struct.nish_array*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %8 = call %struct.nish_array* @keep(%struct.nish_array* %arr.hdr)
  store %struct.nish_array* %8, %struct.nish_array** %a.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = bitcast [2 x i32]* %arr.data.1 to i8*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %11 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 0
  store i32 4, i32* %14, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %13, i64 1
  store i32 5, i32* %15, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %16 = call %struct.nish_array* @keep(%struct.nish_array* %arr.hdr.1)
  store %struct.nish_array* %16, %struct.nish_array** %b.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = trunc i64 %23 to i32
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %20, i32 %24)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok

ovf.ok:
  %28 = call i8* @nish_str_from_i32(i32 %26)
  call void @nish_print(i8* %28)
  %29 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %32 = icmp ult i64 0, %31
  br i1 %32, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %31)
  unreachable

bounds.ok:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to i32*
  %36 = getelementptr inbounds i32, i32* %35, i64 0
  %37 = load i32, i32* %36, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %38 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = icmp ult i64 2, %40
  br i1 %41, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 2, i64 %40)
  unreachable

bounds.ok.1:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %44 = bitcast i8* %43 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 2
  %46 = load i32, i32* %45, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %37, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %50 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %53 = icmp ult i64 1, %52
  br i1 %53, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %52)
  unreachable

bounds.ok.2:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %56 = bitcast i8* %55 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 1
  %58 = load i32, i32* %57, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %59 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %48, i32 %58)
  %60 = extractvalue { i32, i1 } %59, 0
  %61 = extractvalue { i32, i1 } %59, 1
  br i1 %61, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %62 = call i8* @nish_str_from_i32(i32 %60)
  call void @nish_print(i8* %62)
  %63 = call i8* @nish_alloc_struct(i64 24)
  %64 = bitcast i8* %63 to %struct.nish_array*
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 0
  store i64 3, i64* %65, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 1
  store i64 3, i64* %66, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %67 = call i8* @nish_alloc_struct(i64 12)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %69 = bitcast i8* %67 to i32*
  %70 = getelementptr inbounds i32, i32* %69, i64 0
  store i32 7, i32* %70, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %71 = getelementptr inbounds i32, i32* %69, i64 1
  store i32 8, i32* %71, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %72 = getelementptr inbounds i32, i32* %69, i64 2
  store i32 9, i32* %72, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  call void @Bag.constructor(%struct.Bag* %Bag.obj, %struct.nish_array* %64)
  store %struct.Bag* %Bag.obj, %struct.Bag** %bag.addr, align 8
  %73 = load %struct.Bag*, %struct.Bag** %bag.addr, align 8
  %74 = call i32 @Bag.size(%struct.Bag* %73)
  %75 = call i8* @nish_str_from_i32(i32 %74)
  call void @nish_print(i8* %75)
  %76 = load %struct.Bag*, %struct.Bag** %bag.addr, align 8
  %77 = getelementptr inbounds %struct.Bag, %struct.Bag* %76, i32 0, i32 0
  %78 = load %struct.nish_array*, %struct.nish_array** %77, align 8, !tbaa !4
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %81 = icmp ult i64 1, %80
  br i1 %81, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 1, i64 %80)
  unreachable

bounds.ok.3:
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %84 = bitcast i8* %83 to i32*
  %85 = getelementptr inbounds i32, i32* %84, i64 1
  %86 = load i32, i32* %85, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %87 = call i8* @nish_str_from_i32(i32 %86)
  call void @nish_print(i8* %87)
  %88 = call i8* @nish_alloc_struct(i64 24)
  %89 = bitcast i8* %88 to %struct.nish_array*
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  store i64 0, i64* %90, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 1
  store i64 0, i64* %91, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  store i8* null, i8** %92, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  call void @Bag.constructor(%struct.Bag* %Bag.obj.1, %struct.nish_array* %89)
  store %struct.Bag* %Bag.obj.1, %struct.Bag** %empty.addr, align 8
  %93 = load %struct.Bag*, %struct.Bag** %empty.addr, align 8
  %94 = call i32 @Bag.size(%struct.Bag* %93)
  %95 = call i8* @nish_str_from_i32(i32 %94)
  call void @nish_print(i8* %95)
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %96, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %97, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %98, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %outer.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %99 = load i32, i32* %i.addr, align 4
  %100 = icmp slt i32 %99, 3
  br i1 %100, label %for.body, label %for.end

for.body:
  %101 = load %struct.nish_array*, %struct.nish_array** %outer.addr, align 8
  %102 = load i32, i32* %i.addr, align 4
  %103 = load i32, i32* %i.addr, align 4
  %104 = mul nsw i32 %103, 10
  %105 = call i8* @nish_alloc_struct(i64 24)
  %106 = bitcast i8* %105 to %struct.nish_array*
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 0
  store i64 2, i64* %107, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 1
  store i64 2, i64* %108, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %109 = call i8* @nish_alloc_struct(i64 8)
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %106, i64 0, i32 2
  store i8* %109, i8** %110, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %111 = bitcast i8* %109 to i32*
  %112 = getelementptr inbounds i32, i32* %111, i64 0
  store i32 %102, i32* %112, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %113 = getelementptr inbounds i32, i32* %111, i64 1
  store i32 %104, i32* %113, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %114 = call %struct.nish_array* @keep(%struct.nish_array* %106)
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 0
  %116 = load i64, i64* %115, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 1
  %118 = load i64, i64* %117, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %119 = icmp eq i64 %116, %118
  br i1 %119, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %101, i64 8)
  br label %push.store

push.store:
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 2
  %121 = load i8*, i8** %120, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %122 = bitcast i8* %121 to %struct.nish_array**
  %123 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %122, i64 %116
  store %struct.nish_array* %114, %struct.nish_array** %123, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %124 = add i64 %116, 1
  store i64 %124, i64* %115, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %125 = trunc i64 %124 to i32
  br label %for.inc

for.inc:
  %126 = load i32, i32* %i.addr, align 4
  %127 = add nsw i32 %126, 1
  store i32 %127, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %sum.addr, align 4
  %128 = load %struct.nish_array*, %struct.nish_array** %outer.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %129 = load i64, i64* %forof.idx, align 8
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %128, i64 0, i32 0
  %131 = load i64, i64* %130, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %132 = icmp ult i64 %129, %131
  br i1 %132, label %forof.body, label %forof.end

forof.body:
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %128, i64 0, i32 2
  %134 = load i8*, i8** %133, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %135 = bitcast i8* %134 to %struct.nish_array**
  %136 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %135, i64 %129
  %137 = load %struct.nish_array*, %struct.nish_array** %136, align 8, !alias.scope !9, !noalias !8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  store %struct.nish_array* %137, %struct.nish_array** %row.addr, align 8
  %138 = load i32, i32* %sum.addr, align 4
  %139 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 0
  %141 = load i64, i64* %140, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %142 = icmp ult i64 0, %141
  br i1 %142, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %141)
  unreachable

bounds.ok.4:
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %139, i64 0, i32 2
  %144 = load i8*, i8** %143, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %145 = bitcast i8* %144 to i32*
  %146 = getelementptr inbounds i32, i32* %145, i64 0
  %147 = load i32, i32* %146, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %148 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %138, i32 %147)
  %149 = extractvalue { i32, i1 } %148, 0
  %150 = extractvalue { i32, i1 } %148, 1
  br i1 %150, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %151 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %152 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 0
  %153 = load i64, i64* %152, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %154 = icmp ult i64 1, %153
  br i1 %154, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 1, i64 %153)
  unreachable

bounds.ok.5:
  %155 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %151, i64 0, i32 2
  %156 = load i8*, i8** %155, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %157 = bitcast i8* %156 to i32*
  %158 = getelementptr inbounds i32, i32* %157, i64 1
  %159 = load i32, i32* %158, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %160 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %149, i32 %159)
  %161 = extractvalue { i32, i1 } %160, 0
  %162 = extractvalue { i32, i1 } %160, 1
  br i1 %162, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %161, i32* %sum.addr, align 4
  br label %forof.inc

forof.inc:
  %163 = load i64, i64* %forof.idx, align 8
  %164 = add i64 %163, 1
  store i64 %164, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %165 = load i32, i32* %sum.addr, align 4
  %166 = call i8* @nish_str_from_i32(i32 %165)
  call void @nish_print(i8* %166)
  %167 = load %struct.nish_array*, %struct.nish_array** %outer.addr, align 8
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %169 = load i64, i64* %168, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %170 = icmp ult i64 2, %169
  br i1 %170, label %bounds.ok.6, label %bounds.fail.6

bounds.fail.6:
  call void @nish_panic_index(i64 2, i64 %169)
  unreachable

bounds.ok.6:
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 2
  %172 = load i8*, i8** %171, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %173 = bitcast i8* %172 to %struct.nish_array**
  %174 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %173, i64 2
  %175 = load %struct.nish_array*, %struct.nish_array** %174, align 8, !alias.scope !9, !noalias !8, !tbaa !19, !nonnull !20, !dereferenceable !21, !align !22
  %176 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 0
  %177 = load i64, i64* %176, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %178 = icmp ult i64 1, %177
  br i1 %178, label %bounds.ok.7, label %bounds.fail.7

bounds.fail.7:
  call void @nish_panic_index(i64 1, i64 %177)
  unreachable

bounds.ok.7:
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %175, i64 0, i32 2
  %180 = load i8*, i8** %179, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %181 = bitcast i8* %180 to i32*
  %182 = getelementptr inbounds i32, i32* %181, i64 1
  %183 = load i32, i32* %182, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %184 = call i8* @nish_str_from_i32(i32 %183)
  call void @nish_print(i8* %184)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Bag", !2, i64 0}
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
!16 = !{!"element i32", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{}
!21 = !{i64 24}
!22 = !{i64 8}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
