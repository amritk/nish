%struct.Kept = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"package.json\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"chain \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"ring \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"ring, stored \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"swap \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"swap, stored \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal noundef i32 @chain(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %f.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %c.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %d.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %f.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %27, i64 8)
  br label %push.store

push.store:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %31
  store i8* %29, i8** %38, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %40 = trunc i64 %39 to i32
  %41 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %42 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %45 = icmp ult i64 0, %44
  br i1 %45, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %44)
  unreachable

bounds.ok:
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %48 = bitcast i8* %47 to i8**
  %49 = getelementptr inbounds i8*, i8** %48, i64 0
  %50 = load i8*, i8** %49, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 1
  %54 = load i64, i64* %53, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %55 = icmp eq i64 %52, %54
  br i1 %55, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %41, i64 8)
  br label %push.store.1

push.store.1:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %58 = bitcast i8* %57 to i8**
  %59 = getelementptr inbounds i8*, i8** %58, i64 %52
  store i8* %50, i8** %59, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %60 = add i64 %52, 1
  store i64 %60, i64* %51, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %61 = trunc i64 %60 to i32
  %62 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %63 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %66 = icmp ult i64 0, %65
  br i1 %66, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %65)
  unreachable

bounds.ok.1:
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %69 = bitcast i8* %68 to i8**
  %70 = getelementptr inbounds i8*, i8** %69, i64 0
  %71 = load i8*, i8** %70, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 1
  %75 = load i64, i64* %74, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %76 = icmp eq i64 %73, %75
  br i1 %76, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %62, i64 8)
  br label %push.store.2

push.store.2:
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %62, i64 0, i32 2
  %78 = load i8*, i8** %77, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %79 = bitcast i8* %78 to i8**
  %80 = getelementptr inbounds i8*, i8** %79, i64 %73
  store i8* %71, i8** %80, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %81 = add i64 %73, 1
  store i64 %81, i64* %72, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %82 = trunc i64 %81 to i32
  %83 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %84 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %87 = icmp ult i64 0, %86
  br i1 %87, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %86)
  unreachable

bounds.ok.2:
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %90 = bitcast i8* %89 to i8**
  %91 = getelementptr inbounds i8*, i8** %90, i64 0
  %92 = load i8*, i8** %91, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 0
  %94 = load i64, i64* %93, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 1
  %96 = load i64, i64* %95, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %97 = icmp eq i64 %94, %96
  br i1 %97, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %83, i64 8)
  br label %push.store.3

push.store.3:
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %83, i64 0, i32 2
  %99 = load i8*, i8** %98, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %100 = bitcast i8* %99 to i8**
  %101 = getelementptr inbounds i8*, i8** %100, i64 %94
  store i8* %92, i8** %101, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %102 = add i64 %94, 1
  store i64 %102, i64* %93, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %103 = trunc i64 %102 to i32
  %104 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %105 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 0
  %107 = load i64, i64* %106, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %108 = icmp ult i64 0, %107
  br i1 %108, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %107)
  unreachable

bounds.ok.3:
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %105, i64 0, i32 2
  %110 = load i8*, i8** %109, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %111 = bitcast i8* %110 to i8**
  %112 = getelementptr inbounds i8*, i8** %111, i64 0
  %113 = load i8*, i8** %112, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 0
  %115 = load i64, i64* %114, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 1
  %117 = load i64, i64* %116, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %118 = icmp eq i64 %115, %117
  br i1 %118, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %104, i64 8)
  br label %push.store.4

push.store.4:
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 2
  %120 = load i8*, i8** %119, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %121 = bitcast i8* %120 to i8**
  %122 = getelementptr inbounds i8*, i8** %121, i64 %115
  store i8* %113, i8** %122, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %123 = add i64 %115, 1
  store i64 %123, i64* %114, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %124 = trunc i64 %123 to i32
  %125 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  %126 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %129 = icmp ult i64 0, %128
  br i1 %129, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %128)
  unreachable

