%struct.nish_array = type { i64, i64, i8* }

declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1
declare { i64, i1 } @llvm.sadd.with.overflow.i64(i64, i64) #1
declare { i64, i1 } @llvm.smul.with.overflow.i64(i64, i64) #1

define void @rsaSignReduce(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %t, i32 noundef %top, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %count) #0 {
entry:
  %borrow.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %d.addr = alloca i64, align 8
  %keep.addr = alloca i32, align 4
  %take.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.3

lor.end.3:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.3 ]
  br i1 %2, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %5, 128
  br label %lor.end.2

lor.end.2:
  %7 = phi i1 [ true, %lor.end.3 ], [ %6, %lor.rhs.2 ]
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 128
  br label %lor.end.1

lor.end.1:
  %12 = phi i1 [ true, %lor.end.2 ], [ %11, %lor.rhs.1 ]
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 128
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %lor.end.1 ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i64 0, i64* %borrow.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp slt i32 %24, %count
  br i1 %25, label %for.body, label %for.end

for.body:
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = bitcast i8* %19 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %27
  %30 = load i32, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %31 = zext i32 %30 to i64
  %32 = load i32, i32* %i.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %21 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %33
  %36 = load i32, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = zext i32 %36 to i64
  %38 = sub i64 %31, %37
  %39 = load i64, i64* %borrow.addr, align 8
  %40 = sub i64 %38, %39
  store i64 %40, i64* %d.addr, align 8
  %41 = load i32, i32* %i.addr, align 4
  %42 = sext i32 %41 to i64
  %43 = load i64, i64* %d.addr, align 8
  %44 = trunc i64 %43 to i32
  %45 = bitcast i8* %23 to i32*
  %46 = getelementptr inbounds i32, i32* %45, i64 %42
  store i32 %44, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = load i64, i64* %d.addr, align 8
  %48 = lshr i64 %47, 32
  %49 = and i64 %48, 1
  store i64 %49, i64* %borrow.addr, align 8
  br label %for.inc

for.inc:
  %50 = load i32, i32* %i.addr, align 4
  %51 = add nsw i32 %50, 1
  store i32 %51, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %52 = load i64, i64* %borrow.addr, align 8
  %53 = trunc i64 %52 to i32
  %54 = xor i32 %top, 1
  %55 = and i32 %53, %54
  store i32 %55, i32* %keep.addr, align 4
  %56 = load i32, i32* %keep.addr, align 4
  %57 = xor i32 %56, 0
  %58 = sub i32 0, %57
  %59 = or i32 %57, %58
  %60 = lshr i32 %59, 31
  %61 = sub i32 %60, 1
  %62 = call i32 asm "", "=r,0"(i32 %61) readnone nounwind
  store i32 %62, i32* %take.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %66 = load i8*, i8** %65, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %67 = load i32, i32* %i.addr.1, align 4
  %68 = icmp slt i32 %67, %count
  br i1 %68, label %for.body.1, label %for.end.1

for.body.1:
  %69 = load i32, i32* %i.addr.1, align 4
  %70 = sext i32 %69 to i64
  %71 = load i32, i32* %take.addr, align 4
  %72 = load i32, i32* %i.addr.1, align 4
  %73 = sext i32 %72 to i64
  %74 = bitcast i8* %64 to i32*
  %75 = getelementptr inbounds i32, i32* %74, i64 %73
  %76 = load i32, i32* %75, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %77 = load i32, i32* %i.addr.1, align 4
  %78 = sext i32 %77 to i64
  %79 = bitcast i8* %66 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 %78
  %81 = load i32, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %82 = call i32 asm "", "=r,0"(i32 %71) readnone nounwind
  %83 = and i32 %76, %82
  %84 = xor i32 %82, -1
  %85 = and i32 %81, %84
  %86 = or i32 %83, %85
  %87 = bitcast i8* %64 to i32*
  %88 = getelementptr inbounds i32, i32* %87, i64 %70
  store i32 %86, i32* %88, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc.1

for.inc.1:
  %89 = load i32, i32* %i.addr.1, align 4
  %90 = add nsw i32 %89, 1
  store i32 %90, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define internal noundef i64 @montInverse64(i64 noundef %n0, i32 noundef %n0inv) #1 {
entry:
  %x.addr = alloca i64, align 8
  %0 = zext i32 %n0inv to i64
  store i64 %0, i64* %x.addr, align 8
  %1 = load i64, i64* %x.addr, align 8
  %2 = load i64, i64* %x.addr, align 8
  %3 = mul i64 %n0, %2
  %4 = add i64 %3, 2
  %5 = mul i64 %1, %4
  ret i64 %5
}

define internal noundef i64 @columnCarry(i64 noundef %sum, i64 noundef %highs) #1 {
entry:
  %0 = shl i64 %highs, 32
  %1 = sub i64 %sum, %0
  %2 = lshr i64 %1, 32
  %3 = add i64 %highs, %2
  %4 = lshr i64 %3, 32
  ret i64 %4
}

define internal void @montMul64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %n0inv, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  %digits.addr = alloca i64, align 8
  %n0.addr = alloca i64, align 8
  %inv.addr = alloca i64, align 8
  %lo.addr = alloca i64, align 8
  %loTop.addr = alloca i64, align 8
  %k.addr = alloca i64, align 8
  %hi.addr = alloca i64, align 8
  %hiTop.addr = alloca i64, align 8
  %i.addr = alloca i64, align 8
  %j.addr = alloca i64, align 8
  %x.addr = alloca i64, align 8
  %y.addr = alloca i64, align 8
  %p.addr = alloca i64, align 8
  %high.addr = alloca i64, align 8
  %i.addr.1 = alloca i64, align 8
  %j.addr.1 = alloca i64, align 8
  %x.addr.1 = alloca i64, align 8
  %y.addr.1 = alloca i64, align 8
  %p.addr.1 = alloca i64, align 8
  %high.addr.1 = alloca i64, align 8
  %m.addr = alloca i64, align 8
  %q.addr = alloca i64, align 8
  %high.addr.2 = alloca i64, align 8
  %carry.addr = alloca i64, align 8
  %k.addr.1 = alloca i64, align 8
  %hi.addr.1 = alloca i64, align 8
  %hiTop.addr.1 = alloca i64, align 8
  %i.addr.2 = alloca i64, align 8
  %j.addr.2 = alloca i64, align 8
  %x.addr.2 = alloca i64, align 8
  %y.addr.2 = alloca i64, align 8
  %p.addr.2 = alloca i64, align 8
  %high.addr.3 = alloca i64, align 8
  %i.addr.3 = alloca i64, align 8
  %j.addr.3 = alloca i64, align 8
  %x.addr.3 = alloca i64, align 8
  %y.addr.3 = alloca i64, align 8
  %p.addr.3 = alloca i64, align 8
  %high.addr.4 = alloca i64, align 8
  %carry.addr.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp slt i32 %2, 128
  br i1 %3, label %lor.end.5, label %lor.rhs.5

lor.rhs.5:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp slt i32 %6, 128
  br label %lor.end.5

lor.end.5:
  %8 = phi i1 [ true, %entry ], [ %7, %lor.rhs.5 ]
  br i1 %8, label %lor.end.4, label %lor.rhs.4

lor.rhs.4:
  %9 = icmp sgt i32 %count, 128
  br label %lor.end.4

lor.end.4:
  %10 = phi i1 [ true, %lor.end.5 ], [ %9, %lor.rhs.4 ]
  br i1 %10, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %11 = icmp slt i32 %count, 2
  br label %lor.end.3

lor.end.3:
  %12 = phi i1 [ true, %lor.end.4 ], [ %11, %lor.rhs.3 ]
  br i1 %12, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 130
  br label %lor.end.2

lor.end.2:
  %17 = phi i1 [ true, %lor.end.3 ], [ %16, %lor.rhs.2 ]
  br i1 %17, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  %21 = icmp slt i32 %20, 128
  br label %lor.end.1

lor.end.1:
  %22 = phi i1 [ true, %lor.end.2 ], [ %21, %lor.rhs.1 ]
  br i1 %22, label %lor.end, label %lor.rhs

lor.rhs:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = icmp slt i32 %25, 128
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %lor.end.1 ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %28 = ashr i32 %count, 1
  %29 = sext i32 %28 to i64
  store i64 %29, i64* %digits.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i32*
  %33 = getelementptr inbounds i32, i32* %32, i64 0
  %34 = load i32, i32* %33, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = zext i32 %34 to i64
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %38 = bitcast i8* %37 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 1
  %40 = load i32, i32* %39, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %41 = zext i32 %40 to i64
  %42 = shl i64 %41, 32
  %43 = or i64 %35, %42
  store i64 %43, i64* %n0.addr, align 8
  %44 = load i64, i64* %n0.addr, align 8
  %45 = call i64 @montInverse64(i64 %44, i32 %n0inv)
  store i64 %45, i64* %inv.addr, align 8
  store i64 0, i64* %lo.addr, align 8
  store i64 0, i64* %loTop.addr, align 8
  store i64 0, i64* %k.addr, align 8
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %47 = load i64, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %56 = load i64, i64* %k.addr, align 8
  %57 = load i64, i64* %digits.addr, align 8
  %58 = icmp slt i64 %56, %57
  br i1 %58, label %for.body, label %for.end

for.body:
  store i64 0, i64* %hi.addr, align 8
  store i64 0, i64* %hiTop.addr, align 8
  store i64 0, i64* %i.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %60 = load i64, i64* %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %65 = load i64, i64* %i.addr, align 8
  %66 = load i64, i64* %k.addr, align 8
  %67 = add nsw i64 %66, 1
  %68 = icmp slt i64 %65, %67
  br i1 %68, label %for.body.1, label %for.end.1

for.body.1:
  %69 = load i64, i64* %k.addr, align 8
  %70 = load i64, i64* %i.addr, align 8
  %71 = sub nsw i64 %69, %70
  %72 = and i64 %71, 63
  store i64 %72, i64* %j.addr, align 8
  %73 = load i64, i64* %i.addr, align 8
  %74 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %73)
  %75 = extractvalue { i64, i1 } %74, 0
  %76 = extractvalue { i64, i1 } %74, 1
  br i1 %76, label %ovf.fail, label %ovf.ok

ovf.ok:
  %77 = icmp ult i64 %75, %60
  br i1 %77, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %75, i64 %60)
  unreachable

bounds.ok:
  %78 = bitcast i8* %62 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %75
  %80 = load i32, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %81 = zext i32 %80 to i64
  %82 = load i64, i64* %i.addr, align 8
  %83 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %82)
  %84 = extractvalue { i64, i1 } %83, 0
  %85 = extractvalue { i64, i1 } %83, 1
  br i1 %85, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %86 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %84, i64 1)
  %87 = extractvalue { i64, i1 } %86, 0
  %88 = extractvalue { i64, i1 } %86, 1
  br i1 %88, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %89 = icmp ult i64 %87, %60
  br i1 %89, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %87, i64 %60)
  unreachable

bounds.ok.1:
  %90 = bitcast i8* %62 to i32*
  %91 = getelementptr inbounds i32, i32* %90, i64 %87
  %92 = load i32, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %93 = zext i32 %92 to i64
  %94 = shl i64 %93, 32
  %95 = or i64 %81, %94
  store i64 %95, i64* %x.addr, align 8
  %96 = load i64, i64* %j.addr, align 8
  %97 = mul nsw i64 2, %96
  %98 = bitcast i8* %64 to i32*
  %99 = getelementptr inbounds i32, i32* %98, i64 %97
  %100 = load i32, i32* %99, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %101 = zext i32 %100 to i64
  %102 = load i64, i64* %j.addr, align 8
  %103 = mul nsw i64 2, %102
  %104 = add nsw i64 %103, 1
  %105 = bitcast i8* %64 to i32*
  %106 = getelementptr inbounds i32, i32* %105, i64 %104
  %107 = load i32, i32* %106, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %108 = zext i32 %107 to i64
  %109 = shl i64 %108, 32
  %110 = or i64 %101, %109
  store i64 %110, i64* %y.addr, align 8
  %111 = load i64, i64* %x.addr, align 8
  %112 = load i64, i64* %y.addr, align 8
  %113 = mul i64 %111, %112
  store i64 %113, i64* %p.addr, align 8
  %114 = load i64, i64* %x.addr, align 8
  %115 = load i64, i64* %y.addr, align 8
  %116 = zext i64 %114 to i128
  %117 = zext i64 %115 to i128
  %118 = mul i128 %116, %117
  %119 = lshr i128 %118, 64
  %120 = trunc i128 %119 to i64
  store i64 %120, i64* %high.addr, align 8
  %121 = load i64, i64* %lo.addr, align 8
  %122 = load i64, i64* %p.addr, align 8
  %123 = add i64 %121, %122
  store i64 %123, i64* %lo.addr, align 8
  %124 = load i64, i64* %loTop.addr, align 8
  %125 = load i64, i64* %p.addr, align 8
  %126 = lshr i64 %125, 32
  %127 = add i64 %124, %126
  store i64 %127, i64* %loTop.addr, align 8
  %128 = load i64, i64* %hi.addr, align 8
  %129 = load i64, i64* %high.addr, align 8
  %130 = add i64 %128, %129
  store i64 %130, i64* %hi.addr, align 8
  %131 = load i64, i64* %hiTop.addr, align 8
  %132 = load i64, i64* %high.addr, align 8
  %133 = lshr i64 %132, 32
  %134 = add i64 %131, %133
  store i64 %134, i64* %hiTop.addr, align 8
  br label %for.inc.1

