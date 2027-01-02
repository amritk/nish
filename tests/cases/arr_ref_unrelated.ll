%struct.P = type { i32 }
%struct.Box = type { %struct.nish_array* }
%struct.Key = type { %struct.nish_array* }
%struct.Bad = type { i8*, i8*, %struct.Error*, %struct.nish_array* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.Map$$Key$$Key = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Set$$Key = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Map$str$arr.$P = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Map$$Key$i32 = type { i32, %struct.nish_array*, i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Failure$en$Code = type { i8*, i8*, %struct.Error*, i8*, i8*, i8*, %struct.nish_array*, double, i1, i1, i32 }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.$P.str = type { i1, %struct.nish_array*, i8* }
%struct.nish_result.i32.arr.$P = type { i1, i32, %struct.nish_array* }
%struct.nish_result.arr.$P.$Failure$en$Code = type { i1, %struct.nish_array*, %struct.Failure$en$Code* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.Bad = linkonce_odr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"Bad\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"bad\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"left\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/arr_ref_unrelated.ts:229:16\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"right\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/arr_ref_unrelated.ts:230:17\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/arr_ref_unrelated.ts:245:38\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"tests/cases/arr_ref_unrelated.ts:246:19\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"k\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"v\00" }, align 8
@nish_hash_key = external global [2 x i64], align 8
@.str.14 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"Map: the system's entropy source failed\00" }, align 8
@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.hash.seed, i8* null }]
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@.errname.std.Failure = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"Failure\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"LOAD\00" }, align 8
@.enumstr.Code = private unnamed_addr constant [1 x i8*] [i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*)], align 8
@.errcode.Code = linkonce_odr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"Code\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare i32 @getentropy(i8* noundef, i64 noundef)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #6
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #7
declare void @nish_panic_index(i64 noundef, i64 noundef) #7
declare extern_weak void @nish_panic_overflow(i32 noundef) #7
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2

define internal void @nish.hash.seed() nounwind {
entry:
  %k = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %filled = icmp ne i64 %k, 0
  br i1 %filled, label %done, label %fill
fill:
  %got = call i32 @getentropy(i8* bitcast ([2 x i64]* @nish_hash_key to i8*), i64 16)
  %failed = icmp ne i32 %got, 0
  br i1 %failed, label %fail, label %mark
fail:
  call void @nish_panic(i8* bitcast ({ i64, [40 x i8] }* @.str.14 to i8*))
  unreachable
mark:
  %w = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %set = or i64 %w, 1
  store i64 %set, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  br label %done
done:
  ret void
}

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal void @Key.constructor(%struct.Key* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %ps) #0 {
entry:
  %0 = getelementptr inbounds %struct.Key, %struct.Key* %this, i32 0, i32 0
  store %struct.nish_array* %ps, %struct.nish_array** %0, align 8, !tbaa !4
  ret void
}

define internal void @Bad.constructor(%struct.Bad* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %ps) #0 {
entry:
  %0 = getelementptr inbounds %struct.Bad, %struct.Bad* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [4 x i8] }* @.errname.Bad to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Bad, %struct.Bad* %this, i32 0, i32 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8** %1, align 8
  %2 = getelementptr inbounds %struct.Bad, %struct.Bad* %this, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %2, align 8
  %3 = getelementptr inbounds %struct.Bad, %struct.Bad* %this, i32 0, i32 3
  store %struct.nish_array* %ps, %struct.nish_array** %3, align 8
  ret void
}

define internal noundef i32 @locals() #1 {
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
  store i64 1, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %25 = load i64, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %26 = icmp eq i64 %23, %25
  br i1 %26, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 4)
  br label %push.store

push.store:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = bitcast i8* %28 to %struct.P*
  %30 = getelementptr inbounds %struct.P, %struct.P* %29, i64 %23
  %31 = bitcast %struct.P* %30 to i8*
  %32 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %31, i8* align 4 %32, i64 4, i1 false), !alias.scope !9, !noalias !8
  %33 = add i64 %23, 1
  store i64 %33, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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

define internal noundef i32 @shadowed() #1 {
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
  store i64 1, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to %struct.P*
  %25 = getelementptr inbounds %struct.P, %struct.P* %24, i64 %18
  %26 = bitcast %struct.P* %25 to i8*
  %27 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %26, i8* align 4 %27, i64 4, i1 false), !alias.scope !9, !noalias !8
  %28 = add i64 %18, 1
  store i64 %28, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = trunc i64 %28 to i32
  br label %if.end

if.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %35 to %struct.P*
  %37 = getelementptr inbounds %struct.P, %struct.P* %36, i64 0
  store %struct.P* %37, %struct.P** %r.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = trunc i64 %40 to i32
  %42 = icmp sgt i32 %41, 0
  br i1 %42, label %if.then.1, label %if.end.1

if.then.1:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %43, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %44, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %45, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr.1, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %qs.addr.1, align 8
  %47 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 4, i32* %47, align 4
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %46, i64 4)
  br label %push.store.1

push.store.1:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %55 = bitcast i8* %54 to %struct.P*
  %56 = getelementptr inbounds %struct.P, %struct.P* %55, i64 %49
  %57 = bitcast %struct.P* %56 to i8*
  %58 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %57, i8* align 4 %58, i64 4, i1 false), !alias.scope !9, !noalias !8
  %59 = add i64 %49, 1
  store i64 %59, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = trunc i64 %59 to i32
  br label %if.end.1

if.end.1:
  %61 = load %struct.P*, %struct.P** %r.addr, align 8
  %62 = getelementptr inbounds %struct.P, %struct.P* %61, i32 0, i32 0
  %63 = load i32, i32* %62, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %63
}

define internal noundef i32 @collect(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %r.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = icmp ult i64 0, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 4)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to %struct.P*
  %23 = getelementptr inbounds %struct.P, %struct.P* %22, i64 %16
  %24 = bitcast %struct.P* %23 to i8*
  %25 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %24, i8* align 4 %25, i64 4, i1 false), !alias.scope !9, !noalias !8
  %26 = add i64 %16, 1
  store i64 %26, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %29 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 5, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.1

push.store.1:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %37 = bitcast i8* %36 to %struct.P*
  %38 = getelementptr inbounds %struct.P, %struct.P* %37, i64 %31
  %39 = bitcast %struct.P* %38 to i8*
  %40 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %39, i8* align 4 %40, i64 4, i1 false), !alias.scope !9, !noalias !8
  %41 = add i64 %31, 1
  store i64 %41, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %42 = trunc i64 %41 to i32
  %43 = load %struct.P*, %struct.P** %r.addr, align 8
  %44 = getelementptr inbounds %struct.P, %struct.P* %43, i32 0, i32 0
  %45 = load i32, i32* %44, align 4
  %46 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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

define internal noundef i32 @boxes() #1 {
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
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 7, i32* %0, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %5 = call i8* @nish_alloc_struct(i64 4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %5 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %2, %struct.nish_array** %ps.addr, align 8
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_array*
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  store i64 0, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  store i8* null, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %25 = load i64, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = bitcast i8* %28 to %struct.P*
  %30 = getelementptr inbounds %struct.P, %struct.P* %29, i64 0
  store %struct.P* %30, %struct.P** %r.addr, align 8
  %31 = load %struct.Box*, %struct.Box** %right.addr, align 8
  %32 = getelementptr inbounds %struct.Box, %struct.Box* %31, i32 0, i32 0
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8
  %34 = load %struct.P*, %struct.P** %next.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  %38 = load i64, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %39 = icmp eq i64 %36, %38
  br i1 %39, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %33, i64 4)
  br label %push.store

push.store:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %42 = bitcast i8* %41 to %struct.P*
  %43 = getelementptr inbounds %struct.P, %struct.P* %42, i64 %36
  %44 = bitcast %struct.P* %43 to i8*
  %45 = bitcast %struct.P* %34 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %44, i8* align 4 %45, i64 4, i1 false), !alias.scope !9, !noalias !8
  %46 = add i64 %36, 1
  store i64 %46, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %47 = trunc i64 %46 to i32
  %48 = load %struct.P*, %struct.P** %r.addr, align 8
  %49 = getelementptr inbounds %struct.P, %struct.P* %48, i32 0, i32 0
  %50 = load i32, i32* %49, align 4
  %51 = load %struct.Box*, %struct.Box** %right.addr, align 8
  %52 = getelementptr inbounds %struct.Box, %struct.Box* %51, i32 0, i32 0
  %53 = load %struct.nish_array*, %struct.nish_array** %52, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %56 = trunc i64 %55 to i32
  %57 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %50, i32 %56)
  %58 = extractvalue { i32, i1 } %57, 0
  %59 = extractvalue { i32, i1 } %57, 1
  br i1 %59, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %58

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @firstOf(%struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %p, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #1 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %p, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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

define internal noundef i32 @chosen() #1 {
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
  store i64 1, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %qs.addr, align 8
  %12 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 1, i32* %12, align 4
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = bitcast [1 x %struct.P]* %arr.data.1 to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %15 to %struct.P*
  %18 = getelementptr inbounds %struct.P, %struct.P* %17, i64 0
  %19 = bitcast %struct.P* %18 to i8*
  %20 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %19, i8* align 4 %20, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %os.addr, align 8
  %21 = load %struct.nish_array*, %struct.nish_array** %os.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to %struct.P*
  %25 = getelementptr inbounds %struct.P, %struct.P* %24, i64 0
  %26 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to %struct.P*
  %39 = getelementptr inbounds %struct.P, %struct.P* %38, i64 0
  store %struct.P* %39, %struct.P** %r.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %41 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 10, i32* %41, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 1
  %45 = load i64, i64* %44, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %46 = icmp eq i64 %43, %45
  br i1 %46, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %40, i64 4)
  br label %push.store

push.store:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %49 = bitcast i8* %48 to %struct.P*
  %50 = getelementptr inbounds %struct.P, %struct.P* %49, i64 %43
  %51 = bitcast %struct.P* %50 to i8*
  %52 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %51, i8* align 4 %52, i64 4, i1 false), !alias.scope !9, !noalias !8
  %53 = add i64 %43, 1
  store i64 %53, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %54 = trunc i64 %53 to i32
  %55 = load %struct.P*, %struct.P** %r.addr, align 8
  %56 = getelementptr inbounds %struct.P, %struct.P* %55, i32 0, i32 0
  %57 = load i32, i32* %56, align 4
  %58 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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

define internal noundef i32 @collected() #1 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %next.addr = alloca %struct.P*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %key.addr = alloca %struct.Key*, align 8
  %value.addr = alloca %struct.Key*, align 8
  %m.addr = alloca %struct.Map$$Key$$Key*, align 8
  %other.addr = alloca %struct.Set$$Key*, align 8
  %r.addr = alloca %struct.P*, align 8
  %box.addr = alloca %struct.Key*, align 8
  %walk.idx = alloca i32, align 4
  %box.addr.1 = alloca %struct.Key*, align 8
  %walk.idx.1 = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 11, i32* %0, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %5 = call i8* @nish_alloc_struct(i64 4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %5 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %2, %struct.nish_array** %ps.addr, align 8
  %11 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 12, i32* %11, align 4
  store %struct.P* %P.obj.1, %struct.P** %next.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = bitcast i8* %12 to %struct.Key*
  %14 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  call void @Key.constructor(%struct.Key* %13, %struct.nish_array* %14)
  store %struct.Key* %13, %struct.Key** %key.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 8)
  %16 = bitcast i8* %15 to %struct.Key*
  %17 = load %struct.P*, %struct.P** %next.addr, align 8
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 1, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 1, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = call i8* @nish_alloc_struct(i64 4)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* %22, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %22 to %struct.P*
  %25 = getelementptr inbounds %struct.P, %struct.P* %24, i64 0
  %26 = bitcast %struct.P* %25 to i8*
  %27 = bitcast %struct.P* %17 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %26, i8* align 4 %27, i64 4, i1 false), !alias.scope !9, !noalias !8
  call void @Key.constructor(%struct.Key* %16, %struct.nish_array* %19)
  store %struct.Key* %16, %struct.Key** %value.addr, align 8
  %28 = call i8* @nish_alloc_struct(i64 56)
  %29 = bitcast i8* %28 to %struct.Map$$Key$$Key*
  call void @nish.Map$$Key$$Key.constructor(%struct.Map$$Key$$Key* %29)
  store %struct.Map$$Key$$Key* %29, %struct.Map$$Key$$Key** %m.addr, align 8
  %30 = load %struct.Map$$Key$$Key*, %struct.Map$$Key$$Key** %m.addr, align 8
  %31 = load %struct.Key*, %struct.Key** %key.addr, align 8
  %32 = load %struct.Key*, %struct.Key** %value.addr, align 8
  %33 = call %struct.Map$$Key$$Key* @nish.Map$$Key$$Key.set(%struct.Map$$Key$$Key* %30, %struct.Key* %31, %struct.Key* %32)
  %34 = call i8* @nish_alloc_struct(i64 48)
  %35 = bitcast i8* %34 to %struct.Set$$Key*
  call void @nish.Set$$Key.constructor(%struct.Set$$Key* %35)
  store %struct.Set$$Key* %35, %struct.Set$$Key** %other.addr, align 8
  %36 = load %struct.Set$$Key*, %struct.Set$$Key** %other.addr, align 8
  %37 = call i8* @nish_alloc_struct(i64 8)
  %38 = bitcast i8* %37 to %struct.Key*
  %39 = load %struct.P*, %struct.P** %next.addr, align 8
  %40 = call i8* @nish_alloc_struct(i64 24)
  %41 = bitcast i8* %40 to %struct.nish_array*
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  store i64 1, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 1
  store i64 1, i64* %43, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %44 = call i8* @nish_alloc_struct(i64 4)
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %46 = bitcast i8* %44 to %struct.P*
  %47 = getelementptr inbounds %struct.P, %struct.P* %46, i64 0
  %48 = bitcast %struct.P* %47 to i8*
  %49 = bitcast %struct.P* %39 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %48, i8* align 4 %49, i64 4, i1 false), !alias.scope !9, !noalias !8
  call void @Key.constructor(%struct.Key* %38, %struct.nish_array* %41)
  %50 = call %struct.Set$$Key* @nish.Set$$Key.add(%struct.Set$$Key* %36, %struct.Key* %38)
  %51 = load %struct.Key*, %struct.Key** %key.addr, align 8
  %52 = getelementptr inbounds %struct.Key, %struct.Key* %51, i32 0, i32 0
  %53 = load %struct.nish_array*, %struct.nish_array** %52, align 8, !tbaa !4
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %56 = icmp ult i64 0, %55
  br i1 %56, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %55)
  unreachable

bounds.ok:
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %59 = bitcast i8* %58 to %struct.P*
  %60 = getelementptr inbounds %struct.P, %struct.P* %59, i64 0
  store %struct.P* %60, %struct.P** %r.addr, align 8
  %61 = load %struct.Map$$Key$$Key*, %struct.Map$$Key$$Key** %m.addr, align 8
  call void @nish.Map$$Key$$Key.walkOpen(%struct.Map$$Key$$Key* %61)
  %62 = call i32 @nish.Map$$Key$$Key.walkNext(%struct.Map$$Key$$Key* %61, i32 0)
  store i32 %62, i32* %walk.idx, align 4
  br label %walk.cond

walk.cond:
  %63 = load i32, i32* %walk.idx, align 4
  %64 = icmp sge i32 %63, 0
  br i1 %64, label %walk.body, label %walk.end

walk.body:
  %65 = call %struct.Key* @nish.Map$$Key$$Key.valueAt(%struct.Map$$Key$$Key* %61, i32 %63, %struct.Key* zeroinitializer)
  store %struct.Key* %65, %struct.Key** %box.addr, align 8
  %66 = load %struct.Key*, %struct.Key** %box.addr, align 8
  %67 = getelementptr inbounds %struct.Key, %struct.Key* %66, i32 0, i32 0
  %68 = load %struct.nish_array*, %struct.nish_array** %67, align 8, !tbaa !4
  %69 = load %struct.P*, %struct.P** %next.addr, align 8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %71 = load i64, i64* %70, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 1
  %73 = load i64, i64* %72, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %74 = icmp eq i64 %71, %73
  br i1 %74, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %68, i64 4)
  br label %push.store

push.store:
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %77 = bitcast i8* %76 to %struct.P*
  %78 = getelementptr inbounds %struct.P, %struct.P* %77, i64 %71
  %79 = bitcast %struct.P* %78 to i8*
  %80 = bitcast %struct.P* %69 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %79, i8* align 4 %80, i64 4, i1 false), !alias.scope !9, !noalias !8
  %81 = add i64 %71, 1
  store i64 %81, i64* %70, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %82 = trunc i64 %81 to i32
  br label %walk.inc

walk.inc:
  %83 = add i32 %63, 1
  %84 = call i32 @nish.Map$$Key$$Key.walkNext(%struct.Map$$Key$$Key* %61, i32 %83)
  store i32 %84, i32* %walk.idx, align 4
  br label %walk.cond

walk.end:
  call void @nish.Map$$Key$$Key.walkClose(%struct.Map$$Key$$Key* %61)
  %85 = load %struct.Set$$Key*, %struct.Set$$Key** %other.addr, align 8
  call void @nish.Set$$Key.walkOpen(%struct.Set$$Key* %85)
  %86 = call i32 @nish.Set$$Key.walkNext(%struct.Set$$Key* %85, i32 0)
  store i32 %86, i32* %walk.idx.1, align 4
  br label %walk.cond.1

walk.cond.1:
  %87 = load i32, i32* %walk.idx.1, align 4
  %88 = icmp sge i32 %87, 0
  br i1 %88, label %walk.body.1, label %walk.end.1

walk.body.1:
  %89 = call %struct.Key* @nish.Set$$Key.keyAt(%struct.Set$$Key* %85, i32 %87, %struct.Key* zeroinitializer)
  store %struct.Key* %89, %struct.Key** %box.addr.1, align 8
  %90 = load %struct.Key*, %struct.Key** %box.addr.1, align 8
  %91 = getelementptr inbounds %struct.Key, %struct.Key* %90, i32 0, i32 0
  %92 = load %struct.nish_array*, %struct.nish_array** %91, align 8, !tbaa !4
  %93 = load %struct.P*, %struct.P** %next.addr, align 8
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %95 = load i64, i64* %94, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 1
  %97 = load i64, i64* %96, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %98 = icmp eq i64 %95, %97
  br i1 %98, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %92, i64 4)
  br label %push.store.1

push.store.1:
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 2
  %100 = load i8*, i8** %99, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %101 = bitcast i8* %100 to %struct.P*
  %102 = getelementptr inbounds %struct.P, %struct.P* %101, i64 %95
  %103 = bitcast %struct.P* %102 to i8*
  %104 = bitcast %struct.P* %93 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %103, i8* align 4 %104, i64 4, i1 false), !alias.scope !9, !noalias !8
  %105 = add i64 %95, 1
  store i64 %105, i64* %94, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %106 = trunc i64 %105 to i32
  br label %walk.inc.1

walk.inc.1:
  %107 = add i32 %87, 1
  %108 = call i32 @nish.Set$$Key.walkNext(%struct.Set$$Key* %85, i32 %107)
  store i32 %108, i32* %walk.idx.1, align 4
  br label %walk.cond.1

walk.end.1:
  call void @nish.Set$$Key.walkClose(%struct.Set$$Key* %85)
  %109 = load %struct.P*, %struct.P** %r.addr, align 8
  %110 = getelementptr inbounds %struct.P, %struct.P* %109, i32 0, i32 0
  %111 = load i32, i32* %110, align 4
  %112 = load %struct.Key*, %struct.Key** %value.addr, align 8
  %113 = getelementptr inbounds %struct.Key, %struct.Key* %112, i32 0, i32 0
  %114 = load %struct.nish_array*, %struct.nish_array** %113, align 8, !tbaa !4
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %114, i64 0, i32 0
  %116 = load i64, i64* %115, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %117 = trunc i64 %116 to i32
  %118 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %111, i32 %117)
  %119 = extractvalue { i32, i1 } %118, 0
  %120 = extractvalue { i32, i1 } %118, 1
  br i1 %120, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %119

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @callbacks() #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %held.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %left.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %right.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.nish_array*], align 8
  %r.addr = alloca %struct.P*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 14, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 13, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %3, %struct.nish_array** %held.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %held.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %15 to %struct.nish_array**
  %18 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %17, i64 0
  store %struct.nish_array* %12, %struct.nish_array** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %left.addr, align 8
  %19 = load %struct.P*, %struct.P** %next.addr, align 8
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 1, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 1, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %24 = call i8* @nish_alloc_struct(i64 4)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* %24, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %24 to %struct.P*
  %27 = getelementptr inbounds %struct.P, %struct.P* %26, i64 0
  %28 = bitcast %struct.P* %27 to i8*
  %29 = bitcast %struct.P* %19 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %28, i8* align 4 %29, i64 4, i1 false), !alias.scope !9, !noalias !8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %32 = bitcast [1 x %struct.nish_array*]* %arr.data.1 to i8*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %32 to %struct.nish_array**
  %35 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %34, i64 0
  store %struct.nish_array* %21, %struct.nish_array** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %right.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %held.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %39 = bitcast i8* %38 to %struct.P*
  %40 = getelementptr inbounds %struct.P, %struct.P* %39, i64 0
  store %struct.P* %40, %struct.P** %r.addr, align 8
  %41 = load %struct.nish_array*, %struct.nish_array** %left.addr, align 8
  call void @nish.forEach$arr.$P$fn.16.callbacks$arrow0(%struct.nish_array* %41)
  %42 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  %43 = load %struct.P*, %struct.P** %next.addr, align 8
  call void @nish.forEach$arr.$P$fn.16.callbacks$arrow1(%struct.nish_array* %42, %struct.P* %43)
  %44 = load %struct.P*, %struct.P** %r.addr, align 8
  %45 = getelementptr inbounds %struct.P, %struct.P* %44, i32 0, i32 0
  %46 = load i32, i32* %45, align 4
  %47 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = icmp ult i64 0, %49
  br i1 %50, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %49)
  unreachable

