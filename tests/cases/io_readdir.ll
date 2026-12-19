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

declare i1 @llvm.expect.i1(i1, i1)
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
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  store i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %7 = load i8*, i8** %dir.addr, align 8
  %8 = call i32 @nish_mkdir_status(i8* %7)
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %17 = call i32 @nish_mkdir_status(i8* %16)
  %18 = icmp eq i32 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %17, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = call i1 @llvm.expect.i1(i1 %22, i1 true)
  %24 = load i8*, i8** %dir.addr, align 8
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %26 = call i32 @nish_write_file(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %27 = icmp eq i32 %26, 0
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %26, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = xor i1 %31, true
  %33 = call i1 @llvm.expect.i1(i1 %32, i1 false)
  br i1 %33, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %34 = load i8*, i8** %dir.addr, align 8
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %36 = call i32 @nish_write_file(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %37 = icmp eq i32 %36, 0
  %38 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %36, i32* %39, align 4
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = xor i1 %41, true
  %43 = call i1 @llvm.expect.i1(i1 %42, i1 false)
  br i1 %43, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %44 = load i8*, i8** %dir.addr, align 8
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*))
  %46 = call i32 @nish_write_file(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %47 = icmp eq i32 %46, 0
  %48 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %47, i1* %48, align 1
  %49 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %46, i32* %49, align 4
  %50 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = xor i1 %51, true
  %53 = call i1 @llvm.expect.i1(i1 %52, i1 false)
  br i1 %53, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %54 = load i8*, i8** %dir.addr, align 8
  %55 = call i32 @nish_readdir_list(i8* %54, %struct.nish_array** %read.out)
  %56 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %57 = call i8* @nish_alloc_struct(i64 24)
  %58 = bitcast i8* %57 to %struct.nish_result.arr.str.i32*
  %59 = icmp eq i32 %55, 0
  %60 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %58, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %58, i32 0, i32 1
  store %struct.nish_array* %56, %struct.nish_array** %61, align 8
  %62 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %58, i32 0, i32 2
  store i32 %55, i32* %62, align 4
  store %struct.nish_result.arr.str.i32* %58, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %63 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %64 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %63, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  %66 = xor i1 %65, true
  %67 = call i1 @llvm.expect.i1(i1 %66, i1 false)
  br i1 %67, label %if.then.3, label %if.end.3

if.then.3:
  %68 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %69 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %68, i32 0, i32 2
  %70 = load i32, i32* %69, align 4
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.9 to i8*), i8* %71)
  call void @nish_print(i8* %72)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.3:
  %73 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %listed.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %73, i32 0, i32 1
  %75 = load %struct.nish_array*, %struct.nish_array** %74, align 8
  store %struct.nish_array* %75, %struct.nish_array** %entries.addr, align 8
  %76 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = trunc i64 %78 to i32
  %80 = call i8* @nish_str_from_i32(i32 %79)
  %81 = call i8* @nish_str_concat(i8* %80, i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*))
  %82 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 0
  %84 = load i64, i64* %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*) to i64*
  %86 = load i64, i64* %85, align 8
  %87 = sub i64 %84, 1
  %88 = mul i64 %86, %87
  %89 = icmp eq i64 %84, 0
  %90 = select i1 %89, i64 0, i64 %88
  store i64 %90, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %91 = load i64, i64* %join.at, align 8
  %92 = icmp ult i64 %91, %84
  br i1 %92, label %join.sum.body, label %join.copy

join.sum.body:
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %95 = bitcast i8* %94 to i8**
  %96 = getelementptr inbounds i8*, i8** %95, i64 %91
  %97 = load i8*, i8** %96, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %98 = load i64, i64* %join.total, align 8
  %99 = bitcast i8* %97 to i64*
  %100 = load i64, i64* %99, align 8
  %101 = add i64 %98, %100
  store i64 %101, i64* %join.total, align 8
  %102 = add i64 %91, 1
  store i64 %102, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %103 = load i64, i64* %join.total, align 8
  %104 = icmp ugt i64 %103, 2147483647
  %105 = add i64 %103, 9
  %106 = select i1 %104, i64 4611686018427387904, i64 %105
  %107 = call i8* @nish_alloc_struct(i64 %106)
  %108 = bitcast i8* %107 to i64*
  store i64 %103, i64* %108, align 8
  %109 = getelementptr inbounds i8, i8* %107, i64 8
  store i8* %109, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %110 = load i64, i64* %join.at, align 8
  %111 = icmp ult i64 %110, %84
  br i1 %111, label %join.part, label %join.end

join.part:
  %112 = load i8*, i8** %join.p, align 8
  %113 = icmp eq i64 %110, 0
  %114 = select i1 %113, i64 0, i64 %86
  %115 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %112, i8* %115, i64 %114, i1 false)
  %116 = getelementptr inbounds i8, i8* %112, i64 %114
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %118 = load i8*, i8** %117, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %119 = bitcast i8* %118 to i8**
  %120 = getelementptr inbounds i8*, i8** %119, i64 %110
  %121 = load i8*, i8** %120, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %122 = bitcast i8* %121 to i64*
  %123 = load i64, i64* %122, align 8
  %124 = getelementptr inbounds i8, i8* %121, i64 8
  %125 = icmp eq i64 %123, 1
  br i1 %125, label %join.byte, label %join.bulk

join.byte:
  %126 = load i8, i8* %124, align 1
  store i8 %126, i8* %116, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %116, i8* %124, i64 %123, i1 false)
  br label %join.next

join.next:
  %127 = getelementptr inbounds i8, i8* %116, i64 %123
  store i8* %127, i8** %join.p, align 8
  %128 = add i64 %110, 1
  store i64 %128, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %129 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %129, align 1
  %130 = call i8* @nish_str_concat(i8* %81, i8* %107)
  call void @nish_print(i8* %130)
  %131 = load i8*, i8** %dir.addr, align 8
  %132 = call i8* @nish_str_concat(i8* %131, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %133 = call i32 @nish_readdir_list(i8* %132, %struct.nish_array** %read.out.1)
  %134 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %135 = call i8* @nish_alloc_struct(i64 24)
  %136 = bitcast i8* %135 to %struct.nish_result.arr.str.i32*
  %137 = icmp eq i32 %133, 0
  %138 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %136, i32 0, i32 0
  store i1 %137, i1* %138, align 1
  %139 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %136, i32 0, i32 1
  store %struct.nish_array* %134, %struct.nish_array** %139, align 8
  %140 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %136, i32 0, i32 2
  store i32 %133, i32* %140, align 4
  store %struct.nish_result.arr.str.i32* %136, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %141 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %142 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %141, i32 0, i32 0
  %143 = load i1, i1* %142, align 1
  %144 = xor i1 %143, true
  %145 = call i1 @llvm.expect.i1(i1 %144, i1 false)
  br i1 %145, label %if.then.4, label %if.end.4

if.then.4:
  %146 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %147 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %146, i32 0, i32 2
  %148 = load i32, i32* %147, align 4
  %149 = call i8* @nish_str_from_i32(i32 %148)
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [21 x i8] }* @.str.12 to i8*), i8* %149)
  call void @nish_print(i8* %150)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.4:
  %151 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %empty.addr, align 8
  %152 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %151, i32 0, i32 1
  %153 = load %struct.nish_array*, %struct.nish_array** %152, align 8
  %154 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %153, i64 0, i32 0
  %155 = load i64, i64* %154, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %156 = trunc i64 %155 to i32
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %157)
  call void @nish_print(i8* %158)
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
