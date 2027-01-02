%struct.Point = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"one\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"two\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"tw\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"o\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef i64 @nish_arena_used() #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #6

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal noundef zeroext i1 @holds(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i32 noundef %x) #0 {
entry:
  %idx.at = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %2 = load i64, i64* %idx.at, align 8
  %3 = icmp ult i64 %2, %1
  br i1 %3, label %idx.test, label %idx.miss

idx.test:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %2
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = icmp eq i32 %8, %x
  br i1 %9, label %idx.found, label %idx.next

idx.next:
  %10 = add i64 %2, 1
  store i64 %10, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %11 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  ret i1 %11
}

define internal void @Point.constructor(%struct.Point* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %x) #1 {
entry:
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %this, i32 0, i32 0
  store i32 %x, i32* %0, align 4, !tbaa !16
  ret void
}

define void @nish_main() #2 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i8*], align 8
  %two.addr = alloca i8*, align 8
  %three.addr = alloca i8*, align 8
  %before.addr = alloca i64, align 8
  %found.addr = alloca i1, align 1
  %idx.at = alloca i64, align 8
  %missing.addr = alloca i1, align 1
  %idx.at.1 = alloca i64, align 8
  %idx.at.2 = alloca i64, align 8
  %flags.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x i8], align 8
  %idx.at.3 = alloca i64, align 8
  %idx.at.4 = alloca i64, align 8
  %maybe.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [1 x i8*], align 8
  %idx.at.5 = alloca i64, align 8
  %idx.at.6 = alloca i64, align 8
  %idx.at.7 = alloca i64, align 8
  %some.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %idx.at.8 = alloca i64, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [2 x i8], align 8
  %idx.at.9 = alloca i64, align 8
  %idx.at.10 = alloca i64, align 8
  %wide.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [1 x i64], align 8
  %idx.at.11 = alloca i64, align 8
  %idx.at.12 = alloca i64, align 8
  %suits.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [1 x i32], align 8
  %idx.at.13 = alloca i64, align 8
  %idx.at.14 = alloca i64, align 8
  %units.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [1 x i32], align 8
  %idx.at.15 = alloca i64, align 8
  %idx.at.16 = alloca i64, align 8
  %p.addr = alloca %struct.Point*, align 8
  %ps.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [2 x %struct.Point*], align 8
  %idx.at.17 = alloca i64, align 8
  %Point.obj = alloca %struct.Point, align 8
  %idx.at.18 = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 3, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 1, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 2, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %8 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %9 = call i1 @holds(%struct.nish_array* %8, i32 3)
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %12 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %13 = call i1 @holds(%struct.nish_array* %12, i32 2)
  %14 = select i1 %13, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %15 = call i8* @nish_str_concat(i8* %11, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %17 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %18 = call i1 @holds(%struct.nish_array* %17, i32 4)
  %19 = select i1 %18, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %25 = call i1 @holds(%struct.nish_array* %arr.hdr.1, i32 0)
  %26 = select i1 %25, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %27 = call i8* @nish_str_concat(i8* %21, i8* %26)
  call void @nish_print(i8* %27)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %30 = bitcast [2 x i8*]* %arr.data.1 to i8*
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %30, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %30 to i8**
  %33 = getelementptr inbounds i8*, i8** %32, i64 0
  store i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8** %33, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %34 = getelementptr inbounds i8*, i8** %32, i64 1
  store i8* bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %words.addr, align 8
  %35 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  store i8* %35, i8** %two.addr, align 8
  %36 = load i8*, i8** %two.addr, align 8
  %37 = call i8* @nish_str_concat(i8* %36, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*))
  store i8* %37, i8** %three.addr, align 8
  %38 = call i64 @nish_arena_used()
  store i64 %38, i64* %before.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %40 = load i8*, i8** %two.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %43 = load i64, i64* %idx.at, align 8
  %44 = icmp ult i64 %43, %42
  br i1 %44, label %idx.test, label %idx.miss

idx.test:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = bitcast i8* %46 to i8**
  %48 = getelementptr inbounds i8*, i8** %47, i64 %43
  %49 = load i8*, i8** %48, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %50 = call zeroext i1 @nish_str_eq(i8* %49, i8* %40)
  br i1 %50, label %idx.found, label %idx.next