bounds.ok:
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %53 = bitcast i8* %52 to %struct.nish_array**
  %54 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %53, i64 0
  %55 = load %struct.nish_array*, %struct.nish_array** %54, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = trunc i64 %57 to i32
  %59 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %46, i32 %58)
  %60 = extractvalue { i32, i1 } %59, 0
  %61 = extractvalue { i32, i1 } %59, 1
  br i1 %61, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %60

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @readBack() #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %held.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %left.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %right.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.nish_array*], align 8
  %r.addr = alloca %struct.P*, align 8
  %other.addr = alloca %struct.nish_array*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 14, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 13, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %3, %struct.nish_array** %held.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %held.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = bitcast i8* %15 to %struct.nish_array**
  %18 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %17, i64 0
  store %struct.nish_array* %12, %struct.nish_array** %18, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %left.addr, align 8
  %19 = load %struct.P*, %struct.P** %next.addr, align 8
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 1, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 1, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %24 = call i8* @nish_alloc_struct(i64 4)
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* %24, i8** %25, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %24 to %struct.P*
  %27 = getelementptr inbounds %struct.P, %struct.P* %26, i64 0
  %28 = bitcast %struct.P* %27 to i8*
  %29 = bitcast %struct.P* %19 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %28, i8* align 4 %29, i64 4, i1 false), !alias.scope !9, !noalias !8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %32 = bitcast [1 x %struct.nish_array*]* %arr.data.1 to i8*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %32 to %struct.nish_array**
  %35 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %34, i64 0
  store %struct.nish_array* %21, %struct.nish_array** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %right.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %held.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %39 = bitcast i8* %38 to %struct.P*
  %40 = getelementptr inbounds %struct.P, %struct.P* %39, i64 0
  store %struct.P* %40, %struct.P** %r.addr, align 8
  %41 = load %struct.nish_array*, %struct.nish_array** %left.addr, align 8
  call void @nish.forEach$arr.$P$fn.15.readBack$arrow0(%struct.nish_array* %41)
  %42 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  call void @nish.forEach$arr.$P$fn.15.readBack$arrow1(%struct.nish_array* %42)
  %43 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %44 = load i64, i64* %forof.idx, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %47 = icmp ult i64 %44, %46
  br i1 %47, label %forof.body, label %forof.end

forof.body:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %50 = bitcast i8* %49 to %struct.nish_array**
  %51 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %50, i64 %44
  %52 = load %struct.nish_array*, %struct.nish_array** %51, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  store %struct.nish_array* %52, %struct.nish_array** %other.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %other.addr, align 8
  %54 = load %struct.P*, %struct.P** %next.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %53, i64 4)
  br label %push.store

push.store:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %62 = bitcast i8* %61 to %struct.P*
  %63 = getelementptr inbounds %struct.P, %struct.P* %62, i64 %56
  %64 = bitcast %struct.P* %63 to i8*
  %65 = bitcast %struct.P* %54 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %64, i8* align 4 %65, i64 4, i1 false), !alias.scope !9, !noalias !8
  %66 = add i64 %56, 1
  store i64 %66, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %67 = trunc i64 %66 to i32
  br label %forof.inc

forof.inc:
  %68 = load i64, i64* %forof.idx, align 8
  %69 = add i64 %68, 1
  store i64 %69, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %70 = load %struct.P*, %struct.P** %r.addr, align 8
  %71 = getelementptr inbounds %struct.P, %struct.P* %70, i32 0, i32 0
  %72 = load i32, i32* %71, align 4
  %73 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %76 = icmp ult i64 0, %75
  br i1 %76, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %75)
  unreachable

bounds.ok:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %79 = bitcast i8* %78 to %struct.nish_array**
  %80 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %79, i64 0
  %81 = load %struct.nish_array*, %struct.nish_array** %80, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %84 = trunc i64 %83 to i32
  %85 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %72, i32 %84)
  %86 = extractvalue { i32, i1 } %85, 0
  %87 = extractvalue { i32, i1 } %85, 1
  br i1 %87, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %86

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @beside(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %rows.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %more.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x %struct.nish_array*], align 8
  %byName.addr = alloca %struct.Map$str$arr.$P*, align 8
  %boxes.addr = alloca %struct.Set$$Key*, align 8
  %box.addr = alloca %struct.Key*, align 8
  %byKey.addr = alloca %struct.Map$$Key$i32*, align 8
  %r.addr = alloca %struct.P*, align 8
  %sizes.addr = alloca %struct.nish_array*, align 8
  %kept.addr = alloca %struct.nish_array*, align 8
  %some.addr = alloca i1, align 1
  %every.addr = alloca i1, align 1
  %found.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 15, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = load %struct.P*, %struct.P** %next.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %14 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 0
  store %struct.nish_array* %3, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %rows.addr, align 8
  %18 = load %struct.P*, %struct.P** %next.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 1, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 1, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = call i8* @nish_alloc_struct(i64 4)
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = bitcast i8* %23 to %struct.P*
  %26 = getelementptr inbounds %struct.P, %struct.P* %25, i64 0
  %27 = bitcast %struct.P* %26 to i8*
  %28 = bitcast %struct.P* %18 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %27, i8* align 4 %28, i64 4, i1 false), !alias.scope !9, !noalias !8
  %29 = load %struct.P*, %struct.P** %next.addr, align 8
  %30 = call i8* @nish_alloc_struct(i64 24)
  %31 = bitcast i8* %30 to %struct.nish_array*
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  store i64 1, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  store i64 1, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %34 = call i8* @nish_alloc_struct(i64 4)
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  store i8* %34, i8** %35, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %34 to %struct.P*
  %37 = getelementptr inbounds %struct.P, %struct.P* %36, i64 0
  %38 = bitcast %struct.P* %37 to i8*
  %39 = bitcast %struct.P* %29 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %38, i8* align 4 %39, i64 4, i1 false), !alias.scope !9, !noalias !8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %40, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %42 = bitcast [2 x %struct.nish_array*]* %arr.data.1 to i8*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %42, i8** %43, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %44 = bitcast i8* %42 to %struct.nish_array**
  %45 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %44, i64 0
  store %struct.nish_array* %20, %struct.nish_array** %45, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %46 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %44, i64 1
  store %struct.nish_array* %31, %struct.nish_array** %46, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %more.addr, align 8
  %47 = call i8* @nish_alloc_struct(i64 56)
  %48 = bitcast i8* %47 to %struct.Map$str$arr.$P*
  call void @nish.Map$str$arr.$P.constructor(%struct.Map$str$arr.$P* %48)
  store %struct.Map$str$arr.$P* %48, %struct.Map$str$arr.$P** %byName.addr, align 8
  %49 = load %struct.Map$str$arr.$P*, %struct.Map$str$arr.$P** %byName.addr, align 8
  %50 = load %struct.P*, %struct.P** %next.addr, align 8
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_array*
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  store i64 1, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 1
  store i64 1, i64* %54, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %55 = call i8* @nish_alloc_struct(i64 4)
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  store i8* %55, i8** %56, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %57 = bitcast i8* %55 to %struct.P*
  %58 = getelementptr inbounds %struct.P, %struct.P* %57, i64 0
  %59 = bitcast %struct.P* %58 to i8*
  %60 = bitcast %struct.P* %50 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %59, i8* align 4 %60, i64 4, i1 false), !alias.scope !9, !noalias !8
  %61 = call %struct.Map$str$arr.$P* @nish.Map$str$arr.$P.set(%struct.Map$str$arr.$P* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), %struct.nish_array* %52)
  %62 = call i8* @nish_alloc_struct(i64 48)
  %63 = bitcast i8* %62 to %struct.Set$$Key*
  call void @nish.Set$$Key.constructor(%struct.Set$$Key* %63)
  store %struct.Set$$Key* %63, %struct.Set$$Key** %boxes.addr, align 8
  %64 = call i8* @nish_alloc_struct(i64 8)
  %65 = bitcast i8* %64 to %struct.Key*
  %66 = load %struct.P*, %struct.P** %next.addr, align 8
  %67 = call i8* @nish_alloc_struct(i64 24)
  %68 = bitcast i8* %67 to %struct.nish_array*
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  store i64 1, i64* %69, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 1
  store i64 1, i64* %70, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %71 = call i8* @nish_alloc_struct(i64 4)
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  store i8* %71, i8** %72, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %73 = bitcast i8* %71 to %struct.P*
  %74 = getelementptr inbounds %struct.P, %struct.P* %73, i64 0
  %75 = bitcast %struct.P* %74 to i8*
  %76 = bitcast %struct.P* %66 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %75, i8* align 4 %76, i64 4, i1 false), !alias.scope !9, !noalias !8
  call void @Key.constructor(%struct.Key* %65, %struct.nish_array* %68)
  store %struct.Key* %65, %struct.Key** %box.addr, align 8
  %77 = load %struct.Set$$Key*, %struct.Set$$Key** %boxes.addr, align 8
  %78 = load %struct.Key*, %struct.Key** %box.addr, align 8
  %79 = call %struct.Set$$Key* @nish.Set$$Key.add(%struct.Set$$Key* %77, %struct.Key* %78)
  %80 = call i8* @nish_alloc_struct(i64 56)
  %81 = bitcast i8* %80 to %struct.Map$$Key$i32*
  call void @nish.Map$$Key$i32.constructor(%struct.Map$$Key$i32* %81)
  store %struct.Map$$Key$i32* %81, %struct.Map$$Key$i32** %byKey.addr, align 8
  %82 = load %struct.Map$$Key$i32*, %struct.Map$$Key$i32** %byKey.addr, align 8
  %83 = load %struct.Key*, %struct.Key** %box.addr, align 8
  %84 = call %struct.Map$$Key$i32* @nish.Map$$Key$i32.set(%struct.Map$$Key$i32* %82, %struct.Key* %83, i32 1)
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %87 = icmp ult i64 0, %86
  br i1 %87, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %86)
  unreachable

bounds.ok:
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %90 = bitcast i8* %89 to %struct.P*
  %91 = getelementptr inbounds %struct.P, %struct.P* %90, i64 0
  store %struct.P* %91, %struct.P** %r.addr, align 8
  %92 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %93 = load %struct.P*, %struct.P** %next.addr, align 8
  call void @nish.forEach$arr.$P$fn.13.beside$arrow0(%struct.nish_array* %92, %struct.P* %93)
  %94 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %95 = load %struct.P*, %struct.P** %next.addr, align 8
  %96 = call %struct.nish_array* @nish.map$arr.$P$i32$fn.13.beside$arrow1(%struct.nish_array* %94, %struct.P* %95)
  store %struct.nish_array* %96, %struct.nish_array** %sizes.addr, align 8
  %97 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %98 = load %struct.P*, %struct.P** %next.addr, align 8
  %99 = call %struct.nish_array* @nish.filter$arr.$P$fn.13.beside$arrow2(%struct.nish_array* %97, %struct.P* %98)
  store %struct.nish_array* %99, %struct.nish_array** %kept.addr, align 8
  %100 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %101 = load %struct.P*, %struct.P** %next.addr, align 8
  %102 = call i1 @nish.some$arr.$P$fn.13.beside$arrow3(%struct.nish_array* %100, %struct.P* %101)
  store i1 %102, i1* %some.addr, align 1
  %103 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %104 = load %struct.P*, %struct.P** %next.addr, align 8
  %105 = call i1 @nish.every$arr.$P$fn.13.beside$arrow4(%struct.nish_array* %103, %struct.P* %104)
  store i1 %105, i1* %every.addr, align 1
  %106 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %107 = load %struct.P*, %struct.P** %next.addr, align 8
  %108 = call i32 @nish.findIndex$arr.$P$fn.13.beside$arrow5(%struct.nish_array* %106, %struct.P* %107)
  store i32 %108, i32* %found.addr, align 4
  %109 = load %struct.nish_array*, %struct.nish_array** %more.addr, align 8
  %110 = load %struct.P*, %struct.P** %next.addr, align 8
  %111 = call %struct.nish_array* @nish.sortWith$arr.$P$fn.13.beside$arrow6(%struct.nish_array* %109, %struct.P* %110)
  %112 = load %struct.Map$str$arr.$P*, %struct.Map$str$arr.$P** %byName.addr, align 8
  %113 = load %struct.P*, %struct.P** %next.addr, align 8
  call void @nish.forEachValue$str$arr.$P$fn.13.beside$arrow7(%struct.Map$str$arr.$P* %112, %struct.P* %113)
  %114 = load %struct.Set$$Key*, %struct.Set$$Key** %boxes.addr, align 8
  %115 = load %struct.P*, %struct.P** %next.addr, align 8
  call void @nish.forEachElement$$Key$fn.13.beside$arrow8(%struct.Set$$Key* %114, %struct.P* %115)
  %116 = load %struct.Map$$Key$i32*, %struct.Map$$Key$i32** %byKey.addr, align 8
  %117 = load %struct.P*, %struct.P** %next.addr, align 8
  call void @nish.forEachEntry$$Key$i32$fn.13.beside$arrow9(%struct.Map$$Key$i32* %116, %struct.P* %117)
  %118 = load %struct.nish_array*, %struct.nish_array** %sizes.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %121 = icmp ult i64 0, %120
  br i1 %121, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %120)
  unreachable

bounds.ok.1:
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %123 = load i8*, i8** %122, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %124 = bitcast i8* %123 to i32*
  %125 = getelementptr inbounds i32, i32* %124, i64 0
  %126 = load i32, i32* %125, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %127 = call i8* @nish_str_from_i32(i32 %126)
  %128 = call i8* @nish_str_concat(i8* %127, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %129 = load %struct.nish_array*, %struct.nish_array** %kept.addr, align 8
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %129, i64 0, i32 0
  %131 = load i64, i64* %130, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %132 = trunc i64 %131 to i32
  %133 = call i8* @nish_str_from_i32(i32 %132)
  %134 = call i8* @nish_str_concat(i8* %128, i8* %133)
  %135 = call i8* @nish_str_concat(i8* %134, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %136 = load i1, i1* %some.addr, align 1
  %137 = select i1 %136, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %138 = call i8* @nish_str_concat(i8* %135, i8* %137)
  %139 = call i8* @nish_str_concat(i8* %138, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %140 = load i1, i1* %every.addr, align 1
  %141 = select i1 %140, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %142 = call i8* @nish_str_concat(i8* %139, i8* %141)
  %143 = call i8* @nish_str_concat(i8* %142, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %144 = load i32, i32* %found.addr, align 4
  %145 = call i8* @nish_str_from_i32(i32 %144)
  %146 = call i8* @nish_str_concat(i8* %143, i8* %145)
  call void @nish_print(i8* %146)
  %147 = load %struct.P*, %struct.P** %r.addr, align 8
  %148 = getelementptr inbounds %struct.P, %struct.P* %147, i32 0, i32 0
  %149 = load i32, i32* %148, align 4
  %150 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %150, i64 0, i32 0
  %152 = load i64, i64* %151, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %153 = icmp ult i64 0, %152
  br i1 %153, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %152)
  unreachable

bounds.ok.2:
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %150, i64 0, i32 2
  %155 = load i8*, i8** %154, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %156 = bitcast i8* %155 to %struct.nish_array**
  %157 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %156, i64 0
  %158 = load %struct.nish_array*, %struct.nish_array** %157, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %159 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %158, i64 0, i32 0
  %160 = load i64, i64* %159, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %161 = trunc i64 %160 to i32
  %162 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %149, i32 %161)
  %163 = extractvalue { i32, i1 } %162, 0
  %164 = extractvalue { i32, i1 } %162, 1
  br i1 %164, label %ovf.fail, label %ovf.ok

ovf.ok:
  %165 = load %struct.Key*, %struct.Key** %box.addr, align 8
  %166 = getelementptr inbounds %struct.Key, %struct.Key* %165, i32 0, i32 0
  %167 = load %struct.nish_array*, %struct.nish_array** %166, align 8, !tbaa !4
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %169 = load i64, i64* %168, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %170 = trunc i64 %169 to i32
  %171 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %163, i32 %170)
  %172 = extractvalue { i32, i1 } %171, 0
  %173 = extractvalue { i32, i1 } %171, 1
  br i1 %173, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %172

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @inside(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #1 {
entry:
  %rows.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 24, i32* %0, align 4
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %5 = call i8* @nish_alloc_struct(i64 4)
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %5 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 0
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %13 to %struct.nish_array**
  %16 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %15, i64 0
  store %struct.nish_array* %2, %struct.nish_array** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %rows.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  call void @nish.forEach$arr.$P$fn.13.inside$arrow0(%struct.nish_array* %17, %struct.nish_array* %ps)
  %18 = load %struct.nish_array*, %struct.nish_array** %rows.addr, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = icmp ult i64 0, %20
  br i1 %21, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %20)
  unreachable

bounds.ok:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to %struct.nish_array**
  %25 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %24, i64 0
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = trunc i64 %28 to i32
  ret i32 %29
}

define internal noundef i32 @over(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %rows) #1 {
entry:
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %r.addr = alloca %struct.P*, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 16, i32* %0, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %3 = bitcast [1 x %struct.P]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %3 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  %7 = bitcast %struct.P* %6 to i8*
  %8 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %7, i8* align 4 %8, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ps.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = bitcast i8* %11 to %struct.P*
  %13 = getelementptr inbounds %struct.P, %struct.P* %12, i64 0
  store %struct.P* %13, %struct.P** %r.addr, align 8
  call void @nish.forEach$arr.$P$fn.11.over$arrow0(%struct.nish_array* %rows)
  %14 = load %struct.P*, %struct.P** %r.addr, align 8
  %15 = getelementptr inbounds %struct.P, %struct.P* %14, i32 0, i32 0
  %16 = load i32, i32* %15, align 4
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %rows, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = trunc i64 %18 to i32
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 %19)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %21

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @results() #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %left.addr = alloca %struct.nish_result.arr.$P.str*, align 8
  %right.addr = alloca %struct.nish_result.arr.$P.str*, align 8
  %failed.addr = alloca %struct.nish_result.i32.arr.$P*, align 8
  %nish_result.i32.arr.$P.obj = alloca %struct.nish_result.i32.arr.$P, align 8
  %seen.addr = alloca %struct.nish_result.arr.$P.$Failure$en$Code*, align 8
  %other.addr = alloca %struct.nish_result.arr.$P.$Failure$en$Code*, align 8
  %r.addr = alloca %struct.P*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 19, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 18, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %3, %struct.nish_array** %ps.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %13, %struct.nish_array** %qs.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_result.arr.$P.str*
  %20 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %19, i32 0, i32 0
  store i1 true, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %19, i32 0, i32 1
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8
  store %struct.nish_result.arr.$P.str* %19, %struct.nish_result.arr.$P.str** %left.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %23 = call i8* @nish_alloc_struct(i64 24)
  %24 = bitcast i8* %23 to %struct.nish_result.arr.$P.str*
  %25 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %24, i32 0, i32 0
  store i1 true, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %24, i32 0, i32 1
  store %struct.nish_array* %22, %struct.nish_array** %26, align 8
  store %struct.nish_result.arr.$P.str* %24, %struct.nish_result.arr.$P.str** %right.addr, align 8
  %27 = load %struct.P*, %struct.P** %next.addr, align 8
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_array*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  store i64 1, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  store i64 1, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %32 = call i8* @nish_alloc_struct(i64 4)
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  store i8* %32, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %32 to %struct.P*
  %35 = getelementptr inbounds %struct.P, %struct.P* %34, i64 0
  %36 = bitcast %struct.P* %35 to i8*
  %37 = bitcast %struct.P* %27 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %36, i8* align 4 %37, i64 4, i1 false), !alias.scope !9, !noalias !8
  %38 = getelementptr inbounds %struct.nish_result.i32.arr.$P, %struct.nish_result.i32.arr.$P* %nish_result.i32.arr.$P.obj, i32 0, i32 0
  store i1 false, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.i32.arr.$P, %struct.nish_result.i32.arr.$P* %nish_result.i32.arr.$P.obj, i32 0, i32 2
  store %struct.nish_array* %29, %struct.nish_array** %39, align 8
  store %struct.nish_result.i32.arr.$P* %nish_result.i32.arr.$P.obj, %struct.nish_result.i32.arr.$P** %failed.addr, align 8
  %40 = load %struct.nish_result.arr.$P.str*, %struct.nish_result.arr.$P.str** %left.addr, align 8
  %41 = call %struct.nish_result.arr.$P.$Failure$en$Code* @nish.resultContextText$arr.$P$en$Code(%struct.nish_result.arr.$P.str* %40, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.6 to i8*))
  store %struct.nish_result.arr.$P.$Failure$en$Code* %41, %struct.nish_result.arr.$P.$Failure$en$Code** %seen.addr, align 8
  %42 = load %struct.nish_result.arr.$P.str*, %struct.nish_result.arr.$P.str** %right.addr, align 8
  %43 = call %struct.nish_result.arr.$P.$Failure$en$Code* @nish.resultContextText$arr.$P$en$Code(%struct.nish_result.arr.$P.str* %42, i32 0, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.8 to i8*))
  store %struct.nish_result.arr.$P.$Failure$en$Code* %43, %struct.nish_result.arr.$P.$Failure$en$Code** %other.addr, align 8
  %44 = load %struct.nish_result.arr.$P.$Failure$en$Code*, %struct.nish_result.arr.$P.$Failure$en$Code** %seen.addr, align 8
  %45 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %44, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = xor i1 %46, true
  %48 = call i1 @llvm.expect.i1(i1 %47, i1 false)
  br i1 %48, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %49 = load %struct.nish_result.arr.$P.$Failure$en$Code*, %struct.nish_result.arr.$P.$Failure$en$Code** %other.addr, align 8
  %50 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %49, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = xor i1 %51, true
  %53 = call i1 @llvm.expect.i1(i1 %52, i1 false)
  br label %lor.end.1

