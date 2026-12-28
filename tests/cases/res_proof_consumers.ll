%struct.Cell = type { i32 }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #4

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

define internal { i1, i32, i32 } @parse(i32 noundef %n) #0 {
entry:
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %n, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 0, i32 %n)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %4, i32* %7, align 4
  br label %cond.end

cond.end:
  %8 = phi %struct.nish_result.i32.i32* [ %nish_result.i32.i32.obj, %cond.true ], [ %nish_result.i32.i32.obj.1, %ovf.ok ]
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i32, i32 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %8, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = insertvalue { i1, i32, i32 } %11, i32 %15, 1
  %17 = insertvalue { i1, i32, i32 } %16, i32 %13, 2
  ret { i1, i32, i32 } %17

ovf.fail:
  call void @nish_panic_overflow(i32 3)
  unreachable
}

define internal noundef align 8 %struct.Cell* @make(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %1 = call i8* @nish_alloc_struct(i64 4)
  %2 = bitcast i8* %1 to %struct.Cell*
  %3 = getelementptr inbounds %struct.Cell, %struct.Cell* %2, i32 0, i32 0
  store i32 1, i32* %3, align 4, !tbaa !4
  br label %cond.end

cond.end:
  %4 = phi %struct.Cell* [ null, %cond.true ], [ %2, %cond.false ]
  ret %struct.Cell* %4
}

define noundef i32 @nish_main() #0 {
entry:
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %q.addr = alloca %struct.nish_result.i32.i32*, align 8
  %total.addr = alloca i32, align 4
  %z.addr = alloca %struct.nish_result.i32.i32*, align 8
  %arr.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x %struct.nish_result.i32.i32*], align 8
  %each.addr = alloca %struct.nish_result.i32.i32*, align 8
  %forof.idx = alloca i64, align 8
  %s.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %p.addr = alloca %struct.Cell*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i32, i32 } @parse(i32 -2)
  %1 = call i8* @nish_alloc_struct(i64 12)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.i32*
  %3 = extractvalue { i1, i32, i32 } %0, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i32, i32 } %0, 1
  %6 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 1
  store i32 %5, i32* %6, align 4
  %7 = extractvalue { i1, i32, i32 } %0, 2
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %2, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  store %struct.nish_result.i32.i32* %2, %struct.nish_result.i32.i32** %r.addr, align 8
  %9 = call { i1, i32, i32 } @parse(i32 3)
  %10 = call i8* @nish_alloc_struct(i64 12)
  %11 = bitcast i8* %10 to %struct.nish_result.i32.i32*
  %12 = extractvalue { i1, i32, i32 } %9, 0
  %13 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %11, i32 0, i32 0
  store i1 %12, i1* %13, align 1
  %14 = extractvalue { i1, i32, i32 } %9, 1
  %15 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %11, i32 0, i32 1
  store i32 %14, i32* %15, align 4
  %16 = extractvalue { i1, i32, i32 } %9, 2
  %17 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %11, i32 0, i32 2
  store i32 %16, i32* %17, align 4
  store %struct.nish_result.i32.i32* %11, %struct.nish_result.i32.i32** %q.addr, align 8
  store i32 0, i32* %total.addr, align 4
  %18 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %total.addr, align 4
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  %23 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  br label %cond.end

cond.false:
  %24 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %q.addr, align 8
  br label %cond.end

cond.end:
  %25 = phi %struct.nish_result.i32.i32* [ %23, %cond.true ], [ %24, %cond.false ]
  store %struct.nish_result.i32.i32* %25, %struct.nish_result.i32.i32** %z.addr, align 8
  %26 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %z.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %26, i32 0, i32 0
  %28 = load i1, i1* %27, align 1
  br i1 %28, label %if.then.1, label %if.end.1

if.then.1:
  %29 = load i32, i32* %total.addr, align 4
  %30 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %z.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %30, i32 0, i32 1
  %32 = load i32, i32* %31, align 4
  %33 = add nsw i32 %29, %32
  store i32 %33, i32* %total.addr, align 4
  br label %if.end.1

if.end.1:
  %34 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %35 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %q.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %37, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %38 = bitcast [2 x %struct.nish_result.i32.i32*]* %arr.data to i8*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %40 = bitcast i8* %38 to %struct.nish_result.i32.i32**
  %41 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %40, i64 0
  store %struct.nish_result.i32.i32* %34, %struct.nish_result.i32.i32** %41, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %42 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %40, i64 1
  store %struct.nish_result.i32.i32* %35, %struct.nish_result.i32.i32** %42, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %arr.addr, align 8
  %43 = load %struct.nish_array*, %struct.nish_array** %arr.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %44 = load i64, i64* %forof.idx, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %47 = icmp ult i64 %44, %46
  br i1 %47, label %forof.body, label %forof.end

