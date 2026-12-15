%struct.Map$i32$res.i32.i32 = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" absent\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c";\00" }, align 8
@nish_int_hash_key = linkonce_odr global [2 x i64] zeroinitializer, align 8
@.str.5 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"Map: the system's entropy source failed\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.int.hash.seed, i8* null }]
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare i32 @getentropy(i8* noundef, i64 noundef)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #6

define internal void @nish.int.hash.seed() nounwind {
entry:
  %k = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %got = call i32 @getentropy(i8* bitcast ([2 x i64]* @nish_int_hash_key to i8*), i64 16)
  %failed = icmp ne i32 %got, 0
  br i1 %failed, label %fail, label %mark
fail:
  call void @nish_panic(i8* bitcast ({ i64, [40 x i8] }* @.str.5 to i8*))
  unreachable
mark:
  %r0 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %r0.s1 = lshr i64 %r0, 30
  %r0.x1 = xor i64 %r0, %r0.s1
  %r0.m1 = mul i64 %r0.x1, -4658895280553007687
  %r0.s2 = lshr i64 %r0.m1, 27
  %r0.x2 = xor i64 %r0.m1, %r0.s2
  %r0.m2 = mul i64 %r0.x2, -7723592293110705685
  %r0.s3 = lshr i64 %r0.m2, 31
  %r0.x3 = xor i64 %r0.m2, %r0.s3
  store i64 %r0.x3, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %r1 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %r1.s1 = lshr i64 %r1, 30
  %r1.x1 = xor i64 %r1, %r1.s1
  %r1.m1 = mul i64 %r1.x1, -4658895280553007687
  %r1.s2 = lshr i64 %r1.m1, 27
  %r1.x2 = xor i64 %r1.m1, %r1.s2
  %r1.m2 = mul i64 %r1.x2, -7723592293110705685
  %r1.s3 = lshr i64 %r1.m2, 31
  %r1.x3 = xor i64 %r1.m2, %r1.s3
  store i64 %r1.x3, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %w = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %set = or i64 %w, 1
  store i64 %set, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  br label %done
done:
  ret void
}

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

define internal { i1, i32, i32 } @check(i32 noundef %n) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %0 = srem i32 %n, 2
  %1 = icmp eq i32 %0, 0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %n, i32* %3, align 4
  br label %cond.end

cond.false:
  %4 = sub nsw i32 0, %n
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %4, i32* %6, align 4
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.i32.i32* [ %nish_result.i32.i32.obj, %cond.true ], [ %nish_result.i32.i32.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %7, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %7, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = insertvalue { i1, i32, i32 } %10, i32 %14, 1
  %16 = insertvalue { i1, i32, i32 } %15, i32 %12, 2
  ret { i1, i32, i32 } %16
}

define internal noundef nonnull align 8 i8* @show({ i1, i32, i32 } %r) #1 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = extractvalue { i1, i32, i32 } %r, 2
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %4, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %9 = load i32, i32* %8, align 4
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %10)
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %14)
  br label %cond.end

cond.end:
  %16 = phi i8* [ %11, %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define noundef i32 @nish_main() #1 {
entry:
  %m.addr = alloca %struct.Map$i32$res.i32.i32*, align 8
  %i.addr = alloca i32, align 4
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %hundred.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %eight.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.2 = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.3 = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.4 = alloca %struct.nish_result.i32.i32, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %walk.idx = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 56)
  %1 = bitcast i8* %0 to %struct.Map$i32$res.i32.i32*
  call void @nish.Map$i32$res.i32.i32.constructor(%struct.Map$i32$res.i32.i32* %1)
  store %struct.Map$i32$res.i32.i32* %1, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 6
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %5 = load i32, i32* %i.addr, align 4
  %6 = load i32, i32* %i.addr, align 4
  %7 = call { i1, i32, i32 } @check(i32 %6)
  %8 = extractvalue { i1, i32, i32 } %7, 0
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = extractvalue { i1, i32, i32 } %7, 1
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %10, i32* %11, align 4
  %12 = extractvalue { i1, i32, i32 } %7, 2
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %12, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %20 = load i32, i32* %19, align 4
  %21 = zext i32 %20 to i64
  %22 = select i1 %15, i64 %21, i64 %18
  %23 = shl i64 %22, 32
  %24 = zext i1 %15 to i64
  %25 = or i64 %23, %24
  %26 = call %struct.Map$i32$res.i32.i32* @nish.Map$i32$res.i32.i32.set(%struct.Map$i32$res.i32.i32* %4, i32 %5, i64 %25)
  br label %for.inc

for.inc:
  %27 = load i32, i32* %i.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %29 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %30 = call i1 @nish.Map$i32$res.i32.i32.delete(%struct.Map$i32$res.i32.i32* %29, i32 4)
  %31 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %32 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %31, i32 2)
  %33 = icmp sge i64 %32, 0
  br i1 %33, label %get.found, label %get.end

get.found:
  %34 = trunc i64 %32 to i32
  %35 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %31, i32 %34, i64 zeroinitializer)
  %36 = call i8* @nish_alloc_struct(i64 12)
  %37 = bitcast i8* %36 to %struct.nish_result.i32.i32*
  %38 = trunc i64 %35 to i1
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %37, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = lshr i64 %35, 32
  %41 = trunc i64 %40 to i32
  %42 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %37, i32 0, i32 1
  store i32 %41, i32* %42, align 4
  %43 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %37, i32 0, i32 2
  store i32 %41, i32* %43, align 4
  br label %get.end

get.end:
  %44 = phi %struct.nish_result.i32.i32* [ %37, %get.found ], [ null, %for.end ]
  %45 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %46 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %45, i32 4)
  %47 = icmp sge i64 %46, 0
  br i1 %47, label %get.found.1, label %get.end.1

get.found.1:
  %48 = trunc i64 %46 to i32
  %49 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %45, i32 %48, i64 zeroinitializer)
  %50 = call i8* @nish_alloc_struct(i64 12)
  %51 = bitcast i8* %50 to %struct.nish_result.i32.i32*
  %52 = trunc i64 %49 to i1
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %51, i32 0, i32 0
  store i1 %52, i1* %53, align 1
  %54 = lshr i64 %49, 32
  %55 = trunc i64 %54 to i32
  %56 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %51, i32 0, i32 1
  store i32 %55, i32* %56, align 4
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %51, i32 0, i32 2
  store i32 %55, i32* %57, align 4
  br label %get.end.1

get.end.1:
  %58 = phi %struct.nish_result.i32.i32* [ %51, %get.found.1 ], [ null, %get.end ]
  br i1 %33, label %land.rhs, label %land.end

land.rhs:
  %59 = xor i1 %47, true
  br label %land.end

land.end:
  %60 = phi i1 [ false, %get.end.1 ], [ %59, %land.rhs ]
  br i1 %60, label %if.then, label %if.end

if.then:
  %61 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  %63 = insertvalue { i1, i32, i32 } undef, i1 %62, 0
  %64 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 2
  %65 = load i32, i32* %64, align 4
  %66 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %44, i32 0, i32 1
  %67 = load i32, i32* %66, align 4
  %68 = insertvalue { i1, i32, i32 } %63, i32 %67, 1
  %69 = insertvalue { i1, i32, i32 } %68, i32 %65, 2
  %70 = call i64 @nish_arena_mark()
  %71 = call i8* @show({ i1, i32, i32 } %69)
  %72 = call i8* @nish_arena_keep(i64 %70, i8* %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*))
  call void @nish_print(i8* %73)
  br label %if.end

