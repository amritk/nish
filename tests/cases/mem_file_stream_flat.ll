%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"build/test/mem_file_stream_flat.bin\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"fileOpen err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"fileReadAt err \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"sum: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"flat\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"grows: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ok\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef i64 @nish_arena_used() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4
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

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %window.addr = alloca %struct.nish_array*, align 8
  %opened.addr = alloca %struct.nish_result.i32.i32*, align 8
  %fd.addr = alloca i32, align 4
  %before.addr = alloca i64, align 8
  %sum.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %n.addr = alloca i32, align 4
  %grown.addr = alloca i64, align 8
  %closed.addr = alloca %struct.nish_result.void.i32*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  store i8* bitcast ({ i64, [36 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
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
  %4 = icmp slt i32 %3, 256
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i32 %6 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 1)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 %7, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = load i8*, i8** %path.addr, align 8
  %22 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %23 = call i32 @nish_write_file_bytes(i8* %21, %struct.nish_array* %22)
  %24 = icmp slt i32 %23, 0
  %25 = sub i32 0, %23
  %26 = select i1 %24, i32 %25, i32 0
  %27 = icmp eq i32 %26, 0
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %26, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = xor i1 %31, true
  br i1 %32, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_array*
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 0
  store i64 64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 1
  store i64 64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = call i8* @nish_alloc_struct(i64 64)
  call void @llvm.memset.p0i8.i64(i8* align 8 %37, i8 0, i64 64, i1 false), !alias.scope !4, !noalias !3
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %34, i64 0, i32 2
  store i8* %37, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %34, %struct.nish_array** %window.addr, align 8
  %39 = load i8*, i8** %path.addr, align 8
  %40 = call i32 @nish_file_open(i8* %39)
  %41 = call i8* @nish_alloc_struct(i64 12)
  %42 = bitcast i8* %41 to %struct.nish_result.i32.i32*
  %43 = icmp sge i32 %40, 0
  %44 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %42, i32 0, i32 0
  store i1 %43, i1* %44, align 1
  %45 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %42, i32 0, i32 1
  store i32 %40, i32* %45, align 4
  %46 = sub i32 0, %40
  %47 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %42, i32 0, i32 2
  store i32 %46, i32* %47, align 4
  store %struct.nish_result.i32.i32* %42, %struct.nish_result.i32.i32** %opened.addr, align 8
  %48 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %49 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %48, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = xor i1 %50, true
  br i1 %51, label %if.then.1, label %if.end.1

if.then.1:
  %52 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %52, i32 0, i32 2
  %54 = load i32, i32* %53, align 4
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*), i8* %55)
  call void @nish_print(i8* %56)
  ret i32 1

if.end.1:
  %57 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %57, i32 0, i32 1
  %59 = load i32, i32* %58, align 4
  store i32 %59, i32* %fd.addr, align 4
  %60 = call i64 @nish_arena_used()
  store i64 %60, i64* %before.addr, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %61 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %66 = load i32, i32* %i.addr.1, align 4
  %67 = icmp slt i32 %66, 10000
  br i1 %67, label %for.body.1, label %for.end.1

for.body.1:
  %68 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %69 = load i8*, i8** %68, align 8
  %70 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %71 = load i64, i64* %70, align 8
  %72 = load i32, i32* %fd.addr, align 4
  %73 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %74 = load i32, i32* %i.addr.1, align 4
  %75 = srem i32 %74, 4
  %76 = sext i32 %75 to i64
  %77 = sext i32 64 to i64
  %78 = mul nsw i64 %76, %77
  %79 = add i64 0, 64
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %81 = load i64, i64* %80, align 8
  %82 = icmp ule i64 0, %79
  %83 = icmp ule i64 %79, %81
  %84 = and i1 %82, %83
  br i1 %84, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %79, i64 %81)
  unreachable

net.ok:
  %85 = call i32 @nish_file_read_at(i32 %72, %struct.nish_array* %73, i64 0, i64 64, i64 %78)
  %86 = call i8* @nish_alloc_struct(i64 12)
  %87 = bitcast i8* %86 to %struct.nish_result.i32.i32*
  %88 = icmp sge i32 %85, 0
  %89 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %87, i32 0, i32 0
  store i1 %88, i1* %89, align 1
  %90 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %87, i32 0, i32 1
  store i32 %85, i32* %90, align 4
  %91 = sub i32 0, %85
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %87, i32 0, i32 2
  store i32 %91, i32* %92, align 4
  store %struct.nish_result.i32.i32* %87, %struct.nish_result.i32.i32** %r.addr, align 8
  %93 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %93, i32 0, i32 0
  %95 = load i1, i1* %94, align 1
  %96 = xor i1 %95, true
  br i1 %96, label %if.then.2, label %if.end.2

