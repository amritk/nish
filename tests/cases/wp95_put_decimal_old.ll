%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c":\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #3
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare i64 @llvm.smax.i64(i64, i64) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal noundef i32 @putI32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %neg.addr = alloca i1, align 1
  %u.addr = alloca i32, align 4
  %m.addr = alloca i32, align 4
  %digits.addr = alloca i32, align 4
  %t.addr = alloca i32, align 4
  %len.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %0 = icmp slt i32 %v, 0
  store i1 %0, i1* %neg.addr, align 1
  store i32 %v, i32* %u.addr, align 4
  %1 = load i1, i1* %neg.addr, align 1
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = load i32, i32* %u.addr, align 4
  %3 = sub i32 0, %2
  br label %cond.end

cond.false:
  %4 = load i32, i32* %u.addr, align 4
  br label %cond.end

cond.end:
  %5 = phi i32 [ %3, %cond.true ], [ %4, %cond.false ]
  store i32 %5, i32* %m.addr, align 4
  store i32 1, i32* %digits.addr, align 4
  %6 = load i32, i32* %m.addr, align 4
  store i32 %6, i32* %t.addr, align 4
  br label %while.cond

while.cond:
  %7 = load i32, i32* %t.addr, align 4
  %8 = icmp uge i32 %7, 10
  br i1 %8, label %while.body, label %while.end

while.body:
  %9 = load i32, i32* %t.addr, align 4
  %10 = udiv i32 %9, 10
  store i32 %10, i32* %t.addr, align 4
  %11 = load i32, i32* %digits.addr, align 4
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %11, i32 1)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %13, i32* %digits.addr, align 4
  br label %while.cond

while.end:
  %15 = load i1, i1* %neg.addr, align 1
  br i1 %15, label %cond.true.1, label %cond.false.1

cond.true.1:
  %16 = load i32, i32* %digits.addr, align 4
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 1)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  br label %cond.end.1

cond.false.1:
  %20 = load i32, i32* %digits.addr, align 4
  br label %cond.end.1

cond.end.1:
  %21 = phi i32 [ %18, %ovf.ok.1 ], [ %20, %cond.false.1 ]
  store i32 %21, i32* %len.addr, align 4
  %22 = icmp slt i32 %at, 0
  br i1 %22, label %lor.end, label %lor.rhs

lor.rhs:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = load i32, i32* %len.addr, align 4
  %27 = sub nsw i32 %25, %26
  %28 = icmp sgt i32 %at, %27
  br label %lor.end

lor.end:
  %29 = phi i1 [ true, %cond.end.1 ], [ %28, %lor.rhs ]
  br i1 %29, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %30 = load i1, i1* %neg.addr, align 1
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  %31 = sext i32 %at to i64
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = icmp ult i64 %31, %33
  br i1 %34, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %31, i64 %33)
  unreachable

bounds.ok:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %31
  store i8 45, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.1

if.end.1:
  %39 = load i32, i32* %len.addr, align 4
  %40 = add nsw i32 %at, %39
  store i32 %40, i32* %end.addr, align 4
  %41 = load i32, i32* %end.addr, align 4
  %42 = sub nsw i32 %41, 1
  store i32 %42, i32* %k.addr, align 4
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %47 = load i32, i32* %k.addr, align 4
  %48 = icmp sge i32 %47, %at
  br i1 %48, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %49 = load i32, i32* %k.addr, align 4
  %50 = trunc i64 %44 to i32
  %51 = icmp slt i32 %49, %50
  br label %land.end.1

land.end.1:
  %52 = phi i1 [ false, %for.cond ], [ %51, %land.rhs.1 ]
  br i1 %52, label %land.rhs, label %land.end

land.rhs:
  %53 = load i32, i32* %digits.addr, align 4
  %54 = icmp sgt i32 %53, 0
  br label %land.end

land.end:
  %55 = phi i1 [ false, %land.end.1 ], [ %54, %land.rhs ]
  br i1 %55, label %for.body, label %for.end