bounds.ok.4:
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 2
  %131 = load i8*, i8** %130, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %132 = bitcast i8* %131 to i8**
  %133 = getelementptr inbounds i8*, i8** %132, i64 0
  %134 = load i8*, i8** %133, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 0
  %136 = load i64, i64* %135, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 1
  %138 = load i64, i64* %137, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %139 = icmp eq i64 %136, %138
  br i1 %139, label %push.grow.5, label %push.store.5

push.grow.5:
  call void @nish_array_grow(%struct.nish_array* %125, i64 8)
  br label %push.store.5

push.store.5:
  %140 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %125, i64 0, i32 2
  %141 = load i8*, i8** %140, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %142 = bitcast i8* %141 to i8**
  %143 = getelementptr inbounds i8*, i8** %142, i64 %136
  store i8* %134, i8** %143, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %144 = add i64 %136, 1
  store i64 %144, i64* %135, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %145 = trunc i64 %144 to i32
  %146 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 0
  %148 = load i64, i64* %147, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %149 = icmp ult i64 0, %148
  br i1 %149, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 0, i64 %148)
  unreachable

bounds.ok.5:
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %146, i64 0, i32 2
  %151 = load i8*, i8** %150, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %152 = bitcast i8* %151 to i8**
  %153 = getelementptr inbounds i8*, i8** %152, i64 0
  %154 = load i8*, i8** %153, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %155 = bitcast i8* %154 to i64*
  %156 = load i64, i64* %155, align 8
  %157 = trunc i64 %156 to i32
  %158 = icmp sgt i32 %157, 0
  br i1 %158, label %cond.true, label %cond.false

cond.true:
  %159 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  %160 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %159, i64 0, i32 0
  %161 = load i64, i64* %160, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %162 = trunc i64 %161 to i32
  br label %cond.end

cond.false:
  %163 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %164 = load i8*, i8** %163, align 8, !tbaa !4
  %165 = bitcast i8* %164 to i64*
  %166 = load i64, i64* %165, align 8
  %167 = trunc i64 %166 to i32
  br label %cond.end

cond.end:
  %168 = phi i32 [ %162, %cond.true ], [ %167, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %168
}

define internal noundef nonnull align 8 i8* @chainOut(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %f.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %5

if.end:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %b.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %c.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %d.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 0, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 0, i64* %22, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* null, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %f.addr, align 8
  %24 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %26 = load i8*, i8** %25, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 1
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %31 = icmp eq i64 %28, %30
  br i1 %31, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %24, i64 8)
  br label %push.store

push.store:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %28
  store i8* %26, i8** %35, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %36 = add i64 %28, 1
  store i64 %36, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %37 = trunc i64 %36 to i32
  %38 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %42 = icmp ult i64 0, %41
  br i1 %42, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %41)
  unreachable

bounds.ok:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %45 = bitcast i8* %44 to i8**
  %46 = getelementptr inbounds i8*, i8** %45, i64 0
  %47 = load i8*, i8** %46, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %38, i64 8)
  br label %push.store.1

push.store.1:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %55 = bitcast i8* %54 to i8**
  %56 = getelementptr inbounds i8*, i8** %55, i64 %49
  store i8* %47, i8** %56, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %57 = add i64 %49, 1
  store i64 %57, i64* %48, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %58 = trunc i64 %57 to i32
  %59 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %60 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 0
  %62 = load i64, i64* %61, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %63 = icmp ult i64 0, %62
  br i1 %63, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %62)
  unreachable

bounds.ok.1:
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %60, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %66 = bitcast i8* %65 to i8**
  %67 = getelementptr inbounds i8*, i8** %66, i64 0
  %68 = load i8*, i8** %67, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 1
  %72 = load i64, i64* %71, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %73 = icmp eq i64 %70, %72
  br i1 %73, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %59, i64 8)
  br label %push.store.2

push.store.2:
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %59, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %76 = bitcast i8* %75 to i8**
  %77 = getelementptr inbounds i8*, i8** %76, i64 %70
  store i8* %68, i8** %77, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %78 = add i64 %70, 1
  store i64 %78, i64* %69, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %79 = trunc i64 %78 to i32
  %80 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %81 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %84 = icmp ult i64 0, %83
  br i1 %84, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %83)
  unreachable

