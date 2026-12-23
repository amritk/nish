%struct.nish_array = type { i64, i64, i8* }

declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #1
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #1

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
  %high.addr = alloca i64, align 8
  %0 = shl i64 %highs, 32
  %1 = sub i64 %sum, %0
  %2 = lshr i64 %1, 32
  %3 = add i64 %highs, %2
  store i64 %3, i64* %high.addr, align 8
  %4 = load i64, i64* %high.addr, align 8
  %5 = lshr i64 %4, 32
  ret i64 %5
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
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %54 = load i64, i64* %k.addr, align 8
  %55 = load i64, i64* %digits.addr, align 8
  %56 = icmp slt i64 %54, %55
  br i1 %56, label %for.body, label %for.end

for.body:
  store i64 0, i64* %hi.addr, align 8
  store i64 0, i64* %hiTop.addr, align 8
  store i64 0, i64* %i.addr, align 8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %61 = load i64, i64* %i.addr, align 8
  %62 = load i64, i64* %k.addr, align 8
  %63 = icmp sle i64 %61, %62
  br i1 %63, label %for.body.1, label %for.end.1

for.body.1:
  %64 = load i64, i64* %k.addr, align 8
  %65 = load i64, i64* %i.addr, align 8
  %66 = sub nsw i64 %64, %65
  %67 = and i64 %66, 63
  store i64 %67, i64* %j.addr, align 8
  %68 = load i64, i64* %i.addr, align 8
  %69 = mul nsw i64 2, %68
  %70 = bitcast i8* %58 to i32*
  %71 = getelementptr inbounds i32, i32* %70, i64 %69
  %72 = load i32, i32* %71, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %73 = zext i32 %72 to i64
  %74 = load i64, i64* %i.addr, align 8
  %75 = mul nsw i64 2, %74
  %76 = add nsw i64 %75, 1
  %77 = bitcast i8* %58 to i32*
  %78 = getelementptr inbounds i32, i32* %77, i64 %76
  %79 = load i32, i32* %78, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %80 = zext i32 %79 to i64
  %81 = shl i64 %80, 32
  %82 = or i64 %73, %81
  store i64 %82, i64* %x.addr, align 8
  %83 = load i64, i64* %j.addr, align 8
  %84 = mul nsw i64 2, %83
  %85 = bitcast i8* %60 to i32*
  %86 = getelementptr inbounds i32, i32* %85, i64 %84
  %87 = load i32, i32* %86, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %88 = zext i32 %87 to i64
  %89 = load i64, i64* %j.addr, align 8
  %90 = mul nsw i64 2, %89
  %91 = add nsw i64 %90, 1
  %92 = bitcast i8* %60 to i32*
  %93 = getelementptr inbounds i32, i32* %92, i64 %91
  %94 = load i32, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %95 = zext i32 %94 to i64
  %96 = shl i64 %95, 32
  %97 = or i64 %88, %96
  store i64 %97, i64* %y.addr, align 8
  %98 = load i64, i64* %x.addr, align 8
  %99 = load i64, i64* %y.addr, align 8
  %100 = mul i64 %98, %99
  store i64 %100, i64* %p.addr, align 8
  %101 = load i64, i64* %x.addr, align 8
  %102 = load i64, i64* %y.addr, align 8
  %103 = zext i64 %101 to i128
  %104 = zext i64 %102 to i128
  %105 = mul i128 %103, %104
  %106 = lshr i128 %105, 64
  %107 = trunc i128 %106 to i64
  store i64 %107, i64* %high.addr, align 8
  %108 = load i64, i64* %lo.addr, align 8
  %109 = load i64, i64* %p.addr, align 8
  %110 = add i64 %108, %109
  store i64 %110, i64* %lo.addr, align 8
  %111 = load i64, i64* %loTop.addr, align 8
  %112 = load i64, i64* %p.addr, align 8
  %113 = lshr i64 %112, 32
  %114 = add i64 %111, %113
  store i64 %114, i64* %loTop.addr, align 8
  %115 = load i64, i64* %hi.addr, align 8
  %116 = load i64, i64* %high.addr, align 8
  %117 = add i64 %115, %116
  store i64 %117, i64* %hi.addr, align 8
  %118 = load i64, i64* %hiTop.addr, align 8
  %119 = load i64, i64* %high.addr, align 8
  %120 = lshr i64 %119, 32
  %121 = add i64 %118, %120
  store i64 %121, i64* %hiTop.addr, align 8
  br label %for.inc.1

for.inc.1:
  %122 = load i64, i64* %i.addr, align 8
  %123 = add nsw i64 %122, 1
  store i64 %123, i64* %i.addr, align 8
  br label %for.cond.1

for.end.1:
  store i64 0, i64* %i.addr.1, align 8
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %125 = load i8*, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %127 = load i8*, i8** %126, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %128 = load i64, i64* %i.addr.1, align 8
  %129 = load i64, i64* %k.addr, align 8
  %130 = icmp slt i64 %128, %129
  br i1 %130, label %for.body.2, label %for.end.2

for.body.2:
  %131 = load i64, i64* %k.addr, align 8
  %132 = load i64, i64* %i.addr.1, align 8
  %133 = sub nsw i64 %131, %132
  %134 = and i64 %133, 63
  store i64 %134, i64* %j.addr.1, align 8
  %135 = load i64, i64* %i.addr.1, align 8
  %136 = mul nsw i64 2, %135
  %137 = bitcast i8* %125 to i32*
  %138 = getelementptr inbounds i32, i32* %137, i64 %136
  %139 = load i32, i32* %138, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %140 = zext i32 %139 to i64
  %141 = load i64, i64* %i.addr.1, align 8
  %142 = mul nsw i64 2, %141
  %143 = add nsw i64 %142, 1
  %144 = bitcast i8* %125 to i32*
  %145 = getelementptr inbounds i32, i32* %144, i64 %143
  %146 = load i32, i32* %145, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %147 = zext i32 %146 to i64
  %148 = shl i64 %147, 32
  %149 = or i64 %140, %148
  store i64 %149, i64* %x.addr.1, align 8
  %150 = load i64, i64* %j.addr.1, align 8
  %151 = mul nsw i64 2, %150
  %152 = bitcast i8* %127 to i32*
  %153 = getelementptr inbounds i32, i32* %152, i64 %151
  %154 = load i32, i32* %153, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %155 = zext i32 %154 to i64
  %156 = load i64, i64* %j.addr.1, align 8
  %157 = mul nsw i64 2, %156
  %158 = add nsw i64 %157, 1
  %159 = bitcast i8* %127 to i32*
  %160 = getelementptr inbounds i32, i32* %159, i64 %158
  %161 = load i32, i32* %160, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %162 = zext i32 %161 to i64
  %163 = shl i64 %162, 32
  %164 = or i64 %155, %163
  store i64 %164, i64* %y.addr.1, align 8
  %165 = load i64, i64* %x.addr.1, align 8
  %166 = load i64, i64* %y.addr.1, align 8
  %167 = mul i64 %165, %166
  store i64 %167, i64* %p.addr.1, align 8
  %168 = load i64, i64* %x.addr.1, align 8
  %169 = load i64, i64* %y.addr.1, align 8
  %170 = zext i64 %168 to i128
  %171 = zext i64 %169 to i128
  %172 = mul i128 %170, %171
  %173 = lshr i128 %172, 64
  %174 = trunc i128 %173 to i64
  store i64 %174, i64* %high.addr.1, align 8
  %175 = load i64, i64* %lo.addr, align 8
  %176 = load i64, i64* %p.addr.1, align 8
  %177 = add i64 %175, %176
  store i64 %177, i64* %lo.addr, align 8
  %178 = load i64, i64* %loTop.addr, align 8
  %179 = load i64, i64* %p.addr.1, align 8
  %180 = lshr i64 %179, 32
  %181 = add i64 %178, %180
  store i64 %181, i64* %loTop.addr, align 8
  %182 = load i64, i64* %hi.addr, align 8
  %183 = load i64, i64* %high.addr.1, align 8
  %184 = add i64 %182, %183
  store i64 %184, i64* %hi.addr, align 8
  %185 = load i64, i64* %hiTop.addr, align 8
  %186 = load i64, i64* %high.addr.1, align 8
  %187 = lshr i64 %186, 32
  %188 = add i64 %185, %187
  store i64 %188, i64* %hiTop.addr, align 8
  br label %for.inc.2

