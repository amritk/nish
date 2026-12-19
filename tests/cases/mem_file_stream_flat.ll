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

declare i1 @llvm.expect.i1(i1, i1)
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
  %33 = call i1 @llvm.expect.i1(i1 %32, i1 false)
  br i1 %33, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_array*
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  store i64 64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 1
  store i64 64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = call i8* @nish_alloc_struct(i64 64)
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 64, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %35, %struct.nish_array** %window.addr, align 8
  %40 = load i8*, i8** %path.addr, align 8
  %41 = call i32 @nish_file_open(i8* %40)
  %42 = call i8* @nish_alloc_struct(i64 12)
  %43 = bitcast i8* %42 to %struct.nish_result.i32.i32*
  %44 = icmp sge i32 %41, 0
  %45 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %43, i32 0, i32 0
  store i1 %44, i1* %45, align 1
  %46 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %43, i32 0, i32 1
  store i32 %41, i32* %46, align 4
  %47 = sub i32 0, %41
  %48 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %43, i32 0, i32 2
  store i32 %47, i32* %48, align 4
  store %struct.nish_result.i32.i32* %43, %struct.nish_result.i32.i32** %opened.addr, align 8
  %49 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %49, i32 0, i32 0
  %51 = load i1, i1* %50, align 1
  %52 = xor i1 %51, true
  %53 = call i1 @llvm.expect.i1(i1 %52, i1 false)
  br i1 %53, label %if.then.1, label %if.end.1

if.then.1:
  %54 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %54, i32 0, i32 2
  %56 = load i32, i32* %55, align 4
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*), i8* %57)
  call void @nish_print(i8* %58)
  ret i32 1

if.end.1:
  %59 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %opened.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %59, i32 0, i32 1
  %61 = load i32, i32* %60, align 4
  store i32 %61, i32* %fd.addr, align 4
  %62 = call i64 @nish_arena_used()
  store i64 %62, i64* %before.addr, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %63 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %68 = load i32, i32* %i.addr.1, align 4
  %69 = icmp slt i32 %68, 10000
  br i1 %69, label %for.body.1, label %for.end.1

for.body.1:
  %70 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %71 = load i8*, i8** %70, align 8
  %72 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %73 = load i64, i64* %72, align 8
  %74 = load i32, i32* %fd.addr, align 4
  %75 = load %struct.nish_array*, %struct.nish_array** %window.addr, align 8
  %76 = load i32, i32* %i.addr.1, align 4
  %77 = srem i32 %76, 4
  %78 = sext i32 %77 to i64
  %79 = sext i32 64 to i64
  %80 = mul nsw i64 %78, %79
  %81 = add i64 0, 64
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %83 = load i64, i64* %82, align 8
  %84 = icmp ule i64 0, %81
  %85 = icmp ule i64 %81, %83
  %86 = and i1 %84, %85
  br i1 %86, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %81, i64 %83)
  unreachable

net.ok:
  %87 = call i32 @nish_file_read_at(i32 %74, %struct.nish_array* %75, i64 0, i64 64, i64 %80)
  %88 = call i8* @nish_alloc_struct(i64 12)
  %89 = bitcast i8* %88 to %struct.nish_result.i32.i32*
  %90 = icmp sge i32 %87, 0
  %91 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 0
  store i1 %90, i1* %91, align 1
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 1
  store i32 %87, i32* %92, align 4
  %93 = sub i32 0, %87
  %94 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %89, i32 0, i32 2
  store i32 %93, i32* %94, align 4
  store %struct.nish_result.i32.i32* %89, %struct.nish_result.i32.i32** %r.addr, align 8
  %95 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %96 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %95, i32 0, i32 0
  %97 = load i1, i1* %96, align 1
  %98 = xor i1 %97, true
  %99 = call i1 @llvm.expect.i1(i1 %98, i1 false)
  br i1 %99, label %if.then.2, label %if.end.2

if.then.2:
  %100 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %101 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %100, i32 0, i32 2
  %102 = load i32, i32* %101, align 4
  %103 = call i8* @nish_str_from_i32(i32 %102)
  %104 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.2 to i8*), i8* %103)
  call void @nish_print(i8* %104)
  %105 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %106 = load i8*, i8** %105, align 8
  %107 = icmp eq i8* %106, %71
  br i1 %107, label %pass.rewind, label %pass.free