for.inc.1:
  %135 = load i64, i64* %i.addr, align 8
  %136 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %135, i64 1)
  %137 = extractvalue { i64, i1 } %136, 0
  %138 = extractvalue { i64, i1 } %136, 1
  br i1 %138, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i64 %137, i64* %i.addr, align 8
  br label %for.cond.1

for.end.1:
  store i64 0, i64* %i.addr.1, align 8
  %139 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %140 = load i8*, i8** %139, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %141 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %142 = load i8*, i8** %141, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %143 = load i64, i64* %i.addr.1, align 8
  %144 = load i64, i64* %k.addr, align 8
  %145 = icmp slt i64 %143, %144
  br i1 %145, label %for.body.2, label %for.end.2

for.body.2:
  %146 = load i64, i64* %k.addr, align 8
  %147 = load i64, i64* %i.addr.1, align 8
  %148 = sub nsw i64 %146, %147
  %149 = and i64 %148, 63
  store i64 %149, i64* %j.addr.1, align 8
  %150 = load i64, i64* %i.addr.1, align 8
  %151 = mul nsw i64 2, %150
  %152 = bitcast i8* %140 to i32*
  %153 = getelementptr inbounds i32, i32* %152, i64 %151
  %154 = load i32, i32* %153, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %155 = zext i32 %154 to i64
  %156 = load i64, i64* %i.addr.1, align 8
  %157 = mul nsw i64 2, %156
  %158 = add nsw i64 %157, 1
  %159 = bitcast i8* %140 to i32*
  %160 = getelementptr inbounds i32, i32* %159, i64 %158
  %161 = load i32, i32* %160, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %162 = zext i32 %161 to i64
  %163 = shl i64 %162, 32
  %164 = or i64 %155, %163
  store i64 %164, i64* %x.addr.1, align 8
  %165 = load i64, i64* %j.addr.1, align 8
  %166 = mul nsw i64 2, %165
  %167 = bitcast i8* %142 to i32*
  %168 = getelementptr inbounds i32, i32* %167, i64 %166
  %169 = load i32, i32* %168, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %170 = zext i32 %169 to i64
  %171 = load i64, i64* %j.addr.1, align 8
  %172 = mul nsw i64 2, %171
  %173 = add nsw i64 %172, 1
  %174 = bitcast i8* %142 to i32*
  %175 = getelementptr inbounds i32, i32* %174, i64 %173
  %176 = load i32, i32* %175, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %177 = zext i32 %176 to i64
  %178 = shl i64 %177, 32
  %179 = or i64 %170, %178
  store i64 %179, i64* %y.addr.1, align 8
  %180 = load i64, i64* %x.addr.1, align 8
  %181 = load i64, i64* %y.addr.1, align 8
  %182 = mul i64 %180, %181
  store i64 %182, i64* %p.addr.1, align 8
  %183 = load i64, i64* %x.addr.1, align 8
  %184 = load i64, i64* %y.addr.1, align 8
  %185 = zext i64 %183 to i128
  %186 = zext i64 %184 to i128
  %187 = mul i128 %185, %186
  %188 = lshr i128 %187, 64
  %189 = trunc i128 %188 to i64
  store i64 %189, i64* %high.addr.1, align 8
  %190 = load i64, i64* %lo.addr, align 8
  %191 = load i64, i64* %p.addr.1, align 8
  %192 = add i64 %190, %191
  store i64 %192, i64* %lo.addr, align 8
  %193 = load i64, i64* %loTop.addr, align 8
  %194 = load i64, i64* %p.addr.1, align 8
  %195 = lshr i64 %194, 32
  %196 = add i64 %193, %195
  store i64 %196, i64* %loTop.addr, align 8
  %197 = load i64, i64* %hi.addr, align 8
  %198 = load i64, i64* %high.addr.1, align 8
  %199 = add i64 %197, %198
  store i64 %199, i64* %hi.addr, align 8
  %200 = load i64, i64* %hiTop.addr, align 8
  %201 = load i64, i64* %high.addr.1, align 8
  %202 = lshr i64 %201, 32
  %203 = add i64 %200, %202
  store i64 %203, i64* %hiTop.addr, align 8
  br label %for.inc.2

for.inc.2:
  %204 = load i64, i64* %i.addr.1, align 8
  %205 = add nsw i64 %204, 1
  store i64 %205, i64* %i.addr.1, align 8
  br label %for.cond.2

for.end.2:
  %206 = load i64, i64* %lo.addr, align 8
  %207 = load i64, i64* %inv.addr, align 8
  %208 = mul i64 %206, %207
  store i64 %208, i64* %m.addr, align 8
  %209 = load i64, i64* %k.addr, align 8
  %210 = mul nsw i64 2, %209
  %211 = load i64, i64* %m.addr, align 8
  %212 = trunc i64 %211 to i32
  %213 = bitcast i8* %53 to i32*
  %214 = getelementptr inbounds i32, i32* %213, i64 %210
  store i32 %212, i32* %214, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %215 = load i64, i64* %k.addr, align 8
  %216 = mul nsw i64 2, %215
  %217 = add nsw i64 %216, 1
  %218 = load i64, i64* %m.addr, align 8
  %219 = lshr i64 %218, 32
  %220 = trunc i64 %219 to i32
  %221 = bitcast i8* %53 to i32*
  %222 = getelementptr inbounds i32, i32* %221, i64 %217
  store i32 %220, i32* %222, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %223 = load i64, i64* %m.addr, align 8
  %224 = load i64, i64* %n0.addr, align 8
  %225 = mul i64 %223, %224
  store i64 %225, i64* %q.addr, align 8
  %226 = load i64, i64* %m.addr, align 8
  %227 = load i64, i64* %n0.addr, align 8
  %228 = zext i64 %226 to i128
  %229 = zext i64 %227 to i128
  %230 = mul i128 %228, %229
  %231 = lshr i128 %230, 64
  %232 = trunc i128 %231 to i64
  store i64 %232, i64* %high.addr.2, align 8
  %233 = load i64, i64* %lo.addr, align 8
  %234 = load i64, i64* %q.addr, align 8
  %235 = add i64 %233, %234
  store i64 %235, i64* %lo.addr, align 8
  %236 = load i64, i64* %loTop.addr, align 8
  %237 = load i64, i64* %q.addr, align 8
  %238 = lshr i64 %237, 32
  %239 = add i64 %236, %238
  store i64 %239, i64* %loTop.addr, align 8
  %240 = load i64, i64* %hi.addr, align 8
  %241 = load i64, i64* %high.addr.2, align 8
  %242 = add i64 %240, %241
  store i64 %242, i64* %hi.addr, align 8
  %243 = load i64, i64* %hiTop.addr, align 8
  %244 = load i64, i64* %high.addr.2, align 8
  %245 = lshr i64 %244, 32
  %246 = add i64 %243, %245
  store i64 %246, i64* %hiTop.addr, align 8
  %247 = load i64, i64* %lo.addr, align 8
  %248 = load i64, i64* %loTop.addr, align 8
  %249 = call i64 @columnCarry(i64 %247, i64 %248)
  store i64 %249, i64* %carry.addr, align 8
  %250 = load i64, i64* %hi.addr, align 8
  %251 = load i64, i64* %carry.addr, align 8
  %252 = add i64 %250, %251
  store i64 %252, i64* %lo.addr, align 8
  %253 = load i64, i64* %hiTop.addr, align 8
  store i64 %253, i64* %loTop.addr, align 8
  br label %for.inc

for.inc:
  %254 = load i64, i64* %k.addr, align 8
  %255 = add nsw i64 %254, 1
  store i64 %255, i64* %k.addr, align 8
  br label %for.cond

for.end:
  store i64 0, i64* %k.addr.1, align 8
  %256 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %257 = load i8*, i8** %256, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %258 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %259 = load i8*, i8** %258, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %260 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %261 = load i8*, i8** %260, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %263 = load i8*, i8** %262, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %264 = load i64, i64* %k.addr.1, align 8
  %265 = load i64, i64* %digits.addr, align 8
  %266 = icmp slt i64 %264, %265
  br i1 %266, label %for.body.3, label %for.end.3

for.body.3:
  store i64 0, i64* %hi.addr.1, align 8
  store i64 0, i64* %hiTop.addr.1, align 8
  %267 = load i64, i64* %k.addr.1, align 8
  %268 = add nsw i64 %267, 1
  store i64 %268, i64* %i.addr.2, align 8
  %269 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %270 = load i8*, i8** %269, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %271 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %272 = load i8*, i8** %271, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.4

for.cond.4:
  %273 = load i64, i64* %i.addr.2, align 8
  %274 = load i64, i64* %digits.addr, align 8
  %275 = icmp slt i64 %273, %274
  br i1 %275, label %for.body.4, label %for.end.4

for.body.4:
  %276 = load i64, i64* %digits.addr, align 8
  %277 = load i64, i64* %k.addr.1, align 8
  %278 = add nsw i64 %276, %277
  %279 = load i64, i64* %i.addr.2, align 8
  %280 = sub nsw i64 %278, %279
  %281 = and i64 %280, 63
  store i64 %281, i64* %j.addr.2, align 8
  %282 = load i64, i64* %i.addr.2, align 8
  %283 = mul nsw i64 2, %282
  %284 = bitcast i8* %270 to i32*
  %285 = getelementptr inbounds i32, i32* %284, i64 %283
  %286 = load i32, i32* %285, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %287 = zext i32 %286 to i64
  %288 = load i64, i64* %i.addr.2, align 8
  %289 = mul nsw i64 2, %288
  %290 = add nsw i64 %289, 1
  %291 = bitcast i8* %270 to i32*
  %292 = getelementptr inbounds i32, i32* %291, i64 %290
  %293 = load i32, i32* %292, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %294 = zext i32 %293 to i64
  %295 = shl i64 %294, 32
  %296 = or i64 %287, %295
  store i64 %296, i64* %x.addr.2, align 8
  %297 = load i64, i64* %j.addr.2, align 8
  %298 = mul nsw i64 2, %297
  %299 = bitcast i8* %272 to i32*
  %300 = getelementptr inbounds i32, i32* %299, i64 %298
  %301 = load i32, i32* %300, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %302 = zext i32 %301 to i64
  %303 = load i64, i64* %j.addr.2, align 8
  %304 = mul nsw i64 2, %303
  %305 = add nsw i64 %304, 1
  %306 = bitcast i8* %272 to i32*
  %307 = getelementptr inbounds i32, i32* %306, i64 %305
  %308 = load i32, i32* %307, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %309 = zext i32 %308 to i64
  %310 = shl i64 %309, 32
  %311 = or i64 %302, %310
  store i64 %311, i64* %y.addr.2, align 8
  %312 = load i64, i64* %x.addr.2, align 8
  %313 = load i64, i64* %y.addr.2, align 8
  %314 = mul i64 %312, %313
  store i64 %314, i64* %p.addr.2, align 8
  %315 = load i64, i64* %x.addr.2, align 8
  %316 = load i64, i64* %y.addr.2, align 8
  %317 = zext i64 %315 to i128
  %318 = zext i64 %316 to i128
  %319 = mul i128 %317, %318
  %320 = lshr i128 %319, 64
  %321 = trunc i128 %320 to i64
  store i64 %321, i64* %high.addr.3, align 8
  %322 = load i64, i64* %lo.addr, align 8
  %323 = load i64, i64* %p.addr.2, align 8
  %324 = add i64 %322, %323
  store i64 %324, i64* %lo.addr, align 8
  %325 = load i64, i64* %loTop.addr, align 8
  %326 = load i64, i64* %p.addr.2, align 8
  %327 = lshr i64 %326, 32
  %328 = add i64 %325, %327
  store i64 %328, i64* %loTop.addr, align 8
  %329 = load i64, i64* %hi.addr.1, align 8
  %330 = load i64, i64* %high.addr.3, align 8
  %331 = add i64 %329, %330
  store i64 %331, i64* %hi.addr.1, align 8
  %332 = load i64, i64* %hiTop.addr.1, align 8
  %333 = load i64, i64* %high.addr.3, align 8
  %334 = lshr i64 %333, 32
  %335 = add i64 %332, %334
  store i64 %335, i64* %hiTop.addr.1, align 8
  br label %for.inc.4

