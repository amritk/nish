%struct.Box$em.p1.en$Kind = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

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

define internal noundef i32 @array() #0 {
entry:
  ret i32 1
}

define noundef i32 @test() #1 {
entry:
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %c.addr = alloca i1, align 1
  %t.addr = alloca i32, align 4
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %m.addr = alloca %struct.nish_array*, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x i32], align 8
  %zs.addr = alloca %struct.nish_array*, align 8
  %u.addr = alloca i32, align 4
  %fromCall.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %q.addr = alloca i32, align 4
  %box.addr = alloca %struct.Box$em.p1.en$Kind*, align 8
  %Box$em.p1.en$Kind.obj = alloca %struct.Box$em.p1.en$Kind, align 8
  %r.addr = alloca i32, align 4
  %s.addr = alloca i32, align 4
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [9 x i32], align 8
  %same.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %0 = call i32 @array()
  store i32 %0, i32* %a.addr, align 4
  %1 = call i32 @array()
  store i32 %1, i32* %b.addr, align 4
  %2 = load i32, i32* %a.addr, align 4
  %3 = icmp eq i32 %2, 1
  store i1 %3, i1* %c.addr, align 1
  %4 = load i1, i1* %c.addr, align 1
  br i1 %4, label %cond.true, label %cond.false

cond.true:
  %5 = load i32, i32* %a.addr, align 4
  br label %cond.end

cond.false:
  %6 = load i32, i32* %b.addr, align 4
  br label %cond.end

cond.end:
  %7 = phi i32 [ %5, %cond.true ], [ %6, %cond.false ]
  store i32 %7, i32* %t.addr, align 4
  %8 = load i1, i1* %c.addr, align 1
  br i1 %8, label %cond.true.1, label %cond.false.1

cond.true.1:
  %9 = load i1, i1* %c.addr, align 1
  br i1 %9, label %cond.true.2, label %cond.false.2

cond.true.2:
  %10 = load i32, i32* %b.addr, align 4
  br label %cond.end.2

cond.false.2:
  %11 = load i32, i32* %a.addr, align 4
  br label %cond.end.2

cond.end.2:
  %12 = phi i32 [ %10, %cond.true.2 ], [ %11, %cond.false.2 ]
  br label %cond.end.1

cond.false.1:
  %13 = load i32, i32* %a.addr, align 4
  br label %cond.end.1

cond.end.1:
  %14 = phi i32 [ %12, %cond.end.2 ], [ %13, %cond.false.1 ]
  store i32 %14, i32* %t.addr, align 4
  %15 = load i32, i32* %a.addr, align 4
  %16 = load i32, i32* %t.addr, align 4
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast [2 x i32]* %arr.data to i8*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %19, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %21 = bitcast i8* %19 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 0
  store i32 %15, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = getelementptr inbounds i32, i32* %21, i64 1
  store i32 %16, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 1
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = icmp eq i64 %26, %28
  br i1 %29, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %24, i64 4)
  br label %push.store

push.store:
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %32 = bitcast i8* %31 to i32*
  %33 = getelementptr inbounds i32, i32* %32, i64 %26
  store i32 1, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %34 = add i64 %26, 1
  store i64 %34, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = trunc i64 %34 to i32
  %36 = load i1, i1* %c.addr, align 1
  br i1 %36, label %cond.true.3, label %cond.false.3

cond.true.3:
  %37 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  br label %cond.end.3

cond.false.3:
  br label %cond.end.3

cond.end.3:
  %38 = phi %struct.nish_array* [ %37, %cond.true.3 ], [ null, %cond.false.3 ]
  store %struct.nish_array* %38, %struct.nish_array** %m.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %m.addr, align 8
  %40 = icmp ne %struct.nish_array* %39, null
  br i1 %40, label %nullish.end, label %nullish.default

nullish.default:
  %41 = load i32, i32* %a.addr, align 4
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %44 = bitcast [1 x i32]* %arr.data.1 to i8*
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %44, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %46 = bitcast i8* %44 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 0
  store i32 %41, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  br label %nullish.end

nullish.end:
  %48 = phi %struct.nish_array* [ %39, %cond.end.3 ], [ %arr.hdr.1, %nullish.default ]
  store %struct.nish_array* %48, %struct.nish_array** %ys.addr, align 8
  %49 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %50 = load i32, i32* %t.addr, align 4
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 1
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = icmp eq i64 %52, %54
  br i1 %55, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %49, i64 4)
  br label %push.store.1