for.inc.2:
  %189 = load i64, i64* %i.addr.1, align 8
  %190 = add nsw i64 %189, 1
  store i64 %190, i64* %i.addr.1, align 8
  br label %for.cond.2

for.end.2:
  %191 = load i64, i64* %lo.addr, align 8
  %192 = load i64, i64* %inv.addr, align 8
  %193 = mul i64 %191, %192
  store i64 %193, i64* %m.addr, align 8
  %194 = load i64, i64* %k.addr, align 8
  %195 = mul nsw i64 2, %194
  %196 = load i64, i64* %m.addr, align 8
  %197 = trunc i64 %196 to i32
  %198 = bitcast i8* %51 to i32*
  %199 = getelementptr inbounds i32, i32* %198, i64 %195
  store i32 %197, i32* %199, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %200 = load i64, i64* %k.addr, align 8
  %201 = mul nsw i64 2, %200
  %202 = add nsw i64 %201, 1
  %203 = load i64, i64* %m.addr, align 8
  %204 = lshr i64 %203, 32
  %205 = trunc i64 %204 to i32
  %206 = bitcast i8* %51 to i32*
  %207 = getelementptr inbounds i32, i32* %206, i64 %202
  store i32 %205, i32* %207, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %208 = load i64, i64* %m.addr, align 8
  %209 = load i64, i64* %n0.addr, align 8
  %210 = mul i64 %208, %209
  store i64 %210, i64* %q.addr, align 8
  %211 = load i64, i64* %m.addr, align 8
  %212 = load i64, i64* %n0.addr, align 8
  %213 = zext i64 %211 to i128
  %214 = zext i64 %212 to i128
  %215 = mul i128 %213, %214
  %216 = lshr i128 %215, 64
  %217 = trunc i128 %216 to i64
  store i64 %217, i64* %high.addr.2, align 8
  %218 = load i64, i64* %lo.addr, align 8
  %219 = load i64, i64* %q.addr, align 8
  %220 = add i64 %218, %219
  store i64 %220, i64* %lo.addr, align 8
  %221 = load i64, i64* %loTop.addr, align 8
  %222 = load i64, i64* %q.addr, align 8
  %223 = lshr i64 %222, 32
  %224 = add i64 %221, %223
  store i64 %224, i64* %loTop.addr, align 8
  %225 = load i64, i64* %hi.addr, align 8
  %226 = load i64, i64* %high.addr.2, align 8
  %227 = add i64 %225, %226
  store i64 %227, i64* %hi.addr, align 8
  %228 = load i64, i64* %hiTop.addr, align 8
  %229 = load i64, i64* %high.addr.2, align 8
  %230 = lshr i64 %229, 32
  %231 = add i64 %228, %230
  store i64 %231, i64* %hiTop.addr, align 8
  %232 = load i64, i64* %lo.addr, align 8
  %233 = load i64, i64* %loTop.addr, align 8
  %234 = call i64 @columnCarry(i64 %232, i64 %233)
  store i64 %234, i64* %carry.addr, align 8
  %235 = load i64, i64* %hi.addr, align 8
  %236 = load i64, i64* %carry.addr, align 8
  %237 = add i64 %235, %236
  store i64 %237, i64* %lo.addr, align 8
  %238 = load i64, i64* %hiTop.addr, align 8
  store i64 %238, i64* %loTop.addr, align 8
  br label %for.inc

for.inc:
  %239 = load i64, i64* %k.addr, align 8
  %240 = add nsw i64 %239, 1
  store i64 %240, i64* %k.addr, align 8
  br label %for.cond

for.end:
  store i64 0, i64* %k.addr.1, align 8
  %241 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %242 = load i8*, i8** %241, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %243 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %244 = load i8*, i8** %243, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %245 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %246 = load i8*, i8** %245, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %247 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %248 = load i8*, i8** %247, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %249 = load i64, i64* %k.addr.1, align 8
  %250 = load i64, i64* %digits.addr, align 8
  %251 = icmp slt i64 %249, %250
  br i1 %251, label %for.body.3, label %for.end.3

for.body.3:
  store i64 0, i64* %hi.addr.1, align 8
  store i64 0, i64* %hiTop.addr.1, align 8
  %252 = load i64, i64* %k.addr.1, align 8
  %253 = add nsw i64 %252, 1
  store i64 %253, i64* %i.addr.2, align 8
  %254 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %255 = load i8*, i8** %254, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %256 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %257 = load i8*, i8** %256, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.4

for.cond.4:
  %258 = load i64, i64* %i.addr.2, align 8
  %259 = load i64, i64* %digits.addr, align 8
  %260 = icmp slt i64 %258, %259
  br i1 %260, label %for.body.4, label %for.end.4

