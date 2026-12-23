%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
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

define void @nish_main() #0 {
entry:
  %bs.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = call i8* @nish_alloc_struct(i64 1)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %6 = bitcast i8* %4 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 0
  %8 = zext i1 true to i8
  store i8 %8, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %1, %struct.nish_array** %bs.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %10 = call %struct.nish_array* @nish.grow$bool(%struct.nish_array* %9, i32 2)
  %11 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %17 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = icmp ult i64 0, %19
  br i1 %20, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %19)
  unreachable

bounds.ok:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = bitcast i8* %22 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 0
  %25 = load i8, i8* %24, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %26 = trunc i8 %25 to i1
  %27 = select i1 %26, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %28 = call i8* @nish_str_concat(i8* %16, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %30 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ult i64 1, %32
  br i1 %33, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %32)
  unreachable

bounds.ok.1:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 1
  %38 = load i8, i8* %37, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %39 = trunc i8 %38 to i1
  %40 = select i1 %39, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %41 = call i8* @nish_str_concat(i8* %29, i8* %40)
  call void @nish_print(i8* %41)
  %42 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %45 = bitcast i8* %44 to i8*
  %46 = getelementptr inbounds i8, i8* %45, i64 1
  %47 = zext i1 true to i8
  store i8 %47, i8* %46, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %48 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = sub i64 %50, 1
  store i64 %51, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %54 = bitcast i8* %53 to i8*
  %55 = getelementptr inbounds i8, i8* %54, i64 %51
  %56 = load i8, i8* %55, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %57 = trunc i8 %56 to i1
  %58 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %59 = call %struct.nish_array* @nish.grow$bool(%struct.nish_array* %58, i32 2)
  %60 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = trunc i64 %62 to i32
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %66 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = icmp ult i64 0, %68
  br i1 %69, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %68)
  unreachable

bounds.ok.2:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %72 = bitcast i8* %71 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 0
  %74 = load i8, i8* %73, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %75 = trunc i8 %74 to i1
  %76 = select i1 %75, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %77 = call i8* @nish_str_concat(i8* %65, i8* %76)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %79 = load %struct.nish_array*, %struct.nish_array** %bs.addr, align 8
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = icmp ult i64 1, %81
  br i1 %82, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 1, i64 %81)
  unreachable

bounds.ok.3:
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %85 = bitcast i8* %84 to i8*
  %86 = getelementptr inbounds i8, i8* %85, i64 1
  %87 = load i8, i8* %86, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %88 = trunc i8 %87 to i1
  %89 = select i1 %88, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*)
  %90 = call i8* @nish_str_concat(i8* %78, i8* %89)
  call void @nish_print(i8* %90)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.grow$bool(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs, i32 noundef %n) #0 {
entry:
  %len.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fresh.addr = alloca %struct.nish_array*, align 8
  %j.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %len.addr, align 4
  %3 = load i32, i32* %len.addr, align 4
  %4 = icmp sgt i32 %n, %3
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %len.addr, align 4
  %6 = sub nsw i32 %n, %5
  store i32 %6, i32* %k.addr, align 4
  %7 = load i32, i32* %k.addr, align 4
  %8 = icmp sgt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = load i32, i32* %k.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = add nsw i64 %12, %10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = icmp ult i64 %15, %13
  br i1 %16, label %grow.move, label %grow.fill

grow.move:
  %17 = call i8* @nish_alloc_struct(i64 %13)
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %17, i8* %19, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %17, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %13, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %grow.fill

grow.fill:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %12
  call void @llvm.memset.p0i8.i64(i8* %25, i8 0, i64 %10, i1 false), !alias.scope !4, !noalias !3
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %13, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_array*
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  store i64 0, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  store i8* null, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %28, %struct.nish_array** %fresh.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %32 = load i32, i32* %k.addr, align 4
  %33 = load i32, i32* %j.addr, align 4
  %34 = icmp slt i32 %33, %32
  br i1 %34, label %append.check, label %append.slow

