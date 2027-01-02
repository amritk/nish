%struct.nish_array = type { i64, i64, i8* }

define noundef i32 @mlkemCsub(i32 noundef %r) #0 {
entry:
  %s.addr = alloca i32, align 4
  %0 = sub i32 %r, 3329
  store i32 %0, i32* %s.addr, align 4
  %1 = load i32, i32* %s.addr, align 4
  %2 = load i32, i32* %s.addr, align 4
  %3 = lshr i32 %2, 31
  %4 = sub i32 0, %3
  %5 = call i32 asm "", "=r,0"(i32 %4) readnone nounwind
  %6 = and i32 3329, %5
  %7 = xor i32 %5, -1
  %8 = and i32 0, %7
  %9 = or i32 %6, %8
  %10 = add i32 %1, %9
  ret i32 %10
}

define noundef i32 @mlkemReduce(i32 noundef %x) #0 {
entry:
  %t.addr = alloca i32, align 4
  %0 = zext i32 %x to i64
  %1 = sext i32 5039 to i64
  %2 = mul i64 %0, %1
  %3 = sext i32 24 to i64
  %4 = and i64 %3, 63
  %5 = lshr i64 %2, %4
  %6 = trunc i64 %5 to i32
  store i32 %6, i32* %t.addr, align 4
  %7 = load i32, i32* %t.addr, align 4
  %8 = mul i32 %7, 3329
  %9 = sub i32 %x, %8
  %10 = tail call i32 @mlkemCsub(i32 %9)
  ret i32 %10
}

define noundef i32 @mlkemMul(i32 noundef %a, i32 noundef %b) #0 {
entry:
  %0 = mul i32 %a, %b
  %1 = tail call i32 @mlkemReduce(i32 %0)
  ret i32 %1
}

define noundef i32 @mlkemAdd(i32 noundef %a, i32 noundef %b) #0 {
entry:
  %0 = add i32 %a, %b
  %1 = tail call i32 @mlkemCsub(i32 %0)
  ret i32 %1
}

define noundef i32 @mlkemSub(i32 noundef %a, i32 noundef %b) #0 {
entry:
  %0 = sub i32 %a, %b
  %1 = add i32 %0, 3329
  %2 = tail call i32 @mlkemCsub(i32 %1)
  ret i32 %2
}

define noundef i32 @mlkemCompress(i32 noundef %x, i32 noundef %d) #0 {
entry:
  %v.addr = alloca i32, align 4
  %t.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %below.addr = alloca i32, align 4
  %0 = and i32 %d, 31
  %1 = shl i32 %x, %0
  %2 = add i32 %1, 1664
  store i32 %2, i32* %v.addr, align 4
  %3 = load i32, i32* %v.addr, align 4
  %4 = zext i32 %3 to i64
  %5 = sext i32 5039 to i64
  %6 = mul i64 %4, %5
  %7 = sext i32 24 to i64
  %8 = and i64 %7, 63
  %9 = lshr i64 %6, %8
  %10 = trunc i64 %9 to i32
  store i32 %10, i32* %t.addr, align 4
  %11 = load i32, i32* %v.addr, align 4
  %12 = load i32, i32* %t.addr, align 4
  %13 = mul i32 %12, 3329
  %14 = sub i32 %11, %13
  store i32 %14, i32* %r.addr, align 4
  %15 = load i32, i32* %r.addr, align 4
  %16 = sub i32 %15, 3329
  %17 = lshr i32 %16, 31
  %18 = sub i32 0, %17
  store i32 %18, i32* %below.addr, align 4
  %19 = load i32, i32* %below.addr, align 4
  %20 = load i32, i32* %t.addr, align 4
  %21 = load i32, i32* %t.addr, align 4
  %22 = add i32 %21, 1
  %23 = call i32 asm "", "=r,0"(i32 %19) readnone nounwind
  %24 = and i32 %20, %23
  %25 = xor i32 %23, -1
  %26 = and i32 %22, %25
  %27 = or i32 %24, %26
  %28 = and i32 %d, 31
  %29 = shl i32 1, %28
  %30 = sub i32 %29, 1
  %31 = and i32 %27, %30
  ret i32 %31
}