for.body.4:
  %261 = load i64, i64* %digits.addr, align 8
  %262 = load i64, i64* %k.addr.1, align 8
  %263 = add nsw i64 %261, %262
  %264 = load i64, i64* %i.addr.2, align 8
  %265 = sub nsw i64 %263, %264
  %266 = and i64 %265, 63
  store i64 %266, i64* %j.addr.2, align 8
  %267 = load i64, i64* %i.addr.2, align 8
  %268 = mul nsw i64 2, %267
  %269 = bitcast i8* %255 to i32*
  %270 = getelementptr inbounds i32, i32* %269, i64 %268
  %271 = load i32, i32* %270, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %272 = zext i32 %271 to i64
  %273 = load i64, i64* %i.addr.2, align 8
  %274 = mul nsw i64 2, %273
  %275 = add nsw i64 %274, 1
  %276 = bitcast i8* %255 to i32*
  %277 = getelementptr inbounds i32, i32* %276, i64 %275
  %278 = load i32, i32* %277, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %279 = zext i32 %278 to i64
  %280 = shl i64 %279, 32
  %281 = or i64 %272, %280
  store i64 %281, i64* %x.addr.2, align 8
  %282 = load i64, i64* %j.addr.2, align 8
  %283 = mul nsw i64 2, %282
  %284 = bitcast i8* %257 to i32*
  %285 = getelementptr inbounds i32, i32* %284, i64 %283
  %286 = load i32, i32* %285, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %287 = zext i32 %286 to i64
  %288 = load i64, i64* %j.addr.2, align 8
  %289 = mul nsw i64 2, %288
  %290 = add nsw i64 %289, 1
  %291 = bitcast i8* %257 to i32*
  %292 = getelementptr inbounds i32, i32* %291, i64 %290
  %293 = load i32, i32* %292, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %294 = zext i32 %293 to i64
  %295 = shl i64 %294, 32
  %296 = or i64 %287, %295
  store i64 %296, i64* %y.addr.2, align 8
  %297 = load i64, i64* %x.addr.2, align 8
  %298 = load i64, i64* %y.addr.2, align 8
  %299 = mul i64 %297, %298
  store i64 %299, i64* %p.addr.2, align 8
  %300 = load i64, i64* %x.addr.2, align 8
  %301 = load i64, i64* %y.addr.2, align 8
  %302 = zext i64 %300 to i128
  %303 = zext i64 %301 to i128
  %304 = mul i128 %302, %303
  %305 = lshr i128 %304, 64
  %306 = trunc i128 %305 to i64
  store i64 %306, i64* %high.addr.3, align 8
  %307 = load i64, i64* %lo.addr, align 8
  %308 = load i64, i64* %p.addr.2, align 8
  %309 = add i64 %307, %308
  store i64 %309, i64* %lo.addr, align 8
  %310 = load i64, i64* %loTop.addr, align 8
  %311 = load i64, i64* %p.addr.2, align 8
  %312 = lshr i64 %311, 32
  %313 = add i64 %310, %312
  store i64 %313, i64* %loTop.addr, align 8
  %314 = load i64, i64* %hi.addr.1, align 8
  %315 = load i64, i64* %high.addr.3, align 8
  %316 = add i64 %314, %315
  store i64 %316, i64* %hi.addr.1, align 8
  %317 = load i64, i64* %hiTop.addr.1, align 8
  %318 = load i64, i64* %high.addr.3, align 8
  %319 = lshr i64 %318, 32
  %320 = add i64 %317, %319
  store i64 %320, i64* %hiTop.addr.1, align 8
  br label %for.inc.4

for.inc.4:
  %321 = load i64, i64* %i.addr.2, align 8
  %322 = add nsw i64 %321, 1
  store i64 %322, i64* %i.addr.2, align 8
  br label %for.cond.4

for.end.4:
  %323 = load i64, i64* %k.addr.1, align 8
  %324 = add nsw i64 %323, 1
  store i64 %324, i64* %i.addr.3, align 8
  %325 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %326 = load i8*, i8** %325, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %327 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %328 = load i8*, i8** %327, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.5

for.cond.5:
  %329 = load i64, i64* %i.addr.3, align 8
  %330 = load i64, i64* %digits.addr, align 8
  %331 = icmp slt i64 %329, %330
  br i1 %331, label %for.body.5, label %for.end.5

for.body.5:
  %332 = load i64, i64* %digits.addr, align 8
  %333 = load i64, i64* %k.addr.1, align 8
  %334 = add nsw i64 %332, %333
  %335 = load i64, i64* %i.addr.3, align 8
  %336 = sub nsw i64 %334, %335
  %337 = and i64 %336, 63
  store i64 %337, i64* %j.addr.3, align 8
  %338 = load i64, i64* %i.addr.3, align 8
  %339 = mul nsw i64 2, %338
  %340 = bitcast i8* %326 to i32*
  %341 = getelementptr inbounds i32, i32* %340, i64 %339
  %342 = load i32, i32* %341, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %343 = zext i32 %342 to i64
  %344 = load i64, i64* %i.addr.3, align 8
  %345 = mul nsw i64 2, %344
  %346 = add nsw i64 %345, 1
  %347 = bitcast i8* %326 to i32*
  %348 = getelementptr inbounds i32, i32* %347, i64 %346
  %349 = load i32, i32* %348, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %350 = zext i32 %349 to i64
  %351 = shl i64 %350, 32
  %352 = or i64 %343, %351
  store i64 %352, i64* %x.addr.3, align 8
  %353 = load i64, i64* %j.addr.3, align 8
  %354 = mul nsw i64 2, %353
  %355 = bitcast i8* %328 to i32*
  %356 = getelementptr inbounds i32, i32* %355, i64 %354
  %357 = load i32, i32* %356, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %358 = zext i32 %357 to i64
  %359 = load i64, i64* %j.addr.3, align 8
  %360 = mul nsw i64 2, %359
  %361 = add nsw i64 %360, 1
  %362 = bitcast i8* %328 to i32*
  %363 = getelementptr inbounds i32, i32* %362, i64 %361
  %364 = load i32, i32* %363, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %365 = zext i32 %364 to i64
  %366 = shl i64 %365, 32
  %367 = or i64 %358, %366
  store i64 %367, i64* %y.addr.3, align 8
  %368 = load i64, i64* %x.addr.3, align 8
  %369 = load i64, i64* %y.addr.3, align 8
  %370 = mul i64 %368, %369
  store i64 %370, i64* %p.addr.3, align 8
  %371 = load i64, i64* %x.addr.3, align 8
  %372 = load i64, i64* %y.addr.3, align 8
  %373 = zext i64 %371 to i128
  %374 = zext i64 %372 to i128
  %375 = mul i128 %373, %374
  %376 = lshr i128 %375, 64
  %377 = trunc i128 %376 to i64
  store i64 %377, i64* %high.addr.4, align 8
  %378 = load i64, i64* %lo.addr, align 8
  %379 = load i64, i64* %p.addr.3, align 8
  %380 = add i64 %378, %379
  store i64 %380, i64* %lo.addr, align 8
  %381 = load i64, i64* %loTop.addr, align 8
  %382 = load i64, i64* %p.addr.3, align 8
  %383 = lshr i64 %382, 32
  %384 = add i64 %381, %383
  store i64 %384, i64* %loTop.addr, align 8
  %385 = load i64, i64* %hi.addr.1, align 8
  %386 = load i64, i64* %high.addr.4, align 8
  %387 = add i64 %385, %386
  store i64 %387, i64* %hi.addr.1, align 8
  %388 = load i64, i64* %hiTop.addr.1, align 8
  %389 = load i64, i64* %high.addr.4, align 8
  %390 = lshr i64 %389, 32
  %391 = add i64 %388, %390
  store i64 %391, i64* %hiTop.addr.1, align 8
  br label %for.inc.5

