%struct.Thing = type { i32 }
%struct.Holder = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #4
declare { i64, i1 } @llvm.smul.with.overflow.i64(i64, i64) #4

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

define internal void @Thing.constructor(%struct.Thing* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %id) #0 {
entry:
  %0 = getelementptr inbounds %struct.Thing, %struct.Thing* %this, i32 0, i32 0
  store i32 %id, i32* %0, align 4, !tbaa !4
  ret void
}

define internal noundef i64 @mix(i64 noundef %x) #1 {
entry:
  %0 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 %x, i64 31)
  %1 = extractvalue { i64, i1 } %0, 0
  %2 = extractvalue { i64, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  %3 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %1, i64 7)
  %4 = extractvalue { i64, i1 } %3, 0
  %5 = extractvalue { i64, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i64 %4

ovf.fail:
  %ovf.op = phi i32 [ 2, %entry ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define void @Holder.constructor(%struct.Holder* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this, i32 noundef %n) #1 {
entry:
  %k.addr = alloca i32, align 4
  %0 = sext i32 %n to i64
  %1 = icmp ule i64 %0, 2147483647
  br i1 %1, label %len.ok, label %len.fail

len.fail:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok:
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 %0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 %0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 %0)
  call void @llvm.memset.p0i8.i64(i8* align 8 %6, i8 0, i64 %0, i1 false), !alias.scope !9, !noalias !8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %8, align 8, !tbaa !18
  %9 = sext i32 %n to i64
  %10 = icmp ule i64 %9, 2147483647
  br i1 %10, label %len.ok.1, label %len.fail.1

len.fail.1:
  call void @nish_panic(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*))
  unreachable

len.ok.1:
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 %9, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 %9, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = mul i64 %9, 8
  %16 = call i8* @nish_alloc_struct(i64 %15)
  call void @llvm.memset.p0i8.i64(i8* align 8 %16, i8 0, i64 %15, i1 false), !alias.scope !9, !noalias !8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %18 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  store %struct.nish_array* %12, %struct.nish_array** %18, align 8, !tbaa !19
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 2
  store %struct.nish_array* %20, %struct.nish_array** %24, align 8, !tbaa !20
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %25 = load i32, i32* %k.addr, align 4
  %26 = icmp slt i32 %25, %n
  br i1 %26, label %for.body, label %for.end

for.body:
  %27 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8, !tbaa !18, !nonnull !21, !dereferenceable !22, !align !23
  %29 = load i32, i32* %k.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = load i32, i32* %k.addr, align 4
  %32 = trunc i32 %31 to i8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = icmp ult i64 %30, %34
  br i1 %35, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %30, i64 %34)
  unreachable

bounds.ok:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to i8*
  %39 = getelementptr inbounds i8, i8* %38, i64 %30
  store i8 %32, i8* %39, align 1, !alias.scope !9, !noalias !8, !tbaa !25
  %40 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %41 = load %struct.nish_array*, %struct.nish_array** %40, align 8, !tbaa !19, !nonnull !21, !dereferenceable !22, !align !23
  %42 = load i32, i32* %k.addr, align 4
  %43 = sext i32 %42 to i64
  %44 = load i32, i32* %k.addr, align 4
  %45 = sext i32 %44 to i64
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %47 = load i64, i64* %46, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %48 = icmp ult i64 %43, %47
  br i1 %48, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %43, i64 %47)
  unreachable

bounds.ok.1:
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %51 = bitcast i8* %50 to i64*
  %52 = getelementptr inbounds i64, i64* %51, i64 %43
  store i64 %45, i64* %52, align 8, !alias.scope !9, !noalias !8, !tbaa !27
  %53 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 2
  %54 = load %struct.nish_array*, %struct.nish_array** %53, align 8, !tbaa !20, !nonnull !21, !dereferenceable !22, !align !23
  %55 = call i8* @nish_alloc_struct(i64 4)
  %56 = bitcast i8* %55 to %struct.Thing*
  %57 = load i32, i32* %k.addr, align 4
  call void @Thing.constructor(%struct.Thing* %56, i32 %57)
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 1
  %61 = load i64, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %62 = icmp eq i64 %59, %61
  br i1 %62, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %54, i64 8)
  br label %push.store

push.store:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = bitcast i8* %64 to %struct.Thing**
  %66 = getelementptr inbounds %struct.Thing*, %struct.Thing** %65, i64 %59
  store %struct.Thing* %56, %struct.Thing** %66, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %67 = add i64 %59, 1
  store i64 %67, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %68 = trunc i64 %67 to i32
  br label %for.inc