define noundef i32 @mlkemDecompress(i32 noundef %y, i32 noundef %d) #0 {
entry:
  %0 = mul i32 %y, 3329
  %1 = sub i32 %d, 1
  %2 = and i32 %1, 31
  %3 = shl i32 1, %2
  %4 = add i32 %0, %3
  %5 = and i32 %d, 31
  %6 = lshr i32 %4, %5
  ret i32 %6
}

define void @mlkemEncode(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, i32 noundef %fo, i32 noundef %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, i32 noundef %oo) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %bits.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %q.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = icmp slt i32 %fo, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = sub nsw i32 %3, 256
  %5 = icmp sgt i32 %fo, %4
  br label %lor.end

lor.end:
  %6 = phi i1 [ true, %entry ], [ %5, %lor.rhs ]
  br i1 %6, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i32 0, i32* %acc.addr, align 4
  store i32 0, i32* %bits.addr, align 4
  store i32 %oo, i32* %p.addr, align 4
  store i32 %fo, i32* %q.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %15 = load i32, i32* %i.addr, align 4
  %16 = icmp slt i32 %15, 256
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = load i32, i32* %q.addr, align 4
  %18 = icmp sge i32 %17, 0
  br label %land.end.1

land.end.1:
  %19 = phi i1 [ false, %for.cond ], [ %18, %land.rhs.1 ]
  br i1 %19, label %land.rhs, label %land.end

land.rhs:
  %20 = load i32, i32* %q.addr, align 4
  %21 = trunc i64 %8 to i32
  %22 = icmp slt i32 %20, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %land.end.1 ], [ %22, %land.rhs ]
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %acc.addr, align 4
  %25 = load i32, i32* %q.addr, align 4
  %26 = sext i32 %25 to i64
  %27 = bitcast i8* %10 to i32*
  %28 = getelementptr inbounds i32, i32* %27, i64 %26
  %29 = load i32, i32* %28, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %30 = load i32, i32* %bits.addr, align 4
  %31 = and i32 %30, 31
  %32 = shl i32 %29, %31
  %33 = or i32 %24, %32
  store i32 %33, i32* %acc.addr, align 4
  %34 = load i32, i32* %q.addr, align 4
  %35 = add nsw i32 %34, 1
  store i32 %35, i32* %q.addr, align 4
  %36 = load i32, i32* %bits.addr, align 4
  %37 = add i32 %36, %d
  store i32 %37, i32* %bits.addr, align 4
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %42 = load i32, i32* %bits.addr, align 4
  %43 = icmp uge i32 %42, 8
  br i1 %43, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %44 = load i32, i32* %p.addr, align 4
  %45 = icmp sge i32 %44, 0
  br label %land.end.3

land.end.3:
  %46 = phi i1 [ false, %while.cond ], [ %45, %land.rhs.3 ]
  br i1 %46, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %47 = load i32, i32* %p.addr, align 4
  %48 = trunc i64 %39 to i32
  %49 = icmp slt i32 %47, %48
  br label %land.end.2

land.end.2:
  %50 = phi i1 [ false, %land.end.3 ], [ %49, %land.rhs.2 ]
  br i1 %50, label %while.body, label %while.end

while.body:
  %51 = load i32, i32* %p.addr, align 4
  %52 = sext i32 %51 to i64
  %53 = load i32, i32* %acc.addr, align 4
  %54 = and i32 %53, 255
  %55 = trunc i32 %54 to i8
  %56 = bitcast i8* %41 to i8*
  %57 = getelementptr inbounds i8, i8* %56, i64 %52
  store i8 %55, i8* %57, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %58 = load i32, i32* %p.addr, align 4
  %59 = add nsw i32 %58, 1
  store i32 %59, i32* %p.addr, align 4
  %60 = load i32, i32* %acc.addr, align 4
  %61 = lshr i32 %60, 8
  store i32 %61, i32* %acc.addr, align 4
  %62 = load i32, i32* %bits.addr, align 4
  %63 = sub i32 %62, 8
  store i32 %63, i32* %bits.addr, align 4
  br label %while.cond

