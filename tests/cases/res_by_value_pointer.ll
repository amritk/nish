%struct.Point = type { i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.$Point.bool = type { i1, %struct.Point*, i1 }
%struct.nish_result.arr.i32.f64 = type { i1, %struct.nish_array*, double }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"item \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" is odd\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"pad \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"too few\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"full\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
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

define internal void @Point.constructor(%struct.Point* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %x) #0 {
entry:
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %this, i32 0, i32 0
  store i32 %x, i32* %0, align 4, !tbaa !4
  ret void
}

define internal { i1, i8*, i64 } @label(i32 noundef %n) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %n, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = call i8* @nish_str_from_i32(i32 %n)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %3)
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %4, i8** %6, align 8
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  ret { i1, i8*, i64 } %17
}

define internal { i1, i64, i8* } @half(i32 noundef %n) #1 {
entry:
  %0 = srem i32 %n, 2
  %1 = icmp ne i32 %0, 0
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i8* @nish_str_from_i32(i32 %n)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
  %4 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %3, 2
  ret { i1, i64, i8* } %4

if.end:
  %5 = ashr i32 %n, 1
  %6 = zext i32 %5 to i64
  %7 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %6, 1
  ret { i1, i64, i8* } %7
}

define internal { i1, i8*, i64 } @point(i32 noundef %n) #0 {
entry:
  %nish_result.$Point.bool.obj = alloca %struct.nish_result.$Point.bool, align 8
  %nish_result.$Point.bool.obj.1 = alloca %struct.nish_result.$Point.bool, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, i32 0, i32 2
  store i1 true, i1* %2, align 1
  br label %cond.end

cond.false:
  %3 = call i8* @nish_alloc_struct(i64 4)
  %4 = bitcast i8* %3 to %struct.Point*
  call void @Point.constructor(%struct.Point* %4, i32 %n)
  %5 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, i32 0, i32 0
  store i1 true, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, i32 0, i32 1
  store %struct.Point* %4, %struct.Point** %6, align 8
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.$Point.bool* [ %nish_result.$Point.bool.obj, %cond.true ], [ %nish_result.$Point.bool.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %7, i32 0, i32 2
  %12 = load i1, i1* %11, align 1
  %13 = zext i1 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %7, i32 0, i32 1
  %15 = load %struct.Point*, %struct.Point** %14, align 8
  %16 = bitcast %struct.Point* %15 to i8*
  %17 = insertvalue { i1, i8*, i64 } %10, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %13, 2
  ret { i1, i8*, i64 } %18
}

define internal { i1, i8*, i64 } @pair(i32 noundef %n) #1 {
entry:
  %nish_result.arr.i32.f64.obj = alloca %struct.nish_result.arr.i32.f64, align 8
  %nish_result.arr.i32.f64.obj.1 = alloca %struct.nish_result.arr.i32.f64, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = sitofp i32 %n to double
  %2 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, i32 0, i32 2
  store double %1, double* %3, align 8
  br label %cond.end

cond.false:
  %4 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %n, i32 1)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 2, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 2, i64* %10, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %11 = call i8* @nish_alloc_struct(i64 8)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %13 = bitcast i8* %11 to i32*
  %14 = getelementptr inbounds i32, i32* %13, i64 0
  store i32 %n, i32* %14, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %15 = getelementptr inbounds i32, i32* %13, i64 1
  store i32 %5, i32* %15, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %16 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, i32 0, i32 0
  store i1 true, i1* %16, align 1
  %17 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, i32 0, i32 1
  store %struct.nish_array* %8, %struct.nish_array** %17, align 8
  br label %cond.end

