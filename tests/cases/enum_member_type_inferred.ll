%struct.Box$em.p1.en$Kind = type { i32 }
%struct.nish_array = type { i64, i64, i8* }

declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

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
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x i32], align 8
  %u.addr = alloca i32, align 4
  %fromCall.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %q.addr = alloca i32, align 4
  %box.addr = alloca %struct.Box$em.p1.en$Kind*, align 8
  %Box$em.p1.en$Kind.obj = alloca %struct.Box$em.p1.en$Kind, align 8
  %r.addr = alloca i32, align 4
  %s.addr = alloca i32, align 4
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [9 x i32], align 8
  %same.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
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
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %65 = bitcast [1 x i32]* %arr.data.2 to i8*
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %65, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %67 = bitcast i8* %65 to i32*
  %68 = getelementptr inbounds i32, i32* %67, i64 0
  store i32 %62, i32* %68, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %69 = call %struct.nish_array* @wrap$em.p1.en$Kind(%struct.nish_array* %arr.hdr.2)
  store %struct.nish_array* %69, %struct.nish_array** %zs.addr, align 8
  %70 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 1
  %74 = load i64, i64* %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = icmp eq i64 %72, %74
  br i1 %75, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %70, i64 4)
  br label %push.store.2

push.store.2:
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = bitcast i8* %77 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %72
  store i32 1, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %80 = add i64 %72, 1
  store i64 %80, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = trunc i64 %80 to i32
  %82 = load i1, i1* %c.addr, align 1
  br i1 %82, label %cond.true.4, label %cond.false.4

cond.true.4:
  %83 = load i32, i32* %a.addr, align 4
  br label %cond.end.4

cond.false.4:
  %84 = load i32, i32* %b.addr, align 4
  br label %cond.end.4

cond.end.4:
  %85 = phi i32 [ %83, %cond.true.4 ], [ %84, %cond.false.4 ]
  %86 = call i32 @id$em.p1.en$Kind(i32 %85)
  store i32 %86, i32* %u.addr, align 4
  %87 = call i32 @array()
  store i32 %87, i32* %fromCall.addr, align 4
  %88 = call i32 @tag$i32(i32 3, i32 1)
  store i32 %88, i32* %p.addr, align 4
  %89 = load i32, i32* %fromCall.addr, align 4
  %90 = call i32 @tag$i32(i32 4, i32 %89)
  store i32 %90, i32* %q.addr, align 4
  %91 = load i32, i32* %a.addr, align 4
  call void @Box$em.p1.en$Kind.constructor(%struct.Box$em.p1.en$Kind* %Box$em.p1.en$Kind.obj, i32 %91)
  store %struct.Box$em.p1.en$Kind* %Box$em.p1.en$Kind.obj, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %92 = load %struct.Box$em.p1.en$Kind*, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %93 = call i32 @Box$em.p1.en$Kind.with(%struct.Box$em.p1.en$Kind* %92, i32 1)
  store i32 %93, i32* %r.addr, align 4
  %94 = load %struct.Box$em.p1.en$Kind*, %struct.Box$em.p1.en$Kind** %box.addr, align 8
  %95 = load i32, i32* %u.addr, align 4
  %96 = call i32 @Box$em.p1.en$Kind.with(%struct.Box$em.p1.en$Kind* %94, i32 %95)
  store i32 %96, i32* %s.addr, align 4
  %97 = load i32, i32* %t.addr, align 4
  %98 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = icmp ult i64 2, %100
  br i1 %101, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 2, i64 %100)
  unreachable

bounds.ok:
  %102 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 2
  %103 = load i8*, i8** %102, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %104 = bitcast i8* %103 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 2
  %106 = load i32, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %107 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 0
  %109 = load i64, i64* %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = icmp ult i64 0, %109
  br i1 %110, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %109)
  unreachable