lor.end.1:
  %54 = phi i1 [ true, %entry ], [ %53, %lor.rhs.1 ]
  br i1 %54, label %lor.end, label %lor.rhs

lor.rhs:
  %55 = load %struct.nish_result.i32.arr.$P*, %struct.nish_result.i32.arr.$P** %failed.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.i32.arr.$P, %struct.nish_result.i32.arr.$P* %55, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  %58 = call i1 @llvm.expect.i1(i1 %57, i1 true)
  br label %lor.end

lor.end:
  %59 = phi i1 [ true, %lor.end.1 ], [ %58, %lor.rhs ]
  br i1 %59, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %60 = load %struct.nish_result.arr.$P.$Failure$en$Code*, %struct.nish_result.arr.$P.$Failure$en$Code** %seen.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %60, i32 0, i32 1
  %62 = load %struct.nish_array*, %struct.nish_array** %61, align 8
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 0
  %64 = load i64, i64* %63, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = icmp ult i64 0, %64
  br i1 %65, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %64)
  unreachable

bounds.ok:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %68 = bitcast i8* %67 to %struct.P*
  %69 = getelementptr inbounds %struct.P, %struct.P* %68, i64 0
  store %struct.P* %69, %struct.P** %r.addr, align 8
  %70 = load %struct.nish_result.arr.$P.$Failure$en$Code*, %struct.nish_result.arr.$P.$Failure$en$Code** %other.addr, align 8
  %71 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %70, i32 0, i32 1
  %72 = load %struct.nish_array*, %struct.nish_array** %71, align 8
  %73 = load %struct.P*, %struct.P** %next.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 1
  %77 = load i64, i64* %76, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %78 = icmp eq i64 %75, %77
  br i1 %78, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %72, i64 4)
  br label %push.store

push.store:
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %81 = bitcast i8* %80 to %struct.P*
  %82 = getelementptr inbounds %struct.P, %struct.P* %81, i64 %75
  %83 = bitcast %struct.P* %82 to i8*
  %84 = bitcast %struct.P* %73 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %83, i8* align 4 %84, i64 4, i1 false), !alias.scope !9, !noalias !8
  %85 = add i64 %75, 1
  store i64 %85, i64* %74, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %86 = trunc i64 %85 to i32
  %87 = load %struct.nish_result.i32.arr.$P*, %struct.nish_result.i32.arr.$P** %failed.addr, align 8
  %88 = getelementptr inbounds %struct.nish_result.i32.arr.$P, %struct.nish_result.i32.arr.$P* %87, i32 0, i32 2
  %89 = load %struct.nish_array*, %struct.nish_array** %88, align 8
  %90 = load %struct.P*, %struct.P** %next.addr, align 8
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %92 = load i64, i64* %91, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 1
  %94 = load i64, i64* %93, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %95 = icmp eq i64 %92, %94
  br i1 %95, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %89, i64 4)
  br label %push.store.1

push.store.1:
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %98 = bitcast i8* %97 to %struct.P*
  %99 = getelementptr inbounds %struct.P, %struct.P* %98, i64 %92
  %100 = bitcast %struct.P* %99 to i8*
  %101 = bitcast %struct.P* %90 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %100, i8* align 4 %101, i64 4, i1 false), !alias.scope !9, !noalias !8
  %102 = add i64 %92, 1
  store i64 %102, i64* %91, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %103 = trunc i64 %102 to i32
  %104 = load %struct.P*, %struct.P** %r.addr, align 8
  %105 = getelementptr inbounds %struct.P, %struct.P* %104, i32 0, i32 0
  %106 = load i32, i32* %105, align 4
  %107 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %110 = trunc i64 %109 to i32
  %111 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %106, i32 %110)
  %112 = extractvalue { i32, i1 } %111, 0
  %113 = extractvalue { i32, i1 } %111, 1
  br i1 %113, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %112

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @causes() #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %left.addr = alloca %struct.Bad*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %right.addr = alloca %struct.Bad*, align 8
  %seen.addr = alloca %struct.Bad*, align 8
  %wrapped.addr = alloca %struct.Failure$en$Code*, align 8
  %other.addr = alloca %struct.Bad*, align 8
  %r.addr = alloca %struct.P*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 21, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 32)
  %2 = bitcast i8* %1 to %struct.Bad*
  %3 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 20, i32* %3, align 4
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 1, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 1, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = call i8* @nish_alloc_struct(i64 4)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %8 to %struct.P*
  %11 = getelementptr inbounds %struct.P, %struct.P* %10, i64 0
  %12 = bitcast %struct.P* %11 to i8*
  %13 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %12, i8* align 4 %13, i64 4, i1 false), !alias.scope !9, !noalias !8
  call void @Bad.constructor(%struct.Bad* %2, %struct.nish_array* %5)
  store %struct.Bad* %2, %struct.Bad** %left.addr, align 8
  %14 = call i8* @nish_alloc_struct(i64 32)
  %15 = bitcast i8* %14 to %struct.Bad*
  %16 = load %struct.P*, %struct.P** %next.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_array*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  store i64 1, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  store i64 1, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = call i8* @nish_alloc_struct(i64 4)
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %21 to %struct.P*
  %24 = getelementptr inbounds %struct.P, %struct.P* %23, i64 0
  %25 = bitcast %struct.P* %24 to i8*
  %26 = bitcast %struct.P* %16 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %25, i8* align 4 %26, i64 4, i1 false), !alias.scope !9, !noalias !8
  call void @Bad.constructor(%struct.Bad* %15, %struct.nish_array* %18)
  store %struct.Bad* %15, %struct.Bad** %right.addr, align 8
  %27 = load %struct.Bad*, %struct.Bad** %left.addr, align 8
  %28 = bitcast %struct.Bad* %27 to %struct.Error*
  %29 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %28, i32 0, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.9 to i8*))
  %30 = bitcast %struct.Failure$en$Code* %29 to %struct.Error*
  %31 = call %struct.Bad* @nish.failureFindCause$$Bad(%struct.Error* %30, %struct.Bad* null)
  store %struct.Bad* %31, %struct.Bad** %seen.addr, align 8
  %32 = load %struct.Bad*, %struct.Bad** %right.addr, align 8
  %33 = bitcast %struct.Bad* %32 to %struct.Error*
  %34 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %33, i32 0, i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.10 to i8*))
  %35 = bitcast %struct.Failure$en$Code* %34 to %struct.Error*
  %36 = call %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* %35, i32 0, i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i1 false, i8* bitcast ({ i64, [40 x i8] }* @.str.10 to i8*))
  store %struct.Failure$en$Code* %36, %struct.Failure$en$Code** %wrapped.addr, align 8
  %37 = load %struct.Failure$en$Code*, %struct.Failure$en$Code** %wrapped.addr, align 8
  %38 = call %struct.Failure$en$Code* @nish.failureWithContext$en$Code(%struct.Failure$en$Code* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.13 to i8*))
  %39 = bitcast %struct.Failure$en$Code* %38 to %struct.Error*
  %40 = call %struct.Bad* @nish.failureFindCause$$Bad(%struct.Error* %39, %struct.Bad* null)
  store %struct.Bad* %40, %struct.Bad** %other.addr, align 8
  %41 = load %struct.Bad*, %struct.Bad** %seen.addr, align 8
  %42 = icmp eq %struct.Bad* %41, null
  br i1 %42, label %lor.end, label %lor.rhs

lor.rhs:
  %43 = load %struct.Bad*, %struct.Bad** %other.addr, align 8
  %44 = icmp eq %struct.Bad* %43, null
  br label %lor.end

lor.end:
  %45 = phi i1 [ true, %entry ], [ %44, %lor.rhs ]
  br i1 %45, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %46 = load %struct.Bad*, %struct.Bad** %seen.addr, align 8
  %47 = getelementptr inbounds %struct.Bad, %struct.Bad* %46, i32 0, i32 3
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %51 = icmp ult i64 0, %50
  br i1 %51, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %50)
  unreachable

bounds.ok:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %54 = bitcast i8* %53 to %struct.P*
  %55 = getelementptr inbounds %struct.P, %struct.P* %54, i64 0
  store %struct.P* %55, %struct.P** %r.addr, align 8
  %56 = load %struct.Bad*, %struct.Bad** %other.addr, align 8
  %57 = getelementptr inbounds %struct.Bad, %struct.Bad* %56, i32 0, i32 3
  %58 = load %struct.nish_array*, %struct.nish_array** %57, align 8
  %59 = load %struct.P*, %struct.P** %next.addr, align 8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 1
  %63 = load i64, i64* %62, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %64 = icmp eq i64 %61, %63
  br i1 %64, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %58, i64 4)
  br label %push.store

push.store:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %67 = bitcast i8* %66 to %struct.P*
  %68 = getelementptr inbounds %struct.P, %struct.P* %67, i64 %61
  %69 = bitcast %struct.P* %68 to i8*
  %70 = bitcast %struct.P* %59 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %69, i8* align 4 %70, i64 4, i1 false), !alias.scope !9, !noalias !8
  %71 = add i64 %61, 1
  store i64 %71, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %72 = trunc i64 %71 to i32
  %73 = load %struct.P*, %struct.P** %r.addr, align 8
  %74 = getelementptr inbounds %struct.P, %struct.P* %73, i32 0, i32 0
  %75 = load i32, i32* %74, align 4
  %76 = load %struct.Bad*, %struct.Bad** %right.addr, align 8
  %77 = getelementptr inbounds %struct.Bad, %struct.Bad* %76, i32 0, i32 3
  %78 = load %struct.nish_array*, %struct.nish_array** %77, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %81 = trunc i64 %80 to i32
  %82 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %75, i32 %81)
  %83 = extractvalue { i32, i1 } %82, 0
  %84 = extractvalue { i32, i1 } %82, 1
  br i1 %84, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %83

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @copies() #1 {
entry:
  %next.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %ps.addr = alloca %struct.nish_array*, align 8
  %P.obj.1 = alloca %struct.P, align 8
  %qs.addr = alloca %struct.nish_array*, align 8
  %os.addr = alloca %struct.nish_array*, align 8
  %left.addr = alloca %struct.nish_array*, align 8
  %right.addr = alloca %struct.nish_array*, align 8
  %first.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %second.addr = alloca %struct.Box*, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %same.addr = alloca %struct.Box*, align 8
  %Box.obj.2 = alloca %struct.Box, align 8
  %other.addr = alloca %struct.Box*, align 8
  %Box.obj.3 = alloca %struct.Box, align 8
  %r.addr = alloca %struct.P*, align 8
  %l.addr = alloca %struct.P*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 23, i32* %0, align 4
  store %struct.P* %P.obj, %struct.P** %next.addr, align 8
  %1 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 22, i32* %1, align 4
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = call i8* @nish_alloc_struct(i64 4)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* %6, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %6 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 0
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  store %struct.nish_array* %3, %struct.nish_array** %ps.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %13, %struct.nish_array** %qs.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_array*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %18, %struct.nish_array** %os.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  store %struct.nish_array* %22, %struct.nish_array** %left.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  store %struct.nish_array* %23, %struct.nish_array** %right.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %25 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj, i32 0, i32 0
  store %struct.nish_array* %24, %struct.nish_array** %25, align 8
  store %struct.Box* %Box.obj, %struct.Box** %first.addr, align 8
  %26 = load %struct.nish_array*, %struct.nish_array** %os.addr, align 8
  %27 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.1, i32 0, i32 0
  store %struct.nish_array* %26, %struct.nish_array** %27, align 8
  store %struct.Box* %Box.obj.1, %struct.Box** %second.addr, align 8
  %28 = load %struct.Box*, %struct.Box** %first.addr, align 8
  %29 = getelementptr inbounds %struct.Box, %struct.Box* %28, i32 0, i32 0
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 8
  %31 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.2, i32 0, i32 0
  store %struct.nish_array* %30, %struct.nish_array** %31, align 8
  store %struct.Box* %Box.obj.2, %struct.Box** %same.addr, align 8
  %32 = load %struct.Box*, %struct.Box** %second.addr, align 8
  %33 = getelementptr inbounds %struct.Box, %struct.Box* %32, i32 0, i32 0
  %34 = load %struct.nish_array*, %struct.nish_array** %33, align 8
  %35 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.3, i32 0, i32 0
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8
  store %struct.Box* %Box.obj.3, %struct.Box** %other.addr, align 8
  %36 = load %struct.Box*, %struct.Box** %same.addr, align 8
  %37 = getelementptr inbounds %struct.Box, %struct.Box* %36, i32 0, i32 0
  %38 = load %struct.nish_array*, %struct.nish_array** %37, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = icmp ult i64 0, %40
  br i1 %41, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %40)
  unreachable

bounds.ok:
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %44 = bitcast i8* %43 to %struct.P*
  %45 = getelementptr inbounds %struct.P, %struct.P* %44, i64 0
  store %struct.P* %45, %struct.P** %r.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %left.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %49 = icmp ult i64 0, %48
  br i1 %49, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %48)
  unreachable

bounds.ok.1:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = bitcast i8* %51 to %struct.P*
  %53 = getelementptr inbounds %struct.P, %struct.P* %52, i64 0
  store %struct.P* %53, %struct.P** %l.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %right.addr, align 8
  %55 = load %struct.P*, %struct.P** %next.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 1
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %60 = icmp eq i64 %57, %59
  br i1 %60, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %54, i64 4)
  br label %push.store

push.store:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %63 = bitcast i8* %62 to %struct.P*
  %64 = getelementptr inbounds %struct.P, %struct.P* %63, i64 %57
  %65 = bitcast %struct.P* %64 to i8*
  %66 = bitcast %struct.P* %55 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %65, i8* align 4 %66, i64 4, i1 false), !alias.scope !9, !noalias !8
  %67 = add i64 %57, 1
  store i64 %67, i64* %56, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %68 = trunc i64 %67 to i32
  %69 = load %struct.Box*, %struct.Box** %other.addr, align 8
  %70 = getelementptr inbounds %struct.Box, %struct.Box* %69, i32 0, i32 0
  %71 = load %struct.nish_array*, %struct.nish_array** %70, align 8
  %72 = load %struct.P*, %struct.P** %next.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 1
  %76 = load i64, i64* %75, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %77 = icmp eq i64 %74, %76
  br i1 %77, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %71, i64 4)
  br label %push.store.1

push.store.1:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %80 = bitcast i8* %79 to %struct.P*
  %81 = getelementptr inbounds %struct.P, %struct.P* %80, i64 %74
  %82 = bitcast %struct.P* %81 to i8*
  %83 = bitcast %struct.P* %72 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %82, i8* align 4 %83, i64 4, i1 false), !alias.scope !9, !noalias !8
  %84 = add i64 %74, 1
  store i64 %84, i64* %73, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %85 = trunc i64 %84 to i32
  %86 = load %struct.P*, %struct.P** %r.addr, align 8
  %87 = getelementptr inbounds %struct.P, %struct.P* %86, i32 0, i32 0
  %88 = load i32, i32* %87, align 4
  %89 = load %struct.P*, %struct.P** %l.addr, align 8
  %90 = getelementptr inbounds %struct.P, %struct.P* %89, i32 0, i32 0
  %91 = load i32, i32* %90, align 4
  %92 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %88, i32 %91)
  %93 = extractvalue { i32, i1 } %92, 0
  %94 = extractvalue { i32, i1 } %92, 1
  br i1 %94, label %ovf.fail, label %ovf.ok

ovf.ok:
  %95 = load %struct.nish_array*, %struct.nish_array** %qs.addr, align 8
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %95, i64 0, i32 0
  %97 = load i64, i64* %96, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %98 = trunc i64 %97 to i32
  %99 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %93, i32 %98)
  %100 = extractvalue { i32, i1 } %99, 0
  %101 = extractvalue { i32, i1 } %99, 1
  br i1 %101, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %102 = load %struct.nish_array*, %struct.nish_array** %os.addr, align 8
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %102, i64 0, i32 0
  %104 = load i64, i64* %103, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %105 = trunc i64 %104 to i32
  %106 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %100, i32 %105)
  %107 = extractvalue { i32, i1 } %106, 0
  %108 = extractvalue { i32, i1 } %106, 1
  br i1 %108, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %107

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #1 {
entry:
  %P.obj = alloca %struct.P, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.P], align 8
  %P.obj.1 = alloca %struct.P, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.P], align 8
  %P.obj.2 = alloca %struct.P, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x %struct.P], align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [2 x %struct.nish_array*], align 8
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
  store i64 1, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = bitcast [1 x %struct.P]* %arr.data to i8*
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %7, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = bitcast i8* %7 to %struct.P*
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i64 0
  %11 = bitcast %struct.P* %10 to i8*
  %12 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %11, i8* align 4 %12, i64 4, i1 false), !alias.scope !9, !noalias !8
  %13 = call i32 @collect(%struct.nish_array* %arr.hdr)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  call void @nish_print(i8* %14)
  %15 = call i32 @boxes()
  %16 = call i8* @nish_str_from_i32(i32 %15)
  call void @nish_print(i8* %16)
  %17 = call i32 @chosen()
  %18 = call i8* @nish_str_from_i32(i32 %17)
  call void @nish_print(i8* %18)
  %19 = call i32 @collected()
  %20 = call i8* @nish_str_from_i32(i32 %19)
  call void @nish_print(i8* %20)
  %21 = call i32 @callbacks()
  %22 = call i8* @nish_str_from_i32(i32 %21)
  call void @nish_print(i8* %22)
  %23 = call i32 @readBack()
  %24 = call i8* @nish_str_from_i32(i32 %23)
  call void @nish_print(i8* %24)
  %25 = getelementptr inbounds %struct.P, %struct.P* %P.obj.1, i32 0, i32 0
  store i32 15, i32* %25, align 4
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %28 = bitcast [1 x %struct.P]* %arr.data.1 to i8*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %28 to %struct.P*
  %31 = getelementptr inbounds %struct.P, %struct.P* %30, i64 0
  %32 = bitcast %struct.P* %31 to i8*
  %33 = bitcast %struct.P* %P.obj.1 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %32, i8* align 4 %33, i64 4, i1 false), !alias.scope !9, !noalias !8
  %34 = call i32 @beside(%struct.nish_array* %arr.hdr.1)
  %35 = call i8* @nish_str_from_i32(i32 %34)
  call void @nish_print(i8* %35)
  %36 = getelementptr inbounds %struct.P, %struct.P* %P.obj.2, i32 0, i32 0
  store i32 24, i32* %36, align 4
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %38, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %39 = bitcast [1 x %struct.P]* %arr.data.2 to i8*
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %39, i8** %40, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %41 = bitcast i8* %39 to %struct.P*
  %42 = getelementptr inbounds %struct.P, %struct.P* %41, i64 0
  %43 = bitcast %struct.P* %42 to i8*
  %44 = bitcast %struct.P* %P.obj.2 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %43, i8* align 4 %44, i64 4, i1 false), !alias.scope !9, !noalias !8
  %45 = call i32 @inside(%struct.nish_array* %arr.hdr.2)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  call void @nish_print(i8* %46)
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 0, i64* %49, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 0, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* null, i8** %51, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = call i8* @nish_alloc_struct(i64 24)
  %53 = bitcast i8* %52 to %struct.nish_array*
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  store i64 0, i64* %54, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 1
  store i64 0, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  store i8* null, i8** %56, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 2, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 2, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %59 = bitcast [2 x %struct.nish_array*]* %arr.data.3 to i8*
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %59, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %61 = bitcast i8* %59 to %struct.nish_array**
  %62 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %61, i64 0
  store %struct.nish_array* %48, %struct.nish_array** %62, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %63 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %61, i64 1
  store %struct.nish_array* %53, %struct.nish_array** %63, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %64 = call i32 @over(%struct.nish_array* %arr.hdr.3)
  %65 = call i8* @nish_str_from_i32(i32 %64)
  call void @nish_print(i8* %65)
  %66 = call i32 @results()
  %67 = call i8* @nish_str_from_i32(i32 %66)
  call void @nish_print(i8* %67)
  %68 = call i32 @causes()
  %69 = call i8* @nish_str_from_i32(i32 %68)
  call void @nish_print(i8* %69)
  %70 = call i32 @copies()
  %71 = call i8* @nish_str_from_i32(i32 %70)
  call void @nish_print(i8* %71)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden void @callbacks$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %row) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define hidden void @callbacks$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %other, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %other, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %other, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %other, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %other, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  ret void
}