while.end:
  br label %for.inc

for.inc:
  %64 = load i32, i32* %i.addr, align 4
  %65 = add nsw i32 %64, 1
  store i32 %65, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @mlkemDecode(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %input, i32 noundef %io, i32 noundef %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, i32 noundef %fo) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %bits.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %mask.addr = alloca i32, align 4
  %q.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = icmp slt i32 %fo, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = trunc i64 %2 to i32
  %4 = sub nsw i32 %3, 256
  %5 = icmp sgt i32 %fo, %4
  br label %lor.end

lor.end:
  %6 = phi i1 [ true, %entry ], [ %5, %lor.rhs ]
  br i1 %6, label %if.then, label %if.end

if.then:
  ret void

if.end:
  store i32 0, i32* %acc.addr, align 4
  store i32 0, i32* %bits.addr, align 4
  store i32 %io, i32* %p.addr, align 4
  %7 = and i32 %d, 31
  %8 = shl i32 1, %7
  %9 = sub i32 %8, 1
  store i32 %9, i32* %mask.addr, align 4
  store i32 %fo, i32* %q.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %input, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %input, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %18 = load i32, i32* %i.addr, align 4
  %19 = icmp slt i32 %18, 256
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load i32, i32* %q.addr, align 4
  %21 = icmp sge i32 %20, 0
  br label %land.end.1

land.end.1:
  %22 = phi i1 [ false, %for.cond ], [ %21, %land.rhs.1 ]
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load i32, i32* %q.addr, align 4
  %24 = trunc i64 %11 to i32
  %25 = icmp slt i32 %23, %24
  br label %land.end

land.end:
  %26 = phi i1 [ false, %land.end.1 ], [ %25, %land.rhs ]
  br i1 %26, label %for.body, label %for.end

for.body:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %input, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %input, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %31 = load i32, i32* %bits.addr, align 4
  %32 = icmp ult i32 %31, %d
  br i1 %32, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %33 = load i32, i32* %p.addr, align 4
  %34 = icmp sge i32 %33, 0
  br label %land.end.3

land.end.3:
  %35 = phi i1 [ false, %while.cond ], [ %34, %land.rhs.3 ]
  br i1 %35, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %36 = load i32, i32* %p.addr, align 4
  %37 = trunc i64 %28 to i32
  %38 = icmp slt i32 %36, %37
  br label %land.end.2

land.end.2:
  %39 = phi i1 [ false, %land.end.3 ], [ %38, %land.rhs.2 ]
  br i1 %39, label %while.body, label %while.end

while.body:
  %40 = load i32, i32* %acc.addr, align 4
  %41 = load i32, i32* %p.addr, align 4
  %42 = sext i32 %41 to i64
  %43 = bitcast i8* %30 to i8*
  %44 = getelementptr inbounds i8, i8* %43, i64 %42
  %45 = load i8, i8* %44, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %46 = zext i8 %45 to i32
  %47 = load i32, i32* %bits.addr, align 4
  %48 = and i32 %47, 31
  %49 = shl i32 %46, %48
  %50 = or i32 %40, %49
  store i32 %50, i32* %acc.addr, align 4
  %51 = load i32, i32* %p.addr, align 4
  %52 = add nsw i32 %51, 1
  store i32 %52, i32* %p.addr, align 4
  %53 = load i32, i32* %bits.addr, align 4
  %54 = add i32 %53, 8
  store i32 %54, i32* %bits.addr, align 4
  br label %while.cond

