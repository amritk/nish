%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"build/test/region_per_target_\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c".ts\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"// tag \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"import { Op\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c" } from \22./op\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"\22\0A\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"export const call\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c" = () => send(Op\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c")\0A\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" parts, \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c" bytes written\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"the process arena moved \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"unreadable\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noundef i64 @nish_region_new() #3
declare i8* @nish_region_enter(i64 noundef) #3
declare void @nish_region_leave(i64 noundef, i8*) #3
declare void @nish_region_free(i64 noundef) #3
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #3
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #5
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #5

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

define internal noundef nonnull align 8 i8* @pathOf(i32 noundef %tag) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %tag)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [30 x i8] }* @.str.0 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*))
  ret i8* %2
}

define hidden noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @open$(i32 noundef %tag) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %1, %struct.nish_array** %parts.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %6 = call i8* @nish_str_from_i32(i32 %tag)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = trunc i64 %18 to i32
  %20 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  ret %struct.nish_array* %20
}

define hidden noundef i32 @addImport$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %parts, i32 noundef %operation) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %operation)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [14 x i8] }* @.str.5 to i8*))
  %3 = call i8* @nish_str_from_i32(i32 %operation)
  %4 = call i8* @nish_str_concat(i8* %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [3 x i8] }* @.str.6 to i8*))
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %parts, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %5, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = trunc i64 %18 to i32
  ret i32 %19
}

define hidden noundef i32 @addCall$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %parts, i32 noundef %operation) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %operation)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.7 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [17 x i8] }* @.str.8 to i8*))
  %3 = call i8* @nish_str_from_i32(i32 %operation)
  %4 = call i8* @nish_str_concat(i8* %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %parts, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %5, i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %19 = trunc i64 %18 to i32
  ret i32 %19
}

define hidden noundef i32 @save$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %parts, i32 noundef %tag) #0 {
entry:
  %text.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %wrote.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*) to i64*
  %3 = load i64, i64* %2, align 8
  %4 = sub i64 %1, 1
  %5 = mul i64 %3, %4
  %6 = icmp eq i64 %1, 0
  %7 = select i1 %6, i64 0, i64 %5
  store i64 %7, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %8 = load i64, i64* %join.at, align 8
  %9 = icmp ult i64 %8, %1
  br i1 %9, label %join.sum.body, label %join.copy

join.sum.body:
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %12 = bitcast i8* %11 to i8**
  %13 = getelementptr inbounds i8*, i8** %12, i64 %8
  %14 = load i8*, i8** %13, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = load i64, i64* %join.total, align 8
  %16 = bitcast i8* %14 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = add i64 %15, %17
  store i64 %18, i64* %join.total, align 8
  %19 = add i64 %8, 1
  store i64 %19, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %20 = load i64, i64* %join.total, align 8
  %21 = icmp ugt i64 %20, 2147483647
  %22 = add i64 %20, 9
  %23 = select i1 %21, i64 4611686018427387904, i64 %22
  %24 = call i8* @nish_alloc_struct(i64 %23)
  %25 = bitcast i8* %24 to i64*
  store i64 %20, i64* %25, align 8
  %26 = getelementptr inbounds i8, i8* %24, i64 8
  store i8* %26, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %27 = load i64, i64* %join.at, align 8
  %28 = icmp ult i64 %27, %1
  br i1 %28, label %join.part, label %join.end

join.part:
  %29 = load i8*, i8** %join.p, align 8
  %30 = icmp eq i64 %27, 0
  %31 = select i1 %30, i64 0, i64 %3
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %29, i8* %32, i64 %31, i1 false)
  %33 = getelementptr inbounds i8, i8* %29, i64 %31
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 %27
  %38 = load i8*, i8** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = getelementptr inbounds i8, i8* %38, i64 8
  %42 = icmp eq i64 %40, 1
  br i1 %42, label %join.byte, label %join.bulk

join.byte:
  %43 = load i8, i8* %41, align 1
  store i8 %43, i8* %33, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %33, i8* %41, i64 %40, i1 false)
  br label %join.next