define hidden void @readBack$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %row) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define hidden void @readBack$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %other) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %other, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = call i8* @nish_str_from_i32(i32 %2)
  call void @nish_print(i8* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define hidden void @beside$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  ret void
}

define hidden noundef i32 @beside$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  ret i32 %15
}

define hidden noundef zeroext i1 @beside$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  %16 = icmp sgt i32 %15, 0
  ret i1 %16
}

define hidden noundef zeroext i1 @beside$arrow3(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  %16 = icmp sgt i32 %15, 9
  ret i1 %16
}

define hidden noundef zeroext i1 @beside$arrow4(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  %16 = icmp sgt i32 %15, 9
  ret i1 %16
}

define hidden noundef zeroext i1 @beside$arrow5(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  %16 = icmp sgt i32 %15, 0
  ret i1 %16
}

define hidden noundef i32 @beside$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %a, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 1
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = icmp eq i64 %14, %16
  br i1 %17, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %b, i64 4)
  br label %push.store.1

push.store.1:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to %struct.P*
  %21 = getelementptr inbounds %struct.P, %struct.P* %20, i64 %14
  %22 = bitcast %struct.P* %21 to i8*
  %23 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %22, i8* align 4 %23, i64 4, i1 false), !alias.scope !9, !noalias !8
  %24 = add i64 %14, 1
  store i64 %24, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  ret i32 0
}

define hidden void @beside$arrow7(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = icmp eq i64 %1, %3
  br i1 %4, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = bitcast i8* %6 to %struct.P*
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i64 %1
  %9 = bitcast %struct.P* %8 to i8*
  %10 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %9, i8* align 4 %10, i64 4, i1 false), !alias.scope !9, !noalias !8
  %11 = add i64 %1, 1
  store i64 %11, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  ret void
}

define hidden void @beside$arrow8(%struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %one, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.Key, %struct.Key* %one, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = icmp eq i64 %3, %5
  br i1 %6, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 4)
  br label %push.store

push.store:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = bitcast i8* %8 to %struct.P*
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i64 %3
  %11 = bitcast %struct.P* %10 to i8*
  %12 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %11, i8* align 4 %12, i64 4, i1 false), !alias.scope !9, !noalias !8
  %13 = add i64 %3, 1
  store i64 %13, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = trunc i64 %13 to i32
  ret void
}

define hidden void @beside$arrow9(i32 noundef %_count, %struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %one, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.Key, %struct.Key* %one, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !4
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = icmp eq i64 %3, %5
  br i1 %6, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 4)
  br label %push.store

push.store:
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %9 = bitcast i8* %8 to %struct.P*
  %10 = getelementptr inbounds %struct.P, %struct.P* %9, i64 %3
  %11 = bitcast %struct.P* %10 to i8*
  %12 = bitcast %struct.P* %next to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %11, i8* align 4 %12, i64 4, i1 false), !alias.scope !9, !noalias !8
  %13 = add i64 %3, 1
  store i64 %13, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = trunc i64 %13 to i32
  ret void
}

define hidden void @inside$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ps) #1 {
entry:
  %r.addr = alloca %struct.P*, align 8
  %P.obj = alloca %struct.P, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ps, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %5 = bitcast i8* %4 to %struct.P*
  %6 = getelementptr inbounds %struct.P, %struct.P* %5, i64 0
  store %struct.P* %6, %struct.P** %r.addr, align 8
  %7 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 25, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to %struct.P*
  %16 = getelementptr inbounds %struct.P, %struct.P* %15, i64 %9
  %17 = bitcast %struct.P* %16 to i8*
  %18 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %17, i8* align 4 %18, i64 4, i1 false), !alias.scope !9, !noalias !8
  %19 = add i64 %9, 1
  store i64 %19, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = trunc i64 %19 to i32
  %21 = load %struct.P*, %struct.P** %r.addr, align 8
  %22 = getelementptr inbounds %struct.P, %struct.P* %21, i32 0, i32 0
  %23 = load i32, i32* %22, align 4
  %24 = call i8* @nish_str_from_i32(i32 %23)
  call void @nish_print(i8* %24)
  ret void
}

define hidden void @over$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %row) #0 {
entry:
  %P.obj = alloca %struct.P, align 8
  %0 = getelementptr inbounds %struct.P, %struct.P* %P.obj, i32 0, i32 0
  store i32 17, i32* %0, align 4
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 1
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %5 = icmp eq i64 %2, %4
  br i1 %5, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %row, i64 4)
  br label %push.store

push.store:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %row, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %8 = bitcast i8* %7 to %struct.P*
  %9 = getelementptr inbounds %struct.P, %struct.P* %8, i64 %2
  %10 = bitcast %struct.P* %9 to i8*
  %11 = bitcast %struct.P* %P.obj to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 4 %10, i8* align 4 %11, i64 4, i1 false), !alias.scope !9, !noalias !8
  %12 = add i64 %2, 1
  store i64 %12, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = trunc i64 %12 to i32
  ret void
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
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %17 = load i32, i32* %16, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %if.then, label %if.end

if.then:
  %19 = load i32, i32* %b.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %word.addr, align 4
  %22 = bitcast i8* %6 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %20
  store i32 %21, i32* %23, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %12 = load i32, i32* %11, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  store i32 %24, i32* %26, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = trunc i64 %32 to i32
  %34 = load i32, i32* %to.addr, align 4
  %35 = icmp sgt i32 %33, %34
  br i1 %35, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %38 = trunc i64 %37 to i32
  %39 = icmp sgt i32 %38, 0
  br label %land.end.2

land.end.2:
  %40 = phi i1 [ false, %while.cond ], [ %39, %land.rhs.2 ]
  br i1 %40, label %while.body, label %while.end

while.body:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %43 = sub i64 %42, 1
  store i64 %43, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %46 = bitcast i8* %45 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %43
  %48 = load i32, i32* %47, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  store i64 %15, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 %15, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = mul i64 %15, 4
  %21 = call i8* @nish_alloc_struct(i64 %20)
  call void @llvm.memset.p0i8.i64(i8* align 8 %21, i8 0, i64 %20, i1 false), !alias.scope !9, !noalias !8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %9 = load i64, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %slots, i64 4)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to i32*
  %16 = getelementptr inbounds i32, i32* %15, i64 %9
  store i32 0, i32* %16, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  %3 = sub nsw i32 %2, 1
  store i32 %3, i32* %mask.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %15 = load i32, i32* %14, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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

define internal void @nish.clearSlots(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %slots) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  store i32 0, i32* %10, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %14 = load i32, i32* %13, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %23
  %28 = load i32, i32* %27, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %29 = load i32, i32* %used.addr, align 4
  %30 = sub nsw i32 %29, 1
  %31 = call i32 @nish.slotWord(i32 %28, i32 %mask, i32 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %33 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %20
  store i32 %31, i32* %35, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  br label %if.end.1

if.end.1:
  ret i1 true
}

define internal void @nish.Map$$Key$$Key.constructor(%struct.Map$$Key$$Key* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !25
  %1 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !26
  %2 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !27
  %3 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !28
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !9, !noalias !8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !29
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !30
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !31
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !32
  ret void
}

define internal noundef i64 @nish.Map$$Key$$Key.probe(%struct.Map$$Key$$Key* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, %struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !26
  %4 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !32
  %6 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !30
  %8 = call i64 @nish.probeTable$$Key(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, %struct.Key* %key)
  ret i64 %8
}

define internal noundef nonnull align 8 dereferenceable(56) %struct.Map$$Key$$Key* @nish.Map$$Key$$Key.set(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) %this, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key, %struct.Key* noundef nonnull align 8 dereferenceable(8) %value) #1 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Map$$Key$$Key.probe(%struct.Map$$Key$$Key* %this, %struct.Key* %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp sge i64 %1, 0
  br i1 %2, label %if.then, label %if.else

if.then:
  %3 = load i64, i64* %found.addr, align 8
  %4 = trunc i64 %3 to i32
  call void @nish.Map$$Key$$Key.setValueAt(%struct.Map$$Key$$Key* %this, i32 %4, %struct.Key* %value)
  br label %if.end

if.else:
  %5 = load i64, i64* %found.addr, align 8
  call void @nish.Map$$Key$$Key.insertAt(%struct.Map$$Key$$Key* %this, i64 %5, %struct.Key* %key, %struct.Key* %value)
  br label %if.end

if.end:
  ret %struct.Map$$Key$$Key* %this
}

define internal void @nish.Map$$Key$$Key.walkOpen(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !28
  %2 = add i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !28
  ret void
}

define internal noundef i32 @nish.Map$$Key$$Key.walkNext(%struct.Map$$Key$$Key* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %from) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !32
  %2 = call i32 @nish.nextLive(%struct.nish_array* %1, i32 %from)
  ret i32 %2
}

define internal void @nish.Map$$Key$$Key.walkClose(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !28
  %2 = sub i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !28
  ret void
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Key* @nish.Map$$Key$$Key.valueAt(%struct.Map$$Key$$Key* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, %struct.Key* noundef nonnull align 8 dereferenceable(8) %none) #4 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !31
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !31
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to %struct.Key**
  %14 = getelementptr inbounds %struct.Key*, %struct.Key** %13, i64 %10
  %15 = load %struct.Key*, %struct.Key** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret %struct.Key* %15

if.end:
  ret %struct.Key* %none
}

define internal void @nish.Map$$Key$$Key.setValueAt(%struct.Map$$Key$$Key* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, %struct.Key* noundef nonnull align 8 dereferenceable(8) %value) #0 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !31
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !31
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to %struct.Key**
  %14 = getelementptr inbounds %struct.Key*, %struct.Key** %13, i64 %10
  store %struct.Key* %value, %struct.Key** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$$Key$$Key.insertAt(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) nocapture %this, i64 noundef %absent, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key, %struct.Key* noundef nonnull align 8 dereferenceable(8) %value) #1 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !30
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 8)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %9 to %struct.Key**
  %11 = getelementptr inbounds %struct.Key*, %struct.Key** %10, i64 %4
  store %struct.Key* %key, %struct.Key** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !31
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 8)
  br label %push.store.1

push.store.1:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to %struct.Key**
  %24 = getelementptr inbounds %struct.Key*, %struct.Key** %23, i64 %17
  store %struct.Key* %value, %struct.Key** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8, !tbaa !32
  %29 = load i64, i64* %packed.addr, align 8
  %30 = trunc i64 %29 to i32
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.2

push.store.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %32
  store i32 %30, i32* %39, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = trunc i64 %40 to i32
  call void @nish.Map$$Key$$Key.addOne(%struct.Map$$Key$$Key* %this)
  %42 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 1
  %43 = load %struct.nish_array*, %struct.nish_array** %42, align 8, !tbaa !29
  %44 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 2
  %45 = load i32, i32* %44, align 4, !tbaa !26
  %46 = load i64, i64* %packed.addr, align 8
  %47 = ashr i64 %46, 32
  %48 = trunc i64 %47 to i32
  %49 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %50 = load %struct.nish_array*, %struct.nish_array** %49, align 8, !tbaa !32
  %51 = call i1 @nish.fileAppended(%struct.nish_array* %43, i32 %45, i32 %48, %struct.nish_array* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %if.then, label %if.end

if.then:
  call void @nish.Map$$Key$$Key.rebuild(%struct.Map$$Key$$Key* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$$Key$$Key.addOne(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !27
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !27
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !25
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !25
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$$Key$$Key.rebuild(%struct.Map$$Key$$Key* noundef nonnull align 8 dereferenceable(56) nocapture %this) #1 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !30
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 7
  %6 = load i32, i32* %5, align 4, !tbaa !28
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !29
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !27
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
  %19 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !27
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !30
  %26 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !32
  call void @nish.compactEntries$$Key(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !31
  %30 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !32
  call void @nish.compactEntries$$Key(%struct.nish_array* %29, %struct.nish_array* %31)
  %32 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !32
  call void @nish.compactHashes(%struct.nish_array* %33)
  br label %if.end

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %35 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 1
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8, !tbaa !29
  %36 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %39 = trunc i64 %38 to i32
  %40 = sub nsw i32 %39, 1
  %41 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 2
  store i32 %40, i32* %41, align 4, !tbaa !26
  %42 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %43 = getelementptr inbounds %struct.Map$$Key$$Key, %struct.Map$$Key$$Key* %this, i32 0, i32 6
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !32
  call void @nish.refile(%struct.nish_array* %42, %struct.nish_array* %44)
  ret void
}

define internal void @nish.Set$$Key.constructor(%struct.Set$$Key* noundef nonnull noalias align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !34
  %1 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !35
  %2 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !36
  %3 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  store i32 0, i32* %3, align 4, !tbaa !37
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !9, !noalias !8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !38
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !39
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !40
  ret void
}

define internal noundef i64 @nish.Set$$Key.probe(%struct.Set$$Key* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this, %struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !38
  %2 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !35
  %4 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !40
  %6 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !39
  %8 = call i64 @nish.probeTable$$Key(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, %struct.Key* %key)
  ret i64 %8
}

define internal noundef nonnull align 8 dereferenceable(48) %struct.Set$$Key* @nish.Set$$Key.add(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) %this, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key) #1 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Set$$Key.probe(%struct.Set$$Key* %this, %struct.Key* %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp slt i64 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = load i64, i64* %found.addr, align 8
  call void @nish.Set$$Key.insertAt(%struct.Set$$Key* %this, i64 %3, %struct.Key* %key)
  br label %if.end

if.end:
  ret %struct.Set$$Key* %this
}

define internal void @nish.Set$$Key.walkOpen(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !37
  %2 = add i32 %1, 1
  %3 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !37
  ret void
}

define internal noundef i32 @nish.Set$$Key.walkNext(%struct.Set$$Key* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this, i32 noundef %from) #3 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !40
  %2 = call i32 @nish.nextLive(%struct.nish_array* %1, i32 %from)
  ret i32 %2
}

define internal void @nish.Set$$Key.walkClose(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  %1 = load i32, i32* %0, align 4, !tbaa !37
  %2 = sub i32 %1, 1
  %3 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  store i32 %2, i32* %3, align 4, !tbaa !37
  ret void
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Key* @nish.Set$$Key.keyAt(%struct.Set$$Key* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this, i32 noundef %index, %struct.Key* noundef nonnull align 8 dereferenceable(8) %none) #4 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !39
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !39
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to %struct.Key**
  %14 = getelementptr inbounds %struct.Key*, %struct.Key** %13, i64 %10
  %15 = load %struct.Key*, %struct.Key** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret %struct.Key* %15

if.end:
  ret %struct.Key* %none
}

define internal void @nish.Set$$Key.insertAt(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %this, i64 noundef %absent, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key) #1 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !39
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 8)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %9 to %struct.Key**
  %11 = getelementptr inbounds %struct.Key*, %struct.Key** %10, i64 %4
  store %struct.Key* %key, %struct.Key** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !40
  %16 = load i64, i64* %packed.addr, align 8
  %17 = trunc i64 %16 to i32
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store.1

push.store.1:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = bitcast i8* %24 to i32*
  %26 = getelementptr inbounds i32, i32* %25, i64 %19
  store i32 %17, i32* %26, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = trunc i64 %27 to i32
  call void @nish.Set$$Key.addOne(%struct.Set$$Key* %this)
  %29 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 1
  %30 = load %struct.nish_array*, %struct.nish_array** %29, align 8, !tbaa !38
  %31 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 2
  %32 = load i32, i32* %31, align 4, !tbaa !35
  %33 = load i64, i64* %packed.addr, align 8
  %34 = ashr i64 %33, 32
  %35 = trunc i64 %34 to i32
  %36 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %37 = load %struct.nish_array*, %struct.nish_array** %36, align 8, !tbaa !40
  %38 = call i1 @nish.fileAppended(%struct.nish_array* %30, i32 %32, i32 %35, %struct.nish_array* %37)
  %39 = xor i1 %38, true
  br i1 %39, label %if.then, label %if.end

if.then:
  call void @nish.Set$$Key.rebuild(%struct.Set$$Key* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Set$$Key.addOne(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !36
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !36
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !34
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !34
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Set$$Key.rebuild(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %this) #1 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !39
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 6
  %6 = load i32, i32* %5, align 4, !tbaa !37
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !38
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !36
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
  %19 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !36
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !39
  %26 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !40
  call void @nish.compactEntries$$Key(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !40
  call void @nish.compactHashes(%struct.nish_array* %29)
  br label %if.end

if.end:
  %30 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %31 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 1
  store %struct.nish_array* %30, %struct.nish_array** %31, align 8, !tbaa !38
  %32 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = trunc i64 %34 to i32
  %36 = sub nsw i32 %35, 1
  %37 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 2
  store i32 %36, i32* %37, align 4, !tbaa !35
  %38 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %39 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 5
  %40 = load %struct.nish_array*, %struct.nish_array** %39, align 8, !tbaa !40
  call void @nish.refile(%struct.nish_array* %38, %struct.nish_array* %40)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Set$$Key.walkKeys(%struct.Set$$Key* noundef nonnull readonly align 8 dereferenceable(48) nocapture %this) #4 {
entry:
  %0 = getelementptr inbounds %struct.Set$$Key, %struct.Set$$Key* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !39
  ret %struct.nish_array* %1
}

define internal void @nish.Map$str$arr.$P.constructor(%struct.Map$str$arr.$P* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !42
  %1 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !43
  %2 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !44
  %3 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !45
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !9, !noalias !8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !46
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !47
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !48
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !49
  ret void
}

define internal noundef i64 @nish.Map$str$arr.$P.probe(%struct.Map$str$arr.$P* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !46
  %2 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !43
  %4 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !49
  %6 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !47
  %8 = call i64 @nish.probeTable$str(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, i8* %key)
  ret i64 %8
}

define internal noundef nonnull align 8 dereferenceable(56) %struct.Map$str$arr.$P* @nish.Map$str$arr.$P.set(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) %this, i8* noundef nonnull noalias readonly align 8 %key, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %value) #1 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Map$str$arr.$P.probe(%struct.Map$str$arr.$P* %this, i8* %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp sge i64 %1, 0
  br i1 %2, label %if.then, label %if.else

if.then:
  %3 = load i64, i64* %found.addr, align 8
  %4 = trunc i64 %3 to i32
  call void @nish.Map$str$arr.$P.setValueAt(%struct.Map$str$arr.$P* %this, i32 %4, %struct.nish_array* %value)
  br label %if.end

if.else:
  %5 = load i64, i64* %found.addr, align 8
  call void @nish.Map$str$arr.$P.insertAt(%struct.Map$str$arr.$P* %this, i64 %5, i8* %key, %struct.nish_array* %value)
  br label %if.end

if.end:
  ret %struct.Map$str$arr.$P* %this
}

define internal void @nish.Map$str$arr.$P.walkOpen(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !45
  %2 = add i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !45
  ret void
}

define internal noundef i32 @nish.Map$str$arr.$P.walkNext(%struct.Map$str$arr.$P* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %from) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !49
  %2 = call i32 @nish.nextLive(%struct.nish_array* %1, i32 %from)
  ret i32 %2
}

define internal void @nish.Map$str$arr.$P.walkClose(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !45
  %2 = sub i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !45
  ret void
}

define internal void @nish.Map$str$arr.$P.setValueAt(%struct.Map$str$arr.$P* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %value) #0 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !48
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !48
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to %struct.nish_array**
  %14 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %13, i64 %10
  store %struct.nish_array* %value, %struct.nish_array** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$str$arr.$P.insertAt(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %this, i64 noundef %absent, i8* noundef nonnull noalias readonly align 8 %key, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %value) #1 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !47
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 8)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %9 to i8**
  %11 = getelementptr inbounds i8*, i8** %10, i64 %4
  store i8* %key, i8** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !48
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 8)
  br label %push.store.1