for.inc.4:
  %336 = load i64, i64* %i.addr.2, align 8
  %337 = add nsw i64 %336, 1
  store i64 %337, i64* %i.addr.2, align 8
  br label %for.cond.4

for.end.4:
  %338 = load i64, i64* %k.addr.1, align 8
  %339 = add nsw i64 %338, 1
  store i64 %339, i64* %i.addr.3, align 8
  %340 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %341 = load i8*, i8** %340, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %342 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %343 = load i8*, i8** %342, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.5

for.cond.5:
  %344 = load i64, i64* %i.addr.3, align 8
  %345 = load i64, i64* %digits.addr, align 8
  %346 = icmp slt i64 %344, %345
  br i1 %346, label %for.body.5, label %for.end.5

for.body.5:
  %347 = load i64, i64* %digits.addr, align 8
  %348 = load i64, i64* %k.addr.1, align 8
  %349 = add nsw i64 %347, %348
  %350 = load i64, i64* %i.addr.3, align 8
  %351 = sub nsw i64 %349, %350
  %352 = and i64 %351, 63
  store i64 %352, i64* %j.addr.3, align 8
  %353 = load i64, i64* %i.addr.3, align 8
  %354 = mul nsw i64 2, %353
  %355 = bitcast i8* %341 to i32*
  %356 = getelementptr inbounds i32, i32* %355, i64 %354
  %357 = load i32, i32* %356, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %358 = zext i32 %357 to i64
  %359 = load i64, i64* %i.addr.3, align 8
  %360 = mul nsw i64 2, %359
  %361 = add nsw i64 %360, 1
  %362 = bitcast i8* %341 to i32*
  %363 = getelementptr inbounds i32, i32* %362, i64 %361
  %364 = load i32, i32* %363, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %365 = zext i32 %364 to i64
  %366 = shl i64 %365, 32
  %367 = or i64 %358, %366
  store i64 %367, i64* %x.addr.3, align 8
  %368 = load i64, i64* %j.addr.3, align 8
  %369 = mul nsw i64 2, %368
  %370 = bitcast i8* %343 to i32*
  %371 = getelementptr inbounds i32, i32* %370, i64 %369
  %372 = load i32, i32* %371, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %373 = zext i32 %372 to i64
  %374 = load i64, i64* %j.addr.3, align 8
  %375 = mul nsw i64 2, %374
  %376 = add nsw i64 %375, 1
  %377 = bitcast i8* %343 to i32*
  %378 = getelementptr inbounds i32, i32* %377, i64 %376
  %379 = load i32, i32* %378, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %380 = zext i32 %379 to i64
  %381 = shl i64 %380, 32
  %382 = or i64 %373, %381
  store i64 %382, i64* %y.addr.3, align 8
  %383 = load i64, i64* %x.addr.3, align 8
  %384 = load i64, i64* %y.addr.3, align 8
  %385 = mul i64 %383, %384
  store i64 %385, i64* %p.addr.3, align 8
  %386 = load i64, i64* %x.addr.3, align 8
  %387 = load i64, i64* %y.addr.3, align 8
  %388 = zext i64 %386 to i128
  %389 = zext i64 %387 to i128
  %390 = mul i128 %388, %389
  %391 = lshr i128 %390, 64
  %392 = trunc i128 %391 to i64
  store i64 %392, i64* %high.addr.4, align 8
  %393 = load i64, i64* %lo.addr, align 8
  %394 = load i64, i64* %p.addr.3, align 8
  %395 = add i64 %393, %394
  store i64 %395, i64* %lo.addr, align 8
  %396 = load i64, i64* %loTop.addr, align 8
  %397 = load i64, i64* %p.addr.3, align 8
  %398 = lshr i64 %397, 32
  %399 = add i64 %396, %398
  store i64 %399, i64* %loTop.addr, align 8
  %400 = load i64, i64* %hi.addr.1, align 8
  %401 = load i64, i64* %high.addr.4, align 8
  %402 = add i64 %400, %401
  store i64 %402, i64* %hi.addr.1, align 8
  %403 = load i64, i64* %hiTop.addr.1, align 8
  %404 = load i64, i64* %high.addr.4, align 8
  %405 = lshr i64 %404, 32
  %406 = add i64 %403, %405
  store i64 %406, i64* %hiTop.addr.1, align 8
  br label %for.inc.5

for.inc.5:
  %407 = load i64, i64* %i.addr.3, align 8
  %408 = add nsw i64 %407, 1
  store i64 %408, i64* %i.addr.3, align 8
  br label %for.cond.5

for.end.5:
  %409 = load i64, i64* %k.addr.1, align 8
  %410 = mul nsw i64 2, %409
  %411 = load i64, i64* %lo.addr, align 8
  %412 = trunc i64 %411 to i32
  %413 = bitcast i8* %261 to i32*
  %414 = getelementptr inbounds i32, i32* %413, i64 %410
  store i32 %412, i32* %414, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %415 = load i64, i64* %k.addr.1, align 8
  %416 = mul nsw i64 2, %415
  %417 = add nsw i64 %416, 1
  %418 = load i64, i64* %lo.addr, align 8
  %419 = lshr i64 %418, 32
  %420 = trunc i64 %419 to i32
  %421 = bitcast i8* %261 to i32*
  %422 = getelementptr inbounds i32, i32* %421, i64 %417
  store i32 %420, i32* %422, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %423 = load i64, i64* %lo.addr, align 8
  %424 = load i64, i64* %loTop.addr, align 8
  %425 = call i64 @columnCarry(i64 %423, i64 %424)
  store i64 %425, i64* %carry.addr.1, align 8
  %426 = load i64, i64* %hi.addr.1, align 8
  %427 = load i64, i64* %carry.addr.1, align 8
  %428 = add i64 %426, %427
  store i64 %428, i64* %lo.addr, align 8
  %429 = load i64, i64* %hiTop.addr.1, align 8
  store i64 %429, i64* %loTop.addr, align 8
  br label %for.inc.3

for.inc.3:
  %430 = load i64, i64* %k.addr.1, align 8
  %431 = add nsw i64 %430, 1
  store i64 %431, i64* %k.addr.1, align 8
  br label %for.cond.3

for.end.3:
  %432 = load i64, i64* %lo.addr, align 8
  %433 = trunc i64 %432 to i32
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %433, %struct.nish_array* %n, i32 %count)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body.1 ], [ 2, %bounds.ok ], [ 0, %ovf.ok.1 ], [ 0, %for.inc.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @montSqr64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %n0inv, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  %digits.addr = alloca i64, align 8
  %n0.addr = alloca i64, align 8
  %inv.addr = alloca i64, align 8
  %lo.addr = alloca i64, align 8
  %loTop.addr = alloca i64, align 8
  %k.addr = alloca i64, align 8
  %hi.addr = alloca i64, align 8
  %hiTop.addr = alloca i64, align 8
  %crossLo.addr = alloca i64, align 8
  %crossLoTop.addr = alloca i64, align 8
  %crossHi.addr = alloca i64, align 8
  %crossHiTop.addr = alloca i64, align 8
  %i.addr = alloca i64, align 8
  %j.addr = alloca i64, align 8
  %x.addr = alloca i64, align 8
  %y.addr = alloca i64, align 8
  %p.addr = alloca i64, align 8
  %high.addr = alloca i64, align 8
  %i.addr.1 = alloca i64, align 8
  %x.addr.1 = alloca i64, align 8
  %p.addr.1 = alloca i64, align 8
  %high.addr.1 = alloca i64, align 8
  %i.addr.2 = alloca i64, align 8
  %j.addr.1 = alloca i64, align 8
  %x.addr.2 = alloca i64, align 8
  %y.addr.1 = alloca i64, align 8
  %p.addr.2 = alloca i64, align 8
  %high.addr.2 = alloca i64, align 8
  %m.addr = alloca i64, align 8
  %q.addr = alloca i64, align 8
  %high.addr.3 = alloca i64, align 8
  %carry.addr = alloca i64, align 8
  %k.addr.1 = alloca i64, align 8
  %hi.addr.1 = alloca i64, align 8
  %hiTop.addr.1 = alloca i64, align 8
  %crossLo.addr.1 = alloca i64, align 8
  %crossLoTop.addr.1 = alloca i64, align 8
  %crossHi.addr.1 = alloca i64, align 8
  %crossHiTop.addr.1 = alloca i64, align 8
  %i.addr.3 = alloca i64, align 8
  %j.addr.2 = alloca i64, align 8
  %x.addr.3 = alloca i64, align 8
  %y.addr.2 = alloca i64, align 8
  %p.addr.3 = alloca i64, align 8
  %high.addr.4 = alloca i64, align 8
  %i.addr.4 = alloca i64, align 8
  %x.addr.4 = alloca i64, align 8
  %p.addr.4 = alloca i64, align 8
  %high.addr.5 = alloca i64, align 8
  %i.addr.5 = alloca i64, align 8
  %j.addr.3 = alloca i64, align 8
  %x.addr.5 = alloca i64, align 8
  %y.addr.3 = alloca i64, align 8
  %p.addr.5 = alloca i64, align 8
  %high.addr.6 = alloca i64, align 8
  %carry.addr.1 = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp slt i32 %2, 128
  br i1 %3, label %lor.end.4, label %lor.rhs.4

lor.rhs.4:
  %4 = icmp sgt i32 %count, 128
  br label %lor.end.4

lor.end.4:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs.4 ]
  br i1 %5, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %6 = icmp slt i32 %count, 2
  br label %lor.end.3

lor.end.3:
  %7 = phi i1 [ true, %lor.end.4 ], [ %6, %lor.rhs.3 ]
  br i1 %7, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 130
  br label %lor.end.2

lor.end.2:
  %12 = phi i1 [ true, %lor.end.3 ], [ %11, %lor.rhs.2 ]
  br i1 %12, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 128
  br label %lor.end.1

lor.end.1:
  %17 = phi i1 [ true, %lor.end.2 ], [ %16, %lor.rhs.1 ]
  br i1 %17, label %lor.end, label %lor.rhs

lor.rhs:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  %21 = icmp slt i32 %20, 128
  br label %lor.end

lor.end:
  %22 = phi i1 [ true, %lor.end.1 ], [ %21, %lor.rhs ]
  br i1 %22, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %23 = ashr i32 %count, 1
  %24 = sext i32 %23 to i64
  store i64 %24, i64* %digits.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast i8* %26 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 0
  %29 = load i32, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %30 = zext i32 %29 to i64
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 1
  %35 = load i32, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = zext i32 %35 to i64
  %37 = shl i64 %36, 32
  %38 = or i64 %30, %37
  store i64 %38, i64* %n0.addr, align 8
  %39 = load i64, i64* %n0.addr, align 8
  %40 = call i64 @montInverse64(i64 %39, i32 %n0inv)
  store i64 %40, i64* %inv.addr, align 8
  store i64 0, i64* %lo.addr, align 8
  store i64 0, i64* %loTop.addr, align 8
  store i64 0, i64* %k.addr, align 8
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %49 = load i64, i64* %k.addr, align 8
  %50 = load i64, i64* %digits.addr, align 8
  %51 = icmp slt i64 %49, %50
  br i1 %51, label %for.body, label %for.end

for.body:
  store i64 0, i64* %hi.addr, align 8
  store i64 0, i64* %hiTop.addr, align 8
  store i64 0, i64* %crossLo.addr, align 8
  store i64 0, i64* %crossLoTop.addr, align 8
  store i64 0, i64* %crossHi.addr, align 8
  store i64 0, i64* %crossHiTop.addr, align 8
  store i64 0, i64* %i.addr, align 8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %56 = load i64, i64* %i.addr, align 8
  %57 = load i64, i64* %k.addr, align 8
  %58 = add nsw i64 %57, 1
  %59 = ashr i64 %58, 1
  %60 = icmp slt i64 %56, %59
  br i1 %60, label %for.body.1, label %for.end.1

for.body.1:
  %61 = load i64, i64* %k.addr, align 8
  %62 = load i64, i64* %i.addr, align 8
  %63 = sub nsw i64 %61, %62
  %64 = and i64 %63, 63
  store i64 %64, i64* %j.addr, align 8
  %65 = load i64, i64* %i.addr, align 8
  %66 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %65)
  %67 = extractvalue { i64, i1 } %66, 0
  %68 = extractvalue { i64, i1 } %66, 1
  br i1 %68, label %ovf.fail, label %ovf.ok

ovf.ok:
  %69 = icmp ult i64 %67, %53
  br i1 %69, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %67, i64 %53)
  unreachable

