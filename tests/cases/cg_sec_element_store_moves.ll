%struct.P = type { i32, i32 }
%struct.Bag = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal void @Bag.constructor(%struct.Bag* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %P.obj = alloca %struct.P, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 1
  store i32 1, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 8, i1 false), !alias.scope !4, !noalias !3
  %12 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  store %struct.nish_array* %3, %struct.nish_array** %12, align 8, !tbaa !15
  ret void
}

define internal noundef i32 @Bag.grow(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %k.addr = alloca i32, align 4
  %p.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  store i32 0, i32* %k.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %k.addr, align 4
  %1 = icmp slt i32 %0, 1000
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = load i32, i32* %k.addr, align 4
  %3 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 %2, i32* %3, align 4
  %4 = load i32, i32* %k.addr, align 4
  %5 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  store %struct.P* %P.obj, %struct.P** %p.addr, align 8
  %6 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %8 = load %struct.P*, %struct.P** %p.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %10
  %18 = bitcast %struct.P* %17 to i8*
  %19 = bitcast %struct.P* %8 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %18, i8* align 4 %19, i64 8, i1 false), !alias.scope !4, !noalias !3
  %20 = add i64 %10, 1
  store i64 %20, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  %22 = load i32, i32* %k.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %k.addr, align 4
  br label %while.cond

while.end:
  ret i32 7
}

define internal noundef i32 @Bag.drain(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  br label %while.cond

while.cond:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %while.body, label %while.end

while.body:
  %6 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = sub i64 %9, 1
  store i64 %10, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to %struct.P*
  %14 = getelementptr inbounds %struct.P, %struct.P* %13, i64 %10
  br label %while.cond

while.end:
  ret i32 9
}

define internal noundef i32 @Bag.grown(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = icmp ult i64 0, %3
  br i1 %4, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %3)
  unreachable

bounds.ok:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = call i32 @Bag.grow(%struct.Bag* %this)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = icmp ult i64 0, %11
  br i1 %12, label %retake.store, label %retake.done

retake.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to %struct.P*
  %16 = getelementptr inbounds %struct.P, %struct.P* %15, i64 0
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i32 0, i32 0
  store i32 %9, i32* %17, align 4
  br label %retake.done

retake.done:
  %18 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = icmp ult i64 0, %21
  br i1 %22, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %21)
  unreachable

bounds.ok.1:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to %struct.P*
  %26 = getelementptr inbounds %struct.P, %struct.P* %25, i64 0
  %27 = getelementptr inbounds %struct.P, %struct.P* %26, i32 0, i32 0
  %28 = load i32, i32* %27, align 4
  %29 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %28, i32 10000)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok

ovf.ok:
  %32 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = trunc i64 %35 to i32
  %37 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %30, i32 %36)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %38

ovf.fail:
  %ovf.op = phi i32 [ 2, %bounds.ok.1 ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @Bag.shift(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = icmp ult i64 0, %3
  br i1 %4, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %3)
  unreachable

bounds.ok:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  %11 = call i32 @Bag.grow(%struct.Bag* %this)
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = icmp ult i64 0, %16
  br i1 %17, label %retake.store, label %retake.done

retake.store:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %20 = bitcast i8* %19 to %struct.P*
  %21 = getelementptr inbounds %struct.P, %struct.P* %20, i64 0
  %22 = getelementptr inbounds %struct.P, %struct.P* %21, i32 0, i32 1
  store i32 %13, i32* %22, align 4
  br label %retake.done

retake.done:
  %23 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = icmp ult i64 0, %26
  br i1 %27, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %26)
  unreachable

bounds.ok.1:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %29 to %struct.P*
  %31 = getelementptr inbounds %struct.P, %struct.P* %30, i64 0
  %32 = getelementptr inbounds %struct.P, %struct.P* %31, i32 0, i32 1
  %33 = load i32, i32* %32, align 4
  ret i32 %33

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @Bag.refill(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %p.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 3, i32* %0, align 4
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 1
  store i32 3, i32* %1, align 4
  store %struct.P* %P.obj, %struct.P** %p.addr, align 8
  %2 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %4 = load %struct.P*, %struct.P** %p.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = icmp eq i64 %6, %8
  br i1 %9, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %3, i64 8)
  br label %push.store

push.store:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to %struct.P*
  %13 = getelementptr inbounds %struct.P, %struct.P* %12, i64 %6
  %14 = bitcast %struct.P* %13 to i8*
  %15 = bitcast %struct.P* %4 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %14, i8* align 4 %15, i64 8, i1 false), !alias.scope !4, !noalias !3
  %16 = add i64 %6, 1
  store i64 %16, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = trunc i64 %16 to i32
  ret i32 7
}