for.inc.5:
  %392 = load i64, i64* %i.addr.3, align 8
  %393 = add nsw i64 %392, 1
  store i64 %393, i64* %i.addr.3, align 8
  br label %for.cond.5

for.end.5:
  %394 = load i64, i64* %k.addr.1, align 8
  %395 = mul nsw i64 2, %394
  %396 = load i64, i64* %lo.addr, align 8
  %397 = trunc i64 %396 to i32
  %398 = bitcast i8* %246 to i32*
  %399 = getelementptr inbounds i32, i32* %398, i64 %395
  store i32 %397, i32* %399, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %400 = load i64, i64* %k.addr.1, align 8
  %401 = mul nsw i64 2, %400
  %402 = add nsw i64 %401, 1
  %403 = load i64, i64* %lo.addr, align 8
  %404 = lshr i64 %403, 32
  %405 = trunc i64 %404 to i32
  %406 = bitcast i8* %246 to i32*
  %407 = getelementptr inbounds i32, i32* %406, i64 %402
  store i32 %405, i32* %407, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %408 = load i64, i64* %lo.addr, align 8
  %409 = load i64, i64* %loTop.addr, align 8
  %410 = call i64 @columnCarry(i64 %408, i64 %409)
  store i64 %410, i64* %carry.addr.1, align 8
  %411 = load i64, i64* %hi.addr.1, align 8
  %412 = load i64, i64* %carry.addr.1, align 8
  %413 = add i64 %411, %412
  store i64 %413, i64* %lo.addr, align 8
  %414 = load i64, i64* %hiTop.addr.1, align 8
  store i64 %414, i64* %loTop.addr, align 8
  br label %for.inc.3

for.inc.3:
  %415 = load i64, i64* %k.addr.1, align 8
  %416 = add nsw i64 %415, 1
  store i64 %416, i64* %k.addr.1, align 8
  br label %for.cond.3

for.end.3:
  %417 = load i64, i64* %lo.addr, align 8
  %418 = trunc i64 %417 to i32
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %418, %struct.nish_array* %n, i32 %count)
  ret void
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
  %pairs.addr = alloca i64, align 8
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
  %pairs.addr.1 = alloca i64, align 8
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
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %47 = load i64, i64* %k.addr, align 8
  %48 = load i64, i64* %digits.addr, align 8
  %49 = icmp slt i64 %47, %48
  br i1 %49, label %for.body, label %for.end

for.body:
  store i64 0, i64* %hi.addr, align 8
  store i64 0, i64* %hiTop.addr, align 8
  store i64 0, i64* %crossLo.addr, align 8
  store i64 0, i64* %crossLoTop.addr, align 8
  store i64 0, i64* %crossHi.addr, align 8
  store i64 0, i64* %crossHiTop.addr, align 8
  %50 = load i64, i64* %k.addr, align 8
  %51 = add nsw i64 %50, 1
  %52 = ashr i64 %51, 1
  store i64 %52, i64* %pairs.addr, align 8
  store i64 0, i64* %i.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %55 = load i64, i64* %i.addr, align 8
  %56 = load i64, i64* %pairs.addr, align 8
  %57 = icmp slt i64 %55, %56
  br i1 %57, label %for.body.1, label %for.end.1

for.body.1:
  %58 = load i64, i64* %k.addr, align 8
  %59 = load i64, i64* %i.addr, align 8
  %60 = sub nsw i64 %58, %59
  %61 = and i64 %60, 63
  store i64 %61, i64* %j.addr, align 8
  %62 = load i64, i64* %i.addr, align 8
  %63 = mul nsw i64 2, %62
  %64 = bitcast i8* %54 to i32*
  %65 = getelementptr inbounds i32, i32* %64, i64 %63
  %66 = load i32, i32* %65, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %67 = zext i32 %66 to i64
  %68 = load i64, i64* %i.addr, align 8
  %69 = mul nsw i64 2, %68
  %70 = add nsw i64 %69, 1
  %71 = bitcast i8* %54 to i32*
  %72 = getelementptr inbounds i32, i32* %71, i64 %70
  %73 = load i32, i32* %72, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %74 = zext i32 %73 to i64
  %75 = shl i64 %74, 32
  %76 = or i64 %67, %75
  store i64 %76, i64* %x.addr, align 8
  %77 = load i64, i64* %j.addr, align 8
  %78 = mul nsw i64 2, %77
  %79 = bitcast i8* %54 to i32*
  %80 = getelementptr inbounds i32, i32* %79, i64 %78
  %81 = load i32, i32* %80, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %82 = zext i32 %81 to i64
  %83 = load i64, i64* %j.addr, align 8
  %84 = mul nsw i64 2, %83
  %85 = add nsw i64 %84, 1
  %86 = bitcast i8* %54 to i32*
  %87 = getelementptr inbounds i32, i32* %86, i64 %85
  %88 = load i32, i32* %87, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = zext i32 %88 to i64
  %90 = shl i64 %89, 32
  %91 = or i64 %82, %90
  store i64 %91, i64* %y.addr, align 8
  %92 = load i64, i64* %x.addr, align 8
  %93 = load i64, i64* %y.addr, align 8
  %94 = mul i64 %92, %93
  store i64 %94, i64* %p.addr, align 8
  %95 = load i64, i64* %x.addr, align 8
  %96 = load i64, i64* %y.addr, align 8
  %97 = zext i64 %95 to i128
  %98 = zext i64 %96 to i128
  %99 = mul i128 %97, %98
  %100 = lshr i128 %99, 64
  %101 = trunc i128 %100 to i64
  store i64 %101, i64* %high.addr, align 8
  %102 = load i64, i64* %crossLo.addr, align 8
  %103 = load i64, i64* %p.addr, align 8
  %104 = add i64 %102, %103
  store i64 %104, i64* %crossLo.addr, align 8
  %105 = load i64, i64* %crossLoTop.addr, align 8
  %106 = load i64, i64* %p.addr, align 8
  %107 = lshr i64 %106, 32
  %108 = add i64 %105, %107
  store i64 %108, i64* %crossLoTop.addr, align 8
  %109 = load i64, i64* %crossHi.addr, align 8
  %110 = load i64, i64* %high.addr, align 8
  %111 = add i64 %109, %110
  store i64 %111, i64* %crossHi.addr, align 8
  %112 = load i64, i64* %crossHiTop.addr, align 8
  %113 = load i64, i64* %high.addr, align 8
  %114 = lshr i64 %113, 32
  %115 = add i64 %112, %114
  store i64 %115, i64* %crossHiTop.addr, align 8
  br label %for.inc.1

