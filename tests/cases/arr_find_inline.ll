%struct.P = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #4
declare noundef i64 @nish_arena_mark() #4
declare void @nish_arena_release(i64 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #4
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #4
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6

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

define internal noundef i32 @first(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %ps, i32 noundef %x) #0 {
entry:
  %0 = call %struct.P* @nish.find$$P$fn.12.first$arrow0(%struct.nish_array* %ps, i32 %x)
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

define noundef i32 @nish_main() #1 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %P.obj.2 = alloca %struct.P, align 8
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %none.addr = alloca %struct.P*, align 8
  %P.obj.3 = alloca %struct.P, align 8
  %q.addr = alloca %struct.P*, align 8
  %P.obj.4 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 2, i32* %1, align 4
  %2 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 3, i32* %2, align 4
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 3, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 3, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = call i8* @nish_alloc_struct(i64 12)
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %9 = bitcast i8* %7 to %struct.P*
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i64 0
  %11 = bitcast %struct.P* %10 to i8*
  %12 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %11, i8* align 4 %12, i64 4, i1 false), !alias.scope !4, !noalias !3
  %13 = getelementptr inbounds %struct.P, %struct.P* %9, i64 1
  %14 = bitcast %struct.P* %13 to i8*
  %15 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %14, i8* align 4 %15, i64 4, i1 false), !alias.scope !4, !noalias !3
  %16 = getelementptr inbounds %struct.P, %struct.P* %9, i64 2
  %17 = bitcast %struct.P* %16 to i8*
  %18 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %17, i8* align 4 %18, i64 4, i1 false), !alias.scope !4, !noalias !3
  store %struct.nish_array* %4, %struct.nish_array** %ps.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %24 = call %struct.P* @nish.findIndexed$$P$fn.16.nish_main$arrow0(%struct.nish_array* %22, %struct.nish_array* %23)
  %25 = icmp ne %struct.P* %24, null
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = getelementptr inbounds %struct.P, %struct.P* %24, i32 0, i32 0
  store i32 50, i32* %26, align 4
  br label %if.end

if.end:
  %27 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp ult i64 0, %29
  br i1 %30, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %29)
  unreachable

bounds.ok:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = bitcast i8* %32 to %struct.P*
  %34 = getelementptr inbounds %struct.P, %struct.P* %33, i64 0
  %35 = getelementptr inbounds %struct.P, %struct.P* %34, i32 0, i32 0
  %36 = load i32, i32* %35, align 4
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = icmp ult i64 1, %41
  br i1 %42, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %41)
  unreachable

bounds.ok.1:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to %struct.P*
  %46 = getelementptr inbounds %struct.P, %struct.P* %45, i64 1
  %47 = getelementptr inbounds %struct.P, %struct.P* %46, i32 0, i32 0
  %48 = load i32, i32* %47, align 4
  %49 = call i8* @nish_str_from_i32(i32 %48)
  %50 = call i8* @nish_str_concat(i8* %38, i8* %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %52 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = icmp ult i64 2, %54
  br i1 %55, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 2, i64 %54)
  unreachable