bounds.ok.2:
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %81, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %87 = bitcast i8* %86 to i8**
  %88 = getelementptr inbounds i8*, i8** %87, i64 0
  %89 = load i8*, i8** %88, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 0
  %91 = load i64, i64* %90, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 1
  %93 = load i64, i64* %92, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %94 = icmp eq i64 %91, %93
  br i1 %94, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %80, i64 8)
  br label %push.store.3

push.store.3:
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 2
  %96 = load i8*, i8** %95, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %97 = bitcast i8* %96 to i8**
  %98 = getelementptr inbounds i8*, i8** %97, i64 %91
  store i8* %89, i8** %98, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %99 = add i64 %91, 1
  store i64 %99, i64* %90, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %100 = trunc i64 %99 to i32
  %101 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %102, i64 0, i32 0
  %104 = load i64, i64* %103, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %105 = icmp ult i64 0, %104
  br i1 %105, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 0, i64 %104)
  unreachable

bounds.ok.3:
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %102, i64 0, i32 2
  %107 = load i8*, i8** %106, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %108 = bitcast i8* %107 to i8**
  %109 = getelementptr inbounds i8*, i8** %108, i64 0
  %110 = load i8*, i8** %109, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 0
  %112 = load i64, i64* %111, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 1
  %114 = load i64, i64* %113, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %115 = icmp eq i64 %112, %114
  br i1 %115, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %101, i64 8)
  br label %push.store.4

push.store.4:
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %101, i64 0, i32 2
  %117 = load i8*, i8** %116, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %118 = bitcast i8* %117 to i8**
  %119 = getelementptr inbounds i8*, i8** %118, i64 %112
  store i8* %110, i8** %119, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %120 = add i64 %112, 1
  store i64 %120, i64* %111, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %121 = trunc i64 %120 to i32
  %122 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  %123 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 0
  %125 = load i64, i64* %124, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %126 = icmp ult i64 0, %125
  br i1 %126, label %bounds.ok.4, label %bounds.fail.4

bounds.fail.4:
  call void @nish_panic_index(i64 0, i64 %125)
  unreachable

bounds.ok.4:
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %123, i64 0, i32 2
  %128 = load i8*, i8** %127, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %129 = bitcast i8* %128 to i8**
  %130 = getelementptr inbounds i8*, i8** %129, i64 0
  %131 = load i8*, i8** %130, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 0
  %133 = load i64, i64* %132, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 1
  %135 = load i64, i64* %134, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %136 = icmp eq i64 %133, %135
  br i1 %136, label %push.grow.5, label %push.store.5

push.grow.5:
  call void @nish_array_grow(%struct.nish_array* %122, i64 8)
  br label %push.store.5

push.store.5:
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %122, i64 0, i32 2
  %138 = load i8*, i8** %137, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %139 = bitcast i8* %138 to i8**
  %140 = getelementptr inbounds i8*, i8** %139, i64 %133
  store i8* %131, i8** %140, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %141 = add i64 %133, 1
  store i64 %141, i64* %132, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %142 = trunc i64 %141 to i32
  %143 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  %144 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %145 = load i64, i64* %144, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %146 = icmp ult i64 0, %145
  br i1 %146, label %bounds.ok.5, label %bounds.fail.5

bounds.fail.5:
  call void @nish_panic_index(i64 0, i64 %145)
  unreachable

bounds.ok.5:
  %147 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %148 = load i8*, i8** %147, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %149 = bitcast i8* %148 to i8**
  %150 = getelementptr inbounds i8*, i8** %149, i64 0
  %151 = load i8*, i8** %150, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %151
}

define internal noundef i32 @ring(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %b.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %15, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %25 = bitcast i8* %24 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 %19
  store i8* %17, i8** %26, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = trunc i64 %27 to i32
  %29 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %30 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %33 = icmp ult i64 0, %32
  br i1 %33, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %32)
  unreachable

bounds.ok:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 0
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %43 = icmp eq i64 %40, %42
  br i1 %43, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %29, i64 8)
  br label %push.store.1