if.end:
  %74 = call { i1, i32, i32 } @check(i32 100)
  %75 = extractvalue { i1, i32, i32 } %74, 0
  %76 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %75, i1* %76, align 1
  %77 = extractvalue { i1, i32, i32 } %74, 1
  %78 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %77, i32* %78, align 4
  %79 = extractvalue { i1, i32, i32 } %74, 2
  %80 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %79, i32* %80, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %hundred.addr, align 8
  %81 = call { i1, i32, i32 } @check(i32 8)
  %82 = extractvalue { i1, i32, i32 } %81, 0
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 0
  store i1 %82, i1* %83, align 1
  %84 = extractvalue { i1, i32, i32 } %81, 1
  %85 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 1
  store i32 %84, i32* %85, align 4
  %86 = extractvalue { i1, i32, i32 } %81, 2
  %87 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 2
  store i32 %86, i32* %87, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, %struct.nish_result.i32.i32** %eight.addr, align 8
  %88 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %89 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %88, i32 3)
  %90 = icmp sge i64 %89, 0
  br i1 %90, label %nullish.value, label %nullish.default

nullish.value:
  %91 = trunc i64 %89 to i32
  %92 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %88, i32 %91, i64 zeroinitializer)
  %93 = call i8* @nish_alloc_struct(i64 12)
  %94 = bitcast i8* %93 to %struct.nish_result.i32.i32*
  %95 = trunc i64 %92 to i1
  %96 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 0
  store i1 %95, i1* %96, align 1
  %97 = lshr i64 %92, 32
  %98 = trunc i64 %97 to i32
  %99 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 1
  store i32 %98, i32* %99, align 4
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %94, i32 0, i32 2
  store i32 %98, i32* %100, align 4
  br label %nullish.end

nullish.default:
  %101 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %hundred.addr, align 8
  br label %nullish.end

nullish.end:
  %102 = phi %struct.nish_result.i32.i32* [ %94, %nullish.value ], [ %101, %nullish.default ]
  br i1 %90, label %set.found, label %set.insert

set.found:
  %103 = trunc i64 %89 to i32
  %104 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 0
  %105 = load i1, i1* %104, align 1
  %106 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 2
  %107 = load i32, i32* %106, align 4
  %108 = zext i32 %107 to i64
  %109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 1
  %110 = load i32, i32* %109, align 4
  %111 = zext i32 %110 to i64
  %112 = select i1 %105, i64 %111, i64 %108
  %113 = shl i64 %112, 32
  %114 = zext i1 %105 to i64
  %115 = or i64 %113, %114
  call void @nish.Map$i32$res.i32.i32.setValueAt(%struct.Map$i32$res.i32.i32* %88, i32 %103, i64 %115)
  br label %set.end

set.insert:
  %116 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 0
  %117 = load i1, i1* %116, align 1
  %118 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 2
  %119 = load i32, i32* %118, align 4
  %120 = zext i32 %119 to i64
  %121 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %102, i32 0, i32 1
  %122 = load i32, i32* %121, align 4
  %123 = zext i32 %122 to i64
  %124 = select i1 %117, i64 %123, i64 %120
  %125 = shl i64 %124, 32
  %126 = zext i1 %117 to i64
  %127 = or i64 %125, %126
  call void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* %88, i64 %89, i32 3, i64 %127)
  br label %set.end

set.end:
  %128 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %129 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %128, i32 7)
  %130 = icmp sge i64 %129, 0
  br i1 %130, label %nullish.value.1, label %nullish.default.1

nullish.value.1:
  %131 = trunc i64 %129 to i32
  %132 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %128, i32 %131, i64 zeroinitializer)
  %133 = call i8* @nish_alloc_struct(i64 12)
  %134 = bitcast i8* %133 to %struct.nish_result.i32.i32*
  %135 = trunc i64 %132 to i1
  %136 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %134, i32 0, i32 0
  store i1 %135, i1* %136, align 1
  %137 = lshr i64 %132, 32
  %138 = trunc i64 %137 to i32
  %139 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %134, i32 0, i32 1
  store i32 %138, i32* %139, align 4
  %140 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %134, i32 0, i32 2
  store i32 %138, i32* %140, align 4
  br label %nullish.end.1

nullish.default.1:
  %141 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %eight.addr, align 8
  br label %nullish.end.1

nullish.end.1:
  %142 = phi %struct.nish_result.i32.i32* [ %134, %nullish.value.1 ], [ %141, %nullish.default.1 ]
  br i1 %130, label %set.found.1, label %set.insert.1

set.found.1:
  %143 = trunc i64 %129 to i32
  %144 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 0
  %145 = load i1, i1* %144, align 1
  %146 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 2
  %147 = load i32, i32* %146, align 4
  %148 = zext i32 %147 to i64
  %149 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 1
  %150 = load i32, i32* %149, align 4
  %151 = zext i32 %150 to i64
  %152 = select i1 %145, i64 %151, i64 %148
  %153 = shl i64 %152, 32
  %154 = zext i1 %145 to i64
  %155 = or i64 %153, %154
  call void @nish.Map$i32$res.i32.i32.setValueAt(%struct.Map$i32$res.i32.i32* %128, i32 %143, i64 %155)
  br label %set.end.1

set.insert.1:
  %156 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 0
  %157 = load i1, i1* %156, align 1
  %158 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 2
  %159 = load i32, i32* %158, align 4
  %160 = zext i32 %159 to i64
  %161 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %142, i32 0, i32 1
  %162 = load i32, i32* %161, align 4
  %163 = zext i32 %162 to i64
  %164 = select i1 %157, i64 %163, i64 %160
  %165 = shl i64 %164, 32
  %166 = zext i1 %157 to i64
  %167 = or i64 %165, %166
  call void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* %128, i64 %129, i32 7, i64 %167)
  br label %set.end.1

set.end.1:
  %168 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %169 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %168, i32 0)
  %170 = icmp sge i64 %169, 0
  br i1 %170, label %if.then.1, label %if.end.1

if.then.1:
  %171 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %hundred.addr, align 8
  %172 = trunc i64 %169 to i32
  %173 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 0
  %174 = load i1, i1* %173, align 1
  %175 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 2
  %176 = load i32, i32* %175, align 4
  %177 = zext i32 %176 to i64
  %178 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %171, i32 0, i32 1
  %179 = load i32, i32* %178, align 4
  %180 = zext i32 %179 to i64
  %181 = select i1 %174, i64 %180, i64 %177
  %182 = shl i64 %181, 32
  %183 = zext i1 %174 to i64
  %184 = or i64 %182, %183
  call void @nish.Map$i32$res.i32.i32.setValueAt(%struct.Map$i32$res.i32.i32* %168, i32 %172, i64 %184)
  br label %if.end.1

