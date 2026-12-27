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
  br i1 %162, label %idx.found.5, label %idx.next.5

idx.next.5:
  %163 = add i64 %155, 1
  store i64 %163, i64* %idx.at.5, align 8
  br label %idx.scan.5

idx.miss.5:
  br label %idx.found.5

idx.found.5:
  %164 = phi i1 [ true, %idx.test.5 ], [ false, %idx.miss.5 ]
  %165 = select i1 %164, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %166 = call i8* @nish_str_concat(i8* %165, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %167 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 0
  %169 = load i64, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.6, align 8
  br label %idx.scan.6

idx.scan.6:
  %170 = load i64, i64* %idx.at.6, align 8
  %171 = icmp ult i64 %170, %169
  br i1 %171, label %idx.test.6, label %idx.miss.6

idx.test.6:
  %172 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %167, i64 0, i32 2
  %173 = load i8*, i8** %172, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %174 = bitcast i8* %173 to i8**
  %175 = getelementptr inbounds i8*, i8** %174, i64 %170
  %176 = load i8*, i8** %175, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %177 = icmp eq i8* %176, null
  br i1 %177, label %idx.found.6, label %idx.next.6

idx.next.6:
  %178 = add i64 %170, 1
  store i64 %178, i64* %idx.at.6, align 8
  br label %idx.scan.6

idx.miss.6:
  br label %idx.found.6

idx.found.6:
  %179 = phi i1 [ true, %idx.test.6 ], [ false, %idx.miss.6 ]
  %180 = select i1 %179, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %181 = call i8* @nish_str_concat(i8* %166, i8* %180)
  %182 = call i8* @nish_str_concat(i8* %181, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %183 = load %struct.nish_array*, %struct.nish_array** %maybe.addr, align 8
  %184 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 0
  %185 = load i64, i64* %184, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.7, align 8
  br label %idx.scan.7

idx.scan.7:
  %186 = load i64, i64* %idx.at.7, align 8
  %187 = icmp ult i64 %186, %185
  br i1 %187, label %idx.test.7, label %idx.miss.7

idx.test.7:
  %188 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %183, i64 0, i32 2
  %189 = load i8*, i8** %188, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %190 = bitcast i8* %189 to i8**
  %191 = getelementptr inbounds i8*, i8** %190, i64 %186
  %192 = load i8*, i8** %191, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %193 = icmp eq i8* %192, bitcast ({ i64, [2 x i8] }* @.str.10 to i8*)
  br i1 %193, label %idx.found.7, label %idx.next.7

idx.next.7:
  %194 = add i64 %186, 1
  store i64 %194, i64* %idx.at.7, align 8
  br label %idx.scan.7

idx.miss.7:
  br label %idx.found.7

idx.found.7:
  %195 = phi i1 [ true, %idx.test.7 ], [ false, %idx.miss.7 ]
  %196 = select i1 %195, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %197 = call i8* @nish_str_concat(i8* %182, i8* %196)
  call void @nish_print(i8* %197)
  %198 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 0, i64* %198, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %199 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 0, i64* %199, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* null, i8** %200, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %some.addr, align 8
  %201 = load %struct.nish_array*, %struct.nish_array** %some.addr, align 8
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 0
  %203 = load i64, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %204 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 1
  %205 = load i64, i64* %204, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %206 = icmp eq i64 %203, %205
  br i1 %206, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %201, i64 8)
  br label %push.store.1

push.store.1:
  %207 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %201, i64 0, i32 2
  %208 = load i8*, i8** %207, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %209 = bitcast i8* %208 to i8**
  %210 = getelementptr inbounds i8*, i8** %209, i64 %203
  store i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8** %210, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %211 = add i64 %203, 1
  store i64 %211, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %212 = trunc i64 %211 to i32
  %213 = load %struct.nish_array*, %struct.nish_array** %some.addr, align 8
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %213, i64 0, i32 0
  %215 = load i64, i64* %214, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.8, align 8
  br label %idx.scan.8

idx.scan.8:
  %216 = load i64, i64* %idx.at.8, align 8
  %217 = icmp ult i64 %216, %215
  br i1 %217, label %idx.test.8, label %idx.miss.8

idx.test.8:
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %213, i64 0, i32 2
  %219 = load i8*, i8** %218, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %220 = bitcast i8* %219 to i8**
  %221 = getelementptr inbounds i8*, i8** %220, i64 %216
  %222 = load i8*, i8** %221, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %223 = icmp eq i8* %222, null
  br i1 %223, label %idx.found.8, label %idx.next.8

idx.next.8:
  %224 = add i64 %216, 1
  store i64 %224, i64* %idx.at.8, align 8
  br label %idx.scan.8

idx.miss.8:
  br label %idx.found.8

idx.found.8:
  %225 = phi i1 [ true, %idx.test.8 ], [ false, %idx.miss.8 ]
  %226 = select i1 %225, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %226)
  %227 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 2, i64* %227, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %228 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 2, i64* %228, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %229 = bitcast [2 x i8]* %arr.data.4 to i8*
  %230 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %229, i8** %230, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %231 = bitcast i8* %229 to i8*
  %232 = getelementptr inbounds i8, i8* %231, i64 0
  store i8 1, i8* %232, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %233 = getelementptr inbounds i8, i8* %231, i64 1
  store i8 200, i8* %233, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %bytes.addr, align 8
  %234 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %235 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %234, i64 0, i32 0
  %236 = load i64, i64* %235, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.9, align 8
  br label %idx.scan.9