cond.end:
  %18 = phi %struct.nish_result.arr.i32.f64* [ %nish_result.arr.i32.f64.obj, %cond.true ], [ %nish_result.arr.i32.f64.obj.1, %ovf.ok ]
  %19 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %18, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = insertvalue { i1, i8*, i64 } undef, i1 %20, 0
  %22 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %18, i32 0, i32 2
  %23 = load double, double* %22, align 8
  %24 = bitcast double %23 to i64
  %25 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %18, i32 0, i32 1
  %26 = load %struct.nish_array*, %struct.nish_array** %25, align 8
  %27 = bitcast %struct.nish_array* %26 to i8*
  %28 = insertvalue { i1, i8*, i64 } %21, i8* %27, 1
  %29 = insertvalue { i1, i8*, i64 } %28, i64 %24, 2
  ret { i1, i8*, i64 } %29

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal { i1, i64, i8* } @handedOn({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i64, i8* } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %13 = load i8*, i8** %12, align 8
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = zext i32 %15 to i64
  %17 = insertvalue { i1, i64, i8* } %11, i64 %16, 1
  %18 = insertvalue { i1, i64, i8* } %17, i8* %13, 2
  ret { i1, i64, i8* } %18

if.end:
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %20 = load i8*, i8** %19, align 8
  %21 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %20, 2
  ret { i1, i64, i8* } %21
}

define internal { i1, i64, i8* } @quarter(i32 noundef %n) #1 {
entry:
  %h.addr = alloca i32, align 4
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = call { i1, i64, i8* } @half(i32 %n)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.propagate

res.propagate:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %11, 2
  ret { i1, i64, i8* } %12

res.ok:
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  store i32 %14, i32* %h.addr, align 4
  %15 = load i32, i32* %h.addr, align 4
  %16 = call { i1, i64, i8* } @half(i32 %15)
  %17 = extractvalue { i1, i64, i8* } %16, 0
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = extractvalue { i1, i64, i8* } %16, 1
  %20 = trunc i64 %19 to i32
  %21 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %20, i32* %21, align 4
  %22 = extractvalue { i1, i64, i8* } %16, 2
  %23 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %22, i8** %23, align 8
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  %26 = insertvalue { i1, i64, i8* } undef, i1 %25, 0
  %27 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  %28 = load i8*, i8** %27, align 8
  %29 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  %30 = load i32, i32* %29, align 4
  %31 = zext i32 %30 to i64
  %32 = insertvalue { i1, i64, i8* } %26, i64 %31, 1
  %33 = insertvalue { i1, i64, i8* } %32, i8* %28, 2
  ret { i1, i64, i8* } %33
}

define internal { i1, i64, i8* } @padded(i32 noundef %n, i8* noundef nonnull noalias readonly align 8 %why) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %pad.addr = alloca i8*, align 8
  %v.addr = alloca i32, align 4
  %0 = icmp sgt i32 %n, 3
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %why, i8** %4, align 8
  br label %cond.end

cond.end:
  %5 = phi %struct.nish_result.i32.str* [ %nish_result.i32.str.obj, %cond.true ], [ %nish_result.i32.str.obj.1, %cond.false ]
  store %struct.nish_result.i32.str* %5, %struct.nish_result.i32.str** %r.addr, align 8
  %6 = call i8* @nish_str_from_i32(i32 %n)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* %6)
  store i8* %7, i8** %pad.addr, align 8
  %8 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %res.ok, label %res.propagate

res.propagate:
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %12, 2
  ret { i1, i64, i8* } %13

res.ok:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  store i32 %15, i32* %v.addr, align 4
  %16 = load i32, i32* %v.addr, align 4
  %17 = load i8*, i8** %pad.addr, align 8
  %18 = bitcast i8* %17 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = trunc i64 %19 to i32
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok

ovf.ok:
  %24 = zext i32 %22 to i64
  %25 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %24, 1
  ret { i1, i64, i8* } %25

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal { i1, i64, i8* } @filled(i32 noundef %n, i8* noundef nonnull noalias readonly align 8 %why) #1 {
entry:
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %pad.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* %3)
  store i8* %4, i8** %pad.addr, align 8
  %5 = load i32, i32* %total.addr, align 4
  %6 = load i8*, i8** %pad.addr, align 8
  %7 = bitcast i8* %6 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = trunc i64 %8 to i32
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %5, i32 %9)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %11, i32* %total.addr, align 4
  %13 = load i32, i32* %total.addr, align 4
  %14 = icmp sgt i32 %13, 20
  br i1 %14, label %if.then, label %if.end