if.end.1:
  %185 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %186 = call { i1, i32, i32 } @check(i32 10)
  %187 = extractvalue { i1, i32, i32 } %186, 0
  %188 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 0
  store i1 %187, i1* %188, align 1
  %189 = extractvalue { i1, i32, i32 } %186, 1
  %190 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 1
  store i32 %189, i32* %190, align 4
  %191 = extractvalue { i1, i32, i32 } %186, 2
  %192 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 2
  store i32 %191, i32* %192, align 4
  %193 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 0
  %194 = load i1, i1* %193, align 1
  %195 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 2
  %196 = load i32, i32* %195, align 4
  %197 = zext i32 %196 to i64
  %198 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 1
  %199 = load i32, i32* %198, align 4
  %200 = zext i32 %199 to i64
  %201 = select i1 %194, i64 %200, i64 %197
  %202 = shl i64 %201, 32
  %203 = zext i1 %194 to i64
  %204 = or i64 %202, %203
  %205 = call i8* @nish_alloc_struct(i64 12)
  %206 = bitcast i8* %205 to %struct.nish_result.i32.i32*
  %207 = trunc i64 %204 to i1
  %208 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 0
  store i1 %207, i1* %208, align 1
  %209 = lshr i64 %204, 32
  %210 = trunc i64 %209 to i32
  %211 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 1
  store i32 %210, i32* %211, align 4
  %212 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 2
  store i32 %210, i32* %212, align 4
  %213 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %185, i32 1)
  %214 = icmp sge i64 %213, 0
  br i1 %214, label %get.found.2, label %get.insert

get.found.2:
  %215 = trunc i64 %213 to i32
  %216 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %185, i32 %215, i64 zeroinitializer)
  %217 = call i8* @nish_alloc_struct(i64 12)
  %218 = bitcast i8* %217 to %struct.nish_result.i32.i32*
  %219 = trunc i64 %216 to i1
  %220 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %218, i32 0, i32 0
  store i1 %219, i1* %220, align 1
  %221 = lshr i64 %216, 32
  %222 = trunc i64 %221 to i32
  %223 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %218, i32 0, i32 1
  store i32 %222, i32* %223, align 4
  %224 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %218, i32 0, i32 2
  store i32 %222, i32* %224, align 4
  br label %get.end.2

get.insert:
  %225 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 0
  %226 = load i1, i1* %225, align 1
  %227 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 2
  %228 = load i32, i32* %227, align 4
  %229 = zext i32 %228 to i64
  %230 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %206, i32 0, i32 1
  %231 = load i32, i32* %230, align 4
  %232 = zext i32 %231 to i64
  %233 = select i1 %226, i64 %232, i64 %229
  %234 = shl i64 %233, 32
  %235 = zext i1 %226 to i64
  %236 = or i64 %234, %235
  call void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* %185, i64 %213, i32 1, i64 %236)
  br label %get.end.2

get.end.2:
  %237 = phi %struct.nish_result.i32.i32* [ %218, %get.found.2 ], [ %206, %get.insert ]
  %238 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %237, i32 0, i32 0
  %239 = load i1, i1* %238, align 1
  %240 = insertvalue { i1, i32, i32 } undef, i1 %239, 0
  %241 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %237, i32 0, i32 2
  %242 = load i32, i32* %241, align 4
  %243 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %237, i32 0, i32 1
  %244 = load i32, i32* %243, align 4
  %245 = insertvalue { i1, i32, i32 } %240, i32 %244, 1
  %246 = insertvalue { i1, i32, i32 } %245, i32 %242, 2
  %247 = call i64 @nish_arena_mark()
  %248 = call i8* @show({ i1, i32, i32 } %246)
  %249 = call i8* @nish_arena_keep(i64 %247, i8* %248)
  call void @nish_print(i8* %249)
  %250 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %251 = call { i1, i32, i32 } @check(i32 10)
  %252 = extractvalue { i1, i32, i32 } %251, 0
  %253 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 0
  store i1 %252, i1* %253, align 1
  %254 = extractvalue { i1, i32, i32 } %251, 1
  %255 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 1
  store i32 %254, i32* %255, align 4
  %256 = extractvalue { i1, i32, i32 } %251, 2
  %257 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 2
  store i32 %256, i32* %257, align 4
  %258 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 0
  %259 = load i1, i1* %258, align 1
  %260 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 2
  %261 = load i32, i32* %260, align 4
  %262 = zext i32 %261 to i64
  %263 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.4, i32 0, i32 1
  %264 = load i32, i32* %263, align 4
  %265 = zext i32 %264 to i64
  %266 = select i1 %259, i64 %265, i64 %262
  %267 = shl i64 %266, 32
  %268 = zext i1 %259 to i64
  %269 = or i64 %267, %268
  %270 = call i8* @nish_alloc_struct(i64 12)
  %271 = bitcast i8* %270 to %struct.nish_result.i32.i32*
  %272 = trunc i64 %269 to i1
  %273 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 0
  store i1 %272, i1* %273, align 1
  %274 = lshr i64 %269, 32
  %275 = trunc i64 %274 to i32
  %276 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 1
  store i32 %275, i32* %276, align 4
  %277 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 2
  store i32 %275, i32* %277, align 4
  %278 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %250, i32 9)
  %279 = icmp sge i64 %278, 0
  br i1 %279, label %get.found.3, label %get.insert.1

get.found.3:
  %280 = trunc i64 %278 to i32
  %281 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %250, i32 %280, i64 zeroinitializer)
  %282 = call i8* @nish_alloc_struct(i64 12)
  %283 = bitcast i8* %282 to %struct.nish_result.i32.i32*
  %284 = trunc i64 %281 to i1
  %285 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %283, i32 0, i32 0
  store i1 %284, i1* %285, align 1
  %286 = lshr i64 %281, 32
  %287 = trunc i64 %286 to i32
  %288 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %283, i32 0, i32 1
  store i32 %287, i32* %288, align 4
  %289 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %283, i32 0, i32 2
  store i32 %287, i32* %289, align 4
  br label %get.end.3

get.insert.1:
  %290 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 0
  %291 = load i1, i1* %290, align 1
  %292 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 2
  %293 = load i32, i32* %292, align 4
  %294 = zext i32 %293 to i64
  %295 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %271, i32 0, i32 1
  %296 = load i32, i32* %295, align 4
  %297 = zext i32 %296 to i64
  %298 = select i1 %291, i64 %297, i64 %294
  %299 = shl i64 %298, 32
  %300 = zext i1 %291 to i64
  %301 = or i64 %299, %300
  call void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* %250, i64 %278, i32 9, i64 %301)
  br label %get.end.3

get.end.3:
  %302 = phi %struct.nish_result.i32.i32* [ %283, %get.found.3 ], [ %271, %get.insert.1 ]
  %303 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %302, i32 0, i32 0
  %304 = load i1, i1* %303, align 1
  %305 = insertvalue { i1, i32, i32 } undef, i1 %304, 0
  %306 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %302, i32 0, i32 2
  %307 = load i32, i32* %306, align 4
  %308 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %302, i32 0, i32 1
  %309 = load i32, i32* %308, align 4
  %310 = insertvalue { i1, i32, i32 } %305, i32 %309, 1
  %311 = insertvalue { i1, i32, i32 } %310, i32 %307, 2
  %312 = call i64 @nish_arena_mark()
  %313 = call i8* @show({ i1, i32, i32 } %311)
  %314 = call i8* @nish_arena_keep(i64 %312, i8* %313)
  call void @nish_print(i8* %314)
  %315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %315, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %316 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %316, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %317 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %317, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %318 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  call void @nish.Map$i32$res.i32.i32.walkOpen(%struct.Map$i32$res.i32.i32* %318)
  %319 = call i32 @nish.Map$i32$res.i32.i32.walkNext(%struct.Map$i32$res.i32.i32* %318, i32 0)
  store i32 %319, i32* %walk.idx, align 4
  br label %walk.cond