push.store.1:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to %struct.nish_array**
  %24 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %23, i64 %17
  store %struct.nish_array* %value, %struct.nish_array** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8, !tbaa !49
  %29 = load i64, i64* %packed.addr, align 8
  %30 = trunc i64 %29 to i32
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.2

push.store.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %32
  store i32 %30, i32* %39, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = trunc i64 %40 to i32
  call void @nish.Map$str$arr.$P.addOne(%struct.Map$str$arr.$P* %this)
  %42 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 1
  %43 = load %struct.nish_array*, %struct.nish_array** %42, align 8, !tbaa !46
  %44 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 2
  %45 = load i32, i32* %44, align 4, !tbaa !43
  %46 = load i64, i64* %packed.addr, align 8
  %47 = ashr i64 %46, 32
  %48 = trunc i64 %47 to i32
  %49 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %50 = load %struct.nish_array*, %struct.nish_array** %49, align 8, !tbaa !49
  %51 = call i1 @nish.fileAppended(%struct.nish_array* %43, i32 %45, i32 %48, %struct.nish_array* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %if.then, label %if.end

if.then:
  call void @nish.Map$str$arr.$P.rebuild(%struct.Map$str$arr.$P* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$str$arr.$P.addOne(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !44
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !44
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !42
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !42
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$str$arr.$P.rebuild(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %this) #1 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !47
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 7
  %6 = load i32, i32* %5, align 4, !tbaa !45
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !46
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !44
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
  %19 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !44
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !47
  %26 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !49
  call void @nish.compactEntries$str(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !48
  %30 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !49
  call void @nish.compactEntries$arr.$P(%struct.nish_array* %29, %struct.nish_array* %31)
  %32 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !49
  call void @nish.compactHashes(%struct.nish_array* %33)
  br label %if.end

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %35 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 1
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8, !tbaa !46
  %36 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %39 = trunc i64 %38 to i32
  %40 = sub nsw i32 %39, 1
  %41 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 2
  store i32 %40, i32* %41, align 4, !tbaa !43
  %42 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %43 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 6
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !49
  call void @nish.refile(%struct.nish_array* %42, %struct.nish_array* %44)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Map$str$arr.$P.walkValues(%struct.Map$str$arr.$P* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this) #4 {
entry:
  %0 = getelementptr inbounds %struct.Map$str$arr.$P, %struct.Map$str$arr.$P* %this, i32 0, i32 5
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !48
  ret %struct.nish_array* %1
}

define internal void @nish.Map$$Key$i32.constructor(%struct.Map$$Key$i32* noundef nonnull noalias align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !51
  %1 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 2
  store i32 7, i32* %1, align 4, !tbaa !52
  %2 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 3
  store i32 0, i32* %2, align 4, !tbaa !53
  %3 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  store i32 0, i32* %3, align 4, !tbaa !54
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 8, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 8, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = mul i64 8, 4
  %9 = call i8* @nish_alloc_struct(i64 %8)
  call void @llvm.memset.p0i8.i64(i8* align 8 %9, i8 0, i64 %8, i1 false), !alias.scope !9, !noalias !8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %11 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 1
  store %struct.nish_array* %5, %struct.nish_array** %11, align 8, !tbaa !55
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %17 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  store %struct.nish_array* %13, %struct.nish_array** %17, align 8, !tbaa !56
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 0, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* null, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  store %struct.nish_array* %19, %struct.nish_array** %23, align 8, !tbaa !57
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_array*
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  store %struct.nish_array* %25, %struct.nish_array** %29, align 8, !tbaa !58
  ret void
}

define internal noundef i64 @nish.Map$$Key$i32.probe(%struct.Map$$Key$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, %struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %key) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !55
  %2 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 2
  %3 = load i32, i32* %2, align 4, !tbaa !52
  %4 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %5 = load %struct.nish_array*, %struct.nish_array** %4, align 8, !tbaa !58
  %6 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  %7 = load %struct.nish_array*, %struct.nish_array** %6, align 8, !tbaa !56
  %8 = call i64 @nish.probeTable$$Key(%struct.nish_array* %1, i32 %3, %struct.nish_array* %5, %struct.nish_array* %7, %struct.Key* %key)
  ret i64 %8
}

define internal noundef nonnull align 8 dereferenceable(56) %struct.Map$$Key$i32* @nish.Map$$Key$i32.set(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) %this, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key, i32 noundef %value) #1 {
entry:
  %found.addr = alloca i64, align 8
  %0 = call i64 @nish.Map$$Key$i32.probe(%struct.Map$$Key$i32* %this, %struct.Key* %key)
  store i64 %0, i64* %found.addr, align 8
  %1 = load i64, i64* %found.addr, align 8
  %2 = icmp sge i64 %1, 0
  br i1 %2, label %if.then, label %if.else

if.then:
  %3 = load i64, i64* %found.addr, align 8
  %4 = trunc i64 %3 to i32
  call void @nish.Map$$Key$i32.setValueAt(%struct.Map$$Key$i32* %this, i32 %4, i32 %value)
  br label %if.end

if.else:
  %5 = load i64, i64* %found.addr, align 8
  call void @nish.Map$$Key$i32.insertAt(%struct.Map$$Key$i32* %this, i64 %5, %struct.Key* %key, i32 %value)
  br label %if.end

if.end:
  ret %struct.Map$$Key$i32* %this
}

define internal void @nish.Map$$Key$i32.walkOpen(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !54
  %2 = add i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !54
  ret void
}

define internal noundef i32 @nish.Map$$Key$i32.walkNext(%struct.Map$$Key$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %from) #3 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !58
  %2 = call i32 @nish.nextLive(%struct.nish_array* %1, i32 %from)
  ret i32 %2
}

define internal void @nish.Map$$Key$i32.walkClose(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  %1 = load i32, i32* %0, align 4, !tbaa !54
  %2 = sub i32 %1, 1
  %3 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  store i32 %2, i32* %3, align 4, !tbaa !54
  ret void
}

define internal void @nish.Map$$Key$i32.setValueAt(%struct.Map$$Key$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this, i32 noundef %index, i32 noundef %value) #0 {
entry:
  %0 = icmp sge i32 %index, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !57
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %index, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !57
  %10 = sext i32 %index to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 %10
  store i32 %value, i32* %14, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$$Key$i32.insertAt(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this, i64 noundef %absent, %struct.Key* noundef nonnull align 8 dereferenceable(8) %key, i32 noundef %value) #1 {
entry:
  %packed.addr = alloca i64, align 8
  %0 = sub nsw i64 -1, %absent
  store i64 %0, i64* %packed.addr, align 8
  %1 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  %2 = load %struct.nish_array*, %struct.nish_array** %1, align 8, !tbaa !56
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = icmp eq i64 %4, %6
  br i1 %7, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %2, i64 8)
  br label %push.store

push.store:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %10 = bitcast i8* %9 to %struct.Key**
  %11 = getelementptr inbounds %struct.Key*, %struct.Key** %10, i64 %4
  store %struct.Key* %key, %struct.Key** %11, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %12 = add i64 %4, 1
  store i64 %12, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = trunc i64 %12 to i32
  %14 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8, !tbaa !57
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %15, i64 4)
  br label %push.store.1

push.store.1:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 %17
  store i32 %value, i32* %24, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8, !tbaa !58
  %29 = load i64, i64* %packed.addr, align 8
  %30 = trunc i64 %29 to i32
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %34 = load i64, i64* %33, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %35 = icmp eq i64 %32, %34
  br i1 %35, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %28, i64 4)
  br label %push.store.2

push.store.2:
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %32
  store i32 %30, i32* %39, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %40 = add i64 %32, 1
  store i64 %40, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = trunc i64 %40 to i32
  call void @nish.Map$$Key$i32.addOne(%struct.Map$$Key$i32* %this)
  %42 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 1
  %43 = load %struct.nish_array*, %struct.nish_array** %42, align 8, !tbaa !55
  %44 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 2
  %45 = load i32, i32* %44, align 4, !tbaa !52
  %46 = load i64, i64* %packed.addr, align 8
  %47 = ashr i64 %46, 32
  %48 = trunc i64 %47 to i32
  %49 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %50 = load %struct.nish_array*, %struct.nish_array** %49, align 8, !tbaa !58
  %51 = call i1 @nish.fileAppended(%struct.nish_array* %43, i32 %45, i32 %48, %struct.nish_array* %50)
  %52 = xor i1 %51, true
  br i1 %52, label %if.then, label %if.end

if.then:
  call void @nish.Map$$Key$i32.rebuild(%struct.Map$$Key$i32* %this)
  br label %if.end

if.end:
  ret void
}

define internal void @nish.Map$$Key$i32.addOne(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #0 {
entry:
  %live.addr = alloca i32, align 4
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 3
  %1 = load i32, i32* %0, align 4, !tbaa !53
  store i32 %1, i32* %live.addr, align 4
  %2 = load i32, i32* %live.addr, align 4
  %3 = icmp slt i32 %2, 2147483647
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %live.addr, align 4
  %5 = add nsw i32 %4, 1
  %6 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 3
  store i32 %5, i32* %6, align 4, !tbaa !53
  br label %if.end

if.end:
  %7 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !51
  store i32 %8, i32* %size.addr, align 4
  %9 = load i32, i32* %size.addr, align 4
  %10 = icmp slt i32 %9, 2147483647
  br i1 %10, label %if.then.1, label %if.end.1

if.then.1:
  %11 = load i32, i32* %size.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 0
  store i32 %12, i32* %13, align 4, !tbaa !51
  br label %if.end.1

if.end.1:
  ret void
}

define internal void @nish.Map$$Key$i32.rebuild(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %this) #1 {
entry:
  %used.addr = alloca i32, align 4
  %walking.addr = alloca i1, align 1
  %slots.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !56
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %3 = load i64, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %used.addr, align 4
  %5 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 7
  %6 = load i32, i32* %5, align 4, !tbaa !54
  %7 = icmp ugt i32 %6, 0
  store i1 %7, i1* %walking.addr, align 1
  %8 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 1
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !55
  %10 = load i1, i1* %walking.addr, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %used.addr, align 4
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 3
  %13 = load i32, i32* %12, align 4, !tbaa !53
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
  %19 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 3
  %20 = load i32, i32* %19, align 4, !tbaa !53
  %21 = load i32, i32* %used.addr, align 4
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %cond.end ], [ %22, %land.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !56
  %26 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !tbaa !58
  call void @nish.compactEntries$$Key(%struct.nish_array* %25, %struct.nish_array* %27)
  %28 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  %29 = load %struct.nish_array*, %struct.nish_array** %28, align 8, !tbaa !57
  %30 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %31 = load %struct.nish_array*, %struct.nish_array** %30, align 8, !tbaa !58
  call void @nish.compactEntries$i32(%struct.nish_array* %29, %struct.nish_array* %31)
  %32 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %33 = load %struct.nish_array*, %struct.nish_array** %32, align 8, !tbaa !58
  call void @nish.compactHashes(%struct.nish_array* %33)
  br label %if.end

if.end:
  %34 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %35 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 1
  store %struct.nish_array* %34, %struct.nish_array** %35, align 8, !tbaa !55
  %36 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %39 = trunc i64 %38 to i32
  %40 = sub nsw i32 %39, 1
  %41 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 2
  store i32 %40, i32* %41, align 4, !tbaa !52
  %42 = load %struct.nish_array*, %struct.nish_array** %slots.addr, align 8
  %43 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 6
  %44 = load %struct.nish_array*, %struct.nish_array** %43, align 8, !tbaa !58
  call void @nish.refile(%struct.nish_array* %42, %struct.nish_array* %44)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Map$$Key$i32.walkKeys(%struct.Map$$Key$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this) #4 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 4
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !56
  ret %struct.nish_array* %1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.Map$$Key$i32.walkValues(%struct.Map$$Key$i32* noundef nonnull readonly align 8 dereferenceable(56) nocapture %this) #4 {
entry:
  %0 = getelementptr inbounds %struct.Map$$Key$i32, %struct.Map$$Key$i32* %this, i32 0, i32 5
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !57
  ret %struct.nish_array* %1
}

define internal void @nish.forEachValue$str$arr.$P$fn.13.beside$arrow7(%struct.Map$str$arr.$P* noundef nonnull align 8 dereferenceable(56) nocapture %m, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %i.addr = alloca i32, align 4
  %values.addr = alloca %struct.nish_array*, align 8
  call void @nish.Map$str$arr.$P.walkOpen(%struct.Map$str$arr.$P* %m)
  %0 = call i32 @nish.Map$str$arr.$P.walkNext(%struct.Map$str$arr.$P* %m, i32 0)
  store i32 %0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp sge i32 %1, 0
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = call %struct.nish_array* @nish.Map$str$arr.$P.walkValues(%struct.Map$str$arr.$P* %m)
  store %struct.nish_array* %3, %struct.nish_array** %values.addr, align 8
  %4 = load i32, i32* %i.addr, align 4
  %5 = load %struct.nish_array*, %struct.nish_array** %values.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %4, %8
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load %struct.nish_array*, %struct.nish_array** %values.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to %struct.nish_array**
  %16 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %15, i64 %12
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @beside$arrow7(%struct.nish_array* %17, %struct.P* %cap.0)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 2147483647
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  %22 = call i32 @nish.Map$str$arr.$P.walkNext(%struct.Map$str$arr.$P* %m, i32 %21)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %23 = phi i32 [ %22, %cond.true ], [ -1, %cond.false ]
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish.Map$str$arr.$P.walkClose(%struct.Map$str$arr.$P* %m)
  ret void
}

define internal void @nish.forEachElement$$Key$fn.13.beside$arrow8(%struct.Set$$Key* noundef nonnull align 8 dereferenceable(48) nocapture %s, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %i.addr = alloca i32, align 4
  %keys.addr = alloca %struct.nish_array*, align 8
  call void @nish.Set$$Key.walkOpen(%struct.Set$$Key* %s)
  %0 = call i32 @nish.Set$$Key.walkNext(%struct.Set$$Key* %s, i32 0)
  store i32 %0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp sge i32 %1, 0
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = call %struct.nish_array* @nish.Set$$Key.walkKeys(%struct.Set$$Key* %s)
  store %struct.nish_array* %3, %struct.nish_array** %keys.addr, align 8
  %4 = load i32, i32* %i.addr, align 4
  %5 = load %struct.nish_array*, %struct.nish_array** %keys.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %4, %8
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = load %struct.nish_array*, %struct.nish_array** %keys.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %15 = bitcast i8* %14 to %struct.Key**
  %16 = getelementptr inbounds %struct.Key*, %struct.Key** %15, i64 %12
  %17 = load %struct.Key*, %struct.Key** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @beside$arrow8(%struct.Key* %17, %struct.P* %cap.0)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 2147483647
  br i1 %19, label %cond.true, label %cond.false

cond.true:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  %22 = call i32 @nish.Set$$Key.walkNext(%struct.Set$$Key* %s, i32 %21)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %23 = phi i32 [ %22, %cond.true ], [ -1, %cond.false ]
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish.Set$$Key.walkClose(%struct.Set$$Key* %s)
  ret void
}

define internal void @nish.forEachEntry$$Key$i32$fn.13.beside$arrow9(%struct.Map$$Key$i32* noundef nonnull align 8 dereferenceable(56) nocapture %m, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %i.addr = alloca i32, align 4
  %keys.addr = alloca %struct.nish_array*, align 8
  %values.addr = alloca %struct.nish_array*, align 8
  call void @nish.Map$$Key$i32.walkOpen(%struct.Map$$Key$i32* %m)
  %0 = call i32 @nish.Map$$Key$i32.walkNext(%struct.Map$$Key$i32* %m, i32 0)
  store i32 %0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp sge i32 %1, 0
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = call %struct.nish_array* @nish.Map$$Key$i32.walkKeys(%struct.Map$$Key$i32* %m)
  store %struct.nish_array* %3, %struct.nish_array** %keys.addr, align 8
  %4 = call %struct.nish_array* @nish.Map$$Key$i32.walkValues(%struct.Map$$Key$i32* %m)
  store %struct.nish_array* %4, %struct.nish_array** %values.addr, align 8
  %5 = load i32, i32* %i.addr, align 4
  %6 = load %struct.nish_array*, %struct.nish_array** %keys.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %5, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = load %struct.nish_array*, %struct.nish_array** %values.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %11, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.body ], [ %16, %land.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  %18 = load %struct.nish_array*, %struct.nish_array** %values.addr, align 8
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to i32*
  %24 = getelementptr inbounds i32, i32* %23, i64 %20
  %25 = load i32, i32* %24, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %26 = load %struct.nish_array*, %struct.nish_array** %keys.addr, align 8
  %27 = load i32, i32* %i.addr, align 4
  %28 = sext i32 %27 to i64
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %31 = bitcast i8* %30 to %struct.Key**
  %32 = getelementptr inbounds %struct.Key*, %struct.Key** %31, i64 %28
  %33 = load %struct.Key*, %struct.Key** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @beside$arrow9(i32 %25, %struct.Key* %33, %struct.P* %cap.0)
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp slt i32 %34, 2147483647
  br i1 %35, label %cond.true, label %cond.false

cond.true:
  %36 = load i32, i32* %i.addr, align 4
  %37 = add nsw i32 %36, 1
  %38 = call i32 @nish.Map$$Key$i32.walkNext(%struct.Map$$Key$i32* %m, i32 %37)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %39 = phi i32 [ %38, %cond.true ], [ -1, %cond.false ]
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @nish.Map$$Key$i32.walkClose(%struct.Map$$Key$i32* %m)
  ret void
}

define internal noundef i64 @nish.probeTable$$Key(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %keys, %struct.Key* noundef nonnull readonly align 8 dereferenceable(8) nocapture %key) #3 {
entry:
  %h.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %fingerprint.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %word.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = ptrtoint %struct.Key* %key to i64
  %1 = lshr i64 %0, 33
  %2 = xor i64 %0, %1
  %3 = mul i64 %2, -49064778989728563
  %4 = lshr i64 %3, 33
  %5 = xor i64 %3, %4
  %6 = mul i64 %5, -4265267296055464877
  %7 = lshr i64 %6, 33
  %8 = xor i64 %6, %7
  %9 = trunc i64 %8 to i32
  %10 = lshr i64 %8, 32
  %11 = trunc i64 %10 to i32
  %12 = xor i32 %9, %11
  %13 = icmp eq i32 %12, 0
  %14 = select i1 %13, i32 1, i32 %12
  store i32 %14, i32* %h.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %15 = load i32, i32* %h.addr, align 4
  %16 = load i32, i32* %low.addr, align 4
  %17 = xor i32 %16, -1
  %18 = and i32 %15, %17
  store i32 %18, i32* %fingerprint.addr, align 4
  %19 = load i32, i32* %h.addr, align 4
  %20 = call i32 @nish.homeBucket(i32 %19, i32 %mask)
  store i32 %20, i32* %bucket.addr, align 4
  %21 = load i32, i32* %bucket.addr, align 4
  store i32 %21, i32* %b.addr, align 4
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %while.cond

while.cond:
  %34 = load i32, i32* %b.addr, align 4
  %35 = icmp sge i32 %34, 0
  br i1 %35, label %land.rhs, label %land.end

land.rhs:
  %36 = load i32, i32* %b.addr, align 4
  %37 = trunc i64 %23 to i32
  %38 = icmp slt i32 %36, %37
  br label %land.end

land.end:
  %39 = phi i1 [ false, %while.cond ], [ %38, %land.rhs ]
  br i1 %39, label %while.body, label %while.end

while.body:
  %40 = load i32, i32* %b.addr, align 4
  %41 = sext i32 %40 to i64
  %42 = bitcast i8* %25 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 %41
  %44 = load i32, i32* %43, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  store i32 %44, i32* %word.addr, align 4
  %45 = load i32, i32* %word.addr, align 4
  %46 = icmp eq i32 %45, 0
  br i1 %46, label %if.then, label %if.end

if.then:
  %47 = load i32, i32* %b.addr, align 4
  %48 = load i32, i32* %h.addr, align 4
  %49 = tail call i64 @nish.absentAt(i32 %47, i32 %48)
  ret i64 %49

if.end:
  %50 = load i32, i32* %word.addr, align 4
  %51 = load i32, i32* %low.addr, align 4
  %52 = xor i32 %51, -1
  %53 = and i32 %50, %52
  %54 = load i32, i32* %fingerprint.addr, align 4
  %55 = icmp eq i32 %53, %54
  br i1 %55, label %if.then.1, label %if.end.1

if.then.1:
  %56 = load i32, i32* %word.addr, align 4
  %57 = load i32, i32* %low.addr, align 4
  %58 = and i32 %56, %57
  %59 = sub i32 %58, 1
  store i32 %59, i32* %at.addr, align 4
  %60 = load i32, i32* %at.addr, align 4
  %61 = icmp sge i32 %60, 0
  br i1 %61, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %62 = load i32, i32* %at.addr, align 4
  %63 = trunc i64 %27 to i32
  %64 = icmp slt i32 %62, %63
  br label %land.end.4