bounds.ok:
  %70 = bitcast i8* %55 to i32*
  %71 = getelementptr inbounds i32, i32* %70, i64 %67
  %72 = load i32, i32* %71, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %73 = zext i32 %72 to i64
  %74 = load i64, i64* %i.addr, align 8
  %75 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %74)
  %76 = extractvalue { i64, i1 } %75, 0
  %77 = extractvalue { i64, i1 } %75, 1
  br i1 %77, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %78 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %76, i64 1)
  %79 = extractvalue { i64, i1 } %78, 0
  %80 = extractvalue { i64, i1 } %78, 1
  br i1 %80, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %81 = icmp ult i64 %79, %53
  br i1 %81, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %79, i64 %53)
  unreachable

bounds.ok.1:
  %82 = bitcast i8* %55 to i32*
  %83 = getelementptr inbounds i32, i32* %82, i64 %79
  %84 = load i32, i32* %83, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %85 = zext i32 %84 to i64
  %86 = shl i64 %85, 32
  %87 = or i64 %73, %86
  store i64 %87, i64* %x.addr, align 8
  %88 = load i64, i64* %j.addr, align 8
  %89 = mul nsw i64 2, %88
  %90 = bitcast i8* %55 to i32*
  %91 = getelementptr inbounds i32, i32* %90, i64 %89
  %92 = load i32, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %93 = zext i32 %92 to i64
  %94 = load i64, i64* %j.addr, align 8
  %95 = mul nsw i64 2, %94
  %96 = add nsw i64 %95, 1
  %97 = bitcast i8* %55 to i32*
  %98 = getelementptr inbounds i32, i32* %97, i64 %96
  %99 = load i32, i32* %98, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %100 = zext i32 %99 to i64
  %101 = shl i64 %100, 32
  %102 = or i64 %93, %101
  store i64 %102, i64* %y.addr, align 8
  %103 = load i64, i64* %x.addr, align 8
  %104 = load i64, i64* %y.addr, align 8
  %105 = mul i64 %103, %104
  store i64 %105, i64* %p.addr, align 8
  %106 = load i64, i64* %x.addr, align 8
  %107 = load i64, i64* %y.addr, align 8
  %108 = zext i64 %106 to i128
  %109 = zext i64 %107 to i128
  %110 = mul i128 %108, %109
  %111 = lshr i128 %110, 64
  %112 = trunc i128 %111 to i64
  store i64 %112, i64* %high.addr, align 8
  %113 = load i64, i64* %crossLo.addr, align 8
  %114 = load i64, i64* %p.addr, align 8
  %115 = add i64 %113, %114
  store i64 %115, i64* %crossLo.addr, align 8
  %116 = load i64, i64* %crossLoTop.addr, align 8
  %117 = load i64, i64* %p.addr, align 8
  %118 = lshr i64 %117, 32
  %119 = add i64 %116, %118
  store i64 %119, i64* %crossLoTop.addr, align 8
  %120 = load i64, i64* %crossHi.addr, align 8
  %121 = load i64, i64* %high.addr, align 8
  %122 = add i64 %120, %121
  store i64 %122, i64* %crossHi.addr, align 8
  %123 = load i64, i64* %crossHiTop.addr, align 8
  %124 = load i64, i64* %high.addr, align 8
  %125 = lshr i64 %124, 32
  %126 = add i64 %123, %125
  store i64 %126, i64* %crossHiTop.addr, align 8
  br label %for.inc.1

for.inc.1:
  %127 = load i64, i64* %i.addr, align 8
  %128 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %127, i64 1)
  %129 = extractvalue { i64, i1 } %128, 0
  %130 = extractvalue { i64, i1 } %128, 1
  br i1 %130, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i64 %129, i64* %i.addr, align 8
  br label %for.cond.1

for.end.1:
  %131 = load i64, i64* %lo.addr, align 8
  %132 = load i64, i64* %crossLo.addr, align 8
  %133 = shl i64 %132, 1
  %134 = add i64 %131, %133
  store i64 %134, i64* %lo.addr, align 8
  %135 = load i64, i64* %loTop.addr, align 8
  %136 = load i64, i64* %crossLoTop.addr, align 8
  %137 = shl i64 %136, 1
  %138 = add i64 %135, %137
  store i64 %138, i64* %loTop.addr, align 8
  %139 = load i64, i64* %hi.addr, align 8
  %140 = load i64, i64* %crossHi.addr, align 8
  %141 = shl i64 %140, 1
  %142 = add i64 %139, %141
  store i64 %142, i64* %hi.addr, align 8
  %143 = load i64, i64* %hiTop.addr, align 8
  %144 = load i64, i64* %crossHiTop.addr, align 8
  %145 = shl i64 %144, 1
  %146 = add i64 %143, %145
  store i64 %146, i64* %hiTop.addr, align 8
  %147 = load i64, i64* %k.addr, align 8
  %148 = and i64 %147, 1
  %149 = icmp eq i64 %148, 0
  br i1 %149, label %if.then.1, label %if.end.1

if.then.1:
  %150 = load i64, i64* %k.addr, align 8
  %151 = ashr i64 %150, 1
  %152 = and i64 %151, 63
  store i64 %152, i64* %i.addr.1, align 8
  %153 = load i64, i64* %i.addr.1, align 8
  %154 = mul nsw i64 2, %153
  %155 = bitcast i8* %44 to i32*
  %156 = getelementptr inbounds i32, i32* %155, i64 %154
  %157 = load i32, i32* %156, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %158 = zext i32 %157 to i64
  %159 = load i64, i64* %i.addr.1, align 8
  %160 = mul nsw i64 2, %159
  %161 = add nsw i64 %160, 1
  %162 = bitcast i8* %44 to i32*
  %163 = getelementptr inbounds i32, i32* %162, i64 %161
  %164 = load i32, i32* %163, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %165 = zext i32 %164 to i64
  %166 = shl i64 %165, 32
  %167 = or i64 %158, %166
  store i64 %167, i64* %x.addr.1, align 8
  %168 = load i64, i64* %x.addr.1, align 8
  %169 = load i64, i64* %x.addr.1, align 8
  %170 = mul i64 %168, %169
  store i64 %170, i64* %p.addr.1, align 8
  %171 = load i64, i64* %x.addr.1, align 8
  %172 = load i64, i64* %x.addr.1, align 8
  %173 = zext i64 %171 to i128
  %174 = zext i64 %172 to i128
  %175 = mul i128 %173, %174
  %176 = lshr i128 %175, 64
  %177 = trunc i128 %176 to i64
  store i64 %177, i64* %high.addr.1, align 8
  %178 = load i64, i64* %lo.addr, align 8
  %179 = load i64, i64* %p.addr.1, align 8
  %180 = add i64 %178, %179
  store i64 %180, i64* %lo.addr, align 8
  %181 = load i64, i64* %loTop.addr, align 8
  %182 = load i64, i64* %p.addr.1, align 8
  %183 = lshr i64 %182, 32
  %184 = add i64 %181, %183
  store i64 %184, i64* %loTop.addr, align 8
  %185 = load i64, i64* %hi.addr, align 8
  %186 = load i64, i64* %high.addr.1, align 8
  %187 = add i64 %185, %186
  store i64 %187, i64* %hi.addr, align 8
  %188 = load i64, i64* %hiTop.addr, align 8
  %189 = load i64, i64* %high.addr.1, align 8
  %190 = lshr i64 %189, 32
  %191 = add i64 %188, %190
  store i64 %191, i64* %hiTop.addr, align 8
  br label %if.end.1

if.end.1:
  store i64 0, i64* %i.addr.2, align 8
  %192 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %193 = load i8*, i8** %192, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %194 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %195 = load i8*, i8** %194, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %196 = load i64, i64* %i.addr.2, align 8
  %197 = load i64, i64* %k.addr, align 8
  %198 = icmp slt i64 %196, %197
  br i1 %198, label %for.body.2, label %for.end.2

for.body.2:
  %199 = load i64, i64* %k.addr, align 8
  %200 = load i64, i64* %i.addr.2, align 8
  %201 = sub nsw i64 %199, %200
  %202 = and i64 %201, 63
  store i64 %202, i64* %j.addr.1, align 8
  %203 = load i64, i64* %i.addr.2, align 8
  %204 = mul nsw i64 2, %203
  %205 = bitcast i8* %193 to i32*
  %206 = getelementptr inbounds i32, i32* %205, i64 %204
  %207 = load i32, i32* %206, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %208 = zext i32 %207 to i64
  %209 = load i64, i64* %i.addr.2, align 8
  %210 = mul nsw i64 2, %209
  %211 = add nsw i64 %210, 1
  %212 = bitcast i8* %193 to i32*
  %213 = getelementptr inbounds i32, i32* %212, i64 %211
  %214 = load i32, i32* %213, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %215 = zext i32 %214 to i64
  %216 = shl i64 %215, 32
  %217 = or i64 %208, %216
  store i64 %217, i64* %x.addr.2, align 8
  %218 = load i64, i64* %j.addr.1, align 8
  %219 = mul nsw i64 2, %218
  %220 = bitcast i8* %195 to i32*
  %221 = getelementptr inbounds i32, i32* %220, i64 %219
  %222 = load i32, i32* %221, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %223 = zext i32 %222 to i64
  %224 = load i64, i64* %j.addr.1, align 8
  %225 = mul nsw i64 2, %224
  %226 = add nsw i64 %225, 1
  %227 = bitcast i8* %195 to i32*
  %228 = getelementptr inbounds i32, i32* %227, i64 %226
  %229 = load i32, i32* %228, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %230 = zext i32 %229 to i64
  %231 = shl i64 %230, 32
  %232 = or i64 %223, %231
  store i64 %232, i64* %y.addr.1, align 8
  %233 = load i64, i64* %x.addr.2, align 8
  %234 = load i64, i64* %y.addr.1, align 8
  %235 = mul i64 %233, %234
  store i64 %235, i64* %p.addr.2, align 8
  %236 = load i64, i64* %x.addr.2, align 8
  %237 = load i64, i64* %y.addr.1, align 8
  %238 = zext i64 %236 to i128
  %239 = zext i64 %237 to i128
  %240 = mul i128 %238, %239
  %241 = lshr i128 %240, 64
  %242 = trunc i128 %241 to i64
  store i64 %242, i64* %high.addr.2, align 8
  %243 = load i64, i64* %lo.addr, align 8
  %244 = load i64, i64* %p.addr.2, align 8
  %245 = add i64 %243, %244
  store i64 %245, i64* %lo.addr, align 8
  %246 = load i64, i64* %loTop.addr, align 8
  %247 = load i64, i64* %p.addr.2, align 8
  %248 = lshr i64 %247, 32
  %249 = add i64 %246, %248
  store i64 %249, i64* %loTop.addr, align 8
  %250 = load i64, i64* %hi.addr, align 8
  %251 = load i64, i64* %high.addr.2, align 8
  %252 = add i64 %250, %251
  store i64 %252, i64* %hi.addr, align 8
  %253 = load i64, i64* %hiTop.addr, align 8
  %254 = load i64, i64* %high.addr.2, align 8
  %255 = lshr i64 %254, 32
  %256 = add i64 %253, %255
  store i64 %256, i64* %hiTop.addr, align 8
  br label %for.inc.2

for.inc.2:
  %257 = load i64, i64* %i.addr.2, align 8
  %258 = add nsw i64 %257, 1
  store i64 %258, i64* %i.addr.2, align 8
  br label %for.cond.2

for.end.2:
  %259 = load i64, i64* %lo.addr, align 8
  %260 = load i64, i64* %inv.addr, align 8
  %261 = mul i64 %259, %260
  store i64 %261, i64* %m.addr, align 8
  %262 = load i64, i64* %k.addr, align 8
  %263 = mul nsw i64 2, %262
  %264 = load i64, i64* %m.addr, align 8
  %265 = trunc i64 %264 to i32
  %266 = bitcast i8* %46 to i32*
  %267 = getelementptr inbounds i32, i32* %266, i64 %263
  store i32 %265, i32* %267, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %268 = load i64, i64* %k.addr, align 8
  %269 = mul nsw i64 2, %268
  %270 = add nsw i64 %269, 1
  %271 = load i64, i64* %m.addr, align 8
  %272 = lshr i64 %271, 32
  %273 = trunc i64 %272 to i32
  %274 = bitcast i8* %46 to i32*
  %275 = getelementptr inbounds i32, i32* %274, i64 %270
  store i32 %273, i32* %275, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %276 = load i64, i64* %m.addr, align 8
  %277 = load i64, i64* %n0.addr, align 8
  %278 = mul i64 %276, %277
  store i64 %278, i64* %q.addr, align 8
  %279 = load i64, i64* %m.addr, align 8
  %280 = load i64, i64* %n0.addr, align 8
  %281 = zext i64 %279 to i128
  %282 = zext i64 %280 to i128
  %283 = mul i128 %281, %282
  %284 = lshr i128 %283, 64
  %285 = trunc i128 %284 to i64
  store i64 %285, i64* %high.addr.3, align 8
  %286 = load i64, i64* %lo.addr, align 8
  %287 = load i64, i64* %q.addr, align 8
  %288 = add i64 %286, %287
  store i64 %288, i64* %lo.addr, align 8
  %289 = load i64, i64* %loTop.addr, align 8
  %290 = load i64, i64* %q.addr, align 8
  %291 = lshr i64 %290, 32
  %292 = add i64 %289, %291
  store i64 %292, i64* %loTop.addr, align 8
  %293 = load i64, i64* %hi.addr, align 8
  %294 = load i64, i64* %high.addr.3, align 8
  %295 = add i64 %293, %294
  store i64 %295, i64* %hi.addr, align 8
  %296 = load i64, i64* %hiTop.addr, align 8
  %297 = load i64, i64* %high.addr.3, align 8
  %298 = lshr i64 %297, 32
  %299 = add i64 %296, %298
  store i64 %299, i64* %hiTop.addr, align 8
  %300 = load i64, i64* %lo.addr, align 8
  %301 = load i64, i64* %loTop.addr, align 8
  %302 = call i64 @columnCarry(i64 %300, i64 %301)
  store i64 %302, i64* %carry.addr, align 8
  %303 = load i64, i64* %hi.addr, align 8
  %304 = load i64, i64* %carry.addr, align 8
  %305 = add i64 %303, %304
  store i64 %305, i64* %lo.addr, align 8
  %306 = load i64, i64* %hiTop.addr, align 8
  store i64 %306, i64* %loTop.addr, align 8
  br label %for.inc