if.then:
  %15 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %why, 2
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i64, i8* } %15

if.end:
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %18 = load i32, i32* %total.addr, align 4
  %19 = zext i32 %18 to i64
  %20 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %19, 1
  call void @nish_arena_release(i64 %arena.mark)
  ret { i1, i64, i8* } %20

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @show({ i1, i64, i8* } %r) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.3 to i8*), i8* %12)
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %15 = load i8*, i8** %14, align 8
  %16 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %15)
  br label %cond.end

cond.end:
  %17 = phi i8* [ %13, %cond.true ], [ %16, %cond.false ]
  call void @nish_print(i8* %17)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %l.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.2 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.3 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.4 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.5 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.6 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.7 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.8 = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.9 = alloca %struct.nish_result.i32.str, align 8
  %p.addr = alloca %struct.nish_result.$Point.bool*, align 8
  %nish_result.$Point.bool.obj = alloca %struct.nish_result.$Point.bool, align 8
  %q.addr = alloca %struct.nish_result.$Point.bool*, align 8
  %nish_result.$Point.bool.obj.1 = alloca %struct.nish_result.$Point.bool, align 8
  %a.addr = alloca %struct.nish_result.arr.i32.f64*, align 8
  %nish_result.arr.i32.f64.obj = alloca %struct.nish_result.arr.i32.f64, align 8
  %b.addr = alloca %struct.nish_result.arr.i32.f64*, align 8
  %nish_result.arr.i32.f64.obj.1 = alloca %struct.nish_result.arr.i32.f64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i8*, i64 } @label(i32 7)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i8* [ %11, %res.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %res.alt ]
  call void @nish_print(i8* %12)
  %13 = call { i1, i8*, i64 } @label(i32 -3)
  %14 = extractvalue { i1, i8*, i64 } %13, 0
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = extractvalue { i1, i8*, i64 } %13, 1
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %16, i8** %17, align 8
  %18 = extractvalue { i1, i8*, i64 } %13, 2
  %19 = trunc i64 %18 to i32
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %19, i32* %20, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, %struct.nish_result.str.i32** %l.addr, align 8
  %21 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %l.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = xor i1 %23, true
  %25 = call i1 @llvm.expect.i1(i1 %24, i1 false)
  br i1 %25, label %if.then, label %if.end

if.then:
  %26 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %l.addr, align 8
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %26, i32 0, i32 2
  %28 = load i32, i32* %27, align 4
  %29 = call i8* @nish_str_from_i32(i32 %28)
  call void @nish_print(i8* %29)
  br label %if.end