land.end.4:
  %65 = phi i1 [ false, %if.then.1 ], [ %64, %land.rhs.4 ]
  br i1 %65, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %66 = load i32, i32* %at.addr, align 4
  %67 = sext i32 %66 to i64
  %68 = bitcast i8* %29 to i32*
  %69 = getelementptr inbounds i32, i32* %68, i64 %67
  %70 = load i32, i32* %69, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %71 = load i32, i32* %h.addr, align 4
  %72 = icmp eq i32 %70, %71
  br label %land.end.3

land.end.3:
  %73 = phi i1 [ false, %land.end.4 ], [ %72, %land.rhs.3 ]
  br i1 %73, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %74 = load i32, i32* %at.addr, align 4
  %75 = trunc i64 %31 to i32
  %76 = icmp slt i32 %74, %75
  br label %land.end.2

land.end.2:
  %77 = phi i1 [ false, %land.end.3 ], [ %76, %land.rhs.2 ]
  br i1 %77, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %78 = load i32, i32* %at.addr, align 4
  %79 = sext i32 %78 to i64
  %80 = bitcast i8* %33 to %struct.Key**
  %81 = getelementptr inbounds %struct.Key*, %struct.Key** %80, i64 %79
  %82 = load %struct.Key*, %struct.Key** %81, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %83 = icmp eq %struct.Key* %82, %key
  br label %land.end.1

land.end.1:
  %84 = phi i1 [ false, %land.end.2 ], [ %83, %land.rhs.1 ]
  br i1 %84, label %if.then.2, label %if.end.2

if.then.2:
  %85 = load i32, i32* %b.addr, align 4
  %86 = load i32, i32* %at.addr, align 4
  %87 = tail call i64 @nish.foundAt(i32 %85, i32 %86)
  ret i64 %87

if.end.2:
  br label %if.end.1

if.end.1:
  %88 = load i32, i32* %bucket.addr, align 4
  %89 = add i32 %88, 1
  %90 = load i32, i32* %low.addr, align 4
  %91 = and i32 %89, %90
  store i32 %91, i32* %bucket.addr, align 4
  %92 = load i32, i32* %bucket.addr, align 4
  store i32 %92, i32* %b.addr, align 4
  br label %while.cond

while.end:
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %95 = trunc i64 %94 to i32
  %96 = load i32, i32* %h.addr, align 4
  %97 = tail call i64 @nish.absentAt(i32 %95, i32 %96)
  ret i64 %97
}

define internal void @nish.compactEntries$$Key(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %22 = load i32, i32* %21, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %39 = bitcast i8* %10 to %struct.Key**
  %40 = getelementptr inbounds %struct.Key*, %struct.Key** %39, i64 %38
  %41 = load %struct.Key*, %struct.Key** %40, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %42 = bitcast i8* %10 to %struct.Key**
  %43 = getelementptr inbounds %struct.Key*, %struct.Key** %42, i64 %36
  store %struct.Key* %41, %struct.Key** %43, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %63 = bitcast i8* %62 to %struct.Key**
  %64 = getelementptr inbounds %struct.Key*, %struct.Key** %63, i64 %60
  %65 = load %struct.Key*, %struct.Key** %64, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %while.cond

while.end:
  ret void
}

define internal noundef i64 @nish.probeTable$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %slots, i32 noundef %mask, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %keys, i8* noundef nonnull noalias readonly align 8 %key) #3 {
entry:
  %h.addr = alloca i32, align 4
  %hash.i = alloca i64, align 8
  %hash.v0 = alloca i64, align 8
  %hash.v1 = alloca i64, align 8
  %hash.v2 = alloca i64, align 8
  %hash.v3 = alloca i64, align 8
  %hash.b = alloca i64, align 8
  %low.addr = alloca i32, align 4
  %fingerprint.addr = alloca i32, align 4
  %bucket.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %word.addr = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = bitcast i8* %key to i64*
  %1 = load i64, i64* %0, align 8
  %2 = getelementptr inbounds i8, i8* %key, i64 8
  %3 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 0), align 8
  %4 = load i64, i64* getelementptr inbounds ([2 x i64], [2 x i64]* @nish_hash_key, i64 0, i64 1), align 8
  %5 = xor i64 %3, 8317987319222330741
  store i64 %5, i64* %hash.v0, align 8
  %6 = xor i64 %4, 7237128888997146477
  store i64 %6, i64* %hash.v1, align 8
  %7 = xor i64 %3, 7816392313619706465
  store i64 %7, i64* %hash.v2, align 8
  %8 = xor i64 %4, 8387220255154660723
  store i64 %8, i64* %hash.v3, align 8
  %9 = and i64 %1, -8
  store i64 0, i64* %hash.i, align 8
  br label %hash.test

hash.test:
  %10 = load i64, i64* %hash.i, align 8
  %11 = icmp ult i64 %10, %9
  br i1 %11, label %hash.word, label %hash.tail

hash.word:
  %12 = getelementptr inbounds i8, i8* %2, i64 %10
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 1
  %15 = load i64, i64* %hash.v3, align 8
  %16 = xor i64 %15, %14
  store i64 %16, i64* %hash.v3, align 8
  %17 = load i64, i64* %hash.v0, align 8
  %18 = load i64, i64* %hash.v1, align 8
  %19 = load i64, i64* %hash.v2, align 8
  %20 = load i64, i64* %hash.v3, align 8
  %21 = add i64 %17, %18
  %22 = shl i64 %18, 13
  %23 = lshr i64 %18, 51
  %24 = or i64 %22, %23
  %25 = xor i64 %24, %21
  %26 = shl i64 %21, 32
  %27 = lshr i64 %21, 32
  %28 = or i64 %26, %27
  %29 = add i64 %19, %20
  %30 = shl i64 %20, 16
  %31 = lshr i64 %20, 48
  %32 = or i64 %30, %31
  %33 = xor i64 %32, %29
  %34 = add i64 %28, %33
  %35 = shl i64 %33, 21
  %36 = lshr i64 %33, 43
  %37 = or i64 %35, %36
  %38 = xor i64 %37, %34
  %39 = add i64 %29, %25
  %40 = shl i64 %25, 17
  %41 = lshr i64 %25, 47
  %42 = or i64 %40, %41
  %43 = xor i64 %42, %39
  %44 = shl i64 %39, 32
  %45 = lshr i64 %39, 32
  %46 = or i64 %44, %45
  store i64 %34, i64* %hash.v0, align 8
  store i64 %43, i64* %hash.v1, align 8
  store i64 %46, i64* %hash.v2, align 8
  store i64 %38, i64* %hash.v3, align 8
  %47 = xor i64 %34, %14
  store i64 %47, i64* %hash.v0, align 8
  %48 = add i64 %10, 8
  store i64 %48, i64* %hash.i, align 8
  br label %hash.test

hash.tail:
  %49 = shl i64 %1, 56
  store i64 %49, i64* %hash.b, align 8
  br label %hash.more

hash.more:
  %50 = load i64, i64* %hash.i, align 8
  %51 = icmp ult i64 %50, %1
  br i1 %51, label %hash.byte, label %hash.done

hash.byte:
  %52 = getelementptr inbounds i8, i8* %2, i64 %50
  %53 = load i8, i8* %52
  %54 = zext i8 %53 to i64
  %55 = sub i64 %50, %9
  %56 = shl i64 %55, 3
  %57 = load i64, i64* %hash.b, align 8
  %58 = shl i64 %54, %56
  %59 = or i64 %57, %58
  store i64 %59, i64* %hash.b, align 8
  %60 = add i64 %50, 1
  store i64 %60, i64* %hash.i, align 8
  br label %hash.more

hash.done:
  %61 = load i64, i64* %hash.b, align 8
  %62 = load i64, i64* %hash.v3, align 8
  %63 = xor i64 %62, %61
  store i64 %63, i64* %hash.v3, align 8
  %64 = load i64, i64* %hash.v0, align 8
  %65 = load i64, i64* %hash.v1, align 8
  %66 = load i64, i64* %hash.v2, align 8
  %67 = load i64, i64* %hash.v3, align 8
  %68 = add i64 %64, %65
  %69 = shl i64 %65, 13
  %70 = lshr i64 %65, 51
  %71 = or i64 %69, %70
  %72 = xor i64 %71, %68
  %73 = shl i64 %68, 32
  %74 = lshr i64 %68, 32
  %75 = or i64 %73, %74
  %76 = add i64 %66, %67
  %77 = shl i64 %67, 16
  %78 = lshr i64 %67, 48
  %79 = or i64 %77, %78
  %80 = xor i64 %79, %76
  %81 = add i64 %75, %80
  %82 = shl i64 %80, 21
  %83 = lshr i64 %80, 43
  %84 = or i64 %82, %83
  %85 = xor i64 %84, %81
  %86 = add i64 %76, %72
  %87 = shl i64 %72, 17
  %88 = lshr i64 %72, 47
  %89 = or i64 %87, %88
  %90 = xor i64 %89, %86
  %91 = shl i64 %86, 32
  %92 = lshr i64 %86, 32
  %93 = or i64 %91, %92
  store i64 %81, i64* %hash.v0, align 8
  store i64 %90, i64* %hash.v1, align 8
  store i64 %93, i64* %hash.v2, align 8
  store i64 %85, i64* %hash.v3, align 8
  %94 = xor i64 %81, %61
  store i64 %94, i64* %hash.v0, align 8
  %95 = load i64, i64* %hash.v2, align 8
  %96 = xor i64 %95, 255
  store i64 %96, i64* %hash.v2, align 8
  %97 = load i64, i64* %hash.v0, align 8
  %98 = load i64, i64* %hash.v1, align 8
  %99 = load i64, i64* %hash.v2, align 8
  %100 = load i64, i64* %hash.v3, align 8
  %101 = add i64 %97, %98
  %102 = shl i64 %98, 13
  %103 = lshr i64 %98, 51
  %104 = or i64 %102, %103
  %105 = xor i64 %104, %101
  %106 = shl i64 %101, 32
  %107 = lshr i64 %101, 32
  %108 = or i64 %106, %107
  %109 = add i64 %99, %100
  %110 = shl i64 %100, 16
  %111 = lshr i64 %100, 48
  %112 = or i64 %110, %111
  %113 = xor i64 %112, %109
  %114 = add i64 %108, %113
  %115 = shl i64 %113, 21
  %116 = lshr i64 %113, 43
  %117 = or i64 %115, %116
  %118 = xor i64 %117, %114
  %119 = add i64 %109, %105
  %120 = shl i64 %105, 17
  %121 = lshr i64 %105, 47
  %122 = or i64 %120, %121
  %123 = xor i64 %122, %119
  %124 = shl i64 %119, 32
  %125 = lshr i64 %119, 32
  %126 = or i64 %124, %125
  %127 = add i64 %114, %123
  %128 = shl i64 %123, 13
  %129 = lshr i64 %123, 51
  %130 = or i64 %128, %129
  %131 = xor i64 %130, %127
  %132 = shl i64 %127, 32
  %133 = lshr i64 %127, 32
  %134 = or i64 %132, %133
  %135 = add i64 %126, %118
  %136 = shl i64 %118, 16
  %137 = lshr i64 %118, 48
  %138 = or i64 %136, %137
  %139 = xor i64 %138, %135
  %140 = add i64 %134, %139
  %141 = shl i64 %139, 21
  %142 = lshr i64 %139, 43
  %143 = or i64 %141, %142
  %144 = xor i64 %143, %140
  %145 = add i64 %135, %131
  %146 = shl i64 %131, 17
  %147 = lshr i64 %131, 47
  %148 = or i64 %146, %147
  %149 = xor i64 %148, %145
  %150 = shl i64 %145, 32
  %151 = lshr i64 %145, 32
  %152 = or i64 %150, %151
  %153 = add i64 %140, %149
  %154 = shl i64 %149, 13
  %155 = lshr i64 %149, 51
  %156 = or i64 %154, %155
  %157 = xor i64 %156, %153
  %158 = shl i64 %153, 32
  %159 = lshr i64 %153, 32
  %160 = or i64 %158, %159
  %161 = add i64 %152, %144
  %162 = shl i64 %144, 16
  %163 = lshr i64 %144, 48
  %164 = or i64 %162, %163
  %165 = xor i64 %164, %161
  %166 = add i64 %160, %165
  %167 = shl i64 %165, 21
  %168 = lshr i64 %165, 43
  %169 = or i64 %167, %168
  %170 = xor i64 %169, %166
  %171 = add i64 %161, %157
  %172 = shl i64 %157, 17
  %173 = lshr i64 %157, 47
  %174 = or i64 %172, %173
  %175 = xor i64 %174, %171
  %176 = shl i64 %171, 32
  %177 = lshr i64 %171, 32
  %178 = or i64 %176, %177
  store i64 %166, i64* %hash.v0, align 8
  store i64 %175, i64* %hash.v1, align 8
  store i64 %178, i64* %hash.v2, align 8
  store i64 %170, i64* %hash.v3, align 8
  %179 = xor i64 %166, %175
  %180 = xor i64 %178, %170
  %181 = xor i64 %179, %180
  %182 = trunc i64 %181 to i32
  %183 = lshr i64 %181, 32
  %184 = trunc i64 %183 to i32
  %185 = xor i32 %182, %184
  %186 = icmp eq i32 %185, 0
  %187 = select i1 %186, i32 1, i32 %185
  store i32 %187, i32* %h.addr, align 4
  store i32 %mask, i32* %low.addr, align 4
  %188 = load i32, i32* %h.addr, align 4
  %189 = load i32, i32* %low.addr, align 4
  %190 = xor i32 %189, -1
  %191 = and i32 %188, %190
  store i32 %191, i32* %fingerprint.addr, align 4
  %192 = load i32, i32* %h.addr, align 4
  %193 = call i32 @nish.homeBucket(i32 %192, i32 %mask)
  store i32 %193, i32* %bucket.addr, align 4
  %194 = load i32, i32* %bucket.addr, align 4
  store i32 %194, i32* %b.addr, align 4
  %195 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %196 = load i64, i64* %195, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %197 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 2
  %198 = load i8*, i8** %197, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %200 = load i64, i64* %199, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %201 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %202 = load i8*, i8** %201, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %203 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 0
  %204 = load i64, i64* %203, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %keys, i64 0, i32 2
  %206 = load i8*, i8** %205, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %while.cond

while.cond:
  %207 = load i32, i32* %b.addr, align 4
  %208 = icmp sge i32 %207, 0
  br i1 %208, label %land.rhs, label %land.end

land.rhs:
  %209 = load i32, i32* %b.addr, align 4
  %210 = trunc i64 %196 to i32
  %211 = icmp slt i32 %209, %210
  br label %land.end

land.end:
  %212 = phi i1 [ false, %while.cond ], [ %211, %land.rhs ]
  br i1 %212, label %while.body, label %while.end

while.body:
  %213 = load i32, i32* %b.addr, align 4
  %214 = sext i32 %213 to i64
  %215 = bitcast i8* %198 to i32*
  %216 = getelementptr inbounds i32, i32* %215, i64 %214
  %217 = load i32, i32* %216, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  store i32 %217, i32* %word.addr, align 4
  %218 = load i32, i32* %word.addr, align 4
  %219 = icmp eq i32 %218, 0
  br i1 %219, label %if.then, label %if.end

if.then:
  %220 = load i32, i32* %b.addr, align 4
  %221 = load i32, i32* %h.addr, align 4
  %222 = tail call i64 @nish.absentAt(i32 %220, i32 %221)
  ret i64 %222

if.end:
  %223 = load i32, i32* %word.addr, align 4
  %224 = load i32, i32* %low.addr, align 4
  %225 = xor i32 %224, -1
  %226 = and i32 %223, %225
  %227 = load i32, i32* %fingerprint.addr, align 4
  %228 = icmp eq i32 %226, %227
  br i1 %228, label %if.then.1, label %if.end.1

if.then.1:
  %229 = load i32, i32* %word.addr, align 4
  %230 = load i32, i32* %low.addr, align 4
  %231 = and i32 %229, %230
  %232 = sub i32 %231, 1
  store i32 %232, i32* %at.addr, align 4
  %233 = load i32, i32* %at.addr, align 4
  %234 = icmp sge i32 %233, 0
  br i1 %234, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %235 = load i32, i32* %at.addr, align 4
  %236 = trunc i64 %200 to i32
  %237 = icmp slt i32 %235, %236
  br label %land.end.4

land.end.4:
  %238 = phi i1 [ false, %if.then.1 ], [ %237, %land.rhs.4 ]
  br i1 %238, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %239 = load i32, i32* %at.addr, align 4
  %240 = sext i32 %239 to i64
  %241 = bitcast i8* %202 to i32*
  %242 = getelementptr inbounds i32, i32* %241, i64 %240
  %243 = load i32, i32* %242, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %244 = load i32, i32* %h.addr, align 4
  %245 = icmp eq i32 %243, %244
  br label %land.end.3

land.end.3:
  %246 = phi i1 [ false, %land.end.4 ], [ %245, %land.rhs.3 ]
  br i1 %246, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %247 = load i32, i32* %at.addr, align 4
  %248 = trunc i64 %204 to i32
  %249 = icmp slt i32 %247, %248
  br label %land.end.2

land.end.2:
  %250 = phi i1 [ false, %land.end.3 ], [ %249, %land.rhs.2 ]
  br i1 %250, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %251 = load i32, i32* %at.addr, align 4
  %252 = sext i32 %251 to i64
  %253 = bitcast i8* %206 to i8**
  %254 = getelementptr inbounds i8*, i8** %253, i64 %252
  %255 = load i8*, i8** %254, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %256 = call zeroext i1 @nish_str_eq(i8* %255, i8* %key)
  br label %land.end.1

land.end.1:
  %257 = phi i1 [ false, %land.end.2 ], [ %256, %land.rhs.1 ]
  br i1 %257, label %if.then.2, label %if.end.2

if.then.2:
  %258 = load i32, i32* %b.addr, align 4
  %259 = load i32, i32* %at.addr, align 4
  %260 = tail call i64 @nish.foundAt(i32 %258, i32 %259)
  ret i64 %260

if.end.2:
  br label %if.end.1

if.end.1:
  %261 = load i32, i32* %bucket.addr, align 4
  %262 = add i32 %261, 1
  %263 = load i32, i32* %low.addr, align 4
  %264 = and i32 %262, %263
  store i32 %264, i32* %bucket.addr, align 4
  %265 = load i32, i32* %bucket.addr, align 4
  store i32 %265, i32* %b.addr, align 4
  br label %while.cond

while.end:
  %266 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %slots, i64 0, i32 0
  %267 = load i64, i64* %266, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %268 = trunc i64 %267 to i32
  %269 = load i32, i32* %h.addr, align 4
  %270 = tail call i64 @nish.absentAt(i32 %268, i32 %269)
  ret i64 %270
}

define internal void @nish.compactEntries$str(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %22 = load i32, i32* %21, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %39 = bitcast i8* %10 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %38
  %41 = load i8*, i8** %40, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %42 = bitcast i8* %10 to i8**
  %43 = getelementptr inbounds i8*, i8** %42, i64 %36
  store i8* %41, i8** %43, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %63 = bitcast i8* %62 to i8**
  %64 = getelementptr inbounds i8*, i8** %63, i64 %60
  %65 = load i8*, i8** %64, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactEntries$arr.$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %22 = load i32, i32* %21, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %39 = bitcast i8* %10 to %struct.nish_array**
  %40 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %39, i64 %38
  %41 = load %struct.nish_array*, %struct.nish_array** %40, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %42 = bitcast i8* %10 to %struct.nish_array**
  %43 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %42, i64 %36
  store %struct.nish_array* %41, %struct.nish_array** %43, align 8, !alias.scope !9, !noalias !8, !tbaa !17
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
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %63 = bitcast i8* %62 to %struct.nish_array**
  %64 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %63, i64 %60
  %65 = load %struct.nish_array*, %struct.nish_array** %64, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.compactEntries$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %items, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %hashes) #1 {
entry:
  %used.addr = alloca i32, align 4
  %to.addr = alloca i32, align 4
  %from.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %used.addr, align 4
  store i32 0, i32* %to.addr, align 4
  store i32 0, i32* %from.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hashes, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %22 = load i32, i32* %21, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %41 = load i32, i32* %40, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %42 = bitcast i8* %10 to i32*
  %43 = getelementptr inbounds i32, i32* %42, i64 %36
  store i32 %41, i32* %43, align 4, !alias.scope !9, !noalias !8, !tbaa !22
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
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = trunc i64 %49 to i32
  %51 = load i32, i32* %to.addr, align 4
  %52 = icmp sgt i32 %50, %51
  br i1 %52, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %55 = trunc i64 %54 to i32
  %56 = icmp sgt i32 %55, 0
  br label %land.end.4

land.end.4:
  %57 = phi i1 [ false, %while.cond ], [ %56, %land.rhs.4 ]
  br i1 %57, label %while.body, label %while.end