join.next:
  %44 = getelementptr inbounds i8, i8* %33, i64 %40
  store i8* %44, i8** %join.p, align 8
  %45 = add i64 %27, 1
  store i64 %45, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %46 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %46, align 1
  store i8* %24, i8** %text.addr, align 8
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @pathOf(i32 %tag)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  %50 = load i8*, i8** %text.addr, align 8
  %51 = call i32 @nish_write_file(i8* %49, i8* %50)
  %52 = icmp eq i32 %51, 0
  %53 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %52, i1* %53, align 1
  %54 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %51, i32* %54, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj, %struct.nish_result.void.i32** %wrote.addr, align 8
  %55 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %55, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  %58 = xor i1 %57, true
  %59 = call i1 @llvm.expect.i1(i1 %58, i1 false)
  br i1 %59, label %cond.true, label %cond.false

cond.true:
  %60 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %wrote.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %60, i32 0, i32 1
  %62 = load i32, i32* %61, align 4
  %63 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 0, i32 %62)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end

cond.false:
  %66 = load i8*, i8** %text.addr, align 8
  %67 = bitcast i8* %66 to i64*
  %68 = load i64, i64* %67, align 8
  %69 = trunc i64 %68 to i32
  br label %cond.end

cond.end:
  %70 = phi i32 [ %64, %ovf.ok ], [ %69, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %70

ovf.fail:
  call void @nish_panic_overflow(i32 3)
  unreachable
}

define hidden noundef i32 @count$(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %parts) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %parts, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  ret i32 %2
}

define noundef i32 @nish_main() #0 {
entry:
  %targets.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %tag.addr = alloca i32, align 4
  %opened.addr = alloca i64, align 8
  %operation.addr = alloca i32, align 4
  %operation.addr.1 = alloca i32, align 4
  %parts.addr = alloca i32, align 4
  %written.addr = alloca i32, align 4
  %tag.addr.1 = alloca i32, align 4
  %target.addr = alloca i64, align 8
  %moved.addr = alloca i64, align 8
  %tag.addr.2 = alloca i32, align 4
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %targets.addr, align 8
  store i32 0, i32* %tag.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %tag.addr, align 4
  %4 = icmp slt i32 %3, 3
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %targets.addr, align 8
  %6 = load i32, i32* %tag.addr, align 4
  %7 = call i64 @nish.regionWith$i32$arr.str$fn.4.open(i32 %6)
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i64*
  %16 = getelementptr inbounds i64, i64* %15, i64 %9
  store i64 %7, i64* %16, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc

for.inc:
  %19 = load i32, i32* %tag.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %tag.addr, align 4
  br label %for.cond

for.end:
  %21 = call i64 @nish_arena_mark()
  store i64 %21, i64* %opened.addr, align 8
  store i32 0, i32* %operation.addr, align 4
  br label %for.cond.1

for.cond.1:
  %22 = load i32, i32* %operation.addr, align 4
  %23 = icmp slt i32 %22, 7
  br i1 %23, label %for.body.1, label %for.end.1

for.body.1:
  %24 = load %struct.nish_array*, %struct.nish_array** %targets.addr, align 8
  %25 = load i32, i32* %operation.addr, align 4
  %26 = srem i32 %25, 3
  %27 = sext i32 %26 to i64
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = icmp ult i64 %27, %29
  br i1 %30, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %27, i64 %29)
  unreachable

bounds.ok:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %33 = bitcast i8* %32 to i64*
  %34 = getelementptr inbounds i64, i64* %33, i64 %27
  %35 = load i64, i64* %34, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %36 = load i32, i32* %operation.addr, align 4
  %37 = call i32 @nish.enterWith$arr.str$i32$i32$fn.9.addImport(i64 %35, i32 %36)
  br label %for.inc.1

for.inc.1:
  %38 = load i32, i32* %operation.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %operation.addr, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %operation.addr.1, align 4
  br label %for.cond.2

for.cond.2:
  %40 = load i32, i32* %operation.addr.1, align 4
  %41 = icmp slt i32 %40, 7
  br i1 %41, label %for.body.2, label %for.end.2

for.body.2:
  %42 = load %struct.nish_array*, %struct.nish_array** %targets.addr, align 8
  %43 = load i32, i32* %operation.addr.1, align 4
  %44 = srem i32 %43, 3
  %45 = sext i32 %44 to i64
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %47 = load i64, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = icmp ult i64 %45, %47
  br i1 %48, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %45, i64 %47)
  unreachable

