%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.i64.i32 = type { i1, i64, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"tests/cases/caps_file_read.ts\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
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

define { i1, i32, i32 } @openFile(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %0 = call i32 @nish_file_open(i8* %path)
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
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i32, i32 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = insertvalue { i1, i32, i32 } %10, i32 %14, 1
  %16 = insertvalue { i1, i32, i32 } %15, i32 %12, 2
  ret { i1, i32, i32 } %16
}

define { i1, i32, i32 } @readWindow(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %into, i64 noundef %pos) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = sext i32 %2 to i64
  %4 = call i32 @nish_file_read_at(i32 %fd, %struct.nish_array* %into, i64 0, i64 %3, i64 %pos)
  %5 = call i8* @nish_alloc_struct(i64 12)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.i32*
  %7 = icmp sge i32 %4, 0
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 1
  store i32 %4, i32* %9, align 4
  %10 = sub i32 0, %4
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 2
  store i32 %10, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = insertvalue { i1, i32, i32 } undef, i1 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 2
  %16 = load i32, i32* %15, align 4
  %17 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %6, i32 0, i32 1
  %18 = load i32, i32* %17, align 4
  %19 = insertvalue { i1, i32, i32 } %14, i32 %18, 1
  %20 = insertvalue { i1, i32, i32 } %19, i32 %16, 2
  ret { i1, i32, i32 } %20
}

define { i1, i64, i64 } @sizeOf(i32 noundef %fd) #0 {
entry:
  %0 = call i64 @nish_file_size(i32 %fd)
  %1 = icmp slt i64 %0, 0
  %2 = sub i64 0, %0
  %3 = trunc i64 %2 to i32
  %4 = select i1 %1, i32 %3, i32 0
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.i64.i32*
  %7 = icmp eq i32 %4, 0
  %8 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 1
  store i64 %0, i64* %9, align 8
  %10 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 2
  store i32 %4, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = insertvalue { i1, i64, i64 } undef, i1 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = zext i32 %15 to i64
  %17 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %6, i32 0, i32 1
  %18 = load i64, i64* %17, align 8
  %19 = insertvalue { i1, i64, i64 } %13, i64 %18, 1
  %20 = insertvalue { i1, i64, i64 } %19, i64 %16, 2
  ret { i1, i64, i64 } %20
}

define { i1, i32, i32 } @closeFile(i32 noundef %fd) #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = call i32 @nish_file_close(i32 %fd)
  %1 = icmp slt i32 %0, 0
  %2 = sub i32 0, %0
  %3 = select i1 %1, i32 %2, i32 0
  %4 = icmp eq i32 %3, 0
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %3, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = insertvalue { i1, i32, i32 } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = insertvalue { i1, i32, i32 } %9, i32 %11, 2
  ret { i1, i32, i32 } %12
}

define noundef i32 @nish_main() #0 {
entry:
  %fd.addr = alloca i32, align 4
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %one.addr = alloca %struct.nish_array*, align 8
  %pos.addr = alloca i64, align 8
  %n.addr = alloca i32, align 4
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i64.i32.obj = alloca %struct.nish_result.i64.i32, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i32, i32 } @openFile(i8* bitcast ({ i64, [30 x i8] }* @.str.0 to i8*))
  %1 = extractvalue { i1, i32, i32 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i32, i32 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i32, i32 } %0, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i32 [ %10, %res.ok ], [ -1, %res.alt ]
  store i32 %11, i32* %fd.addr, align 4
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 1, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 1, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = call i8* @nish_alloc_struct(i64 1)
  call void @llvm.memset.p0i8.i64(i8* align 8 %16, i8 0, i64 1, i1 false), !alias.scope !4, !noalias !3
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %13, %struct.nish_array** %one.addr, align 8
  store i64 0, i64* %pos.addr, align 8
  %18 = load i32, i32* %fd.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %20 = load i64, i64* %pos.addr, align 8
  %21 = call { i1, i32, i32 } @readWindow(i32 %18, %struct.nish_array* %19, i64 %20)
  %22 = extractvalue { i1, i32, i32 } %21, 0
  %23 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %22, i1* %23, align 1
  %24 = extractvalue { i1, i32, i32 } %21, 1
  %25 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %24, i32* %25, align 4
  %26 = extractvalue { i1, i32, i32 } %21, 2
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %26, i32* %27, align 4
  %28 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  br i1 %29, label %res.ok.1, label %res.alt.1

res.ok.1:
  %30 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %32 = phi i32 [ %31, %res.ok.1 ], [ -1, %res.alt.1 ]
  store i32 %32, i32* %n.addr, align 4
  %33 = load i32, i32* %n.addr, align 4
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %36 = load %struct.nish_array*, %struct.nish_array** %one.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = icmp ult i64 0, %38
  br i1 %39, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %38)
  unreachable

bounds.ok:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %42 = bitcast i8* %41 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 0
  %44 = load i8, i8* %43, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %45 = zext i8 %44 to i64
  %46 = call i8* @nish_str_from_u64(i64 %45)
  %47 = call i8* @nish_str_concat(i8* %35, i8* %46)
  %48 = call i8* @nish_str_concat(i8* %47, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %49 = load i32, i32* %fd.addr, align 4
  %50 = call { i1, i64, i64 } @sizeOf(i32 %49)
  %51 = extractvalue { i1, i64, i64 } %50, 0
  %52 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  store i1 %51, i1* %52, align 1
  %53 = extractvalue { i1, i64, i64 } %50, 1
  %54 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 1
  store i64 %53, i64* %54, align 8
  %55 = extractvalue { i1, i64, i64 } %50, 2
  %56 = trunc i64 %55 to i32
  %57 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 2
  store i32 %56, i32* %57, align 4
  %58 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  br i1 %59, label %res.ok.2, label %res.alt.2

res.ok.2:
  %60 = getelementptr inbounds %struct.nish_result.i64.i32, %struct.nish_result.i64.i32* %nish_result.i64.i32.obj, i32 0, i32 1
  %61 = load i64, i64* %60, align 8
  br label %res.end.2

res.alt.2:
  %62 = sext i32 -1 to i64
  br label %res.end.2

res.end.2:
  %63 = phi i64 [ %61, %res.ok.2 ], [ %62, %res.alt.2 ]
  %64 = load i64, i64* %pos.addr, align 8
  %65 = icmp sgt i64 %63, %64
  %66 = select i1 %65, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %67 = call i8* @nish_str_concat(i8* %48, i8* %66)
  %68 = call i8* @nish_str_concat(i8* %67, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %69 = load i32, i32* %fd.addr, align 4
  %70 = call { i1, i32, i32 } @closeFile(i32 %69)
  %71 = extractvalue { i1, i32, i32 } %70, 0
  %72 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %71, i1* %72, align 1
  %73 = extractvalue { i1, i32, i32 } %70, 2
  %74 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %73, i32* %74, align 4
  %75 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  %77 = select i1 %76, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %78 = call i8* @nish_str_concat(i8* %68, i8* %77)
  call void @nish_print(i8* %78)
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
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