forof.body:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %50 = bitcast i8* %49 to %struct.nish_result.i32.i32**
  %51 = getelementptr inbounds %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %50, i64 %44
  %52 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %51, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_result.i32.i32* %52, %struct.nish_result.i32.i32** %each.addr, align 8
  %53 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %each.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %53, i32 0, i32 0
  %55 = load i1, i1* %54, align 1
  %56 = xor i1 %55, true
  %57 = call i1 @llvm.expect.i1(i1 %56, i1 false)
  br i1 %57, label %if.then.2, label %if.end.2

if.then.2:
  %58 = load i32, i32* %total.addr, align 4
  %59 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %each.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %59, i32 0, i32 2
  %61 = load i32, i32* %60, align 4
  %62 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %61)
  %63 = extractvalue { i32, i1 } %62, 0
  %64 = extractvalue { i32, i1 } %62, 1
  br i1 %64, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %63, i32* %total.addr, align 4
  br label %if.end.2

if.end.2:
  br label %forof.inc

forof.inc:
  %65 = load i64, i64* %forof.idx, align 8
  %66 = add i64 %65, 1
  store i64 %66, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %if.end

if.end:
  %67 = call { i1, i32, i32 } @parse(i32 4)
  %68 = extractvalue { i1, i32, i32 } %67, 0
  %69 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %68, i1* %69, align 1
  %70 = extractvalue { i1, i32, i32 } %67, 1
  %71 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %70, i32* %71, align 4
  %72 = extractvalue { i1, i32, i32 } %67, 2
  %73 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %72, i32* %73, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %s.addr, align 8
  %74 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %s.addr, align 8
  %75 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %74, i32 0, i32 0
  %76 = load i1, i1* %75, align 1
  %77 = xor i1 %76, true
  %78 = call i1 @llvm.expect.i1(i1 %77, i1 false)
  br i1 %78, label %if.then.3, label %if.end.3

if.then.3:
  %79 = call { i1, i32, i32 } @parse(i32 -5)
  %80 = extractvalue { i1, i32, i32 } %79, 0
  %81 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %80, i1* %81, align 1
  %82 = extractvalue { i1, i32, i32 } %79, 1
  %83 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %82, i32* %83, align 4
  %84 = extractvalue { i1, i32, i32 } %79, 2
  %85 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %84, i32* %85, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %s.addr, align 8
  %86 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %s.addr, align 8
  %87 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %86, i32 0, i32 0
  %88 = load i1, i1* %87, align 1
  %89 = call i1 @llvm.expect.i1(i1 %88, i1 true)
  br i1 %89, label %if.then.4, label %if.end.4

if.then.4:
  %90 = load i32, i32* %total.addr, align 4
  %91 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %s.addr, align 8
  %92 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %91, i32 0, i32 1
  %93 = load i32, i32* %92, align 4
  %94 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %90, i32 %93)
  %95 = extractvalue { i32, i1 } %94, 0
  %96 = extractvalue { i32, i1 } %94, 1
  br i1 %96, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %95, i32* %total.addr, align 4
  br label %if.end.4

if.end.4:
  br label %if.end.3

if.end.3:
  %97 = call i8* @nish_alloc_struct(i64 4)
  %98 = bitcast i8* %97 to %struct.Cell*
  %99 = getelementptr inbounds %struct.Cell, %struct.Cell* %98, i32 0, i32 0
  store i32 1, i32* %99, align 4, !tbaa !4
  store %struct.Cell* %98, %struct.Cell** %p.addr, align 8
  %100 = load %struct.Cell*, %struct.Cell** %p.addr, align 8
  %101 = icmp ne %struct.Cell* %100, null
  br i1 %101, label %if.then.5, label %if.end.5

if.then.5:
  %102 = load i32, i32* %total.addr, align 4
  %103 = call %struct.Cell* @make(i32 %102)
  store %struct.Cell* %103, %struct.Cell** %p.addr, align 8
  %104 = load %struct.Cell*, %struct.Cell** %p.addr, align 8
  %105 = icmp ne %struct.Cell* %104, null
  br i1 %105, label %if.then.6, label %if.end.6

if.then.6:
  %106 = load i32, i32* %total.addr, align 4
  %107 = load %struct.Cell*, %struct.Cell** %p.addr, align 8
  %108 = getelementptr inbounds %struct.Cell, %struct.Cell* %107, i32 0, i32 0
  %109 = load i32, i32* %108, align 4, !tbaa !4
  %110 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %106, i32 %109)
  %111 = extractvalue { i32, i1 } %110, 0
  %112 = extractvalue { i32, i1 } %110, 1
  br i1 %112, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %111, i32* %total.addr, align 4
  br label %if.end.6

if.end.6:
  br label %if.end.5

if.end.5:
  %113 = load i32, i32* %total.addr, align 4
  %114 = call i8* @nish_str_from_i32(i32 %113)
  call void @nish_print(i8* %114)
  call void @nish_arena_release(i64 %arena.mark)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Cell", !2, i64 0}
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
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