for.inc:
  %307 = load i64, i64* %k.addr, align 8
  %308 = add nsw i64 %307, 1
  store i64 %308, i64* %k.addr, align 8
  br label %for.cond

for.end:
  store i64 0, i64* %k.addr.1, align 8
  %309 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %310 = load i64, i64* %309, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %311 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %312 = load i8*, i8** %311, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %313 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %314 = load i8*, i8** %313, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %315 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %316 = load i8*, i8** %315, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %317 = load i64, i64* %k.addr.1, align 8
  %318 = load i64, i64* %digits.addr, align 8
  %319 = icmp slt i64 %317, %318
  br i1 %319, label %for.body.3, label %for.end.3

for.body.3:
  store i64 0, i64* %hi.addr.1, align 8
  store i64 0, i64* %hiTop.addr.1, align 8
  store i64 0, i64* %crossLo.addr.1, align 8
  store i64 0, i64* %crossLoTop.addr.1, align 8
  store i64 0, i64* %crossHi.addr.1, align 8
  store i64 0, i64* %crossHiTop.addr.1, align 8
  %320 = load i64, i64* %k.addr.1, align 8
  %321 = add nsw i64 %320, 1
  store i64 %321, i64* %i.addr.3, align 8
  %322 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %323 = load i64, i64* %322, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %324 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %325 = load i8*, i8** %324, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.4

for.cond.4:
  %326 = load i64, i64* %i.addr.3, align 8
  %327 = load i64, i64* %digits.addr, align 8
  %328 = load i64, i64* %k.addr.1, align 8
  %329 = add nsw i64 %327, %328
  %330 = add nsw i64 %329, 1
  %331 = ashr i64 %330, 1
  %332 = icmp slt i64 %326, %331
  br i1 %332, label %for.body.4, label %for.end.4

for.body.4:
  %333 = load i64, i64* %digits.addr, align 8
  %334 = load i64, i64* %k.addr.1, align 8
  %335 = add nsw i64 %333, %334
  %336 = load i64, i64* %i.addr.3, align 8
  %337 = sub nsw i64 %335, %336
  %338 = and i64 %337, 63
  store i64 %338, i64* %j.addr.2, align 8
  %339 = load i64, i64* %i.addr.3, align 8
  %340 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %339)
  %341 = extractvalue { i64, i1 } %340, 0
  %342 = extractvalue { i64, i1 } %340, 1
  br i1 %342, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %343 = icmp ult i64 %341, %323
  br i1 %343, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 %341, i64 %323)
  unreachable

bounds.ok.2:
  %344 = bitcast i8* %325 to i32*
  %345 = getelementptr inbounds i32, i32* %344, i64 %341
  %346 = load i32, i32* %345, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %347 = zext i32 %346 to i64
  %348 = load i64, i64* %i.addr.3, align 8
  %349 = call { i64, i1 } @llvm.smul.with.overflow.i64(i64 2, i64 %348)
  %350 = extractvalue { i64, i1 } %349, 0
  %351 = extractvalue { i64, i1 } %349, 1
  br i1 %351, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %352 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %350, i64 1)
  %353 = extractvalue { i64, i1 } %352, 0
  %354 = extractvalue { i64, i1 } %352, 1
  br i1 %354, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  %355 = icmp ult i64 %353, %323
  br i1 %355, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 %353, i64 %323)
  unreachable

bounds.ok.3:
  %356 = bitcast i8* %325 to i32*
  %357 = getelementptr inbounds i32, i32* %356, i64 %353
  %358 = load i32, i32* %357, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %359 = zext i32 %358 to i64
  %360 = shl i64 %359, 32
  %361 = or i64 %347, %360
  store i64 %361, i64* %x.addr.3, align 8
  %362 = load i64, i64* %j.addr.2, align 8
  %363 = mul nsw i64 2, %362
  %364 = bitcast i8* %325 to i32*
  %365 = getelementptr inbounds i32, i32* %364, i64 %363
  %366 = load i32, i32* %365, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %367 = zext i32 %366 to i64
  %368 = load i64, i64* %j.addr.2, align 8
  %369 = mul nsw i64 2, %368
  %370 = add nsw i64 %369, 1
  %371 = bitcast i8* %325 to i32*
  %372 = getelementptr inbounds i32, i32* %371, i64 %370
  %373 = load i32, i32* %372, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %374 = zext i32 %373 to i64
  %375 = shl i64 %374, 32
  %376 = or i64 %367, %375
  store i64 %376, i64* %y.addr.2, align 8
  %377 = load i64, i64* %x.addr.3, align 8
  %378 = load i64, i64* %y.addr.2, align 8
  %379 = mul i64 %377, %378
  store i64 %379, i64* %p.addr.3, align 8
  %380 = load i64, i64* %x.addr.3, align 8
  %381 = load i64, i64* %y.addr.2, align 8
  %382 = zext i64 %380 to i128
  %383 = zext i64 %381 to i128
  %384 = mul i128 %382, %383
  %385 = lshr i128 %384, 64
  %386 = trunc i128 %385 to i64
  store i64 %386, i64* %high.addr.4, align 8
  %387 = load i64, i64* %crossLo.addr.1, align 8
  %388 = load i64, i64* %p.addr.3, align 8
  %389 = add i64 %387, %388
  store i64 %389, i64* %crossLo.addr.1, align 8
  %390 = load i64, i64* %crossLoTop.addr.1, align 8
  %391 = load i64, i64* %p.addr.3, align 8
  %392 = lshr i64 %391, 32
  %393 = add i64 %390, %392
  store i64 %393, i64* %crossLoTop.addr.1, align 8
  %394 = load i64, i64* %crossHi.addr.1, align 8
  %395 = load i64, i64* %high.addr.4, align 8
  %396 = add i64 %394, %395
  store i64 %396, i64* %crossHi.addr.1, align 8
  %397 = load i64, i64* %crossHiTop.addr.1, align 8
  %398 = load i64, i64* %high.addr.4, align 8
  %399 = lshr i64 %398, 32
  %400 = add i64 %397, %399
  store i64 %400, i64* %crossHiTop.addr.1, align 8
  br label %for.inc.4

for.inc.4:
  %401 = load i64, i64* %i.addr.3, align 8
  %402 = call { i64, i1 } @llvm.sadd.with.overflow.i64(i64 %401, i64 1)
  %403 = extractvalue { i64, i1 } %402, 0
  %404 = extractvalue { i64, i1 } %402, 1
  br i1 %404, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i64 %403, i64* %i.addr.3, align 8
  br label %for.cond.4

for.end.4:
  %405 = load i64, i64* %lo.addr, align 8
  %406 = load i64, i64* %crossLo.addr.1, align 8
  %407 = shl i64 %406, 1
  %408 = add i64 %405, %407
  store i64 %408, i64* %lo.addr, align 8
  %409 = load i64, i64* %loTop.addr, align 8
  %410 = load i64, i64* %crossLoTop.addr.1, align 8
  %411 = shl i64 %410, 1
  %412 = add i64 %409, %411
  store i64 %412, i64* %loTop.addr, align 8
  %413 = load i64, i64* %hi.addr.1, align 8
  %414 = load i64, i64* %crossHi.addr.1, align 8
  %415 = shl i64 %414, 1
  %416 = add i64 %413, %415
  store i64 %416, i64* %hi.addr.1, align 8
  %417 = load i64, i64* %hiTop.addr.1, align 8
  %418 = load i64, i64* %crossHiTop.addr.1, align 8
  %419 = shl i64 %418, 1
  %420 = add i64 %417, %419
  store i64 %420, i64* %hiTop.addr.1, align 8
  %421 = load i64, i64* %k.addr.1, align 8
  %422 = and i64 %421, 1
  %423 = load i64, i64* %digits.addr, align 8
  %424 = and i64 %423, 1
  %425 = icmp eq i64 %422, %424
  br i1 %425, label %if.then.2, label %if.end.2

if.then.2:
  %426 = load i64, i64* %digits.addr, align 8
  %427 = load i64, i64* %k.addr.1, align 8
  %428 = add nsw i64 %426, %427
  %429 = ashr i64 %428, 1
  %430 = and i64 %429, 63
  store i64 %430, i64* %i.addr.4, align 8
  %431 = load i64, i64* %i.addr.4, align 8
  %432 = mul nsw i64 2, %431
  %433 = bitcast i8* %312 to i32*
  %434 = getelementptr inbounds i32, i32* %433, i64 %432
  %435 = load i32, i32* %434, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %436 = zext i32 %435 to i64
  %437 = load i64, i64* %i.addr.4, align 8
  %438 = mul nsw i64 2, %437
  %439 = add nsw i64 %438, 1
  %440 = bitcast i8* %312 to i32*
  %441 = getelementptr inbounds i32, i32* %440, i64 %439
  %442 = load i32, i32* %441, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %443 = zext i32 %442 to i64
  %444 = shl i64 %443, 32
  %445 = or i64 %436, %444
  store i64 %445, i64* %x.addr.4, align 8
  %446 = load i64, i64* %x.addr.4, align 8
  %447 = load i64, i64* %x.addr.4, align 8
  %448 = mul i64 %446, %447
  store i64 %448, i64* %p.addr.4, align 8
  %449 = load i64, i64* %x.addr.4, align 8
  %450 = load i64, i64* %x.addr.4, align 8
  %451 = zext i64 %449 to i128
  %452 = zext i64 %450 to i128
  %453 = mul i128 %451, %452
  %454 = lshr i128 %453, 64
  %455 = trunc i128 %454 to i64
  store i64 %455, i64* %high.addr.5, align 8
  %456 = load i64, i64* %lo.addr, align 8
  %457 = load i64, i64* %p.addr.4, align 8
  %458 = add i64 %456, %457
  store i64 %458, i64* %lo.addr, align 8
  %459 = load i64, i64* %loTop.addr, align 8
  %460 = load i64, i64* %p.addr.4, align 8
  %461 = lshr i64 %460, 32
  %462 = add i64 %459, %461
  store i64 %462, i64* %loTop.addr, align 8
  %463 = load i64, i64* %hi.addr.1, align 8
  %464 = load i64, i64* %high.addr.5, align 8
  %465 = add i64 %463, %464
  store i64 %465, i64* %hi.addr.1, align 8
  %466 = load i64, i64* %hiTop.addr.1, align 8
  %467 = load i64, i64* %high.addr.5, align 8
  %468 = lshr i64 %467, 32
  %469 = add i64 %466, %468
  store i64 %469, i64* %hiTop.addr.1, align 8
  br label %if.end.2

if.end.2:
  %470 = load i64, i64* %k.addr.1, align 8
  %471 = add nsw i64 %470, 1
  store i64 %471, i64* %i.addr.5, align 8
  %472 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %473 = load i8*, i8** %472, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %474 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %475 = load i8*, i8** %474, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.5

for.cond.5:
  %476 = load i64, i64* %i.addr.5, align 8
  %477 = load i64, i64* %digits.addr, align 8
  %478 = icmp slt i64 %476, %477
  br i1 %478, label %for.body.5, label %for.end.5