bounds.ok.2:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %57 to %struct.P*
  %59 = getelementptr inbounds %struct.P, %struct.P* %58, i64 2
  %60 = getelementptr inbounds %struct.P, %struct.P* %59, i32 0, i32 0
  %61 = load i32, i32* %60, align 4
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %51, i8* %62)
  %64 = call i8* @nish_str_concat(i8* %63, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %65 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %65, i64 0, i32 0
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %68 = trunc i64 %67 to i32
  %69 = call i8* @nish_str_from_i32(i32 %68)
  %70 = call i8* @nish_str_concat(i8* %64, i8* %69)
  call void @nish_print(i8* %70)
  %71 = getelementptr inbounds %struct.P, %struct.P* %P.obj.3, i32 0, i32 0
  store i32 -7, i32* %71, align 4
  store %struct.P* %P.obj.3, %struct.P** %none.addr, align 8
  %72 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %73 = call %struct.P* @nish.find$$P$fn.16.nish_main$arrow1(%struct.nish_array* %72)
  %74 = icmp ne %struct.P* %73, null
  %75 = load %struct.P*, %struct.P** %none.addr, align 8
  %76 = select i1 %74, %struct.P* %73, %struct.P* %75
  store %struct.P* %76, %struct.P** %q.addr, align 8
  %77 = load %struct.P*, %struct.P** %q.addr, align 8
  %78 = getelementptr inbounds %struct.P, %struct.P* %77, i32 0, i32 0
  %79 = load i32, i32* %78, align 4
  %80 = call i8* @nish_str_from_i32(i32 %79)
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %82 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %83 = call i32 @first(%struct.nish_array* %82, i32 3)
  %84 = call i8* @nish_str_from_i32(i32 %83)
  %85 = call i8* @nish_str_concat(i8* %81, i8* %84)
  %86 = call i8* @nish_str_concat(i8* %85, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %87 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %88 = call i32 @first(%struct.nish_array* %87, i32 4)
  %89 = call i8* @nish_str_from_i32(i32 %88)
  %90 = call i8* @nish_str_concat(i8* %86, i8* %89)
  call void @nish_print(i8* %90)
  %91 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %92 = getelementptr inbounds %struct.P, %struct.P* %P.obj.4, i32 0, i32 0
  store i32 4, i32* %92, align 4
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 1
  %96 = load i64, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %97 = icmp eq i64 %94, %96
  br i1 %97, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %91, i64 4)
  br label %push.store

push.store:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %91, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %100 = bitcast i8* %99 to %struct.P*
  %101 = getelementptr inbounds %struct.P, %struct.P* %100, i64 %94
  %102 = bitcast %struct.P* %101 to i8*
  %103 = bitcast %struct.P* %P.obj.4 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %102, i8* align 4 %103, i64 4, i1 false), !alias.scope !4, !noalias !3
  %104 = add i64 %94, 1
  store i64 %104, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %105 = trunc i64 %104 to i32
  %106 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %107 = call i32 @first(%struct.nish_array* %106, i32 4)
  %108 = call i8* @nish_str_from_i32(i32 %107)
  call void @nish_print(i8* %108)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @first$arrow0(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %q, i32 noundef %x) #2 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %q, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, %x
  ret i1 %2
}

define hidden noundef zeroext i1 @nish_main$arrow0(%struct.P* noundef nonnull align 4 dereferenceable(4) nocapture %q, i32 noundef %i, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %seen) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %seen, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = bitcast i8* %6 to i32*
  %8 = getelementptr inbounds i32, i32* %7, i64 %1
  store i32 %i, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = add i64 %1, 1
  store i64 %9, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = getelementptr inbounds %struct.P, %struct.P* %q, i32 0, i32 0
  %12 = load i32, i32* %11, align 4
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %12, i32 10)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %14, i32* %11, align 4
  %16 = getelementptr inbounds %struct.P, %struct.P* %q, i32 0, i32 0
  %17 = load i32, i32* %16, align 4
  %18 = icmp eq i32 %17, 12
  ret i1 %18

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden noundef zeroext i1 @nish_main$arrow1(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %r) #2 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %r, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = icmp eq i32 %1, 4
  ret i1 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef align 4 %struct.P* @nish.find$$P$fn.12.first$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %cap.0) #0 {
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
  %19 = call i1 @first$arrow0(%struct.P* %18, i32 %cap.0)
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

define internal noundef align 4 %struct.P* @nish.findIndexed$$P$fn.16.nish_main$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.P*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %3, %4
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br label %land.end

land.end:
  %11 = phi i1 [ false, %for.cond ], [ %10, %land.rhs ]
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to %struct.P*
  %17 = getelementptr inbounds %struct.P, %struct.P* %16, i64 %13
  store %struct.P* %17, %struct.P** %x.addr, align 8
  %18 = load %struct.P*, %struct.P** %x.addr, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = call i1 @nish_main$arrow0(%struct.P* %18, i32 %19, %struct.nish_array* %cap.0)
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

define internal noundef align 4 %struct.P* @nish.find$$P$fn.16.nish_main$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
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
  %19 = call i1 @nish_main$arrow1(%struct.P* %18)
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

attributes #0 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
