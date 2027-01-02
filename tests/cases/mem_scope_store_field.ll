%struct.Slot = type { %struct.nish_array* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"text \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"more \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"other bytes \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c" over the freed ones\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"-\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal void @Slot.constructor(%struct.Slot* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %f) #0 {
entry:
  %0 = getelementptr inbounds %struct.Slot, %struct.Slot* %this, i32 0, i32 0
  store %struct.nish_array* %f, %struct.nish_array** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @act(%struct.Slot* noundef nonnull align 8 dereferenceable(8) nocapture %o, i32 noundef %n) #1 {
entry:
  %s.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %s.addr, align 8
  %5 = icmp sgt i32 %n, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_str_from_i32(i32 %n)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %6)
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_array*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  store i64 1, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  store i64 1, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %14 = bitcast i8* %12 to i8**
  %15 = getelementptr inbounds i8*, i8** %14, i64 0
  store i8* %7, i8** %15, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %9, %struct.nish_array** %s.addr, align 8
  br label %if.end

if.end:
  %16 = load %struct.nish_array*, %struct.nish_array** %s.addr, align 8
  %17 = call i8* @nish_str_from_i32(i32 %n)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i8* %17)
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 1
  %22 = load i64, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = icmp eq i64 %20, %22
  br i1 %23, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %16, i64 8)
  br label %push.store

push.store:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %16, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 %20
  store i8* %18, i8** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %28 = add i64 %20, 1
  store i64 %28, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = trunc i64 %28 to i32
  %30 = load %struct.nish_array*, %struct.nish_array** %s.addr, align 8
  %31 = getelementptr inbounds %struct.Slot, %struct.Slot* %o, i32 0, i32 0
  store %struct.nish_array* %30, %struct.nish_array** %31, align 8, !tbaa !4
  ret i32 %n
}

define internal noundef i32 @churn(i32 noundef %n) #1 {
entry:
  %t.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %t.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %t.addr, align 4
  %7 = load i32, i32* %i.addr, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*), i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [21 x i8] }* @.str.3 to i8*))
  %11 = bitcast i8* %10 to i64*
  %12 = load i64, i64* %11, align 8
  %13 = trunc i64 %12 to i32
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %15, i32* %t.addr, align 4
  %17 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %18 = load i8*, i8** %17, align 8
  %19 = icmp eq i8* %18, %3
  br i1 %19, label %pass.rewind, label %pass.free

pass.rewind:
  %20 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %20, align 8
  br label %pass.done

pass.free:
  %21 = ptrtoint i8* %3 to i64
  %22 = add i64 %21, %5
  call void @nish_arena_release(i64 %22)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load i32, i32* %t.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %o.addr = alloca %struct.Slot*, align 8
  %Slot.obj = alloca %struct.Slot, align 8
  %t.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %back.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.nish_array*], align 8
  %q.addr = alloca %struct.nish_array*, align 8
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 1, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 8)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8** %7, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @Slot.constructor(%struct.Slot* %Slot.obj, %struct.nish_array* %1)
  store %struct.Slot* %Slot.obj, %struct.Slot** %o.addr, align 8
  store i32 0, i32* %t.addr, align 4
  store i32 0, i32* %n.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %8, 6
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %t.addr, align 4
  %11 = load %struct.Slot*, %struct.Slot** %o.addr, align 8
  %12 = load i32, i32* %n.addr, align 4
  %13 = call i32 @act(%struct.Slot* %11, i32 %12)
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %15, i32* %t.addr, align 4
  br label %for.inc

for.inc:
  %17 = load i32, i32* %n.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %n.addr, align 4
  br label %for.cond

for.end:
  %19 = load i32, i32* %t.addr, align 4
  %20 = call i32 @churn(i32 50)
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %19, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %22, i32* %t.addr, align 4
  %24 = load %struct.Slot*, %struct.Slot** %o.addr, align 8
  %25 = getelementptr inbounds %struct.Slot, %struct.Slot* %24, i32 0, i32 0
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8, !tbaa !4
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %29 = bitcast [1 x %struct.nish_array*]* %arr.data to i8*
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %31 = bitcast i8* %29 to %struct.nish_array**
  %32 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %31, i64 0
  store %struct.nish_array* %26, %struct.nish_array** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %back.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %back.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %34 = load i64, i64* %forof.idx, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = icmp ult i64 %34, %36
  br i1 %37, label %forof.body, label %forof.end

