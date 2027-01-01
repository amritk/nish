%struct.FileWriter = type { i32 }
%struct.Builder = type { i64, i32, i32, i64 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.$FileWriter.i32 = type { i1, %struct.FileWriter*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }
%struct.nish_builders = type { i8*, i32 }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"line \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"build/test/file_create.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"lines: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"error: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"unread: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok\0A\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"emptied first\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"kept old bytes\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/test/no-such-dir/out.txt\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/file_create\00.txt\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"opened\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"errno \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"saved \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"slice out of range: [\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c") of length \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8
@nish_builders = external global %struct.nish_builders, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_builder_open(i8* noundef nonnull align 8 nocapture) #0
declare void @nish_builder_append(i8* noundef nonnull align 8 nocapture, i8* noundef readonly nocapture, i64 noundef) #0
declare void @nish_builder_append_i64(i8* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_builders_release(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_file_create(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_write(i32 noundef, i8* nocapture noundef readonly, i64 noundef) #0
declare noundef i32 @nish_file_write_builder(i32 noundef, i8* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4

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

define internal { i1, i32, i32 } @save(i8* noundef nonnull noalias readonly align 8 %path, i32 noundef %lines) #0 {
entry:
  %file.addr = alloca %struct.FileWriter*, align 8
  %out.addr = alloca %struct.Builder*, align 8
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %tail.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8], align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %0 = call %struct.nish_result.$FileWriter.i32* @nish.fileCreate(i8* %path)
  %1 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  br i1 %2, label %res.ok, label %res.propagate

res.propagate:
  %3 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %0, i32 0, i32 2
  %4 = load i32, i32* %3, align 4
  %5 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %4, 2
  ret { i1, i32, i32 } %5

res.ok:
  %6 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %0, i32 0, i32 1
  %7 = load %struct.FileWriter*, %struct.FileWriter** %6, align 8
  store %struct.FileWriter* %7, %struct.FileWriter** %file.addr, align 8
  %8 = load %struct.FileWriter*, %struct.FileWriter** %file.addr, align 8
  %9 = call %struct.Builder* @nish.builder()
  store %struct.Builder* %9, %struct.Builder** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, %lines
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %13 = load i32, i32* %i.addr, align 4
  %14 = bitcast %struct.Builder* %12 to i8*
  %15 = bitcast i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*) to i64*
  %16 = load i64, i64* %15, align 8
  %17 = getelementptr inbounds i8, i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i64 8
  call void @nish_builder_append(i8* %14, i8* %17, i64 %16)
  %18 = sext i32 %13 to i64
  call void @nish_builder_append_i64(i8* %14, i64 %18)
  %19 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %20 = load i64, i64* %19, align 8
  %21 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @nish_builder_append(i8* %14, i8* %21, i64 %20)
  %22 = load %struct.FileWriter*, %struct.FileWriter** %file.addr, align 8
  %23 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  %24 = call { i1, i32, i32 } @nish.FileWriter.write(%struct.FileWriter* %22, %struct.Builder* %23)
  %25 = extractvalue { i1, i32, i32 } %24, 0
  %26 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %25, i1* %26, align 1
  %27 = extractvalue { i1, i32, i32 } %24, 2
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %27, i32* %28, align 4
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %30 = load i1, i1* %29, align 1
  br i1 %30, label %res.ok.1, label %res.propagate.1

res.propagate.1:
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %32 = load i32, i32* %31, align 4
  %33 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %32, 2
  %34 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %8, i32 0, i32 0
  %35 = load i32, i32* %34, align 4, !tbaa !4
  %36 = call i32 @nish.closeOut(i32 %35)
  ret { i1, i32, i32 } %33

res.ok.1:
  %37 = load %struct.Builder*, %struct.Builder** %out.addr, align 8
  call void @nish.Builder.clear(%struct.Builder* %37)
  br label %for.inc

for.inc:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %40, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %42 = bitcast [5 x i8]* %arr.data to i8*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %42, i8** %43, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %44 = bitcast i8* %42 to i8*
  %45 = getelementptr inbounds i8, i8* %44, i64 0
  store i8 120, i8* %45, align 1, !alias.scope !9, !noalias !8, !tbaa !17
  %46 = getelementptr inbounds i8, i8* %44, i64 1
  store i8 111, i8* %46, align 1, !alias.scope !9, !noalias !8, !tbaa !17
  %47 = getelementptr inbounds i8, i8* %44, i64 2
  store i8 107, i8* %47, align 1, !alias.scope !9, !noalias !8, !tbaa !17
  %48 = getelementptr inbounds i8, i8* %44, i64 3
  store i8 10, i8* %48, align 1, !alias.scope !9, !noalias !8, !tbaa !17
  %49 = getelementptr inbounds i8, i8* %44, i64 4
  store i8 120, i8* %49, align 1, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %tail.addr, align 8
  %50 = load %struct.FileWriter*, %struct.FileWriter** %file.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %tail.addr, align 8
  %52 = call { i1, i32, i32 } @nish.FileWriter.writeBytes(%struct.FileWriter* %50, %struct.nish_array* %51, i32 1, i32 4)
  %53 = extractvalue { i1, i32, i32 } %52, 0
  %54 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = extractvalue { i1, i32, i32 } %52, 2
  %56 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %55, i32* %56, align 4
  %57 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %58 = load i1, i1* %57, align 1
  br i1 %58, label %res.ok.2, label %res.propagate.2

res.propagate.2:
  %59 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  %60 = load i32, i32* %59, align 4
  %61 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %60, 2
  %62 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %8, i32 0, i32 0
  %63 = load i32, i32* %62, align 4, !tbaa !4
  %64 = call i32 @nish.closeOut(i32 %63)
  ret { i1, i32, i32 } %61

res.ok.2:
  %65 = insertvalue { i1, i32, i32 } { i1 true, i32 undef, i32 undef }, i32 %lines, 1
  %66 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %8, i32 0, i32 0
  %67 = load i32, i32* %66, align 4, !tbaa !4
  %68 = call i32 @nish.closeOut(i32 %67)
  ret { i1, i32, i32 } %65
}

define noundef i32 @nish_main() #0 {
entry:
  %first.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %text.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %second.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %short.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.1 = alloca i8*, align 8
  %path.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i8*], align 8
  %gone.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.2 = alloca %struct.nish_result.i32.i32, align 8
  %saved.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %nish_result.i32.i32.obj.3 = alloca %struct.nish_result.i32.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %1 = call { i1, i32, i32 } @save(i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i32 3)
  %2 = extractvalue { i1, i32, i32 } %1, 0
  %3 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i32, i32 } %1, 1
  %5 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i32, i32 } %1, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %first.addr, align 8
  %8 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %first.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %first.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %11, i32 0, i32 1
  %13 = load i32, i32* %12, align 4
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %14)
  br label %cond.end

