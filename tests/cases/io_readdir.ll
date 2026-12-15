%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"build/io_readdir\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"/sub\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/b.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/.hidden\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"unreadable: err \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"sub unreadable: err \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"empty: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define noundef i32 @nish_main() #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %listed.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %entries.addr = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %empty.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  store i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %6 = load i8*, i8** %dir.addr, align 8
  %7 = call i32 @nish_mkdir_status(i8* %6)
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = load i8*, i8** %dir.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %15 = call i32 @nish_mkdir_status(i8* %14)
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = load i8*, i8** %dir.addr, align 8
  %22 = call i8* @nish_str_concat(i8* %21, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %23 = call i32 @nish_write_file(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %24 = icmp eq i32 %23, 0
  %25 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %24, i1* %25, align 1
  %26 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %23, i32* %26, align 4
  %27 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  %29 = xor i1 %28, true
  br i1 %29, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %30 = load i8*, i8** %dir.addr, align 8
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %32 = call i32 @nish_write_file(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %33 = icmp eq i32 %32, 0
  %34 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %33, i1* %34, align 1
  %35 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %32, i32* %35, align 4
  %36 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %37 = load i1, i1* %36, align 1
  %38 = xor i1 %37, true
  br i1 %38, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %39 = load i8*, i8** %dir.addr, align 8
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*))
  %41 = call i32 @nish_write_file(i8* %40, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %42 = icmp eq i32 %41, 0
  %43 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %42, i1* %43, align 1
  %44 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %41, i32* %44, align 4
  %45 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = xor i1 %46, true
  br i1 %47, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %48 = load i8*, i8** %dir.addr, align 8
  %49 = call i32 @nish_readdir_list(i8* %48, %struct.nish_array** %read.out)
  %50 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %51 = call i8* @nish_alloc_struct(i64 24)
  %52 = bitcast i8* %51 to %struct.nish_result.arr.str.i32*
  %53 = icmp eq i32 %49, 0
  %54 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %52, i32 0, i32 0
  store i1 %53, i1* %54, align 1
  %55 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %52, i32 0, i32 1
  store %struct.nish_array* %50, %struct.nish_array** %55, align 8
  %56 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %52, i32 0, i32 2
  store i32 %49, i32* %56, align 4
  store %struct.nish_result.arr.str.i32* %52, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %57 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %57, i32 0, i32 0
  %59 = load i1, i1* %58, align 1
  %60 = xor i1 %59, true
  br i1 %60, label %if.then.3, label %if.end.3

if.then.3:
  %61 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %61, i32 0, i32 2
  %63 = load i32, i32* %62, align 4
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.9 to i8*), i8* %64)
  call void @nish_print(i8* %65)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.3:
  %66 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %67 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %66, i32 0, i32 1
  %68 = load %struct.nish_array*, %struct.nish_array** %67, align 8
  store %struct.nish_array* %68, %struct.nish_array** %entries.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 0
  %71 = load i64, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = trunc i64 %71 to i32
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %73, i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*))
  %75 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %77 = load i64, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %78 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*) to i64*
  %79 = load i64, i64* %78, align 8
  %80 = sub i64 %77, 1
  %81 = mul i64 %79, %80
  %82 = icmp eq i64 %77, 0
  %83 = select i1 %82, i64 0, i64 %81
  store i64 %83, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %84 = load i64, i64* %join.at, align 8
  %85 = icmp ult i64 %84, %77
  br i1 %85, label %join.sum.body, label %join.copy

join.sum.body:
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %88 = bitcast i8* %87 to i8**
  %89 = getelementptr inbounds i8*, i8** %88, i64 %84
  %90 = load i8*, i8** %89, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %91 = load i64, i64* %join.total, align 8
  %92 = bitcast i8* %90 to i64*
  %93 = load i64, i64* %92, align 8
  %94 = add i64 %91, %93
  store i64 %94, i64* %join.total, align 8
  %95 = add i64 %84, 1
  store i64 %95, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %96 = load i64, i64* %join.total, align 8
  %97 = icmp ugt i64 %96, 2147483647
  %98 = add i64 %96, 9
  %99 = select i1 %97, i64 4611686018427387904, i64 %98
  %100 = call i8* @nish_alloc_struct(i64 %99)
  %101 = bitcast i8* %100 to i64*
  store i64 %96, i64* %101, align 8
  %102 = getelementptr inbounds i8, i8* %100, i64 8
  store i8* %102, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %103 = load i64, i64* %join.at, align 8
  %104 = icmp ult i64 %103, %77
  br i1 %104, label %join.part, label %join.end

join.part:
  %105 = load i8*, i8** %join.p, align 8
  %106 = icmp eq i64 %103, 0
  %107 = select i1 %106, i64 0, i64 %79
  %108 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %105, i8* %108, i64 %107, i1 false)
  %109 = getelementptr inbounds i8, i8* %105, i64 %107
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %111 = load i8*, i8** %110, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %112 = bitcast i8* %111 to i8**
  %113 = getelementptr inbounds i8*, i8** %112, i64 %103
  %114 = load i8*, i8** %113, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %115 = bitcast i8* %114 to i64*
  %116 = load i64, i64* %115, align 8
  %117 = getelementptr inbounds i8, i8* %114, i64 8
  %118 = icmp eq i64 %116, 1
  br i1 %118, label %join.byte, label %join.bulk

join.byte:
  %119 = load i8, i8* %117, align 1
  store i8 %119, i8* %109, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %109, i8* %117, i64 %116, i1 false)
  br label %join.next

join.next:
  %120 = getelementptr inbounds i8, i8* %109, i64 %116
  store i8* %120, i8** %join.p, align 8
  %121 = add i64 %103, 1
  store i64 %121, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %122 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %122, align 1
  %123 = call i8* @nish_str_concat(i8* %74, i8* %100)
  call void @nish_print(i8* %123)
  %124 = load i8*, i8** %dir.addr, align 8
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %126 = call i32 @nish_readdir_list(i8* %125, %struct.nish_array** %read.out.1)
  %127 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %128 = call i8* @nish_alloc_struct(i64 24)
  %129 = bitcast i8* %128 to %struct.nish_result.arr.str.i32*
  %130 = icmp eq i32 %126, 0
  %131 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %129, i32 0, i32 0
  store i1 %130, i1* %131, align 1
  %132 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %129, i32 0, i32 1
  store %struct.nish_array* %127, %struct.nish_array** %132, align 8
  %133 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %129, i32 0, i32 2
  store i32 %126, i32* %133, align 4
  store %struct.nish_result.arr.str.i32* %129, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %134 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %135 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %134, i32 0, i32 0
  %136 = load i1, i1* %135, align 1
  %137 = xor i1 %136, true
  br i1 %137, label %if.then.4, label %if.end.4

if.then.4:
  %138 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %139 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %138, i32 0, i32 2
  %140 = load i32, i32* %139, align 4
  %141 = call i8* @nish_str_from_i32(i32 %140)
  %142 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.12 to i8*), i8* %141)
  call void @nish_print(i8* %142)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.4:
  %143 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %144 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %143, i32 0, i32 1
  %145 = load %struct.nish_array*, %struct.nish_array** %144, align 8
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %145, i64 0, i32 0
  %147 = load i64, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = trunc i64 %147 to i32
  %149 = call i8* @nish_str_from_i32(i32 %148)
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %149)
  call void @nish_print(i8* %150)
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