bounds.ok.1:
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %51 = bitcast i8* %50 to i64*
  %52 = getelementptr inbounds i64, i64* %51, i64 %45
  %53 = load i64, i64* %52, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %54 = load i32, i32* %operation.addr.1, align 4
  %55 = call i32 @nish.enterWith$arr.str$i32$i32$fn.7.addCall(i64 %53, i32 %54)
  br label %for.inc.2

for.inc.2:
  %56 = load i32, i32* %operation.addr.1, align 4
  %57 = add nsw i32 %56, 1
  store i32 %57, i32* %operation.addr.1, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %parts.addr, align 4
  store i32 0, i32* %written.addr, align 4
  store i32 0, i32* %tag.addr.1, align 4
  %58 = load %struct.nish_array*, %struct.nish_array** %targets.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.3

for.cond.3:
  %63 = load i32, i32* %tag.addr.1, align 4
  %64 = trunc i64 %60 to i32
  %65 = icmp slt i32 %63, %64
  br i1 %65, label %for.body.3, label %for.end.3

for.body.3:
  %66 = load i32, i32* %tag.addr.1, align 4
  %67 = sext i32 %66 to i64
  %68 = bitcast i8* %62 to i64*
  %69 = getelementptr inbounds i64, i64* %68, i64 %67
  %70 = load i64, i64* %69, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store i64 %70, i64* %target.addr, align 8
  %71 = load i32, i32* %parts.addr, align 4
  %72 = load i64, i64* %target.addr, align 8
  %73 = call i32 @nish.enter$arr.str$i32$fn.5.count(i64 %72)
  %74 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %71, i32 %73)
  %75 = extractvalue { i32, i1 } %74, 0
  %76 = extractvalue { i32, i1 } %74, 1
  br i1 %76, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %75, i32* %parts.addr, align 4
  %77 = load i32, i32* %written.addr, align 4
  %78 = load i64, i64* %target.addr, align 8
  %79 = load i32, i32* %tag.addr.1, align 4
  %80 = call i32 @nish.enterWith$arr.str$i32$i32$fn.4.save(i64 %78, i32 %79)
  %81 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %77, i32 %80)
  %82 = extractvalue { i32, i1 } %81, 0
  %83 = extractvalue { i32, i1 } %81, 1
  br i1 %83, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %82, i32* %written.addr, align 4
  %84 = load i64, i64* %target.addr, align 8
  call void @nish.free$arr.str(i64 %84)
  br label %for.inc.3

for.inc.3:
  %85 = load i32, i32* %tag.addr.1, align 4
  %86 = add nsw i32 %85, 1
  store i32 %86, i32* %tag.addr.1, align 4
  br label %for.cond.3

for.end.3:
  %87 = call i64 @nish_arena_mark()
  %88 = load i64, i64* %opened.addr, align 8
  %89 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %87, i64 %88)
  %90 = extractvalue { i64, i1 } %89, 0
  %91 = extractvalue { i64, i1 } %89, 1
  br i1 %91, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i64 %90, i64* %moved.addr, align 8
  %92 = load i32, i32* %parts.addr, align 4
  %93 = call i8* @nish_str_from_i32(i32 %92)
  %94 = call i8* @nish_str_concat(i8* %93, i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*))
  %95 = load i32, i32* %written.addr, align 4
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* %94, i8* %96)
  %98 = call i8* @nish_str_concat(i8* %97, i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*))
  call void @nish_print(i8* %98)
  %99 = load i64, i64* %moved.addr, align 8
  %100 = call i8* @nish_str_from_i64(i64 %99)
  %101 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.13 to i8*), i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*))
  call void @nish_print(i8* %102)
  store i32 0, i32* %tag.addr.2, align 4
  br label %for.cond.4

for.cond.4:
  %103 = load i32, i32* %tag.addr.2, align 4
  %104 = icmp slt i32 %103, 3
  br i1 %104, label %for.body.4, label %for.end.4