cond.false:
  %16 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %first.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %16, i32 0, i32 2
  %18 = load i32, i32* %17, align 4
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i8* %19)
  br label %cond.end

cond.end:
  %21 = phi i8* [ %15, %cond.true ], [ %20, %cond.false ]
  call void @nish_print(i8* %21)
  %22 = call i32 @nish_read_file(i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i8** %read.out)
  %23 = load i8*, i8** %read.out, align 8
  %24 = call i8* @nish_alloc_struct(i64 24)
  %25 = bitcast i8* %24 to %struct.nish_result.str.i32*
  %26 = icmp eq i32 %22, 0
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 0
  store i1 %26, i1* %27, align 1
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 1
  store i8* %23, i8** %28, align 8
  %29 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %25, i32 0, i32 2
  store i32 %22, i32* %29, align 4
  store %struct.nish_result.str.i32* %25, %struct.nish_result.str.i32** %text.addr, align 8
  %30 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  br i1 %32, label %cond.true.1, label %cond.false.1

cond.true.1:
  %33 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  br label %cond.end.1

cond.false.1:
  %36 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 2
  %38 = load i32, i32* %37, align 4
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %39)
  br label %cond.end.1

cond.end.1:
  %41 = phi i8* [ %35, %cond.true.1 ], [ %40, %cond.false.1 ]
  call void @nish_print(i8* %41)
  %42 = call { i1, i32, i32 } @save(i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i32 0)
  %43 = extractvalue { i1, i32, i32 } %42, 0
  %44 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %43, i1* %44, align 1
  %45 = extractvalue { i1, i32, i32 } %42, 1
  %46 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %45, i32* %46, align 4
  %47 = extractvalue { i1, i32, i32 } %42, 2
  %48 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %47, i32* %48, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %second.addr, align 8
  %49 = call i32 @nish_read_file(i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i8** %read.out.1)
  %50 = load i8*, i8** %read.out.1, align 8
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_result.str.i32*
  %53 = icmp eq i32 %49, 0
  %54 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 1
  store i8* %50, i8** %55, align 8
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 2
  store i32 %49, i32* %56, align 4
  store %struct.nish_result.str.i32* %52, %struct.nish_result.str.i32** %short.addr, align 8
  %57 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %second.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %57, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  br i1 %59, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %60 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %short.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %60, i32 0, i32 0
  %62 = load i1, i1* %61, align 1
  br label %land.end.1