for.body:
  %56 = load i32, i32* %k.addr, align 4
  %57 = sext i32 %56 to i64
  %58 = load i32, i32* %m.addr, align 4
  %59 = urem i32 %58, 10
  %60 = add i32 48, %59
  %61 = trunc i32 %60 to i8
  %62 = icmp ult i64 %57, %44
  br i1 %62, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %57, i64 %44)
  unreachable

bounds.ok.1:
  %63 = bitcast i8* %46 to i8*
  %64 = getelementptr inbounds i8, i8* %63, i64 %57
  store i8 %61, i8* %64, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %65 = load i32, i32* %m.addr, align 4
  %66 = udiv i32 %65, 10
  store i32 %66, i32* %m.addr, align 4
  %67 = load i32, i32* %digits.addr, align 4
  %68 = sub nsw i32 %67, 1
  store i32 %68, i32* %digits.addr, align 4
  br label %for.inc

for.inc:
  %69 = load i32, i32* %k.addr, align 4
  %70 = sub nsw i32 %69, 1
  store i32 %70, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %71 = load i32, i32* %end.addr, align 4
  ret i32 %71

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @putI64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, i64 noundef %v) #0 {
entry:
  %neg.addr = alloca i1, align 1
  %u.addr = alloca i64, align 8
  %m.addr = alloca i64, align 8
  %digits.addr = alloca i32, align 4
  %t.addr = alloca i64, align 8
  %len.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %0 = sext i32 0 to i64
  %1 = icmp slt i64 %v, %0
  store i1 %1, i1* %neg.addr, align 1
  store i64 %v, i64* %u.addr, align 8
  %2 = load i1, i1* %neg.addr, align 1
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = sext i32 0 to i64
  %4 = load i64, i64* %u.addr, align 8
  %5 = sub i64 %3, %4
  br label %cond.end

cond.false:
  %6 = load i64, i64* %u.addr, align 8
  br label %cond.end

cond.end:
  %7 = phi i64 [ %5, %cond.true ], [ %6, %cond.false ]
  store i64 %7, i64* %m.addr, align 8
  store i32 1, i32* %digits.addr, align 4
  %8 = load i64, i64* %m.addr, align 8
  store i64 %8, i64* %t.addr, align 8
  br label %while.cond

while.cond:
  %9 = load i64, i64* %t.addr, align 8
  %10 = sext i32 10 to i64
  %11 = icmp uge i64 %9, %10
  br i1 %11, label %while.body, label %while.end

while.body:
  %12 = load i64, i64* %t.addr, align 8
  %13 = sext i32 10 to i64
  %14 = udiv i64 %12, %13
  store i64 %14, i64* %t.addr, align 8
  %15 = load i32, i32* %digits.addr, align 4
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 1)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %17, i32* %digits.addr, align 4
  br label %while.cond

while.end:
  %19 = load i1, i1* %neg.addr, align 1
  br i1 %19, label %cond.true.1, label %cond.false.1

cond.true.1:
  %20 = load i32, i32* %digits.addr, align 4
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %20, i32 1)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  br label %cond.end.1

cond.false.1:
  %24 = load i32, i32* %digits.addr, align 4
  br label %cond.end.1

cond.end.1:
  %25 = phi i32 [ %22, %ovf.ok.1 ], [ %24, %cond.false.1 ]
  store i32 %25, i32* %len.addr, align 4
  %26 = icmp slt i32 %at, 0
  br i1 %26, label %lor.end, label %lor.rhs

lor.rhs:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = trunc i64 %28 to i32
  %30 = load i32, i32* %len.addr, align 4
  %31 = sub nsw i32 %29, %30
  %32 = icmp sgt i32 %at, %31
  br label %lor.end

lor.end:
  %33 = phi i1 [ true, %cond.end.1 ], [ %32, %lor.rhs ]
  br i1 %33, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %34 = load i1, i1* %neg.addr, align 1
  br i1 %34, label %if.then.1, label %if.end.1