walk.cond:
  %320 = load i32, i32* %walk.idx, align 4
  %321 = icmp sge i32 %320, 0
  br i1 %321, label %walk.body, label %walk.end

walk.body:
  %322 = call i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* %318, i32 %320, i64 zeroinitializer)
  %323 = call i8* @nish_alloc_struct(i64 12)
  %324 = bitcast i8* %323 to %struct.nish_result.i32.i32*
  %325 = trunc i64 %322 to i1
  %326 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %324, i32 0, i32 0
  store i1 %325, i1* %326, align 1
  %327 = lshr i64 %322, 32
  %328 = trunc i64 %327 to i32
  %329 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %324, i32 0, i32 1
  store i32 %328, i32* %329, align 4
  %330 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %324, i32 0, i32 2
  store i32 %328, i32* %330, align 4
  store %struct.nish_result.i32.i32* %324, %struct.nish_result.i32.i32** %r.addr, align 8
  %331 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %332 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %333 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %332, i32 0, i32 0
  %334 = load i1, i1* %333, align 1
  %335 = insertvalue { i1, i32, i32 } undef, i1 %334, 0
  %336 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %332, i32 0, i32 2
  %337 = load i32, i32* %336, align 4
  %338 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %332, i32 0, i32 1
  %339 = load i32, i32* %338, align 4
  %340 = insertvalue { i1, i32, i32 } %335, i32 %339, 1
  %341 = insertvalue { i1, i32, i32 } %340, i32 %337, 2
  %342 = call i64 @nish_arena_mark()
  %343 = call i8* @show({ i1, i32, i32 } %341)
  %344 = call i8* @nish_arena_keep(i64 %342, i8* %343)
  %345 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %331, i64 0, i32 0
  %346 = load i64, i64* %345, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %347 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %331, i64 0, i32 1
  %348 = load i64, i64* %347, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %349 = icmp eq i64 %346, %348
  br i1 %349, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %331, i64 8)
  br label %push.store

push.store:
  %350 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %331, i64 0, i32 2
  %351 = load i8*, i8** %350, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %352 = bitcast i8* %351 to i8**
  %353 = getelementptr inbounds i8*, i8** %352, i64 %346
  store i8* %344, i8** %353, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %354 = add i64 %346, 1
  store i64 %354, i64* %345, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %355 = trunc i64 %354 to i32
  br label %walk.inc

walk.inc:
  %356 = add i32 %320, 1
  %357 = call i32 @nish.Map$i32$res.i32.i32.walkNext(%struct.Map$i32$res.i32.i32* %318, i32 %356)
  store i32 %357, i32* %walk.idx, align 4
  br label %walk.cond

walk.end:
  call void @nish.Map$i32$res.i32.i32.walkClose(%struct.Map$i32$res.i32.i32* %318)
  %358 = load %struct.Map$i32$res.i32.i32*, %struct.Map$i32$res.i32.i32** %m.addr, align 8
  %359 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %358, i32 0, i32 0
  %360 = load i32, i32* %359, align 4, !tbaa !18
  %361 = call i8* @nish_str_from_i32(i32 %360)
  %362 = call i8* @nish_str_concat(i8* %361, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %363 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %364 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %363, i64 0, i32 0
  %365 = load i64, i64* %364, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %366 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*) to i64*
  %367 = load i64, i64* %366, align 8
  %368 = sub i64 %365, 1
  %369 = mul i64 %367, %368
  %370 = icmp eq i64 %365, 0
  %371 = select i1 %370, i64 0, i64 %369
  store i64 %371, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %372 = load i64, i64* %join.at, align 8
  %373 = icmp ult i64 %372, %365
  br i1 %373, label %join.sum.body, label %join.copy

join.sum.body:
  %374 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %363, i64 0, i32 2
  %375 = load i8*, i8** %374, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %376 = bitcast i8* %375 to i8**
  %377 = getelementptr inbounds i8*, i8** %376, i64 %372
  %378 = load i8*, i8** %377, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %379 = load i64, i64* %join.total, align 8
  %380 = bitcast i8* %378 to i64*
  %381 = load i64, i64* %380, align 8
  %382 = add i64 %379, %381
  store i64 %382, i64* %join.total, align 8
  %383 = add i64 %372, 1
  store i64 %383, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %384 = load i64, i64* %join.total, align 8
  %385 = icmp ugt i64 %384, 2147483647
  %386 = add i64 %384, 9
  %387 = select i1 %385, i64 4611686018427387904, i64 %386
  %388 = call i8* @nish_alloc_struct(i64 %387)
  %389 = bitcast i8* %388 to i64*
  store i64 %384, i64* %389, align 8
  %390 = getelementptr inbounds i8, i8* %388, i64 8
  store i8* %390, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %391 = load i64, i64* %join.at, align 8
  %392 = icmp ult i64 %391, %365
  br i1 %392, label %join.part, label %join.end

join.part:
  %393 = load i8*, i8** %join.p, align 8
  %394 = icmp eq i64 %391, 0
  %395 = select i1 %394, i64 0, i64 %367
  %396 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %393, i8* %396, i64 %395, i1 false)
  %397 = getelementptr inbounds i8, i8* %393, i64 %395
  %398 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %363, i64 0, i32 2
  %399 = load i8*, i8** %398, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %400 = bitcast i8* %399 to i8**
  %401 = getelementptr inbounds i8*, i8** %400, i64 %391
  %402 = load i8*, i8** %401, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %403 = bitcast i8* %402 to i64*
  %404 = load i64, i64* %403, align 8
  %405 = getelementptr inbounds i8, i8* %402, i64 8
  %406 = icmp eq i64 %404, 1
  br i1 %406, label %join.byte, label %join.bulk

join.byte:
  %407 = load i8, i8* %405, align 1
  store i8 %407, i8* %397, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %397, i8* %405, i64 %404, i1 false)
  br label %join.next

join.next:
  %408 = getelementptr inbounds i8, i8* %397, i64 %404
  store i8* %408, i8** %join.p, align 8
  %409 = add i64 %391, 1
  store i64 %409, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %410 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %410, align 1
  %411 = call i8* @nish_str_concat(i8* %362, i8* %388)
  call void @nish_print(i8* %411)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i32 @nish.homeBucket(i32 noundef %h, i32 noundef %mask) #2 {
entry:
  %0 = lshr i32 %h, 16
  %1 = xor i32 %h, %0
  %2 = and i32 %1, %mask
  ret i32 %2
}

define internal noundef i32 @nish.slotWord(i32 noundef %h, i32 noundef %mask, i32 noundef %index) #2 {
entry:
  %0 = xor i32 %mask, -1
  %1 = and i32 %h, %0
  %2 = add i32 %index, 1
  %3 = or i32 %1, %2
  ret i32 %3
}

define internal noundef i32 @nish.tombstone(i32 noundef %mask) #2 {
entry:
  %0 = add i32 %mask, 1
  ret i32 %0
}

define internal noundef i64 @nish.foundAt(i32 noundef %bucket, i32 noundef %index) #2 {
entry:
  %0 = sext i32 %bucket to i64
  %1 = shl i64 %0, 32
  %2 = sext i32 %index to i64
  %3 = or i64 %1, %2
  ret i64 %3
}