append.check:
  %35 = sub nsw i32 %32, 1
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %33)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  %39 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 0, i32 %35)
  %40 = extractvalue { i32, i1 } %39, 0
  %41 = extractvalue { i32, i1 } %39, 1
  %42 = or i1 %38, %41
  br i1 %42, label %append.slow, label %append.range

append.range:
  %43 = sext i32 %37 to i64
  %44 = sext i32 %40 to i64
  %45 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %46 = icmp slt i64 %43, 0
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = icmp uge i64 %44, %48
  %50 = or i1 %46, %49
  br i1 %50, label %append.slow, label %append.room

append.room:
  %51 = sext i32 %32 to i64
  %52 = sext i32 %33 to i64
  %53 = sub nsw i64 %51, %52
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %55 = load i64, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = add i64 %55, %53
  %57 = icmp ugt i64 %56, 2147483647
  br i1 %57, label %append.slow, label %append.cap

append.cap:
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = icmp ult i64 %59, %56
  br i1 %60, label %append.empty, label %append.copy

append.empty:
  %61 = icmp eq i64 %55, 0
  br i1 %61, label %append.exact, label %append.grow

append.exact:
  %62 = call i8* @nish_alloc_struct(i64 %53)
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  store i8* %62, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  store i64 %56, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %append.copy

append.grow:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %59, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %append.cap

append.copy:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %68 = bitcast i8* %67 to i8*
  %69 = getelementptr inbounds i8, i8* %68, i64 %55
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %72 = bitcast i8* %71 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 %43
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %69, i8* %73, i64 %53, i1 false), !alias.scope !4, !noalias !3
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  store i64 %56, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.end

append.slow:
  br label %for.cond

for.cond:
  %75 = load i32, i32* %j.addr, align 4
  %76 = icmp sge i32 %75, 0
  br i1 %76, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %77 = load i32, i32* %j.addr, align 4
  %78 = load i32, i32* %k.addr, align 4
  %79 = icmp slt i32 %77, %78
  br label %land.end.1

land.end.1:
  %80 = phi i1 [ false, %for.cond ], [ %79, %land.rhs.1 ]
  br i1 %80, label %land.rhs, label %land.end

land.rhs:
  %81 = load i32, i32* %j.addr, align 4
  %82 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %84 = load i64, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = trunc i64 %84 to i32
  %86 = icmp slt i32 %81, %85
  br label %land.end

land.end:
  %87 = phi i1 [ false, %land.end.1 ], [ %86, %land.rhs ]
  br i1 %87, label %for.body, label %for.end

for.body:
  %88 = load %struct.nish_array*, %struct.nish_array** %fresh.addr, align 8
  %89 = load i32, i32* %j.addr, align 4
  %90 = sext i32 %89 to i64
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %93 = bitcast i8* %92 to i8*
  %94 = getelementptr inbounds i8, i8* %93, i64 %90
  %95 = load i8, i8* %94, align 1, !alias.scope !4, !noalias !3, !tbaa !14, !range !15
  %96 = trunc i8 %95 to i1
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %98 = load i64, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 1
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %101 = icmp eq i64 %98, %100
  br i1 %101, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %xs, i64 1)
  br label %push.store

push.store:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %103 to i8*
  %105 = getelementptr inbounds i8, i8* %104, i64 %98
  %106 = zext i1 %96 to i8
  store i8 %106, i8* %105, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %107 = add i64 %98, 1
  store i64 %107, i64* %97, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %108 = trunc i64 %107 to i32
  br label %for.inc

for.inc:
  %109 = load i32, i32* %j.addr, align 4
  %110 = add nsw i32 %109, 1
  store i32 %110, i32* %j.addr, align 4
  br label %for.cond

for.end:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret %struct.nish_array* %xs
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!13 = !{!"element i1", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i8 0, i8 2}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