push.store.1:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %49, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %57 to i32*
  %59 = getelementptr inbounds i32, i32* %58, i64 %52
  store i32 %50, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = add i64 %52, 1
  store i64 %60, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = trunc i64 %60 to i32
  %62 = load i32, i32* %a.addr, align 4
  %63 = call i8* @nish_alloc_struct(i64 24)
  %64 = bitcast i8* %63 to %struct.nish_array*
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 0
  store i64 1, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 1
  store i64 1, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %67 = call i8* @nish_alloc_struct(i64 4)
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 2
  store i8* %67, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %69 = bitcast i8* %67 to i32*
  %70 = getelementptr inbounds i32, i32* %69, i64 0
  store i32 %62, i32* %70, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %71 = call %struct.nish_array* @wrap$em.p1.en$Kind(%struct.nish_array* %64)
  store %struct.nish_array* %71, %struct.nish_array** %zs.addr, align 8
  %72 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 0
  %74 = load i64, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 1
  %76 = load i64, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %77 = icmp eq i64 %74, %76
  br i1 %77, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %72, i64 4)
  br label %push.store.2

push.store.2:
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %72, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %80 = bitcast i8* %79 to i32*
  %81 = getelementptr inbounds i32, i32* %80, i64 %74
  store i32 1, i32* %81, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %82 = add i64 %74, 1
  store i64 %82, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = trunc i64 %82 to i32
  %84 = load i1, i1* %c.addr, align 1
  br i1 %84, label %cond.true.4, label %cond.false.4

cond.true.4:
  %85 = load i32, i32* %a.addr, align 4
  br label %cond.end.4

cond.false.4:
  %86 = load i32, i32* %b.addr, align 4
  br label %cond.end.4

cond.end.4:
  %87 = phi i32 [ %85, %cond.true.4 ], [ %86, %cond.false.4 ]
  %88 = call i32 @id$em.p1.en$Kind(i32 %87)
  store i32 %88, i32* %u.addr, align 4
  %89 = call i32 @array()
  store i32 %89, i32* %fromCall.addr, align 4
  %90 = call i32 @tag$i32(i32 3, i32 1)
  store i32 %90, i32* %p.addr, align 4
  %91 = load i32, i32* %fromCall.addr, align 4
  %92 = call i32 @tag$i32(i32 4, i32 %91)
  store i32 %92, i32* %q.addr, align 4
  %93 = load i32, i32* %a.addr, align 4
  call void @Box$em.p1.en$Kind.constructor(%struct.Box$em.p1.en$Kind* %Box$em.p1.en$Kind.obj, i32 %93)
  store %struct.Box$em.p1.en$Kind* %Box$em.p1.en$Kind.obj, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %94 = load %struct.Box$em.p1.en$Kind*, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %95 = call i32 @Box$em.p1.en$Kind.with(%struct.Box$em.p1.en$Kind* %94, i32 1)
  store i32 %95, i32* %r.addr, align 4
  %96 = load %struct.Box$em.p1.en$Kind*, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %97 = load i32, i32* %u.addr, align 4
  %98 = call i32 @Box$em.p1.en$Kind.with(%struct.Box$em.p1.en$Kind* %96, i32 %97)
  store i32 %98, i32* %s.addr, align 4
  %99 = load i32, i32* %t.addr, align 4
  %100 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 0
  %102 = load i64, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %103 = icmp ult i64 2, %102
  br i1 %103, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 2, i64 %102)
  unreachable

bounds.ok:
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %100, i64 0, i32 2
  %105 = load i8*, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %106 = bitcast i8* %105 to i32*
  %107 = getelementptr inbounds i32, i32* %106, i64 2
  %108 = load i32, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %109 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 0
  %111 = load i64, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = icmp ult i64 0, %111
  br i1 %112, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %111)
  unreachable

bounds.ok.1:
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %109, i64 0, i32 2
  %114 = load i8*, i8** %113, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %115 = bitcast i8* %114 to i32*
  %116 = getelementptr inbounds i32, i32* %115, i64 0
  %117 = load i32, i32* %116, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %118 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = icmp ult i64 1, %120
  br i1 %121, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %120)
  unreachable