pass.rewind:
  %108 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %73, i64* %108, align 8
  br label %pass.done

pass.free:
  %109 = ptrtoint i8* %71 to i64
  %110 = add i64 %109, %73
  call void @nish_arena_release(i64 %110)
  br label %pass.done

pass.done:
  ret i32 1

if.end.2:
  %111 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %112 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %111, i32 0, i32 1
  %113 = load i32, i32* %112, align 4
  store i32 %113, i32* %n.addr, align 4
  %114 = load i32, i32* %sum.addr, align 4
  %115 = load i32, i32* %n.addr, align 4
  %116 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %114, i32 %115)
  %117 = extractvalue { i32, i1 } %116, 0
  %118 = extractvalue { i32, i1 } %116, 1
  br i1 %118, label %ovf.fail, label %ovf.ok

ovf.ok:
  %119 = load i32, i32* %n.addr, align 4
  %120 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %119, i32 1)
  %121 = extractvalue { i32, i1 } %120, 0
  %122 = extractvalue { i32, i1 } %120, 1
  br i1 %122, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %123 = sext i32 %121 to i64
  %124 = icmp ult i64 %123, %65
  br i1 %124, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %123, i64 %65)
  unreachable

bounds.ok:
  %125 = bitcast i8* %67 to i8*
  %126 = getelementptr inbounds i8, i8* %125, i64 %123
  %127 = load i8, i8* %126, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %128 = zext i8 %127 to i32
  %129 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %117, i32 %128)
  %130 = extractvalue { i32, i1 } %129, 0
  %131 = extractvalue { i32, i1 } %129, 1
  br i1 %131, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %130, i32* %sum.addr, align 4
  %132 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %133 = load i8*, i8** %132, align 8
  %134 = icmp eq i8* %133, %71
  br i1 %134, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %135 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %73, i64* %135, align 8
  br label %pass.done.1

pass.free.1:
  %136 = ptrtoint i8* %71 to i64
  %137 = add i64 %136, %73
  call void @nish_arena_release(i64 %137)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %138 = load i32, i32* %i.addr.1, align 4
  %139 = add nsw i32 %138, 1
  store i32 %139, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %140 = call i64 @nish_arena_used()
  %141 = load i64, i64* %before.addr, align 8
  %142 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %140, i64 %141)
  %143 = extractvalue { i64, i1 } %142, 0
  %144 = extractvalue { i64, i1 } %142, 1
  br i1 %144, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i64 %143, i64* %grown.addr, align 8
  %145 = load i32, i32* %sum.addr, align 4
  %146 = call i8* @nish_str_from_i32(i32 %145)
  %147 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), i8* %146)
  call void @nish_print(i8* %147)
  %148 = load i64, i64* %grown.addr, align 8
  %149 = sext i32 0 to i64
  %150 = icmp eq i64 %148, %149
  br i1 %150, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %151 = load i64, i64* %grown.addr, align 8
  %152 = call i8* @nish_str_from_i64(i64 %151)
  %153 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.5 to i8*), i8* %152)
  br label %cond.end

cond.end:
  %154 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), %cond.true ], [ %153, %cond.false ]
  call void @nish_print(i8* %154)
  %155 = load i32, i32* %fd.addr, align 4
  %156 = call i32 @nish_file_close(i32 %155)
  %157 = icmp slt i32 %156, 0
  %158 = sub i32 0, %156
  %159 = select i1 %157, i32 %158, i32 0
  %160 = icmp eq i32 %159, 0
  %161 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %160, i1* %161, align 1
  %162 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %159, i32* %162, align 4
  store %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, %struct.nish_result.void.i32** %closed.addr, align 8
  %163 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %164 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %163, i32 0, i32 0
  %165 = load i1, i1* %164, align 1
  br i1 %165, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %166 = load %struct.nish_result.void.i32*, %struct.nish_result.void.i32** %closed.addr, align 8
  %167 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %166, i32 0, i32 1
  %168 = load i32, i32* %167, align 4
  %169 = call i8* @nish_str_from_i32(i32 %168)
  %170 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* %169)
  br label %cond.end.1

cond.end.1:
  %171 = phi i8* [ bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), %cond.true.1 ], [ %170, %cond.false.1 ]
  %172 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.6 to i8*), i8* %171)
  call void @nish_print(i8* %172)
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