for.inc:
  %69 = load i32, i32* %k.addr, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %71 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %72 = load %struct.nish_array*, %struct.nish_array** %71, align 8, !tbaa !19
  %73 = sext i32 %n to i64
  %74 = call i8* @nish_alloc_struct(i64 24)
  %75 = bitcast i8* %74 to %struct.nish_array*
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  store i64 1, i64* %76, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 1
  store i64 1, i64* %77, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %78 = call i8* @nish_alloc_struct(i64 8)
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  store i8* %78, i8** %79, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %80 = bitcast i8* %78 to i64*
  %81 = getelementptr inbounds i64, i64* %80, i64 0
  store i64 %73, i64* %81, align 8, !alias.scope !9, !noalias !8, !tbaa !27
  %82 = call i8* @nish_alloc_struct(i64 24)
  %83 = bitcast i8* %82 to %struct.nish_array*
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  store i64 2, i64* %84, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 1
  store i64 2, i64* %85, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %86 = call i8* @nish_alloc_struct(i64 16)
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  store i8* %86, i8** %87, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %88 = bitcast i8* %86 to %struct.nish_array**
  %89 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %88, i64 0
  store %struct.nish_array* %72, %struct.nish_array** %89, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %90 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %88, i64 1
  store %struct.nish_array* %75, %struct.nish_array** %90, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %91 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 3
  store %struct.nish_array* %83, %struct.nish_array** %91, align 8, !tbaa !30
  %92 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 2
  %93 = load %struct.nish_array*, %struct.nish_array** %92, align 8, !tbaa !20
  %94 = call i8* @nish_alloc_struct(i64 4)
  %95 = bitcast i8* %94 to %struct.Thing*
  call void @Thing.constructor(%struct.Thing* %95, i32 %n)
  %96 = call i8* @nish_alloc_struct(i64 24)
  %97 = bitcast i8* %96 to %struct.nish_array*
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 0
  store i64 1, i64* %98, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 1
  store i64 1, i64* %99, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %100 = call i8* @nish_alloc_struct(i64 8)
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 2
  store i8* %100, i8** %101, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %102 = bitcast i8* %100 to %struct.Thing**
  %103 = getelementptr inbounds %struct.Thing*, %struct.Thing** %102, i64 0
  store %struct.Thing* %95, %struct.Thing** %103, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %104 = call i8* @nish_alloc_struct(i64 24)
  %105 = bitcast i8* %104 to %struct.nish_array*
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 0
  store i64 2, i64* %106, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 1
  store i64 2, i64* %107, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %108 = call i8* @nish_alloc_struct(i64 16)
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 2
  store i8* %108, i8** %109, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %110 = bitcast i8* %108 to %struct.nish_array**
  %111 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %110, i64 0
  store %struct.nish_array* %93, %struct.nish_array** %111, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %112 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %110, i64 1
  store %struct.nish_array* %97, %struct.nish_array** %112, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %113 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 4
  store %struct.nish_array* %105, %struct.nish_array** %113, align 8, !tbaa !31
  ret void
}

define noundef i64 @Holder.sumBytes(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %n) #1 {
entry:
  %s.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  store i64 0, i64* %s.addr, align 8
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %k.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %k.addr, align 4
  %3 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !18, !nonnull !21, !dereferenceable !22, !align !23
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %2, %7
  br label %land.end