bounds.ok.1:
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %107, i64 0, i32 2
  %112 = load i8*, i8** %111, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %113 = bitcast i8* %112 to i32*
  %114 = getelementptr inbounds i32, i32* %113, i64 0
  %115 = load i32, i32* %114, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %116 = load %struct.nish_array*, %struct.nish_array** %zs.addr, align 8
  %117 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 0
  %118 = load i64, i64* %117, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %119 = icmp ult i64 1, %118
  br i1 %119, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %118)
  unreachable

bounds.ok.2:
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %116, i64 0, i32 2
  %121 = load i8*, i8** %120, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %122 = bitcast i8* %121 to i32*
  %123 = getelementptr inbounds i32, i32* %122, i64 1
  %124 = load i32, i32* %123, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %125 = load i32, i32* %u.addr, align 4
  %126 = load i32, i32* %p.addr, align 4
  %127 = load i32, i32* %q.addr, align 4
  %128 = load i32, i32* %r.addr, align 4
  %129 = load i32, i32* %s.addr, align 4
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 9, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 9, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %132 = bitcast [9 x i32]* %arr.data.3 to i8*
  %133 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %132, i8** %133, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %134 = bitcast i8* %132 to i32*
  %135 = getelementptr inbounds i32, i32* %134, i64 0
  store i32 %97, i32* %135, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %136 = getelementptr inbounds i32, i32* %134, i64 1
  store i32 %106, i32* %136, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %137 = getelementptr inbounds i32, i32* %134, i64 2
  store i32 %115, i32* %137, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %138 = getelementptr inbounds i32, i32* %134, i64 3
  store i32 %124, i32* %138, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %139 = getelementptr inbounds i32, i32* %134, i64 4
  store i32 %125, i32* %139, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %140 = getelementptr inbounds i32, i32* %134, i64 5
  store i32 %126, i32* %140, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %141 = getelementptr inbounds i32, i32* %134, i64 6
  store i32 %127, i32* %141, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %142 = getelementptr inbounds i32, i32* %134, i64 7
  store i32 %128, i32* %142, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %143 = getelementptr inbounds i32, i32* %134, i64 8
  store i32 %129, i32* %143, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %all.addr, align 8
  store i32 0, i32* %same.addr, align 4
  %144 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %145 = load i64, i64* %forof.idx, align 8
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %144, i64 0, i32 0
  %147 = load i64, i64* %146, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %148 = icmp ult i64 %145, %147
  br i1 %148, label %forof.body, label %forof.end

forof.body:
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %144, i64 0, i32 2
  %150 = load i8*, i8** %149, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %151 = bitcast i8* %150 to i32*
  %152 = getelementptr inbounds i32, i32* %151, i64 %145
  %153 = load i32, i32* %152, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %153, i32* %k.addr, align 4
  %154 = load i32, i32* %same.addr, align 4
  %155 = load i32, i32* %k.addr, align 4
  %156 = icmp eq i32 %155, 1
  br i1 %156, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  br label %cond.end.5

cond.end.5:
  %157 = phi i32 [ 1, %cond.true.5 ], [ 0, %cond.false.5 ]
  %158 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %154, i32 %157)
  %159 = extractvalue { i32, i1 } %158, 0
  %160 = extractvalue { i32, i1 } %158, 1
  br i1 %160, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %159, i32* %same.addr, align 4
  br label %forof.inc

forof.inc:
  %161 = load i64, i64* %forof.idx, align 8
  %162 = add i64 %161, 1
  store i64 %162, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %163 = load i32, i32* %same.addr, align 4
  %164 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %163, i32 10)
  %165 = extractvalue { i32, i1 } %164, 0
  %166 = extractvalue { i32, i1 } %164, 1
  br i1 %166, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %167 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %169 = load i64, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %170 = trunc i64 %169 to i32
  %171 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %165, i32 %170)
  %172 = extractvalue { i32, i1 } %171, 0
  %173 = extractvalue { i32, i1 } %171, 1
  br i1 %173, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %174 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %175 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 0
  %176 = load i64, i64* %175, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %177 = trunc i64 %176 to i32
  %178 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %172, i32 %177)
  %179 = extractvalue { i32, i1 } %178, 0
  %180 = extractvalue { i32, i1 } %178, 1
  br i1 %180, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %179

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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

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