define internal noundef i64 @nish.absentAt(i32 noundef %bucket, i32 noundef %h) #2 {
entry:
  %0 = sext i32 %bucket to i64
  %1 = shl i64 %0, 32
  %2 = zext i32 %h to i64
  %3 = or i64 %1, %2
  %4 = xor i64 %3, -1
  ret i64 %4
}

define internal void @nish.fileEntry(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %mask, i32 noundef %h, i32 noundef %index) #1 {
entry:
  %word.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %0 = call i32 @nish.slotWord(i32 %h, i32 %mask, i32 %index)
  store i32 %0, i32* %word.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %1 = call i32 @nish.homeBucket(i32 %h, i32 %mask)
  store i32 %1, i32* %bucket.addr, align 4
  %2 = load i32, i32* %bucket.addr, align 4
  store i32 %2, i32* %b.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %7 = load i32, i32* %b.addr, align 4
  %8 = icmp sge i32 %7, 0
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %b.addr, align 4
  %10 = trunc i64 %4 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %while.cond ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %b.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %6 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %14
  %17 = load i32, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load i32, i32* %b.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %word.addr, align 4
  %22 = bitcast i8* %6 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %20
  store i32 %21, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  ret void

if.end:
  %24 = load i32, i32* %bucket.addr, align 4
  %25 = add i32 %24, 1
  %26 = load i32, i32* %low.addr, align 4
  %27 = and i32 %25, %26
  store i32 %27, i32* %bucket.addr, align 4
  %28 = load i32, i32* %bucket.addr, align 4
  store i32 %28, i32* %b.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactHashes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %5 = load i32, i32* %from.addr, align 4
  %6 = load i32, i32* %used.addr, align 4
  %7 = icmp slt i32 %5, %6
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %from.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %4 to i32*
  %11 = getelementptr inbounds i32, i32* %10, i64 %9
  %12 = load i32, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  store i32 %12, i32* %h.addr, align 4
  %13 = load i32, i32* %h.addr, align 4
  %14 = icmp ne i32 %13, 0
  br i1 %14, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %15 = load i32, i32* %to.addr, align 4
  %16 = icmp sge i32 %15, 0
  br label %land.end.1

land.end.1:
  %17 = phi i1 [ false, %for.body ], [ %16, %land.rhs.1 ]
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %to.addr, align 4
  %19 = load i32, i32* %used.addr, align 4
  %20 = icmp slt i32 %18, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %land.end.1 ], [ %20, %land.rhs ]
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load i32, i32* %to.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = load i32, i32* %h.addr, align 4
  %25 = bitcast i8* %4 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %23
  store i32 %24, i32* %26, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %27 = load i32, i32* %to.addr, align 4
  %28 = add nsw i32 %27, 1
  store i32 %28, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %29 = load i32, i32* %from.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = trunc i64 %32 to i32
  %34 = load i32, i32* %to.addr, align 4
  %35 = icmp sgt i32 %33, %34
  br i1 %35, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = trunc i64 %37 to i32
  %39 = icmp sgt i32 %38, 0
  br label %land.end.2

land.end.2:
  %40 = phi i1 [ false, %while.cond ], [ %39, %land.rhs.2 ]
  br i1 %40, label %while.body, label %while.end

while.body:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = sub i64 %42, 1
  store i64 %43, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %while.cond

while.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.rebuiltSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %slots, i32 noundef %live, i32 noundef %used) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = sext i32 %live to i64
  %1 = mul nsw i64 %0, 2
  %2 = sext i32 %used to i64
  %3 = icmp slt i64 %1, %2
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish.clearSlots(%struct.nish_array* %slots)
  ret %struct.nish_array* %slots

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  store i32 %6, i32* %n.addr, align 4
  %7 = load i32, i32* %n.addr, align 4
  %8 = icmp sge i32 %7, 0
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %9, 32768
  br label %land.end

land.end:
  %11 = phi i1 [ false, %if.end ], [ %10, %land.rhs ]
  br i1 %11, label %if.then.1, label %if.end.1

if.then.1:
  %12 = load i32, i32* %n.addr, align 4
  %13 = mul nsw i32 %12, 2
  %14 = trunc i32 %13 to i16
  %15 = zext i16 %14 to i64
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 %15, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 %15, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = mul i64 %15, 4
  %21 = call i8* @nish_alloc_struct(i64 %20)
  call void @llvm.memset.p0i8.i64(i8* align 8 %21, i8 0, i64 %20, i1 false), !alias.scope !4, !noalias !3
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  ret %struct.nish_array* %17

if.end.1:
  call void @nish.widenSlots(%struct.nish_array* %slots, i32 2)
  call void @nish.clearSlots(%struct.nish_array* %slots)
  ret %struct.nish_array* %slots
}

define internal void @nish.widenSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %times) #0 {
entry:
  %n.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 1, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %k.addr, align 4
  %4 = icmp slt i32 %3, %times
  br i1 %4, label %for.body, label %for.end

for.body:
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %5 = load i32, i32* %i.addr, align 4
  %6 = load i32, i32* %n.addr, align 4
  %7 = icmp slt i32 %5, %6
  br i1 %7, label %for.body.1, label %for.end.1

for.body.1:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %slots, i64 4)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %9
  store i32 0, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc.1

for.inc.1:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %k.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.refile(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %mask.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %h.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = sub nsw i32 %2, 1
  store i32 %3, i32* %mask.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = trunc i64 %5 to i32
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = bitcast i8* %7 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %12
  %15 = load i32, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  store i32 %15, i32* %h.addr, align 4
  %16 = load i32, i32* %h.addr, align 4
  %17 = icmp ne i32 %16, 0
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load i32, i32* %mask.addr, align 4
  %19 = load i32, i32* %h.addr, align 4
  %20 = load i32, i32* %i.addr, align 4
  call void @nish.fileEntry(%struct.nish_array* %slots, i32 %18, i32 %19, i32 %20)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.killEntry(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hashes, i64 noundef %found) #0 {
entry:
  %at.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %0 = trunc i64 %found to i32
  store i32 %0, i32* %at.addr, align 4
  %1 = ashr i64 %found, 32
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %bucket.addr, align 4
  %3 = load i32, i32* %bucket.addr, align 4
  %4 = icmp sge i32 %3, 0
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load i32, i32* %bucket.addr, align 4
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %5, %8
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load i32, i32* %bucket.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = call i32 @nish.tombstone(i32 %mask)
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %12
  store i32 %13, i32* %17, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end

if.end:
  %18 = load i32, i32* %at.addr, align 4
  %19 = icmp sge i32 %18, 0
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load i32, i32* %at.addr, align 4
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = trunc i64 %22 to i32
  %24 = icmp slt i32 %20, %23
  br label %land.end.1

land.end.1:
  %25 = phi i1 [ false, %if.end ], [ %24, %land.rhs.1 ]
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load i32, i32* %at.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %30 = bitcast i8* %29 to i32*
  %31 = getelementptr inbounds i32, i32* %30, i64 %27
  store i32 0, i32* %31, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.clearSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = trunc i64 %1 to i32
  %6 = icmp slt i32 %4, %5
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %i.addr, align 4
  %8 = sext i32 %7 to i64
  %9 = bitcast i8* %3 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %8
  store i32 0, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %for.inc

for.inc:
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef i32 @nish.nextLive(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, i32 noundef %from) #3 {
entry:
  %i.addr = alloca i32, align 4
  store i32 %from, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp sge i32 %4, 0
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i64 %1 to i32
  %8 = icmp slt i32 %6, %7
  br label %land.end

land.end:
  %9 = phi i1 [ false, %for.cond ], [ %8, %land.rhs ]
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %3 to i32*
  %13 = getelementptr inbounds i32, i32* %12, i64 %11
  %14 = load i32, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %15 = icmp ne i32 %14, 0
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = load i32, i32* %i.addr, align 4
  ret i32 %16

if.end:
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i32 -1
}