for.body.5:
  %479 = load i64, i64* %digits.addr, align 8
  %480 = load i64, i64* %k.addr.1, align 8
  %481 = add nsw i64 %479, %480
  %482 = load i64, i64* %i.addr.5, align 8
  %483 = sub nsw i64 %481, %482
  %484 = and i64 %483, 63
  store i64 %484, i64* %j.addr.3, align 8
  %485 = load i64, i64* %i.addr.5, align 8
  %486 = mul nsw i64 2, %485
  %487 = bitcast i8* %473 to i32*
  %488 = getelementptr inbounds i32, i32* %487, i64 %486
  %489 = load i32, i32* %488, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %490 = zext i32 %489 to i64
  %491 = load i64, i64* %i.addr.5, align 8
  %492 = mul nsw i64 2, %491
  %493 = add nsw i64 %492, 1
  %494 = bitcast i8* %473 to i32*
  %495 = getelementptr inbounds i32, i32* %494, i64 %493
  %496 = load i32, i32* %495, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %497 = zext i32 %496 to i64
  %498 = shl i64 %497, 32
  %499 = or i64 %490, %498
  store i64 %499, i64* %x.addr.5, align 8
  %500 = load i64, i64* %j.addr.3, align 8
  %501 = mul nsw i64 2, %500
  %502 = bitcast i8* %475 to i32*
  %503 = getelementptr inbounds i32, i32* %502, i64 %501
  %504 = load i32, i32* %503, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %505 = zext i32 %504 to i64
  %506 = load i64, i64* %j.addr.3, align 8
  %507 = mul nsw i64 2, %506
  %508 = add nsw i64 %507, 1
  %509 = bitcast i8* %475 to i32*
  %510 = getelementptr inbounds i32, i32* %509, i64 %508
  %511 = load i32, i32* %510, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %512 = zext i32 %511 to i64
  %513 = shl i64 %512, 32
  %514 = or i64 %505, %513
  store i64 %514, i64* %y.addr.3, align 8
  %515 = load i64, i64* %x.addr.5, align 8
  %516 = load i64, i64* %y.addr.3, align 8
  %517 = mul i64 %515, %516
  store i64 %517, i64* %p.addr.5, align 8
  %518 = load i64, i64* %x.addr.5, align 8
  %519 = load i64, i64* %y.addr.3, align 8
  %520 = zext i64 %518 to i128
  %521 = zext i64 %519 to i128
  %522 = mul i128 %520, %521
  %523 = lshr i128 %522, 64
  %524 = trunc i128 %523 to i64
  store i64 %524, i64* %high.addr.6, align 8
  %525 = load i64, i64* %lo.addr, align 8
  %526 = load i64, i64* %p.addr.5, align 8
  %527 = add i64 %525, %526
  store i64 %527, i64* %lo.addr, align 8
  %528 = load i64, i64* %loTop.addr, align 8
  %529 = load i64, i64* %p.addr.5, align 8
  %530 = lshr i64 %529, 32
  %531 = add i64 %528, %530
  store i64 %531, i64* %loTop.addr, align 8
  %532 = load i64, i64* %hi.addr.1, align 8
  %533 = load i64, i64* %high.addr.6, align 8
  %534 = add i64 %532, %533
  store i64 %534, i64* %hi.addr.1, align 8
  %535 = load i64, i64* %hiTop.addr.1, align 8
  %536 = load i64, i64* %high.addr.6, align 8
  %537 = lshr i64 %536, 32
  %538 = add i64 %535, %537
  store i64 %538, i64* %hiTop.addr.1, align 8
  br label %for.inc.5

for.inc.5:
  %539 = load i64, i64* %i.addr.5, align 8
  %540 = add nsw i64 %539, 1
  store i64 %540, i64* %i.addr.5, align 8
  br label %for.cond.5

for.end.5:
  %541 = load i64, i64* %k.addr.1, align 8
  %542 = mul nsw i64 2, %541
  %543 = load i64, i64* %lo.addr, align 8
  %544 = trunc i64 %543 to i32
  %545 = bitcast i8* %314 to i32*
  %546 = getelementptr inbounds i32, i32* %545, i64 %542
  store i32 %544, i32* %546, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %547 = load i64, i64* %k.addr.1, align 8
  %548 = mul nsw i64 2, %547
  %549 = add nsw i64 %548, 1
  %550 = load i64, i64* %lo.addr, align 8
  %551 = lshr i64 %550, 32
  %552 = trunc i64 %551 to i32
  %553 = bitcast i8* %314 to i32*
  %554 = getelementptr inbounds i32, i32* %553, i64 %549
  store i32 %552, i32* %554, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %555 = load i64, i64* %lo.addr, align 8
  %556 = load i64, i64* %loTop.addr, align 8
  %557 = call i64 @columnCarry(i64 %555, i64 %556)
  store i64 %557, i64* %carry.addr.1, align 8
  %558 = load i64, i64* %hi.addr.1, align 8
  %559 = load i64, i64* %carry.addr.1, align 8
  %560 = add i64 %558, %559
  store i64 %560, i64* %lo.addr, align 8
  %561 = load i64, i64* %hiTop.addr.1, align 8
  store i64 %561, i64* %loTop.addr, align 8
  br label %for.inc.3

for.inc.3:
  %562 = load i64, i64* %k.addr.1, align 8
  %563 = add nsw i64 %562, 1
  store i64 %563, i64* %k.addr.1, align 8
  br label %for.cond.3

for.end.3:
  %564 = load i64, i64* %lo.addr, align 8
  %565 = trunc i64 %564 to i32
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %565, %struct.nish_array* %n, i32 %count)
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body.1 ], [ 2, %bounds.ok ], [ 0, %ovf.ok.1 ], [ 0, %for.inc.1 ], [ 2, %for.body.4 ], [ 2, %bounds.ok.2 ], [ 0, %ovf.ok.5 ], [ 0, %for.inc.4 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal void @rsaSignMontMul(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %n0inv, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  %i.addr = alloca i32, align 4
  %live.addr = alloca i64, align 8
  %bi.addr = alloca i64, align 8
  %carry.addr = alloca i64, align 8
  %j.addr = alloca i32, align 4
  %s.addr = alloca i64, align 8
  %top.addr = alloca i64, align 8
  %m.addr = alloca i64, align 8
  %c.addr = alloca i64, align 8
  %j.addr.1 = alloca i32, align 4
  %s.addr.1 = alloca i64, align 8
  %last.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  %3 = icmp slt i32 %2, 128
  br i1 %3, label %lor.end.5, label %lor.rhs.5

lor.rhs.5:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp slt i32 %6, 128
  br label %lor.end.5

lor.end.5:
  %8 = phi i1 [ true, %entry ], [ %7, %lor.rhs.5 ]
  br i1 %8, label %lor.end.4, label %lor.rhs.4

lor.rhs.4:
  %9 = icmp sgt i32 %count, 128
  br label %lor.end.4

lor.end.4:
  %10 = phi i1 [ true, %lor.end.5 ], [ %9, %lor.rhs.4 ]
  br i1 %10, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %11 = icmp slt i32 %count, 1
  br label %lor.end.3

lor.end.3:
  %12 = phi i1 [ true, %lor.end.4 ], [ %11, %lor.rhs.3 ]
  br i1 %12, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 130
  br label %lor.end.2

lor.end.2:
  %17 = phi i1 [ true, %lor.end.3 ], [ %16, %lor.rhs.2 ]
  br i1 %17, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  %21 = icmp slt i32 %20, 128
  br label %lor.end.1

lor.end.1:
  %22 = phi i1 [ true, %lor.end.2 ], [ %21, %lor.rhs.1 ]
  br i1 %22, label %lor.end, label %lor.rhs

lor.rhs:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = icmp slt i32 %25, 128
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %lor.end.1 ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  ret void

if.end:
  br i1 true, label %land.rhs, label %land.end

land.rhs:
  %28 = and i32 %count, 1
  %29 = icmp eq i32 %28, 0
  br label %land.end

land.end:
  %30 = phi i1 [ false, %if.end ], [ %29, %land.rhs ]
  br i1 %30, label %if.then.1, label %if.end.1

if.then.1:
  call void @montMul64(%struct.nish_array* %out, %struct.nish_array* %a, %struct.nish_array* %b, %struct.nish_array* %n, i32 %n0inv, %struct.nish_array* %t, i32 %count)
  ret void

if.end.1:
  store i32 0, i32* %i.addr, align 4
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %39 = load i32, i32* %i.addr, align 4
  %40 = icmp slt i32 %39, %count
  br i1 %40, label %for.body, label %for.end

for.body:
  %41 = load i32, i32* %i.addr, align 4
  %42 = icmp eq i32 %41, 0
  br i1 %42, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %43 = phi i64 [ 0, %cond.true ], [ 4294967295, %cond.false ]
  store i64 %43, i64* %live.addr, align 8
  %44 = load i32, i32* %i.addr, align 4
  %45 = sext i32 %44 to i64
  %46 = bitcast i8* %32 to i32*
  %47 = getelementptr inbounds i32, i32* %46, i64 %45
  %48 = load i32, i32* %47, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %49 = zext i32 %48 to i64
  store i64 %49, i64* %bi.addr, align 8
  store i64 0, i64* %carry.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %54 = load i32, i32* %j.addr, align 4
  %55 = icmp slt i32 %54, %count
  br i1 %55, label %for.body.1, label %for.end.1

for.body.1:
  %56 = load i32, i32* %j.addr, align 4
  %57 = sext i32 %56 to i64
  %58 = bitcast i8* %51 to i32*
  %59 = getelementptr inbounds i32, i32* %58, i64 %57
  %60 = load i32, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %61 = zext i32 %60 to i64
  %62 = load i64, i64* %live.addr, align 8
  %63 = and i64 %61, %62
  %64 = load i32, i32* %j.addr, align 4
  %65 = sext i32 %64 to i64
  %66 = bitcast i8* %53 to i32*
  %67 = getelementptr inbounds i32, i32* %66, i64 %65
  %68 = load i32, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %69 = zext i32 %68 to i64
  %70 = load i64, i64* %bi.addr, align 8
  %71 = mul i64 %69, %70
  %72 = add i64 %63, %71
  %73 = load i64, i64* %carry.addr, align 8
  %74 = add i64 %72, %73
  store i64 %74, i64* %s.addr, align 8
  %75 = load i32, i32* %j.addr, align 4
  %76 = sext i32 %75 to i64
  %77 = load i64, i64* %s.addr, align 8
  %78 = trunc i64 %77 to i32
  %79 = bitcast i8* %51 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 %76
  store i32 %78, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %81 = load i64, i64* %s.addr, align 8
  %82 = lshr i64 %81, 32
  store i64 %82, i64* %carry.addr, align 8
  br label %for.inc.1

for.inc.1:
  %83 = load i32, i32* %j.addr, align 4
  %84 = add nsw i32 %83, 1
  store i32 %84, i32* %j.addr, align 4
  br label %for.cond.1

for.end.1:
  %85 = sext i32 %count to i64
  %86 = bitcast i8* %34 to i32*
  %87 = getelementptr inbounds i32, i32* %86, i64 %85
  %88 = load i32, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = zext i32 %88 to i64
  %90 = load i64, i64* %live.addr, align 8
  %91 = and i64 %89, %90
  %92 = load i64, i64* %carry.addr, align 8
  %93 = add i64 %91, %92
  store i64 %93, i64* %top.addr, align 8
  %94 = sext i32 %count to i64
  %95 = load i64, i64* %top.addr, align 8
  %96 = trunc i64 %95 to i32
  %97 = bitcast i8* %34 to i32*
  %98 = getelementptr inbounds i32, i32* %97, i64 %94
  store i32 %96, i32* %98, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %99 = add nsw i32 %count, 1
  %100 = sext i32 %99 to i64
  %101 = load i64, i64* %top.addr, align 8
  %102 = lshr i64 %101, 32
  %103 = trunc i64 %102 to i32
  %104 = bitcast i8* %34 to i32*
  %105 = getelementptr inbounds i32, i32* %104, i64 %100
  store i32 %103, i32* %105, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %106 = bitcast i8* %34 to i32*
  %107 = getelementptr inbounds i32, i32* %106, i64 0
  %108 = load i32, i32* %107, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %109 = zext i32 %108 to i64
  %110 = zext i32 %n0inv to i64
  %111 = mul i64 %109, %110
  %112 = trunc i64 %111 to i32
  %113 = zext i32 %112 to i64
  store i64 %113, i64* %m.addr, align 8
  %114 = bitcast i8* %34 to i32*
  %115 = getelementptr inbounds i32, i32* %114, i64 0
  %116 = load i32, i32* %115, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %117 = zext i32 %116 to i64
  %118 = load i64, i64* %m.addr, align 8
  %119 = bitcast i8* %38 to i32*
  %120 = getelementptr inbounds i32, i32* %119, i64 0
  %121 = load i32, i32* %120, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %122 = zext i32 %121 to i64
  %123 = mul i64 %118, %122
  %124 = add i64 %117, %123
  %125 = lshr i64 %124, 32
  store i64 %125, i64* %c.addr, align 8
  store i32 1, i32* %j.addr.1, align 4
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %127 = load i8*, i8** %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %129 = load i8*, i8** %128, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %130 = load i32, i32* %j.addr.1, align 4
  %131 = icmp slt i32 %130, %count
  br i1 %131, label %for.body.2, label %for.end.2

for.body.2:
  %132 = load i32, i32* %j.addr.1, align 4
  %133 = sext i32 %132 to i64
  %134 = bitcast i8* %127 to i32*
  %135 = getelementptr inbounds i32, i32* %134, i64 %133
  %136 = load i32, i32* %135, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %137 = zext i32 %136 to i64
  %138 = load i64, i64* %m.addr, align 8
  %139 = load i32, i32* %j.addr.1, align 4
  %140 = sext i32 %139 to i64
  %141 = bitcast i8* %129 to i32*
  %142 = getelementptr inbounds i32, i32* %141, i64 %140
  %143 = load i32, i32* %142, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %144 = zext i32 %143 to i64
  %145 = mul i64 %138, %144
  %146 = add i64 %137, %145
  %147 = load i64, i64* %c.addr, align 8
  %148 = add i64 %146, %147
  store i64 %148, i64* %s.addr.1, align 8
  %149 = load i32, i32* %j.addr.1, align 4
  %150 = sub nsw i32 %149, 1
  %151 = sext i32 %150 to i64
  %152 = load i64, i64* %s.addr.1, align 8
  %153 = trunc i64 %152 to i32
  %154 = bitcast i8* %127 to i32*
  %155 = getelementptr inbounds i32, i32* %154, i64 %151
  store i32 %153, i32* %155, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %156 = load i64, i64* %s.addr.1, align 8
  %157 = lshr i64 %156, 32
  store i64 %157, i64* %c.addr, align 8
  br label %for.inc.2

for.inc.2:
  %158 = load i32, i32* %j.addr.1, align 4
  %159 = add nsw i32 %158, 1
  store i32 %159, i32* %j.addr.1, align 4
  br label %for.cond.2

for.end.2:
  %160 = sext i32 %count to i64
  %161 = bitcast i8* %34 to i32*
  %162 = getelementptr inbounds i32, i32* %161, i64 %160
  %163 = load i32, i32* %162, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %164 = zext i32 %163 to i64
  %165 = load i64, i64* %c.addr, align 8
  %166 = add i64 %164, %165
  store i64 %166, i64* %last.addr, align 8
  %167 = sub nsw i32 %count, 1
  %168 = sext i32 %167 to i64
  %169 = load i64, i64* %last.addr, align 8
  %170 = trunc i64 %169 to i32
  %171 = bitcast i8* %34 to i32*
  %172 = getelementptr inbounds i32, i32* %171, i64 %168
  store i32 %170, i32* %172, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %173 = sext i32 %count to i64
  %174 = add nsw i32 %count, 1
  %175 = sext i32 %174 to i64
  %176 = bitcast i8* %34 to i32*
  %177 = getelementptr inbounds i32, i32* %176, i64 %175
  %178 = load i32, i32* %177, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %179 = load i64, i64* %last.addr, align 8
  %180 = lshr i64 %179, 32
  %181 = trunc i64 %180 to i32
  %182 = add i32 %178, %181
  %183 = bitcast i8* %34 to i32*
  %184 = getelementptr inbounds i32, i32* %183, i64 %173
  store i32 %182, i32* %184, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %185 = load i32, i32* %i.addr, align 4
  %186 = add nsw i32 %185, 1
  store i32 %186, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %187 = sext i32 %count to i64
  %188 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %189 = load i8*, i8** %188, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %190 = bitcast i8* %189 to i32*
  %191 = getelementptr inbounds i32, i32* %190, i64 %187
  %192 = load i32, i32* %191, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %192, %struct.nish_array* %n, i32 %count)
  ret void
}