while.end:
  %55 = load i32, i32* %q.addr, align 4
  %56 = sext i32 %55 to i64
  %57 = load i32, i32* %acc.addr, align 4
  %58 = load i32, i32* %mask.addr, align 4
  %59 = and i32 %57, %58
  %60 = bitcast i8* %13 to i32*
  %61 = getelementptr inbounds i32, i32* %60, i64 %56
  store i32 %59, i32* %61, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %62 = load i32, i32* %q.addr, align 4
  %63 = add nsw i32 %62, 1
  store i32 %63, i32* %q.addr, align 4
  %64 = load i32, i32* %acc.addr, align 4
  %65 = and i32 %d, 31
  %66 = lshr i32 %64, %65
  store i32 %66, i32* %acc.addr, align 4
  %67 = load i32, i32* %bits.addr, align 4
  %68 = sub i32 %67, %d
  store i32 %68, i32* %bits.addr, align 4
  br label %for.inc

for.inc:
  %69 = load i32, i32* %i.addr, align 4
  %70 = add nsw i32 %69, 1
  store i32 %70, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @addMessage(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %v, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %m) #1 {
entry:
  %q.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %byte.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %bit.addr = alloca i32, align 4
  store i32 0, i32* %q.addr, align 4
  store i32 0, i32* %b.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %m, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %m, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %v, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %v, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %e2, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %e2, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %12 = load i32, i32* %b.addr, align 4
  %13 = icmp slt i32 %12, 32
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %b.addr, align 4
  %15 = trunc i64 %1 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %for.cond ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %b.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %3 to i8*
  %21 = getelementptr inbounds i8, i8* %20, i64 %19
  %22 = load i8, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %23 = zext i8 %22 to i32
  store i32 %23, i32* %byte.addr, align 4
  store i32 0, i32* %c.addr, align 4
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %v, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %v, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %e2, i64 0, i32 0
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %e2, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %32 = load i32, i32* %c.addr, align 4
  %33 = icmp ult i32 %32, 8
  br i1 %33, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %34 = load i32, i32* %q.addr, align 4
  %35 = trunc i64 %25 to i32
  %36 = icmp slt i32 %34, %35
  br label %land.end.2

land.end.2:
  %37 = phi i1 [ false, %for.cond.1 ], [ %36, %land.rhs.2 ]
  br i1 %37, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %38 = load i32, i32* %q.addr, align 4
  %39 = trunc i64 %29 to i32
  %40 = icmp slt i32 %38, %39
  br label %land.end.1

land.end.1:
  %41 = phi i1 [ false, %land.end.2 ], [ %40, %land.rhs.1 ]
  br i1 %41, label %for.body.1, label %for.end.1

for.body.1:
  %42 = load i32, i32* %byte.addr, align 4
  %43 = load i32, i32* %c.addr, align 4
  %44 = and i32 %43, 31
  %45 = lshr i32 %42, %44
  %46 = and i32 %45, 1
  store i32 %46, i32* %bit.addr, align 4
  %47 = load i32, i32* %q.addr, align 4
  %48 = sext i32 %47 to i64
  %49 = load i32, i32* %q.addr, align 4
  %50 = sext i32 %49 to i64
  %51 = bitcast i8* %27 to i32*
  %52 = getelementptr inbounds i32, i32* %51, i64 %50
  %53 = load i32, i32* %52, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %54 = load i32, i32* %q.addr, align 4
  %55 = sext i32 %54 to i64
  %56 = bitcast i8* %31 to i32*
  %57 = getelementptr inbounds i32, i32* %56, i64 %55
  %58 = load i32, i32* %57, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = call i32 @mlkemAdd(i32 %53, i32 %58)
  %60 = load i32, i32* %bit.addr, align 4
  %61 = sub i32 0, %60
  %62 = call i32 asm "", "=r,0"(i32 %61) readnone nounwind
  %63 = and i32 1665, %62
  %64 = xor i32 %62, -1
  %65 = and i32 0, %64
  %66 = or i32 %63, %65
  %67 = call i32 @mlkemAdd(i32 %59, i32 %66)
  %68 = bitcast i8* %27 to i32*
  %69 = getelementptr inbounds i32, i32* %68, i64 %48
  store i32 %67, i32* %69, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %70 = load i32, i32* %q.addr, align 4
  %71 = add nsw i32 %70, 1
  store i32 %71, i32* %q.addr, align 4
  br label %for.inc.1