for.body.4:
  %105 = load i32, i32* %tag.addr.2, align 4
  %106 = call i64 @nish_arena_mark()
  %107 = call i8* @pathOf(i32 %105)
  %108 = call i8* @nish_arena_keep(i64 %106, i8* %107)
  %109 = call i32 @nish_read_file(i8* %108, i8** %read.out)
  %110 = load i8*, i8** %read.out, align 8
  %111 = call i8* @nish_alloc_struct(i64 24)
  %112 = bitcast i8* %111 to %struct.nish_result.str.i32*
  %113 = icmp eq i32 %109, 0
  %114 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %112, i32 0, i32 0
  store i1 %113, i1* %114, align 1
  %115 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %112, i32 0, i32 1
  store i8* %110, i8** %115, align 8
  %116 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %112, i32 0, i32 2
  store i32 %109, i32* %116, align 4
  %117 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %112, i32 0, i32 0
  %118 = load i1, i1* %117, align 1
  br i1 %118, label %res.ok, label %res.alt

res.ok:
  %119 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %112, i32 0, i32 1
  %120 = load i8*, i8** %119, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %121 = phi i8* [ %120, %res.ok ], [ bitcast ({ i64, [11 x i8] }* @.str.15 to i8*), %res.alt ]
  call void @nish_print(i8* %121)
  br label %for.inc.4

for.inc.4:
  %122 = load i32, i32* %tag.addr.2, align 4
  %123 = add nsw i32 %122, 1
  store i32 %123, i32* %tag.addr.2, align 4
  br label %for.cond.4

for.end.4:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 0, %for.body.3 ], [ 0, %ovf.ok ], [ 1, %for.end.3 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef i64 @nish.handleNew() #0 {
entry:
  %0 = call i64 @nish_region_new()
  ret i64 %0
}

define internal void @nish.open(i64 noundef %h) #0 {
entry:
  call i8* @nish_region_enter(i64 %h)
  ret void
}

define internal noundef i64 @nish.regionWith$i32$arr.str$fn.4.open(i32 noundef %arg) #0 {
entry:
  %h.addr = alloca i64, align 8
  %0 = call i64 @nish.handleNew()
  store i64 %0, i64* %h.addr, align 8
  %1 = load i64, i64* %h.addr, align 8
  call void @nish.open(i64 %1)
  %2 = load i64, i64* %h.addr, align 8
  %3 = call %struct.nish_array* @open$(i32 %arg)
  %4 = call i64 @nish.close$arr.str(i64 %2, %struct.nish_array* %3)
  ret i64 %4
}

define internal noundef i32 @nish.enterWith$arr.str$i32$i32$fn.9.addImport(i64 noundef %r, i32 noundef %arg) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @addImport$(%struct.nish_array* %1, i32 %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enterWith$arr.str$i32$i32$fn.7.addCall(i64 noundef %r, i32 noundef %arg) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @addCall$(%struct.nish_array* %1, i32 %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enter$arr.str$i32$fn.5.count(i64 noundef %r) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @count$(%struct.nish_array* %1)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal noundef i32 @nish.enterWith$arr.str$i32$i32$fn.4.save(i64 noundef %r, i32 noundef %arg) #0 {
entry:
  %root.addr = alloca %struct.nish_array*, align 8
  %result.addr = alloca i32, align 4
  %0 = call %struct.nish_array* @nish.reopen$arr.str(i64 %r)
  store %struct.nish_array* %0, %struct.nish_array** %root.addr, align 8
  %1 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  %2 = call i32 @save$(%struct.nish_array* %1, i32 %arg)
  store i32 %2, i32* %result.addr, align 4
  %3 = load %struct.nish_array*, %struct.nish_array** %root.addr, align 8
  call void @nish.leave$arr.str(i64 %r, %struct.nish_array* %3)
  %4 = load i32, i32* %result.addr, align 4
  ret i32 %4
}

define internal void @nish.free$arr.str(i64 noundef %_r) #0 {
entry:
  call void @nish_region_free(i64 %_r)
  ret void
}

define internal noundef i64 @nish.close$arr.str(i64 noundef %h, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %root) #0 {
entry:
  %0 = bitcast %struct.nish_array* %root to i8*
  call void @nish_region_leave(i64 %h, i8* %0)
  ret i64 %h
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.reopen$arr.str(i64 noundef %r) #0 {
entry:
  %0 = call i8* @nish_region_enter(i64 %r)
  %1 = bitcast i8* %0 to %struct.nish_array*
  ret %struct.nish_array* %1
}

define internal void @nish.leave$arr.str(i64 noundef %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %root) #0 {
entry:
  %0 = bitcast %struct.nish_array* %root to i8*
  call void @nish_region_leave(i64 %r, i8* %0)
  ret void
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!15 = !{!"element i64", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