define internal void @montSqr(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %n0inv, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  br i1 true, label %land.rhs, label %land.end

land.rhs:
  %0 = and i32 %count, 1
  %1 = icmp eq i32 %0, 0
  br label %land.end

land.end:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs ]
  br i1 %2, label %if.then, label %if.end

if.then:
  call void @montSqr64(%struct.nish_array* %out, %struct.nish_array* %a, %struct.nish_array* %n, i32 %n0inv, %struct.nish_array* %t, i32 %count)
  ret void

if.end:
  call void @rsaSignMontMul(%struct.nish_array* %out, %struct.nish_array* %a, %struct.nish_array* %a, %struct.nish_array* %n, i32 %n0inv, %struct.nish_array* %t, i32 %count)
  ret void
}

define internal void @rsaSignWindowStep(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %acc, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %sel, i32 noundef %nibble, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, i32 noundef %n0inv, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  %s.addr = alloca i32, align 4
  %l.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %mask.addr = alloca i32, align 4
  %l.addr.1 = alloca i32, align 4
  %at.addr = alloca i32, align 4
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.2

lor.end.2:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.2 ]
  br i1 %2, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = mul nsw i32 16, %count
  %7 = icmp slt i32 %5, %6
  br label %lor.end.1

lor.end.1:
  %8 = phi i1 [ true, %lor.end.2 ], [ %7, %lor.rhs.1 ]
  br i1 %8, label %lor.end, label %lor.rhs

lor.rhs:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = trunc i64 %10 to i32
  %12 = icmp slt i32 %11, 128
  br label %lor.end

lor.end:
  %13 = phi i1 [ true, %lor.end.1 ], [ %12, %lor.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i32 0, i32* %s.addr, align 4
  br label %for.cond

for.cond:
  %14 = load i32, i32* %s.addr, align 4
  %15 = icmp slt i32 %14, 4
  br i1 %15, label %for.body, label %for.end

for.body:
  call void @montSqr(%struct.nish_array* %acc, %struct.nish_array* %acc, %struct.nish_array* %n, i32 %n0inv, %struct.nish_array* %t, i32 %count)
  br label %for.inc

for.inc:
  %16 = load i32, i32* %s.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %s.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %l.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %20 = load i32, i32* %l.addr, align 4
  %21 = icmp slt i32 %20, %count
  br i1 %21, label %for.body.1, label %for.end.1

for.body.1:
  %22 = load i32, i32* %l.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %19 to i32*
  %25 = getelementptr inbounds i32, i32* %24, i64 %23
  store i32 0, i32* %25, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc.1

for.inc.1:
  %26 = load i32, i32* %l.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %l.addr, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %j.addr, align 4
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %34 = load i32, i32* %j.addr, align 4
  %35 = icmp slt i32 %34, 16
  br i1 %35, label %for.body.2, label %for.end.2

for.body.2:
  %36 = load i32, i32* %j.addr, align 4
  %37 = xor i32 %36, %nibble
  %38 = sub i32 0, %37
  %39 = or i32 %37, %38
  %40 = lshr i32 %39, 31
  %41 = sub i32 %40, 1
  %42 = call i32 asm "", "=r,0"(i32 %41) readnone nounwind
  store i32 %42, i32* %mask.addr, align 4
  store i32 0, i32* %l.addr.1, align 4
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 0
  %44 = load i64, i64* %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %49 = load i32, i32* %l.addr.1, align 4
  %50 = icmp slt i32 %49, %count
  br i1 %50, label %for.body.3, label %for.end.3

for.body.3:
  %51 = load i32, i32* %j.addr, align 4
  %52 = mul nsw i32 %51, %count
  %53 = load i32, i32* %l.addr.1, align 4
  %54 = add nsw i32 %52, %53
  store i32 %54, i32* %at.addr, align 4
  %55 = load i32, i32* %at.addr, align 4
  %56 = trunc i64 %44 to i32
  %57 = icmp slt i32 %55, %56
  br i1 %57, label %if.then.1, label %if.end.1

if.then.1:
  %58 = load i32, i32* %l.addr.1, align 4
  %59 = sext i32 %58 to i64
  %60 = load i32, i32* %l.addr.1, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %48 to i32*
  %63 = getelementptr inbounds i32, i32* %62, i64 %61
  %64 = load i32, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %65 = load i32, i32* %at.addr, align 4
  %66 = sext i32 %65 to i64
  %67 = bitcast i8* %46 to i32*
  %68 = getelementptr inbounds i32, i32* %67, i64 %66
  %69 = load i32, i32* %68, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %70 = load i32, i32* %mask.addr, align 4
  %71 = and i32 %69, %70
  %72 = or i32 %64, %71
  %73 = bitcast i8* %48 to i32*
  %74 = getelementptr inbounds i32, i32* %73, i64 %59
  store i32 %72, i32* %74, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.1

if.end.1:
  br label %for.inc.3

for.inc.3:
  %75 = load i32, i32* %l.addr.1, align 4
  %76 = add nsw i32 %75, 1
  store i32 %76, i32* %l.addr.1, align 4
  br label %for.cond.3

for.end.3:
  br label %for.inc.2

for.inc.2:
  %77 = load i32, i32* %j.addr, align 4
  %78 = add nsw i32 %77, 1
  store i32 %78, i32* %j.addr, align 4
  br label %for.cond.2

for.end.2:
  call void @rsaSignMontMul(%struct.nish_array* %acc, %struct.nish_array* %acc, %struct.nish_array* %sel, %struct.nish_array* %n, i32 %n0inv, %struct.nish_array* %t, i32 %count)
  ret void
}

define void @rsaSignMontMulAt(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #2 {
entry:
  call void @rsaSignMontMul(%struct.nish_array* %out, %struct.nish_array* %a, %struct.nish_array* %b, %struct.nish_array* %n, i32 1866257063, %struct.nish_array* %t, i32 %count)
  ret void
}

define void @rsaSignWindowStepAt(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %acc, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %sel, i32 noundef %nibble, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #2 {
entry:
  call void @rsaSignWindowStep(%struct.nish_array* %acc, %struct.nish_array* %table, %struct.nish_array* %sel, i32 %nibble, %struct.nish_array* %n, i32 1866257063, %struct.nish_array* %t, i32 64)
  ret void
}

define void @rsaSignTableLoad(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %acc, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %sel, i32 noundef %nibble, i32 noundef %count) #2 {
entry:
  %l.addr = alloca i32, align 4
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.2

lor.end.2:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.2 ]
  br i1 %2, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = mul nsw i32 16, %count
  %7 = icmp slt i32 %5, %6
  br label %lor.end.1

lor.end.1:
  %8 = phi i1 [ true, %lor.end.2 ], [ %7, %lor.rhs.1 ]
  br i1 %8, label %lor.end, label %lor.rhs

lor.rhs:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = trunc i64 %10 to i32
  %12 = icmp slt i32 %11, 128
  br label %lor.end

lor.end:
  %13 = phi i1 [ true, %lor.end.1 ], [ %12, %lor.rhs ]
  br i1 %13, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i32 0, i32* %l.addr, align 4
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %sel, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %20 = load i32, i32* %l.addr, align 4
  %21 = icmp slt i32 %20, %count
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load i32, i32* %l.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %nibble, i32 %count)
  %25 = extractvalue { i32, i1 } %24, 0
  %26 = extractvalue { i32, i1 } %24, 1
  br i1 %26, label %ovf.fail, label %ovf.ok

ovf.ok:
  %27 = load i32, i32* %l.addr, align 4
  %28 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %27)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %31 = sext i32 %29 to i64
  %32 = icmp ult i64 %31, %17
  br i1 %32, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %31, i64 %17)
  unreachable

bounds.ok:
  %33 = bitcast i8* %19 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %31
  %35 = load i32, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = bitcast i8* %15 to i32*
  %37 = getelementptr inbounds i32, i32* %36, i64 %23
  store i32 %35, i32* %37, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %38 = load i32, i32* %l.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %l.addr, align 4
  br label %for.cond

for.end:
  ret void

ovf.fail:
  %ovf.op = phi i32 [ 2, %for.body ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define void @rsaSignModAdd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #0 {
entry:
  %carry.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %s.addr = alloca i64, align 8
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.3

lor.end.3:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.3 ]
  br i1 %2, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %5, 128
  br label %lor.end.2

lor.end.2:
  %7 = phi i1 [ true, %lor.end.3 ], [ %6, %lor.rhs.2 ]
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 128
  br label %lor.end.1

lor.end.1:
  %12 = phi i1 [ true, %lor.end.2 ], [ %11, %lor.rhs.1 ]
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 128
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %lor.end.1 ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i64 0, i64* %carry.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp slt i32 %24, %count
  br i1 %25, label %for.body, label %for.end

