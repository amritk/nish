%struct.P = type { i32 }
%struct.Box = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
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

define internal noundef i32 @locals() #0 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %r.addr = alloca %struct.P*, align 8
  %i.addr = alloca i32, align 4
  %P.obj.1 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to %struct.P*
  %16 = getelementptr inbounds %struct.P, %struct.P* %15, i64 0
  store %struct.P* %16, %struct.P** %r.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, 100
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %20 = load i32, i32* %i.addr, align 4
  %21 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 %20, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = icmp eq i64 %23, %25
  br i1 %26, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 4)
  br label %push.store

push.store:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = bitcast i8* %28 to %struct.P*
  %30 = getelementptr inbounds %struct.P, %struct.P* %29, i64 %23
  %31 = bitcast %struct.P* %30 to i8*
  %32 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %31, i8* align 4 %32, i64 4, i1 false), !alias.scope !4, !noalias !3
  %33 = add i64 %23, 1
  store i64 %33, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = trunc i64 %33 to i32
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load %struct.P*, %struct.P** %r.addr, align 8
  %38 = getelementptr inbounds %struct.P, %struct.P* %37, i32 0, i32 0
  %39 = load i32, i32* %38, align 4
  %40 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = trunc i64 %42 to i32
  %44 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %43)
  %45 = extractvalue { i32, i1 } %44, 0
  %46 = extractvalue { i32, i1 } %44, 1
  br i1 %46, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %45

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @shadowed() #0 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %r.addr = alloca %struct.P*, align 8
  %qs.addr.1 = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %P.obj.2 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 2, i32* %0, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = trunc i64 %11 to i32
  %13 = icmp sgt i32 %12, 0
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  store %struct.nish_array* %14, %struct.nish_array** %qs.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %16 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 3, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to %struct.P*
  %25 = getelementptr inbounds %struct.P, %struct.P* %24, i64 %18
  %26 = bitcast %struct.P* %25 to i8*
  %27 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %26, i8* align 4 %27, i64 4, i1 false), !alias.scope !4, !noalias !3
  %28 = add i64 %18, 1
  store i64 %28, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  br label %if.end

if.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to %struct.P*
  %37 = getelementptr inbounds %struct.P, %struct.P* %36, i64 0
  store %struct.P* %37, %struct.P** %r.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = trunc i64 %40 to i32
  %42 = icmp sgt i32 %41, 0
  br i1 %42, label %if.then.1, label %if.end.1

if.then.1:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr.1, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %qs.addr.1, align 8
  %47 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 4, i32* %47, align 4
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %46, i64 4)
  br label %push.store.1

push.store.1:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %54 to %struct.P*
  %56 = getelementptr inbounds %struct.P, %struct.P* %55, i64 %49
  %57 = bitcast %struct.P* %56 to i8*
  %58 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %57, i8* align 4 %58, i64 4, i1 false), !alias.scope !4, !noalias !3
  %59 = add i64 %49, 1
  store i64 %59, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = trunc i64 %59 to i32
  br label %if.end.1

if.end.1:
  %61 = load %struct.P*, %struct.P** %r.addr, align 8
  %62 = getelementptr inbounds %struct.P, %struct.P* %61, i32 0, i32 0
  %63 = load i32, i32* %62, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %63
}

define internal noundef i32 @collect(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %r.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = icmp ult i64 0, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %8 = bitcast i8* %7 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  store %struct.P* %9, %struct.P** %r.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %11 = load %struct.P*, %struct.P** %r.addr, align 8
  %12 = getelementptr inbounds %struct.P, %struct.P* %11, i32 0, i32 0
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 %13, i32* %14, align 4
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 4)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %22 = bitcast i8* %21 to %struct.P*
  %23 = getelementptr inbounds %struct.P, %struct.P* %22, i64 %16
  %24 = bitcast %struct.P* %23 to i8*
  %25 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %24, i8* align 4 %25, i64 4, i1 false), !alias.scope !4, !noalias !3
  %26 = add i64 %16, 1
  store i64 %26, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %29 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 5, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.1

push.store.1:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to %struct.P*
  %38 = getelementptr inbounds %struct.P, %struct.P* %37, i64 %31
  %39 = bitcast %struct.P* %38 to i8*
  %40 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %39, i8* align 4 %40, i64 4, i1 false), !alias.scope !4, !noalias !3
  %41 = add i64 %31, 1
  store i64 %41, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = trunc i64 %41 to i32
  %43 = load %struct.P*, %struct.P** %r.addr, align 8
  %44 = getelementptr inbounds %struct.P, %struct.P* %43, i32 0, i32 0
  %45 = load i32, i32* %44, align 4
  %46 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = trunc i64 %48 to i32
  %50 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %45, i32 %49)
  %51 = extractvalue { i32, i1 } %50, 0
  %52 = extractvalue { i32, i1 } %50, 1
  br i1 %52, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %51

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @boxes() #0 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %next.addr = alloca %struct.P*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %left.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %right.addr = alloca %struct.Box*, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %r.addr = alloca %struct.P*, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 7, i32* %0, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = call i8* @nish_alloc_struct(i64 4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %5 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %2, %struct.nish_array** %ps.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 0, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* null, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %12, %struct.nish_array** %qs.addr, align 8
  %16 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 8, i32* %16, align 4
  store %struct.P* %P.obj.1, %struct.P** %next.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %18 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj, i32 0, i32 0
  store %struct.nish_array* %17, %struct.nish_array** %18, align 8
  store %struct.Box* %Box.obj, %struct.Box** %left.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %20 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.1, i32 0, i32 0
  store %struct.nish_array* %19, %struct.nish_array** %20, align 8
  store %struct.Box* %Box.obj.1, %struct.Box** %right.addr, align 8
  %21 = load %struct.Box*, %struct.Box** %left.addr, align 8
  %22 = getelementptr inbounds %struct.Box, %struct.Box* %21, i32 0, i32 0
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = bitcast i8* %28 to %struct.P*
  %30 = getelementptr inbounds %struct.P, %struct.P* %29, i64 0
  store %struct.P* %30, %struct.P** %r.addr, align 8
  %31 = load %struct.Box*, %struct.Box** %right.addr, align 8
  %32 = getelementptr inbounds %struct.Box, %struct.Box* %31, i32 0, i32 0
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8
  %34 = load %struct.P*, %struct.P** %next.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = icmp eq i64 %36, %38
  br i1 %39, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %33, i64 4)
  br label %push.store