idx.next:
  %51 = add i64 %43, 1
  store i64 %51, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %52 = phi i1 [ true, %idx.test ], [ false, %idx.miss ]
  store i1 %52, i1* %found.addr, align 1
  %53 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %54 = load i8*, i8** %three.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 0
  %56 = load i64, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.scan.1:
  %57 = load i64, i64* %idx.at.1, align 8
  %58 = icmp ult i64 %57, %56
  br i1 %58, label %idx.test.1, label %idx.miss.1

idx.test.1:
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i8**
  %62 = getelementptr inbounds i8*, i8** %61, i64 %57
  %63 = load i8*, i8** %62, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %64 = call zeroext i1 @nish_str_eq(i8* %63, i8* %54)
  br i1 %64, label %idx.found.1, label %idx.next.1

idx.next.1:
  %65 = add i64 %57, 1
  store i64 %65, i64* %idx.at.1, align 8
  br label %idx.scan.1

idx.miss.1:
  br label %idx.found.1

idx.found.1:
  %66 = phi i1 [ true, %idx.test.1 ], [ false, %idx.miss.1 ]
  store i1 %66, i1* %missing.addr, align 1
  %67 = call i64 @nish_arena_used()
  %68 = load i64, i64* %before.addr, align 8
  %69 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %67, i64 %68)
  %70 = extractvalue { i64, i1 } %69, 0
  %71 = extractvalue { i64, i1 } %69, 1
  br i1 %71, label %ovf.fail, label %ovf.ok