push.store.1:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %46 = bitcast i8* %45 to i8**
  %47 = getelementptr inbounds i8*, i8** %46, i64 %40
  store i8* %38, i8** %47, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %48 = add i64 %40, 1
  store i64 %48, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %49 = trunc i64 %48 to i32
  %50 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %54 = icmp ult i64 0, %53
  br i1 %54, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %53)
  unreachable

bounds.ok.1:
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %57 = bitcast i8* %56 to i8**
  %58 = getelementptr inbounds i8*, i8** %57, i64 0
  %59 = load i8*, i8** %58, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 1
  %63 = load i64, i64* %62, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %64 = icmp eq i64 %61, %63
  br i1 %64, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %50, i64 8)
  br label %push.store.2

push.store.2:
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %50, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %67 = bitcast i8* %66 to i8**
  %68 = getelementptr inbounds i8*, i8** %67, i64 %61
  store i8* %59, i8** %68, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %69 = add i64 %61, 1
  store i64 %69, i64* %60, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %70 = trunc i64 %69 to i32
  %71 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 0
  %73 = load i64, i64* %72, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %74 = icmp ult i64 1, %73
  br i1 %74, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %73)
  unreachable

bounds.ok.2:
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %71, i64 0, i32 2
  %76 = load i8*, i8** %75, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %77 = bitcast i8* %76 to i8**
  %78 = getelementptr inbounds i8*, i8** %77, i64 1
  %79 = load i8*, i8** %78, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %80 = bitcast i8* %79 to i64*
  %81 = load i64, i64* %80, align 8
  %82 = trunc i64 %81 to i32
  %83 = icmp sgt i32 %82, 0
  br i1 %83, label %cond.true, label %cond.false

cond.true:
  %84 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %84, i64 0, i32 0
  %86 = load i64, i64* %85, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %87 = trunc i64 %86 to i32
  br label %cond.end

cond.false:
  %88 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %88, i64 0, i32 0
  %90 = load i64, i64* %89, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %91 = trunc i64 %90 to i32
  br label %cond.end

cond.end:
  %92 = phi i32 [ %87, %cond.true ], [ %91, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %92
}

define internal noundef nonnull align 8 i8* @ringOut(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %5

if.end:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %b.addr, align 8
  %12 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 1
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %19 = icmp eq i64 %16, %18
  br i1 %19, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %12, i64 8)
  br label %push.store

push.store:
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %12, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i8**
  %23 = getelementptr inbounds i8*, i8** %22, i64 %16
  store i8* %14, i8** %23, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %24 = add i64 %16, 1
  store i64 %24, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  %26 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = icmp ult i64 0, %29
  br i1 %30, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %29)
  unreachable

bounds.ok:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 0
  %35 = load i8*, i8** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  %39 = load i64, i64* %38, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %40 = icmp eq i64 %37, %39
  br i1 %40, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %26, i64 8)
  br label %push.store.1

push.store.1:
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %43 = bitcast i8* %42 to i8**
  %44 = getelementptr inbounds i8*, i8** %43, i64 %37
  store i8* %35, i8** %44, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %45 = add i64 %37, 1
  store i64 %45, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %46 = trunc i64 %45 to i32
  %47 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %48 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %51 = icmp ult i64 0, %50
  br i1 %51, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %50)
  unreachable

bounds.ok.1:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %54 = bitcast i8* %53 to i8**
  %55 = getelementptr inbounds i8*, i8** %54, i64 0
  %56 = load i8*, i8** %55, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 1
  %60 = load i64, i64* %59, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %61 = icmp eq i64 %58, %60
  br i1 %61, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %47, i64 8)
  br label %push.store.2

push.store.2:
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %47, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %64 = bitcast i8* %63 to i8**
  %65 = getelementptr inbounds i8*, i8** %64, i64 %58
  store i8* %56, i8** %65, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %66 = add i64 %58, 1
  store i64 %66, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %67 = trunc i64 %66 to i32
  %68 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %71 = icmp ult i64 0, %70
  br i1 %71, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %70)
  unreachable

