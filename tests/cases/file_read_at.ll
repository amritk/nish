%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/test/file_read_at.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"streamed a window at a time\0A\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"wrote: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fileOpen \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"size: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"last: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"read: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" bytes\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #4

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

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %fd.addr = alloca i32, align 4
  %window.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [4 x i8], align 8
  %pos.addr = alloca i64, align 8
  %pieces.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %n.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  store i8* bitcast ({ i64, [28 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  store i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i8** %text.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = load i8*, i8** %text.addr, align 8
  %5 = bitcast i8* %4 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = icmp slt i32 %3, %7
  br i1 %8, label %for.body, label %for.end

for.body:
  %9 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %10 = load i8*, i8** %text.addr, align 8
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = getelementptr inbounds i8, i8* %10, i64 8
  %14 = getelementptr inbounds i8, i8* %13, i64 %12
  %15 = load i8, i8* %14, align 1
  %16 = zext i8 %15 to i32
  %17 = trunc i32 %16 to i8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %9, i64 1)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to i8*
  %26 = getelementptr inbounds i8, i8* %25, i64 %19
  store i8 %17, i8* %26, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = trunc i64 %27 to i32
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %31 = load i8*, i8** %path.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %33 = call i32 @nish_write_file_bytes(i8* %31, %struct.nish_array* %32)
  %34 = icmp slt i32 %33, 0
  %35 = sub i32 0, %33
  %36 = select i1 %34, i32 %35, i32 0
  %37 = icmp eq i32 %36, 0
  %38 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %36, i32* %39, align 4
  %40 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = select i1 %41, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %43 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %42)
  call void @nish_print(i8* %43)
  %44 = load i8*, i8** %path.addr, align 8
  %45 = call i32 @nish_file_open(i8* %44)
  store i32 %45, i32* %fd.addr, align 4
  %46 = load i32, i32* %fd.addr, align 4
  %47 = icmp slt i32 %46, 0
  br i1 %47, label %if.then, label %if.end

if.then:
  %48 = load i32, i32* %fd.addr, align 4
  %49 = call i8* @nish_str_from_i32(i32 %48)
  %50 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %49)
  call void @nish_print(i8* %50)
  ret i32 1

if.end:
  %51 = load i32, i32* %fd.addr, align 4
  %52 = call i64 @nish_file_size(i32 %51)
  %53 = call i8* @nish_str_from_i64(i64 %52)
  %54 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %53)
  call void @nish_print(i8* %54)
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = bitcast [4 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %57, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %57, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %window.addr, align 8
  store i64 0, i64* %pos.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %pieces.addr, align 8
  %62 = load i32, i32* %fd.addr, align 4
  %63 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %64 = load i64, i64* %pos.addr, align 8
  %65 = call i32 @nish_file_read_at(i32 %62, %struct.nish_array* %63, i64 0, i64 4, i64 %64)
  store i32 %65, i32* %n.addr, align 4
  br label %while.cond

while.cond:
  %66 = load i32, i32* %n.addr, align 4
  %67 = icmp sgt i32 %66, 0
  br i1 %67, label %while.body, label %while.end

while.body:
  %68 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %70 = load i32, i32* %n.addr, align 4
  %71 = sext i32 %70 to i64
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = icmp ule i64 0, %71
  %75 = icmp ule i64 %71, %73
  %76 = and i1 %74, %75
  br i1 %76, label %bytes.ok, label %bytes.fail

bytes.fail:
  call void @nish_panic_slice(i64 0, i64 %71, i64 %73)
  unreachable

bytes.ok:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %69, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %79 = getelementptr inbounds i8, i8* %78, i64 0
  %80 = sub i64 %71, 0
  %81 = call i8* @nish_str_new(i8* %79, i64 %80)
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 1
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = icmp eq i64 %83, %85
  br i1 %86, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %68, i64 8)
  br label %push.store.1