while.body:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %60 = sub i64 %59, 1
  store i64 %60, i64* %58, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %items, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %63 = bitcast i8* %62 to i32*
  %64 = getelementptr inbounds i32, i32* %63, i64 %60
  %65 = load i32, i32* %64, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  br label %while.cond

while.end:
  ret void
}

define internal noundef i32 @nish.stepTo(i32 noundef %lo, i32 noundef %step, i32 noundef %n) #2 {
entry:
  %0 = sub i32 %n, %lo
  %1 = icmp sgt i32 %0, %step
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = add i32 %lo, %step
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i32 [ %2, %cond.true ], [ %n, %cond.false ]
  ret i32 %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.sortWith$arr.$P$fn.13.beside$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %tmp.addr = alloca %struct.nish_array*, align 8
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %inTmp.addr = alloca i1, align 1
  %width.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = load i32, i32* %n.addr, align 4
  %4 = icmp slt i32 %3, 2
  br i1 %4, label %if.then, label %if.end

if.then:
  ret %struct.nish_array* %xs

if.end:
  %5 = load i32, i32* %n.addr, align 4
  %6 = sext i32 %5 to i64
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 %6, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 %6, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = mul i64 %6, 8
  %12 = call i8* @nish_alloc_struct(i64 %11)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %8, %struct.nish_array** %tmp.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %15 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$arr.$P(%struct.nish_array* %xs, %struct.nish_array* %14, i32 0, i32 %15)
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %16 = load i32, i32* %lo.addr, align 4
  %17 = icmp sge i32 %16, 0
  br i1 %17, label %land.rhs, label %land.end

land.rhs:
  %18 = load i32, i32* %lo.addr, align 4
  %19 = load i32, i32* %n.addr, align 4
  %20 = icmp slt i32 %18, %19
  br label %land.end

land.end:
  %21 = phi i1 [ false, %while.cond ], [ %20, %land.rhs ]
  br i1 %21, label %while.body, label %while.end

while.body:
  %22 = load i32, i32* %lo.addr, align 4
  %23 = load i32, i32* %n.addr, align 4
  %24 = call i32 @nish.stepTo(i32 %22, i32 32, i32 %23)
  store i32 %24, i32* %hi.addr, align 4
  %25 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %26 = load i32, i32* %lo.addr, align 4
  %27 = load i32, i32* %hi.addr, align 4
  call void @nish.insertionRun$arr.$P$fn.13.beside$arrow6(%struct.nish_array* %25, %struct.nish_array* %xs, i32 %26, i32 %27, %struct.P* %cap.0)
  %28 = load i32, i32* %hi.addr, align 4
  store i32 %28, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  store i1 false, i1* %inTmp.addr, align 1
  store i32 32, i32* %width.addr, align 4
  br label %while.cond.1

while.cond.1:
  %29 = load i32, i32* %width.addr, align 4
  %30 = icmp sgt i32 %29, 0
  br i1 %30, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %31 = load i32, i32* %width.addr, align 4
  %32 = load i32, i32* %n.addr, align 4
  %33 = icmp slt i32 %31, %32
  br label %land.end.1

land.end.1:
  %34 = phi i1 [ false, %while.cond.1 ], [ %33, %land.rhs.1 ]
  br i1 %34, label %while.body.1, label %while.end.1

while.body.1:
  %35 = load i1, i1* %inTmp.addr, align 1
  br i1 %35, label %if.then.1, label %if.else

if.then.1:
  %36 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %37 = load i32, i32* %n.addr, align 4
  %38 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$arr.$P$fn.13.beside$arrow6(%struct.nish_array* %36, %struct.nish_array* %xs, i32 %37, i32 %38, %struct.P* %cap.0)
  br label %if.end.1

if.else:
  %39 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %40 = load i32, i32* %n.addr, align 4
  %41 = load i32, i32* %width.addr, align 4
  call void @nish.mergePass$arr.$P$fn.13.beside$arrow6(%struct.nish_array* %xs, %struct.nish_array* %39, i32 %40, i32 %41, %struct.P* %cap.0)
  br label %if.end.1

if.end.1:
  %42 = load i1, i1* %inTmp.addr, align 1
  %43 = xor i1 %42, true
  store i1 %43, i1* %inTmp.addr, align 1
  %44 = load i32, i32* %width.addr, align 4
  %45 = load i32, i32* %width.addr, align 4
  %46 = load i32, i32* %n.addr, align 4
  %47 = call i32 @nish.stepTo(i32 %44, i32 %45, i32 %46)
  store i32 %47, i32* %width.addr, align 4
  br label %while.cond.1

while.end.1:
  %48 = load i1, i1* %inTmp.addr, align 1
  br i1 %48, label %if.then.2, label %if.end.2

if.then.2:
  %49 = load %struct.nish_array*, %struct.nish_array** %tmp.addr, align 8
  %50 = load i32, i32* %n.addr, align 4
  call void @nish.copyRun$arr.$P(%struct.nish_array* %49, %struct.nish_array* %xs, i32 0, i32 %50)
  br label %if.end.2

if.end.2:
  ret %struct.nish_array* %xs
}

define internal void @nish.copyRun$arr.$P(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi) #1 {
entry:
  %k.addr = alloca i32, align 4
  store i32 %lo, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %k.addr, align 4
  %11 = icmp slt i32 %10, %hi
  br label %land.end.2

land.end.2:
  %12 = phi i1 [ false, %for.cond ], [ %11, %land.rhs.2 ]
  br i1 %12, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %13 = load i32, i32* %k.addr, align 4
  %14 = trunc i64 %1 to i32
  %15 = icmp slt i32 %13, %14
  br label %land.end.1

land.end.1:
  %16 = phi i1 [ false, %land.end.2 ], [ %15, %land.rhs.1 ]
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %k.addr, align 4
  %18 = trunc i64 %5 to i32
  %19 = icmp slt i32 %17, %18
  br label %land.end

land.end:
  %20 = phi i1 [ false, %land.end.1 ], [ %19, %land.rhs ]
  br i1 %20, label %for.body, label %for.end

for.body:
  %21 = load i32, i32* %k.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = load i32, i32* %k.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = bitcast i8* %3 to %struct.nish_array**
  %26 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %25, i64 %24
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %28 = bitcast i8* %7 to %struct.nish_array**
  %29 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %28, i64 %22
  store %struct.nish_array* %27, %struct.nish_array** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %for.inc

for.inc:
  %30 = load i32, i32* %k.addr, align 4
  %31 = add nsw i32 %30, 1
  store i32 %31, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.insertionRun$arr.$P$fn.13.beside$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %hi, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %d.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = add i32 %lo, 1
  store i32 %0, i32* %d.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %d.addr, align 4
  %2 = icmp sgt i32 %1, 0
  br i1 %2, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %3 = load i32, i32* %d.addr, align 4
  %4 = icmp slt i32 %3, %hi
  br label %land.end.1

land.end.1:
  %5 = phi i1 [ false, %while.cond ], [ %4, %land.rhs.1 ]
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %d.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br label %land.end

land.end:
  %11 = phi i1 [ false, %land.end.1 ], [ %10, %land.rhs ]
  br i1 %11, label %while.body, label %while.end

while.body:
  %12 = load i32, i32* %d.addr, align 4
  %13 = sub nsw i32 %12, 1
  store i32 %13, i32* %p.addr, align 4
  %14 = load i32, i32* %p.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %18 = bitcast i8* %17 to %struct.nish_array**
  %19 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %18, i64 %15
  %20 = load %struct.nish_array*, %struct.nish_array** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %21 = load i32, i32* %d.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = bitcast i8* %24 to %struct.nish_array**
  %26 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %25, i64 %22
  %27 = load %struct.nish_array*, %struct.nish_array** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %28 = call i32 @beside$arrow6(%struct.nish_array* %20, %struct.nish_array* %27, %struct.P* %cap.0)
  %29 = icmp sgt i32 %28, 0
  %30 = xor i1 %29, true
  br i1 %30, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %31 = load i32, i32* %d.addr, align 4
  %32 = add i32 %31, 1
  store i32 %32, i32* %d.addr, align 4
  br label %while.cond

while.end:
  %33 = load i32, i32* %d.addr, align 4
  %34 = icmp sge i32 %33, %hi
  br i1 %34, label %if.then.1, label %if.end.1

if.then.1:
  %35 = sub i32 %hi, 1
  store i32 %35, i32* %r.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  br label %for.cond

for.cond:
  %44 = load i32, i32* %k.addr, align 4
  %45 = icmp sge i32 %44, 0
  br i1 %45, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %46 = load i32, i32* %k.addr, align 4
  %47 = icmp slt i32 %46, %hi
  br label %land.end.5

land.end.5:
  %48 = phi i1 [ false, %for.cond ], [ %47, %land.rhs.5 ]
  br i1 %48, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %49 = load i32, i32* %k.addr, align 4
  %50 = trunc i64 %37 to i32
  %51 = icmp slt i32 %49, %50
  br label %land.end.4

land.end.4:
  %52 = phi i1 [ false, %land.end.5 ], [ %51, %land.rhs.4 ]
  br i1 %52, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %53 = load i32, i32* %r.addr, align 4
  %54 = icmp sge i32 %53, 0
  br label %land.end.3

land.end.3:
  %55 = phi i1 [ false, %land.end.4 ], [ %54, %land.rhs.3 ]
  br i1 %55, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %56 = load i32, i32* %r.addr, align 4
  %57 = trunc i64 %41 to i32
  %58 = icmp slt i32 %56, %57
  br label %land.end.2

land.end.2:
  %59 = phi i1 [ false, %land.end.3 ], [ %58, %land.rhs.2 ]
  br i1 %59, label %for.body, label %for.end

for.body:
  %60 = load i32, i32* %k.addr, align 4
  %61 = sext i32 %60 to i64
  %62 = load i32, i32* %r.addr, align 4
  %63 = sext i32 %62 to i64
  %64 = bitcast i8* %43 to %struct.nish_array**
  %65 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %64, i64 %63
  %66 = load %struct.nish_array*, %struct.nish_array** %65, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %67 = bitcast i8* %39 to %struct.nish_array**
  %68 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %67, i64 %61
  store %struct.nish_array* %66, %struct.nish_array** %68, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %69 = load i32, i32* %r.addr, align 4
  %70 = sub i32 %69, 1
  store i32 %70, i32* %r.addr, align 4
  br label %for.inc

for.inc:
  %71 = load i32, i32* %k.addr, align 4
  %72 = add nsw i32 %71, 1
  store i32 %72, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void

if.end.1:
  store i32 %lo, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %73 = load i32, i32* %i.addr, align 4
  %74 = icmp sge i32 %73, 0
  br i1 %74, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %75 = load i32, i32* %i.addr, align 4
  %76 = icmp slt i32 %75, %hi
  br label %land.end.6

land.end.6:
  %77 = phi i1 [ false, %for.cond.1 ], [ %76, %land.rhs.6 ]
  br i1 %77, label %for.body.1, label %for.end.1

for.body.1:
  %78 = load i32, i32* %i.addr, align 4
  store i32 %78, i32* %j.addr, align 4
  br label %while.cond.1

while.cond.1:
  %79 = load i32, i32* %j.addr, align 4
  %80 = icmp sgt i32 %79, %lo
  br i1 %80, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %81 = load i32, i32* %j.addr, align 4
  %82 = icmp sgt i32 %81, 0
  br label %land.end.9

land.end.9:
  %83 = phi i1 [ false, %while.cond.1 ], [ %82, %land.rhs.9 ]
  br i1 %83, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %84 = load i32, i32* %j.addr, align 4
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %87 = trunc i64 %86 to i32
  %88 = icmp slt i32 %84, %87
  br label %land.end.8

land.end.8:
  %89 = phi i1 [ false, %land.end.9 ], [ %88, %land.rhs.8 ]
  br i1 %89, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %90 = load i32, i32* %i.addr, align 4
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %92 = load i64, i64* %91, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %93 = trunc i64 %92 to i32
  %94 = icmp slt i32 %90, %93
  br label %land.end.7

land.end.7:
  %95 = phi i1 [ false, %land.end.8 ], [ %94, %land.rhs.7 ]
  br i1 %95, label %while.body.1, label %while.end.1

while.body.1:
  %96 = load i32, i32* %j.addr, align 4
  %97 = sub nsw i32 %96, 1
  store i32 %97, i32* %k.addr.1, align 4
  %98 = load i32, i32* %k.addr.1, align 4
  %99 = sext i32 %98 to i64
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %101 = load i8*, i8** %100, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %102 = bitcast i8* %101 to %struct.nish_array**
  %103 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %102, i64 %99
  %104 = load %struct.nish_array*, %struct.nish_array** %103, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %105 = load i32, i32* %i.addr, align 4
  %106 = sext i32 %105 to i64
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %109 = bitcast i8* %108 to %struct.nish_array**
  %110 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %109, i64 %106
  %111 = load %struct.nish_array*, %struct.nish_array** %110, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %112 = call i32 @beside$arrow6(%struct.nish_array* %104, %struct.nish_array* %111, %struct.P* %cap.0)
  %113 = icmp sgt i32 %112, 0
  %114 = xor i1 %113, true
  br i1 %114, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %115 = load i32, i32* %k.addr.1, align 4
  %116 = icmp slt i32 %115, 0
  br label %lor.end.2

lor.end.2:
  %117 = phi i1 [ true, %while.body.1 ], [ %116, %lor.rhs.2 ]
  br i1 %117, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %118 = load i32, i32* %k.addr.1, align 4
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %121 = trunc i64 %120 to i32
  %122 = icmp sge i32 %118, %121
  br label %lor.end.1

lor.end.1:
  %123 = phi i1 [ true, %lor.end.2 ], [ %122, %lor.rhs.1 ]
  br i1 %123, label %lor.end, label %lor.rhs

lor.rhs:
  %124 = load i32, i32* %j.addr, align 4
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %126 = load i64, i64* %125, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %127 = trunc i64 %126 to i32
  %128 = icmp sge i32 %124, %127
  br label %lor.end

lor.end:
  %129 = phi i1 [ true, %lor.end.1 ], [ %128, %lor.rhs ]
  br i1 %129, label %if.then.2, label %if.end.2

if.then.2:
  br label %while.end.1

if.end.2:
  %130 = load i32, i32* %j.addr, align 4
  %131 = sext i32 %130 to i64
  %132 = load i32, i32* %k.addr.1, align 4
  %133 = sext i32 %132 to i64
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %135 = load i8*, i8** %134, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %136 = bitcast i8* %135 to %struct.nish_array**
  %137 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %136, i64 %133
  %138 = load %struct.nish_array*, %struct.nish_array** %137, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %140 = load i8*, i8** %139, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %141 = bitcast i8* %140 to %struct.nish_array**
  %142 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %141, i64 %131
  store %struct.nish_array* %138, %struct.nish_array** %142, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %143 = load i32, i32* %k.addr.1, align 4
  store i32 %143, i32* %j.addr, align 4
  br label %while.cond.1

while.end.1:
  %144 = load i32, i32* %i.addr, align 4
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %146 = load i64, i64* %145, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %147 = trunc i64 %146 to i32
  %148 = icmp slt i32 %144, %147
  br i1 %148, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %149 = load i32, i32* %j.addr, align 4
  %150 = icmp sge i32 %149, 0
  br label %land.end.11

land.end.11:
  %151 = phi i1 [ false, %while.end.1 ], [ %150, %land.rhs.11 ]
  br i1 %151, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %152 = load i32, i32* %j.addr, align 4
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %154 = load i64, i64* %153, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %155 = trunc i64 %154 to i32
  %156 = icmp slt i32 %152, %155
  br label %land.end.10

land.end.10:
  %157 = phi i1 [ false, %land.end.11 ], [ %156, %land.rhs.10 ]
  br i1 %157, label %if.then.3, label %if.end.3

if.then.3:
  %158 = load i32, i32* %j.addr, align 4
  %159 = sext i32 %158 to i64
  %160 = load i32, i32* %i.addr, align 4
  %161 = sext i32 %160 to i64
  %162 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %163 = load i8*, i8** %162, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %164 = bitcast i8* %163 to %struct.nish_array**
  %165 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %164, i64 %161
  %166 = load %struct.nish_array*, %struct.nish_array** %165, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %167 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %168 = load i8*, i8** %167, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %169 = bitcast i8* %168 to %struct.nish_array**
  %170 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %169, i64 %159
  store %struct.nish_array* %166, %struct.nish_array** %170, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %if.end.3

if.end.3:
  br label %for.inc.1

for.inc.1:
  %171 = load i32, i32* %i.addr, align 4
  %172 = add nsw i32 %171, 1
  store i32 %172, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal void @nish.mergePass$arr.$P$fn.13.beside$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %n, i32 noundef %width, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %lo.addr = alloca i32, align 4
  %mid.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  store i32 0, i32* %lo.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %lo.addr, align 4
  %1 = icmp sge i32 %0, 0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = load i32, i32* %lo.addr, align 4
  %3 = icmp slt i32 %2, %n
  br label %land.end

land.end:
  %4 = phi i1 [ false, %while.cond ], [ %3, %land.rhs ]
  br i1 %4, label %while.body, label %while.end

while.body:
  %5 = load i32, i32* %lo.addr, align 4
  %6 = call i32 @nish.stepTo(i32 %5, i32 %width, i32 %n)
  store i32 %6, i32* %mid.addr, align 4
  %7 = load i32, i32* %mid.addr, align 4
  %8 = call i32 @nish.stepTo(i32 %7, i32 %width, i32 %n)
  store i32 %8, i32* %hi.addr, align 4
  %9 = load i32, i32* %lo.addr, align 4
  %10 = load i32, i32* %mid.addr, align 4
  %11 = load i32, i32* %hi.addr, align 4
  call void @nish.mergeRuns$arr.$P$fn.13.beside$arrow6(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %9, i32 %10, i32 %11, %struct.P* %cap.0)
  %12 = load i32, i32* %hi.addr, align 4
  store i32 %12, i32* %lo.addr, align 4
  br label %while.cond

while.end:
  ret void
}