bounds.ok.2:
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %74 = bitcast i8* %73 to i8**
  %75 = getelementptr inbounds i8*, i8** %74, i64 0
  %76 = load i8*, i8** %75, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %76
}

define internal noundef i32 @ringSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %b.addr, align 8
  %10 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 1
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = icmp eq i64 %14, %16
  br i1 %17, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %10, i64 8)
  br label %push.store

push.store:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %10, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 %14
  store i8* %12, i8** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %22 = add i64 %14, 1
  store i64 %22, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %23 = trunc i64 %22 to i32
  %24 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %25 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = icmp ult i64 0, %27
  br i1 %28, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %27)
  unreachable

bounds.ok:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %31 = bitcast i8* %30 to i8**
  %32 = getelementptr inbounds i8*, i8** %31, i64 0
  %33 = load i8*, i8** %32, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %24, i64 8)
  br label %push.store.1

push.store.1:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %35
  store i8* %33, i8** %42, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %49 = icmp ult i64 0, %48
  br i1 %49, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %48)
  unreachable

bounds.ok.1:
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %52 = bitcast i8* %51 to i8**
  %53 = getelementptr inbounds i8*, i8** %52, i64 0
  %54 = load i8*, i8** %53, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  %58 = load i64, i64* %57, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %59 = icmp eq i64 %56, %58
  br i1 %59, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %45, i64 8)
  br label %push.store.2

push.store.2:
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %62 = bitcast i8* %61 to i8**
  %63 = getelementptr inbounds i8*, i8** %62, i64 %56
  store i8* %54, i8** %63, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %64 = add i64 %56, 1
  store i64 %64, i64* %55, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %65 = trunc i64 %64 to i32
  %66 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 0
  %68 = load i64, i64* %67, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %69 = icmp ult i64 0, %68
  br i1 %69, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 0, i64 %68)
  unreachable

bounds.ok.2:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %72 = bitcast i8* %71 to i8**
  %73 = getelementptr inbounds i8*, i8** %72, i64 0
  %74 = load i8*, i8** %73, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %75 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %74, i8** %75, align 8, !tbaa !4
  %76 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %76, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %79 = trunc i64 %78 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %79
}

define internal noundef i32 @swap(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8

if.end:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  store i8* %13, i8** %s.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %15 = load i8*, i8** %s.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %19 = load i64, i64* %18, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %20 = icmp eq i64 %17, %19
  br i1 %20, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %23 = bitcast i8* %22 to i8**
  %24 = getelementptr inbounds i8*, i8** %23, i64 %17
  store i8* %15, i8** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %25 = add i64 %17, 1
  store i64 %25, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = trunc i64 %25 to i32
  %27 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %30 = icmp ult i64 0, %29
  br i1 %30, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %29)
  unreachable

bounds.ok:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 0
  %35 = load i8*, i8** %34, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %35, i8** %s.addr, align 8
  %36 = load i8*, i8** %s.addr, align 8
  %37 = bitcast i8* %36 to i64*
  %38 = load i64, i64* %37, align 8
  %39 = trunc i64 %38 to i32
  %40 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %43 = trunc i64 %42 to i32
  %44 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %43)
  %45 = extractvalue { i32, i1 } %44, 0
  %46 = extractvalue { i32, i1 } %44, 1
  br i1 %46, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %45

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 i8* @swapOut(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  %5 = load i8*, i8** %4, align 8, !tbaa !4
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %5

if.end:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  store i8* %10, i8** %s.addr, align 8
  %11 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %12 = load i8*, i8** %s.addr, align 8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %17 = icmp eq i64 %14, %16
  br i1 %17, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %11, i64 8)
  br label %push.store

push.store:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 %14
  store i8* %12, i8** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %22 = add i64 %14, 1
  store i64 %22, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %23 = trunc i64 %22 to i32
  %24 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = icmp ult i64 0, %26
  br i1 %27, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %26)
  unreachable