if.then.1:
  %35 = sext i32 %at to i64
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = icmp ult i64 %35, %37
  br i1 %38, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %35, i64 %37)
  unreachable

bounds.ok:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %40 to i8*
  %42 = getelementptr inbounds i8, i8* %41, i64 %35
  store i8 45, i8* %42, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.1

if.end.1:
  %43 = load i32, i32* %len.addr, align 4
  %44 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %at, i32 %43)
  %45 = extractvalue { i32, i1 } %44, 0
  %46 = extractvalue { i32, i1 } %44, 1
  br i1 %46, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %45, i32* %end.addr, align 4
  %47 = load i32, i32* %end.addr, align 4
  %48 = sub nsw i32 %47, 1
  store i32 %48, i32* %k.addr, align 4
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %53 = load i32, i32* %k.addr, align 4
  %54 = icmp sge i32 %53, %at
  br i1 %54, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %55 = load i32, i32* %k.addr, align 4
  %56 = trunc i64 %50 to i32
  %57 = icmp slt i32 %55, %56
  br label %land.end.1

land.end.1:
  %58 = phi i1 [ false, %for.cond ], [ %57, %land.rhs.1 ]
  br i1 %58, label %land.rhs, label %land.end

land.rhs:
  %59 = load i32, i32* %digits.addr, align 4
  %60 = icmp sgt i32 %59, 0
  br label %land.end

land.end:
  %61 = phi i1 [ false, %land.end.1 ], [ %60, %land.rhs ]
  br i1 %61, label %for.body, label %for.end

for.body:
  %62 = load i32, i32* %k.addr, align 4
  %63 = sext i32 %62 to i64
  %64 = sext i32 48 to i64
  %65 = load i64, i64* %m.addr, align 8
  %66 = sext i32 10 to i64
  %67 = urem i64 %65, %66
  %68 = add i64 %64, %67
  %69 = trunc i64 %68 to i8
  %70 = icmp ult i64 %63, %50
  br i1 %70, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %63, i64 %50)
  unreachable

bounds.ok.1:
  %71 = bitcast i8* %52 to i8*
  %72 = getelementptr inbounds i8, i8* %71, i64 %63
  store i8 %69, i8* %72, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %73 = load i64, i64* %m.addr, align 8
  %74 = sext i32 10 to i64
  %75 = udiv i64 %73, %74
  store i64 %75, i64* %m.addr, align 8
  %76 = load i32, i32* %digits.addr, align 4
  %77 = sub nsw i32 %76, 1
  store i32 %77, i32* %digits.addr, align 4
  br label %for.inc

for.inc:
  %78 = load i32, i32* %k.addr, align 4
  %79 = sub nsw i32 %78, 1
  store i32 %79, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %80 = load i32, i32* %end.addr, align 4
  ret i32 %80

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @digest(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %dst, i32 noundef %end) #0 {
entry:
  %h.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %h.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, %end
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i64 %1 to i32
  %8 = icmp slt i32 %6, %7
  br label %land.end

land.end:
  %9 = phi i1 [ false, %for.cond ], [ %8, %land.rhs ]
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %h.addr, align 4
  %11 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %10, i32 31)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %3 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %15
  %18 = load i8, i8* %17, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = zext i8 %18 to i32
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %12, i32 %19)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %23 = srem i32 %21, 1000003
  store i32 %23, i32* %h.addr, align 4
  br label %for.inc