ovf.ok:
  %72 = call i8* @nish_str_from_i64(i64 %70)
  call void @nish_print(i8* %72)
  %73 = load i1, i1* %found.addr, align 1
  %74 = select i1 %73, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %76 = load i1, i1* %missing.addr, align 1
  %77 = select i1 %76, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %78 = call i8* @nish_str_concat(i8* %75, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %80 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 0
  %82 = load i64, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.scan.2:
  %83 = load i64, i64* %idx.at.2, align 8
  %84 = icmp ult i64 %83, %82
  br i1 %84, label %idx.test.2, label %idx.miss.2

idx.test.2:
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %87 = bitcast i8* %86 to i8**
  %88 = getelementptr inbounds i8*, i8** %87, i64 %83
  %89 = load i8*, i8** %88, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %90 = call zeroext i1 @nish_str_eq(i8* %89, i8* bitcast ({ i64, [1 x i8] }* @.str.8 to i8*))
  br i1 %90, label %idx.found.2, label %idx.next.2

idx.next.2:
  %91 = add i64 %83, 1
  store i64 %91, i64* %idx.at.2, align 8
  br label %idx.scan.2

idx.miss.2:
  br label %idx.found.2

idx.found.2:
  %92 = phi i1 [ true, %idx.test.2 ], [ false, %idx.miss.2 ]
  %93 = select i1 %92, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %94 = call i8* @nish_str_concat(i8* %79, i8* %93)
  call void @nish_print(i8* %94)
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 1, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 1, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %97 = bitcast [1 x i8]* %arr.data.2 to i8*
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %97, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %97 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 0
  %101 = zext i1 false to i8
  store i8 %101, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !21
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %flags.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %102, i64 0, i32 0
  %104 = load i64, i64* %103, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.scan.3:
  %105 = load i64, i64* %idx.at.3, align 8
  %106 = icmp ult i64 %105, %104
  br i1 %106, label %idx.test.3, label %idx.miss.3

idx.test.3:
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %102, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %109 = bitcast i8* %108 to i8*
  %110 = getelementptr inbounds i8, i8* %109, i64 %105
  %111 = load i8, i8* %110, align 1, !alias.scope !4, !noalias !3, !tbaa !21, !range !22
  %112 = trunc i8 %111 to i1
  %113 = icmp eq i1 %112, false
  br i1 %113, label %idx.found.3, label %idx.next.3

idx.next.3:
  %114 = add i64 %105, 1
  store i64 %114, i64* %idx.at.3, align 8
  br label %idx.scan.3

idx.miss.3:
  br label %idx.found.3

idx.found.3:
  %115 = phi i1 [ true, %idx.test.3 ], [ false, %idx.miss.3 ]
  %116 = select i1 %115, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %117 = call i8* @nish_str_concat(i8* %116, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %118 = load %struct.nish_array*, %struct.nish_array** %flags.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.scan.4:
  %121 = load i64, i64* %idx.at.4, align 8
  %122 = icmp ult i64 %121, %120
  br i1 %122, label %idx.test.4, label %idx.miss.4

idx.test.4:
  %123 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 2
  %124 = load i8*, i8** %123, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %125 = bitcast i8* %124 to i8*
  %126 = getelementptr inbounds i8, i8* %125, i64 %121
  %127 = load i8, i8* %126, align 1, !alias.scope !4, !noalias !3, !tbaa !21, !range !22
  %128 = trunc i8 %127 to i1
  %129 = icmp eq i1 %128, true
  br i1 %129, label %idx.found.4, label %idx.next.4

idx.next.4:
  %130 = add i64 %121, 1
  store i64 %130, i64* %idx.at.4, align 8
  br label %idx.scan.4

idx.miss.4:
  br label %idx.found.4

idx.found.4:
  %131 = phi i1 [ true, %idx.test.4 ], [ false, %idx.miss.4 ]
  %132 = select i1 %131, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %133 = call i8* @nish_str_concat(i8* %117, i8* %132)
  call void @nish_print(i8* %133)
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 1, i64* %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 1, i64* %135, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %136 = bitcast [1 x i8*]* %arr.data.3 to i8*
  %137 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %136, i8** %137, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %138 = bitcast i8* %136 to i8**
  %139 = getelementptr inbounds i8*, i8** %138, i64 0
  store i8* null, i8** %139, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %maybe.addr, align 8
  %140 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %140, i64 0, i32 0
  %142 = load i64, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %140, i64 0, i32 1
  %144 = load i64, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %145 = icmp eq i64 %142, %144
  br i1 %145, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %140, i64 8)
  br label %push.store

push.store:
  %146 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %140, i64 0, i32 2
  %147 = load i8*, i8** %146, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %148 = bitcast i8* %147 to i8**
  %149 = getelementptr inbounds i8*, i8** %148, i64 %142
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %149, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %150 = add i64 %142, 1
  store i64 %150, i64* %141, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %151 = trunc i64 %150 to i32
  %152 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 0
  %154 = load i64, i64* %153, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.5, align 8
  br label %idx.scan.5

idx.scan.5:
  %155 = load i64, i64* %idx.at.5, align 8
  %156 = icmp ult i64 %155, %154
  br i1 %156, label %idx.test.5, label %idx.miss.5

idx.test.5:
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %152, i64 0, i32 2
  %158 = load i8*, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %159 = bitcast i8* %158 to i8**
  %160 = getelementptr inbounds i8*, i8** %159, i64 %155
  %161 = load i8*, i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %162 = icmp eq i8* %161, bitcast ({ i64, [2 x i8] }* @.str.9 to i8*)
  br i1 %162, label %eq.end, label %eq.null

eq.null:
  %163 = icmp eq i8* %161, null
  %164 = icmp eq i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), null
  %165 = or i1 %163, %164
  br i1 %165, label %eq.end, label %eq.text

eq.text:
  %166 = call zeroext i1 @nish_str_eq(i8* %161, i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*))
  br label %eq.end

eq.end:
  %167 = phi i1 [ true, %idx.test.5 ], [ false, %eq.null ], [ %166, %eq.text ]
  br i1 %167, label %idx.found.5, label %idx.next.5

idx.next.5:
  %168 = add i64 %155, 1
  store i64 %168, i64* %idx.at.5, align 8
  br label %idx.scan.5

idx.miss.5:
  br label %idx.found.5