push.store:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = bitcast i8* %41 to %struct.P*
  %43 = getelementptr inbounds %struct.P, %struct.P* %42, i64 %36
  %44 = bitcast %struct.P* %43 to i8*
  %45 = bitcast %struct.P* %34 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %44, i8* align 4 %45, i64 4, i1 false), !alias.scope !4, !noalias !3
  %46 = add i64 %36, 1
  store i64 %46, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = trunc i64 %46 to i32
  %48 = load %struct.P*, %struct.P** %r.addr, align 8
  %49 = getelementptr inbounds %struct.P, %struct.P* %48, i32 0, i32 0
  %50 = load i32, i32* %49, align 4
  %51 = load %struct.Box*, %struct.Box** %right.addr, align 8
  %52 = getelementptr inbounds %struct.Box, %struct.Box* %51, i32 0, i32 0
  %53 = load %struct.nish_array*, %struct.nish_array** %52, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = trunc i64 %55 to i32
  %57 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %50, i32 %56)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %58

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @firstOf(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %p, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #0 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %1, i32 %4)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %6

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @chosen() #0 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %os.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.P], align 8
  %sum.addr = alloca i32, align 4
  %r.addr = alloca %struct.P*, align 8
  %P.obj.2 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 9, i32* %0, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr, align 8
  %12 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 1, i32* %12, align 4
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast [1 x %struct.P]* %arr.data.1 to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %17 = bitcast i8* %15 to %struct.P*
  %18 = getelementptr inbounds %struct.P, %struct.P* %17, i64 0
  %19 = bitcast %struct.P* %18 to i8*
  %20 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %19, i8* align 4 %20, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %os.addr, align 8
  %21 = load %struct.nish_array*, %struct.nish_array** %os.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to %struct.P*
  %25 = getelementptr inbounds %struct.P, %struct.P* %24, i64 0
  %26 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  %30 = icmp sgt i32 %29, 1
  br i1 %30, label %cond.true, label %cond.false

cond.true:
  %31 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  br label %cond.end

cond.false:
  %32 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  br label %cond.end

cond.end:
  %33 = phi %struct.nish_array* [ %31, %cond.true ], [ %32, %cond.false ]
  %34 = call i32 @firstOf(%struct.P* %25, %struct.nish_array* %33)
  store i32 %34, i32* %sum.addr, align 4
  %35 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %38 = bitcast i8* %37 to %struct.P*
  %39 = getelementptr inbounds %struct.P, %struct.P* %38, i64 0
  store %struct.P* %39, %struct.P** %r.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %41 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 10, i32* %41, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = icmp eq i64 %43, %45
  br i1 %46, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %40, i64 4)
  br label %push.store

push.store:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %49 = bitcast i8* %48 to %struct.P*
  %50 = getelementptr inbounds %struct.P, %struct.P* %49, i64 %43
  %51 = bitcast %struct.P* %50 to i8*
  %52 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %51, i8* align 4 %52, i64 4, i1 false), !alias.scope !4, !noalias !3
  %53 = add i64 %43, 1
  store i64 %53, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = trunc i64 %53 to i32
  %55 = load %struct.P*, %struct.P** %r.addr, align 8
  %56 = getelementptr inbounds %struct.P, %struct.P* %55, i32 0, i32 0
  %57 = load i32, i32* %56, align 4
  %58 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = trunc i64 %60 to i32
  %62 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %57, i32 %61)
  %63 = extractvalue { i32, i1 } %62, 0
  %64 = extractvalue { i32, i1 } %62, 1
  br i1 %64, label %ovf.fail, label %ovf.ok

ovf.ok:
  %65 = load i32, i32* %sum.addr, align 4
  %66 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %63, i32 %65)
  %67 = extractvalue { i32, i1 } %66, 0
  %68 = extractvalue { i32, i1 } %66, 1
  br i1 %68, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %67

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @locals()
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  %2 = call i32 @shadowed()
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  %4 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 6, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast [1 x %struct.P]* %arr.data to i8*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %7 to %struct.P*
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i64 0
  %11 = bitcast %struct.P* %10 to i8*
  %12 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %11, i8* align 4 %12, i64 4, i1 false), !alias.scope !4, !noalias !3
  %13 = call i32 @collect(%struct.nish_array* %arr.hdr)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call i32 @boxes()
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = call i32 @chosen()
  %18 = call i8* @nish_str_from_i32(i32 %17)
  call void @nish_print(i8* %18)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!13, !14, !15, !16, !17}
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
!13 = !{i32 8, !"cf-protection-branch", i32 1}
!14 = !{i32 8, !"cf-protection-return", i32 1}
!15 = !{i32 8, !"branch-target-enforcement", i32 1}
!16 = !{i32 8, !"sign-return-address", i32 1}
!17 = !{i32 4, !"probe-stack", !"inline-asm"}