define internal noundef zeroext i1 @nish.fileAppended(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots, i32 noundef %mask, i32 noundef %bucket, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hashes) #0 {
entry:
  %used.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  store i32 %5, i32* %size.addr, align 4
  %6 = load i32, i32* %used.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = mul nsw i64 %7, 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = mul nsw i64 %10, 3
  %12 = icmp sgt i64 %8, %11
  br i1 %12, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %13 = icmp slt i32 %bucket, 0
  br label %lor.end.1

lor.end.1:
  %14 = phi i1 [ true, %entry ], [ %13, %lor.rhs.1 ]
  br i1 %14, label %lor.end, label %lor.rhs

lor.rhs:
  %15 = load i32, i32* %size.addr, align 4
  %16 = icmp sge i32 %bucket, %15
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %lor.end.1 ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %18 = load i32, i32* %used.addr, align 4
  %19 = icmp sgt i32 %18, 0
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = sext i32 %bucket to i64
  %21 = load i32, i32* %used.addr, align 4
  %22 = sub nsw i32 %21, 1
  %23 = sext i32 %22 to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %23
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %29 = load i32, i32* %used.addr, align 4
  %30 = sub nsw i32 %29, 1
  %31 = call i32 @nish.slotWord(i32 %28, i32 %mask, i32 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %20
  store i32 %31, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %if.end.1

if.end.1:
  ret i1 true
}

define internal void @nish.Map$i32$res.i32.i32.constructor(%struct.Map$i32$res.i32.i32* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !18
  %1 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !21
  %2 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !22
  %3 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !23
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !4, !noalias !3
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !24
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %17 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !25
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !26
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %29 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !27
  ret void
}

define internal noundef i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24, !nonnull !28, !dereferenceable !29, !align !30
  %2 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !21
  %4 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  %6 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !25, !nonnull !28, !dereferenceable !29, !align !30
  %8 = call i64 @nish.probeTable$i32(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, i32 %key)
  ret i64 %8
}

define internal noundef nonnull align 8 dereferenceable(56) %struct.Map$i32$res.i32.i32* @nish.Map$i32$res.i32.i32.set(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) %this, i32 noundef %key, i64 noundef %value) #1 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %found.addr = alloca i64, align 8
  %0 = trunc i64 %value to i1
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = lshr i64 %value, 32
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %3, i32* %5, align 4
  %6 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %this, i32 %key)
  store i64 %6, i64* %found.addr, align 8
  %7 = load i64, i64* %found.addr, align 8
  %8 = icmp sge i64 %7, 0
  br i1 %8, label %if.then, label %if.else

if.then:
  %9 = load i64, i64* %found.addr, align 8
  %10 = trunc i64 %9 to i32
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = select i1 %12, i64 %18, i64 %15
  %20 = shl i64 %19, 32
  %21 = zext i1 %12 to i64
  %22 = or i64 %20, %21
  call void @nish.Map$i32$res.i32.i32.setValueAt(%struct.Map$i32$res.i32.i32* %this, i32 %10, i64 %22)
  br label %if.end

if.else:
  %23 = load i64, i64* %found.addr, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  %26 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %27 = load i32, i32* %26, align 4
  %28 = zext i32 %27 to i64
  %29 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %30 = load i32, i32* %29, align 4
  %31 = zext i32 %30 to i64
  %32 = select i1 %25, i64 %31, i64 %28
  %33 = shl i64 %32, 32
  %34 = zext i1 %25 to i64
  %35 = or i64 %33, %34
  call void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* %this, i64 %23, i32 %key, i64 %35)
  br label %if.end

if.end:
  ret %struct.Map$i32$res.i32.i32* %this
}

define internal noundef zeroext i1 @nish.Map$i32$res.i32.i32.delete(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this, i32 noundef %key) #1 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Map$i32$res.i32.i32.probe(%struct.Map$i32$res.i32.i32* %this, i32 %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp slt i64 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %3 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  %4 = load %struct.nish_array*, %struct.nish_array** %3, align 8, !tbaa !24, !nonnull !28, !dereferenceable !29, !align !30
  %5 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 2
  %6 = load i32, i32* %5, align 4, !tbaa !21
  %7 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %8 = load %struct.nish_array*, %struct.nish_array** %7, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  %9 = load i64, i64* %found.addr, align 8
  call void @nish.killEntry(%struct.nish_array* %4, i32 %6, %struct.nish_array* %8, i64 %9)
  call void @nish.Map$i32$res.i32.i32.dropOne(%struct.Map$i32$res.i32.i32* %this)
  ret i1 true
}

define internal void @nish.Map$i32$res.i32.i32.walkOpen(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !23
  %2 = add i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !23
  ret void
}

define internal noundef i32 @nish.Map$i32$res.i32.i32.walkNext(%struct.Map$i32$res.i32.i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %from) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  %2 = call i32 @nish.nextLive(%struct.nish_array* %1, i32 %from)
  ret i32 %2
}

define internal void @nish.Map$i32$res.i32.i32.walkClose(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !23
  %2 = sub i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !23
  ret void
}

define internal noundef i64 @nish.Map$i32$res.i32.i32.valueAt(%struct.Map$i32$res.i32.i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, i64 noundef %none) #4 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %0 = trunc i64 %none to i1
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = lshr i64 %none, 32
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %3, i32* %5, align 4
  %6 = icmp sge i32 %index, 0
  br i1 %6, label %land.rhs, label %land.end

land.rhs:
  %7 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %8 = load %struct.nish_array*, %struct.nish_array** %7, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = trunc i64 %10 to i32
  %12 = icmp slt i32 %index, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %entry ], [ %12, %land.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %16 = sext i32 %index to i64
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %19 = bitcast i8* %18 to %struct.nish_result.i32.i32**
  %20 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %19, i64 %16
  %21 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %20, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %21, i32 0, i32 2
  %25 = load i32, i32* %24, align 4
  %26 = zext i32 %25 to i64
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %21, i32 0, i32 1
  %28 = load i32, i32* %27, align 4
  %29 = zext i32 %28 to i64
  %30 = select i1 %23, i64 %29, i64 %26
  %31 = shl i64 %30, 32
  %32 = zext i1 %23 to i64
  %33 = or i64 %31, %32
  ret i64 %33

if.end:
  %34 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %35 = load i1, i1* %34, align 1
  %36 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  %37 = load i32, i32* %36, align 4
  %38 = zext i32 %37 to i64
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  %41 = zext i32 %40 to i64
  %42 = select i1 %35, i64 %41, i64 %38
  %43 = shl i64 %42, 32
  %44 = zext i1 %35 to i64
  %45 = or i64 %43, %44
  ret i64 %45
}