for.inc.1:
  %116 = load i64, i64* %i.addr, align 8
  %117 = add nsw i64 %116, 1
  store i64 %117, i64* %i.addr, align 8
  br label %for.cond.1

for.end.1:
  %118 = load i64, i64* %lo.addr, align 8
  %119 = load i64, i64* %crossLo.addr, align 8
  %120 = shl i64 %119, 1
  %121 = add i64 %118, %120
  store i64 %121, i64* %lo.addr, align 8
  %122 = load i64, i64* %loTop.addr, align 8
  %123 = load i64, i64* %crossLoTop.addr, align 8
  %124 = shl i64 %123, 1
  %125 = add i64 %122, %124
  store i64 %125, i64* %loTop.addr, align 8
  %126 = load i64, i64* %hi.addr, align 8
  %127 = load i64, i64* %crossHi.addr, align 8
  %128 = shl i64 %127, 1
  %129 = add i64 %126, %128
  store i64 %129, i64* %hi.addr, align 8
  %130 = load i64, i64* %hiTop.addr, align 8
  %131 = load i64, i64* %crossHiTop.addr, align 8
  %132 = shl i64 %131, 1
  %133 = add i64 %130, %132
  store i64 %133, i64* %hiTop.addr, align 8
  %134 = load i64, i64* %k.addr, align 8
  %135 = and i64 %134, 1
  %136 = icmp eq i64 %135, 0
  br i1 %136, label %if.then.1, label %if.end.1

if.then.1:
  %137 = load i64, i64* %k.addr, align 8
  %138 = ashr i64 %137, 1
  %139 = and i64 %138, 63
  store i64 %139, i64* %i.addr.1, align 8
  %140 = load i64, i64* %i.addr.1, align 8
  %141 = mul nsw i64 2, %140
  %142 = bitcast i8* %42 to i32*
  %143 = getelementptr inbounds i32, i32* %142, i64 %141
  %144 = load i32, i32* %143, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %145 = zext i32 %144 to i64
  %146 = load i64, i64* %i.addr.1, align 8
  %147 = mul nsw i64 2, %146
  %148 = add nsw i64 %147, 1
  %149 = bitcast i8* %42 to i32*
  %150 = getelementptr inbounds i32, i32* %149, i64 %148
  %151 = load i32, i32* %150, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %152 = zext i32 %151 to i64
  %153 = shl i64 %152, 32
  %154 = or i64 %145, %153
  store i64 %154, i64* %x.addr.1, align 8
  %155 = load i64, i64* %x.addr.1, align 8
  %156 = load i64, i64* %x.addr.1, align 8
  %157 = mul i64 %155, %156
  store i64 %157, i64* %p.addr.1, align 8
  %158 = load i64, i64* %x.addr.1, align 8
  %159 = load i64, i64* %x.addr.1, align 8
  %160 = zext i64 %158 to i128
  %161 = zext i64 %159 to i128
  %162 = mul i128 %160, %161
  %163 = lshr i128 %162, 64
  %164 = trunc i128 %163 to i64
  store i64 %164, i64* %high.addr.1, align 8
  %165 = load i64, i64* %lo.addr, align 8
  %166 = load i64, i64* %p.addr.1, align 8
  %167 = add i64 %165, %166
  store i64 %167, i64* %lo.addr, align 8
  %168 = load i64, i64* %loTop.addr, align 8
  %169 = load i64, i64* %p.addr.1, align 8
  %170 = lshr i64 %169, 32
  %171 = add i64 %168, %170
  store i64 %171, i64* %loTop.addr, align 8
  %172 = load i64, i64* %hi.addr, align 8
  %173 = load i64, i64* %high.addr.1, align 8
  %174 = add i64 %172, %173
  store i64 %174, i64* %hi.addr, align 8
  %175 = load i64, i64* %hiTop.addr, align 8
  %176 = load i64, i64* %high.addr.1, align 8
  %177 = lshr i64 %176, 32
  %178 = add i64 %175, %177
  store i64 %178, i64* %hiTop.addr, align 8
  br label %if.end.1

if.end.1:
  store i64 0, i64* %i.addr.2, align 8
  %179 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %180 = load i8*, i8** %179, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %181 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %182 = load i8*, i8** %181, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.2

for.cond.2:
  %183 = load i64, i64* %i.addr.2, align 8
  %184 = load i64, i64* %k.addr, align 8
  %185 = icmp slt i64 %183, %184
  br i1 %185, label %for.body.2, label %for.end.2

for.body.2:
  %186 = load i64, i64* %k.addr, align 8
  %187 = load i64, i64* %i.addr.2, align 8
  %188 = sub nsw i64 %186, %187
  %189 = and i64 %188, 63
  store i64 %189, i64* %j.addr.1, align 8
  %190 = load i64, i64* %i.addr.2, align 8
  %191 = mul nsw i64 2, %190
  %192 = bitcast i8* %180 to i32*
  %193 = getelementptr inbounds i32, i32* %192, i64 %191
  %194 = load i32, i32* %193, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %195 = zext i32 %194 to i64
  %196 = load i64, i64* %i.addr.2, align 8
  %197 = mul nsw i64 2, %196
  %198 = add nsw i64 %197, 1
  %199 = bitcast i8* %180 to i32*
  %200 = getelementptr inbounds i32, i32* %199, i64 %198
  %201 = load i32, i32* %200, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %202 = zext i32 %201 to i64
  %203 = shl i64 %202, 32
  %204 = or i64 %195, %203
  store i64 %204, i64* %x.addr.2, align 8
  %205 = load i64, i64* %j.addr.1, align 8
  %206 = mul nsw i64 2, %205
  %207 = bitcast i8* %182 to i32*
  %208 = getelementptr inbounds i32, i32* %207, i64 %206
  %209 = load i32, i32* %208, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %210 = zext i32 %209 to i64
  %211 = load i64, i64* %j.addr.1, align 8
  %212 = mul nsw i64 2, %211
  %213 = add nsw i64 %212, 1
  %214 = bitcast i8* %182 to i32*
  %215 = getelementptr inbounds i32, i32* %214, i64 %213
  %216 = load i32, i32* %215, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %217 = zext i32 %216 to i64
  %218 = shl i64 %217, 32
  %219 = or i64 %210, %218
  store i64 %219, i64* %y.addr.1, align 8
  %220 = load i64, i64* %x.addr.2, align 8
  %221 = load i64, i64* %y.addr.1, align 8
  %222 = mul i64 %220, %221
  store i64 %222, i64* %p.addr.2, align 8
  %223 = load i64, i64* %x.addr.2, align 8
  %224 = load i64, i64* %y.addr.1, align 8
  %225 = zext i64 %223 to i128
  %226 = zext i64 %224 to i128
  %227 = mul i128 %225, %226
  %228 = lshr i128 %227, 64
  %229 = trunc i128 %228 to i64
  store i64 %229, i64* %high.addr.2, align 8
  %230 = load i64, i64* %lo.addr, align 8
  %231 = load i64, i64* %p.addr.2, align 8
  %232 = add i64 %230, %231
  store i64 %232, i64* %lo.addr, align 8
  %233 = load i64, i64* %loTop.addr, align 8
  %234 = load i64, i64* %p.addr.2, align 8
  %235 = lshr i64 %234, 32
  %236 = add i64 %233, %235
  store i64 %236, i64* %loTop.addr, align 8
  %237 = load i64, i64* %hi.addr, align 8
  %238 = load i64, i64* %high.addr.2, align 8
  %239 = add i64 %237, %238
  store i64 %239, i64* %hi.addr, align 8
  %240 = load i64, i64* %hiTop.addr, align 8
  %241 = load i64, i64* %high.addr.2, align 8
  %242 = lshr i64 %241, 32
  %243 = add i64 %240, %242
  store i64 %243, i64* %hiTop.addr, align 8
  br label %for.inc.2

