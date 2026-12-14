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
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %12, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %15)
  call void @nish_print(i8* %16)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %17 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %17, i32 0, i32 1
  %19 = load i32, i32* %18, align 4
  store i32 %19, i32* %fd.addr, align 4
  %20 = load i32, i32* %fd.addr, align 4
  %21 = call i64 @nish_file_size(i32 %20)
  %22 = icmp slt i64 %21, 0
  %23 = sub i64 0, %21
  %24 = trunc i64 %23 to i32
  %25 = select i1 %22, i32 %24, i32 0
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_result.i64.i32*
  %28 = icmp eq i32 %25, 0
  %29 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %27, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %27, i32 0, i32 1
  store i64 %21, i64* %30, align 8
  %31 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %27, i32 0, i32 2
  store i32 %25, i32* %31, align 4
  store %struct.nish_result.i64.i32* %27, %struct.nish_result.i64.i32** %sized.addr, align 8
  %32 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %33 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %32, i32 0, i32 0
  %34 = load i1, i1* %33, align 1
  %35 = xor i1 %34, true
  br i1 %35, label %if.then.1, label %if.end.1

if.then.1:
  %36 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %36, i32 0, i32 2
  %38 = load i32, i32* %37, align 4
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.5 to i8*), i8* %39)
  call void @nish_print(i8* %40)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %41 = load %struct.nish_result.i64.i32*, %struct.nish_result.i64.i32** %sized.addr, align 8
  %42 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %41, i32 0, i32 1
  %43 = load i64, i64* %42, align 8
  store i64 %43, i64* %size.addr, align 8
  %44 = load i64, i64* %size.addr, align 8
  %45 = call i8* @nish_str_from_i64(i64 %44)
  %46 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %45)
  call void @nish_print(i8* %46)
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 8, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 8, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = call i8* @nish_alloc_struct(i64 8)
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* %51, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %53 = bitcast i8* %51 to i8*
  %54 = getelementptr inbounds i8, i8* %53, i64 0
  store i8 7, i8* %54, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %55 = getelementptr inbounds i8, i8* %53, i64 1
  store i8 7, i8* %55, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %56 = getelementptr inbounds i8, i8* %53, i64 2
  store i8 7, i8* %56, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %57 = getelementptr inbounds i8, i8* %53, i64 3
  store i8 7, i8* %57, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %58 = getelementptr inbounds i8, i8* %53, i64 4
  store i8 7, i8* %58, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %59 = getelementptr inbounds i8, i8* %53, i64 5
  store i8 7, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = getelementptr inbounds i8, i8* %53, i64 6
  store i8 7, i8* %60, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %61 = getelementptr inbounds i8, i8* %53, i64 7
  store i8 7, i8* %61, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %48, %struct.nish_array** %buf.addr, align 8
  %62 = load i32, i32* %fd.addr, align 4
  %63 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %64 = load i64, i64* %size.addr, align 8
  %65 = sext i32 4 to i64
  %66 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %64, i64 %65)
  %67 = extractvalue { i64, i1 } %66, 0
  %68 = extractvalue { i64, i1 } %66, 1
  br i1 %68, label %ovf.fail, label %ovf.ok

ovf.ok:
  %69 = call i32 @nish_file_read_at(i32 %62, %struct.nish_array* %63, i64 0, i64 8, i64 %67)
  %70 = call i8* @nish_alloc_struct(i64 12)
  %71 = bitcast i8* %70 to %struct.nish_result.i32.i32*
  %72 = icmp sge i32 %69, 0
  %73 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %71, i32 0, i32 0
  store i1 %72, i1* %73, align 1
  %74 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %71, i32 0, i32 1
  store i32 %69, i32* %74, align 4
  %75 = sub i32 0, %69
  %76 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %71, i32 0, i32 2
  store i32 %75, i32* %76, align 4
  store %struct.nish_result.i32.i32* %71, %struct.nish_result.i32.i32** %n.addr, align 8
  %77 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %n.addr, align 8
  %78 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %77, i32 0, i32 0
  %79 = load i1, i1* %78, align 1
  %80 = insertvalue { i1, i32, i32 } undef, i1 %79, 0
  %81 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %77, i32 0, i32 2
  %82 = load i32, i32* %81, align 4
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %77, i32 0, i32 1
  %84 = load i32, i32* %83, align 4
  %85 = insertvalue { i1, i32, i32 } %80, i32 %84, 1
  %86 = insertvalue { i1, i32, i32 } %85, i32 %82, 2
  %87 = call i64 @nish_arena_mark()
  %88 = call i8* @read$({ i1, i32, i32 } %86)
  %89 = call i8* @nish_arena_keep(i64 %87, i8* %88)
  %90 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.7 to i8*), i8* %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*))
  %92 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = icmp ult i64 0, %94
  br i1 %95, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %94)
  unreachable