for.body:
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = bitcast i8* %19 to i32*
  %29 = getelementptr inbounds i32, i32* %28, i64 %27
  %30 = load i32, i32* %29, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %31 = zext i32 %30 to i64
  %32 = load i32, i32* %i.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %21 to i32*
  %35 = getelementptr inbounds i32, i32* %34, i64 %33
  %36 = load i32, i32* %35, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = zext i32 %36 to i64
  %38 = add i64 %31, %37
  %39 = load i64, i64* %carry.addr, align 8
  %40 = add i64 %38, %39
  store i64 %40, i64* %s.addr, align 8
  %41 = load i32, i32* %i.addr, align 4
  %42 = sext i32 %41 to i64
  %43 = load i64, i64* %s.addr, align 8
  %44 = trunc i64 %43 to i32
  %45 = bitcast i8* %23 to i32*
  %46 = getelementptr inbounds i32, i32* %45, i64 %42
  store i32 %44, i32* %46, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = load i64, i64* %s.addr, align 8
  %48 = lshr i64 %47, 32
  store i64 %48, i64* %carry.addr, align 8
  br label %for.inc

for.inc:
  %49 = load i32, i32* %i.addr, align 4
  %50 = add nsw i32 %49, 1
  store i32 %50, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %51 = load i64, i64* %carry.addr, align 8
  %52 = trunc i64 %51 to i32
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %52, %struct.nish_array* %n, i32 %count)
  ret void
}

define void @rsaSignModSub(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %n, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t, i32 noundef %count) #0 {
entry:
  %borrow.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %d.addr = alloca i64, align 8
  %back.addr = alloca i32, align 4
  %carry.addr = alloca i64, align 8
  %i.addr.1 = alloca i32, align 4
  %s.addr = alloca i64, align 8
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.5, label %lor.rhs.5

lor.rhs.5:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.5

lor.end.5:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.5 ]
  br i1 %2, label %lor.end.4, label %lor.rhs.4

lor.rhs.4:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %5, 128
  br label %lor.end.4

lor.end.4:
  %7 = phi i1 [ true, %lor.end.5 ], [ %6, %lor.rhs.4 ]
  br i1 %7, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 128
  br label %lor.end.3

lor.end.3:
  %12 = phi i1 [ true, %lor.end.4 ], [ %11, %lor.rhs.3 ]
  br i1 %12, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 128
  br label %lor.end.2

lor.end.2:
  %17 = phi i1 [ true, %lor.end.3 ], [ %16, %lor.rhs.2 ]
  br i1 %17, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = trunc i64 %19 to i32
  %21 = icmp slt i32 %20, 128
  br label %lor.end.1

lor.end.1:
  %22 = phi i1 [ true, %lor.end.2 ], [ %21, %lor.rhs.1 ]
  br i1 %22, label %lor.end, label %lor.rhs

lor.rhs:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  %26 = icmp slt i32 %25, 128
  br label %lor.end

lor.end:
  %27 = phi i1 [ true, %lor.end.1 ], [ %26, %lor.rhs ]
  br i1 %27, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i64 0, i64* %borrow.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %34 = load i32, i32* %i.addr, align 4
  %35 = icmp slt i32 %34, %count
  br i1 %35, label %for.body, label %for.end

for.body:
  %36 = load i32, i32* %i.addr, align 4
  %37 = sext i32 %36 to i64
  %38 = bitcast i8* %29 to i32*
  %39 = getelementptr inbounds i32, i32* %38, i64 %37
  %40 = load i32, i32* %39, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %41 = zext i32 %40 to i64
  %42 = load i32, i32* %i.addr, align 4
  %43 = sext i32 %42 to i64
  %44 = bitcast i8* %31 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 %43
  %46 = load i32, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = zext i32 %46 to i64
  %48 = sub i64 %41, %47
  %49 = load i64, i64* %borrow.addr, align 8
  %50 = sub i64 %48, %49
  store i64 %50, i64* %d.addr, align 8
  %51 = load i32, i32* %i.addr, align 4
  %52 = sext i32 %51 to i64
  %53 = load i64, i64* %d.addr, align 8
  %54 = trunc i64 %53 to i32
  %55 = bitcast i8* %33 to i32*
  %56 = getelementptr inbounds i32, i32* %55, i64 %52
  store i32 %54, i32* %56, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %57 = load i64, i64* %d.addr, align 8
  %58 = lshr i64 %57, 32
  %59 = and i64 %58, 1
  store i64 %59, i64* %borrow.addr, align 8
  br label %for.inc

for.inc:
  %60 = load i32, i32* %i.addr, align 4
  %61 = add nsw i32 %60, 1
  store i32 %61, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %62 = load i64, i64* %borrow.addr, align 8
  %63 = trunc i64 %62 to i32
  %64 = xor i32 %63, 1
  %65 = sub i32 0, %64
  %66 = or i32 %64, %65
  %67 = lshr i32 %66, 31
  %68 = sub i32 %67, 1
  %69 = call i32 asm "", "=r,0"(i32 %68) readnone nounwind
  store i32 %69, i32* %back.addr, align 4
  store i64 0, i64* %carry.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %73 = load i8*, i8** %72, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %76 = load i32, i32* %i.addr.1, align 4
  %77 = icmp slt i32 %76, %count
  br i1 %77, label %for.body.1, label %for.end.1

for.body.1:
  %78 = load i32, i32* %i.addr.1, align 4
  %79 = sext i32 %78 to i64
  %80 = bitcast i8* %71 to i32*
  %81 = getelementptr inbounds i32, i32* %80, i64 %79
  %82 = load i32, i32* %81, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = zext i32 %82 to i64
  %84 = load i32, i32* %i.addr.1, align 4
  %85 = sext i32 %84 to i64
  %86 = bitcast i8* %73 to i32*
  %87 = getelementptr inbounds i32, i32* %86, i64 %85
  %88 = load i32, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = load i32, i32* %back.addr, align 4
  %90 = and i32 %88, %89
  %91 = zext i32 %90 to i64
  %92 = add i64 %83, %91
  %93 = load i64, i64* %carry.addr, align 8
  %94 = add i64 %92, %93
  store i64 %94, i64* %s.addr, align 8
  %95 = load i32, i32* %i.addr.1, align 4
  %96 = sext i32 %95 to i64
  %97 = load i64, i64* %s.addr, align 8
  %98 = trunc i64 %97 to i32
  %99 = bitcast i8* %75 to i32*
  %100 = getelementptr inbounds i32, i32* %99, i64 %96
  store i32 %98, i32* %100, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %101 = load i64, i64* %s.addr, align 8
  %102 = lshr i64 %101, 32
  store i64 %102, i64* %carry.addr, align 8
  br label %for.inc.1

for.inc.1:
  %103 = load i32, i32* %i.addr.1, align 4
  %104 = add nsw i32 %103, 1
  store i32 %104, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define noundef i32 @rsaSignLess(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %count) #3 {
entry:
  %borrow.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %d.addr = alloca i64, align 8
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %1 = icmp sgt i32 %count, 128
  br label %lor.end.2

lor.end.2:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.2 ]
  br i1 %2, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %5, 128
  br label %lor.end.1

lor.end.1:
  %7 = phi i1 [ true, %lor.end.2 ], [ %6, %lor.rhs.1 ]
  br i1 %7, label %lor.end, label %lor.rhs

lor.rhs:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 128
  br label %lor.end

lor.end:
  %12 = phi i1 [ true, %lor.end.1 ], [ %11, %lor.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  store i64 0, i64* %borrow.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %17 = load i32, i32* %i.addr, align 4
  %18 = icmp slt i32 %17, %count
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %14 to i32*
  %22 = getelementptr inbounds i32, i32* %21, i64 %20
  %23 = load i32, i32* %22, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %24 = zext i32 %23 to i64
  %25 = load i32, i32* %i.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %16 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 %26
  %29 = load i32, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %30 = zext i32 %29 to i64
  %31 = sub i64 %24, %30
  %32 = load i64, i64* %borrow.addr, align 8
  %33 = sub i64 %31, %32
  store i64 %33, i64* %d.addr, align 8
  %34 = load i64, i64* %d.addr, align 8
  %35 = lshr i64 %34, 32
  %36 = and i64 %35, 1
  store i64 %36, i64* %borrow.addr, align 8
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load i64, i64* %borrow.addr, align 8
  %40 = trunc i64 %39 to i32
  ret i32 %40
}

define void @rsaSignMul(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %count) #0 {
entry:
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %ai.addr = alloca i64, align 8
  %carry.addr = alloca i64, align 8
  %j.addr = alloca i32, align 4
  %s.addr = alloca i64, align 8
  %0 = icmp slt i32 %count, 1
  br i1 %0, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %1 = icmp sgt i32 %count, 64
  br label %lor.end.3

lor.end.3:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.3 ]
  br i1 %2, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = icmp slt i32 %5, 128
  br label %lor.end.2

lor.end.2:
  %7 = phi i1 [ true, %lor.end.3 ], [ %6, %lor.rhs.2 ]
  br i1 %7, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = trunc i64 %9 to i32
  %11 = icmp slt i32 %10, 128
  br label %lor.end.1

lor.end.1:
  %12 = phi i1 [ true, %lor.end.2 ], [ %11, %lor.rhs.1 ]
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = icmp slt i32 %15, 128
  br label %lor.end

lor.end:
  %17 = phi i1 [ true, %lor.end.1 ], [ %16, %lor.rhs ]
  br i1 %17, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i32 0, i32* %i.addr, align 4
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %20 = load i32, i32* %i.addr, align 4
  %21 = icmp slt i32 %20, %count
  br i1 %21, label %for.body, label %for.end

for.body:
  %22 = load i32, i32* %i.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = bitcast i8* %19 to i32*
  %25 = getelementptr inbounds i32, i32* %24, i64 %23
  store i32 0, i32* %25, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, %count
  %28 = sext i32 %27 to i64
  %29 = bitcast i8* %19 to i32*
  %30 = getelementptr inbounds i32, i32* %29, i64 %28
  store i32 0, i32* %30, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc

for.inc:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %39 = load i32, i32* %i.addr.1, align 4
  %40 = icmp slt i32 %39, %count
  br i1 %40, label %for.body.1, label %for.end.1

for.body.1:
  %41 = load i32, i32* %i.addr.1, align 4
  %42 = sext i32 %41 to i64
  %43 = bitcast i8* %34 to i32*
  %44 = getelementptr inbounds i32, i32* %43, i64 %42
  %45 = load i32, i32* %44, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %46 = zext i32 %45 to i64
  store i64 %46, i64* %ai.addr, align 8
  store i64 0, i64* %carry.addr, align 8
  store i32 0, i32* %j.addr, align 4
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %51 = load i32, i32* %j.addr, align 4
  %52 = icmp slt i32 %51, %count
  br i1 %52, label %for.body.2, label %for.end.2

for.body.2:
  %53 = load i32, i32* %i.addr.1, align 4
  %54 = load i32, i32* %j.addr, align 4
  %55 = add nsw i32 %53, %54
  %56 = sext i32 %55 to i64
  %57 = bitcast i8* %48 to i32*
  %58 = getelementptr inbounds i32, i32* %57, i64 %56
  %59 = load i32, i32* %58, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %60 = zext i32 %59 to i64
  %61 = load i64, i64* %ai.addr, align 8
  %62 = load i32, i32* %j.addr, align 4
  %63 = sext i32 %62 to i64
  %64 = bitcast i8* %50 to i32*
  %65 = getelementptr inbounds i32, i32* %64, i64 %63
  %66 = load i32, i32* %65, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %67 = zext i32 %66 to i64
  %68 = mul i64 %61, %67
  %69 = add i64 %60, %68
  %70 = load i64, i64* %carry.addr, align 8
  %71 = add i64 %69, %70
  store i64 %71, i64* %s.addr, align 8
  %72 = load i32, i32* %i.addr.1, align 4
  %73 = load i32, i32* %j.addr, align 4
  %74 = add nsw i32 %72, %73
  %75 = sext i32 %74 to i64
  %76 = load i64, i64* %s.addr, align 8
  %77 = trunc i64 %76 to i32
  %78 = bitcast i8* %48 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %75
  store i32 %77, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %80 = load i64, i64* %s.addr, align 8
  %81 = lshr i64 %80, 32
  store i64 %81, i64* %carry.addr, align 8
  br label %for.inc.2

for.inc.2:
  %82 = load i32, i32* %j.addr, align 4
  %83 = add nsw i32 %82, 1
  store i32 %83, i32* %j.addr, align 4
  br label %for.cond.2

for.end.2:
  %84 = load i32, i32* %i.addr.1, align 4
  %85 = add nsw i32 %84, %count
  %86 = sext i32 %85 to i64
  %87 = load i64, i64* %carry.addr, align 8
  %88 = trunc i64 %87 to i32
  %89 = bitcast i8* %36 to i32*
  %90 = getelementptr inbounds i32, i32* %89, i64 %86
  store i32 %88, i32* %90, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  br label %for.inc.1

for.inc.1:
  %91 = load i32, i32* %i.addr.1, align 4
  %92 = add nsw i32 %91, 1
  store i32 %92, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!14, !15, !16, !17, !18}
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
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