forof.body:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %39 to %struct.nish_array**
  %41 = getelementptr inbounds %struct.nish_array*, %struct.nish_array** %40, i64 %34
  %42 = load %struct.nish_array*, %struct.nish_array** %41, align 8, !alias.scope !9, !noalias !8, !tbaa !17, !nonnull !18, !dereferenceable !19, !align !20
  store %struct.nish_array* %42, %struct.nish_array** %q.addr, align 8
  %43 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %44 = load i8*, i8** %43, align 8
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %46 = load i64, i64* %45, align 8
  %47 = load i32, i32* %t.addr, align 4
  %48 = load %struct.nish_array*, %struct.nish_array** %q.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %51 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*) to i64*
  %52 = load i64, i64* %51, align 8
  %53 = sub i64 %50, 1
  %54 = mul i64 %52, %53
  %55 = icmp eq i64 %50, 0
  %56 = select i1 %55, i64 0, i64 %54
  store i64 %56, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %57 = load i64, i64* %join.at, align 8
  %58 = icmp ult i64 %57, %50
  br i1 %58, label %join.sum.body, label %join.copy

join.sum.body:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %61 = bitcast i8* %60 to i8**
  %62 = getelementptr inbounds i8*, i8** %61, i64 %57
  %63 = load i8*, i8** %62, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %64 = load i64, i64* %join.total, align 8
  %65 = bitcast i8* %63 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = add i64 %64, %66
  store i64 %67, i64* %join.total, align 8
  %68 = add i64 %57, 1
  store i64 %68, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %69 = load i64, i64* %join.total, align 8
  %70 = icmp ugt i64 %69, 2147483647
  %71 = add i64 %69, 9
  %72 = select i1 %70, i64 4611686018427387904, i64 %71
  %73 = call i8* @nish_alloc_struct(i64 %72)
  %74 = bitcast i8* %73 to i64*
  store i64 %69, i64* %74, align 8
  %75 = getelementptr inbounds i8, i8* %73, i64 8
  store i8* %75, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %76 = load i64, i64* %join.at, align 8
  %77 = icmp ult i64 %76, %50
  br i1 %77, label %join.part, label %join.end

join.part:
  %78 = load i8*, i8** %join.p, align 8
  %79 = icmp eq i64 %76, 0
  %80 = select i1 %79, i64 0, i64 %52
  %81 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %78, i8* %81, i64 %80, i1 false)
  %82 = getelementptr inbounds i8, i8* %78, i64 %80
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %85 = bitcast i8* %84 to i8**
  %86 = getelementptr inbounds i8*, i8** %85, i64 %76
  %87 = load i8*, i8** %86, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %88 = bitcast i8* %87 to i64*
  %89 = load i64, i64* %88, align 8
  %90 = getelementptr inbounds i8, i8* %87, i64 8
  %91 = icmp eq i64 %89, 1
  br i1 %91, label %join.byte, label %join.bulk

join.byte:
  %92 = load i8, i8* %90, align 1
  store i8 %92, i8* %82, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %82, i8* %90, i64 %89, i1 false)
  br label %join.next

join.next:
  %93 = getelementptr inbounds i8, i8* %82, i64 %89
  store i8* %93, i8** %join.p, align 8
  %94 = add i64 %76, 1
  store i64 %94, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %95 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %95, align 1
  %96 = bitcast i8* %73 to i64*
  %97 = load i64, i64* %96, align 8
  %98 = trunc i64 %97 to i32
  %99 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %47, i32 %98)
  %100 = extractvalue { i32, i1 } %99, 0
  %101 = extractvalue { i32, i1 } %99, 1
  br i1 %101, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %100, i32* %t.addr, align 4
  %102 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %103 = load i8*, i8** %102, align 8
  %104 = icmp eq i8* %103, %44
  br i1 %104, label %pass.rewind, label %pass.free

pass.rewind:
  %105 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %46, i64* %105, align 8
  br label %pass.done

pass.free:
  %106 = ptrtoint i8* %44 to i64
  %107 = add i64 %106, %46
  call void @nish_arena_release(i64 %107)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %108 = load i64, i64* %forof.idx, align 8
  %109 = add i64 %108, 1
  store i64 %109, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %110 = load i32, i32* %t.addr, align 4
  %111 = call i8* @nish_str_from_i32(i32 %110)
  call void @nish_print(i8* %111)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Slot", !2, i64 0}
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
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{}
!19 = !{i64 24}
!20 = !{i64 8}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