bounds.ok:
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %92, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %98 = bitcast i8* %97 to i8*
  %99 = getelementptr inbounds i8, i8* %98, i64 0
  %100 = load i8, i8* %99, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %101 = zext i8 %100 to i64
  %102 = call i8* @nish_str_from_u64(i64 %101)
  %103 = call i8* @nish_str_concat(i8* %91, i8* %102)
  %104 = call i8* @nish_str_concat(i8* %103, i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*))
  %105 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 0
  %107 = load i64, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %108 = icmp ult i64 4, %107
  br i1 %108, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 4, i64 %107)
  unreachable

bounds.ok.1:
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 2
  %110 = load i8*, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %111 = bitcast i8* %110 to i8*
  %112 = getelementptr inbounds i8, i8* %111, i64 4
  %113 = load i8, i8* %112, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %114 = zext i8 %113 to i64
  %115 = call i8* @nish_str_from_u64(i64 %114)
  %116 = call i8* @nish_str_concat(i8* %104, i8* %115)
  call void @nish_print(i8* %116)
  %117 = load i32, i32* %fd.addr, align 4
  %118 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %119 = load i64, i64* %size.addr, align 8
  %120 = add i64 0, 8
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %122 = load i64, i64* %121, align 8
  %123 = icmp ule i64 0, %120
  %124 = icmp ule i64 %120, %122
  %125 = and i1 %123, %124
  br i1 %125, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %120, i64 %122)
  unreachable

net.ok:
  %126 = call i32 @nish_file_read_at(i32 %117, %struct.nish_array* %118, i64 0, i64 8, i64 %119)
  %127 = call i8* @nish_alloc_struct(i64 12)
  %128 = bitcast i8* %127 to %struct.nish_result.i32.i32*
  %129 = icmp sge i32 %126, 0
  %130 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 0
  store i1 %129, i1* %130, align 1
  %131 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 1
  store i32 %126, i32* %131, align 4
  %132 = sub i32 0, %126
  %133 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 2
  store i32 %132, i32* %133, align 4
  %134 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 0
  %135 = load i1, i1* %134, align 1
  %136 = insertvalue { i1, i32, i32 } undef, i1 %135, 0
  %137 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 2
  %138 = load i32, i32* %137, align 4
  %139 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %128, i32 0, i32 1
  %140 = load i32, i32* %139, align 4
  %141 = insertvalue { i1, i32, i32 } %136, i32 %140, 1
  %142 = insertvalue { i1, i32, i32 } %141, i32 %138, 2
  %143 = call i64 @nish_arena_mark()
  %144 = call i8* @read$({ i1, i32, i32 } %142)
  %145 = call i8* @nish_arena_keep(i64 %143, i8* %144)
  %146 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*), i8* %145)
  call void @nish_print(i8* %146)
  %147 = load i32, i32* %fd.addr, align 4
  %148 = call i32 @nish_file_close(i32 %147)
  %149 = icmp slt i32 %148, 0
  %150 = sub i32 0, %148
  %151 = select i1 %149, i32 %150, i32 0
  %152 = icmp eq i32 %151, 0
  %153 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %152, i1* %153, align 1
  %154 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %151, i32* %154, align 4
  %155 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %156 = load i1, i1* %155, align 1
  %157 = insertvalue { i1, i32, i32 } undef, i1 %156, 0
  %158 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %159 = load i32, i32* %158, align 4
  %160 = insertvalue { i1, i32, i32 } %157, i32 %159, 2
  %161 = call i64 @nish_arena_mark()
  %162 = call i8* @done({ i1, i32, i32 } %160)
  %163 = call i8* @nish_arena_keep(i64 %161, i8* %162)
  %164 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %163)
  call void @nish_print(i8* %164)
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