bounds.ok:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %30 = bitcast i8* %29 to i8**
  %31 = getelementptr inbounds i8*, i8** %30, i64 0
  %32 = load i8*, i8** %31, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %32, i8** %s.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %36 = bitcast i8* %35 to i8**
  %37 = getelementptr inbounds i8*, i8** %36, i64 0
  %38 = load i8*, i8** %37, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  call void @nish_arena_release(i64 %arena.mark)
  ret i8* %38
}

define internal noundef i32 @swapSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %s.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  store i8* %8, i8** %s.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %10 = load i8*, i8** %s.addr, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 1
  %14 = load i64, i64* %13, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %15 = icmp eq i64 %12, %14
  br i1 %15, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %9, i64 8)
  br label %push.store

push.store:
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %18 = bitcast i8* %17 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 %12
  store i8* %10, i8** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %20 = add i64 %12, 1
  store i64 %20, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %21 = trunc i64 %20 to i32
  %22 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = icmp ult i64 0, %24
  br i1 %25, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %24)
  unreachable

bounds.ok:
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %28 = bitcast i8* %27 to i8**
  %29 = getelementptr inbounds i8*, i8** %28, i64 0
  %30 = load i8*, i8** %29, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %30, i8** %s.addr, align 8
  %31 = load i8*, i8** %s.addr, align 8
  %32 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %31, i8** %32, align 8, !tbaa !4
  %33 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = trunc i64 %35 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %36
}