define internal void @nish.Map$i32$res.i32.i32.setValueAt(%struct.Map$i32$res.i32.i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, i64 noundef %value) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 12)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.i32*
  %2 = trunc i64 %value to i1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = lshr i64 %value, 32
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 2
  store i32 %5, i32* %7, align 4
  %8 = icmp sge i32 %index, 0
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = icmp slt i32 %index, %13
  br label %land.end

land.end:
  %15 = phi i1 [ false, %entry ], [ %14, %land.rhs ]
  br i1 %15, label %if.then, label %if.end

if.then:
  %16 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %18 = sext i32 %index to i64
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %20 to %struct.nish_result.i32.i32**
  %22 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %21, i64 %18
  store %struct.nish_result.i32.i32* %1, %struct.nish_result.i32.i32** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$i32$res.i32.i32.insertAt(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this, i64 noundef %absent, i32 noundef %key, i64 noundef %value) #1 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 12)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.i32*
  %2 = trunc i64 %value to i1
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = lshr i64 %value, 32
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %1, i32 0, i32 2
  store i32 %5, i32* %7, align 4
  %8 = sub nsw i64 -1, %absent
  store i64 %8, i64* %packed.addr, align 8
  %9 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 4
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !25, !nonnull !28, !dereferenceable !29, !align !30
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 4)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to i32*
  %19 = getelementptr inbounds i32, i32* %18, i64 %12
  store i32 %key, i32* %19, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  %22 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store.1

push.store.1:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %31 = bitcast i8* %30 to %struct.nish_result.i32.i32**
  %32 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %31, i64 %25
  store %struct.nish_result.i32.i32* %1, %struct.nish_result.i32.i32** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = trunc i64 %33 to i32
  %35 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %36 = load %struct.nish_array*, %struct.nish_array** %35, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  %37 = load i64, i64* %packed.addr, align 8
  %38 = trunc i64 %37 to i32
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = icmp eq i64 %40, %42
  br i1 %43, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %36, i64 4)
  br label %push.store.2

push.store.2:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %40
  store i32 %38, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %48 = add i64 %40, 1
  store i64 %48, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = trunc i64 %48 to i32
  call void @nish.Map$i32$res.i32.i32.addOne(%struct.Map$i32$res.i32.i32* %this)
  %50 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  %51 = load %struct.nish_array*, %struct.nish_array** %50, align 8, !tbaa !24, !nonnull !28, !dereferenceable !29, !align !30
  %52 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 2
  %53 = load i32, i32* %52, align 4, !tbaa !21
  %54 = load i64, i64* %packed.addr, align 8
  %55 = ashr i64 %54, 32
  %56 = trunc i64 %55 to i32
  %57 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %58 = load %struct.nish_array*, %struct.nish_array** %57, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  %59 = call i1 @nish.fileAppended(%struct.nish_array* %51, i32 %53, i32 %56, %struct.nish_array* %58)
  %60 = xor i1 %59, true
  br i1 %60, label %if.then, label %if.end

if.then:
  call void @nish.Map$i32$res.i32.i32.rebuild(%struct.Map$i32$res.i32.i32* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$i32$res.i32.i32.addOne(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !22
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !22
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !18
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !18
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$i32$res.i32.i32.dropOne(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !22
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp sgt i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = sub nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !22
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !18
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp sgt i32 %9, 0
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = sub nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !18
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$i32$res.i32.i32.rebuild(%struct.Map$i32$res.i32.i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #1 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !25, !nonnull !28, !dereferenceable !29, !align !30
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 7
  %6 = load i32, i32* %5, align 4, !tbaa !23
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !24, !nonnull !28, !dereferenceable !29, !align !30
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !22
  br label %cond.end

cond.end:
  %14 = phi i32 [ %11, %cond.true ], [ %13, %cond.false ]
  %15 = load i32, i32* %used.addr, align 4
  %16 = call %struct.nish_array* @nish.rebuiltSlots(%struct.nish_array* %9, i32 %14, i32 %15)
  store %struct.nish_array* %16, %struct.nish_array** %slots.addr, align 8
  %17 = load i1, i1* %walking.addr, align 1
  %18 = xor i1 %17, true
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !22
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !25, !nonnull !28, !dereferenceable !29, !align !30
  %26 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  call void @nish.compactEntries$i32(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !26, !nonnull !28, !dereferenceable !29, !align !30
  %30 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  call void @nish.compactEntries$res.i32.i32(%struct.nish_array* %29, %struct.nish_array* %31)
  %32 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  call void @nish.compactHashes(%struct.nish_array* %33)
  br label %if.end

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %35 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 1
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8, !tbaa !24
  %36 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = trunc i64 %38 to i32
  %40 = sub nsw i32 %39, 1
  %41 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 2
  store i32 %40, i32* %41, align 4, !tbaa !21
  %42 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %43 = getelementptr inbounds %struct.Map$i32$res.i32.i32, %struct.Map$i32$res.i32.i32* %this, i32 0, i32 6
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !27, !nonnull !28, !dereferenceable !29, !align !30
  call void @nish.refile(%struct.nish_array* %42, %struct.nish_array* %44)
  ret void
}

define internal noundef i64 @nish.probeTable$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %keys, i32 noundef %key) #3 {
entry:
  %h.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %fingerprint.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %word.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = zext i32 %key to i64
  %1 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 0), align 8
  %2 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_int_hash_key, i64 0, i64 1), align 8
  %3 = mul i64 %0, %1
  %4 = add i64 %3, %2
  %5 = lshr i64 %4, 32
  %6 = trunc i64 %5 to i32
  %7 = icmp eq i32 %6, 0
  %8 = select i1 %7, i32 1, i32 %6
  store i32 %8, i32* %h.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %9 = load i32, i32* %h.addr, align 4
  %10 = load i32, i32* %low.addr, align 4
  %11 = xor i32 %10, -1
  %12 = and i32 %9, %11
  store i32 %12, i32* %fingerprint.addr, align 4
  %13 = load i32, i32* %h.addr, align 4
  %14 = call i32 @nish.homeBucket(i32 %13, i32 %mask)
  store i32 %14, i32* %bucket.addr, align 4
  %15 = load i32, i32* %bucket.addr, align 4
  store i32 %15, i32* %b.addr, align 4
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %while.cond

while.cond:
  %28 = load i32, i32* %b.addr, align 4
  %29 = icmp sge i32 %28, 0
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load i32, i32* %b.addr, align 4
  %31 = trunc i64 %17 to i32
  %32 = icmp slt i32 %30, %31
  br label %land.end

land.end:
  %33 = phi i1 [ false, %while.cond ], [ %32, %land.rhs ]
  br i1 %33, label %while.body, label %while.end

while.body:
  %34 = load i32, i32* %b.addr, align 4
  %35 = sext i32 %34 to i64
  %36 = bitcast i8* %19 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %35
  %38 = load i32, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  store i32 %38, i32* %word.addr, align 4
  %39 = load i32, i32* %word.addr, align 4
  %40 = icmp eq i32 %39, 0
  br i1 %40, label %if.then, label %if.end

if.then:
  %41 = load i32, i32* %b.addr, align 4
  %42 = load i32, i32* %h.addr, align 4
  %43 = tail call i64 @nish.absentAt(i32 %41, i32 %42)
  ret i64 %43

if.end:
  %44 = load i32, i32* %word.addr, align 4
  %45 = load i32, i32* %low.addr, align 4
  %46 = xor i32 %45, -1
  %47 = and i32 %44, %46
  %48 = load i32, i32* %fingerprint.addr, align 4
  %49 = icmp eq i32 %47, %48
  br i1 %49, label %if.then.1, label %if.end.1

if.then.1:
  %50 = load i32, i32* %word.addr, align 4
  %51 = load i32, i32* %low.addr, align 4
  %52 = and i32 %50, %51
  %53 = sub i32 %52, 1
  store i32 %53, i32* %at.addr, align 4
  %54 = load i32, i32* %at.addr, align 4
  %55 = icmp sge i32 %54, 0
  br i1 %55, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %56 = load i32, i32* %at.addr, align 4
  %57 = trunc i64 %21 to i32
  %58 = icmp slt i32 %56, %57
  br label %land.end.4

land.end.4:
  %59 = phi i1 [ false, %if.then.1 ], [ %58, %land.rhs.4 ]
  br i1 %59, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %60 = load i32, i32* %at.addr, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %23 to i32*
  %63 = getelementptr inbounds i32, i32* %62, i64 %61
  %64 = load i32, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %65 = load i32, i32* %h.addr, align 4
  %66 = icmp eq i32 %64, %65
  br label %land.end.3

land.end.3:
  %67 = phi i1 [ false, %land.end.4 ], [ %66, %land.rhs.3 ]
  br i1 %67, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %68 = load i32, i32* %at.addr, align 4
  %69 = trunc i64 %25 to i32
  %70 = icmp slt i32 %68, %69
  br label %land.end.2

land.end.2:
  %71 = phi i1 [ false, %land.end.3 ], [ %70, %land.rhs.2 ]
  br i1 %71, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %72 = load i32, i32* %at.addr, align 4
  %73 = sext i32 %72 to i64
  %74 = bitcast i8* %27 to i32*
  %75 = getelementptr inbounds i32, i32* %74, i64 %73
  %76 = load i32, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %77 = icmp eq i32 %76, %key
  br label %land.end.1

land.end.1:
  %78 = phi i1 [ false, %land.end.2 ], [ %77, %land.rhs.1 ]
  br i1 %78, label %if.then.2, label %if.end.2

if.then.2:
  %79 = load i32, i32* %b.addr, align 4
  %80 = load i32, i32* %at.addr, align 4
  %81 = tail call i64 @nish.foundAt(i32 %79, i32 %80)
  ret i64 %81

if.end.2:
  br label %if.end.1

if.end.1:
  %82 = load i32, i32* %bucket.addr, align 4
  %83 = add i32 %82, 1
  %84 = load i32, i32* %low.addr, align 4
  %85 = and i32 %83, %84
  store i32 %85, i32* %bucket.addr, align 4
  %86 = load i32, i32* %bucket.addr, align 4
  store i32 %86, i32* %b.addr, align 4
  br label %while.cond

while.end:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = trunc i64 %88 to i32
  %90 = load i32, i32* %h.addr, align 4
  %91 = tail call i64 @nish.absentAt(i32 %89, i32 %90)
  ret i64 %91
}