if.then.2:
  %97 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %98 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %97, i32 0, i32 2
  %99 = load i32, i32* %98, align 4
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.2 to i8*), i8* %100)
  call void @nish_print(i8* %101)
  %102 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %103 = load i8*, i8** %102, align 8
  %104 = icmp eq i8* %103, %69
  br i1 %104, label %pass.rewind, label %pass.free

pass.rewind:
  %105 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %71, i64* %105, align 8
  br label %pass.done

pass.free:
  %106 = ptrtoint i8* %69 to i64
  %107 = add i64 %106, %71
  call void @nish_arena_release(i64 %107)
  br label %pass.done

pass.done:
  ret i32 1

if.end.2:
  %108 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %109 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %108, i32 0, i32 1
  %110 = load i32, i32* %109, align 4
  store i32 %110, i32* %n.addr, align 4
  %111 = load i32, i32* %sum.addr, align 4
  %112 = load i32, i32* %n.addr, align 4
  %113 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %111, i32 %112)
  %114 = extractvalue { i32, i1 } %113, 0
  %115 = extractvalue { i32, i1 } %113, 1
  br i1 %115, label %ovf.fail, label %ovf.ok

ovf.ok:
  %116 = load i32, i32* %n.addr, align 4
  %117 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %116, i32 1)
  %118 = extractvalue { i32, i1 } %117, 0
  %119 = extractvalue { i32, i1 } %117, 1
  br i1 %119, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %120 = sext i32 %118 to i64
  %121 = icmp ult i64 %120, %63
  br i1 %121, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %120, i64 %63)
  unreachable

bounds.ok:
  %122 = bitcast i8* %65 to i8*
  %123 = getelementptr inbounds i8, i8* %122, i64 %120
  %124 = load i8, i8* %123, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %125 = zext i8 %124 to i32
  %126 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %114, i32 %125)
  %127 = extractvalue { i32, i1 } %126, 0
  %128 = extractvalue { i32, i1 } %126, 1
  br i1 %128, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %127, i32* %sum.addr, align 4
  %129 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %130 = load i8*, i8** %129, align 8
  %131 = icmp eq i8* %130, %69
  br i1 %131, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %132 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %71, i64* %132, align 8
  br label %pass.done.1

pass.free.1:
  %133 = ptrtoint i8* %69 to i64
  %134 = add i64 %133, %71
  call void @nish_arena_release(i64 %134)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %135 = load i32, i32* %i.addr.1, align 4
  %136 = add nsw i32 %135, 1
  store i32 %136, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %137 = call i64 @nish_arena_used()
  %138 = load i64, i64* %before.addr, align 8
  %139 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %137, i64 %138)
  %140 = extractvalue { i64, i1 } %139, 0
  %141 = extractvalue { i64, i1 } %139, 1
  br i1 %141, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i64 %140, i64* %grown.addr, align 8
  %142 = load i32, i32* %sum.addr, align 4
  %143 = call i8* @nish_str_from_i32(i32 %142)
  %144 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), i8* %143)
  call void @nish_print(i8* %144)
  %145 = load i64, i64* %grown.addr, align 8
  %146 = sext i32 0 to i64
  %147 = icmp eq i64 %145, %146
  br i1 %147, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %148 = load i64, i64* %grown.addr, align 8
  %149 = call i8* @nish_str_from_i64(i64 %148)
  %150 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %149)
  br label %cond.end

cond.end:
  %151 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true ], [ %150, %cond.false ]
  call void @nish_print(i8* %151)
  %152 = load i32, i32* %fd.addr, align 4
  %153 = call i32 @nish_file_close(i32 %152)
  %154 = icmp slt i32 %153, 0
  %155 = sub i32 0, %153
  %156 = select i1 %154, i32 %155, i32 0
  %157 = icmp eq i32 %156, 0
  %158 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %157, i1* %158, align 1
  %159 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %156, i32* %159, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, %struct.nish_result.void.i32** %closed.addr, align 8
  %160 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %161 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %160, i32 0, i32 0
  %162 = load i1, i1* %161, align 1
  br i1 %162, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %163 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %164 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %163, i32 0, i32 1
  %165 = load i32, i32* %164, align 4
  %166 = call i8* @nish_str_from_i32(i32 %165)
  %167 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* %166)
  br label %cond.end.1

cond.end.1:
  %168 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), %cond.true.1 ], [ %167, %cond.false.1 ]
  %169 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*), i8* %168)
  call void @nish_print(i8* %169)
  ret i32 0

ovf.fail:
  %ovf.op = phi i32 [ 0, %if.end.2 ], [ 1, %ovf.ok ], [ 0, %bounds.ok ], [ 1, %for.end.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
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
