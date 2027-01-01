%struct.Stack$res.i32.str = type { %struct.nish_array* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"negative \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal { i1, i64, i8* } @parse(i32 noundef %n) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_str_from_i32(i32 %n)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.0 to i8*), i8* %1)
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %2, i8** %4, align 8
  br label %cond.end

cond.false:
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 true, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %n, i32* %6, align 4
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  ret { i1, i64, i8* } %17
}

define internal noundef nonnull align 8 i8* @describe({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*), i8* %12)
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %13, %cond.true ], [ %16, %cond.false ]
  ret i8* %17
}

define noundef i32 @nish_main() #0 {
entry:
  %rs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x %struct.nish_result.i32.str*], align 8
  %r2.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %r1.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %s.addr = alloca %struct.Stack$res.i32.str*, align 8
  %Stack$res.i32.str.obj = alloca %struct.Stack$res.i32.str, align 8
  %nish_result.i32.str.obj.2 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.3 = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @parse(i32 1)
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.str*
  %3 = extractvalue { i1, i64, i8* } %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i64, i8* } %0, 1
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = extractvalue { i1, i64, i8* } %0, 2
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 2
  store i8* %8, i8** %9, align 8
  %10 = call { i1, i64, i8* } @parse(i32 -2)
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.nish_result.i32.str*
  %13 = extractvalue { i1, i64, i8* } %10, 0
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 0
  store i1 %13, i1* %14, align 1
  %15 = extractvalue { i1, i64, i8* } %10, 1
  %16 = trunc i64 %15 to i32
  %17 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 1
  store i32 %16, i32* %17, align 4
  %18 = extractvalue { i1, i64, i8* } %10, 2
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 2
  store i8* %18, i8** %19, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast [2 x %struct.nish_result.i32.str*]* %arr.data to i8*
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %22, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %24 = bitcast i8* %22 to %struct.nish_result.i32.str**
  %25 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %24, i64 0
  store %struct.nish_result.i32.str* %2, %struct.nish_result.i32.str** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %26 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %24, i64 1
  store %struct.nish_result.i32.str* %12, %struct.nish_result.i32.str** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %rs.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %rs.addr, align 8
  %28 = load %struct.nish_array*, %struct.nish_array** %rs.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %31 = bitcast i8* %30 to %struct.nish_result.i32.str**
  %32 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %31, i64 1
  %33 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %32, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to %struct.nish_result.i32.str**
  %37 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %36, i64 0
  store %struct.nish_result.i32.str* %33, %struct.nish_result.i32.str** %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %38 = call { i1, i64, i8* } @parse(i32 3)
  %39 = extractvalue { i1, i64, i8* } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i64, i8* } %38, 1
  %42 = trunc i64 %41 to i32
  %43 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %42, i32* %43, align 4
  %44 = extractvalue { i1, i64, i8* } %38, 2
  %45 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %44, i8** %45, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r2.addr, align 8
  %46 = call { i1, i64, i8* } @parse(i32 -4)
  %47 = extractvalue { i1, i64, i8* } %46, 0
  %48 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %47, i1* %48, align 1
  %49 = extractvalue { i1, i64, i8* } %46, 1
  %50 = trunc i64 %49 to i32
  %51 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %50, i32* %51, align 4
  %52 = extractvalue { i1, i64, i8* } %46, 2
  %53 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %52, i8** %53, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r1.addr, align 8
  %54 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r2.addr, align 8
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %54, i32 0, i32 0
  %56 = load i1, i1* %55, align 1
  %57 = insertvalue { i1, i64, i8* } undef, i1 %56, 0
  %58 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %54, i32 0, i32 2
  %59 = load i8*, i8** %58, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %54, i32 0, i32 1
  %61 = load i32, i32* %60, align 4
  %62 = zext i32 %61 to i64
  %63 = insertvalue { i1, i64, i8* } %57, i64 %62, 1
  %64 = insertvalue { i1, i64, i8* } %63, i8* %59, 2
  %65 = call i64 @nish_arena_mark()
  %66 = call i8* @describe({ i1, i64, i8* } %64)
  %67 = call i8* @nish_arena_keep(i64 %65, i8* %66)
  call void @nish_print(i8* %67)
  %68 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r1.addr, align 8
  store %struct.nish_result.i32.str* %68, %struct.nish_result.i32.str** %r2.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %rs.addr, align 8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 0
  %71 = load i64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = icmp ult i64 0, %71
  br i1 %72, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %71)
  unreachable