idx.found.5:
  %169 = phi i1 [ true, %eq.end ], [ false, %idx.miss.5 ]
  %170 = select i1 %169, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %171 = call i8* @nish_str_concat(i8* %170, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %172 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %173 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 0
  %174 = load i64, i64* %173, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.6, align 8
  br label %idx.scan.6

idx.scan.6:
  %175 = load i64, i64* %idx.at.6, align 8
  %176 = icmp ult i64 %175, %174
  br i1 %176, label %idx.test.6, label %idx.miss.6

idx.test.6:
  %177 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %172, i64 0, i32 2
  %178 = load i8*, i8** %177, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %179 = bitcast i8* %178 to i8**
  %180 = getelementptr inbounds i8*, i8** %179, i64 %175
  %181 = load i8*, i8** %180, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %182 = icmp eq i8* %181, null
  br i1 %182, label %eq.end.1, label %eq.null.1

eq.null.1:
  %183 = icmp eq i8* %181, null
  %184 = icmp eq i8* null, null
  %185 = or i1 %183, %184
  br i1 %185, label %eq.end.1, label %eq.text.1

eq.text.1:
  %186 = call zeroext i1 @nish_str_eq(i8* %181, i8* null)
  br label %eq.end.1

eq.end.1:
  %187 = phi i1 [ true, %idx.test.6 ], [ false, %eq.null.1 ], [ %186, %eq.text.1 ]
  br i1 %187, label %idx.found.6, label %idx.next.6

idx.next.6:
  %188 = add i64 %175, 1
  store i64 %188, i64* %idx.at.6, align 8
  br label %idx.scan.6

idx.miss.6:
  br label %idx.found.6

idx.found.6:
  %189 = phi i1 [ true, %eq.end.1 ], [ false, %idx.miss.6 ]
  %190 = select i1 %189, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %191 = call i8* @nish_str_concat(i8* %171, i8* %190)
  %192 = call i8* @nish_str_concat(i8* %191, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %193 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %193, i64 0, i32 0
  %195 = load i64, i64* %194, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.7, align 8
  br label %idx.scan.7

idx.scan.7:
  %196 = load i64, i64* %idx.at.7, align 8
  %197 = icmp ult i64 %196, %195
  br i1 %197, label %idx.test.7, label %idx.miss.7

idx.test.7:
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %193, i64 0, i32 2
  %199 = load i8*, i8** %198, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %200 = bitcast i8* %199 to i8**
  %201 = getelementptr inbounds i8*, i8** %200, i64 %196
  %202 = load i8*, i8** %201, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %203 = icmp eq i8* %202, bitcast ({ i64, [2 x i8] }* @.str.10 to i8*)
  br i1 %203, label %eq.end.2, label %eq.null.2

eq.null.2:
  %204 = icmp eq i8* %202, null
  %205 = icmp eq i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*), null
  %206 = or i1 %204, %205
  br i1 %206, label %eq.end.2, label %eq.text.2

eq.text.2:
  %207 = call zeroext i1 @nish_str_eq(i8* %202, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  br label %eq.end.2

eq.end.2:
  %208 = phi i1 [ true, %idx.test.7 ], [ false, %eq.null.2 ], [ %207, %eq.text.2 ]
  br i1 %208, label %idx.found.7, label %idx.next.7

idx.next.7:
  %209 = add i64 %196, 1
  store i64 %209, i64* %idx.at.7, align 8
  br label %idx.scan.7

idx.miss.7:
  br label %idx.found.7

idx.found.7:
  %210 = phi i1 [ true, %eq.end.2 ], [ false, %idx.miss.7 ]
  %211 = select i1 %210, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %212 = call i8* @nish_str_concat(i8* %192, i8* %211)
  call void @nish_print(i8* %212)
  %213 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 0, i64* %213, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 0, i64* %214, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %215 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* null, i8** %215, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %some.addr, align 8
  %216 = load %struct.nish_array*, %struct.nish_array** %some.addr, align 8
  %217 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 0
  %218 = load i64, i64* %217, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 1
  %220 = load i64, i64* %219, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %221 = icmp eq i64 %218, %220
  br i1 %221, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %216, i64 8)
  br label %push.store.1

push.store.1:
  %222 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %216, i64 0, i32 2
  %223 = load i8*, i8** %222, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %224 = bitcast i8* %223 to i8**
  %225 = getelementptr inbounds i8*, i8** %224, i64 %218
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %225, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %226 = add i64 %218, 1
  store i64 %226, i64* %217, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %227 = trunc i64 %226 to i32
  %228 = load %struct.nish_array*, %struct.nish_array** %some.addr, align 8
  %229 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %228, i64 0, i32 0
  %230 = load i64, i64* %229, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.8, align 8
  br label %idx.scan.8

idx.scan.8:
  %231 = load i64, i64* %idx.at.8, align 8
  %232 = icmp ult i64 %231, %230
  br i1 %232, label %idx.test.8, label %idx.miss.8

idx.test.8:
  %233 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %228, i64 0, i32 2
  %234 = load i8*, i8** %233, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %235 = bitcast i8* %234 to i8**
  %236 = getelementptr inbounds i8*, i8** %235, i64 %231
  %237 = load i8*, i8** %236, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %238 = icmp eq i8* %237, null
  br i1 %238, label %eq.end.3, label %eq.null.3

eq.null.3:
  %239 = icmp eq i8* %237, null
  %240 = icmp eq i8* null, null
  %241 = or i1 %239, %240
  br i1 %241, label %eq.end.3, label %eq.text.3

eq.text.3:
  %242 = call zeroext i1 @nish_str_eq(i8* %237, i8* null)
  br label %eq.end.3

eq.end.3:
  %243 = phi i1 [ true, %idx.test.8 ], [ false, %eq.null.3 ], [ %242, %eq.text.3 ]
  br i1 %243, label %idx.found.8, label %idx.next.8

idx.next.8:
  %244 = add i64 %231, 1
  store i64 %244, i64* %idx.at.8, align 8
  br label %idx.scan.8

idx.miss.8:
  br label %idx.found.8

idx.found.8:
  %245 = phi i1 [ true, %eq.end.3 ], [ false, %idx.miss.8 ]
  %246 = select i1 %245, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %246)
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %247, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %248, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %249 = bitcast [2 x i8]* %arr.data.4 to i8*
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %249, i8** %250, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %251 = bitcast i8* %249 to i8*
  %252 = getelementptr inbounds i8, i8* %251, i64 0
  store i8 1, i8* %252, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %253 = getelementptr inbounds i8, i8* %251, i64 1
  store i8 200, i8* %253, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %bytes.addr, align 8
  %254 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %255 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %254, i64 0, i32 0
  %256 = load i64, i64* %255, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.9, align 8
  br label %idx.scan.9

