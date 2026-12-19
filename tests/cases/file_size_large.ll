%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/test/file_size_large.bin\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileOpen err \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileSize err \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"last window: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c", first byte \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c", untouched \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"at the end: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #4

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

define internal noundef nonnull align 8 i8* @read$({ i1, i32, i32 } %r) #0 {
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

define internal noundef nonnull align 8 i8* @done({ i1, i32, i32 } %r) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %8)
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.2 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define noundef i32 @nish_main() #0 {
entry:
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %sized.addr = alloca %struct.nish_result.i64.i32*, align 8
  %size.addr = alloca i64, align 8
  %buf.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_file_open(i8* bitcast ({ i64, [31 x i8] }* @.str.3 to i8*))
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = icmp sge i32 %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %0, i32* %5, align 4
  %6 = sub i32 0, %0
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.i32.i32* %2, %struct.nish_result.i32.i32** %opened.addr, align 8
  %8 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %13, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %16)
  call void @nish_print(i8* %17)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %18 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %18, i32 0, i32 1
  %20 = load i32, i32* %19, align 4
  store i32 %20, i32* %fd.addr, align 4
  %21 = load i32, i32* %fd.addr, align 4
  %22 = call i64 @nish_file_size(i32 %21)
  %23 = icmp slt i64 %22, 0
  %24 = sub i64 0, %22
  %25 = trunc i64 %24 to i32
  %26 = select i1 %23, i32 %25, i32 0
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_result.i64.i32*
  %29 = icmp eq i32 %26, 0
  %30 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %28, i32 0, i32 0
  store i1 %29, i1* %30, align 1
  %31 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %28, i32 0, i32 1
  store i64 %22, i64* %31, align 8
  %32 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %28, i32 0, i32 2
  store i32 %26, i32* %32, align 4
  store %struct.nish_result.i64.i32* %28, %struct.nish_result.i64.i32** %sized.addr, align 8
  %33 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %33, i32 0, i32 0
  %35 = load i1, i1* %34, align 1
  %36 = xor i1 %35, true
  %37 = call i1 @llvm.expect.i1(i1 %36, i1 false)
  br i1 %37, label %if.then.1, label %if.end.1

if.then.1:
  %38 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %38, i32 0, i32 2
  %40 = load i32, i32* %39, align 4
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.5 to i8*), i8* %41)
  call void @nish_print(i8* %42)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %43 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %44 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %43, i32 0, i32 1
  %45 = load i64, i64* %44, align 8
  store i64 %45, i64* %size.addr, align 8
  %46 = load i64, i64* %size.addr, align 8
  %47 = call i8* @nish_str_from_i64(i64 %46)
  %48 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %47)
  call void @nish_print(i8* %48)
  %49 = call i8* @nish_alloc_struct(i64 24)
  %50 = bitcast i8* %49 to %struct.nish_array*
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  store i64 8, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  store i64 8, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = call i8* @nish_alloc_struct(i64 8)
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  store i8* %53, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %53 to i8*
  %56 = getelementptr inbounds i8, i8* %55, i64 0
  store i8 7, i8* %56, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = getelementptr inbounds i8, i8* %55, i64 1
  store i8 7, i8* %57, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %58 = getelementptr inbounds i8, i8* %55, i64 2
  store i8 7, i8* %58, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %59 = getelementptr inbounds i8, i8* %55, i64 3
  store i8 7, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = getelementptr inbounds i8, i8* %55, i64 4
  store i8 7, i8* %60, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %61 = getelementptr inbounds i8, i8* %55, i64 5
  store i8 7, i8* %61, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = getelementptr inbounds i8, i8* %55, i64 6
  store i8 7, i8* %62, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %63 = getelementptr inbounds i8, i8* %55, i64 7
  store i8 7, i8* %63, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %50, %struct.nish_array** %buf.addr, align 8
  %64 = load i32, i32* %fd.addr, align 4
  %65 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %66 = load i64, i64* %size.addr, align 8
  %67 = sext i32 4 to i64
  %68 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %66, i64 %67)
  %69 = extractvalue { i64, i1 } %68, 0
  %70 = extractvalue { i64, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok

ovf.ok:
  %71 = call i32 @nish_file_read_at(i32 %64, %struct.nish_array* %65, i64 0, i64 8, i64 %69)
  %72 = call i8* @nish_alloc_struct(i64 12)
  %73 = bitcast i8* %72 to %struct.nish_result.i32.i32*
  %74 = icmp sge i32 %71, 0
  %75 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %73, i32 0, i32 0
  store i1 %74, i1* %75, align 1
  %76 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %73, i32 0, i32 1
  store i32 %71, i32* %76, align 4
  %77 = sub i32 0, %71
  %78 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %73, i32 0, i32 2
  store i32 %77, i32* %78, align 4
  store %struct.nish_result.i32.i32* %73, %struct.nish_result.i32.i32** %n.addr, align 8
  %79 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %80 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 0
  %81 = load i1, i1* %80, align 1
  %82 = insertvalue { i1, i32, i32 } undef, i1 %81, 0
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 2
  %84 = load i32, i32* %83, align 4
  %85 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %79, i32 0, i32 1
  %86 = load i32, i32* %85, align 4
  %87 = insertvalue { i1, i32, i32 } %82, i32 %86, 1
  %88 = insertvalue { i1, i32, i32 } %87, i32 %84, 2
  %89 = call i64 @nish_arena_mark()
  %90 = call i8* @read$({ i1, i32, i32 } %88)
  %91 = call i8* @nish_arena_keep(i64 %89, i8* %90)
  %92 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.7 to i8*), i8* %91)
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*))
  %94 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 0
  %96 = load i64, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %97 = icmp ult i64 0, %96
  br i1 %97, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %96)
  unreachable