land.end:
  %9 = phi i1 [ false, %for.cond ], [ %8, %land.rhs ]
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i64, i64* %s.addr, align 8
  %11 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !18, !nonnull !21, !dereferenceable !22, !align !23
  %13 = load i32, i32* %k.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %14
  %19 = load i8, i8* %18, align 1, !alias.scope !9, !noalias !8, !tbaa !25
  %20 = zext i8 %19 to i64
  %21 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %10, i64 %20)
  %22 = extractvalue { i64, i1 } %21, 0
  %23 = extractvalue { i64, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok

ovf.ok:
  %24 = call i64 @mix(i64 %22)
  store i64 %24, i64* %s.addr, align 8
  br label %for.inc

for.inc:
  %25 = load i32, i32* %k.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %27 = load i64, i64* %s.addr, align 8
  ret i64 %27

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i64 @Holder.sumWide(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %n) #1 {
entry:
  %s.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  store i64 0, i64* %s.addr, align 8
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %k.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %k.addr, align 4
  %3 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !19, !nonnull !21, !dereferenceable !22, !align !23
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %2, %7
  br label %land.end

land.end:
  %9 = phi i1 [ false, %for.cond ], [ %8, %land.rhs ]
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i64, i64* %s.addr, align 8
  %11 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !19, !nonnull !21, !dereferenceable !22, !align !23
  %13 = load i32, i32* %k.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %14
  %19 = load i64, i64* %18, align 8, !alias.scope !9, !noalias !8, !tbaa !27
  %20 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %10, i64 %19)
  %21 = extractvalue { i64, i1 } %20, 0
  %22 = extractvalue { i64, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok

ovf.ok:
  %23 = call i64 @mix(i64 %21)
  store i64 %23, i64* %s.addr, align 8
  br label %for.inc

for.inc:
  %24 = load i32, i32* %k.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %26 = load i64, i64* %s.addr, align 8
  ret i64 %26

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i64 @Holder.sumThings(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %n) #1 {
entry:
  %s.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  store i64 0, i64* %s.addr, align 8
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %k.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %k.addr, align 4
  %3 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 2
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !20, !nonnull !21, !dereferenceable !22, !align !23
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %2, %7
  br label %land.end

land.end:
  %9 = phi i1 [ false, %for.cond ], [ %8, %land.rhs ]
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i64, i64* %s.addr, align 8
  %11 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 2
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !20, !nonnull !21, !dereferenceable !22, !align !23
  %13 = load i32, i32* %k.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %16 to %struct.Thing**
  %18 = getelementptr inbounds %struct.Thing*, %struct.Thing** %17, i64 %14
  %19 = load %struct.Thing*, %struct.Thing** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %20 = getelementptr inbounds %struct.Thing, %struct.Thing* %19, i32 0, i32 0
  %21 = load i32, i32* %20, align 4, !tbaa !4
  %22 = sext i32 %21 to i64
  %23 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %10, i64 %22)
  %24 = extractvalue { i64, i1 } %23, 0
  %25 = extractvalue { i64, i1 } %23, 1
  br i1 %25, label %ovf.fail, label %ovf.ok

ovf.ok:
  %26 = call i64 @mix(i64 %24)
  store i64 %26, i64* %s.addr, align 8
  br label %for.inc

for.inc:
  %27 = load i32, i32* %k.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %29 = load i64, i64* %s.addr, align 8
  ret i64 %29

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i64 @Holder.sumGrid(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %r, i32 noundef %n) #1 {
entry:
  %s.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  store i64 0, i64* %s.addr, align 8
  %0 = icmp sge i32 %r, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 3
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !30
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %r, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp slt i32 %8, %n
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load i32, i32* %k.addr, align 4
  %11 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 3
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !30, !nonnull !21, !dereferenceable !22, !align !23
  %13 = sext i32 %r to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !29, !nonnull !21, !dereferenceable !22, !align !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = icmp slt i32 %10, %21
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %for.cond ], [ %22, %land.rhs.1 ]
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i64, i64* %s.addr, align 8
  %25 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 3
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !tbaa !30, !nonnull !21, !dereferenceable !22, !align !23
  %27 = sext i32 %r to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %29 to %struct.nish_array**
  %31 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %30, i64 %27
  %32 = load %struct.nish_array*, %struct.nish_array** %31, align 8, !alias.scope !9, !noalias !8, !tbaa !29, !nonnull !21, !dereferenceable !22, !align !23
  %33 = load i32, i32* %k.addr, align 4
  %34 = sext i32 %33 to i64
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = icmp ult i64 %34, %36
  br i1 %37, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %34, i64 %36)
  unreachable