idx.scan.9:
  %257 = load i64, i64* %idx.at.9, align 8
  %258 = icmp ult i64 %257, %256
  br i1 %258, label %idx.test.9, label %idx.miss.9

idx.test.9:
  %259 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %254, i64 0, i32 2
  %260 = load i8*, i8** %259, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %261 = bitcast i8* %260 to i8*
  %262 = getelementptr inbounds i8, i8* %261, i64 %257
  %263 = load i8, i8* %262, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %264 = icmp eq i8 %263, 200
  br i1 %264, label %idx.found.9, label %idx.next.9

idx.next.9:
  %265 = add i64 %257, 1
  store i64 %265, i64* %idx.at.9, align 8
  br label %idx.scan.9

idx.miss.9:
  br label %idx.found.9

idx.found.9:
  %266 = phi i1 [ true, %idx.test.9 ], [ false, %idx.miss.9 ]
  %267 = select i1 %266, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %268 = call i8* @nish_str_concat(i8* %267, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %269 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %270 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %269, i64 0, i32 0
  %271 = load i64, i64* %270, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.10, align 8
  br label %idx.scan.10

idx.scan.10:
  %272 = load i64, i64* %idx.at.10, align 8
  %273 = icmp ult i64 %272, %271
  br i1 %273, label %idx.test.10, label %idx.miss.10

idx.test.10:
  %274 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %269, i64 0, i32 2
  %275 = load i8*, i8** %274, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %276 = bitcast i8* %275 to i8*
  %277 = getelementptr inbounds i8, i8* %276, i64 %272
  %278 = load i8, i8* %277, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %279 = icmp eq i8 %278, 7
  br i1 %279, label %idx.found.10, label %idx.next.10

idx.next.10:
  %280 = add i64 %272, 1
  store i64 %280, i64* %idx.at.10, align 8
  br label %idx.scan.10

idx.miss.10:
  br label %idx.found.10

idx.found.10:
  %281 = phi i1 [ true, %idx.test.10 ], [ false, %idx.miss.10 ]
  %282 = select i1 %281, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %283 = call i8* @nish_str_concat(i8* %268, i8* %282)
  call void @nish_print(i8* %283)
  %284 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %284, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %285 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %285, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %286 = bitcast [1 x i64]* %arr.data.5 to i8*
  %287 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %286, i8** %287, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %288 = bitcast i8* %286 to i64*
  %289 = getelementptr inbounds i64, i64* %288, i64 0
  store i64 9000000000, i64* %289, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %wide.addr, align 8
  %290 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %291 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %290, i64 0, i32 0
  %292 = load i64, i64* %291, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.11, align 8
  br label %idx.scan.11

idx.scan.11:
  %293 = load i64, i64* %idx.at.11, align 8
  %294 = icmp ult i64 %293, %292
  br i1 %294, label %idx.test.11, label %idx.miss.11

idx.test.11:
  %295 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %290, i64 0, i32 2
  %296 = load i8*, i8** %295, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %297 = bitcast i8* %296 to i64*
  %298 = getelementptr inbounds i64, i64* %297, i64 %293
  %299 = load i64, i64* %298, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  %300 = icmp eq i64 %299, 9000000000
  br i1 %300, label %idx.found.11, label %idx.next.11

idx.next.11:
  %301 = add i64 %293, 1
  store i64 %301, i64* %idx.at.11, align 8
  br label %idx.scan.11

idx.miss.11:
  br label %idx.found.11

idx.found.11:
  %302 = phi i1 [ true, %idx.test.11 ], [ false, %idx.miss.11 ]
  %303 = select i1 %302, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %304 = call i8* @nish_str_concat(i8* %303, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %305 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %306 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %305, i64 0, i32 0
  %307 = load i64, i64* %306, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.12, align 8
  br label %idx.scan.12

idx.scan.12:
  %308 = load i64, i64* %idx.at.12, align 8
  %309 = icmp ult i64 %308, %307
  br i1 %309, label %idx.test.12, label %idx.miss.12

idx.test.12:
  %310 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %305, i64 0, i32 2
  %311 = load i8*, i8** %310, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %312 = bitcast i8* %311 to i64*
  %313 = getelementptr inbounds i64, i64* %312, i64 %308
  %314 = load i64, i64* %313, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  %315 = icmp eq i64 %314, 1
  br i1 %315, label %idx.found.12, label %idx.next.12

idx.next.12:
  %316 = add i64 %308, 1
  store i64 %316, i64* %idx.at.12, align 8
  br label %idx.scan.12

idx.miss.12:
  br label %idx.found.12

idx.found.12:
  %317 = phi i1 [ true, %idx.test.12 ], [ false, %idx.miss.12 ]
  %318 = select i1 %317, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %319 = call i8* @nish_str_concat(i8* %304, i8* %318)
  call void @nish_print(i8* %319)
  %320 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %320, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %321 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %321, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %322 = bitcast [1 x i32]* %arr.data.6 to i8*
  %323 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %322, i8** %323, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %324 = bitcast i8* %322 to i32*
  %325 = getelementptr inbounds i32, i32* %324, i64 0
  store i32 1, i32* %325, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %suits.addr, align 8
  %326 = load %struct.nish_array*, %struct.nish_array** %suits.addr, align 8
  %327 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %326, i64 0, i32 0
  %328 = load i64, i64* %327, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.13, align 8
  br label %idx.scan.13

idx.scan.13:
  %329 = load i64, i64* %idx.at.13, align 8
  %330 = icmp ult i64 %329, %328
  br i1 %330, label %idx.test.13, label %idx.miss.13

idx.test.13:
  %331 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %326, i64 0, i32 2
  %332 = load i8*, i8** %331, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %333 = bitcast i8* %332 to i32*
  %334 = getelementptr inbounds i32, i32* %333, i64 %329
  %335 = load i32, i32* %334, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %336 = icmp eq i32 %335, 1
  br i1 %336, label %idx.found.13, label %idx.next.13

idx.next.13:
  %337 = add i64 %329, 1
  store i64 %337, i64* %idx.at.13, align 8
  br label %idx.scan.13

idx.miss.13:
  br label %idx.found.13

idx.found.13:
  %338 = phi i1 [ true, %idx.test.13 ], [ false, %idx.miss.13 ]
  %339 = select i1 %338, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %340 = call i8* @nish_str_concat(i8* %339, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %341 = load %struct.nish_array*, %struct.nish_array** %suits.addr, align 8
  %342 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %341, i64 0, i32 0
  %343 = load i64, i64* %342, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.14, align 8
  br label %idx.scan.14

idx.scan.14:
  %344 = load i64, i64* %idx.at.14, align 8
  %345 = icmp ult i64 %344, %343
  br i1 %345, label %idx.test.14, label %idx.miss.14

idx.test.14:
  %346 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %341, i64 0, i32 2
  %347 = load i8*, i8** %346, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %348 = bitcast i8* %347 to i32*
  %349 = getelementptr inbounds i32, i32* %348, i64 %344
  %350 = load i32, i32* %349, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %351 = icmp eq i32 %350, 0
  br i1 %351, label %idx.found.14, label %idx.next.14

idx.next.14:
  %352 = add i64 %344, 1
  store i64 %352, i64* %idx.at.14, align 8
  br label %idx.scan.14

idx.miss.14:
  br label %idx.found.14

idx.found.14:
  %353 = phi i1 [ true, %idx.test.14 ], [ false, %idx.miss.14 ]
  %354 = select i1 %353, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %355 = call i8* @nish_str_concat(i8* %340, i8* %354)
  call void @nish_print(i8* %355)
  %356 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %356, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %357 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %357, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %358 = bitcast [1 x i32]* %arr.data.7 to i8*
  %359 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %358, i8** %359, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %360 = bitcast i8* %358 to i32*
  %361 = getelementptr inbounds i32, i32* %360, i64 0
  store i32 1, i32* %361, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %units.addr, align 8
  %362 = load %struct.nish_array*, %struct.nish_array** %units.addr, align 8
  %363 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %362, i64 0, i32 0
  %364 = load i64, i64* %363, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.15, align 8
  br label %idx.scan.15

idx.scan.15:
  %365 = load i64, i64* %idx.at.15, align 8
  %366 = icmp ult i64 %365, %364
  br i1 %366, label %idx.test.15, label %idx.miss.15

idx.test.15:
  %367 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %362, i64 0, i32 2
  %368 = load i8*, i8** %367, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %369 = bitcast i8* %368 to i32*
  %370 = getelementptr inbounds i32, i32* %369, i64 %365
  %371 = load i32, i32* %370, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %372 = icmp eq i32 %371, 1
  br i1 %372, label %idx.found.15, label %idx.next.15

idx.next.15:
  %373 = add i64 %365, 1
  store i64 %373, i64* %idx.at.15, align 8
  br label %idx.scan.15

idx.miss.15:
  br label %idx.found.15

idx.found.15:
  %374 = phi i1 [ true, %idx.test.15 ], [ false, %idx.miss.15 ]
  %375 = select i1 %374, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %376 = call i8* @nish_str_concat(i8* %375, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %377 = load %struct.nish_array*, %struct.nish_array** %units.addr, align 8
  %378 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %377, i64 0, i32 0
  %379 = load i64, i64* %378, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.16, align 8
  br label %idx.scan.16

idx.scan.16:
  %380 = load i64, i64* %idx.at.16, align 8
  %381 = icmp ult i64 %380, %379
  br i1 %381, label %idx.test.16, label %idx.miss.16

idx.test.16:
  %382 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %377, i64 0, i32 2
  %383 = load i8*, i8** %382, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %384 = bitcast i8* %383 to i32*
  %385 = getelementptr inbounds i32, i32* %384, i64 %380
  %386 = load i32, i32* %385, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %387 = icmp eq i32 %386, 0
  br i1 %387, label %idx.found.16, label %idx.next.16

idx.next.16:
  %388 = add i64 %380, 1
  store i64 %388, i64* %idx.at.16, align 8
  br label %idx.scan.16

idx.miss.16:
  br label %idx.found.16

idx.found.16:
  %389 = phi i1 [ true, %idx.test.16 ], [ false, %idx.miss.16 ]
  %390 = select i1 %389, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %391 = call i8* @nish_str_concat(i8* %376, i8* %390)
  call void @nish_print(i8* %391)
  %392 = call i8* @nish_alloc_struct(i64 4)
  %393 = bitcast i8* %392 to %struct.Point*
  call void @Point.constructor(%struct.Point* %393, i32 1)
  store %struct.Point* %393, %struct.Point** %p.addr, align 8
  %394 = call i8* @nish_alloc_struct(i64 4)
  %395 = bitcast i8* %394 to %struct.Point*
  call void @Point.constructor(%struct.Point* %395, i32 1)
  %396 = load %struct.Point*, %struct.Point** %p.addr, align 8
  %397 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %397, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %398 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %398, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %399 = bitcast [2 x %struct.Point*]* %arr.data.8 to i8*
  %400 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %399, i8** %400, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %401 = bitcast i8* %399 to %struct.Point**
  %402 = getelementptr inbounds %struct.Point*, %struct.Point** %401, i64 0
  store %struct.Point* %395, %struct.Point** %402, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %403 = getelementptr inbounds %struct.Point*, %struct.Point** %401, i64 1
  store %struct.Point* %396, %struct.Point** %403, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %ps.addr, align 8
  %404 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %405 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %406 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %405, i64 0, i32 2
  %407 = load i8*, i8** %406, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %408 = bitcast i8* %407 to %struct.Point**
  %409 = getelementptr inbounds %struct.Point*, %struct.Point** %408, i64 0
  %410 = load %struct.Point*, %struct.Point** %409, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %411 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %404, i64 0, i32 0
  %412 = load i64, i64* %411, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.17, align 8
  br label %idx.scan.17

idx.scan.17:
  %413 = load i64, i64* %idx.at.17, align 8
  %414 = icmp ult i64 %413, %412
  br i1 %414, label %idx.test.17, label %idx.miss.17

idx.test.17:
  %415 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %404, i64 0, i32 2
  %416 = load i8*, i8** %415, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %417 = bitcast i8* %416 to %struct.Point**
  %418 = getelementptr inbounds %struct.Point*, %struct.Point** %417, i64 %413
  %419 = load %struct.Point*, %struct.Point** %418, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %420 = icmp eq %struct.Point* %419, %410
  br i1 %420, label %idx.found.17, label %idx.next.17

idx.next.17:
  %421 = add i64 %413, 1
  store i64 %421, i64* %idx.at.17, align 8
  br label %idx.scan.17

idx.miss.17:
  br label %idx.found.17

idx.found.17:
  %422 = phi i1 [ true, %idx.test.17 ], [ false, %idx.miss.17 ]
  %423 = select i1 %422, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %424 = call i8* @nish_str_concat(i8* %423, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %425 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  call void @Point.constructor(%struct.Point* %Point.obj, i32 1)
  %426 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %425, i64 0, i32 0
  %427 = load i64, i64* %426, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.18, align 8
  br label %idx.scan.18

idx.scan.18:
  %428 = load i64, i64* %idx.at.18, align 8
  %429 = icmp ult i64 %428, %427
  br i1 %429, label %idx.test.18, label %idx.miss.18

idx.test.18:
  %430 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %425, i64 0, i32 2
  %431 = load i8*, i8** %430, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %432 = bitcast i8* %431 to %struct.Point**
  %433 = getelementptr inbounds %struct.Point*, %struct.Point** %432, i64 %428
  %434 = load %struct.Point*, %struct.Point** %433, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %435 = icmp eq %struct.Point* %434, %Point.obj
  br i1 %435, label %idx.found.18, label %idx.next.18

idx.next.18:
  %436 = add i64 %428, 1
  store i64 %436, i64* %idx.at.18, align 8
  br label %idx.scan.18

idx.miss.18:
  br label %idx.found.18

idx.found.18:
  %437 = phi i1 [ true, %idx.test.18 ], [ false, %idx.miss.18 ]
  %438 = select i1 %437, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %439 = call i8* @nish_str_concat(i8* %424, i8* %438)
  call void @nish_print(i8* %439)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!27, !28, !29, !30, !31}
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
!12 = !{!"element i32", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"Point", !14, i64 0}
!16 = !{!15, !14, i64 0}
!17 = !{!9, !7, i64 8}
!18 = !{!"element ptr", !6, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{!"element i1", !6, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{i8 0, i8 2}
!23 = !{!"element i8", !6, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!"element i64", !6, i64 0}
!26 = !{!25, !25, i64 0}
!27 = !{i32 8, !"cf-protection-branch", i32 1}
!28 = !{i32 8, !"cf-protection-return", i32 1}
!29 = !{i32 8, !"branch-target-enforcement", i32 1}
!30 = !{i32 8, !"sign-return-address", i32 1}
!31 = !{i32 4, !"probe-stack", !"inline-asm"}