define internal noundef i32 @Bag.popped(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %refilled.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = icmp eq i64 %3, 0
  br i1 %4, label %pop.empty, label %pop.ok

pop.empty:
  call void @nish_panic_index(i64 0, i64 0)
  unreachable

pop.ok:
  %5 = sub i64 %3, 1
  store i64 %5, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %7 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 %5
  %10 = call i32 @Bag.refill(%struct.Bag* %this)
  br label %retake.done

retake.dropped:
  %11 = getelementptr inbounds %struct.P, %struct.P* %9, i32 0, i32 0
  store i32 %10, i32* %11, align 4
  br label %retake.done

retake.done:
  %12 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = icmp ult i64 0, %15
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %15)
  unreachable

bounds.ok:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to %struct.P*
  %20 = getelementptr inbounds %struct.P, %struct.P* %19, i64 0
  %21 = getelementptr inbounds %struct.P, %struct.P* %20, i32 0, i32 0
  %22 = load i32, i32* %21, align 4
  store i32 %22, i32* %refilled.addr, align 4
  %23 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = sub i64 %26, 1
  store i64 %27, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %29 to %struct.P*
  %31 = getelementptr inbounds %struct.P, %struct.P* %30, i64 %27
  %32 = call i32 @Bag.grow(%struct.Bag* %this)
  br label %retake.done.1

retake.dropped.1:
  %33 = getelementptr inbounds %struct.P, %struct.P* %31, i32 0, i32 1
  store i32 %32, i32* %33, align 4
  br label %retake.done.1

retake.done.1:
  %34 = load i32, i32* %refilled.addr, align 4
  %35 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %34, i32 10000)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok

ovf.ok:
  %38 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %39 = load %struct.nish_array*, %struct.nish_array** %38, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = icmp ult i64 0, %41
  br i1 %42, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %41)
  unreachable

bounds.ok.1:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to %struct.P*
  %46 = getelementptr inbounds %struct.P, %struct.P* %45, i64 0
  %47 = getelementptr inbounds %struct.P, %struct.P* %46, i32 0, i32 1
  %48 = load i32, i32* %47, align 4
  %49 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %48, i32 10)
  %50 = extractvalue { i32, i1 } %49, 0
  %51 = extractvalue { i32, i1 } %49, 1
  br i1 %51, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %52 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %36, i32 %50)
  %53 = extractvalue { i32, i1 } %52, 0
  %54 = extractvalue { i32, i1 } %52, 1
  br i1 %54, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %55 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %56 = load %struct.nish_array*, %struct.nish_array** %55, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = trunc i64 %58 to i32
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %53, i32 %59)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i32 %61

ovf.fail:
  %ovf.op = phi i32 [ 2, %retake.done.1 ], [ 2, %bounds.ok.1 ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @Bag.drained(%struct.Bag* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = icmp ult i64 0, %3
  br i1 %4, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %3)
  unreachable

bounds.ok:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = call i32 @Bag.drain(%struct.Bag* %this)
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = icmp ult i64 0, %11
  br i1 %12, label %retake.store, label %retake.done

retake.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to %struct.P*
  %16 = getelementptr inbounds %struct.P, %struct.P* %15, i64 0
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i32 0, i32 0
  store i32 %9, i32* %17, align 4
  br label %retake.done

retake.done:
  %18 = getelementptr inbounds %struct.Bag, %struct.Bag* %this, i32 0, i32 0
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8, !tbaa !15, !nonnull !16, !dereferenceable !17, !align !18
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = trunc i64 %21 to i32
  ret i32 %22
}

define noundef i32 @nish_main() #1 {
entry:
  %Bag.obj = alloca %struct.Bag, align 8
  %Bag.obj.1 = alloca %struct.Bag, align 8
  %Bag.obj.2 = alloca %struct.Bag, align 8
  %Bag.obj.3 = alloca %struct.Bag, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Bag.constructor(%struct.Bag* %Bag.obj)
  %0 = call i32 @Bag.grown(%struct.Bag* %Bag.obj)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  call void @Bag.constructor(%struct.Bag* %Bag.obj.1)
  %3 = call i32 @Bag.shift(%struct.Bag* %Bag.obj.1)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  call void @Bag.constructor(%struct.Bag* %Bag.obj.2)
  %7 = call i32 @Bag.drained(%struct.Bag* %Bag.obj.2)
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %6, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  call void @Bag.constructor(%struct.Bag* %Bag.obj.3)
  %11 = call i32 @Bag.popped(%struct.Bag* %Bag.obj.3)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %10, i8* %12)
  call void @nish_print(i8* %13)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"ptr", !6, i64 0}
!14 = !{!"Bag", !13, i64 0}
!15 = !{!14, !13, i64 0}
!16 = !{}
!17 = !{i64 24}
!18 = !{i64 8}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