define internal noundef i32 @byChain(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @chain(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byChainOut(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @chainOut(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @byRing(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @ring(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @byRingOut(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @ringOut(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @byRingSave(%struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @ringSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @bySwap(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @swap(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @bySwapOut(%struct.Kept* noundef nonnull readonly align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @swapOut(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  ret i8* %10
}

define internal noundef i32 @bySwapSave(%struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @swapSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @churn(i32 noundef %n) #0 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %junk.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [58 x i8] }* @.str.1 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef i32 @once(i1 noundef zeroext %show) #0 {
entry:
  %k.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %saved.addr = alloca %struct.Kept*, align 8
  %Kept.obj.1 = alloca %struct.Kept, align 8
  %swapped.addr = alloca %struct.Kept*, align 8
  %Kept.obj.2 = alloca %struct.Kept, align 8
  %out.addr = alloca i8*, align 8
  %round.addr = alloca i8*, align 8
  %turned.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %want.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %0, align 8, !tbaa !4
  store %struct.Kept* %Kept.obj, %struct.Kept** %k.addr, align 8
  %1 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.1, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %1, align 8, !tbaa !4
  store %struct.Kept* %Kept.obj.1, %struct.Kept** %saved.addr, align 8
  %2 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.2, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %2, align 8, !tbaa !4
  store %struct.Kept* %Kept.obj.2, %struct.Kept** %swapped.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %out.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %round.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i8** %turned.addr, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 2
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load i32, i32* %n.addr, align 4
  %6 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %7 = call i32 @byChain(%struct.Kept* %6)
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %5, i32 %7)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %9, i32* %n.addr, align 4
  %11 = load i32, i32* %n.addr, align 4
  %12 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %13 = call i32 @byRing(%struct.Kept* %12)
  %14 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %11, i32 %13)
  %15 = extractvalue { i32, i1 } %14, 0
  %16 = extractvalue { i32, i1 } %14, 1
  br i1 %16, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %15, i32* %n.addr, align 4
  %17 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @byChainOut(%struct.Kept* %17)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  store i8* %20, i8** %out.addr, align 8
  %21 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %22 = call i8* @byRingOut(%struct.Kept* %21)
  store i8* %22, i8** %round.addr, align 8
  %23 = load i32, i32* %n.addr, align 4
  %24 = load %struct.Kept*, %struct.Kept** %saved.addr, align 8
  %25 = call i32 @byRingSave(%struct.Kept* %24)
  %26 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %23, i32 %25)
  %27 = extractvalue { i32, i1 } %26, 0
  %28 = extractvalue { i32, i1 } %26, 1
  br i1 %28, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %27, i32* %n.addr, align 4
  %29 = load i32, i32* %n.addr, align 4
  %30 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %31 = call i32 @bySwap(%struct.Kept* %30)
  %32 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %29, i32 %31)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %33, i32* %n.addr, align 4
  %35 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %36 = call i8* @bySwapOut(%struct.Kept* %35)
  store i8* %36, i8** %turned.addr, align 8
  %37 = load i32, i32* %n.addr, align 4
  %38 = load %struct.Kept*, %struct.Kept** %swapped.addr, align 8
  %39 = call i32 @bySwapSave(%struct.Kept* %38)
  %40 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %37, i32 %39)
  %41 = extractvalue { i32, i1 } %40, 0
  %42 = extractvalue { i32, i1 } %40, 1
  br i1 %42, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %41, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %43 = load i32, i32* %i.addr, align 4
  %44 = add nsw i32 %43, 1
  store i32 %44, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %45 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
  %46 = load i8*, i8** %read.out, align 8
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_result.str.i32*
  %49 = icmp eq i32 %45, 0
  %50 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 1
  store i8* %46, i8** %51, align 8
  %52 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 2
  store i32 %45, i32* %52, align 4
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 0
  %54 = load i1, i1* %53, align 1
  br i1 %54, label %res.ok, label %res.alt

res.ok:
  %55 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 1
  %56 = load i8*, i8** %55, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %57 = phi i8* [ %56, %res.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %res.alt ]
  store i8* %57, i8** %want.addr, align 8
  %58 = load i32, i32* %n.addr, align 4
  %59 = call i32 @churn(i32 400)
  %60 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %59)
  %61 = extractvalue { i32, i1 } %60, 0
  %62 = extractvalue { i32, i1 } %60, 1
  br i1 %62, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %61, i32* %n.addr, align 4
  br i1 %show, label %if.then, label %if.end

if.then:
  %63 = load i8*, i8** %out.addr, align 8
  %64 = load i8*, i8** %want.addr, align 8
  %65 = call zeroext i1 @nish_str_eq(i8* %63, i8* %64)
  %66 = select i1 %65, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %67 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*), i8* %66)
  call void @nish_print(i8* %67)
  %68 = load i8*, i8** %round.addr, align 8
  %69 = load i8*, i8** %want.addr, align 8
  %70 = call zeroext i1 @nish_str_eq(i8* %68, i8* %69)
  %71 = select i1 %70, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %72 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %71)
  call void @nish_print(i8* %72)
  %73 = load %struct.Kept*, %struct.Kept** %saved.addr, align 8
  %74 = getelementptr inbounds %struct.Kept, %struct.Kept* %73, i32 0, i32 0
  %75 = load i8*, i8** %74, align 8, !tbaa !4
  %76 = load i8*, i8** %want.addr, align 8
  %77 = call zeroext i1 @nish_str_eq(i8* %75, i8* %76)
  %78 = select i1 %77, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %79 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.8 to i8*), i8* %78)
  call void @nish_print(i8* %79)
  %80 = load i8*, i8** %turned.addr, align 8
  %81 = load i8*, i8** %want.addr, align 8
  %82 = call zeroext i1 @nish_str_eq(i8* %80, i8* %81)
  %83 = select i1 %82, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %84 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8* %83)
  call void @nish_print(i8* %84)
  %85 = load %struct.Kept*, %struct.Kept** %swapped.addr, align 8
  %86 = getelementptr inbounds %struct.Kept, %struct.Kept* %85, i32 0, i32 0
  %87 = load i8*, i8** %86, align 8, !tbaa !4
  %88 = load i8*, i8** %want.addr, align 8
  %89 = call zeroext i1 @nish_str_eq(i8* %87, i8* %88)
  %90 = select i1 %89, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.10 to i8*), i8* %90)
  call void @nish_print(i8* %91)
  br label %if.end

if.end:
  %92 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %92

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %n.addr, align 4
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp eq i32 %3, 2
  %5 = call i32 @once(i1 %4)
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 %5)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %7, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %11 = load i32, i32* %n.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  call void @nish_print(i8* %12)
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Kept", !2, i64 0}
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