for.inc.2:
  %244 = load i64, i64* %i.addr.2, align 8
  %245 = add nsw i64 %244, 1
  store i64 %245, i64* %i.addr.2, align 8
  br label %for.cond.2

for.end.2:
  %246 = load i64, i64* %lo.addr, align 8
  %247 = load i64, i64* %inv.addr, align 8
  %248 = mul i64 %246, %247
  store i64 %248, i64* %m.addr, align 8
  %249 = load i64, i64* %k.addr, align 8
  %250 = mul nsw i64 2, %249
  %251 = load i64, i64* %m.addr, align 8
  %252 = trunc i64 %251 to i32
  %253 = bitcast i8* %44 to i32*
  %254 = getelementptr inbounds i32, i32* %253, i64 %250
  store i32 %252, i32* %254, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %255 = load i64, i64* %k.addr, align 8
  %256 = mul nsw i64 2, %255
  %257 = add nsw i64 %256, 1
  %258 = load i64, i64* %m.addr, align 8
  %259 = lshr i64 %258, 32
  %260 = trunc i64 %259 to i32
  %261 = bitcast i8* %44 to i32*
  %262 = getelementptr inbounds i32, i32* %261, i64 %257
  store i32 %260, i32* %262, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %263 = load i64, i64* %m.addr, align 8
  %264 = load i64, i64* %n0.addr, align 8
  %265 = mul i64 %263, %264
  store i64 %265, i64* %q.addr, align 8
  %266 = load i64, i64* %m.addr, align 8
  %267 = load i64, i64* %n0.addr, align 8
  %268 = zext i64 %266 to i128
  %269 = zext i64 %267 to i128
  %270 = mul i128 %268, %269
  %271 = lshr i128 %270, 64
  %272 = trunc i128 %271 to i64
  store i64 %272, i64* %high.addr.3, align 8
  %273 = load i64, i64* %lo.addr, align 8
  %274 = load i64, i64* %q.addr, align 8
  %275 = add i64 %273, %274
  store i64 %275, i64* %lo.addr, align 8
  %276 = load i64, i64* %loTop.addr, align 8
  %277 = load i64, i64* %q.addr, align 8
  %278 = lshr i64 %277, 32
  %279 = add i64 %276, %278
  store i64 %279, i64* %loTop.addr, align 8
  %280 = load i64, i64* %hi.addr, align 8
  %281 = load i64, i64* %high.addr.3, align 8
  %282 = add i64 %280, %281
  store i64 %282, i64* %hi.addr, align 8
  %283 = load i64, i64* %hiTop.addr, align 8
  %284 = load i64, i64* %high.addr.3, align 8
  %285 = lshr i64 %284, 32
  %286 = add i64 %283, %285
  store i64 %286, i64* %hiTop.addr, align 8
  %287 = load i64, i64* %lo.addr, align 8
  %288 = load i64, i64* %loTop.addr, align 8
  %289 = call i64 @columnCarry(i64 %287, i64 %288)
  store i64 %289, i64* %carry.addr, align 8
  %290 = load i64, i64* %hi.addr, align 8
  %291 = load i64, i64* %carry.addr, align 8
  %292 = add i64 %290, %291
  store i64 %292, i64* %lo.addr, align 8
  %293 = load i64, i64* %hiTop.addr, align 8
  store i64 %293, i64* %loTop.addr, align 8
  br label %for.inc

for.inc:
  %294 = load i64, i64* %k.addr, align 8
  %295 = add nsw i64 %294, 1
  store i64 %295, i64* %k.addr, align 8
  br label %for.cond

for.end:
  store i64 0, i64* %k.addr.1, align 8
  %296 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %297 = load i8*, i8** %296, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %298 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %299 = load i8*, i8** %298, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %300 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %301 = load i8*, i8** %300, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.3

for.cond.3:
  %302 = load i64, i64* %k.addr.1, align 8
  %303 = load i64, i64* %digits.addr, align 8
  %304 = icmp slt i64 %302, %303
  br i1 %304, label %for.body.3, label %for.end.3

for.body.3:
  store i64 0, i64* %hi.addr.1, align 8
  store i64 0, i64* %hiTop.addr.1, align 8
  store i64 0, i64* %crossLo.addr.1, align 8
  store i64 0, i64* %crossLoTop.addr.1, align 8
  store i64 0, i64* %crossHi.addr.1, align 8
  store i64 0, i64* %crossHiTop.addr.1, align 8
  %305 = load i64, i64* %digits.addr, align 8
  %306 = load i64, i64* %k.addr.1, align 8
  %307 = add nsw i64 %305, %306
  %308 = add nsw i64 %307, 1
  %309 = ashr i64 %308, 1
  store i64 %309, i64* %pairs.addr.1, align 8
  %310 = load i64, i64* %k.addr.1, align 8
  %311 = add nsw i64 %310, 1
  store i64 %311, i64* %i.addr.3, align 8
  %312 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %313 = load i8*, i8** %312, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.4

for.cond.4:
  %314 = load i64, i64* %i.addr.3, align 8
  %315 = load i64, i64* %pairs.addr.1, align 8
  %316 = icmp slt i64 %314, %315
  br i1 %316, label %for.body.4, label %for.end.4