idx.scan.9:
  %237 = load i64, i64* %idx.at.9, align 8
  %238 = icmp ult i64 %237, %236
  br i1 %238, label %idx.test.9, label %idx.miss.9

idx.test.9:
  %239 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %234, i64 0, i32 2
  %240 = load i8*, i8** %239, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %241 = bitcast i8* %240 to i8*
  %242 = getelementptr inbounds i8, i8* %241, i64 %237
  %243 = load i8, i8* %242, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %244 = icmp eq i8 %243, 200
  br i1 %244, label %idx.found.9, label %idx.next.9

idx.next.9:
  %245 = add i64 %237, 1
  store i64 %245, i64* %idx.at.9, align 8
  br label %idx.scan.9

idx.miss.9:
  br label %idx.found.9

idx.found.9:
  %246 = phi i1 [ true, %idx.test.9 ], [ false, %idx.miss.9 ]
  %247 = select i1 %246, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %248 = call i8* @nish_str_concat(i8* %247, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %249 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %250 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %249, i64 0, i32 0
  %251 = load i64, i64* %250, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.10, align 8
  br label %idx.scan.10

idx.scan.10:
  %252 = load i64, i64* %idx.at.10, align 8
  %253 = icmp ult i64 %252, %251
  br i1 %253, label %idx.test.10, label %idx.miss.10

idx.test.10:
  %254 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %249, i64 0, i32 2
  %255 = load i8*, i8** %254, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %256 = bitcast i8* %255 to i8*
  %257 = getelementptr inbounds i8, i8* %256, i64 %252
  %258 = load i8, i8* %257, align 1, !alias.scope !4, !noalias !3, !tbaa !24
  %259 = icmp eq i8 %258, 7
  br i1 %259, label %idx.found.10, label %idx.next.10

idx.next.10:
  %260 = add i64 %252, 1
  store i64 %260, i64* %idx.at.10, align 8
  br label %idx.scan.10

idx.miss.10:
  br label %idx.found.10

idx.found.10:
  %261 = phi i1 [ true, %idx.test.10 ], [ false, %idx.miss.10 ]
  %262 = select i1 %261, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %263 = call i8* @nish_str_concat(i8* %248, i8* %262)
  call void @nish_print(i8* %263)
  %264 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 1, i64* %264, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 1, i64* %265, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %266 = bitcast [1 x i64]* %arr.data.5 to i8*
  %267 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %266, i8** %267, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %268 = bitcast i8* %266 to i64*
  %269 = getelementptr inbounds i64, i64* %268, i64 0
  store i64 9000000000, i64* %269, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %wide.addr, align 8
  %270 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %270, i64 0, i32 0
  %272 = load i64, i64* %271, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.11, align 8
  br label %idx.scan.11

idx.scan.11:
  %273 = load i64, i64* %idx.at.11, align 8
  %274 = icmp ult i64 %273, %272
  br i1 %274, label %idx.test.11, label %idx.miss.11

idx.test.11:
  %275 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %270, i64 0, i32 2
  %276 = load i8*, i8** %275, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %277 = bitcast i8* %276 to i64*
  %278 = getelementptr inbounds i64, i64* %277, i64 %273
  %279 = load i64, i64* %278, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  %280 = icmp eq i64 %279, 9000000000
  br i1 %280, label %idx.found.11, label %idx.next.11

idx.next.11:
  %281 = add i64 %273, 1
  store i64 %281, i64* %idx.at.11, align 8
  br label %idx.scan.11

idx.miss.11:
  br label %idx.found.11

idx.found.11:
  %282 = phi i1 [ true, %idx.test.11 ], [ false, %idx.miss.11 ]
  %283 = select i1 %282, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %284 = call i8* @nish_str_concat(i8* %283, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %285 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %286 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %285, i64 0, i32 0
  %287 = load i64, i64* %286, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.12, align 8
  br label %idx.scan.12

idx.scan.12:
  %288 = load i64, i64* %idx.at.12, align 8
  %289 = icmp ult i64 %288, %287
  br i1 %289, label %idx.test.12, label %idx.miss.12

idx.test.12:
  %290 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %285, i64 0, i32 2
  %291 = load i8*, i8** %290, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %292 = bitcast i8* %291 to i64*
  %293 = getelementptr inbounds i64, i64* %292, i64 %288
  %294 = load i64, i64* %293, align 8, !alias.scope !4, !noalias !3, !tbaa !26
  %295 = icmp eq i64 %294, 1
  br i1 %295, label %idx.found.12, label %idx.next.12

idx.next.12:
  %296 = add i64 %288, 1
  store i64 %296, i64* %idx.at.12, align 8
  br label %idx.scan.12

idx.miss.12:
  br label %idx.found.12

idx.found.12:
  %297 = phi i1 [ true, %idx.test.12 ], [ false, %idx.miss.12 ]
  %298 = select i1 %297, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %299 = call i8* @nish_str_concat(i8* %284, i8* %298)
  call void @nish_print(i8* %299)
  %300 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 1, i64* %300, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %301 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 1, i64* %301, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %302 = bitcast [1 x i32]* %arr.data.6 to i8*
  %303 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %302, i8** %303, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %304 = bitcast i8* %302 to i32*
  %305 = getelementptr inbounds i32, i32* %304, i64 0
  store i32 1, i32* %305, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %suits.addr, align 8
  %306 = load %struct.nish_array*, %struct.nish_array** %suits.addr, align 8
  %307 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %306, i64 0, i32 0
  %308 = load i64, i64* %307, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.13, align 8
  br label %idx.scan.13

idx.scan.13:
  %309 = load i64, i64* %idx.at.13, align 8
  %310 = icmp ult i64 %309, %308
  br i1 %310, label %idx.test.13, label %idx.miss.13

idx.test.13:
  %311 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %306, i64 0, i32 2
  %312 = load i8*, i8** %311, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %313 = bitcast i8* %312 to i32*
  %314 = getelementptr inbounds i32, i32* %313, i64 %309
  %315 = load i32, i32* %314, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %316 = icmp eq i32 %315, 1
  br i1 %316, label %idx.found.13, label %idx.next.13

idx.next.13:
  %317 = add i64 %309, 1
  store i64 %317, i64* %idx.at.13, align 8
  br label %idx.scan.13

idx.miss.13:
  br label %idx.found.13

idx.found.13:
  %318 = phi i1 [ true, %idx.test.13 ], [ false, %idx.miss.13 ]
  %319 = select i1 %318, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %320 = call i8* @nish_str_concat(i8* %319, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %321 = load %struct.nish_array*, %struct.nish_array** %suits.addr, align 8
  %322 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %321, i64 0, i32 0
  %323 = load i64, i64* %322, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.14, align 8
  br label %idx.scan.14

idx.scan.14:
  %324 = load i64, i64* %idx.at.14, align 8
  %325 = icmp ult i64 %324, %323
  br i1 %325, label %idx.test.14, label %idx.miss.14

idx.test.14:
  %326 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %321, i64 0, i32 2
  %327 = load i8*, i8** %326, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %328 = bitcast i8* %327 to i32*
  %329 = getelementptr inbounds i32, i32* %328, i64 %324
  %330 = load i32, i32* %329, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %331 = icmp eq i32 %330, 0
  br i1 %331, label %idx.found.14, label %idx.next.14

idx.next.14:
  %332 = add i64 %324, 1
  store i64 %332, i64* %idx.at.14, align 8
  br label %idx.scan.14

idx.miss.14:
  br label %idx.found.14

idx.found.14:
  %333 = phi i1 [ true, %idx.test.14 ], [ false, %idx.miss.14 ]
  %334 = select i1 %333, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %335 = call i8* @nish_str_concat(i8* %320, i8* %334)
  call void @nish_print(i8* %335)
  %336 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 1, i64* %336, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %337 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 1, i64* %337, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %338 = bitcast [1 x i32]* %arr.data.7 to i8*
  %339 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %338, i8** %339, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %340 = bitcast i8* %338 to i32*
  %341 = getelementptr inbounds i32, i32* %340, i64 0
  store i32 1, i32* %341, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %units.addr, align 8
  %342 = load %struct.nish_array*, %struct.nish_array** %units.addr, align 8
  %343 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %342, i64 0, i32 0
  %344 = load i64, i64* %343, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.15, align 8
  br label %idx.scan.15

idx.scan.15:
  %345 = load i64, i64* %idx.at.15, align 8
  %346 = icmp ult i64 %345, %344
  br i1 %346, label %idx.test.15, label %idx.miss.15

idx.test.15:
  %347 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %342, i64 0, i32 2
  %348 = load i8*, i8** %347, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %349 = bitcast i8* %348 to i32*
  %350 = getelementptr inbounds i32, i32* %349, i64 %345
  %351 = load i32, i32* %350, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %352 = icmp eq i32 %351, 1
  br i1 %352, label %idx.found.15, label %idx.next.15

idx.next.15:
  %353 = add i64 %345, 1
  store i64 %353, i64* %idx.at.15, align 8
  br label %idx.scan.15

idx.miss.15:
  br label %idx.found.15

idx.found.15:
  %354 = phi i1 [ true, %idx.test.15 ], [ false, %idx.miss.15 ]
  %355 = select i1 %354, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %356 = call i8* @nish_str_concat(i8* %355, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %357 = load %struct.nish_array*, %struct.nish_array** %units.addr, align 8
  %358 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %357, i64 0, i32 0
  %359 = load i64, i64* %358, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.16, align 8
  br label %idx.scan.16

idx.scan.16:
  %360 = load i64, i64* %idx.at.16, align 8
  %361 = icmp ult i64 %360, %359
  br i1 %361, label %idx.test.16, label %idx.miss.16

idx.test.16:
  %362 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %357, i64 0, i32 2
  %363 = load i8*, i8** %362, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %364 = bitcast i8* %363 to i32*
  %365 = getelementptr inbounds i32, i32* %364, i64 %360
  %366 = load i32, i32* %365, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %367 = icmp eq i32 %366, 0
  br i1 %367, label %idx.found.16, label %idx.next.16

idx.next.16:
  %368 = add i64 %360, 1
  store i64 %368, i64* %idx.at.16, align 8
  br label %idx.scan.16

idx.miss.16:
  br label %idx.found.16

idx.found.16:
  %369 = phi i1 [ true, %idx.test.16 ], [ false, %idx.miss.16 ]
  %370 = select i1 %369, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %371 = call i8* @nish_str_concat(i8* %356, i8* %370)
  call void @nish_print(i8* %371)
  %372 = call i8* @nish_alloc_struct(i64 4)
  %373 = bitcast i8* %372 to %struct.Point*
  call void @Point.constructor(%struct.Point* %373, i32 1)
  store %struct.Point* %373, %struct.Point** %p.addr, align 8
  %374 = call i8* @nish_alloc_struct(i64 4)
  %375 = bitcast i8* %374 to %struct.Point*
  call void @Point.constructor(%struct.Point* %375, i32 1)
  %376 = load %struct.Point*, %struct.Point** %p.addr, align 8
  %377 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 2, i64* %377, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %378 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 2, i64* %378, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %379 = bitcast [2 x %struct.Point*]* %arr.data.8 to i8*
  %380 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %379, i8** %380, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %381 = bitcast i8* %379 to %struct.Point**
  %382 = getelementptr inbounds %struct.Point*, %struct.Point** %381, i64 0
  store %struct.Point* %375, %struct.Point** %382, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %383 = getelementptr inbounds %struct.Point*, %struct.Point** %381, i64 1
  store %struct.Point* %376, %struct.Point** %383, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %ps.addr, align 8
  %384 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %385 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  %386 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %385, i64 0, i32 2
  %387 = load i8*, i8** %386, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %388 = bitcast i8* %387 to %struct.Point**
  %389 = getelementptr inbounds %struct.Point*, %struct.Point** %388, i64 0
  %390 = load %struct.Point*, %struct.Point** %389, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %391 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %384, i64 0, i32 0
  %392 = load i64, i64* %391, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.17, align 8
  br label %idx.scan.17

idx.scan.17:
  %393 = load i64, i64* %idx.at.17, align 8
  %394 = icmp ult i64 %393, %392
  br i1 %394, label %idx.test.17, label %idx.miss.17

idx.test.17:
  %395 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %384, i64 0, i32 2
  %396 = load i8*, i8** %395, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %397 = bitcast i8* %396 to %struct.Point**
  %398 = getelementptr inbounds %struct.Point*, %struct.Point** %397, i64 %393
  %399 = load %struct.Point*, %struct.Point** %398, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %400 = icmp eq %struct.Point* %399, %390
  br i1 %400, label %idx.found.17, label %idx.next.17

idx.next.17:
  %401 = add i64 %393, 1
  store i64 %401, i64* %idx.at.17, align 8
  br label %idx.scan.17

idx.miss.17:
  br label %idx.found.17

idx.found.17:
  %402 = phi i1 [ true, %idx.test.17 ], [ false, %idx.miss.17 ]
  %403 = select i1 %402, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %404 = call i8* @nish_str_concat(i8* %403, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %405 = load %struct.nish_array*, %struct.nish_array** %ps.addr, align 8
  call void @Point.constructor(%struct.Point* %Point.obj, i32 1)
  %406 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %405, i64 0, i32 0
  %407 = load i64, i64* %406, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at.18, align 8
  br label %idx.scan.18

idx.scan.18:
  %408 = load i64, i64* %idx.at.18, align 8
  %409 = icmp ult i64 %408, %407
  br i1 %409, label %idx.test.18, label %idx.miss.18

idx.test.18:
  %410 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %405, i64 0, i32 2
  %411 = load i8*, i8** %410, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %412 = bitcast i8* %411 to %struct.Point**
  %413 = getelementptr inbounds %struct.Point*, %struct.Point** %412, i64 %408
  %414 = load %struct.Point*, %struct.Point** %413, align 8, !alias.scope !4, !noalias !3, !tbaa !19
  %415 = icmp eq %struct.Point* %414, %Point.obj
  br i1 %415, label %idx.found.18, label %idx.next.18

idx.next.18:
  %416 = add i64 %408, 1
  store i64 %416, i64* %idx.at.18, align 8
  br label %idx.scan.18

idx.miss.18:
  br label %idx.found.18

idx.found.18:
  %417 = phi i1 [ true, %idx.test.18 ], [ false, %idx.miss.18 ]
  %418 = select i1 %417, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  %419 = call i8* @nish_str_concat(i8* %404, i8* %418)
  call void @nish_print(i8* %419)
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