for.inc:
  %24 = load i32, i32* %i.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %26 = load i32, i32* %h.addr, align 4
  ret i32 %26

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define noundef i32 @nish_main() #0 {
entry:
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [24 x i8], align 8
  %short.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i8], align 8
  %min32.addr = alloca i32, align 4
  %min64.addr = alloca i64, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %v.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [4 x i32], align 8
  %end.addr = alloca i32, align 4
  %v.addr.1 = alloca i64, align 8
  %forof.idx.1 = alloca i64, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [4 x i64], align 8
  %end.addr.1 = alloca i32, align 4
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 24, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 24, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [24 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 24, i1 false), !alias.scope !4, !noalias !3
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %buf.addr, align 8
  %4 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = sub i64 %6, 0
  %8 = call i64 @llvm.smax.i64(i64 %7, i64 0)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 0
  call void @llvm.memset.p0i8.i64(i8* %12, i8 0, i64 %8, i1 false), !alias.scope !4, !noalias !3
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %15 = bitcast [10 x i8]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %15, i8 0, i64 10, i1 false), !alias.scope !4, !noalias !3
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %15, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %short.addr, align 8
  %17 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = sub i64 %19, 0
  %21 = call i64 @llvm.smax.i64(i64 %20, i64 0)
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 0
  call void @llvm.memset.p0i8.i64(i8* %25, i8 0, i64 %21, i1 false), !alias.scope !4, !noalias !3
  store i32 -2147483648, i32* %min32.addr, align 4
  %26 = sext i32 -1 to i64
  %27 = sext i32 63 to i64
  %28 = and i64 %27, 63
  %29 = shl i64 %26, %28
  store i64 %29, i64* %min64.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %parts.addr, align 8
  %33 = load i32, i32* %min32.addr, align 4
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 4, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 4, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %36 = bitcast [4 x i32]* %arr.data.2 to i8*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %36, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = bitcast i8* %36 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 0
  store i32 0, i32* %39, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %40 = getelementptr inbounds i32, i32* %38, i64 1
  store i32 -305, i32* %40, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %41 = getelementptr inbounds i32, i32* %38, i64 2
  store i32 %33, i32* %41, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  %42 = getelementptr inbounds i32, i32* %38, i64 3
  store i32 2147483647, i32* %42, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %43 = load i64, i64* %forof.idx, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = icmp ult i64 %43, %45
  br i1 %46, label %forof.body, label %forof.end

forof.body:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = bitcast i8* %48 to i32*
  %50 = getelementptr inbounds i32, i32* %49, i64 %43
  %51 = load i32, i32* %50, align 4, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 %51, i32* %v.addr, align 4
  %52 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %53 = load i32, i32* %v.addr, align 4
  %54 = call i32 @putI32(%struct.nish_array* %52, i32 0, i32 %53)
  store i32 %54, i32* %end.addr, align 4
  %55 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %56 = load i32, i32* %end.addr, align 4
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %59 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %60 = load i32, i32* %end.addr, align 4
  %61 = call i32 @digest(%struct.nish_array* %59, i32 %60)
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %58, i8* %62)
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %65 = load i64, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 1
  %67 = load i64, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %68 = icmp eq i64 %65, %67
  br i1 %68, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %55, i64 8)
  br label %push.store

push.store:
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %71 = bitcast i8* %70 to i8**
  %72 = getelementptr inbounds i8*, i8** %71, i64 %65
  store i8* %63, i8** %72, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %73 = add i64 %65, 1
  store i64 %73, i64* %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %74 = trunc i64 %73 to i32
  br label %forof.inc

forof.inc:
  %75 = load i64, i64* %forof.idx, align 8
  %76 = add i64 %75, 1
  store i64 %76, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %77 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %78 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %79 = load i32, i32* %min32.addr, align 4
  %80 = call i32 @putI32(%struct.nish_array* %78, i32 0, i32 %79)
  %81 = call i8* @nish_str_from_i32(i32 %80)
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 0
  %83 = load i64, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 1
  %85 = load i64, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %86 = icmp eq i64 %83, %85
  br i1 %86, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %77, i64 8)
  br label %push.store.1