for.body.4:
  %317 = load i64, i64* %digits.addr, align 8
  %318 = load i64, i64* %k.addr.1, align 8
  %319 = add nsw i64 %317, %318
  %320 = load i64, i64* %i.addr.3, align 8
  %321 = sub nsw i64 %319, %320
  %322 = and i64 %321, 63
  store i64 %322, i64* %j.addr.2, align 8
  %323 = load i64, i64* %i.addr.3, align 8
  %324 = mul nsw i64 2, %323
  %325 = bitcast i8* %313 to i32*
  %326 = getelementptr inbounds i32, i32* %325, i64 %324
  %327 = load i32, i32* %326, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %328 = zext i32 %327 to i64
  %329 = load i64, i64* %i.addr.3, align 8
  %330 = mul nsw i64 2, %329
  %331 = add nsw i64 %330, 1
  %332 = bitcast i8* %313 to i32*
  %333 = getelementptr inbounds i32, i32* %332, i64 %331
  %334 = load i32, i32* %333, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %335 = zext i32 %334 to i64
  %336 = shl i64 %335, 32
  %337 = or i64 %328, %336
  store i64 %337, i64* %x.addr.3, align 8
  %338 = load i64, i64* %j.addr.2, align 8
  %339 = mul nsw i64 2, %338
  %340 = bitcast i8* %313 to i32*
  %341 = getelementptr inbounds i32, i32* %340, i64 %339
  %342 = load i32, i32* %341, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %343 = zext i32 %342 to i64
  %344 = load i64, i64* %j.addr.2, align 8
  %345 = mul nsw i64 2, %344
  %346 = add nsw i64 %345, 1
  %347 = bitcast i8* %313 to i32*
  %348 = getelementptr inbounds i32, i32* %347, i64 %346
  %349 = load i32, i32* %348, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %350 = zext i32 %349 to i64
  %351 = shl i64 %350, 32
  %352 = or i64 %343, %351
  store i64 %352, i64* %y.addr.2, align 8
  %353 = load i64, i64* %x.addr.3, align 8
  %354 = load i64, i64* %y.addr.2, align 8
  %355 = mul i64 %353, %354
  store i64 %355, i64* %p.addr.3, align 8
  %356 = load i64, i64* %x.addr.3, align 8
  %357 = load i64, i64* %y.addr.2, align 8
  %358 = zext i64 %356 to i128
  %359 = zext i64 %357 to i128
  %360 = mul i128 %358, %359
  %361 = lshr i128 %360, 64
  %362 = trunc i128 %361 to i64
  store i64 %362, i64* %high.addr.4, align 8
  %363 = load i64, i64* %crossLo.addr.1, align 8
  %364 = load i64, i64* %p.addr.3, align 8
  %365 = add i64 %363, %364
  store i64 %365, i64* %crossLo.addr.1, align 8
  %366 = load i64, i64* %crossLoTop.addr.1, align 8
  %367 = load i64, i64* %p.addr.3, align 8
  %368 = lshr i64 %367, 32
  %369 = add i64 %366, %368
  store i64 %369, i64* %crossLoTop.addr.1, align 8
  %370 = load i64, i64* %crossHi.addr.1, align 8
  %371 = load i64, i64* %high.addr.4, align 8
  %372 = add i64 %370, %371
  store i64 %372, i64* %crossHi.addr.1, align 8
  %373 = load i64, i64* %crossHiTop.addr.1, align 8
  %374 = load i64, i64* %high.addr.4, align 8
  %375 = lshr i64 %374, 32
  %376 = add i64 %373, %375
  store i64 %376, i64* %crossHiTop.addr.1, align 8
  br label %for.inc.4

for.inc.4:
  %377 = load i64, i64* %i.addr.3, align 8
  %378 = add nsw i64 %377, 1
  store i64 %378, i64* %i.addr.3, align 8
  br label %for.cond.4

for.end.4:
  %379 = load i64, i64* %lo.addr, align 8
  %380 = load i64, i64* %crossLo.addr.1, align 8
  %381 = shl i64 %380, 1
  %382 = add i64 %379, %381
  store i64 %382, i64* %lo.addr, align 8
  %383 = load i64, i64* %loTop.addr, align 8
  %384 = load i64, i64* %crossLoTop.addr.1, align 8
  %385 = shl i64 %384, 1
  %386 = add i64 %383, %385
  store i64 %386, i64* %loTop.addr, align 8
  %387 = load i64, i64* %hi.addr.1, align 8
  %388 = load i64, i64* %crossHi.addr.1, align 8
  %389 = shl i64 %388, 1
  %390 = add i64 %387, %389
  store i64 %390, i64* %hi.addr.1, align 8
  %391 = load i64, i64* %hiTop.addr.1, align 8
  %392 = load i64, i64* %crossHiTop.addr.1, align 8
  %393 = shl i64 %392, 1
  %394 = add i64 %391, %393
  store i64 %394, i64* %hiTop.addr.1, align 8
  %395 = load i64, i64* %k.addr.1, align 8
  %396 = and i64 %395, 1
  %397 = load i64, i64* %digits.addr, align 8
  %398 = and i64 %397, 1
  %399 = icmp eq i64 %396, %398
  br i1 %399, label %if.then.2, label %if.end.2

if.then.2:
  %400 = load i64, i64* %digits.addr, align 8
  %401 = load i64, i64* %k.addr.1, align 8
  %402 = add nsw i64 %400, %401
  %403 = ashr i64 %402, 1
  %404 = and i64 %403, 63
  store i64 %404, i64* %i.addr.4, align 8
  %405 = load i64, i64* %i.addr.4, align 8
  %406 = mul nsw i64 2, %405
  %407 = bitcast i8* %297 to i32*
  %408 = getelementptr inbounds i32, i32* %407, i64 %406
  %409 = load i32, i32* %408, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %410 = zext i32 %409 to i64
  %411 = load i64, i64* %i.addr.4, align 8
  %412 = mul nsw i64 2, %411
  %413 = add nsw i64 %412, 1
  %414 = bitcast i8* %297 to i32*
  %415 = getelementptr inbounds i32, i32* %414, i64 %413
  %416 = load i32, i32* %415, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %417 = zext i32 %416 to i64
  %418 = shl i64 %417, 32
  %419 = or i64 %410, %418
  store i64 %419, i64* %x.addr.4, align 8
  %420 = load i64, i64* %x.addr.4, align 8
  %421 = load i64, i64* %x.addr.4, align 8
  %422 = mul i64 %420, %421
  store i64 %422, i64* %p.addr.4, align 8
  %423 = load i64, i64* %x.addr.4, align 8
  %424 = load i64, i64* %x.addr.4, align 8
  %425 = zext i64 %423 to i128
  %426 = zext i64 %424 to i128
  %427 = mul i128 %425, %426
  %428 = lshr i128 %427, 64
  %429 = trunc i128 %428 to i64
  store i64 %429, i64* %high.addr.5, align 8
  %430 = load i64, i64* %lo.addr, align 8
  %431 = load i64, i64* %p.addr.4, align 8
  %432 = add i64 %430, %431
  store i64 %432, i64* %lo.addr, align 8
  %433 = load i64, i64* %loTop.addr, align 8
  %434 = load i64, i64* %p.addr.4, align 8
  %435 = lshr i64 %434, 32
  %436 = add i64 %433, %435
  store i64 %436, i64* %loTop.addr, align 8
  %437 = load i64, i64* %hi.addr.1, align 8
  %438 = load i64, i64* %high.addr.5, align 8
  %439 = add i64 %437, %438
  store i64 %439, i64* %hi.addr.1, align 8
  %440 = load i64, i64* %hiTop.addr.1, align 8
  %441 = load i64, i64* %high.addr.5, align 8
  %442 = lshr i64 %441, 32
  %443 = add i64 %440, %442
  store i64 %443, i64* %hiTop.addr.1, align 8
  br label %if.end.2