bounds.ok:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %39 to i64*
  %41 = getelementptr inbounds i64, i64* %40, i64 %34
  %42 = load i64, i64* %41, align 8, !alias.scope !9, !noalias !8, !tbaa !27
  %43 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %24, i64 %42)
  %44 = extractvalue { i64, i1 } %43, 0
  %45 = extractvalue { i64, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok

ovf.ok:
  %46 = call i64 @mix(i64 %44)
  store i64 %46, i64* %s.addr, align 8
  br label %for.inc

for.inc:
  %47 = load i32, i32* %k.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %k.addr, align 4
  br label %for.cond

for.end:
  br label %if.end

if.end:
  %49 = load i64, i64* %s.addr, align 8
  ret i64 %49

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i64 @Holder.sumBoxes(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(40) nocapture %this, i32 noundef %r, i32 noundef %n) #1 {
entry:
  %s.addr = alloca i64, align 8
  %k.addr = alloca i32, align 4
  store i64 0, i64* %s.addr, align 8
  %0 = icmp sge i32 %r, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !31
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %r, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp slt i32 %8, %n
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load i32, i32* %k.addr, align 4
  %11 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 4
  %12 = load %struct.nish_array*, %struct.nish_array** %11, align 8, !tbaa !31, !nonnull !21, !dereferenceable !22, !align !23
  %13 = sext i32 %r to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !29, !nonnull !21, !dereferenceable !22, !align !23
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = icmp slt i32 %10, %21
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %for.cond ], [ %22, %land.rhs.1 ]
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i64, i64* %s.addr, align 8
  %25 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 4
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !tbaa !31, !nonnull !21, !dereferenceable !22, !align !23
  %27 = sext i32 %r to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %29 to %struct.nish_array**
  %31 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %30, i64 %27
  %32 = load %struct.nish_array*, %struct.nish_array** %31, align 8, !alias.scope !9, !noalias !8, !tbaa !29, !nonnull !21, !dereferenceable !22, !align !23
  %33 = load i32, i32* %k.addr, align 4
  %34 = sext i32 %33 to i64
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = icmp ult i64 %34, %36
  br i1 %37, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %34, i64 %36)
  unreachable

bounds.ok:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %39 to %struct.Thing**
  %41 = getelementptr inbounds %struct.Thing*, %struct.Thing** %40, i64 %34
  %42 = load %struct.Thing*, %struct.Thing** %41, align 8, !alias.scope !9, !noalias !8, !tbaa !29
  %43 = getelementptr inbounds %struct.Thing, %struct.Thing* %42, i32 0, i32 0
  %44 = load i32, i32* %43, align 4, !tbaa !4
  %45 = sext i32 %44 to i64
  %46 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %24, i64 %45)
  %47 = extractvalue { i64, i1 } %46, 0
  %48 = extractvalue { i64, i1 } %46, 1
  br i1 %48, label %ovf.fail, label %ovf.ok

ovf.ok:
  %49 = call i64 @mix(i64 %47)
  store i64 %49, i64* %s.addr, align 8
  br label %for.inc

for.inc:
  %50 = load i32, i32* %k.addr, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %k.addr, align 4
  br label %for.cond

for.end:
  br label %if.end

if.end:
  %52 = load i64, i64* %s.addr, align 8
  ret i64 %52

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Holder.constructor(%struct.Holder* %Holder.obj, i32 5)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %0 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %1 = call i64 @Holder.sumBytes(%struct.Holder* %0, i32 3)
  %2 = call i8* @nish_str_from_i64(i64 %1)
  call void @nish_print(i8* %2)
  %3 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %4 = call i64 @Holder.sumWide(%struct.Holder* %3, i32 9)
  %5 = call i8* @nish_str_from_i64(i64 %4)
  call void @nish_print(i8* %5)
  %6 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %7 = call i64 @Holder.sumThings(%struct.Holder* %6, i32 4)
  %8 = call i8* @nish_str_from_i64(i64 %7)
  call void @nish_print(i8* %8)
  %9 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %10 = call i64 @Holder.sumGrid(%struct.Holder* %9, i32 0, i32 4)
  %11 = call i8* @nish_str_from_i64(i64 %10)
  call void @nish_print(i8* %11)
  %12 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %13 = call i64 @Holder.sumBoxes(%struct.Holder* %12, i32 1, i32 4)
  %14 = call i8* @nish_str_from_i64(i64 %13)
  call void @nish_print(i8* %14)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!32, !33, !34, !35, !36}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Thing", !2, i64 0}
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
!16 = !{!"ptr", !1, i64 0}
!17 = !{!"Holder", !16, i64 0, !16, i64 8, !16, i64 16, !16, i64 24, !16, i64 32}
!18 = !{!17, !16, i64 0}
!19 = !{!17, !16, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{}
!22 = !{i64 24}
!23 = !{i64 8}
!24 = !{!"element i8", !1, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{!"element i64", !1, i64 0}
!27 = !{!26, !26, i64 0}
!28 = !{!"element ptr", !1, i64 0}
!29 = !{!28, !28, i64 0}
!30 = !{!17, !16, i64 24}
!31 = !{!17, !16, i64 32}
!32 = !{i32 8, !"cf-protection-branch", i32 1}
!33 = !{i32 8, !"cf-protection-return", i32 1}
!34 = !{i32 8, !"branch-target-enforcement", i32 1}
!35 = !{i32 8, !"sign-return-address", i32 1}
!36 = !{i32 4, !"probe-stack", !"inline-asm"}