bounds.ok.2:
  %122 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %123 = load i8*, i8** %122, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %124 = bitcast i8* %123 to i32*
  %125 = getelementptr inbounds i32, i32* %124, i64 1
  %126 = load i32, i32* %125, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %127 = load i32, i32* %u.addr, align 4
  %128 = load i32, i32* %p.addr, align 4
  %129 = load i32, i32* %q.addr, align 4
  %130 = load i32, i32* %r.addr, align 4
  %131 = load i32, i32* %s.addr, align 4
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 9, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 9, i64* %133, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %134 = bitcast [9 x i32]* %arr.data.2 to i8*
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %134, i8** %135, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %136 = bitcast i8* %134 to i32*
  %137 = getelementptr inbounds i32, i32* %136, i64 0
  store i32 %99, i32* %137, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %138 = getelementptr inbounds i32, i32* %136, i64 1
  store i32 %108, i32* %138, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %139 = getelementptr inbounds i32, i32* %136, i64 2
  store i32 %117, i32* %139, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %140 = getelementptr inbounds i32, i32* %136, i64 3
  store i32 %126, i32* %140, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %141 = getelementptr inbounds i32, i32* %136, i64 4
  store i32 %127, i32* %141, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %142 = getelementptr inbounds i32, i32* %136, i64 5
  store i32 %128, i32* %142, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %143 = getelementptr inbounds i32, i32* %136, i64 6
  store i32 %129, i32* %143, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %144 = getelementptr inbounds i32, i32* %136, i64 7
  store i32 %130, i32* %144, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %145 = getelementptr inbounds i32, i32* %136, i64 8
  store i32 %131, i32* %145, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %all.addr, align 8
  store i32 0, i32* %same.addr, align 4
  %146 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %147 = load i64, i64* %forof.idx, align 8
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 0
  %149 = load i64, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %150 = icmp ult i64 %147, %149
  br i1 %150, label %forof.body, label %forof.end

forof.body:
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 2
  %152 = load i8*, i8** %151, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %153 = bitcast i8* %152 to i32*
  %154 = getelementptr inbounds i32, i32* %153, i64 %147
  %155 = load i32, i32* %154, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %155, i32* %k.addr, align 4
  %156 = load i32, i32* %same.addr, align 4
  %157 = load i32, i32* %k.addr, align 4
  %158 = icmp eq i32 %157, 1
  br i1 %158, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  br label %cond.end.5

cond.end.5:
  %159 = phi i32 [ 1, %cond.true.5 ], [ 0, %cond.false.5 ]
  %160 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %156, i32 %159)
  %161 = extractvalue { i32, i1 } %160, 0
  %162 = extractvalue { i32, i1 } %160, 1
  br i1 %162, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %161, i32* %same.addr, align 4
  br label %forof.inc

forof.inc:
  %163 = load i64, i64* %forof.idx, align 8
  %164 = add i64 %163, 1
  store i64 %164, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %165 = load i32, i32* %same.addr, align 4
  %166 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %165, i32 10)
  %167 = extractvalue { i32, i1 } %166, 0
  %168 = extractvalue { i32, i1 } %166, 1
  br i1 %168, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %169 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %170 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %169, i64 0, i32 0
  %171 = load i64, i64* %170, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %172 = trunc i64 %171 to i32
  %173 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %167, i32 %172)
  %174 = extractvalue { i32, i1 } %173, 0
  %175 = extractvalue { i32, i1 } %173, 1
  br i1 %175, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %176 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %177 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %176, i64 0, i32 0
  %178 = load i64, i64* %177, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %179 = trunc i64 %178 to i32
  %180 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %174, i32 %179)
  %181 = extractvalue { i32, i1 } %180, 0
  %182 = extractvalue { i32, i1 } %180, 1
  br i1 %182, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  ret i32 %181

ovf.fail:
  %ovf.op = phi i32 [ 0, %cond.end.5 ], [ 2, %forof.end ], [ 0, %ovf.ok.1 ], [ 0, %ovf.ok.2 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @Box$em.p1.en$Kind.constructor(%struct.Box$em.p1.en$Kind* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %v) #2 {
entry:
  %0 = getelementptr inbounds %struct.Box$em.p1.en$Kind, %struct.Box$em.p1.en$Kind* %this, i32 0, i32 0
  store i32 %v, i32* %0, align 4, !tbaa !17
  ret void
}

define internal noundef i32 @Box$em.p1.en$Kind.with(%struct.Box$em.p1.en$Kind* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, i32 noundef %x) #0 {
entry:
  ret i32 %x
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @wrap$em.p1.en$Kind(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) %xs) #0 {
entry:
  ret %struct.nish_array* %xs
}

define internal noundef i32 @id$em.p1.en$Kind(i32 noundef %x) #0 {
entry:
  ret i32 %x
}

define internal noundef i32 @tag$i32(i32 noundef %x, i32 noundef %k) #0 {
entry:
  ret i32 %k
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"i32", !6, i64 0}
!16 = !{!"Box$em.p1.en$Kind", !15, i64 0}
!17 = !{!16, !15, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