if.end:
  %30 = call { i1, i64, i8* } @half(i32 10)
  %31 = extractvalue { i1, i64, i8* } %30, 0
  %32 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %31, i1* %32, align 1
  %33 = extractvalue { i1, i64, i8* } %30, 1
  %34 = trunc i64 %33 to i32
  %35 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %34, i32* %35, align 4
  %36 = extractvalue { i1, i64, i8* } %30, 2
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %36, i8** %37, align 8
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %39 = load i1, i1* %38, align 1
  %40 = insertvalue { i1, i64, i8* } undef, i1 %39, 0
  %41 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %42 = load i8*, i8** %41, align 8
  %43 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %44 = load i32, i32* %43, align 4
  %45 = zext i32 %44 to i64
  %46 = insertvalue { i1, i64, i8* } %40, i64 %45, 1
  %47 = insertvalue { i1, i64, i8* } %46, i8* %42, 2
  %48 = call { i1, i64, i8* } @handedOn({ i1, i64, i8* } %47)
  %49 = extractvalue { i1, i64, i8* } %48, 0
  %50 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %49, i1* %50, align 1
  %51 = extractvalue { i1, i64, i8* } %48, 1
  %52 = trunc i64 %51 to i32
  %53 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %52, i32* %53, align 4
  %54 = extractvalue { i1, i64, i8* } %48, 2
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %54, i8** %55, align 8
  %56 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  %58 = insertvalue { i1, i64, i8* } undef, i1 %57, 0
  %59 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  %60 = load i8*, i8** %59, align 8
  %61 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  %62 = load i32, i32* %61, align 4
  %63 = zext i32 %62 to i64
  %64 = insertvalue { i1, i64, i8* } %58, i64 %63, 1
  %65 = insertvalue { i1, i64, i8* } %64, i8* %60, 2
  call void @show({ i1, i64, i8* } %65)
  %66 = call { i1, i64, i8* } @half(i32 11)
  %67 = extractvalue { i1, i64, i8* } %66, 0
  %68 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  store i1 %67, i1* %68, align 1
  %69 = extractvalue { i1, i64, i8* } %66, 1
  %70 = trunc i64 %69 to i32
  %71 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  store i32 %70, i32* %71, align 4
  %72 = extractvalue { i1, i64, i8* } %66, 2
  %73 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  store i8* %72, i8** %73, align 8
  %74 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = insertvalue { i1, i64, i8* } undef, i1 %75, 0
  %77 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 2
  %78 = load i8*, i8** %77, align 8
  %79 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.2, i32 0, i32 1
  %80 = load i32, i32* %79, align 4
  %81 = zext i32 %80 to i64
  %82 = insertvalue { i1, i64, i8* } %76, i64 %81, 1
  %83 = insertvalue { i1, i64, i8* } %82, i8* %78, 2
  %84 = call { i1, i64, i8* } @handedOn({ i1, i64, i8* } %83)
  %85 = extractvalue { i1, i64, i8* } %84, 0
  %86 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  store i1 %85, i1* %86, align 1
  %87 = extractvalue { i1, i64, i8* } %84, 1
  %88 = trunc i64 %87 to i32
  %89 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  store i32 %88, i32* %89, align 4
  %90 = extractvalue { i1, i64, i8* } %84, 2
  %91 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  store i8* %90, i8** %91, align 8
  %92 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 0
  %93 = load i1, i1* %92, align 1
  %94 = insertvalue { i1, i64, i8* } undef, i1 %93, 0
  %95 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 2
  %96 = load i8*, i8** %95, align 8
  %97 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.3, i32 0, i32 1
  %98 = load i32, i32* %97, align 4
  %99 = zext i32 %98 to i64
  %100 = insertvalue { i1, i64, i8* } %94, i64 %99, 1
  %101 = insertvalue { i1, i64, i8* } %100, i8* %96, 2
  call void @show({ i1, i64, i8* } %101)
  %102 = call { i1, i64, i8* } @quarter(i32 12)
  %103 = extractvalue { i1, i64, i8* } %102, 0
  %104 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 0
  store i1 %103, i1* %104, align 1
  %105 = extractvalue { i1, i64, i8* } %102, 1
  %106 = trunc i64 %105 to i32
  %107 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 1
  store i32 %106, i32* %107, align 4
  %108 = extractvalue { i1, i64, i8* } %102, 2
  %109 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 2
  store i8* %108, i8** %109, align 8
  %110 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 0
  %111 = load i1, i1* %110, align 1
  %112 = insertvalue { i1, i64, i8* } undef, i1 %111, 0
  %113 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 2
  %114 = load i8*, i8** %113, align 8
  %115 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.4, i32 0, i32 1
  %116 = load i32, i32* %115, align 4
  %117 = zext i32 %116 to i64
  %118 = insertvalue { i1, i64, i8* } %112, i64 %117, 1
  %119 = insertvalue { i1, i64, i8* } %118, i8* %114, 2
  call void @show({ i1, i64, i8* } %119)
  %120 = call { i1, i64, i8* } @quarter(i32 14)
  %121 = extractvalue { i1, i64, i8* } %120, 0
  %122 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 0
  store i1 %121, i1* %122, align 1
  %123 = extractvalue { i1, i64, i8* } %120, 1
  %124 = trunc i64 %123 to i32
  %125 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 1
  store i32 %124, i32* %125, align 4
  %126 = extractvalue { i1, i64, i8* } %120, 2
  %127 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 2
  store i8* %126, i8** %127, align 8
  %128 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 0
  %129 = load i1, i1* %128, align 1
  %130 = insertvalue { i1, i64, i8* } undef, i1 %129, 0
  %131 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 2
  %132 = load i8*, i8** %131, align 8
  %133 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.5, i32 0, i32 1
  %134 = load i32, i32* %133, align 4
  %135 = zext i32 %134 to i64
  %136 = insertvalue { i1, i64, i8* } %130, i64 %135, 1
  %137 = insertvalue { i1, i64, i8* } %136, i8* %132, 2
  call void @show({ i1, i64, i8* } %137)
  %138 = call { i1, i64, i8* } @padded(i32 1, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %139 = extractvalue { i1, i64, i8* } %138, 0
  %140 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 0
  store i1 %139, i1* %140, align 1
  %141 = extractvalue { i1, i64, i8* } %138, 1
  %142 = trunc i64 %141 to i32
  %143 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 1
  store i32 %142, i32* %143, align 4
  %144 = extractvalue { i1, i64, i8* } %138, 2
  %145 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 2
  store i8* %144, i8** %145, align 8
  %146 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 0
  %147 = load i1, i1* %146, align 1
  %148 = insertvalue { i1, i64, i8* } undef, i1 %147, 0
  %149 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 2
  %150 = load i8*, i8** %149, align 8
  %151 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.6, i32 0, i32 1
  %152 = load i32, i32* %151, align 4
  %153 = zext i32 %152 to i64
  %154 = insertvalue { i1, i64, i8* } %148, i64 %153, 1
  %155 = insertvalue { i1, i64, i8* } %154, i8* %150, 2
  call void @show({ i1, i64, i8* } %155)
  %156 = call { i1, i64, i8* } @padded(i32 10, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %157 = extractvalue { i1, i64, i8* } %156, 0
  %158 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 0
  store i1 %157, i1* %158, align 1
  %159 = extractvalue { i1, i64, i8* } %156, 1
  %160 = trunc i64 %159 to i32
  %161 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 1
  store i32 %160, i32* %161, align 4
  %162 = extractvalue { i1, i64, i8* } %156, 2
  %163 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 2
  store i8* %162, i8** %163, align 8
  %164 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 0
  %165 = load i1, i1* %164, align 1
  %166 = insertvalue { i1, i64, i8* } undef, i1 %165, 0
  %167 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 2
  %168 = load i8*, i8** %167, align 8
  %169 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.7, i32 0, i32 1
  %170 = load i32, i32* %169, align 4
  %171 = zext i32 %170 to i64
  %172 = insertvalue { i1, i64, i8* } %166, i64 %171, 1
  %173 = insertvalue { i1, i64, i8* } %172, i8* %168, 2
  call void @show({ i1, i64, i8* } %173)
  %174 = call { i1, i64, i8* } @filled(i32 9, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %175 = extractvalue { i1, i64, i8* } %174, 0
  %176 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 0
  store i1 %175, i1* %176, align 1
  %177 = extractvalue { i1, i64, i8* } %174, 1
  %178 = trunc i64 %177 to i32
  %179 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 1
  store i32 %178, i32* %179, align 4
  %180 = extractvalue { i1, i64, i8* } %174, 2
  %181 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 2
  store i8* %180, i8** %181, align 8
  %182 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 0
  %183 = load i1, i1* %182, align 1
  %184 = insertvalue { i1, i64, i8* } undef, i1 %183, 0
  %185 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 2
  %186 = load i8*, i8** %185, align 8
  %187 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.8, i32 0, i32 1
  %188 = load i32, i32* %187, align 4
  %189 = zext i32 %188 to i64
  %190 = insertvalue { i1, i64, i8* } %184, i64 %189, 1
  %191 = insertvalue { i1, i64, i8* } %190, i8* %186, 2
  call void @show({ i1, i64, i8* } %191)
  %192 = call { i1, i64, i8* } @filled(i32 3, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*))
  %193 = extractvalue { i1, i64, i8* } %192, 0
  %194 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 0
  store i1 %193, i1* %194, align 1
  %195 = extractvalue { i1, i64, i8* } %192, 1
  %196 = trunc i64 %195 to i32
  %197 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 1
  store i32 %196, i32* %197, align 4
  %198 = extractvalue { i1, i64, i8* } %192, 2
  %199 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 2
  store i8* %198, i8** %199, align 8
  %200 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 0
  %201 = load i1, i1* %200, align 1
  %202 = insertvalue { i1, i64, i8* } undef, i1 %201, 0
  %203 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 2
  %204 = load i8*, i8** %203, align 8
  %205 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.9, i32 0, i32 1
  %206 = load i32, i32* %205, align 4
  %207 = zext i32 %206 to i64
  %208 = insertvalue { i1, i64, i8* } %202, i64 %207, 1
  %209 = insertvalue { i1, i64, i8* } %208, i8* %204, 2
  call void @show({ i1, i64, i8* } %209)
  %210 = call { i1, i8*, i64 } @point(i32 4)
  %211 = extractvalue { i1, i8*, i64 } %210, 0
  %212 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, i32 0, i32 0
  store i1 %211, i1* %212, align 1
  %213 = extractvalue { i1, i8*, i64 } %210, 1
  %214 = bitcast i8* %213 to %struct.Point*
  %215 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, i32 0, i32 1
  store %struct.Point* %214, %struct.Point** %215, align 8
  %216 = extractvalue { i1, i8*, i64 } %210, 2
  %217 = trunc i64 %216 to i1
  %218 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, i32 0, i32 2
  store i1 %217, i1* %218, align 1
  store %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj, %struct.nish_result.$Point.bool** %p.addr, align 8
  %219 = call { i1, i8*, i64 } @point(i32 -4)
  %220 = extractvalue { i1, i8*, i64 } %219, 0
  %221 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, i32 0, i32 0
  store i1 %220, i1* %221, align 1
  %222 = extractvalue { i1, i8*, i64 } %219, 1
  %223 = bitcast i8* %222 to %struct.Point*
  %224 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, i32 0, i32 1
  store %struct.Point* %223, %struct.Point** %224, align 8
  %225 = extractvalue { i1, i8*, i64 } %219, 2
  %226 = trunc i64 %225 to i1
  %227 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, i32 0, i32 2
  store i1 %226, i1* %227, align 1
  store %struct.nish_result.$Point.bool* %nish_result.$Point.bool.obj.1, %struct.nish_result.$Point.bool** %q.addr, align 8
  %228 = load %struct.nish_result.$Point.bool*, %struct.nish_result.$Point.bool** %p.addr, align 8
  %229 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %228, i32 0, i32 0
  %230 = load i1, i1* %229, align 1
  %231 = call i1 @llvm.expect.i1(i1 %230, i1 true)
  br i1 %231, label %land.rhs, label %land.end

land.rhs:
  %232 = load %struct.nish_result.$Point.bool*, %struct.nish_result.$Point.bool** %q.addr, align 8
  %233 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %232, i32 0, i32 0
  %234 = load i1, i1* %233, align 1
  %235 = xor i1 %234, true
  %236 = call i1 @llvm.expect.i1(i1 %235, i1 false)
  br label %land.end

land.end:
  %237 = phi i1 [ false, %if.end ], [ %236, %land.rhs ]
  br i1 %237, label %if.then.1, label %if.end.1

if.then.1:
  %238 = load %struct.nish_result.$Point.bool*, %struct.nish_result.$Point.bool** %p.addr, align 8
  %239 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %238, i32 0, i32 1
  %240 = load %struct.Point*, %struct.Point** %239, align 8
  %241 = getelementptr inbounds %struct.Point, %struct.Point* %240, i32 0, i32 0
  %242 = load i32, i32* %241, align 4, !tbaa !4
  %243 = call i8* @nish_str_from_i32(i32 %242)
  call void @nish_print(i8* %243)
  %244 = load %struct.nish_result.$Point.bool*, %struct.nish_result.$Point.bool** %q.addr, align 8
  %245 = getelementptr inbounds %struct.nish_result.$Point.bool, %struct.nish_result.$Point.bool* %244, i32 0, i32 2
  %246 = load i1, i1* %245, align 1
  %247 = select i1 %246, i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*)
  call void @nish_print(i8* %247)
  br label %if.end.1

if.end.1:
  %248 = call { i1, i8*, i64 } @pair(i32 8)
  %249 = extractvalue { i1, i8*, i64 } %248, 0
  %250 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, i32 0, i32 0
  store i1 %249, i1* %250, align 1
  %251 = extractvalue { i1, i8*, i64 } %248, 1
  %252 = bitcast i8* %251 to %struct.nish_array*
  %253 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, i32 0, i32 1
  store %struct.nish_array* %252, %struct.nish_array** %253, align 8
  %254 = extractvalue { i1, i8*, i64 } %248, 2
  %255 = bitcast i64 %254 to double
  %256 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, i32 0, i32 2
  store double %255, double* %256, align 8
  store %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj, %struct.nish_result.arr.i32.f64** %a.addr, align 8
  %257 = load %struct.nish_result.arr.i32.f64*, %struct.nish_result.arr.i32.f64** %a.addr, align 8
  %258 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %257, i32 0, i32 0
  %259 = load i1, i1* %258, align 1
  %260 = call i1 @llvm.expect.i1(i1 %259, i1 true)
  br i1 %260, label %if.then.2, label %if.end.2

if.then.2:
  %261 = load %struct.nish_result.arr.i32.f64*, %struct.nish_result.arr.i32.f64** %a.addr, align 8
  %262 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %261, i32 0, i32 1
  %263 = load %struct.nish_array*, %struct.nish_array** %262, align 8
  %264 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %263, i64 0, i32 0
  %265 = load i64, i64* %264, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %266 = icmp ult i64 1, %265
  br i1 %266, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 1, i64 %265)
  unreachable