push.store.1:
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %77, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %83
  store i8* %81, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %91 = add i64 %83, 1
  store i64 %91, i64* %82, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %92 = trunc i64 %91 to i32
  %93 = sext i32 0 to i64
  %94 = sext i32 -305 to i64
  %95 = load i64, i64* %min64.addr, align 8
  %96 = sext i32 1 to i64
  %97 = sext i32 40 to i64
  %98 = and i64 %97, 63
  %99 = shl i64 %96, %98
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 4, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 4, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %102 = bitcast [4 x i64]* %arr.data.3 to i8*
  %103 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %102, i8** %103, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %104 = bitcast i8* %102 to i64*
  %105 = getelementptr inbounds i64, i64* %104, i64 0
  store i64 %93, i64* %105, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %106 = getelementptr inbounds i64, i64* %104, i64 1
  store i64 %94, i64* %106, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %107 = getelementptr inbounds i64, i64* %104, i64 2
  store i64 %95, i64* %107, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  %108 = getelementptr inbounds i64, i64* %104, i64 3
  store i64 %99, i64* %108, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %109 = load i64, i64* %forof.idx.1, align 8
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  %111 = load i64, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %112 = icmp ult i64 %109, %111
  br i1 %112, label %forof.body.1, label %forof.end.1

forof.body.1:
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  %114 = load i8*, i8** %113, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %115 = bitcast i8* %114 to i64*
  %116 = getelementptr inbounds i64, i64* %115, i64 %109
  %117 = load i64, i64* %116, align 8, !alias.scope !4, !noalias !3, !tbaa !20
  store i64 %117, i64* %v.addr.1, align 8
  %118 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %119 = load i64, i64* %v.addr.1, align 8
  %120 = call i32 @putI64(%struct.nish_array* %118, i32 0, i64 %119)
  store i32 %120, i32* %end.addr.1, align 4
  %121 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %122 = load i32, i32* %end.addr.1, align 4
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* %123, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %125 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %126 = load i32, i32* %end.addr.1, align 4
  %127 = call i32 @digest(%struct.nish_array* %125, i32 %126)
  %128 = call i8* @nish_str_from_i32(i32 %127)
  %129 = call i8* @nish_str_concat(i8* %124, i8* %128)
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 0
  %131 = load i64, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %132 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 1
  %133 = load i64, i64* %132, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %134 = icmp eq i64 %131, %133
  br i1 %134, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %121, i64 8)
  br label %push.store.2

push.store.2:
  %135 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %121, i64 0, i32 2
  %136 = load i8*, i8** %135, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %137 = bitcast i8* %136 to i8**
  %138 = getelementptr inbounds i8*, i8** %137, i64 %131
  store i8* %129, i8** %138, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %139 = add i64 %131, 1
  store i64 %139, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %140 = trunc i64 %139 to i32
  br label %forof.inc.1

forof.inc.1:
  %141 = load i64, i64* %forof.idx.1, align 8
  %142 = add i64 %141, 1
  store i64 %142, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  %143 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %144 = load %struct.nish_array*, %struct.nish_array** %short.addr, align 8
  %145 = sext i32 -1000000000 to i64
  %146 = call i32 @putI64(%struct.nish_array* %144, i32 0, i64 %145)
  %147 = call i8* @nish_str_from_i32(i32 %146)
  %148 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 0
  %149 = load i64, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 1
  %151 = load i64, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %152 = icmp eq i64 %149, %151
  br i1 %152, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %143, i64 8)
  br label %push.store.3

push.store.3:
  %153 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %143, i64 0, i32 2
  %154 = load i8*, i8** %153, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %155 = bitcast i8* %154 to i8**
  %156 = getelementptr inbounds i8*, i8** %155, i64 %149
  store i8* %147, i8** %156, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %157 = add i64 %149, 1
  store i64 %157, i64* %148, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %158 = trunc i64 %157 to i32
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %159 = load i32, i32* %k.addr, align 4
  %160 = icmp slt i32 %159, 2000
  br i1 %160, label %for.body, label %for.end

for.body:
  %161 = load i32, i32* %total.addr, align 4
  %162 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %163 = load i32, i32* %k.addr, align 4
  %164 = mul nsw i32 %163, 7919
  %165 = sub nsw i32 %164, 5000000
  %166 = call i32 @putI32(%struct.nish_array* %162, i32 0, i32 %165)
  %167 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %168 = load i32, i32* %k.addr, align 4
  %169 = sext i32 %168 to i64
  %170 = sext i32 1000000007 to i64
  %171 = mul nsw i64 %169, %170
  %172 = call i32 @putI64(%struct.nish_array* %167, i32 2, i64 %171)
  %173 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %166, i32 %172)
  %174 = extractvalue { i32, i1 } %173, 0
  %175 = extractvalue { i32, i1 } %173, 1
  br i1 %175, label %ovf.fail, label %ovf.ok