land.end.1:
  %63 = phi i1 [ false, %cond.end.1 ], [ %62, %land.rhs.1 ]
  br i1 %63, label %land.rhs, label %land.end

land.rhs:
  %64 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %short.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %64, i32 0, i32 1
  %66 = load i8*, i8** %65, align 8
  %67 = call zeroext i1 @nish_str_eq(i8* %66, i8* bitcast ({ i64, [4 x i8] }* @.str.6 to i8*))
  br label %land.end

land.end:
  %68 = phi i1 [ false, %land.end.1 ], [ %67, %land.rhs ]
  br i1 %68, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %69 = phi i8* [ bitcast ({ i64, [14 x i8] }* @.str.7 to i8*), %cond.true.2 ], [ bitcast ({ i64, [15 x i8] }* @.str.8 to i8*), %cond.false.2 ]
  call void @nish_print(i8* %69)
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 4, i64* %70, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 4, i64* %71, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %72 = bitcast [4 x i8*]* %arr.data to i8*
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %72, i8** %73, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %74 = bitcast i8* %72 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 0
  store i8* bitcast ({ i64, [31 x i8] }* @.str.9 to i8*), i8** %75, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %76 = getelementptr inbounds i8*, i8** %74, i64 1
  store i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8** %76, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %77 = getelementptr inbounds i8*, i8** %74, i64 2
  store i8* bitcast ({ i64, [1 x i8] }* @.str.11 to i8*), i8** %77, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  %78 = getelementptr inbounds i8*, i8** %74, i64 3
  store i8* bitcast ({ i64, [28 x i8] }* @.str.12 to i8*), i8** %78, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %79 = load i64, i64* %forof.idx, align 8
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %82 = icmp ult i64 %79, %81
  br i1 %82, label %forof.body, label %forof.end

forof.body:
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %85 = bitcast i8* %84 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 %79
  %87 = load i8*, i8** %86, align 8, !alias.scope !9, !noalias !8, !tbaa !19
  store i8* %87, i8** %path.addr, align 8
  %88 = load i8*, i8** %path.addr, align 8
  %89 = call { i1, i32, i32 } @save(i8* %88, i32 1)
  %90 = extractvalue { i1, i32, i32 } %89, 0
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 0
  store i1 %90, i1* %91, align 1
  %92 = extractvalue { i1, i32, i32 } %89, 1
  %93 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 1
  store i32 %92, i32* %93, align 4
  %94 = extractvalue { i1, i32, i32 } %89, 2
  %95 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, i32 0, i32 2
  store i32 %94, i32* %95, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.2, %struct.nish_result.i32.i32** %gone.addr, align 8
  %96 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %gone.addr, align 8
  %97 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %96, i32 0, i32 0
  %98 = load i1, i1* %97, align 1
  br i1 %98, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  %99 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %gone.addr, align 8
  %100 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %99, i32 0, i32 2
  %101 = load i32, i32* %100, align 4
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %102)
  br label %cond.end.3

cond.end.3:
  %104 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.13 to i8*), %cond.true.3 ], [ %103, %cond.false.3 ]
  call void @nish_print(i8* %104)
  br label %forof.inc

forof.inc:
  %105 = load i64, i64* %forof.idx, align 8
  %106 = add i64 %105, 1
  store i64 %106, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  store i32 0, i32* %saved.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %107 = load i32, i32* %i.addr, align 4
  %108 = icmp slt i32 %107, 5000
  br i1 %108, label %for.body, label %for.end