for.inc.1:
  %72 = load i32, i32* %c.addr, align 4
  %73 = add i32 %72, 1
  store i32 %73, i32* %c.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %74 = load i32, i32* %b.addr, align 4
  %75 = add nsw i32 %74, 1
  store i32 %75, i32* %b.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @mlkemSelectKey(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %kr, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %kbar, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ct, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %again) #1 {
entry:
  %acc.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %same.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  store i32 0, i32* %acc.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ct, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ct, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %again, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %again, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp slt i32 %8, 1088
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %1 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end.1

land.end.1:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs.1 ]
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %i.addr, align 4
  %15 = trunc i64 %5 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %land.end.1 ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %acc.addr, align 4
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %3 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %20
  %23 = load i8, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = bitcast i8* %7 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %25
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %29 = xor i8 %23, %28
  %30 = zext i8 %29 to i32
  %31 = or i32 %18, %30
  store i32 %31, i32* %acc.addr, align 4
  br label %for.inc

for.inc:
  %32 = load i32, i32* %i.addr, align 4
  %33 = add nsw i32 %32, 1
  store i32 %33, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %34 = load i32, i32* %acc.addr, align 4
  %35 = xor i32 %34, 0
  %36 = sub i32 0, %35
  %37 = or i32 %35, %36
  %38 = lshr i32 %37, 31
  %39 = sub i32 %38, 1
  %40 = call i32 asm "", "=r,0"(i32 %39) readnone nounwind
  store i32 %40, i32* %same.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %42 = load i64, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kr, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kr, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kbar, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kbar, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %53 = load i32, i32* %i.addr.1, align 4
  %54 = icmp slt i32 %53, 32
  br i1 %54, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %55 = load i32, i32* %i.addr.1, align 4
  %56 = trunc i64 %42 to i32
  %57 = icmp slt i32 %55, %56
  br label %land.end.4

land.end.4:
  %58 = phi i1 [ false, %for.cond.1 ], [ %57, %land.rhs.4 ]
  br i1 %58, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %59 = load i32, i32* %i.addr.1, align 4
  %60 = trunc i64 %46 to i32
  %61 = icmp slt i32 %59, %60
  br label %land.end.3

land.end.3:
  %62 = phi i1 [ false, %land.end.4 ], [ %61, %land.rhs.3 ]
  br i1 %62, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %63 = load i32, i32* %i.addr.1, align 4
  %64 = trunc i64 %50 to i32
  %65 = icmp slt i32 %63, %64
  br label %land.end.2

land.end.2:
  %66 = phi i1 [ false, %land.end.3 ], [ %65, %land.rhs.2 ]
  br i1 %66, label %for.body.1, label %for.end.1

for.body.1:
  %67 = load i32, i32* %i.addr.1, align 4
  %68 = sext i32 %67 to i64
  %69 = load i32, i32* %same.addr, align 4
  %70 = load i32, i32* %i.addr.1, align 4
  %71 = sext i32 %70 to i64
  %72 = bitcast i8* %48 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 %71
  %74 = load i8, i8* %73, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %75 = zext i8 %74 to i32
  %76 = load i32, i32* %i.addr.1, align 4
  %77 = sext i32 %76 to i64
  %78 = bitcast i8* %52 to i8*
  %79 = getelementptr inbounds i8, i8* %78, i64 %77
  %80 = load i8, i8* %79, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %81 = zext i8 %80 to i32
  %82 = call i32 asm "", "=r,0"(i32 %69) readnone nounwind
  %83 = and i32 %75, %82
  %84 = xor i32 %82, -1
  %85 = and i32 %81, %84
  %86 = or i32 %83, %85
  %87 = trunc i32 %86 to i8
  %88 = bitcast i8* %44 to i8*
  %89 = getelementptr inbounds i8, i8* %88, i64 %68
  store i8 %87, i8* %89, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  br label %for.inc.1