ovf.ok:
  %176 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %161, i32 %174)
  %177 = extractvalue { i32, i1 } %176, 0
  %178 = extractvalue { i32, i1 } %176, 1
  br i1 %178, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %177, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %179 = load i32, i32* %k.addr, align 4
  %180 = add nsw i32 %179, 1
  store i32 %180, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %181 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 0
  %183 = load i64, i64* %182, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %184 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %185 = load i64, i64* %184, align 8
  %186 = sub i64 %183, 1
  %187 = mul i64 %185, %186
  %188 = icmp eq i64 %183, 0
  %189 = select i1 %188, i64 0, i64 %187
  store i64 %189, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %190 = load i64, i64* %join.at, align 8
  %191 = icmp ult i64 %190, %183
  br i1 %191, label %join.sum.body, label %join.copy

join.sum.body:
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 2
  %193 = load i8*, i8** %192, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %194 = bitcast i8* %193 to i8**
  %195 = getelementptr inbounds i8*, i8** %194, i64 %190
  %196 = load i8*, i8** %195, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %197 = load i64, i64* %join.total, align 8
  %198 = bitcast i8* %196 to i64*
  %199 = load i64, i64* %198, align 8
  %200 = add i64 %197, %199
  store i64 %200, i64* %join.total, align 8
  %201 = add i64 %190, 1
  store i64 %201, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %202 = load i64, i64* %join.total, align 8
  %203 = icmp ugt i64 %202, 2147483647
  %204 = add i64 %202, 9
  %205 = select i1 %203, i64 4611686018427387904, i64 %204
  %206 = call i8* @nish_alloc_struct(i64 %205)
  %207 = bitcast i8* %206 to i64*
  store i64 %202, i64* %207, align 8
  %208 = getelementptr inbounds i8, i8* %206, i64 8
  store i8* %208, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %209 = load i64, i64* %join.at, align 8
  %210 = icmp ult i64 %209, %183
  br i1 %210, label %join.part, label %join.end

join.part:
  %211 = load i8*, i8** %join.p, align 8
  %212 = icmp eq i64 %209, 0
  %213 = select i1 %212, i64 0, i64 %185
  %214 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %211, i8* %214, i64 %213, i1 false)
  %215 = getelementptr inbounds i8, i8* %211, i64 %213
  %216 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %181, i64 0, i32 2
  %217 = load i8*, i8** %216, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %218 = bitcast i8* %217 to i8**
  %219 = getelementptr inbounds i8*, i8** %218, i64 %209
  %220 = load i8*, i8** %219, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %221 = bitcast i8* %220 to i64*
  %222 = load i64, i64* %221, align 8
  %223 = getelementptr inbounds i8, i8* %220, i64 8
  %224 = icmp eq i64 %222, 1
  br i1 %224, label %join.byte, label %join.bulk

join.byte:
  %225 = load i8, i8* %223, align 1
  store i8 %225, i8* %215, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %215, i8* %223, i64 %222, i1 false)
  br label %join.next

join.next:
  %226 = getelementptr inbounds i8, i8* %215, i64 %222
  store i8* %226, i8** %join.p, align 8
  %227 = add i64 %209, 1
  store i64 %227, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %228 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %228, align 1
  %229 = call i8* @nish_str_concat(i8* %206, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %230 = load i32, i32* %total.addr, align 4
  %231 = call i8* @nish_str_from_i32(i32 %230)
  %232 = call i8* @nish_str_concat(i8* %229, i8* %231)
  call void @nish_print(i8* %232)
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
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element i32", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{!"element i64", !6, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