for.body:
  %109 = call { i1, i32, i32 } @save(i8* bitcast ({ i64, [27 x i8] }* @.str.2 to i8*), i32 1)
  %110 = extractvalue { i1, i32, i32 } %109, 0
  %111 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 0
  store i1 %110, i1* %111, align 1
  %112 = extractvalue { i1, i32, i32 } %109, 1
  %113 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 1
  store i32 %112, i32* %113, align 4
  %114 = extractvalue { i1, i32, i32 } %109, 2
  %115 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 2
  store i32 %114, i32* %115, align 4
  %116 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.3, i32 0, i32 0
  %117 = load i1, i1* %116, align 1
  br i1 %117, label %if.then, label %if.end

if.then:
  %118 = load i32, i32* %saved.addr, align 4
  %119 = add nsw i32 %118, 1
  store i32 %119, i32* %saved.addr, align 4
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %120 = load i32, i32* %i.addr, align 4
  %121 = add nsw i32 %120, 1
  store i32 %121, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %122 = load i32, i32* %saved.addr, align 4
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %123)
  call void @nish_print(i8* %124)
  %125 = load i32, i32* getelementptr inbounds (%struct.nish_builders, %struct.nish_builders* @nish_builders, i64 0, i32 1), align 8
  %126 = icmp ugt i32 %125, %0
  br i1 %126, label %builders.free, label %builders.freed

builders.free:
  call void @nish_builders_release(i32 %0)
  br label %builders.freed

builders.freed:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.Builder.append(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  call void @nish.appendTo(%struct.Builder* %this, i8* %text)
  ret void
}

define internal void @nish.Builder.clear(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %this) #1 {
entry:
  call void @nish.clearIn(%struct.Builder* %this)
  ret void
}

define internal void @nish.openIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  call void @nish_builder_open(i8* %0)
  ret void
}

define internal void @nish.appendTo(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = bitcast i8* %text to i64*
  %2 = load i64, i64* %1, align 8
  %3 = getelementptr inbounds i8, i8* %text, i64 8
  call void @nish_builder_append(i8* %0, i8* %3, i64 %2)
  ret void
}

define internal void @nish.clearIn(%struct.Builder* noundef nonnull align 8 dereferenceable(24) nocapture %b) #1 {
entry:
  %0 = bitcast %struct.Builder* %b to i8*
  %1 = getelementptr inbounds i8, i8* %0, i64 8
  %2 = bitcast i8* %1 to i32*
  store i32 0, i32* %2, align 4
  ret void
}

define internal void @nish.FileWriter.constructor(%struct.FileWriter* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %fd) #1 {
entry:
  %0 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %this, i32 0, i32 0
  store i32 %fd, i32* %0, align 4, !tbaa !4
  ret void
}

define internal { i1, i32, i32 } @nish.FileWriter.write(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %text) #0 {
entry:
  %code.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = call i32 @nish.writeOut(i32 %1, %struct.Builder* %text)
  store i32 %2, i32* %code.addr, align 4
  %3 = load i32, i32* %code.addr, align 4
  %4 = icmp ne i32 %3, 0
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = load i32, i32* %code.addr, align 4
  %6 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %5, 2
  ret { i1, i32, i32 } %6

if.end:
  ret { i1, i32, i32 } { i1 true, i32 undef, i32 undef }
}

define internal { i1, i32, i32 } @nish.FileWriter.writeBytes(%struct.FileWriter* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %code.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = icmp slt i32 %start, 0
  br i1 %0, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %1 = icmp slt i32 %end, %start
  br label %lor.end.1

lor.end.1:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.1 ]
  br i1 %2, label %lor.end, label %lor.rhs

lor.rhs:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = trunc i64 %4 to i32
  %6 = icmp sgt i32 %end, %5
  br label %lor.end

lor.end:
  %7 = phi i1 [ true, %lor.end.1 ], [ %6, %lor.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = call i8* @nish_str_from_i32(i32 %start)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [22 x i8] }* @.str.16 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [3 x i8] }* @.str.17 to i8*))
  %11 = call i8* @nish_str_from_i32(i32 %end)
  %12 = call i8* @nish_str_concat(i8* %10, i8* %11)
  %13 = call i8* @nish_str_concat(i8* %12, i8* bitcast ({ i64, [13 x i8] }* @.str.18 to i8*))
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = trunc i64 %15 to i32
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* %13, i8* %17)
  call void @nish_panic(i8* %18)
  unreachable