define internal void @nish.compactEntries$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %11 = load i32, i32* %from.addr, align 4
  %12 = load i32, i32* %used.addr, align 4
  %13 = icmp slt i32 %11, %12
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %from.addr, align 4
  %15 = trunc i64 %4 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %from.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %6 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %19
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %24 = load i32, i32* %to.addr, align 4
  %25 = icmp sge i32 %24, 0
  br label %land.end.3

land.end.3:
  %26 = phi i1 [ false, %for.body ], [ %25, %land.rhs.3 ]
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = load i32, i32* %to.addr, align 4
  %28 = load i32, i32* %used.addr, align 4
  %29 = icmp slt i32 %27, %28
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %land.end.3 ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %from.addr, align 4
  %32 = trunc i64 %8 to i32
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end.2 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load i32, i32* %to.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = load i32, i32* %from.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = bitcast i8* %10 to i32*
  %40 = getelementptr inbounds i32, i32* %39, i64 %38
  %41 = load i32, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %42 = bitcast i8* %10 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 %36
  store i32 %41, i32* %43, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %44 = load i32, i32* %to.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %46 = load i32, i32* %from.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %60
  %65 = load i32, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactEntries$res.i32.i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %11 = load i32, i32* %from.addr, align 4
  %12 = load i32, i32* %used.addr, align 4
  %13 = icmp slt i32 %11, %12
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %from.addr, align 4
  %15 = trunc i64 %4 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %from.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %6 to i32*
  %21 = getelementptr inbounds i32, i32* %20, i64 %19
  %22 = load i32, i32* %21, align 4, !alias.scope !4, !noalias !3, !tbaa !20
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %24 = load i32, i32* %to.addr, align 4
  %25 = icmp sge i32 %24, 0
  br label %land.end.3

land.end.3:
  %26 = phi i1 [ false, %for.body ], [ %25, %land.rhs.3 ]
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = load i32, i32* %to.addr, align 4
  %28 = load i32, i32* %used.addr, align 4
  %29 = icmp slt i32 %27, %28
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %land.end.3 ], [ %29, %land.rhs.2 ]
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %from.addr, align 4
  %32 = trunc i64 %8 to i32
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %land.end.2 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %if.then, label %if.end

if.then:
  %35 = load i32, i32* %to.addr, align 4
  %36 = sext i32 %35 to i64
  %37 = load i32, i32* %from.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = bitcast i8* %10 to %struct.nish_result.i32.i32**
  %40 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %39, i64 %38
  %41 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %42 = bitcast i8* %10 to %struct.nish_result.i32.i32**
  %43 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %42, i64 %36
  store %struct.nish_result.i32.i32* %41, %struct.nish_result.i32.i32** %43, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %44 = load i32, i32* %to.addr, align 4
  %45 = add nsw i32 %44, 1
  store i32 %45, i32* %to.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %46 = load i32, i32* %from.addr, align 4
  %47 = add nsw i32 %46, 1
  store i32 %47, i32* %from.addr, align 4
  br label %for.cond

for.end:
  br label %while.cond

while.cond:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to %struct.nish_result.i32.i32**
  %64 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %63, i64 %60
  %65 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %64, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  br label %while.cond

while.end:
  ret void
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!31, !32, !33, !34, !35}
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
!15 = !{!"i32", !6, i64 0}
!16 = !{!"ptr", !6, i64 0}
!17 = !{!"Map$i32$res.i32.i32", !15, i64 0, !16, i64 8, !15, i64 16, !15, i64 20, !16, i64 24, !16, i64 32, !16, i64 40, !15, i64 48}
!18 = !{!17, !15, i64 0}
!19 = !{!"element i32", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{!17, !15, i64 16}
!22 = !{!17, !15, i64 20}
!23 = !{!17, !15, i64 48}
!24 = !{!17, !16, i64 8}
!25 = !{!17, !16, i64 24}
!26 = !{!17, !16, i64 32}
!27 = !{!17, !16, i64 40}
!28 = !{}
!29 = !{i64 24}
!30 = !{i64 8}
!31 = !{i32 8, !"cf-protection-branch", i32 1}
!32 = !{i32 8, !"cf-protection-return", i32 1}
!33 = !{i32 8, !"branch-target-enforcement", i32 1}
!34 = !{i32 8, !"sign-return-address", i32 1}
!35 = !{i32 4, !"probe-stack", !"inline-asm"}