bounds.ok:
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %75 = bitcast i8* %74 to %struct.nish_result.i32.str**
  %76 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %75, i64 0
  %77 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %76, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %78 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 0
  %79 = load i1, i1* %78, align 1
  %80 = insertvalue { i1, i64, i8* } undef, i1 %79, 0
  %81 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 2
  %82 = load i8*, i8** %81, align 8
  %83 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %77, i32 0, i32 1
  %84 = load i32, i32* %83, align 4
  %85 = zext i32 %84 to i64
  %86 = insertvalue { i1, i64, i8* } %80, i64 %85, 1
  %87 = insertvalue { i1, i64, i8* } %86, i8* %82, 2
  %88 = call i64 @nish_arena_mark()
  %89 = call i8* @describe({ i1, i64, i8* } %87)
  %90 = call i8* @nish_arena_keep(i64 %88, i8* %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %92 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r2.addr, align 8
  %93 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %92, i32 0, i32 0
  %94 = load i1, i1* %93, align 1
  %95 = insertvalue { i1, i64, i8* } undef, i1 %94, 0
  %96 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %92, i32 0, i32 2
  %97 = load i8*, i8** %96, align 8
  %98 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %92, i32 0, i32 1
  %99 = load i32, i32* %98, align 4
  %100 = zext i32 %99 to i64
  %101 = insertvalue { i1, i64, i8* } %95, i64 %100, 1
  %102 = insertvalue { i1, i64, i8* } %101, i8* %97, 2
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @describe({ i1, i64, i8* } %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i8* @nish_str_concat(i8* %91, i8* %105)
  call void @nish_print(i8* %106)
  call void @Stack$res.i32.str.constructor(%struct.Stack$res.i32.str* %Stack$res.i32.str.obj)
  store %struct.Stack$res.i32.str* %Stack$res.i32.str.obj, %struct.Stack$res.i32.str** %s.addr, align 8
  %107 = load %struct.Stack$res.i32.str*, %struct.Stack$res.i32.str** %s.addr, align 8
  %108 = call { i1, i64, i8* } @parse(i32 5)
  %109 = extractvalue { i1, i64, i8* } %108, 0
  %110 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %109, i1* %110, align 1
  %111 = extractvalue { i1, i64, i8* } %108, 1
  %112 = trunc i64 %111 to i32
  %113 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %112, i32* %113, align 4
  %114 = extractvalue { i1, i64, i8* } %108, 2
  %115 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %114, i8** %115, align 8
  %116 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  %117 = load i1, i1* %116, align 1
  %118 = insertvalue { i1, i64, i8* } undef, i1 %117, 0
  %119 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  %120 = load i8*, i8** %119, align 8
  %121 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  %122 = load i32, i32* %121, align 4
  %123 = zext i32 %122 to i64
  %124 = insertvalue { i1, i64, i8* } %118, i64 %123, 1
  %125 = insertvalue { i1, i64, i8* } %124, i8* %120, 2
  call void @Stack$res.i32.str.push(%struct.Stack$res.i32.str* %107, { i1, i64, i8* } %125)
  %126 = load %struct.Stack$res.i32.str*, %struct.Stack$res.i32.str** %s.addr, align 8
  %127 = call { i1, i64, i8* } @parse(i32 -6)
  %128 = extractvalue { i1, i64, i8* } %127, 0
  %129 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  store i1 %128, i1* %129, align 1
  %130 = extractvalue { i1, i64, i8* } %127, 1
  %131 = trunc i64 %130 to i32
  %132 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  store i32 %131, i32* %132, align 4
  %133 = extractvalue { i1, i64, i8* } %127, 2
  %134 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  store i8* %133, i8** %134, align 8
  %135 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  %136 = load i1, i1* %135, align 1
  %137 = insertvalue { i1, i64, i8* } undef, i1 %136, 0
  %138 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  %139 = load i8*, i8** %138, align 8
  %140 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  %141 = load i32, i32* %140, align 4
  %142 = zext i32 %141 to i64
  %143 = insertvalue { i1, i64, i8* } %137, i64 %142, 1
  %144 = insertvalue { i1, i64, i8* } %143, i8* %139, 2
  call void @Stack$res.i32.str.push(%struct.Stack$res.i32.str* %126, { i1, i64, i8* } %144)
  %145 = load %struct.Stack$res.i32.str*, %struct.Stack$res.i32.str** %s.addr, align 8
  call void @Stack$res.i32.str.drop(%struct.Stack$res.i32.str* %145)
  %146 = load %struct.Stack$res.i32.str*, %struct.Stack$res.i32.str** %s.addr, align 8
  %147 = getelementptr inbounds %struct.Stack$res.i32.str, %struct.Stack$res.i32.str* %146, i32 0, i32 0
  %148 = load %struct.nish_array*, %struct.nish_array** %147, align 8, !tbaa !17
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %148, i64 0, i32 0
  %150 = load i64, i64* %149, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = trunc i64 %150 to i32
  %152 = call i8* @nish_str_from_i32(i32 %151)
  %153 = call i8* @nish_str_concat(i8* %152, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %154 = load %struct.Stack$res.i32.str*, %struct.Stack$res.i32.str** %s.addr, align 8
  %155 = getelementptr inbounds %struct.Stack$res.i32.str, %struct.Stack$res.i32.str* %154, i32 0, i32 0
  %156 = load %struct.nish_array*, %struct.nish_array** %155, align 8, !tbaa !17
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 0
  %158 = load i64, i64* %157, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %159 = icmp ult i64 0, %158
  br i1 %159, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %158)
  unreachable

bounds.ok.1:
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 2
  %161 = load i8*, i8** %160, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %162 = bitcast i8* %161 to %struct.nish_result.i32.str**
  %163 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %162, i64 0
  %164 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %163, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %165 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %164, i32 0, i32 0
  %166 = load i1, i1* %165, align 1
  %167 = insertvalue { i1, i64, i8* } undef, i1 %166, 0
  %168 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %164, i32 0, i32 2
  %169 = load i8*, i8** %168, align 8
  %170 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %164, i32 0, i32 1
  %171 = load i32, i32* %170, align 4
  %172 = zext i32 %171 to i64
  %173 = insertvalue { i1, i64, i8* } %167, i64 %172, 1
  %174 = insertvalue { i1, i64, i8* } %173, i8* %169, 2
  %175 = call i64 @nish_arena_mark()
  %176 = call i8* @describe({ i1, i64, i8* } %174)
  %177 = call i8* @nish_arena_keep(i64 %175, i8* %176)
  %178 = call i8* @nish_str_concat(i8* %153, i8* %177)
  call void @nish_print(i8* %178)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @Stack$res.i32.str.constructor(%struct.Stack$res.i32.str* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %5 = getelementptr inbounds %struct.Stack$res.i32.str, %struct.Stack$res.i32.str* %this, i32 0, i32 0
  store %struct.nish_array* %1, %struct.nish_array** %5, align 8, !tbaa !17
  ret void
}

define internal void @Stack$res.i32.str.push(%struct.Stack$res.i32.str* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i1, i64, i8* } %item) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = extractvalue { i1, i64, i8* } %item, 0
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i64, i8* } %item, 1
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = extractvalue { i1, i64, i8* } %item, 2
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 2
  store i8* %7, i8** %8, align 8
  %9 = getelementptr inbounds %struct.Stack$res.i32.str, %struct.Stack$res.i32.str* %this, i32 0, i32 0
  %10 = load %struct.nish_array*, %struct.nish_array** %9, align 8, !tbaa !17
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 8)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %17 to %struct.nish_result.i32.str**
  %19 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %18, i64 %12
  store %struct.nish_result.i32.str* %1, %struct.nish_result.i32.str** %19, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  ret void
}

define internal void @Stack$res.i32.str.drop(%struct.Stack$res.i32.str* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Stack$res.i32.str, %struct.Stack$res.i32.str* %this, i32 0, i32 0
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !17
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
  %8 = bitcast i8* %7 to %struct.nish_result.i32.str**
  %9 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %8, i64 %5
  %10 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %9, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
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
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"Stack$res.i32.str", !15, i64 0}
!17 = !{!16, !15, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