bounds.ok:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %100 = bitcast i8* %99 to i8*
  %101 = getelementptr inbounds i8, i8* %100, i64 0
  %102 = load i8, i8* %101, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %103 = zext i8 %102 to i64
  %104 = call i8* @nish_str_from_u64(i64 %103)
  %105 = call i8* @nish_str_concat(i8* %93, i8* %104)
  %106 = call i8* @nish_str_concat(i8* %105, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %107 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = icmp ult i64 4, %109
  br i1 %110, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 4, i64 %109)
  unreachable

bounds.ok.1:
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %112 = load i8*, i8** %111, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %113 = bitcast i8* %112 to i8*
  %114 = getelementptr inbounds i8, i8* %113, i64 4
  %115 = load i8, i8* %114, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %116 = zext i8 %115 to i64
  %117 = call i8* @nish_str_from_u64(i64 %116)
  %118 = call i8* @nish_str_concat(i8* %106, i8* %117)
  call void @nish_print(i8* %118)
  %119 = load i32, i32* %fd.addr, align 4
  %120 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %121 = load i64, i64* %size.addr, align 8
  %122 = add i64 0, 8
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %120, i64 0, i32 0
  %124 = load i64, i64* %123, align 8
  %125 = icmp ule i64 0, %122
  %126 = icmp ule i64 %122, %124
  %127 = and i1 %125, %126
  br i1 %127, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %122, i64 %124)
  unreachable

net.ok:
  %128 = call i32 @nish_file_read_at(i32 %119, %struct.nish_array* %120, i64 0, i64 8, i64 %121)
  %129 = call i8* @nish_alloc_struct(i64 12)
  %130 = bitcast i8* %129 to %struct.nish_result.i32.i32*
  %131 = icmp sge i32 %128, 0
  %132 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 0
  store i1 %131, i1* %132, align 1
  %133 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 1
  store i32 %128, i32* %133, align 4
  %134 = sub i32 0, %128
  %135 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 2
  store i32 %134, i32* %135, align 4
  %136 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 0
  %137 = load i1, i1* %136, align 1
  %138 = insertvalue { i1, i32, i32 } undef, i1 %137, 0
  %139 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 2
  %140 = load i32, i32* %139, align 4
  %141 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %130, i32 0, i32 1
  %142 = load i32, i32* %141, align 4
  %143 = insertvalue { i1, i32, i32 } %138, i32 %142, 1
  %144 = insertvalue { i1, i32, i32 } %143, i32 %140, 2
  %145 = call i64 @nish_arena_mark()
  %146 = call i8* @read$({ i1, i32, i32 } %144)
  %147 = call i8* @nish_arena_keep(i64 %145, i8* %146)
  %148 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*), i8* %147)
  call void @nish_print(i8* %148)
  %149 = load i32, i32* %fd.addr, align 4
  %150 = call i32 @nish_file_close(i32 %149)
  %151 = icmp slt i32 %150, 0
  %152 = sub i32 0, %150
  %153 = select i1 %151, i32 %152, i32 0
  %154 = icmp eq i32 %153, 0
  %155 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %154, i1* %155, align 1
  %156 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %153, i32* %156, align 4
  %157 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %158 = load i1, i1* %157, align 1
  %159 = insertvalue { i1, i32, i32 } undef, i1 %158, 0
  %160 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %161 = load i32, i32* %160, align 4
  %162 = insertvalue { i1, i32, i32 } %159, i32 %161, 2
  %163 = call i64 @nish_arena_mark()
  %164 = call i8* @done({ i1, i32, i32 } %162)
  %165 = call i8* @nish_arena_keep(i64 %163, i8* %164)
  %166 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %165)
  call void @nish_print(i8* %166)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