if.end:
  %19 = getelementptr inbounds %struct.FileWriter, %struct.FileWriter* %this, i32 0, i32 0
  %20 = load i32, i32* %19, align 4, !tbaa !4
  %21 = call i32 @nish.writeRange(i32 %20, %struct.nish_array* %bytes, i32 %start, i32 %end)
  store i32 %21, i32* %code.addr, align 4
  %22 = load i32, i32* %code.addr, align 4
  %23 = icmp ne i32 %22, 0
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = load i32, i32* %code.addr, align 4
  %25 = insertvalue { i1, i32, i32 } { i1 false, i32 undef, i32 undef }, i32 %24, 2
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i32, i32 } %25

if.end.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i32, i32 } { i1 true, i32 undef, i32 undef }
}

define internal noundef i32 @nish.createOut(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %0 = call i32 @nish_file_create(i8* %path)
  ret i32 %0
}

define internal noundef i32 @nish.writeOut(i32 noundef %fd, %struct.Builder* noundef nonnull readonly align 8 dereferenceable(24) nocapture %text) #0 {
entry:
  %0 = bitcast %struct.Builder* %text to i8*
  %1 = call i32 @nish_file_write_builder(i32 %fd, i8* %0)
  ret i32 %1
}

define internal noundef i32 @nish.writeRange(i32 noundef %fd, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %start, i32 noundef %end) #0 {
entry:
  %0 = sext i32 %start to i64
  %1 = sext i32 %end to i64
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = sub i64 %1, %0
  %6 = call i32 @nish_file_write(i32 %fd, i8* %4, i64 %5)
  ret i32 %6
}

define internal noundef i32 @nish.closeOut(i32 noundef %fd) #0 {
entry:
  %0 = call i32 @nish_file_close(i32 %fd)
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$FileWriter.i32* @nish.fileCreate(i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %fd.addr = alloca i32, align 4
  %0 = call i32 @nish.createOut(i8* %path)
  store i32 %0, i32* %fd.addr, align 4
  %1 = load i32, i32* %fd.addr, align 4
  %2 = icmp slt i32 %1, 0
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = load i32, i32* %fd.addr, align 4
  %4 = xor i32 %3, -1
  %5 = and i32 %4, 4095
  %6 = add nsw i32 %5, 1
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_result.$FileWriter.i32*
  %9 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %8, i32 0, i32 2
  store i32 %6, i32* %10, align 4
  ret %struct.nish_result.$FileWriter.i32* %8

if.end:
  %11 = call i8* @nish_alloc_struct(i64 4)
  %12 = bitcast i8* %11 to %struct.FileWriter*
  %13 = load i32, i32* %fd.addr, align 4
  call void @nish.FileWriter.constructor(%struct.FileWriter* %12, i32 %13)
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_result.$FileWriter.i32*
  %16 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %15, i32 0, i32 0
  store i1 true, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.$FileWriter.i32, %struct.nish_result.$FileWriter.i32* %15, i32 0, i32 1
  store %struct.FileWriter* %12, %struct.FileWriter** %17, align 8
  ret %struct.nish_result.$FileWriter.i32* %15
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Builder* @nish.builder() #0 {
entry:
  %b.addr = alloca %struct.Builder*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.Builder*
  %2 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 0
  store i64 0, i64* %2, align 8, !tbaa !22
  %3 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !23
  %4 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 2
  store i32 0, i32* %4, align 4, !tbaa !24
  %5 = getelementptr inbounds %struct.Builder, %struct.Builder* %1, i32 0, i32 3
  store i64 0, i64* %5, align 8, !tbaa !25
  store %struct.Builder* %1, %struct.Builder** %b.addr, align 8
  %6 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  call void @nish.openIn(%struct.Builder* %6)
  %7 = load %struct.Builder*, %struct.Builder** %b.addr, align 8
  ret %struct.Builder* %7
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"FileWriter", !2, i64 0}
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
!16 = !{!"element i8", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element ptr", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"i64", !1, i64 0}
!21 = !{!"Builder", !20, i64 0, !2, i64 8, !2, i64 12, !20, i64 16}
!22 = !{!21, !20, i64 0}
!23 = !{!21, !2, i64 8}
!24 = !{!21, !2, i64 12}
!25 = !{!21, !20, i64 16}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