bounds.ok:
  %267 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %263, i64 0, i32 2
  %268 = load i8*, i8** %267, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %269 = bitcast i8* %268 to i32*
  %270 = getelementptr inbounds i32, i32* %269, i64 1
  %271 = load i32, i32* %270, align 4, !alias.scope !9, !noalias !8, !tbaa !17
  %272 = call i8* @nish_str_from_i32(i32 %271)
  call void @nish_print(i8* %272)
  br label %if.end.2

if.end.2:
  %273 = call { i1, i8*, i64 } @pair(i32 -8)
  %274 = extractvalue { i1, i8*, i64 } %273, 0
  %275 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, i32 0, i32 0
  store i1 %274, i1* %275, align 1
  %276 = extractvalue { i1, i8*, i64 } %273, 1
  %277 = bitcast i8* %276 to %struct.nish_array*
  %278 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, i32 0, i32 1
  store %struct.nish_array* %277, %struct.nish_array** %278, align 8
  %279 = extractvalue { i1, i8*, i64 } %273, 2
  %280 = bitcast i64 %279 to double
  %281 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, i32 0, i32 2
  store double %280, double* %281, align 8
  store %struct.nish_result.arr.i32.f64* %nish_result.arr.i32.f64.obj.1, %struct.nish_result.arr.i32.f64** %b.addr, align 8
  %282 = load %struct.nish_result.arr.i32.f64*, %struct.nish_result.arr.i32.f64** %b.addr, align 8
  %283 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %282, i32 0, i32 0
  %284 = load i1, i1* %283, align 1
  %285 = xor i1 %284, true
  %286 = call i1 @llvm.expect.i1(i1 %285, i1 false)
  br i1 %286, label %if.then.3, label %if.end.3

if.then.3:
  %287 = load %struct.nish_result.arr.i32.f64*, %struct.nish_result.arr.i32.f64** %b.addr, align 8
  %288 = getelementptr inbounds %struct.nish_result.arr.i32.f64, %struct.nish_result.arr.i32.f64* %287, i32 0, i32 2
  %289 = load double, double* %288, align 8
  %290 = call i8* @nish_str_from_f64(double %289)
  call void @nish_print(i8* %290)
  br label %if.end.3

if.end.3:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Point", !2, i64 0}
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
!16 = !{!"element i32", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