for.inc.1:
  %90 = load i32, i32* %i.addr.1, align 4
  %91 = add nsw i32 %90, 1
  store i32 %91, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

define void @mlkemSelectKeyBranching(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %kr, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %kbar, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %ct, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %again) #1 {
entry:
  %same.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  store i1 true, i1* %same.addr, align 1
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ct, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %ct, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %again, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %again, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp slt i32 %8, 1088
  br i1 %9, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %1 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end.1

land.end.1:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs.1 ]
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load i32, i32* %i.addr, align 4
  %15 = trunc i64 %5 to i32
  %16 = icmp slt i32 %14, %15
  br label %land.end

land.end:
  %17 = phi i1 [ false, %land.end.1 ], [ %16, %land.rhs ]
  br i1 %17, label %for.body, label %for.end

for.body:
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = bitcast i8* %3 to i8*
  %21 = getelementptr inbounds i8, i8* %20, i64 %19
  %22 = load i8, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %23 = load i32, i32* %i.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = bitcast i8* %7 to i8*
  %26 = getelementptr inbounds i8, i8* %25, i64 %24
  %27 = load i8, i8* %26, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  %28 = icmp ne i8 %22, %27
  br i1 %28, label %if.then, label %if.end

if.then:
  store i1 false, i1* %same.addr, align 1
  br label %for.end

if.end:
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kr, i64 0, i32 0
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kr, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kbar, i64 0, i32 0
  %40 = load i64, i64* %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %kbar, i64 0, i32 2
  %42 = load i8*, i8** %41, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %for.cond.1

for.cond.1:
  %43 = load i32, i32* %i.addr.1, align 4
  %44 = icmp slt i32 %43, 32
  br i1 %44, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %45 = load i32, i32* %i.addr.1, align 4
  %46 = trunc i64 %32 to i32
  %47 = icmp slt i32 %45, %46
  br label %land.end.4

land.end.4:
  %48 = phi i1 [ false, %for.cond.1 ], [ %47, %land.rhs.4 ]
  br i1 %48, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %49 = load i32, i32* %i.addr.1, align 4
  %50 = trunc i64 %36 to i32
  %51 = icmp slt i32 %49, %50
  br label %land.end.3

land.end.3:
  %52 = phi i1 [ false, %land.end.4 ], [ %51, %land.rhs.3 ]
  br i1 %52, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %53 = load i32, i32* %i.addr.1, align 4
  %54 = trunc i64 %40 to i32
  %55 = icmp slt i32 %53, %54
  br label %land.end.2

land.end.2:
  %56 = phi i1 [ false, %land.end.3 ], [ %55, %land.rhs.2 ]
  br i1 %56, label %for.body.1, label %for.end.1

for.body.1:
  %57 = load i32, i32* %i.addr.1, align 4
  %58 = sext i32 %57 to i64
  %59 = load i1, i1* %same.addr, align 1
  br i1 %59, label %cond.true, label %cond.false

cond.true:
  %60 = load i32, i32* %i.addr.1, align 4
  %61 = sext i32 %60 to i64
  %62 = bitcast i8* %38 to i8*
  %63 = getelementptr inbounds i8, i8* %62, i64 %61
  %64 = load i8, i8* %63, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  br label %cond.end

cond.false:
  %65 = load i32, i32* %i.addr.1, align 4
  %66 = sext i32 %65 to i64
  %67 = bitcast i8* %42 to i8*
  %68 = getelementptr inbounds i8, i8* %67, i64 %66
  %69 = load i8, i8* %68, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  br label %cond.end

cond.end:
  %70 = phi i8 [ %64, %cond.true ], [ %69, %cond.false ]
  %71 = bitcast i8* %34 to i8*
  %72 = getelementptr inbounds i8, i8* %71, i64 %58
  store i8 %70, i8* %72, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  br label %for.inc.1

for.inc.1:
  %73 = load i32, i32* %i.addr.1, align 4
  %74 = add nsw i32 %73, 1
  store i32 %74, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  ret void
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!14 = !{!"element i8", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