push.store.1:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %83
  store i8* %81, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %91 = add i64 %83, 1
  store i64 %91, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = trunc i64 %91 to i32
  %93 = load i64, i64* %pos.addr, align 8
  %94 = load i32, i32* %n.addr, align 4
  %95 = sext i32 %94 to i64
  %96 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %93, i64 %95)
  %97 = extractvalue { i64, i1 } %96, 0
  %98 = extractvalue { i64, i1 } %96, 1
  br i1 %98, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %97, i64* %pos.addr, align 8
  %99 = load i32, i32* %fd.addr, align 4
  %100 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %101 = load i64, i64* %pos.addr, align 8
  %102 = add i64 0, 4
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 0
  %104 = load i64, i64* %103, align 8
  %105 = icmp ule i64 0, %102
  %106 = icmp ule i64 %102, %104
  %107 = and i1 %105, %106
  br i1 %107, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %102, i64 %104)
  unreachable

net.ok:
  %108 = call i32 @nish_file_read_at(i32 %99, %struct.nish_array* %100, i64 0, i64 4, i64 %101)
  store i32 %108, i32* %n.addr, align 4
  br label %while.cond

while.end:
  %109 = load i32, i32* %n.addr, align 4
  %110 = call i8* @nish_str_from_i32(i32 %109)
  %111 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %110)
  call void @nish_print(i8* %111)
  %112 = load i64, i64* %pos.addr, align 8
  %113 = call i8* @nish_str_from_i64(i64 %112)
  %114 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %113)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*))
  call void @nish_print(i8* %115)
  %116 = load %struct.nish_array*, %struct.nish_array** %pieces.addr, align 8
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 0
  %118 = load i64, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %119 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*) to i64*
  %120 = load i64, i64* %119, align 8
  %121 = sub i64 %118, 1
  %122 = mul i64 %120, %121
  %123 = icmp eq i64 %118, 0
  %124 = select i1 %123, i64 0, i64 %122
  store i64 %124, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %125 = load i64, i64* %join.at, align 8
  %126 = icmp ult i64 %125, %118
  br i1 %126, label %join.sum.body, label %join.copy

join.sum.body:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %129 = bitcast i8* %128 to i8**
  %130 = getelementptr inbounds i8*, i8** %129, i64 %125
  %131 = load i8*, i8** %130, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %132 = load i64, i64* %join.total, align 8
  %133 = bitcast i8* %131 to i64*
  %134 = load i64, i64* %133, align 8
  %135 = add i64 %132, %134
  store i64 %135, i64* %join.total, align 8
  %136 = add i64 %125, 1
  store i64 %136, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %137 = load i64, i64* %join.total, align 8
  %138 = icmp ugt i64 %137, 2147483647
  %139 = add i64 %137, 9
  %140 = select i1 %138, i64 4611686018427387904, i64 %139
  %141 = call i8* @nish_alloc_struct(i64 %140)
  %142 = bitcast i8* %141 to i64*
  store i64 %137, i64* %142, align 8
  %143 = getelementptr inbounds i8, i8* %141, i64 8
  store i8* %143, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %144 = load i64, i64* %join.at, align 8
  %145 = icmp ult i64 %144, %118
  br i1 %145, label %join.part, label %join.end

join.part:
  %146 = load i8*, i8** %join.p, align 8
  %147 = icmp eq i64 %144, 0
  %148 = select i1 %147, i64 0, i64 %120
  %149 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.10 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %146, i8* %149, i64 %148, i1 false)
  %150 = getelementptr inbounds i8, i8* %146, i64 %148
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 2
  %152 = load i8*, i8** %151, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %153 = bitcast i8* %152 to i8**
  %154 = getelementptr inbounds i8*, i8** %153, i64 %144
  %155 = load i8*, i8** %154, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %156 = bitcast i8* %155 to i64*
  %157 = load i64, i64* %156, align 8
  %158 = getelementptr inbounds i8, i8* %155, i64 8
  %159 = icmp eq i64 %157, 1
  br i1 %159, label %join.byte, label %join.bulk

join.byte:
  %160 = load i8, i8* %158, align 1
  store i8 %160, i8* %150, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %150, i8* %158, i64 %157, i1 false)
  br label %join.next

join.next:
  %161 = getelementptr inbounds i8, i8* %150, i64 %157
  store i8* %161, i8** %join.p, align 8
  %162 = add i64 %144, 1
  store i64 %162, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %163 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %163, align 1
  call void @nish_print(i8* %141)
  %164 = load i32, i32* %fd.addr, align 4
  %165 = call i32 @nish_file_close(i32 %164)
  %166 = call i8* @nish_str_from_i32(i32 %165)
  %167 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %166)
  call void @nish_print(i8* %167)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