define internal void @nish.mergeRuns$arr.$P$fn.13.beside$arrow6(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %src, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %lo, i32 noundef %mid, i32 noundef %hi, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %last.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %right.addr = alloca i1, align 1
  %0 = icmp sgt i32 %mid, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %mid, %hi
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %mid, %5
  br label %land.end

land.end:
  %7 = phi i1 [ false, %land.end.1 ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = sub nsw i32 %mid, 1
  store i32 %8, i32* %last.addr, align 4
  %9 = load i32, i32* %last.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = trunc i64 %11 to i32
  %13 = icmp slt i32 %9, %12
  br i1 %13, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %14 = load i32, i32* %last.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %18 = bitcast i8* %17 to %struct.nish_array**
  %19 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %18, i64 %15
  %20 = load %struct.nish_array*, %struct.nish_array** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %21 = sext i32 %mid to i64
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to %struct.nish_array**
  %25 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %24, i64 %21
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %27 = call i32 @beside$arrow6(%struct.nish_array* %20, %struct.nish_array* %26, %struct.P* %cap.0)
  %28 = icmp sgt i32 %27, 0
  %29 = xor i1 %28, true
  br label %land.end.2

land.end.2:
  %30 = phi i1 [ false, %if.then ], [ %29, %land.rhs.2 ]
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish.copyRun$arr.$P(%struct.nish_array* %src, %struct.nish_array* %dst, i32 %lo, i32 %hi)
  ret void

if.end.1:
  br label %if.end

if.end:
  store i32 %lo, i32* %i.addr, align 4
  store i32 %mid, i32* %j.addr, align 4
  store i32 %lo, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %31 = load i32, i32* %k.addr, align 4
  %32 = icmp sge i32 %31, 0
  br i1 %32, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %33 = load i32, i32* %k.addr, align 4
  %34 = icmp slt i32 %33, %hi
  br label %land.end.3

land.end.3:
  %35 = phi i1 [ false, %for.cond ], [ %34, %land.rhs.3 ]
  br i1 %35, label %for.body, label %for.end

for.body:
  %36 = load i32, i32* %i.addr, align 4
  %37 = icmp sge i32 %36, %mid
  store i1 %37, i1* %right.addr, align 1
  %38 = load i1, i1* %right.addr, align 1
  %39 = xor i1 %38, true
  br i1 %39, label %land.rhs.8, label %land.end.8

land.rhs.8:
  %40 = load i32, i32* %j.addr, align 4
  %41 = icmp slt i32 %40, %hi
  br label %land.end.8

land.end.8:
  %42 = phi i1 [ false, %for.body ], [ %41, %land.rhs.8 ]
  br i1 %42, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %43 = load i32, i32* %i.addr, align 4
  %44 = icmp sge i32 %43, 0
  br label %land.end.7

land.end.7:
  %45 = phi i1 [ false, %land.end.8 ], [ %44, %land.rhs.7 ]
  br i1 %45, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %46 = load i32, i32* %i.addr, align 4
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %49 = trunc i64 %48 to i32
  %50 = icmp slt i32 %46, %49
  br label %land.end.6

land.end.6:
  %51 = phi i1 [ false, %land.end.7 ], [ %50, %land.rhs.6 ]
  br i1 %51, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %52 = load i32, i32* %j.addr, align 4
  %53 = icmp sge i32 %52, 0
  br label %land.end.5

land.end.5:
  %54 = phi i1 [ false, %land.end.6 ], [ %53, %land.rhs.5 ]
  br i1 %54, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %55 = load i32, i32* %j.addr, align 4
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = trunc i64 %57 to i32
  %59 = icmp slt i32 %55, %58
  br label %land.end.4

land.end.4:
  %60 = phi i1 [ false, %land.end.5 ], [ %59, %land.rhs.4 ]
  br i1 %60, label %if.then.2, label %if.end.2

if.then.2:
  %61 = load i32, i32* %i.addr, align 4
  %62 = sext i32 %61 to i64
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %65 = bitcast i8* %64 to %struct.nish_array**
  %66 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %65, i64 %62
  %67 = load %struct.nish_array*, %struct.nish_array** %66, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %68 = load i32, i32* %j.addr, align 4
  %69 = sext i32 %68 to i64
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %72 = bitcast i8* %71 to %struct.nish_array**
  %73 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %72, i64 %69
  %74 = load %struct.nish_array*, %struct.nish_array** %73, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %75 = call i32 @beside$arrow6(%struct.nish_array* %67, %struct.nish_array* %74, %struct.P* %cap.0)
  %76 = icmp sgt i32 %75, 0
  store i1 %76, i1* %right.addr, align 1
  br label %if.end.2

if.end.2:
  %77 = load i1, i1* %right.addr, align 1
  br i1 %77, label %if.then.3, label %if.else

if.then.3:
  %78 = load i32, i32* %j.addr, align 4
  %79 = icmp sge i32 %78, 0
  br i1 %79, label %land.rhs.10, label %land.end.10

land.rhs.10:
  %80 = load i32, i32* %j.addr, align 4
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %82 = load i64, i64* %81, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %83 = trunc i64 %82 to i32
  %84 = icmp slt i32 %80, %83
  br label %land.end.10

land.end.10:
  %85 = phi i1 [ false, %if.then.3 ], [ %84, %land.rhs.10 ]
  br i1 %85, label %land.rhs.9, label %land.end.9

land.rhs.9:
  %86 = load i32, i32* %k.addr, align 4
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %89 = trunc i64 %88 to i32
  %90 = icmp slt i32 %86, %89
  br label %land.end.9

land.end.9:
  %91 = phi i1 [ false, %land.end.10 ], [ %90, %land.rhs.9 ]
  br i1 %91, label %if.then.4, label %if.end.4

if.then.4:
  %92 = load i32, i32* %k.addr, align 4
  %93 = sext i32 %92 to i64
  %94 = load i32, i32* %j.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %98 = bitcast i8* %97 to %struct.nish_array**
  %99 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %98, i64 %95
  %100 = load %struct.nish_array*, %struct.nish_array** %99, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %103 = bitcast i8* %102 to %struct.nish_array**
  %104 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %103, i64 %93
  store %struct.nish_array* %100, %struct.nish_array** %104, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %if.end.4

if.end.4:
  %105 = load i32, i32* %j.addr, align 4
  %106 = add i32 %105, 1
  store i32 %106, i32* %j.addr, align 4
  br label %if.end.3

if.else:
  %107 = load i32, i32* %i.addr, align 4
  %108 = icmp sge i32 %107, 0
  br i1 %108, label %land.rhs.12, label %land.end.12

land.rhs.12:
  %109 = load i32, i32* %i.addr, align 4
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %111 = load i64, i64* %110, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %112 = trunc i64 %111 to i32
  %113 = icmp slt i32 %109, %112
  br label %land.end.12

land.end.12:
  %114 = phi i1 [ false, %if.else ], [ %113, %land.rhs.12 ]
  br i1 %114, label %land.rhs.11, label %land.end.11

land.rhs.11:
  %115 = load i32, i32* %k.addr, align 4
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %117 = load i64, i64* %116, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %118 = trunc i64 %117 to i32
  %119 = icmp slt i32 %115, %118
  br label %land.end.11

land.end.11:
  %120 = phi i1 [ false, %land.end.12 ], [ %119, %land.rhs.11 ]
  br i1 %120, label %if.then.5, label %if.end.5

if.then.5:
  %121 = load i32, i32* %k.addr, align 4
  %122 = sext i32 %121 to i64
  %123 = load i32, i32* %i.addr, align 4
  %124 = sext i32 %123 to i64
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %126 = load i8*, i8** %125, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %127 = bitcast i8* %126 to %struct.nish_array**
  %128 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %127, i64 %124
  %129 = load %struct.nish_array*, %struct.nish_array** %128, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %132 = bitcast i8* %131 to %struct.nish_array**
  %133 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %132, i64 %122
  store %struct.nish_array* %129, %struct.nish_array** %133, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %if.end.5

if.end.5:
  %134 = load i32, i32* %i.addr, align 4
  %135 = add i32 %134, 1
  store i32 %135, i32* %i.addr, align 4
  br label %if.end.3

if.end.3:
  br label %for.inc

for.inc:
  %136 = load i32, i32* %k.addr, align 4
  %137 = add nsw i32 %136, 1
  store i32 %137, i32* %k.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.16.callbacks$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %16 = bitcast i8* %6 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %15
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @callbacks$arrow0(%struct.nish_array* %18)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.16.callbacks$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @callbacks$arrow1(%struct.nish_array* %18, %struct.P* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.15.readBack$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %16 = bitcast i8* %6 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %15
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @readBack$arrow0(%struct.nish_array* %18)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.15.readBack$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %16 = bitcast i8* %6 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %15
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @readBack$arrow1(%struct.nish_array* %18)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.13.beside$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @beside$arrow0(%struct.nish_array* %18, %struct.P* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$arr.$P$i32$fn.13.beside$arrow1(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to %struct.nish_array**
  %23 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %22, i64 %19
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %25 = call i32 @beside$arrow1(%struct.nish_array* %24, %struct.P* %cap.0)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !9, !noalias !8, !tbaa !22
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.filter$arr.$P$fn.13.beside$arrow2(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %20 = load i8*, i8** %19, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %21 = bitcast i8* %20 to %struct.nish_array**
  %22 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %21, i64 %18
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  store %struct.nish_array* %23, %struct.nish_array** %x.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %x.addr, align 8
  %25 = call i1 @beside$arrow2(%struct.nish_array* %24, %struct.P* %cap.0)
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %x.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %32 = icmp eq i64 %29, %31
  br i1 %32, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %26, i64 8)
  br label %push.store

push.store:
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %35 = bitcast i8* %34 to %struct.nish_array**
  %36 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %35, i64 %29
  store %struct.nish_array* %27, %struct.nish_array** %36, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %37 = add i64 %29, 1
  store i64 %37, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %38 = trunc i64 %37 to i32
  br label %if.end

if.end:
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

define internal noundef zeroext i1 @nish.some$arr.$P$fn.13.beside$arrow3(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %19 = call i1 @beside$arrow3(%struct.nish_array* %18, %struct.P* %cap.0)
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

define internal noundef zeroext i1 @nish.every$arr.$P$fn.13.beside$arrow4(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %19 = call i1 @beside$arrow4(%struct.nish_array* %18, %struct.P* %cap.0)
  %20 = xor i1 %19, true
  br i1 %20, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  br label %for.inc

for.inc:
  %21 = load i32, i32* %i.addr, align 4
  %22 = add nsw i32 %21, 1
  store i32 %22, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret i1 true
}

define internal noundef i32 @nish.findIndex$arr.$P$fn.13.beside$arrow5(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.P* noundef nonnull readonly align 4 dereferenceable(4) nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  %19 = call i1 @beside$arrow5(%struct.nish_array* %18, %struct.P* %cap.0)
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

define internal void @nish.forEach$arr.$P$fn.13.inside$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %cap.0) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @inside$arrow0(%struct.nish_array* %18, %struct.nish_array* %cap.0)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.forEach$arr.$P$fn.11.over$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %8 = load i64, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to %struct.nish_array**
  %17 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %16, i64 %13
  %18 = load %struct.nish_array*, %struct.nish_array** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  call void @over$arrow0(%struct.nish_array* %18)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @nish.FailureField.constructor(%struct.FailureField* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 0
  store i8* %key, i8** %0, align 8, !tbaa !60
  %1 = getelementptr inbounds %struct.FailureField, %struct.FailureField* %this, i32 0, i32 1
  store i8* %value, i8** %1, align 8, !tbaa !61
  ret void
}

define internal noundef zeroext i1 @nish.visited(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %seen, %struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %link) #4 {
entry:
  %at.addr = alloca %struct.Error*, align 8
  %forof.idx = alloca i64, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %seen, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %6 = bitcast i8* %5 to %struct.Error**
  %7 = getelementptr inbounds %struct.Error*, %struct.Error** %6, i64 %0
  %8 = load %struct.Error*, %struct.Error** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.Error* %8, %struct.Error** %at.addr, align 8
  %9 = load %struct.Error*, %struct.Error** %at.addr, align 8
  %10 = icmp eq %struct.Error* %9, %link
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i1 true

if.end:
  br label %forof.inc

forof.inc:
  %11 = load i64, i64* %forof.idx, align 8
  %12 = add i64 %11, 1
  store i64 %12, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret i1 false
}

define internal void @nish.PlainError.constructor(%struct.PlainError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.errname.PlainError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.textError(i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %text, %struct.Error* null)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

define internal void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* noundef nonnull noalias align 8 dereferenceable(72) nocapture %this, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %context, i1 noundef zeroext %timed, double noundef %time) #0 {
entry:
  %0 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.std.Failure to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  %3 = sext i32 %code to i64
  %4 = getelementptr inbounds [1 x i8*], [1 x i8*]* @.enumstr.Code, i64 0, i64 %3
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 3
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 4
  store i8* bitcast ({ i64, [5 x i8] }* @.errcode.Code to i8*), i8** %7, align 8
  %8 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 5
  store i8* %location, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 6
  store %struct.nish_array* %context, %struct.nish_array** %9, align 8
  %10 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 7
  store double %time, double* %10, align 8
  %11 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 8
  store i1 %shown, i1* %11, align 1
  %12 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 9
  store i1 %timed, i1* %12, align 1
  %13 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %this, i32 0, i32 10
  store i32 %code, i32* %13, align 4
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.arr.$P.$Failure$en$Code* @nish.resultContextText$arr.$P$en$Code(%struct.nish_result.arr.$P.str* noundef nonnull align 8 dereferenceable(24) %r, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = bitcast %struct.nish_result.arr.$P.str* %r to %struct.nish_result.arr.$P.$Failure$en$Code*
  ret %struct.nish_result.arr.$P.$Failure$en$Code* %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 72)
  %4 = bitcast i8* %3 to %struct.Failure$en$Code*
  %5 = getelementptr inbounds %struct.nish_result.arr.$P.str, %struct.nish_result.arr.$P.str* %r, i32 0, i32 2
  %6 = load i8*, i8** %5, align 8
  %7 = call %struct.Error* @nish.textError(i8* %6)
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %4, i32 %code, i8* %message, %struct.Error* %7, i1 %shown, i8* %location, %struct.nish_array* %9, i1 false, double 0x0000000000000000)
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_result.arr.$P.$Failure$en$Code*
  %15 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %14, i32 0, i32 0
  store i1 false, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.arr.$P.$Failure$en$Code, %struct.nish_result.arr.$P.$Failure$en$Code* %14, i32 0, i32 2
  store %struct.Failure$en$Code* %4, %struct.Failure$en$Code** %16, align 8
  ret %struct.nish_result.arr.$P.$Failure$en$Code* %14
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureWrap$en$Code(%struct.Error* noundef nonnull align 8 dereferenceable(24) %cause, i32 noundef %code, i8* noundef nonnull noalias readonly align 8 %message, i1 noundef zeroext %shown, i8* noundef nonnull noalias readonly align 8 %location) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 72)
  %1 = bitcast i8* %0 to %struct.Failure$en$Code*
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %1, i32 %code, i8* %message, %struct.Error* %cause, i1 %shown, i8* %location, %struct.nish_array* %3, i1 false, double 0x0000000000000000)
  ret %struct.Failure$en$Code* %1
}

define internal noundef align 8 %struct.Bad* @nish.failureFindCause$$Bad(%struct.Error* noundef nonnull align 8 dereferenceable(24) %head, %struct.Bad* noundef align 8 %none) #1 {
entry:
  %seen.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %link.addr = alloca %struct.Error*, align 8
  %found.addr = alloca %struct.Bad*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %seen.addr, align 8
  store %struct.Error* %head, %struct.Error** %link.addr, align 8
  br label %while.cond

while.cond:
  %3 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %4 = icmp ne %struct.Error* %3, null
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = trunc i64 %7 to i32
  %9 = icmp slt i32 %8, 64
  br label %land.end

land.end:
  %10 = phi i1 [ false, %while.cond ], [ %9, %land.rhs ]
  br i1 %10, label %while.body, label %while.end

while.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %12 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %13 = call i1 @nish.visited(%struct.nish_array* %11, %struct.Error* %12)
  br i1 %13, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Bad* %none

if.end:
  %14 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %15 = getelementptr inbounds %struct.Error, %struct.Error* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8
  %17 = icmp eq i8* %16, bitcast ({ i64, [4 x i8] }* @.errname.Bad to i8*)
  %18 = bitcast %struct.Error* %14 to %struct.Bad*
  %19 = select i1 %17, %struct.Bad* %18, %struct.Bad* null
  store %struct.Bad* %19, %struct.Bad** %found.addr, align 8
  %20 = load %struct.Bad*, %struct.Bad** %found.addr, align 8
  %21 = icmp ne %struct.Bad* %20, null
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  %22 = load %struct.Bad*, %struct.Bad** %found.addr, align 8
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Bad* %22

if.end.1:
  %23 = load %struct.nish_array*, %struct.nish_array** %seen.addr, align 8
  %24 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %32 = bitcast i8* %31 to %struct.Error**
  %33 = getelementptr inbounds %struct.Error*, %struct.Error** %32, i64 %26
  store %struct.Error* %24, %struct.Error** %33, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %35 = trunc i64 %34 to i32
  %36 = load %struct.Error*, %struct.Error** %link.addr, align 8
  %37 = getelementptr inbounds %struct.Error, %struct.Error* %36, i32 0, i32 2
  %38 = load %struct.Error*, %struct.Error** %37, align 8
  store %struct.Error* %38, %struct.Error** %link.addr, align 8
  br label %while.cond

while.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret %struct.Bad* %none
}

define internal noundef nonnull align 8 dereferenceable(72) %struct.Failure$en$Code* @nish.failureWithContext$en$Code(%struct.Failure$en$Code* noundef nonnull readonly align 8 dereferenceable(72) nocapture %e, i8* noundef nonnull noalias readonly align 8 %key, i8* noundef nonnull noalias readonly align 8 %value) #1 {
entry:
  %context.addr = alloca %struct.nish_array*, align 8
  %field.addr = alloca %struct.FailureField*, align 8
  %forof.idx = alloca i64, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %context.addr, align 8
  %5 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 6
  %6 = load %struct.nish_array*, %struct.nish_array** %5, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %7 = load i64, i64* %forof.idx, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = icmp ult i64 %7, %9
  br i1 %10, label %forof.body, label %forof.end

forof.body:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %12 to %struct.FailureField**
  %14 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %13, i64 %7
  %15 = load %struct.FailureField*, %struct.FailureField** %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.FailureField* %15, %struct.FailureField** %field.addr, align 8
  %16 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %17 = load %struct.FailureField*, %struct.FailureField** %field.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %16, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = bitcast i8* %24 to %struct.FailureField**
  %26 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %25, i64 %19
  store %struct.FailureField* %17, %struct.FailureField** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = trunc i64 %27 to i32
  br label %forof.inc

forof.inc:
  %29 = load i64, i64* %forof.idx, align 8
  %30 = add i64 %29, 1
  store i64 %30, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %31 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %32 = call i8* @nish_alloc_struct(i64 16)
  %33 = bitcast i8* %32 to %struct.FailureField*
  call void @nish.FailureField.constructor(%struct.FailureField* %33, i8* %key, i8* %value)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %31, i64 8)
  br label %push.store.1

push.store.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %41 = bitcast i8* %40 to %struct.FailureField**
  %42 = getelementptr inbounds %struct.FailureField*, %struct.FailureField** %41, i64 %35
  store %struct.FailureField* %33, %struct.FailureField** %42, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = call i8* @nish_alloc_struct(i64 72)
  %46 = bitcast i8* %45 to %struct.Failure$en$Code*
  %47 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 10
  %48 = load i32, i32* %47, align 4
  %49 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 1
  %50 = load i8*, i8** %49, align 8
  %51 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 2
  %52 = load %struct.Error*, %struct.Error** %51, align 8
  %53 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 8
  %54 = load i1, i1* %53, align 1
  %55 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 5
  %56 = load i8*, i8** %55, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %context.addr, align 8
  %58 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 9
  %59 = load i1, i1* %58, align 1
  %60 = getelementptr inbounds %struct.Failure$en$Code, %struct.Failure$en$Code* %e, i32 0, i32 7
  %61 = load double, double* %60, align 8
  call void @nish.Failure$en$Code.constructor(%struct.Failure$en$Code* %46, i32 %48, i8* %50, %struct.Error* %52, i1 %54, i8* %56, %struct.nish_array* %57, i1 %59, double %61)
  ret %struct.Failure$en$Code* %46
}

define internal noundef nonnull align 8 i8* @nish.failureCodeText$en$Code(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*)
}

define internal noundef nonnull align 8 i8* @nish.failureCodeType$en$Code(i32 noundef %_code) #2 {
entry:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.16 to i8*)
}

define internal noundef align 8 %struct.Bad* @nish.failureCast$$Bad(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %_link, %struct.Bad* noundef align 8 %witness) #2 {
entry:
  ret %struct.Bad* %witness
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!62, !63, !64, !65, !66}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Key", !2, i64 0}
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
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{}
!19 = !{i64 24}
!20 = !{i64 8}
!21 = !{!"element i32", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{!"i32", !1, i64 0}
!24 = !{!"Map$$Key$$Key", !23, i64 0, !2, i64 8, !23, i64 16, !23, i64 20, !2, i64 24, !2, i64 32, !2, i64 40, !23, i64 48}
!25 = !{!24, !23, i64 0}
!26 = !{!24, !23, i64 16}
!27 = !{!24, !23, i64 20}
!28 = !{!24, !23, i64 48}
!29 = !{!24, !2, i64 8}
!30 = !{!24, !2, i64 24}
!31 = !{!24, !2, i64 32}
!32 = !{!24, !2, i64 40}
!33 = !{!"Set$$Key", !23, i64 0, !2, i64 8, !23, i64 16, !23, i64 20, !2, i64 24, !2, i64 32, !23, i64 40}
!34 = !{!33, !23, i64 0}
!35 = !{!33, !23, i64 16}
!36 = !{!33, !23, i64 20}
!37 = !{!33, !23, i64 40}
!38 = !{!33, !2, i64 8}
!39 = !{!33, !2, i64 24}
!40 = !{!33, !2, i64 32}
!41 = !{!"Map$str$arr.$P", !23, i64 0, !2, i64 8, !23, i64 16, !23, i64 20, !2, i64 24, !2, i64 32, !2, i64 40, !23, i64 48}
!42 = !{!41, !23, i64 0}
!43 = !{!41, !23, i64 16}
!44 = !{!41, !23, i64 20}
!45 = !{!41, !23, i64 48}
!46 = !{!41, !2, i64 8}
!47 = !{!41, !2, i64 24}
!48 = !{!41, !2, i64 32}
!49 = !{!41, !2, i64 40}
!50 = !{!"Map$$Key$i32", !23, i64 0, !2, i64 8, !23, i64 16, !23, i64 20, !2, i64 24, !2, i64 32, !2, i64 40, !23, i64 48}
!51 = !{!50, !23, i64 0}
!52 = !{!50, !23, i64 16}
!53 = !{!50, !23, i64 20}
!54 = !{!50, !23, i64 48}
!55 = !{!50, !2, i64 8}
!56 = !{!50, !2, i64 24}
!57 = !{!50, !2, i64 32}
!58 = !{!50, !2, i64 40}
!59 = !{!"FailureField", !2, i64 0, !2, i64 8}
!60 = !{!59, !2, i64 0}
!61 = !{!59, !2, i64 8}
!62 = !{i32 8, !"cf-protection-branch", i32 1}
!63 = !{i32 8, !"cf-protection-return", i32 1}
!64 = !{i32 8, !"branch-target-enforcement", i32 1}
!65 = !{i32 8, !"sign-return-address", i32 1}
!66 = !{i32 4, !"probe-stack", !"inline-asm"}