if.end.2:
  %444 = load i64, i64* %k.addr.1, align 8
  %445 = add nsw i64 %444, 1
  store i64 %445, i64* %i.addr.5, align 8
  %446 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %t, i64 0, i32 2
  %447 = load i8*, i8** %446, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %448 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %n, i64 0, i32 2
  %449 = load i8*, i8** %448, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.5

for.cond.5:
  %450 = load i64, i64* %i.addr.5, align 8
  %451 = load i64, i64* %digits.addr, align 8
  %452 = icmp slt i64 %450, %451
  br i1 %452, label %for.body.5, label %for.end.5

for.body.5:
  %453 = load i64, i64* %digits.addr, align 8
  %454 = load i64, i64* %k.addr.1, align 8
  %455 = add nsw i64 %453, %454
  %456 = load i64, i64* %i.addr.5, align 8
  %457 = sub nsw i64 %455, %456
  %458 = and i64 %457, 63
  store i64 %458, i64* %j.addr.3, align 8
  %459 = load i64, i64* %i.addr.5, align 8
  %460 = mul nsw i64 2, %459
  %461 = bitcast i8* %447 to i32*
  %462 = getelementptr inbounds i32, i32* %461, i64 %460
  %463 = load i32, i32* %462, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %464 = zext i32 %463 to i64
  %465 = load i64, i64* %i.addr.5, align 8
  %466 = mul nsw i64 2, %465
  %467 = add nsw i64 %466, 1
  %468 = bitcast i8* %447 to i32*
  %469 = getelementptr inbounds i32, i32* %468, i64 %467
  %470 = load i32, i32* %469, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %471 = zext i32 %470 to i64
  %472 = shl i64 %471, 32
  %473 = or i64 %464, %472
  store i64 %473, i64* %x.addr.5, align 8
  %474 = load i64, i64* %j.addr.3, align 8
  %475 = mul nsw i64 2, %474
  %476 = bitcast i8* %449 to i32*
  %477 = getelementptr inbounds i32, i32* %476, i64 %475
  %478 = load i32, i32* %477, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %479 = zext i32 %478 to i64
  %480 = load i64, i64* %j.addr.3, align 8
  %481 = mul nsw i64 2, %480
  %482 = add nsw i64 %481, 1
  %483 = bitcast i8* %449 to i32*
  %484 = getelementptr inbounds i32, i32* %483, i64 %482
  %485 = load i32, i32* %484, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %486 = zext i32 %485 to i64
  %487 = shl i64 %486, 32
  %488 = or i64 %479, %487
  store i64 %488, i64* %y.addr.3, align 8
  %489 = load i64, i64* %x.addr.5, align 8
  %490 = load i64, i64* %y.addr.3, align 8
  %491 = mul i64 %489, %490
  store i64 %491, i64* %p.addr.5, align 8
  %492 = load i64, i64* %x.addr.5, align 8
  %493 = load i64, i64* %y.addr.3, align 8
  %494 = zext i64 %492 to i128
  %495 = zext i64 %493 to i128
  %496 = mul i128 %494, %495
  %497 = lshr i128 %496, 64
  %498 = trunc i128 %497 to i64
  store i64 %498, i64* %high.addr.6, align 8
  %499 = load i64, i64* %lo.addr, align 8
  %500 = load i64, i64* %p.addr.5, align 8
  %501 = add i64 %499, %500
  store i64 %501, i64* %lo.addr, align 8
  %502 = load i64, i64* %loTop.addr, align 8
  %503 = load i64, i64* %p.addr.5, align 8
  %504 = lshr i64 %503, 32
  %505 = add i64 %502, %504
  store i64 %505, i64* %loTop.addr, align 8
  %506 = load i64, i64* %hi.addr.1, align 8
  %507 = load i64, i64* %high.addr.6, align 8
  %508 = add i64 %506, %507
  store i64 %508, i64* %hi.addr.1, align 8
  %509 = load i64, i64* %hiTop.addr.1, align 8
  %510 = load i64, i64* %high.addr.6, align 8
  %511 = lshr i64 %510, 32
  %512 = add i64 %509, %511
  store i64 %512, i64* %hiTop.addr.1, align 8
  br label %for.inc.5

for.inc.5:
  %513 = load i64, i64* %i.addr.5, align 8
  %514 = add nsw i64 %513, 1
  store i64 %514, i64* %i.addr.5, align 8
  br label %for.cond.5

for.end.5:
  %515 = load i64, i64* %k.addr.1, align 8
  %516 = mul nsw i64 2, %515
  %517 = load i64, i64* %lo.addr, align 8
  %518 = trunc i64 %517 to i32
  %519 = bitcast i8* %299 to i32*
  %520 = getelementptr inbounds i32, i32* %519, i64 %516
  store i32 %518, i32* %520, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %521 = load i64, i64* %k.addr.1, align 8
  %522 = mul nsw i64 2, %521
  %523 = add nsw i64 %522, 1
  %524 = load i64, i64* %lo.addr, align 8
  %525 = lshr i64 %524, 32
  %526 = trunc i64 %525 to i32
  %527 = bitcast i8* %299 to i32*
  %528 = getelementptr inbounds i32, i32* %527, i64 %523
  store i32 %526, i32* %528, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %529 = load i64, i64* %lo.addr, align 8
  %530 = load i64, i64* %loTop.addr, align 8
  %531 = call i64 @columnCarry(i64 %529, i64 %530)
  store i64 %531, i64* %carry.addr.1, align 8
  %532 = load i64, i64* %hi.addr.1, align 8
  %533 = load i64, i64* %carry.addr.1, align 8
  %534 = add i64 %532, %533
  store i64 %534, i64* %lo.addr, align 8
  %535 = load i64, i64* %hiTop.addr.1, align 8
  store i64 %535, i64* %loTop.addr, align 8
  br label %for.inc.3

for.inc.3:
  %536 = load i64, i64* %k.addr.1, align 8
  %537 = add nsw i64 %536, 1
  store i64 %537, i64* %k.addr.1, align 8
  br label %for.cond.3

for.end.3:
  %538 = load i64, i64* %lo.addr, align 8
  %539 = trunc i64 %538 to i32
  call void @rsaSignReduce(%struct.nish_array* %out, %struct.nish_array* %t, i32 %539, %struct.nish_array* %n, i32 %count)
  ret void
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
