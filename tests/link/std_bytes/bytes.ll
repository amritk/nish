%struct.nish_result.u32.str = type { i1, i32, i8* }
%struct.nish_result.u64.str = type { i1, i64, i8* }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i64.str = type { i1, i64, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_const_1_BYTES_DIGIT_PAIRS.data = private unnamed_addr constant [200 x i8] c"00010203040506070809101112131415161718192021222324252627282930313233343536373839404142434445464748495051525354555657585960616263646566676869707172737475767778798081828384858687888990919293949596979899", align 16
@nish_const_1_BYTES_DIGIT_PAIRS = internal constant %struct.nish_array { i64 200, i64 200, i8* bitcast ([200 x i8]* @nish_const_1_BYTES_DIGIT_PAIRS.data to i8*) }, align 8
@nish_const_1_BYTES_POW10.data = private unnamed_addr constant [10 x i32] [i32 0, i32 10, i32 100, i32 1000, i32 10000, i32 100000, i32 1000000, i32 10000000, i32 100000000, i32 1000000000], align 16
@nish_const_1_BYTES_POW10 = internal constant %struct.nish_array { i64 10, i64 10, i8* bitcast ([10 x i32]* @nish_const_1_BYTES_POW10.data to i8*) }, align 8
@.str.0 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU16LE: the 2 bytes at the offset do not all lie in the array\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU16BE: the 2 bytes at the offset do not all lie in the array\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getU64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getI32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getI32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getI64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getI64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getF64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getF64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getF32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"getF32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU16LE: the 2 bytes at the offset do not all lie in the array\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU16BE: the 2 bytes at the offset do not all lie in the array\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setU64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setI32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setI32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setI64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setI64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setF64LE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setF64BE: the 8 bytes at the offset do not all lie in the array\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setF32LE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"setF32BE: the 4 bytes at the offset do not all lie in the array\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"copyBytes: the range lies outside an array\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"bytes \00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" to \00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c" lie outside an array of \00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"compareBytes: a count of \00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c" is negative\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"compareBytes: a[\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c") lies outside an array of \00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"compareBytes: b[\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memmove.p0i8.p0i8.i64(i8* nocapture writeonly, i8* nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
declare noundef i64 @nish_arena_mark() #4
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #4
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare i64 @nish_bytes_skip_blank(i8* noundef readonly nocapture, i64 noundef, i64 noundef) #6
declare i64 @nish_bytes_skip_digits(i8* noundef readonly nocapture, i64 noundef, i64 noundef) #6
declare i64 @nish_bytes_skip_json_text(i8* noundef readonly nocapture, i64 noundef, i64 noundef) #6
declare i64 @nish_bytes_skip_json_plain(i8* noundef readonly nocapture, i64 noundef, i64 noundef) #6
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #4
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #4
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #7
declare i32 @llvm.ctlz.i32(i32, i1) #2
declare i32 @llvm.cttz.i32(i32, i1) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #8 {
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

define internal void @nish.bytesWindow(i8* noundef nonnull noalias readonly align 8 nocapture %what, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off, i32 noundef %len) #0 {
entry:
  %size.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %size.addr, align 4
  %3 = icmp slt i32 %off, 0
  br i1 %3, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %4 = icmp slt i32 %len, 0
  br label %lor.end.2

lor.end.2:
  %5 = phi i1 [ true, %entry ], [ %4, %lor.rhs.2 ]
  br i1 %5, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %6 = load i32, i32* %size.addr, align 4
  %7 = icmp sgt i32 %off, %6
  br label %lor.end.1

lor.end.1:
  %8 = phi i1 [ true, %lor.end.2 ], [ %7, %lor.rhs.1 ]
  br i1 %8, label %lor.end, label %lor.rhs

lor.rhs:
  %9 = load i32, i32* %size.addr, align 4
  %10 = sub nsw i32 %9, %off
  %11 = icmp sgt i32 %len, %10
  br label %lor.end

lor.end:
  %12 = phi i1 [ true, %lor.end.1 ], [ %11, %lor.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  call void @nish_panic(i8* %what)
  unreachable

if.end:
  ret void
}

define noundef i16 @nish.getU16LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.0 to i8*), %struct.nish_array* %b, i32 %off, i32 2)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i16
  %7 = add nsw i32 %off, 1
  %8 = sext i32 %7 to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %8
  %13 = load i8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = zext i8 %13 to i16
  %15 = shl i16 %14, 8
  %16 = or i16 %6, %15
  ret i16 %16
}

define noundef i16 @nish.getU16BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.1 to i8*), %struct.nish_array* %b, i32 %off, i32 2)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i16
  %7 = shl i16 %6, 8
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = bitcast i8* %11 to i8*
  %13 = getelementptr inbounds i8, i8* %12, i64 %9
  %14 = load i8, i8* %13, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %15 = zext i8 %14 to i16
  %16 = or i16 %7, %15
  ret i16 %16
}

define noundef i32 @nish.getU32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.2 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i32
  %7 = add nsw i32 %off, 1
  %8 = sext i32 %7 to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %8
  %13 = load i8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = zext i8 %13 to i32
  %15 = shl i32 %14, 8
  %16 = or i32 %6, %15
  %17 = add nsw i32 %off, 2
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %18
  %23 = load i8, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %24 = zext i8 %23 to i32
  %25 = shl i32 %24, 16
  %26 = or i32 %16, %25
  %27 = add nsw i32 %off, 3
  %28 = sext i32 %27 to i64
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast i8* %30 to i8*
  %32 = getelementptr inbounds i8, i8* %31, i64 %28
  %33 = load i8, i8* %32, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = zext i8 %33 to i32
  %35 = mul i32 %34, 16777216
  %36 = add i32 %26, %35
  ret i32 %36
}

define noundef i32 @nish.getU32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.3 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i32
  %7 = shl i32 %6, 24
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %11 = load i8*, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = bitcast i8* %11 to i8*
  %13 = getelementptr inbounds i8, i8* %12, i64 %9
  %14 = load i8, i8* %13, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %15 = zext i8 %14 to i32
  %16 = shl i32 %15, 16
  %17 = or i32 %7, %16
  %18 = add nsw i32 %off, 2
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast i8* %21 to i8*
  %23 = getelementptr inbounds i8, i8* %22, i64 %19
  %24 = load i8, i8* %23, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = zext i8 %24 to i32
  %26 = shl i32 %25, 8
  %27 = or i32 %17, %26
  %28 = add nsw i32 %off, 3
  %29 = sext i32 %28 to i64
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i8*
  %33 = getelementptr inbounds i8, i8* %32, i64 %29
  %34 = load i8, i8* %33, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = zext i8 %34 to i32
  %36 = or i32 %27, %35
  %37 = lshr i32 %36, 0
  ret i32 %37
}

define noundef i64 @nish.getU64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.4 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i64
  %7 = add nsw i32 %off, 1
  %8 = sext i32 %7 to i64
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %8
  %13 = load i8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %14 = zext i8 %13 to i64
  %15 = sext i32 8 to i64
  %16 = and i64 %15, 63
  %17 = shl i64 %14, %16
  %18 = or i64 %6, %17
  %19 = add nsw i32 %off, 2
  %20 = sext i32 %19 to i64
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 %20
  %25 = load i8, i8* %24, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = zext i8 %25 to i64
  %27 = sext i32 16 to i64
  %28 = and i64 %27, 63
  %29 = shl i64 %26, %28
  %30 = add nsw i32 %off, 3
  %31 = sext i32 %30 to i64
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = bitcast i8* %33 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %31
  %36 = load i8, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %37 = zext i8 %36 to i64
  %38 = sext i32 24 to i64
  %39 = and i64 %38, 63
  %40 = shl i64 %37, %39
  %41 = or i64 %29, %40
  %42 = or i64 %18, %41
  %43 = add nsw i32 %off, 4
  %44 = sext i32 %43 to i64
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = bitcast i8* %46 to i8*
  %48 = getelementptr inbounds i8, i8* %47, i64 %44
  %49 = load i8, i8* %48, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %50 = zext i8 %49 to i64
  %51 = sext i32 32 to i64
  %52 = and i64 %51, 63
  %53 = shl i64 %50, %52
  %54 = add nsw i32 %off, 5
  %55 = sext i32 %54 to i64
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %58 = bitcast i8* %57 to i8*
  %59 = getelementptr inbounds i8, i8* %58, i64 %55
  %60 = load i8, i8* %59, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %61 = zext i8 %60 to i64
  %62 = sext i32 40 to i64
  %63 = and i64 %62, 63
  %64 = shl i64 %61, %63
  %65 = or i64 %53, %64
  %66 = add nsw i32 %off, 6
  %67 = sext i32 %66 to i64
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %69 = load i8*, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %70 = bitcast i8* %69 to i8*
  %71 = getelementptr inbounds i8, i8* %70, i64 %67
  %72 = load i8, i8* %71, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %73 = zext i8 %72 to i64
  %74 = sext i32 48 to i64
  %75 = and i64 %74, 63
  %76 = shl i64 %73, %75
  %77 = add nsw i32 %off, 7
  %78 = sext i32 %77 to i64
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %81 = bitcast i8* %80 to i8*
  %82 = getelementptr inbounds i8, i8* %81, i64 %78
  %83 = load i8, i8* %82, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %84 = zext i8 %83 to i64
  %85 = sext i32 56 to i64
  %86 = and i64 %85, 63
  %87 = shl i64 %84, %86
  %88 = or i64 %76, %87
  %89 = or i64 %65, %88
  %90 = or i64 %42, %89
  ret i64 %90
}

define noundef i64 @nish.getU64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.5 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = sext i32 %off to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i64
  %7 = sext i32 56 to i64
  %8 = and i64 %7, 63
  %9 = shl i64 %6, %8
  %10 = add nsw i32 %off, 1
  %11 = sext i32 %10 to i64
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %11
  %16 = load i8, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = zext i8 %16 to i64
  %18 = sext i32 48 to i64
  %19 = and i64 %18, 63
  %20 = shl i64 %17, %19
  %21 = or i64 %9, %20
  %22 = add nsw i32 %off, 2
  %23 = sext i32 %22 to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %23
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = zext i8 %28 to i64
  %30 = sext i32 40 to i64
  %31 = and i64 %30, 63
  %32 = shl i64 %29, %31
  %33 = add nsw i32 %off, 3
  %34 = sext i32 %33 to i64
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %34
  %39 = load i8, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %40 = zext i8 %39 to i64
  %41 = sext i32 32 to i64
  %42 = and i64 %41, 63
  %43 = shl i64 %40, %42
  %44 = or i64 %32, %43
  %45 = or i64 %21, %44
  %46 = add nsw i32 %off, 4
  %47 = sext i32 %46 to i64
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast i8* %49 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 %47
  %52 = load i8, i8* %51, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %53 = zext i8 %52 to i64
  %54 = sext i32 24 to i64
  %55 = and i64 %54, 63
  %56 = shl i64 %53, %55
  %57 = add nsw i32 %off, 5
  %58 = sext i32 %57 to i64
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i8*
  %62 = getelementptr inbounds i8, i8* %61, i64 %58
  %63 = load i8, i8* %62, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %64 = zext i8 %63 to i64
  %65 = sext i32 16 to i64
  %66 = and i64 %65, 63
  %67 = shl i64 %64, %66
  %68 = or i64 %56, %67
  %69 = add nsw i32 %off, 6
  %70 = sext i32 %69 to i64
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i8*
  %74 = getelementptr inbounds i8, i8* %73, i64 %70
  %75 = load i8, i8* %74, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %76 = zext i8 %75 to i64
  %77 = sext i32 8 to i64
  %78 = and i64 %77, 63
  %79 = shl i64 %76, %78
  %80 = add nsw i32 %off, 7
  %81 = sext i32 %80 to i64
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %83 = load i8*, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %84 = bitcast i8* %83 to i8*
  %85 = getelementptr inbounds i8, i8* %84, i64 %81
  %86 = load i8, i8* %85, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %87 = zext i8 %86 to i64
  %88 = or i64 %79, %87
  %89 = or i64 %68, %88
  %90 = or i64 %45, %89
  ret i64 %90
}

define noundef i32 @nish.getI32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.6 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = call i32 @nish.getU32LE(%struct.nish_array* %b, i32 %off)
  ret i32 %0
}

define noundef i32 @nish.getI32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.7 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = call i32 @nish.getU32BE(%struct.nish_array* %b, i32 %off)
  ret i32 %0
}

define noundef i64 @nish.getI64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.8 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = call i64 @nish.getU64LE(%struct.nish_array* %b, i32 %off)
  ret i64 %0
}

define noundef i64 @nish.getI64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.9 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = call i64 @nish.getU64BE(%struct.nish_array* %b, i32 %off)
  ret i64 %0
}

define noundef double @nish.getF64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.10 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = call i64 @nish.getU64LE(%struct.nish_array* %b, i32 %off)
  %1 = bitcast i64 %0 to double
  ret double %1
}

define noundef double @nish.getF64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.11 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = call i64 @nish.getU64BE(%struct.nish_array* %b, i32 %off)
  %1 = bitcast i64 %0 to double
  ret double %1
}

define noundef float @nish.getF32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.12 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = call i32 @nish.getI32LE(%struct.nish_array* %b, i32 %off)
  %1 = bitcast i32 %0 to float
  ret float %1
}

define noundef float @nish.getF32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.13 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = call i32 @nish.getI32BE(%struct.nish_array* %b, i32 %off)
  %1 = bitcast i32 %0 to float
  ret float %1
}

define void @nish.setU16LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i16 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.14 to i8*), %struct.nish_array* %b, i32 %off, i32 2)
  %0 = sext i32 %off to i64
  %1 = and i16 %v, 255
  %2 = trunc i16 %1 to i8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = bitcast i8* %4 to i8*
  %6 = getelementptr inbounds i8, i8* %5, i64 %0
  store i8 %2, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = add nsw i32 %off, 1
  %8 = sext i32 %7 to i64
  %9 = lshr i16 %v, 8
  %10 = and i16 %9, 255
  %11 = trunc i16 %10 to i8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %8
  store i8 %11, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setU16BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i16 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.15 to i8*), %struct.nish_array* %b, i32 %off, i32 2)
  %0 = sext i32 %off to i64
  %1 = lshr i16 %v, 8
  %2 = and i16 %1, 255
  %3 = trunc i16 %2 to i8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 %0
  store i8 %3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = and i16 %v, 255
  %11 = trunc i16 %10 to i8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %9
  store i8 %11, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setU32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.16 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = sext i32 %off to i64
  %1 = and i32 %v, 255
  %2 = trunc i32 %1 to i8
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = bitcast i8* %4 to i8*
  %6 = getelementptr inbounds i8, i8* %5, i64 %0
  store i8 %2, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = add nsw i32 %off, 1
  %8 = sext i32 %7 to i64
  %9 = lshr i32 %v, 8
  %10 = and i32 %9, 255
  %11 = trunc i32 %10 to i8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %8
  store i8 %11, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = add nsw i32 %off, 2
  %17 = sext i32 %16 to i64
  %18 = lshr i32 %v, 16
  %19 = and i32 %18, 255
  %20 = trunc i32 %19 to i8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 %17
  store i8 %20, i8* %24, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = add nsw i32 %off, 3
  %26 = sext i32 %25 to i64
  %27 = lshr i32 %v, 24
  %28 = and i32 %27, 255
  %29 = trunc i32 %28 to i8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i8*
  %33 = getelementptr inbounds i8, i8* %32, i64 %26
  store i8 %29, i8* %33, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setU32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.17 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = sext i32 %off to i64
  %1 = lshr i32 %v, 24
  %2 = and i32 %1, 255
  %3 = trunc i32 %2 to i8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 %0
  store i8 %3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = lshr i32 %v, 16
  %11 = and i32 %10, 255
  %12 = trunc i32 %11 to i8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 %12, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = add nsw i32 %off, 2
  %18 = sext i32 %17 to i64
  %19 = lshr i32 %v, 8
  %20 = and i32 %19, 255
  %21 = trunc i32 %20 to i8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %18
  store i8 %21, i8* %25, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = add nsw i32 %off, 3
  %27 = sext i32 %26 to i64
  %28 = and i32 %v, 255
  %29 = trunc i32 %28 to i8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i8*
  %33 = getelementptr inbounds i8, i8* %32, i64 %27
  store i8 %29, i8* %33, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setU64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.18 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = sext i32 %off to i64
  %1 = sext i32 255 to i64
  %2 = and i64 %v, %1
  %3 = trunc i64 %2 to i8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 %0
  store i8 %3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = sext i32 8 to i64
  %11 = and i64 %10, 63
  %12 = lshr i64 %v, %11
  %13 = sext i32 255 to i64
  %14 = and i64 %12, %13
  %15 = trunc i64 %14 to i8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = bitcast i8* %17 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %9
  store i8 %15, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = add nsw i32 %off, 2
  %21 = sext i32 %20 to i64
  %22 = sext i32 16 to i64
  %23 = and i64 %22, 63
  %24 = lshr i64 %v, %23
  %25 = sext i32 255 to i64
  %26 = and i64 %24, %25
  %27 = trunc i64 %26 to i8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast i8* %29 to i8*
  %31 = getelementptr inbounds i8, i8* %30, i64 %21
  store i8 %27, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = add nsw i32 %off, 3
  %33 = sext i32 %32 to i64
  %34 = sext i32 24 to i64
  %35 = and i64 %34, 63
  %36 = lshr i64 %v, %35
  %37 = sext i32 255 to i64
  %38 = and i64 %36, %37
  %39 = trunc i64 %38 to i8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %42 = bitcast i8* %41 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 %33
  store i8 %39, i8* %43, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %44 = add nsw i32 %off, 4
  %45 = sext i32 %44 to i64
  %46 = sext i32 32 to i64
  %47 = and i64 %46, 63
  %48 = lshr i64 %v, %47
  %49 = sext i32 255 to i64
  %50 = and i64 %48, %49
  %51 = trunc i64 %50 to i8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = bitcast i8* %53 to i8*
  %55 = getelementptr inbounds i8, i8* %54, i64 %45
  store i8 %51, i8* %55, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %56 = add nsw i32 %off, 5
  %57 = sext i32 %56 to i64
  %58 = sext i32 40 to i64
  %59 = and i64 %58, 63
  %60 = lshr i64 %v, %59
  %61 = sext i32 255 to i64
  %62 = and i64 %60, %61
  %63 = trunc i64 %62 to i8
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %66 = bitcast i8* %65 to i8*
  %67 = getelementptr inbounds i8, i8* %66, i64 %57
  store i8 %63, i8* %67, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %68 = add nsw i32 %off, 6
  %69 = sext i32 %68 to i64
  %70 = sext i32 48 to i64
  %71 = and i64 %70, 63
  %72 = lshr i64 %v, %71
  %73 = sext i32 255 to i64
  %74 = and i64 %72, %73
  %75 = trunc i64 %74 to i8
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %78 = bitcast i8* %77 to i8*
  %79 = getelementptr inbounds i8, i8* %78, i64 %69
  store i8 %75, i8* %79, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %80 = add nsw i32 %off, 7
  %81 = sext i32 %80 to i64
  %82 = sext i32 56 to i64
  %83 = and i64 %82, 63
  %84 = lshr i64 %v, %83
  %85 = sext i32 255 to i64
  %86 = and i64 %84, %85
  %87 = trunc i64 %86 to i8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %90 = bitcast i8* %89 to i8*
  %91 = getelementptr inbounds i8, i8* %90, i64 %81
  store i8 %87, i8* %91, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setU64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #0 {
entry:
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.19 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = sext i32 %off to i64
  %1 = sext i32 56 to i64
  %2 = and i64 %1, 63
  %3 = lshr i64 %v, %2
  %4 = sext i32 255 to i64
  %5 = and i64 %3, %4
  %6 = trunc i64 %5 to i8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = bitcast i8* %8 to i8*
  %10 = getelementptr inbounds i8, i8* %9, i64 %0
  store i8 %6, i8* %10, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %11 = add nsw i32 %off, 1
  %12 = sext i32 %11 to i64
  %13 = sext i32 48 to i64
  %14 = and i64 %13, 63
  %15 = lshr i64 %v, %14
  %16 = sext i32 255 to i64
  %17 = and i64 %15, %16
  %18 = trunc i64 %17 to i8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %12
  store i8 %18, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %23 = add nsw i32 %off, 2
  %24 = sext i32 %23 to i64
  %25 = sext i32 40 to i64
  %26 = and i64 %25, 63
  %27 = lshr i64 %v, %26
  %28 = sext i32 255 to i64
  %29 = and i64 %27, %28
  %30 = trunc i64 %29 to i8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 %24
  store i8 %30, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = add nsw i32 %off, 3
  %36 = sext i32 %35 to i64
  %37 = sext i32 32 to i64
  %38 = and i64 %37, 63
  %39 = lshr i64 %v, %38
  %40 = sext i32 255 to i64
  %41 = and i64 %39, %40
  %42 = trunc i64 %41 to i8
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = bitcast i8* %44 to i8*
  %46 = getelementptr inbounds i8, i8* %45, i64 %36
  store i8 %42, i8* %46, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = add nsw i32 %off, 4
  %48 = sext i32 %47 to i64
  %49 = sext i32 24 to i64
  %50 = and i64 %49, 63
  %51 = lshr i64 %v, %50
  %52 = sext i32 255 to i64
  %53 = and i64 %51, %52
  %54 = trunc i64 %53 to i8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %57 = bitcast i8* %56 to i8*
  %58 = getelementptr inbounds i8, i8* %57, i64 %48
  store i8 %54, i8* %58, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = add nsw i32 %off, 5
  %60 = sext i32 %59 to i64
  %61 = sext i32 16 to i64
  %62 = and i64 %61, 63
  %63 = lshr i64 %v, %62
  %64 = sext i32 255 to i64
  %65 = and i64 %63, %64
  %66 = trunc i64 %65 to i8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = bitcast i8* %68 to i8*
  %70 = getelementptr inbounds i8, i8* %69, i64 %60
  store i8 %66, i8* %70, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %71 = add nsw i32 %off, 6
  %72 = sext i32 %71 to i64
  %73 = sext i32 8 to i64
  %74 = and i64 %73, 63
  %75 = lshr i64 %v, %74
  %76 = sext i32 255 to i64
  %77 = and i64 %75, %76
  %78 = trunc i64 %77 to i8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %80 = load i8*, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %81 = bitcast i8* %80 to i8*
  %82 = getelementptr inbounds i8, i8* %81, i64 %72
  store i8 %78, i8* %82, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = add nsw i32 %off, 7
  %84 = sext i32 %83 to i64
  %85 = sext i32 255 to i64
  %86 = and i64 %v, %85
  %87 = trunc i64 %86 to i8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %90 = bitcast i8* %89 to i8*
  %91 = getelementptr inbounds i8, i8* %90, i64 %84
  store i8 %87, i8* %91, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setI32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #0 {
entry:
  %u.addr = alloca i32, align 4
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.20 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  store i32 %v, i32* %u.addr, align 4
  %0 = sext i32 %off to i64
  %1 = load i32, i32* %u.addr, align 4
  %2 = and i32 %1, 255
  %3 = trunc i32 %2 to i8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8*
  %7 = getelementptr inbounds i8, i8* %6, i64 %0
  store i8 %3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %8 = add nsw i32 %off, 1
  %9 = sext i32 %8 to i64
  %10 = load i32, i32* %u.addr, align 4
  %11 = lshr i32 %10, 8
  %12 = and i32 %11, 255
  %13 = trunc i32 %12 to i8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast i8* %15 to i8*
  %17 = getelementptr inbounds i8, i8* %16, i64 %9
  store i8 %13, i8* %17, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = add nsw i32 %off, 2
  %19 = sext i32 %18 to i64
  %20 = load i32, i32* %u.addr, align 4
  %21 = lshr i32 %20, 16
  %22 = and i32 %21, 255
  %23 = trunc i32 %22 to i8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %19
  store i8 %23, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %28 = add nsw i32 %off, 3
  %29 = sext i32 %28 to i64
  %30 = load i32, i32* %u.addr, align 4
  %31 = lshr i32 %30, 24
  %32 = and i32 %31, 255
  %33 = trunc i32 %32 to i8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 %29
  store i8 %33, i8* %37, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setI32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #0 {
entry:
  %u.addr = alloca i32, align 4
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.21 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  store i32 %v, i32* %u.addr, align 4
  %0 = sext i32 %off to i64
  %1 = load i32, i32* %u.addr, align 4
  %2 = lshr i32 %1, 24
  %3 = and i32 %2, 255
  %4 = trunc i32 %3 to i8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %6 to i8*
  %8 = getelementptr inbounds i8, i8* %7, i64 %0
  store i8 %4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = add nsw i32 %off, 1
  %10 = sext i32 %9 to i64
  %11 = load i32, i32* %u.addr, align 4
  %12 = lshr i32 %11, 16
  %13 = and i32 %12, 255
  %14 = trunc i32 %13 to i8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %10
  store i8 %14, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = add nsw i32 %off, 2
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %u.addr, align 4
  %22 = lshr i32 %21, 8
  %23 = and i32 %22, 255
  %24 = trunc i32 %23 to i8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast i8* %26 to i8*
  %28 = getelementptr inbounds i8, i8* %27, i64 %20
  store i8 %24, i8* %28, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = add nsw i32 %off, 3
  %30 = sext i32 %29 to i64
  %31 = load i32, i32* %u.addr, align 4
  %32 = and i32 %31, 255
  %33 = trunc i32 %32 to i8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 %30
  store i8 %33, i8* %37, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setI64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #0 {
entry:
  %u.addr = alloca i64, align 8
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.22 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  store i64 %v, i64* %u.addr, align 8
  %0 = sext i32 %off to i64
  %1 = load i64, i64* %u.addr, align 8
  %2 = sext i32 255 to i64
  %3 = and i64 %1, %2
  %4 = trunc i64 %3 to i8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %6 to i8*
  %8 = getelementptr inbounds i8, i8* %7, i64 %0
  store i8 %4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = add nsw i32 %off, 1
  %10 = sext i32 %9 to i64
  %11 = load i64, i64* %u.addr, align 8
  %12 = sext i32 8 to i64
  %13 = and i64 %12, 63
  %14 = lshr i64 %11, %13
  %15 = sext i32 255 to i64
  %16 = and i64 %14, %15
  %17 = trunc i64 %16 to i8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %20 = bitcast i8* %19 to i8*
  %21 = getelementptr inbounds i8, i8* %20, i64 %10
  store i8 %17, i8* %21, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %22 = add nsw i32 %off, 2
  %23 = sext i32 %22 to i64
  %24 = load i64, i64* %u.addr, align 8
  %25 = sext i32 16 to i64
  %26 = and i64 %25, 63
  %27 = lshr i64 %24, %26
  %28 = sext i32 255 to i64
  %29 = and i64 %27, %28
  %30 = trunc i64 %29 to i8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 %23
  store i8 %30, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = add nsw i32 %off, 3
  %36 = sext i32 %35 to i64
  %37 = load i64, i64* %u.addr, align 8
  %38 = sext i32 24 to i64
  %39 = and i64 %38, 63
  %40 = lshr i64 %37, %39
  %41 = sext i32 255 to i64
  %42 = and i64 %40, %41
  %43 = trunc i64 %42 to i8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %46 = bitcast i8* %45 to i8*
  %47 = getelementptr inbounds i8, i8* %46, i64 %36
  store i8 %43, i8* %47, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %48 = add nsw i32 %off, 4
  %49 = sext i32 %48 to i64
  %50 = load i64, i64* %u.addr, align 8
  %51 = sext i32 32 to i64
  %52 = and i64 %51, 63
  %53 = lshr i64 %50, %52
  %54 = sext i32 255 to i64
  %55 = and i64 %53, %54
  %56 = trunc i64 %55 to i8
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %58 = load i8*, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %59 = bitcast i8* %58 to i8*
  %60 = getelementptr inbounds i8, i8* %59, i64 %49
  store i8 %56, i8* %60, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %61 = add nsw i32 %off, 5
  %62 = sext i32 %61 to i64
  %63 = load i64, i64* %u.addr, align 8
  %64 = sext i32 40 to i64
  %65 = and i64 %64, 63
  %66 = lshr i64 %63, %65
  %67 = sext i32 255 to i64
  %68 = and i64 %66, %67
  %69 = trunc i64 %68 to i8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %72 = bitcast i8* %71 to i8*
  %73 = getelementptr inbounds i8, i8* %72, i64 %62
  store i8 %69, i8* %73, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %74 = add nsw i32 %off, 6
  %75 = sext i32 %74 to i64
  %76 = load i64, i64* %u.addr, align 8
  %77 = sext i32 48 to i64
  %78 = and i64 %77, 63
  %79 = lshr i64 %76, %78
  %80 = sext i32 255 to i64
  %81 = and i64 %79, %80
  %82 = trunc i64 %81 to i8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %85 = bitcast i8* %84 to i8*
  %86 = getelementptr inbounds i8, i8* %85, i64 %75
  store i8 %82, i8* %86, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %87 = add nsw i32 %off, 7
  %88 = sext i32 %87 to i64
  %89 = load i64, i64* %u.addr, align 8
  %90 = sext i32 56 to i64
  %91 = and i64 %90, 63
  %92 = lshr i64 %89, %91
  %93 = sext i32 255 to i64
  %94 = and i64 %92, %93
  %95 = trunc i64 %94 to i8
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %98 = bitcast i8* %97 to i8*
  %99 = getelementptr inbounds i8, i8* %98, i64 %88
  store i8 %95, i8* %99, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setI64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #0 {
entry:
  %u.addr = alloca i64, align 8
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.23 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  store i64 %v, i64* %u.addr, align 8
  %0 = sext i32 %off to i64
  %1 = load i64, i64* %u.addr, align 8
  %2 = sext i32 56 to i64
  %3 = and i64 %2, 63
  %4 = lshr i64 %1, %3
  %5 = sext i32 255 to i64
  %6 = and i64 %4, %5
  %7 = trunc i64 %6 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %10 = bitcast i8* %9 to i8*
  %11 = getelementptr inbounds i8, i8* %10, i64 %0
  store i8 %7, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %12 = add nsw i32 %off, 1
  %13 = sext i32 %12 to i64
  %14 = load i64, i64* %u.addr, align 8
  %15 = sext i32 48 to i64
  %16 = and i64 %15, 63
  %17 = lshr i64 %14, %16
  %18 = sext i32 255 to i64
  %19 = and i64 %17, %18
  %20 = trunc i64 %19 to i8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 %13
  store i8 %20, i8* %24, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = add nsw i32 %off, 2
  %26 = sext i32 %25 to i64
  %27 = load i64, i64* %u.addr, align 8
  %28 = sext i32 40 to i64
  %29 = and i64 %28, 63
  %30 = lshr i64 %27, %29
  %31 = sext i32 255 to i64
  %32 = and i64 %30, %31
  %33 = trunc i64 %32 to i8
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 %26
  store i8 %33, i8* %37, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = add nsw i32 %off, 3
  %39 = sext i32 %38 to i64
  %40 = load i64, i64* %u.addr, align 8
  %41 = sext i32 32 to i64
  %42 = and i64 %41, 63
  %43 = lshr i64 %40, %42
  %44 = sext i32 255 to i64
  %45 = and i64 %43, %44
  %46 = trunc i64 %45 to i8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %49 = bitcast i8* %48 to i8*
  %50 = getelementptr inbounds i8, i8* %49, i64 %39
  store i8 %46, i8* %50, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %51 = add nsw i32 %off, 4
  %52 = sext i32 %51 to i64
  %53 = load i64, i64* %u.addr, align 8
  %54 = sext i32 24 to i64
  %55 = and i64 %54, 63
  %56 = lshr i64 %53, %55
  %57 = sext i32 255 to i64
  %58 = and i64 %56, %57
  %59 = trunc i64 %58 to i8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %61 = load i8*, i8** %60, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %62 = bitcast i8* %61 to i8*
  %63 = getelementptr inbounds i8, i8* %62, i64 %52
  store i8 %59, i8* %63, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %64 = add nsw i32 %off, 5
  %65 = sext i32 %64 to i64
  %66 = load i64, i64* %u.addr, align 8
  %67 = sext i32 16 to i64
  %68 = and i64 %67, 63
  %69 = lshr i64 %66, %68
  %70 = sext i32 255 to i64
  %71 = and i64 %69, %70
  %72 = trunc i64 %71 to i8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = bitcast i8* %74 to i8*
  %76 = getelementptr inbounds i8, i8* %75, i64 %65
  store i8 %72, i8* %76, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %77 = add nsw i32 %off, 6
  %78 = sext i32 %77 to i64
  %79 = load i64, i64* %u.addr, align 8
  %80 = sext i32 8 to i64
  %81 = and i64 %80, 63
  %82 = lshr i64 %79, %81
  %83 = sext i32 255 to i64
  %84 = and i64 %82, %83
  %85 = trunc i64 %84 to i8
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %88 = bitcast i8* %87 to i8*
  %89 = getelementptr inbounds i8, i8* %88, i64 %78
  store i8 %85, i8* %89, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %90 = add nsw i32 %off, 7
  %91 = sext i32 %90 to i64
  %92 = load i64, i64* %u.addr, align 8
  %93 = sext i32 255 to i64
  %94 = and i64 %92, %93
  %95 = trunc i64 %94 to i8
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %97 = load i8*, i8** %96, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %98 = bitcast i8* %97 to i8*
  %99 = getelementptr inbounds i8, i8* %98, i64 %91
  store i8 %95, i8* %99, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setF64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, double noundef %v) #0 {
entry:
  %u.addr = alloca i64, align 8
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.24 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = bitcast double %v to i64
  store i64 %0, i64* %u.addr, align 8
  %1 = sext i32 %off to i64
  %2 = load i64, i64* %u.addr, align 8
  %3 = sext i32 255 to i64
  %4 = and i64 %2, %3
  %5 = trunc i64 %4 to i8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast i8* %7 to i8*
  %9 = getelementptr inbounds i8, i8* %8, i64 %1
  store i8 %5, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = add nsw i32 %off, 1
  %11 = sext i32 %10 to i64
  %12 = load i64, i64* %u.addr, align 8
  %13 = sext i32 8 to i64
  %14 = and i64 %13, 63
  %15 = lshr i64 %12, %14
  %16 = sext i32 255 to i64
  %17 = and i64 %15, %16
  %18 = trunc i64 %17 to i8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %11
  store i8 %18, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %23 = add nsw i32 %off, 2
  %24 = sext i32 %23 to i64
  %25 = load i64, i64* %u.addr, align 8
  %26 = sext i32 16 to i64
  %27 = and i64 %26, 63
  %28 = lshr i64 %25, %27
  %29 = sext i32 255 to i64
  %30 = and i64 %28, %29
  %31 = trunc i64 %30 to i8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = bitcast i8* %33 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %24
  store i8 %31, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = add nsw i32 %off, 3
  %37 = sext i32 %36 to i64
  %38 = load i64, i64* %u.addr, align 8
  %39 = sext i32 24 to i64
  %40 = and i64 %39, 63
  %41 = lshr i64 %38, %40
  %42 = sext i32 255 to i64
  %43 = and i64 %41, %42
  %44 = trunc i64 %43 to i8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %47 = bitcast i8* %46 to i8*
  %48 = getelementptr inbounds i8, i8* %47, i64 %37
  store i8 %44, i8* %48, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %49 = add nsw i32 %off, 4
  %50 = sext i32 %49 to i64
  %51 = load i64, i64* %u.addr, align 8
  %52 = sext i32 32 to i64
  %53 = and i64 %52, 63
  %54 = lshr i64 %51, %53
  %55 = sext i32 255 to i64
  %56 = and i64 %54, %55
  %57 = trunc i64 %56 to i8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %60 = bitcast i8* %59 to i8*
  %61 = getelementptr inbounds i8, i8* %60, i64 %50
  store i8 %57, i8* %61, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %62 = add nsw i32 %off, 5
  %63 = sext i32 %62 to i64
  %64 = load i64, i64* %u.addr, align 8
  %65 = sext i32 40 to i64
  %66 = and i64 %65, 63
  %67 = lshr i64 %64, %66
  %68 = sext i32 255 to i64
  %69 = and i64 %67, %68
  %70 = trunc i64 %69 to i8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %73 = bitcast i8* %72 to i8*
  %74 = getelementptr inbounds i8, i8* %73, i64 %63
  store i8 %70, i8* %74, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %75 = add nsw i32 %off, 6
  %76 = sext i32 %75 to i64
  %77 = load i64, i64* %u.addr, align 8
  %78 = sext i32 48 to i64
  %79 = and i64 %78, 63
  %80 = lshr i64 %77, %79
  %81 = sext i32 255 to i64
  %82 = and i64 %80, %81
  %83 = trunc i64 %82 to i8
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast i8* %85 to i8*
  %87 = getelementptr inbounds i8, i8* %86, i64 %76
  store i8 %83, i8* %87, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %88 = add nsw i32 %off, 7
  %89 = sext i32 %88 to i64
  %90 = load i64, i64* %u.addr, align 8
  %91 = sext i32 56 to i64
  %92 = and i64 %91, 63
  %93 = lshr i64 %90, %92
  %94 = sext i32 255 to i64
  %95 = and i64 %93, %94
  %96 = trunc i64 %95 to i8
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %89
  store i8 %96, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setF64BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, double noundef %v) #0 {
entry:
  %u.addr = alloca i64, align 8
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.25 to i8*), %struct.nish_array* %b, i32 %off, i32 8)
  %0 = bitcast double %v to i64
  store i64 %0, i64* %u.addr, align 8
  %1 = sext i32 %off to i64
  %2 = load i64, i64* %u.addr, align 8
  %3 = sext i32 56 to i64
  %4 = and i64 %3, 63
  %5 = lshr i64 %2, %4
  %6 = sext i32 255 to i64
  %7 = and i64 %5, %6
  %8 = trunc i64 %7 to i8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = bitcast i8* %10 to i8*
  %12 = getelementptr inbounds i8, i8* %11, i64 %1
  store i8 %8, i8* %12, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %13 = add nsw i32 %off, 1
  %14 = sext i32 %13 to i64
  %15 = load i64, i64* %u.addr, align 8
  %16 = sext i32 48 to i64
  %17 = and i64 %16, 63
  %18 = lshr i64 %15, %17
  %19 = sext i32 255 to i64
  %20 = and i64 %18, %19
  %21 = trunc i64 %20 to i8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %24 = bitcast i8* %23 to i8*
  %25 = getelementptr inbounds i8, i8* %24, i64 %14
  store i8 %21, i8* %25, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %26 = add nsw i32 %off, 2
  %27 = sext i32 %26 to i64
  %28 = load i64, i64* %u.addr, align 8
  %29 = sext i32 40 to i64
  %30 = and i64 %29, 63
  %31 = lshr i64 %28, %30
  %32 = sext i32 255 to i64
  %33 = and i64 %31, %32
  %34 = trunc i64 %33 to i8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %27
  store i8 %34, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %39 = add nsw i32 %off, 3
  %40 = sext i32 %39 to i64
  %41 = load i64, i64* %u.addr, align 8
  %42 = sext i32 32 to i64
  %43 = and i64 %42, 63
  %44 = lshr i64 %41, %43
  %45 = sext i32 255 to i64
  %46 = and i64 %44, %45
  %47 = trunc i64 %46 to i8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %50 = bitcast i8* %49 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 %40
  store i8 %47, i8* %51, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %52 = add nsw i32 %off, 4
  %53 = sext i32 %52 to i64
  %54 = load i64, i64* %u.addr, align 8
  %55 = sext i32 24 to i64
  %56 = and i64 %55, 63
  %57 = lshr i64 %54, %56
  %58 = sext i32 255 to i64
  %59 = and i64 %57, %58
  %60 = trunc i64 %59 to i8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %62 to i8*
  %64 = getelementptr inbounds i8, i8* %63, i64 %53
  store i8 %60, i8* %64, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %65 = add nsw i32 %off, 5
  %66 = sext i32 %65 to i64
  %67 = load i64, i64* %u.addr, align 8
  %68 = sext i32 16 to i64
  %69 = and i64 %68, 63
  %70 = lshr i64 %67, %69
  %71 = sext i32 255 to i64
  %72 = and i64 %70, %71
  %73 = trunc i64 %72 to i8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = bitcast i8* %75 to i8*
  %77 = getelementptr inbounds i8, i8* %76, i64 %66
  store i8 %73, i8* %77, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %78 = add nsw i32 %off, 6
  %79 = sext i32 %78 to i64
  %80 = load i64, i64* %u.addr, align 8
  %81 = sext i32 8 to i64
  %82 = and i64 %81, 63
  %83 = lshr i64 %80, %82
  %84 = sext i32 255 to i64
  %85 = and i64 %83, %84
  %86 = trunc i64 %85 to i8
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %89 = bitcast i8* %88 to i8*
  %90 = getelementptr inbounds i8, i8* %89, i64 %79
  store i8 %86, i8* %90, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %91 = add nsw i32 %off, 7
  %92 = sext i32 %91 to i64
  %93 = load i64, i64* %u.addr, align 8
  %94 = sext i32 255 to i64
  %95 = and i64 %93, %94
  %96 = trunc i64 %95 to i8
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %92
  store i8 %96, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setF32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, float noundef %v) #0 {
entry:
  %u.addr = alloca i32, align 4
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.26 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = bitcast float %v to i32
  store i32 %0, i32* %u.addr, align 4
  %1 = sext i32 %off to i64
  %2 = load i32, i32* %u.addr, align 4
  %3 = and i32 %2, 255
  %4 = trunc i32 %3 to i8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %7 = bitcast i8* %6 to i8*
  %8 = getelementptr inbounds i8, i8* %7, i64 %1
  store i8 %4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = add nsw i32 %off, 1
  %10 = sext i32 %9 to i64
  %11 = load i32, i32* %u.addr, align 4
  %12 = lshr i32 %11, 8
  %13 = and i32 %12, 255
  %14 = trunc i32 %13 to i8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = bitcast i8* %16 to i8*
  %18 = getelementptr inbounds i8, i8* %17, i64 %10
  store i8 %14, i8* %18, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %19 = add nsw i32 %off, 2
  %20 = sext i32 %19 to i64
  %21 = load i32, i32* %u.addr, align 4
  %22 = lshr i32 %21, 16
  %23 = and i32 %22, 255
  %24 = trunc i32 %23 to i8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast i8* %26 to i8*
  %28 = getelementptr inbounds i8, i8* %27, i64 %20
  store i8 %24, i8* %28, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = add nsw i32 %off, 3
  %30 = sext i32 %29 to i64
  %31 = load i32, i32* %u.addr, align 4
  %32 = lshr i32 %31, 24
  %33 = and i32 %32, 255
  %34 = trunc i32 %33 to i8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %30
  store i8 %34, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define void @nish.setF32BE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, float noundef %v) #0 {
entry:
  %u.addr = alloca i32, align 4
  call void @nish.bytesWindow(i8* bitcast ({ i64, [64 x i8] }* @.str.27 to i8*), %struct.nish_array* %b, i32 %off, i32 4)
  %0 = bitcast float %v to i32
  store i32 %0, i32* %u.addr, align 4
  %1 = sext i32 %off to i64
  %2 = load i32, i32* %u.addr, align 4
  %3 = lshr i32 %2, 24
  %4 = and i32 %3, 255
  %5 = trunc i32 %4 to i8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %8 = bitcast i8* %7 to i8*
  %9 = getelementptr inbounds i8, i8* %8, i64 %1
  store i8 %5, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %10 = add nsw i32 %off, 1
  %11 = sext i32 %10 to i64
  %12 = load i32, i32* %u.addr, align 4
  %13 = lshr i32 %12, 16
  %14 = and i32 %13, 255
  %15 = trunc i32 %14 to i8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = bitcast i8* %17 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %11
  store i8 %15, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %20 = add nsw i32 %off, 2
  %21 = sext i32 %20 to i64
  %22 = load i32, i32* %u.addr, align 4
  %23 = lshr i32 %22, 8
  %24 = and i32 %23, 255
  %25 = trunc i32 %24 to i8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = bitcast i8* %27 to i8*
  %29 = getelementptr inbounds i8, i8* %28, i64 %21
  store i8 %25, i8* %29, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %30 = add nsw i32 %off, 3
  %31 = sext i32 %30 to i64
  %32 = load i32, i32* %u.addr, align 4
  %33 = and i32 %32, 255
  %34 = trunc i32 %33 to i8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %31
  store i8 %34, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret void
}

define internal noundef i32 @nish.bytesRunEnd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %to) #1 {
entry:
  %n.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  %3 = icmp slt i32 %to, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = load i32, i32* %n.addr, align 4
  %5 = icmp slt i32 %to, %4
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = load i32, i32* %n.addr, align 4
  br label %cond.end

cond.end:
  %7 = phi i32 [ %to, %cond.true ], [ %6, %cond.false ]
  ret i32 %7
}

define internal noundef i32 @nish.bytesRunStart(i32 noundef %from, i32 noundef %end) #2 {
entry:
  %0 = icmp slt i32 %from, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %1 = icmp slt i32 %from, %end
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %2 = phi i32 [ %from, %cond.true ], [ %end, %cond.false ]
  ret i32 %2
}

define noundef i32 @nish.skipBlank(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %end.addr = alloca i32, align 4
  %0 = call i32 @nish.bytesRunEnd(%struct.nish_array* %b, i32 %to)
  store i32 %0, i32* %end.addr, align 4
  %1 = load i32, i32* %end.addr, align 4
  %2 = call i32 @nish.bytesRunStart(i32 %from, i32 %1)
  %3 = load i32, i32* %end.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = sext i32 %2 to i64
  %7 = sext i32 %3 to i64
  %8 = call i64 @nish_bytes_skip_blank(i8* %5, i64 %6, i64 %7)
  %9 = trunc i64 %8 to i32
  ret i32 %9
}

define noundef i32 @nish.skipDigits(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %end.addr = alloca i32, align 4
  %0 = call i32 @nish.bytesRunEnd(%struct.nish_array* %b, i32 %to)
  store i32 %0, i32* %end.addr, align 4
  %1 = load i32, i32* %end.addr, align 4
  %2 = call i32 @nish.bytesRunStart(i32 %from, i32 %1)
  %3 = load i32, i32* %end.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = sext i32 %2 to i64
  %7 = sext i32 %3 to i64
  %8 = call i64 @nish_bytes_skip_digits(i8* %5, i64 %6, i64 %7)
  %9 = trunc i64 %8 to i32
  ret i32 %9
}

define noundef i32 @nish.skipJsonText(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %end.addr = alloca i32, align 4
  %0 = call i32 @nish.bytesRunEnd(%struct.nish_array* %b, i32 %to)
  store i32 %0, i32* %end.addr, align 4
  %1 = load i32, i32* %end.addr, align 4
  %2 = call i32 @nish.bytesRunStart(i32 %from, i32 %1)
  %3 = load i32, i32* %end.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = sext i32 %2 to i64
  %7 = sext i32 %3 to i64
  %8 = call i64 @nish_bytes_skip_json_text(i8* %5, i64 %6, i64 %7)
  %9 = trunc i64 %8 to i32
  ret i32 %9
}

define noundef i32 @nish.skipJsonPlain(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %end.addr = alloca i32, align 4
  %0 = call i32 @nish.bytesRunEnd(%struct.nish_array* %b, i32 %to)
  store i32 %0, i32* %end.addr, align 4
  %1 = load i32, i32* %end.addr, align 4
  %2 = call i32 @nish.bytesRunStart(i32 %from, i32 %1)
  %3 = load i32, i32* %end.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = sext i32 %2 to i64
  %7 = sext i32 %3 to i64
  %8 = call i64 @nish_bytes_skip_json_plain(i8* %5, i64 %6, i64 %7)
  %9 = trunc i64 %8 to i32
  ret i32 %9
}

define void @nish.copyBytes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %from, i32 noundef %count) #0 {
entry:
  %0 = icmp slt i32 %count, 0
  br i1 %0, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %1 = icmp slt i32 %at, 0
  br label %lor.end.3

lor.end.3:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.3 ]
  br i1 %2, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %3 = icmp slt i32 %from, 0
  br label %lor.end.2

lor.end.2:
  %4 = phi i1 [ true, %lor.end.3 ], [ %3, %lor.rhs.2 ]
  br i1 %4, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  %8 = sub nsw i32 %7, %at
  %9 = icmp sgt i32 %count, %8
  br label %lor.end.1

lor.end.1:
  %10 = phi i1 [ true, %lor.end.2 ], [ %9, %lor.rhs.1 ]
  br i1 %10, label %lor.end, label %lor.rhs

lor.rhs:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = sub nsw i32 %13, %from
  %15 = icmp sgt i32 %count, %14
  br label %lor.end

lor.end:
  %16 = phi i1 [ true, %lor.end.1 ], [ %15, %lor.rhs ]
  br i1 %16, label %if.then, label %if.end

if.then:
  call void @nish_panic(i8* bitcast ({ i64, [43 x i8] }* @.str.28 to i8*))
  unreachable

if.end:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = sext i32 %at to i64
  %20 = getelementptr inbounds i8, i8* %18, i64 %19
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = sext i32 %from to i64
  %24 = getelementptr inbounds i8, i8* %22, i64 %23
  %25 = sext i32 %count to i64
  call void @llvm.memmove.p0i8.p0i8.i64(i8* %20, i8* %24, i64 %25, i1 false), !alias.scope !4, !noalias !3
  ret void
}

define noundef zeroext i1 @nish.tryCopyBytes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %from, i32 noundef %count) #0 {
entry:
  %0 = icmp slt i32 %count, 0
  br i1 %0, label %lor.end.3, label %lor.rhs.3

lor.rhs.3:
  %1 = icmp slt i32 %at, 0
  br label %lor.end.3

lor.end.3:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs.3 ]
  br i1 %2, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %3 = icmp slt i32 %from, 0
  br label %lor.end.2

lor.end.2:
  %4 = phi i1 [ true, %lor.end.3 ], [ %3, %lor.rhs.2 ]
  br i1 %4, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  %8 = sub nsw i32 %7, %count
  %9 = icmp sgt i32 %at, %8
  br label %lor.end.1

lor.end.1:
  %10 = phi i1 [ true, %lor.end.2 ], [ %9, %lor.rhs.1 ]
  br i1 %10, label %lor.end, label %lor.rhs

lor.rhs:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = sub nsw i32 %13, %count
  %15 = icmp sgt i32 %from, %14
  br label %lor.end

lor.end:
  %16 = phi i1 [ true, %lor.end.1 ], [ %15, %lor.rhs ]
  br i1 %16, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = sext i32 %at to i64
  %20 = getelementptr inbounds i8, i8* %18, i64 %19
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = sext i32 %from to i64
  %24 = getelementptr inbounds i8, i8* %22, i64 %23
  %25 = sext i32 %count to i64
  call void @llvm.memmove.p0i8.p0i8.i64(i8* %20, i8* %24, i64 %25, i1 false), !alias.scope !4, !noalias !3
  ret i1 true
}

define internal noundef i32 @nish.skipBlankWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %i.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  store i32 %from, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp sge i32 %4, 0
  br i1 %5, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, %to
  br label %land.end.1

land.end.1:
  %8 = phi i1 [ false, %while.cond ], [ %7, %land.rhs.1 ]
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %i.addr, align 4
  %10 = trunc i64 %1 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = zext i8 %17 to i32
  store i32 %18, i32* %c.addr, align 4
  %19 = load i32, i32* %c.addr, align 4
  %20 = icmp ne i32 %19, 32
  br i1 %20, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %21 = load i32, i32* %c.addr, align 4
  %22 = icmp ne i32 %21, 9
  br label %land.end.4

land.end.4:
  %23 = phi i1 [ false, %while.body ], [ %22, %land.rhs.4 ]
  br i1 %23, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %24 = load i32, i32* %c.addr, align 4
  %25 = icmp ne i32 %24, 10
  br label %land.end.3

land.end.3:
  %26 = phi i1 [ false, %land.end.4 ], [ %25, %land.rhs.3 ]
  br i1 %26, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %27 = load i32, i32* %c.addr, align 4
  %28 = icmp ne i32 %27, 13
  br label %land.end.2

land.end.2:
  %29 = phi i1 [ false, %land.end.3 ], [ %28, %land.rhs.2 ]
  br i1 %29, label %if.then, label %if.end

if.then:
  %30 = load i32, i32* %i.addr, align 4
  ret i32 %30

if.end:
  %31 = load i32, i32* %i.addr, align 4
  %32 = add nsw i32 %31, 1
  store i32 %32, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %33 = load i32, i32* %i.addr, align 4
  ret i32 %33
}

define internal noundef i32 @nish.skipDigitsWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %i.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  store i32 %from, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp sge i32 %4, 0
  br i1 %5, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, %to
  br label %land.end.1

land.end.1:
  %8 = phi i1 [ false, %while.cond ], [ %7, %land.rhs.1 ]
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %i.addr, align 4
  %10 = trunc i64 %1 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = zext i8 %17 to i32
  store i32 %18, i32* %c.addr, align 4
  %19 = load i32, i32* %c.addr, align 4
  %20 = icmp slt i32 %19, 48
  br i1 %20, label %lor.end, label %lor.rhs

lor.rhs:
  %21 = load i32, i32* %c.addr, align 4
  %22 = icmp sgt i32 %21, 57
  br label %lor.end

lor.end:
  %23 = phi i1 [ true, %while.body ], [ %22, %lor.rhs ]
  br i1 %23, label %if.then, label %if.end

if.then:
  %24 = load i32, i32* %i.addr, align 4
  ret i32 %24

if.end:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %27 = load i32, i32* %i.addr, align 4
  ret i32 %27
}

define internal noundef i32 @nish.bytesUtf8End(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %i, i32 noundef %to) #3 {
entry:
  %lead.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %high.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %lowest.addr = alloca i32, align 4
  %highest.addr = alloca i32, align 4
  %0 = sext i32 %i to i64
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %2 = load i8*, i8** %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %3 = bitcast i8* %2 to i8*
  %4 = getelementptr inbounds i8, i8* %3, i64 %0
  %5 = load i8, i8* %4, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = zext i8 %5 to i32
  store i32 %6, i32* %lead.addr, align 4
  store i32 128, i32* %low.addr, align 4
  store i32 191, i32* %high.addr, align 4
  store i32 0, i32* %n.addr, align 4
  %7 = load i32, i32* %lead.addr, align 4
  %8 = icmp sge i32 %7, 194
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %lead.addr, align 4
  %10 = icmp sle i32 %9, 223
  br label %land.end

land.end:
  %11 = phi i1 [ false, %entry ], [ %10, %land.rhs ]
  br i1 %11, label %if.then, label %if.else

if.then:
  store i32 2, i32* %n.addr, align 4
  br label %if.end

if.else:
  %12 = load i32, i32* %lead.addr, align 4
  %13 = icmp sge i32 %12, 224
  br i1 %13, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %14 = load i32, i32* %lead.addr, align 4
  %15 = icmp sle i32 %14, 239
  br label %land.end.1

land.end.1:
  %16 = phi i1 [ false, %if.else ], [ %15, %land.rhs.1 ]
  br i1 %16, label %if.then.1, label %if.else.1

if.then.1:
  store i32 3, i32* %n.addr, align 4
  %17 = load i32, i32* %lead.addr, align 4
  %18 = icmp eq i32 %17, 224
  br i1 %18, label %if.then.2, label %if.end.2

if.then.2:
  store i32 160, i32* %low.addr, align 4
  br label %if.end.2

if.end.2:
  %19 = load i32, i32* %lead.addr, align 4
  %20 = icmp eq i32 %19, 237
  br i1 %20, label %if.then.3, label %if.end.3

if.then.3:
  store i32 159, i32* %high.addr, align 4
  br label %if.end.3

if.end.3:
  br label %if.end.1

if.else.1:
  %21 = load i32, i32* %lead.addr, align 4
  %22 = icmp sge i32 %21, 240
  br i1 %22, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %23 = load i32, i32* %lead.addr, align 4
  %24 = icmp sle i32 %23, 244
  br label %land.end.2

land.end.2:
  %25 = phi i1 [ false, %if.else.1 ], [ %24, %land.rhs.2 ]
  br i1 %25, label %if.then.4, label %if.else.2

if.then.4:
  store i32 4, i32* %n.addr, align 4
  %26 = load i32, i32* %lead.addr, align 4
  %27 = icmp eq i32 %26, 240
  br i1 %27, label %if.then.5, label %if.end.5

if.then.5:
  store i32 144, i32* %low.addr, align 4
  br label %if.end.5

if.end.5:
  %28 = load i32, i32* %lead.addr, align 4
  %29 = icmp eq i32 %28, 244
  br i1 %29, label %if.then.6, label %if.end.6

if.then.6:
  store i32 143, i32* %high.addr, align 4
  br label %if.end.6

if.end.6:
  br label %if.end.4

if.else.2:
  ret i32 %i

if.end.4:
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  %30 = icmp slt i32 %i, 0
  br i1 %30, label %lor.end, label %lor.rhs

lor.rhs:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = trunc i64 %32 to i32
  %34 = icmp sge i32 %i, %33
  br label %lor.end

lor.end:
  %35 = phi i1 [ true, %if.end ], [ %34, %lor.rhs ]
  br i1 %35, label %if.then.7, label %if.end.7

if.then.7:
  ret i32 %i

if.end.7:
  %36 = add nsw i32 %i, 1
  store i32 %36, i32* %j.addr, align 4
  store i32 1, i32* %k.addr, align 4
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %38 = load i64, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %41 = load i32, i32* %k.addr, align 4
  %42 = load i32, i32* %n.addr, align 4
  %43 = icmp slt i32 %41, %42
  br i1 %43, label %while.body, label %while.end

while.body:
  %44 = load i32, i32* %j.addr, align 4
  %45 = icmp sge i32 %44, %to
  br i1 %45, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %46 = load i32, i32* %j.addr, align 4
  %47 = trunc i64 %38 to i32
  %48 = icmp sge i32 %46, %47
  br label %lor.end.1

lor.end.1:
  %49 = phi i1 [ true, %while.body ], [ %48, %lor.rhs.1 ]
  br i1 %49, label %if.then.8, label %if.end.8

if.then.8:
  ret i32 %i

if.end.8:
  %50 = load i32, i32* %j.addr, align 4
  %51 = sext i32 %50 to i64
  %52 = bitcast i8* %40 to i8*
  %53 = getelementptr inbounds i8, i8* %52, i64 %51
  %54 = load i8, i8* %53, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %55 = zext i8 %54 to i32
  store i32 %55, i32* %c.addr, align 4
  %56 = load i32, i32* %k.addr, align 4
  %57 = icmp eq i32 %56, 1
  br i1 %57, label %cond.true, label %cond.false

cond.true:
  %58 = load i32, i32* %low.addr, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %59 = phi i32 [ %58, %cond.true ], [ 128, %cond.false ]
  store i32 %59, i32* %lowest.addr, align 4
  %60 = load i32, i32* %k.addr, align 4
  %61 = icmp eq i32 %60, 1
  br i1 %61, label %cond.true.1, label %cond.false.1

cond.true.1:
  %62 = load i32, i32* %high.addr, align 4
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %63 = phi i32 [ %62, %cond.true.1 ], [ 191, %cond.false.1 ]
  store i32 %63, i32* %highest.addr, align 4
  %64 = load i32, i32* %c.addr, align 4
  %65 = load i32, i32* %lowest.addr, align 4
  %66 = icmp slt i32 %64, %65
  br i1 %66, label %lor.end.2, label %lor.rhs.2

lor.rhs.2:
  %67 = load i32, i32* %c.addr, align 4
  %68 = load i32, i32* %highest.addr, align 4
  %69 = icmp sgt i32 %67, %68
  br label %lor.end.2

lor.end.2:
  %70 = phi i1 [ true, %cond.end.1 ], [ %69, %lor.rhs.2 ]
  br i1 %70, label %if.then.9, label %if.end.9

if.then.9:
  ret i32 %i

if.end.9:
  %71 = load i32, i32* %j.addr, align 4
  %72 = add nsw i32 %71, 1
  store i32 %72, i32* %j.addr, align 4
  %73 = load i32, i32* %k.addr, align 4
  %74 = add nsw i32 %73, 1
  store i32 %74, i32* %k.addr, align 4
  br label %while.cond

while.end:
  %75 = load i32, i32* %j.addr, align 4
  ret i32 %75
}

define internal noundef i32 @nish.skipJsonTextWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %i.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  store i32 %from, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp sge i32 %4, 0
  br i1 %5, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, %to
  br label %land.end.1

land.end.1:
  %8 = phi i1 [ false, %while.cond ], [ %7, %land.rhs.1 ]
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %i.addr, align 4
  %10 = trunc i64 %1 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = zext i8 %17 to i32
  store i32 %18, i32* %c.addr, align 4
  %19 = load i32, i32* %c.addr, align 4
  %20 = icmp sge i32 %19, 128
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i32, i32* %i.addr, align 4
  %22 = call i32 @nish.bytesUtf8End(%struct.nish_array* %b, i32 %21, i32 %to)
  store i32 %22, i32* %end.addr, align 4
  %23 = load i32, i32* %end.addr, align 4
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp eq i32 %23, %24
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load i32, i32* %i.addr, align 4
  ret i32 %26

if.end.1:
  %27 = load i32, i32* %end.addr, align 4
  store i32 %27, i32* %i.addr, align 4
  br label %while.cond

if.end:
  %28 = load i32, i32* %c.addr, align 4
  %29 = icmp slt i32 %28, 32
  br i1 %29, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %30 = load i32, i32* %c.addr, align 4
  %31 = icmp eq i32 %30, 34
  br label %lor.end.1

lor.end.1:
  %32 = phi i1 [ true, %if.end ], [ %31, %lor.rhs.1 ]
  br i1 %32, label %lor.end, label %lor.rhs

lor.rhs:
  %33 = load i32, i32* %c.addr, align 4
  %34 = icmp eq i32 %33, 92
  br label %lor.end

lor.end:
  %35 = phi i1 [ true, %lor.end.1 ], [ %34, %lor.rhs ]
  br i1 %35, label %if.then.2, label %if.end.2

if.then.2:
  %36 = load i32, i32* %i.addr, align 4
  ret i32 %36

if.end.2:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %39 = load i32, i32* %i.addr, align 4
  ret i32 %39
}

define internal noundef i32 @nish.skipJsonPlainWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %from, i32 noundef %to) #3 {
entry:
  %i.addr = alloca i32, align 4
  %c.addr = alloca i32, align 4
  store i32 %from, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp sge i32 %4, 0
  br i1 %5, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, %to
  br label %land.end.1

land.end.1:
  %8 = phi i1 [ false, %while.cond ], [ %7, %land.rhs.1 ]
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %i.addr, align 4
  %10 = trunc i64 %1 to i32
  %11 = icmp slt i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %3 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %18 = zext i8 %17 to i32
  store i32 %18, i32* %c.addr, align 4
  %19 = load i32, i32* %c.addr, align 4
  %20 = icmp slt i32 %19, 32
  br i1 %20, label %lor.end.1, label %lor.rhs.1

lor.rhs.1:
  %21 = load i32, i32* %c.addr, align 4
  %22 = icmp eq i32 %21, 34
  br label %lor.end.1

lor.end.1:
  %23 = phi i1 [ true, %while.body ], [ %22, %lor.rhs.1 ]
  br i1 %23, label %lor.end, label %lor.rhs

lor.rhs:
  %24 = load i32, i32* %c.addr, align 4
  %25 = icmp eq i32 %24, 92
  br label %lor.end

lor.end:
  %26 = phi i1 [ true, %lor.end.1 ], [ %25, %lor.rhs ]
  br i1 %26, label %if.then, label %if.end

if.then:
  %27 = load i32, i32* %i.addr, align 4
  ret i32 %27

if.end:
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  store i32 %29, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %30 = load i32, i32* %i.addr, align 4
  ret i32 %30
}

define internal void @nish.copyBytesWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %src, i32 noundef %from, i32 noundef %count) #0 {
entry:
  %dstLength.addr = alloca i32, align 4
  %srcLength.addr = alloca i32, align 4
  %d.addr = alloca i32, align 4
  %s.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %d.addr.1 = alloca i32, align 4
  %s.addr.1 = alloca i32, align 4
  %k.addr.1 = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %dstLength.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  store i32 %5, i32* %srcLength.addr, align 4
  %6 = icmp sle i32 %at, %from
  br i1 %6, label %if.then, label %if.end

if.then:
  store i32 %at, i32* %d.addr, align 4
  store i32 %from, i32* %s.addr, align 4
  store i32 0, i32* %k.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %11 = load i32, i32* %k.addr, align 4
  %12 = icmp slt i32 %11, %count
  br i1 %12, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %13 = load i32, i32* %d.addr, align 4
  %14 = icmp sge i32 %13, 0
  br label %land.end.3

land.end.3:
  %15 = phi i1 [ false, %while.cond ], [ %14, %land.rhs.3 ]
  br i1 %15, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %16 = load i32, i32* %d.addr, align 4
  %17 = load i32, i32* %dstLength.addr, align 4
  %18 = icmp slt i32 %16, %17
  br label %land.end.2

land.end.2:
  %19 = phi i1 [ false, %land.end.3 ], [ %18, %land.rhs.2 ]
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load i32, i32* %s.addr, align 4
  %21 = icmp sge i32 %20, 0
  br label %land.end.1

land.end.1:
  %22 = phi i1 [ false, %land.end.2 ], [ %21, %land.rhs.1 ]
  br i1 %22, label %land.rhs, label %land.end

land.rhs:
  %23 = load i32, i32* %s.addr, align 4
  %24 = load i32, i32* %srcLength.addr, align 4
  %25 = icmp slt i32 %23, %24
  br label %land.end

land.end:
  %26 = phi i1 [ false, %land.end.1 ], [ %25, %land.rhs ]
  br i1 %26, label %while.body, label %while.end

while.body:
  %27 = load i32, i32* %d.addr, align 4
  %28 = sext i32 %27 to i64
  %29 = load i32, i32* %s.addr, align 4
  %30 = sext i32 %29 to i64
  %31 = bitcast i8* %10 to i8*
  %32 = getelementptr inbounds i8, i8* %31, i64 %30
  %33 = load i8, i8* %32, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = bitcast i8* %8 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %28
  store i8 %33, i8* %35, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %36 = load i32, i32* %d.addr, align 4
  %37 = add nsw i32 %36, 1
  store i32 %37, i32* %d.addr, align 4
  %38 = load i32, i32* %s.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %s.addr, align 4
  %40 = load i32, i32* %k.addr, align 4
  %41 = add nsw i32 %40, 1
  store i32 %41, i32* %k.addr, align 4
  br label %while.cond

while.end:
  ret void

if.end:
  %42 = sext i32 %at to i64
  %43 = sext i32 %count to i64
  %44 = add nsw i64 %42, %43
  %45 = sext i32 1 to i64
  %46 = sub nsw i64 %44, %45
  %47 = trunc i64 %46 to i32
  store i32 %47, i32* %d.addr.1, align 4
  %48 = sext i32 %from to i64
  %49 = sext i32 %count to i64
  %50 = add nsw i64 %48, %49
  %51 = sext i32 1 to i64
  %52 = sub nsw i64 %50, %51
  %53 = trunc i64 %52 to i32
  store i32 %53, i32* %s.addr.1, align 4
  store i32 %count, i32* %k.addr.1, align 4
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %src, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond.1

while.cond.1:
  %58 = load i32, i32* %k.addr.1, align 4
  %59 = icmp sgt i32 %58, 0
  br i1 %59, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %60 = load i32, i32* %d.addr.1, align 4
  %61 = icmp sge i32 %60, 0
  br label %land.end.7

land.end.7:
  %62 = phi i1 [ false, %while.cond.1 ], [ %61, %land.rhs.7 ]
  br i1 %62, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %63 = load i32, i32* %d.addr.1, align 4
  %64 = load i32, i32* %dstLength.addr, align 4
  %65 = icmp slt i32 %63, %64
  br label %land.end.6

land.end.6:
  %66 = phi i1 [ false, %land.end.7 ], [ %65, %land.rhs.6 ]
  br i1 %66, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %67 = load i32, i32* %s.addr.1, align 4
  %68 = icmp sge i32 %67, 0
  br label %land.end.5

land.end.5:
  %69 = phi i1 [ false, %land.end.6 ], [ %68, %land.rhs.5 ]
  br i1 %69, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %70 = load i32, i32* %s.addr.1, align 4
  %71 = load i32, i32* %srcLength.addr, align 4
  %72 = icmp slt i32 %70, %71
  br label %land.end.4

land.end.4:
  %73 = phi i1 [ false, %land.end.5 ], [ %72, %land.rhs.4 ]
  br i1 %73, label %while.body.1, label %while.end.1

while.body.1:
  %74 = load i32, i32* %d.addr.1, align 4
  %75 = sext i32 %74 to i64
  %76 = load i32, i32* %s.addr.1, align 4
  %77 = sext i32 %76 to i64
  %78 = bitcast i8* %57 to i8*
  %79 = getelementptr inbounds i8, i8* %78, i64 %77
  %80 = load i8, i8* %79, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %81 = bitcast i8* %55 to i8*
  %82 = getelementptr inbounds i8, i8* %81, i64 %75
  store i8 %80, i8* %82, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = load i32, i32* %d.addr.1, align 4
  %84 = sub nsw i32 %83, 1
  store i32 %84, i32* %d.addr.1, align 4
  %85 = load i32, i32* %s.addr.1, align 4
  %86 = sub nsw i32 %85, 1
  store i32 %86, i32* %s.addr.1, align 4
  %87 = load i32, i32* %k.addr.1, align 4
  %88 = sub nsw i32 %87, 1
  store i32 %88, i32* %k.addr.1, align 4
  br label %while.cond.1

while.end.1:
  ret void
}

define noundef nonnull align 8 dereferenceable(16) %struct.nish_result.u32.str* @nish.tryGetU32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  %b3.addr = alloca i32, align 4
  %b2.addr = alloca i32, align 4
  %b1.addr = alloca i32, align 4
  %b0.addr = alloca i32, align 4
  %0 = icmp sge i32 %off, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %off, 2147483644
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = add nsw i32 %off, 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp sle i32 %3, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = add nsw i32 %off, 3
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast i8* %12 to i8*
  %14 = getelementptr inbounds i8, i8* %13, i64 %10
  %15 = load i8, i8* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = zext i8 %15 to i32
  store i32 %16, i32* %b3.addr, align 4
  %17 = add nsw i32 %off, 2
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %18
  %23 = load i8, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %24 = zext i8 %23 to i32
  store i32 %24, i32* %b2.addr, align 4
  %25 = add nsw i32 %off, 1
  %26 = sext i32 %25 to i64
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %28 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 %26
  %31 = load i8, i8* %30, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = zext i8 %31 to i32
  store i32 %32, i32* %b1.addr, align 4
  %33 = sext i32 %off to i64
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = bitcast i8* %35 to i8*
  %37 = getelementptr inbounds i8, i8* %36, i64 %33
  %38 = load i8, i8* %37, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %39 = zext i8 %38 to i32
  store i32 %39, i32* %b0.addr, align 4
  %40 = load i32, i32* %b0.addr, align 4
  %41 = load i32, i32* %b1.addr, align 4
  %42 = shl i32 %41, 8
  %43 = or i32 %40, %42
  %44 = load i32, i32* %b2.addr, align 4
  %45 = shl i32 %44, 16
  %46 = or i32 %43, %45
  %47 = load i32, i32* %b3.addr, align 4
  %48 = mul i32 %47, 16777216
  %49 = add i32 %46, %48
  %50 = call i8* @nish_alloc_struct(i64 16)
  %51 = bitcast i8* %50 to %struct.nish_result.u32.str*
  %52 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %51, i32 0, i32 0
  store i1 true, i1* %52, align 1
  %53 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %51, i32 0, i32 1
  store i32 %49, i32* %53, align 4
  ret %struct.nish_result.u32.str* %51

if.end:
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @nish.bytesRangeError(i32 %off, i32 4, %struct.nish_array* %b)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i8* @nish_alloc_struct(i64 16)
  %58 = bitcast i8* %57 to %struct.nish_result.u32.str*
  %59 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %58, i32 0, i32 0
  store i1 false, i1* %59, align 1
  %60 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %58, i32 0, i32 2
  store i8* %56, i8** %60, align 8
  ret %struct.nish_result.u32.str* %58
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_result.u64.str* @nish.tryGetU64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  %b7.addr = alloca i64, align 8
  %b6.addr = alloca i64, align 8
  %b5.addr = alloca i64, align 8
  %b4.addr = alloca i64, align 8
  %b3.addr = alloca i64, align 8
  %b2.addr = alloca i64, align 8
  %b1.addr = alloca i64, align 8
  %b0.addr = alloca i64, align 8
  %0 = icmp sge i32 %off, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %off, 2147483640
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = add nsw i32 %off, 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp sle i32 %3, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = add nsw i32 %off, 7
  %10 = sext i32 %9 to i64
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = bitcast i8* %12 to i8*
  %14 = getelementptr inbounds i8, i8* %13, i64 %10
  %15 = load i8, i8* %14, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = zext i8 %15 to i64
  store i64 %16, i64* %b7.addr, align 8
  %17 = add nsw i32 %off, 6
  %18 = sext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8*
  %22 = getelementptr inbounds i8, i8* %21, i64 %18
  %23 = load i8, i8* %22, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %24 = zext i8 %23 to i64
  store i64 %24, i64* %b6.addr, align 8
  %25 = add nsw i32 %off, 5
  %26 = sext i32 %25 to i64
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %28 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 %26
  %31 = load i8, i8* %30, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = zext i8 %31 to i64
  store i64 %32, i64* %b5.addr, align 8
  %33 = add nsw i32 %off, 4
  %34 = sext i32 %33 to i64
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 %34
  %39 = load i8, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %40 = zext i8 %39 to i64
  store i64 %40, i64* %b4.addr, align 8
  %41 = add nsw i32 %off, 3
  %42 = sext i32 %41 to i64
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = bitcast i8* %44 to i8*
  %46 = getelementptr inbounds i8, i8* %45, i64 %42
  %47 = load i8, i8* %46, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %48 = zext i8 %47 to i64
  store i64 %48, i64* %b3.addr, align 8
  %49 = add nsw i32 %off, 2
  %50 = sext i32 %49 to i64
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = bitcast i8* %52 to i8*
  %54 = getelementptr inbounds i8, i8* %53, i64 %50
  %55 = load i8, i8* %54, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %56 = zext i8 %55 to i64
  store i64 %56, i64* %b2.addr, align 8
  %57 = add nsw i32 %off, 1
  %58 = sext i32 %57 to i64
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %61 = bitcast i8* %60 to i8*
  %62 = getelementptr inbounds i8, i8* %61, i64 %58
  %63 = load i8, i8* %62, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %64 = zext i8 %63 to i64
  store i64 %64, i64* %b1.addr, align 8
  %65 = sext i32 %off to i64
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %68 = bitcast i8* %67 to i8*
  %69 = getelementptr inbounds i8, i8* %68, i64 %65
  %70 = load i8, i8* %69, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %71 = zext i8 %70 to i64
  store i64 %71, i64* %b0.addr, align 8
  %72 = load i64, i64* %b0.addr, align 8
  %73 = load i64, i64* %b1.addr, align 8
  %74 = sext i32 8 to i64
  %75 = and i64 %74, 63
  %76 = shl i64 %73, %75
  %77 = or i64 %72, %76
  %78 = load i64, i64* %b2.addr, align 8
  %79 = sext i32 16 to i64
  %80 = and i64 %79, 63
  %81 = shl i64 %78, %80
  %82 = load i64, i64* %b3.addr, align 8
  %83 = sext i32 24 to i64
  %84 = and i64 %83, 63
  %85 = shl i64 %82, %84
  %86 = or i64 %81, %85
  %87 = or i64 %77, %86
  %88 = load i64, i64* %b4.addr, align 8
  %89 = sext i32 32 to i64
  %90 = and i64 %89, 63
  %91 = shl i64 %88, %90
  %92 = load i64, i64* %b5.addr, align 8
  %93 = sext i32 40 to i64
  %94 = and i64 %93, 63
  %95 = shl i64 %92, %94
  %96 = or i64 %91, %95
  %97 = load i64, i64* %b6.addr, align 8
  %98 = sext i32 48 to i64
  %99 = and i64 %98, 63
  %100 = shl i64 %97, %99
  %101 = load i64, i64* %b7.addr, align 8
  %102 = sext i32 56 to i64
  %103 = and i64 %102, 63
  %104 = shl i64 %101, %103
  %105 = or i64 %100, %104
  %106 = or i64 %96, %105
  %107 = or i64 %87, %106
  %108 = call i8* @nish_alloc_struct(i64 24)
  %109 = bitcast i8* %108 to %struct.nish_result.u64.str*
  %110 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %109, i32 0, i32 0
  store i1 true, i1* %110, align 1
  %111 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %109, i32 0, i32 1
  store i64 %107, i64* %111, align 8
  ret %struct.nish_result.u64.str* %109

if.end:
  %112 = call i64 @nish_arena_mark()
  %113 = call i8* @nish.bytesRangeError(i32 %off, i32 8, %struct.nish_array* %b)
  %114 = call i8* @nish_arena_keep(i64 %112, i8* %113)
  %115 = call i8* @nish_alloc_struct(i64 24)
  %116 = bitcast i8* %115 to %struct.nish_result.u64.str*
  %117 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %116, i32 0, i32 0
  store i1 false, i1* %117, align 1
  %118 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %116, i32 0, i32 2
  store i8* %114, i8** %118, align 8
  ret %struct.nish_result.u64.str* %116
}

define noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @nish.tryGetI32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  %v.addr = alloca %struct.nish_result.u32.str*, align 8
  %0 = call %struct.nish_result.u32.str* @nish.tryGetU32LE(%struct.nish_array* %b, i32 %off)
  store %struct.nish_result.u32.str* %0, %struct.nish_result.u32.str** %v.addr, align 8
  %1 = load %struct.nish_result.u32.str*, %struct.nish_result.u32.str** %v.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_result.u32.str*, %struct.nish_result.u32.str** %v.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %6, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.nish_result.i32.str*
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  store i1 false, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 2
  store i8* %8, i8** %12, align 8
  ret %struct.nish_result.i32.str* %10

if.end:
  %13 = load %struct.nish_result.u32.str*, %struct.nish_result.u32.str** %v.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.u32.str, %struct.nish_result.u32.str* %13, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.nish_result.i32.str*
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %17, i32 0, i32 0
  store i1 true, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %17, i32 0, i32 1
  store i32 %15, i32* %19, align 4
  ret %struct.nish_result.i32.str* %17
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_result.i64.str* @nish.tryGetI64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %off) #0 {
entry:
  %v.addr = alloca %struct.nish_result.u64.str*, align 8
  %0 = call %struct.nish_result.u64.str* @nish.tryGetU64LE(%struct.nish_array* %b, i32 %off)
  store %struct.nish_result.u64.str* %0, %struct.nish_result.u64.str** %v.addr, align 8
  %1 = load %struct.nish_result.u64.str*, %struct.nish_result.u64.str** %v.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_result.u64.str*, %struct.nish_result.u64.str** %v.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %6, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_result.i64.str*
  %11 = getelementptr inbounds %struct.nish_result.i64.str, %struct.nish_result.i64.str* %10, i32 0, i32 0
  store i1 false, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.i64.str, %struct.nish_result.i64.str* %10, i32 0, i32 2
  store i8* %8, i8** %12, align 8
  ret %struct.nish_result.i64.str* %10

if.end:
  %13 = load %struct.nish_result.u64.str*, %struct.nish_result.u64.str** %v.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.u64.str, %struct.nish_result.u64.str* %13, i32 0, i32 1
  %15 = load i64, i64* %14, align 8
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_result.i64.str*
  %18 = getelementptr inbounds %struct.nish_result.i64.str, %struct.nish_result.i64.str* %17, i32 0, i32 0
  store i1 true, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.i64.str, %struct.nish_result.i64.str* %17, i32 0, i32 1
  store i64 %15, i64* %19, align 8
  ret %struct.nish_result.i64.str* %17
}

define noundef zeroext i1 @nish.trySetU32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #4 {
entry:
  %0 = icmp sge i32 %off, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %off, 2147483644
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = add nsw i32 %off, 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp sle i32 %3, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = sext i32 %off to i64
  %10 = and i32 %v, 255
  %11 = trunc i32 %10 to i8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %14 = bitcast i8* %13 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %9
  store i8 %11, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %16 = add nsw i32 %off, 1
  %17 = sext i32 %16 to i64
  %18 = lshr i32 %v, 8
  %19 = and i32 %18, 255
  %20 = trunc i32 %19 to i8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = bitcast i8* %22 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 %17
  store i8 %20, i8* %24, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = add nsw i32 %off, 2
  %26 = sext i32 %25 to i64
  %27 = lshr i32 %v, 16
  %28 = and i32 %27, 255
  %29 = trunc i32 %28 to i8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %32 = bitcast i8* %31 to i8*
  %33 = getelementptr inbounds i8, i8* %32, i64 %26
  store i8 %29, i8* %33, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %34 = add nsw i32 %off, 3
  %35 = sext i32 %34 to i64
  %36 = lshr i32 %v, 24
  %37 = and i32 %36, 255
  %38 = trunc i32 %37 to i8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %41 = bitcast i8* %40 to i8*
  %42 = getelementptr inbounds i8, i8* %41, i64 %35
  store i8 %38, i8* %42, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret i1 true

if.end:
  ret i1 false
}

define noundef zeroext i1 @nish.trySetU64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #4 {
entry:
  %0 = icmp sge i32 %off, 0
  br i1 %0, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %1 = icmp slt i32 %off, 2147483640
  br label %land.end.1

land.end.1:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.1 ]
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = add nsw i32 %off, 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = icmp sle i32 %3, %6
  br label %land.end

land.end:
  %8 = phi i1 [ false, %land.end.1 ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = sext i32 %off to i64
  %10 = sext i32 255 to i64
  %11 = and i64 %v, %10
  %12 = trunc i64 %11 to i8
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 %12, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %17 = add nsw i32 %off, 1
  %18 = sext i32 %17 to i64
  %19 = sext i32 8 to i64
  %20 = and i64 %19, 63
  %21 = lshr i64 %v, %20
  %22 = sext i32 255 to i64
  %23 = and i64 %21, %22
  %24 = trunc i64 %23 to i8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %27 = bitcast i8* %26 to i8*
  %28 = getelementptr inbounds i8, i8* %27, i64 %18
  store i8 %24, i8* %28, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = add nsw i32 %off, 2
  %30 = sext i32 %29 to i64
  %31 = sext i32 16 to i64
  %32 = and i64 %31, 63
  %33 = lshr i64 %v, %32
  %34 = sext i32 255 to i64
  %35 = and i64 %33, %34
  %36 = trunc i64 %35 to i8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 %30
  store i8 %36, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %41 = add nsw i32 %off, 3
  %42 = sext i32 %41 to i64
  %43 = sext i32 24 to i64
  %44 = and i64 %43, 63
  %45 = lshr i64 %v, %44
  %46 = sext i32 255 to i64
  %47 = and i64 %45, %46
  %48 = trunc i64 %47 to i8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %50 = load i8*, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %51 = bitcast i8* %50 to i8*
  %52 = getelementptr inbounds i8, i8* %51, i64 %42
  store i8 %48, i8* %52, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %53 = add nsw i32 %off, 4
  %54 = sext i32 %53 to i64
  %55 = sext i32 32 to i64
  %56 = and i64 %55, 63
  %57 = lshr i64 %v, %56
  %58 = sext i32 255 to i64
  %59 = and i64 %57, %58
  %60 = trunc i64 %59 to i8
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %63 = bitcast i8* %62 to i8*
  %64 = getelementptr inbounds i8, i8* %63, i64 %54
  store i8 %60, i8* %64, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %65 = add nsw i32 %off, 5
  %66 = sext i32 %65 to i64
  %67 = sext i32 40 to i64
  %68 = and i64 %67, 63
  %69 = lshr i64 %v, %68
  %70 = sext i32 255 to i64
  %71 = and i64 %69, %70
  %72 = trunc i64 %71 to i8
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %75 = bitcast i8* %74 to i8*
  %76 = getelementptr inbounds i8, i8* %75, i64 %66
  store i8 %72, i8* %76, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %77 = add nsw i32 %off, 6
  %78 = sext i32 %77 to i64
  %79 = sext i32 48 to i64
  %80 = and i64 %79, 63
  %81 = lshr i64 %v, %80
  %82 = sext i32 255 to i64
  %83 = and i64 %81, %82
  %84 = trunc i64 %83 to i8
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %86 = load i8*, i8** %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %87 = bitcast i8* %86 to i8*
  %88 = getelementptr inbounds i8, i8* %87, i64 %78
  store i8 %84, i8* %88, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = add nsw i32 %off, 7
  %90 = sext i32 %89 to i64
  %91 = sext i32 56 to i64
  %92 = and i64 %91, 63
  %93 = lshr i64 %v, %92
  %94 = sext i32 255 to i64
  %95 = and i64 %93, %94
  %96 = trunc i64 %95 to i8
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %90
  store i8 %96, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  ret i1 true

if.end:
  ret i1 false
}

define noundef zeroext i1 @nish.trySetI32LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i32 noundef %v) #4 {
entry:
  %0 = call i1 @nish.trySetU32LE(%struct.nish_array* %b, i32 %off, i32 %v)
  ret i1 %0
}

define noundef zeroext i1 @nish.trySetI64LE(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, i32 noundef %off, i64 noundef %v) #4 {
entry:
  %0 = call i1 @nish.trySetU64LE(%struct.nish_array* %b, i32 %off, i64 %v)
  ret i1 %0
}

define internal noundef nonnull align 8 i8* @nish.bytesRangeError(i32 noundef %off, i32 noundef %width, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b) #0 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %off)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.29 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [5 x i8] }* @.str.30 to i8*))
  %3 = sext i32 %off to i64
  %4 = sext i32 %width to i64
  %5 = add nsw i64 %3, %4
  %6 = sext i32 1 to i64
  %7 = sub nsw i64 %5, %6
  %8 = call i8* @nish_str_from_i64(i64 %7)
  %9 = call i8* @nish_str_concat(i8* %2, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [26 x i8] }* @.str.31 to i8*))
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %10, i8* %14)
  ret i8* %15
}

define internal noundef i32 @nish.bytesDigitCount32(i32 noundef %m) #1 {
entry:
  %t.addr = alloca i32, align 4
  %d.addr = alloca i32, align 4
  %0 = icmp ult i32 %m, 10000
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = icmp ult i32 %m, 100
  br i1 %1, label %if.then.1, label %if.end.1

if.then.1:
  %2 = icmp ult i32 %m, 10
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]
  ret i32 %3

if.end.1:
  %4 = icmp ult i32 %m, 1000
  br i1 %4, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %5 = phi i32 [ 3, %cond.true.1 ], [ 4, %cond.false.1 ]
  ret i32 %5

if.end:
  %6 = call i32 @llvm.ctlz.i32(i32 %m, i1 false)
  %7 = sub nsw i32 32, %6
  %8 = mul nsw i32 %7, 1233
  %9 = ashr i32 %8, 12
  store i32 %9, i32* %t.addr, align 4
  %10 = load i32, i32* %t.addr, align 4
  %11 = icmp sge i32 %10, 0
  br i1 %11, label %land.rhs, label %land.end

land.rhs:
  %12 = load i32, i32* %t.addr, align 4
  %13 = icmp sle i32 %12, 9
  br label %land.end

land.end:
  %14 = phi i1 [ false, %if.end ], [ %13, %land.rhs ]
  br i1 %14, label %if.then.2, label %if.end.2

if.then.2:
  %15 = load i32, i32* %t.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_POW10, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %19 = bitcast i8* %18 to i32*
  %20 = getelementptr inbounds i32, i32* %19, i64 %16
  %21 = load i32, i32* %20, align 4, !alias.scope !4, !noalias !3, !tbaa !15
  %22 = icmp ult i32 %m, %21
  br i1 %22, label %cond.true.2, label %cond.false.2

cond.true.2:
  %23 = load i32, i32* %t.addr, align 4
  br label %cond.end.2

cond.false.2:
  %24 = load i32, i32* %t.addr, align 4
  %25 = add nsw i32 %24, 1
  br label %cond.end.2

cond.end.2:
  %26 = phi i32 [ %23, %cond.true.2 ], [ %25, %cond.false.2 ]
  store i32 %26, i32* %d.addr, align 4
  %27 = load i32, i32* %d.addr, align 4
  %28 = icmp sge i32 %27, 0
  br i1 %28, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %29 = load i32, i32* %d.addr, align 4
  %30 = icmp sle i32 %29, 10
  br label %land.end.1

land.end.1:
  %31 = phi i1 [ false, %cond.end.2 ], [ %30, %land.rhs.1 ]
  br i1 %31, label %if.then.3, label %if.end.3

if.then.3:
  %32 = load i32, i32* %d.addr, align 4
  ret i32 %32

if.end.3:
  br label %if.end.2

if.end.2:
  ret i32 10
}

define internal void @nish.bytesPutDigits32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %end, i32 noundef %m) #0 {
entry:
  %rest.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %pair.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %last.addr = alloca i32, align 4
  %p.addr.1 = alloca i32, align 4
  store i32 %m, i32* %rest.addr, align 4
  store i32 %end, i32* %k.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %4 = load i32, i32* %rest.addr, align 4
  %5 = icmp uge i32 %4, 100
  br i1 %5, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %6 = load i32, i32* %k.addr, align 4
  %7 = icmp sge i32 %6, 2
  br label %land.end.1

land.end.1:
  %8 = phi i1 [ false, %while.cond ], [ %7, %land.rhs.1 ]
  br i1 %8, label %land.rhs, label %land.end

land.rhs:
  %9 = load i32, i32* %k.addr, align 4
  %10 = trunc i64 %1 to i32
  %11 = icmp sle i32 %9, %10
  br label %land.end

land.end:
  %12 = phi i1 [ false, %land.end.1 ], [ %11, %land.rhs ]
  br i1 %12, label %while.body, label %while.end

while.body:
  %13 = load i32, i32* %rest.addr, align 4
  %14 = urem i32 %13, 100
  store i32 %14, i32* %pair.addr, align 4
  %15 = load i32, i32* %rest.addr, align 4
  %16 = udiv i32 %15, 100
  store i32 %16, i32* %rest.addr, align 4
  %17 = load i32, i32* %pair.addr, align 4
  %18 = mul nsw i32 %17, 2
  store i32 %18, i32* %p.addr, align 4
  %19 = load i32, i32* %k.addr, align 4
  %20 = sub nsw i32 %19, 2
  %21 = sext i32 %20 to i64
  %22 = load i32, i32* %p.addr, align 4
  %23 = sext i32 %22 to i64
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %23
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %29 = bitcast i8* %3 to i8*
  %30 = getelementptr inbounds i8, i8* %29, i64 %21
  store i8 %28, i8* %30, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %31 = load i32, i32* %k.addr, align 4
  %32 = sub nsw i32 %31, 1
  %33 = sext i32 %32 to i64
  %34 = load i32, i32* %p.addr, align 4
  %35 = add nsw i32 %34, 1
  %36 = sext i32 %35 to i64
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 %36
  %41 = load i8, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %42 = bitcast i8* %3 to i8*
  %43 = getelementptr inbounds i8, i8* %42, i64 %33
  store i8 %41, i8* %43, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %44 = load i32, i32* %k.addr, align 4
  %45 = sub nsw i32 %44, 2
  store i32 %45, i32* %k.addr, align 4
  br label %while.cond

while.end:
  %46 = load i32, i32* %rest.addr, align 4
  store i32 %46, i32* %last.addr, align 4
  %47 = load i32, i32* %last.addr, align 4
  %48 = icmp sge i32 %47, 0
  br i1 %48, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %49 = load i32, i32* %last.addr, align 4
  %50 = icmp slt i32 %49, 10
  br label %land.end.4

land.end.4:
  %51 = phi i1 [ false, %while.end ], [ %50, %land.rhs.4 ]
  br i1 %51, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %52 = load i32, i32* %k.addr, align 4
  %53 = icmp sge i32 %52, 1
  br label %land.end.3

land.end.3:
  %54 = phi i1 [ false, %land.end.4 ], [ %53, %land.rhs.3 ]
  br i1 %54, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %55 = load i32, i32* %k.addr, align 4
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = trunc i64 %57 to i32
  %59 = icmp sle i32 %55, %58
  br label %land.end.2

land.end.2:
  %60 = phi i1 [ false, %land.end.3 ], [ %59, %land.rhs.2 ]
  br i1 %60, label %if.then, label %if.else

if.then:
  %61 = load i32, i32* %k.addr, align 4
  %62 = sub nsw i32 %61, 1
  %63 = sext i32 %62 to i64
  %64 = load i32, i32* %last.addr, align 4
  %65 = add nsw i32 48, %64
  %66 = trunc i32 %65 to i8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %69 = bitcast i8* %68 to i8*
  %70 = getelementptr inbounds i8, i8* %69, i64 %63
  store i8 %66, i8* %70, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end

if.else:
  %71 = load i32, i32* %last.addr, align 4
  %72 = icmp sge i32 %71, 0
  br i1 %72, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %73 = load i32, i32* %last.addr, align 4
  %74 = icmp slt i32 %73, 100
  br label %land.end.7

land.end.7:
  %75 = phi i1 [ false, %if.else ], [ %74, %land.rhs.7 ]
  br i1 %75, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %76 = load i32, i32* %k.addr, align 4
  %77 = icmp sge i32 %76, 2
  br label %land.end.6

land.end.6:
  %78 = phi i1 [ false, %land.end.7 ], [ %77, %land.rhs.6 ]
  br i1 %78, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %79 = load i32, i32* %k.addr, align 4
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %81 = load i64, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %82 = trunc i64 %81 to i32
  %83 = icmp sle i32 %79, %82
  br label %land.end.5

land.end.5:
  %84 = phi i1 [ false, %land.end.6 ], [ %83, %land.rhs.5 ]
  br i1 %84, label %if.then.1, label %if.end.1

if.then.1:
  %85 = load i32, i32* %last.addr, align 4
  %86 = mul nsw i32 %85, 2
  store i32 %86, i32* %p.addr.1, align 4
  %87 = load i32, i32* %k.addr, align 4
  %88 = sub nsw i32 %87, 2
  %89 = sext i32 %88 to i64
  %90 = load i32, i32* %p.addr.1, align 4
  %91 = sext i32 %90 to i64
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %93 = load i8*, i8** %92, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %94 = bitcast i8* %93 to i8*
  %95 = getelementptr inbounds i8, i8* %94, i64 %91
  %96 = load i8, i8* %95, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %89
  store i8 %96, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %101 = load i32, i32* %k.addr, align 4
  %102 = sub nsw i32 %101, 1
  %103 = sext i32 %102 to i64
  %104 = load i32, i32* %p.addr.1, align 4
  %105 = add nsw i32 %104, 1
  %106 = sext i32 %105 to i64
  %107 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %108 = load i8*, i8** %107, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %109 = bitcast i8* %108 to i8*
  %110 = getelementptr inbounds i8, i8* %109, i64 %106
  %111 = load i8, i8* %110, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %113 = load i8*, i8** %112, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %114 = bitcast i8* %113 to i8*
  %115 = getelementptr inbounds i8, i8* %114, i64 %103
  store i8 %111, i8* %115, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  ret void
}

define internal noundef i32 @nish.bytesSpanEnd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %dst, i32 noundef %at, i32 noundef %width) #1 {
entry:
  %room.addr = alloca i32, align 4
  %gap.addr = alloca i32, align 4
  %0 = icmp slt i32 %at, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = icmp slt i32 %width, 0
  br label %lor.end

lor.end:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs ]
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = trunc i64 %4 to i32
  %6 = sub nsw i32 %5, %at
  store i32 %6, i32* %room.addr, align 4
  %7 = load i32, i32* %room.addr, align 4
  %8 = icmp slt i32 %7, 0
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 -1

if.end.1:
  %9 = load i32, i32* %room.addr, align 4
  %10 = sub nsw i32 %9, %width
  store i32 %10, i32* %gap.addr, align 4
  %11 = load i32, i32* %gap.addr, align 4
  %12 = icmp slt i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %14 = load i64, i64* %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = trunc i64 %14 to i32
  %16 = load i32, i32* %gap.addr, align 4
  %17 = sub nsw i32 %15, %16
  br label %cond.end

cond.end:
  %18 = phi i32 [ -1, %cond.true ], [ %17, %cond.false ]
  ret i32 %18
}

define noundef i32 @nish.putDecimalI32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, i32 noundef %v) #0 {
entry:
  %one.addr = alloca i32, align 4
  %m.addr = alloca i32, align 4
  %sign.addr = alloca i32, align 4
  %digits.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  store i32 1, i32* %one.addr, align 4
  %0 = icmp slt i32 %v, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = xor i32 %v, -1
  %2 = load i32, i32* %one.addr, align 4
  %3 = add i32 %1, %2
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi i32 [ %3, %cond.true ], [ %v, %cond.false ]
  store i32 %4, i32* %m.addr, align 4
  %5 = icmp slt i32 %v, 0
  br i1 %5, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %6 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  store i32 %6, i32* %sign.addr, align 4
  %7 = load i32, i32* %m.addr, align 4
  %8 = call i32 @nish.bytesDigitCount32(i32 %7)
  store i32 %8, i32* %digits.addr, align 4
  %9 = load i32, i32* %sign.addr, align 4
  %10 = load i32, i32* %digits.addr, align 4
  %11 = add nsw i32 %9, %10
  %12 = call i32 @nish.bytesSpanEnd(%struct.nish_array* %dst, i32 %at, i32 %11)
  store i32 %12, i32* %end.addr, align 4
  %13 = load i32, i32* %end.addr, align 4
  %14 = icmp slt i32 %13, 0
  br i1 %14, label %if.then, label %if.end

if.then:
  ret i32 -1

if.end:
  %15 = load i32, i32* %sign.addr, align 4
  %16 = icmp eq i32 %15, 1
  br i1 %16, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %17 = icmp sge i32 %at, 0
  br label %land.end.1

land.end.1:
  %18 = phi i1 [ false, %if.end ], [ %17, %land.rhs.1 ]
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = trunc i64 %20 to i32
  %22 = icmp slt i32 %at, %21
  br label %land.end

land.end:
  %23 = phi i1 [ false, %land.end.1 ], [ %22, %land.rhs ]
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = sext i32 %at to i64
  %25 = trunc i32 45 to i8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = bitcast i8* %27 to i8*
  %29 = getelementptr inbounds i8, i8* %28, i64 %24
  store i8 %25, i8* %29, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.1

if.end.1:
  %30 = load i32, i32* %end.addr, align 4
  %31 = load i32, i32* %m.addr, align 4
  call void @nish.bytesPutDigits32(%struct.nish_array* %dst, i32 %30, i32 %31)
  %32 = load i32, i32* %end.addr, align 4
  ret i32 %32
}

define noundef i32 @nish.putDecimalI64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, i64 noundef %v) #0 {
entry:
  %ten.addr = alloca i64, align 8
  %hundred.addr = alloca i64, align 8
  %rest.addr = alloca i64, align 8
  %count.addr = alloca i32, align 4
  %bound.addr = alloca i64, align 8
  %sign.addr = alloca i32, align 4
  %end.addr = alloca i32, align 4
  %left.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %pair.addr = alloca i32, align 4
  %p.addr = alloca i32, align 4
  %0 = sext i32 -2147483648 to i64
  %1 = icmp sge i64 %v, %0
  br i1 %1, label %land.rhs, label %land.end

land.rhs:
  %2 = sext i32 2147483647 to i64
  %3 = icmp sle i64 %v, %2
  br label %land.end

land.end:
  %4 = phi i1 [ false, %entry ], [ %3, %land.rhs ]
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = trunc i64 %v to i32
  %6 = call i32 @nish.putDecimalI32(%struct.nish_array* %dst, i32 %at, i32 %5)
  ret i32 %6

if.end:
  %7 = sext i32 10 to i64
  store i64 %7, i64* %ten.addr, align 8
  %8 = sext i32 100 to i64
  store i64 %8, i64* %hundred.addr, align 8
  %9 = sext i32 0 to i64
  %10 = icmp slt i64 %v, %9
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = xor i64 %v, -1
  %12 = sext i32 1 to i64
  %13 = add i64 %11, %12
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i64 [ %13, %cond.true ], [ %v, %cond.false ]
  store i64 %14, i64* %rest.addr, align 8
  store i32 10, i32* %count.addr, align 4
  %15 = sext i32 1000000000 to i64
  %16 = load i64, i64* %ten.addr, align 8
  %17 = mul i64 %15, %16
  store i64 %17, i64* %bound.addr, align 8
  br label %while.cond

while.cond:
  %18 = load i32, i32* %count.addr, align 4
  %19 = icmp slt i32 %18, 19
  br i1 %19, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %20 = load i64, i64* %rest.addr, align 8
  %21 = load i64, i64* %bound.addr, align 8
  %22 = icmp uge i64 %20, %21
  br label %land.end.1

land.end.1:
  %23 = phi i1 [ false, %while.cond ], [ %22, %land.rhs.1 ]
  br i1 %23, label %while.body, label %while.end

while.body:
  %24 = load i32, i32* %count.addr, align 4
  %25 = add nsw i32 %24, 1
  store i32 %25, i32* %count.addr, align 4
  %26 = load i32, i32* %count.addr, align 4
  %27 = icmp slt i32 %26, 19
  br i1 %27, label %if.then.1, label %if.end.1

if.then.1:
  %28 = load i64, i64* %bound.addr, align 8
  %29 = load i64, i64* %ten.addr, align 8
  %30 = mul i64 %28, %29
  store i64 %30, i64* %bound.addr, align 8
  br label %if.end.1

if.end.1:
  br label %while.cond

while.end:
  %31 = sext i32 0 to i64
  %32 = icmp slt i64 %v, %31
  br i1 %32, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %33 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  store i32 %33, i32* %sign.addr, align 4
  %34 = load i32, i32* %sign.addr, align 4
  %35 = load i32, i32* %count.addr, align 4
  %36 = add nsw i32 %34, %35
  %37 = call i32 @nish.bytesSpanEnd(%struct.nish_array* %dst, i32 %at, i32 %36)
  store i32 %37, i32* %end.addr, align 4
  %38 = load i32, i32* %end.addr, align 4
  %39 = icmp slt i32 %38, 0
  br i1 %39, label %if.then.2, label %if.end.2

if.then.2:
  ret i32 -1

if.end.2:
  %40 = load i32, i32* %sign.addr, align 4
  %41 = icmp eq i32 %40, 1
  br i1 %41, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %42 = icmp sge i32 %at, 0
  br label %land.end.3

land.end.3:
  %43 = phi i1 [ false, %if.end.2 ], [ %42, %land.rhs.3 ]
  br i1 %43, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = trunc i64 %45 to i32
  %47 = icmp slt i32 %at, %46
  br label %land.end.2

land.end.2:
  %48 = phi i1 [ false, %land.end.3 ], [ %47, %land.rhs.2 ]
  br i1 %48, label %if.then.3, label %if.end.3

if.then.3:
  %49 = sext i32 %at to i64
  %50 = trunc i32 45 to i8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %53 = bitcast i8* %52 to i8*
  %54 = getelementptr inbounds i8, i8* %53, i64 %49
  store i8 %50, i8* %54, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  br label %if.end.3

if.end.3:
  %55 = load i32, i32* %count.addr, align 4
  store i32 %55, i32* %left.addr, align 4
  %56 = load i32, i32* %end.addr, align 4
  store i32 %56, i32* %k.addr, align 4
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %58 = load i64, i64* %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond.1

while.cond.1:
  %61 = load i32, i32* %left.addr, align 4
  %62 = icmp sgt i32 %61, 9
  br i1 %62, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %63 = load i32, i32* %k.addr, align 4
  %64 = icmp sge i32 %63, 2
  br label %land.end.5

land.end.5:
  %65 = phi i1 [ false, %while.cond.1 ], [ %64, %land.rhs.5 ]
  br i1 %65, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %66 = load i32, i32* %k.addr, align 4
  %67 = trunc i64 %58 to i32
  %68 = icmp sle i32 %66, %67
  br label %land.end.4

land.end.4:
  %69 = phi i1 [ false, %land.end.5 ], [ %68, %land.rhs.4 ]
  br i1 %69, label %while.body.1, label %while.end.1

while.body.1:
  %70 = load i64, i64* %rest.addr, align 8
  %71 = load i64, i64* %hundred.addr, align 8
  %72 = urem i64 %70, %71
  %73 = trunc i64 %72 to i32
  store i32 %73, i32* %pair.addr, align 4
  %74 = load i64, i64* %rest.addr, align 8
  %75 = load i64, i64* %hundred.addr, align 8
  %76 = udiv i64 %74, %75
  store i64 %76, i64* %rest.addr, align 8
  %77 = load i32, i32* %pair.addr, align 4
  %78 = mul nsw i32 %77, 2
  store i32 %78, i32* %p.addr, align 4
  %79 = load i32, i32* %k.addr, align 4
  %80 = sub nsw i32 %79, 2
  %81 = sext i32 %80 to i64
  %82 = load i32, i32* %p.addr, align 4
  %83 = sext i32 %82 to i64
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast i8* %85 to i8*
  %87 = getelementptr inbounds i8, i8* %86, i64 %83
  %88 = load i8, i8* %87, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %89 = bitcast i8* %60 to i8*
  %90 = getelementptr inbounds i8, i8* %89, i64 %81
  store i8 %88, i8* %90, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %91 = load i32, i32* %k.addr, align 4
  %92 = sub nsw i32 %91, 1
  %93 = sext i32 %92 to i64
  %94 = load i32, i32* %p.addr, align 4
  %95 = add nsw i32 %94, 1
  %96 = sext i32 %95 to i64
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_1_BYTES_DIGIT_PAIRS, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %96
  %101 = load i8, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %102 = bitcast i8* %60 to i8*
  %103 = getelementptr inbounds i8, i8* %102, i64 %93
  store i8 %101, i8* %103, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %104 = load i32, i32* %k.addr, align 4
  %105 = sub nsw i32 %104, 2
  store i32 %105, i32* %k.addr, align 4
  %106 = load i32, i32* %left.addr, align 4
  %107 = sub nsw i32 %106, 2
  store i32 %107, i32* %left.addr, align 4
  br label %while.cond.1

while.end.1:
  %108 = load i32, i32* %k.addr, align 4
  %109 = load i64, i64* %rest.addr, align 8
  %110 = trunc i64 %109 to i32
  call void @nish.bytesPutDigits32(%struct.nish_array* %dst, i32 %108, i32 %110)
  %111 = load i32, i32* %end.addr, align 4
  ret i32 %111
}

define noundef i32 @nish.indexOfByte(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i8 noundef %byte, i32 noundef %from, i32 noundef %to) #0 {
entry:
  %i.addr = alloca i32, align 4
  %needle.addr = alloca <16 x i8>, align 8
  %bits.addr = alloca i32, align 4
  %0 = icmp slt i32 %from, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ 0, %cond.true ], [ %from, %cond.false ]
  store i32 %1, i32* %i.addr, align 4
  %2 = insertelement <16 x i8> undef, i8 %byte, i32 0
  %3 = shufflevector <16 x i8> %2, <16 x i8> undef, <16 x i32> zeroinitializer
  store <16 x i8> %3, <16 x i8>* %needle.addr, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp sge i32 %8, 0
  br i1 %9, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %5 to i32
  %12 = sub nsw i32 %11, 16
  %13 = icmp sle i32 %10, %12
  br label %land.end.2

land.end.2:
  %14 = phi i1 [ false, %while.cond ], [ %13, %land.rhs.2 ]
  br i1 %14, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %15 = icmp sge i32 %to, 16
  br label %land.end.1

land.end.1:
  %16 = phi i1 [ false, %land.end.2 ], [ %15, %land.rhs.1 ]
  br i1 %16, label %land.rhs, label %land.end

land.rhs:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sub nsw i32 %to, 16
  %19 = icmp sle i32 %17, %18
  br label %land.end

land.end:
  %20 = phi i1 [ false, %land.end.1 ], [ %19, %land.rhs ]
  br i1 %20, label %while.body, label %while.end

while.body:
  %21 = load i32, i32* %i.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = bitcast i8* %7 to i8*
  %24 = getelementptr inbounds i8, i8* %23, i64 %22
  %25 = bitcast i8* %24 to <16 x i8>*
  %26 = load <16 x i8>, <16 x i8>* %25, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %27 = load <16 x i8>, <16 x i8>* %needle.addr, align 8
  %28 = icmp eq <16 x i8> %26, %27
  %29 = bitcast <16 x i1> %28 to i16
  %30 = zext i16 %29 to i32
  store i32 %30, i32* %bits.addr, align 4
  %31 = load i32, i32* %bits.addr, align 4
  %32 = icmp ne i32 %31, 0
  br i1 %32, label %if.then, label %if.end

if.then:
  %33 = load i32, i32* %i.addr, align 4
  %34 = load i32, i32* %bits.addr, align 4
  %35 = call i32 @llvm.cttz.i32(i32 %34, i1 false)
  %36 = and i32 %35, 15
  %37 = add nsw i32 %33, %36
  ret i32 %37

if.end:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 16
  store i32 %39, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond.1

while.cond.1:
  %44 = load i32, i32* %i.addr, align 4
  %45 = icmp sge i32 %44, 0
  br i1 %45, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %46 = load i32, i32* %i.addr, align 4
  %47 = icmp slt i32 %46, %to
  br label %land.end.4

land.end.4:
  %48 = phi i1 [ false, %while.cond.1 ], [ %47, %land.rhs.4 ]
  br i1 %48, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %49 = load i32, i32* %i.addr, align 4
  %50 = trunc i64 %41 to i32
  %51 = icmp slt i32 %49, %50
  br label %land.end.3

land.end.3:
  %52 = phi i1 [ false, %land.end.4 ], [ %51, %land.rhs.3 ]
  br i1 %52, label %while.body.1, label %while.end.1

while.body.1:
  %53 = load i32, i32* %i.addr, align 4
  %54 = sext i32 %53 to i64
  %55 = bitcast i8* %43 to i8*
  %56 = getelementptr inbounds i8, i8* %55, i64 %54
  %57 = load i8, i8* %56, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %58 = icmp eq i8 %57, %byte
  br i1 %58, label %if.then.1, label %if.end.1

if.then.1:
  %59 = load i32, i32* %i.addr, align 4
  ret i32 %59

if.end.1:
  %60 = load i32, i32* %i.addr, align 4
  %61 = add nsw i32 %60, 1
  store i32 %61, i32* %i.addr, align 4
  br label %while.cond.1

while.end.1:
  ret i32 -1
}

define internal noundef zeroext i1 @nish.rangesInside(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, i32 noundef %aFrom, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %bFrom, i32 noundef %count) #1 {
entry:
  %0 = icmp sge i32 %count, 0
  br i1 %0, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %1 = icmp sge i32 %aFrom, 0
  br label %land.end.3

land.end.3:
  %2 = phi i1 [ false, %entry ], [ %1, %land.rhs.3 ]
  br i1 %2, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %3 = icmp sge i32 %bFrom, 0
  br label %land.end.2

land.end.2:
  %4 = phi i1 [ false, %land.end.3 ], [ %3, %land.rhs.2 ]
  br i1 %4, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  %8 = sub nsw i32 %7, %count
  %9 = icmp sle i32 %aFrom, %8
  br label %land.end.1

land.end.1:
  %10 = phi i1 [ false, %land.end.2 ], [ %9, %land.rhs.1 ]
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %13 = trunc i64 %12 to i32
  %14 = sub nsw i32 %13, %count
  %15 = icmp sle i32 %bFrom, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %land.end.1 ], [ %15, %land.rhs ]
  ret i1 %16
}

define internal noundef i32 @nish.orderWalk(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, i32 noundef %aFrom, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %bFrom, i32 noundef %count) #0 {
entry:
  %ai.addr = alloca i32, align 4
  %bi.addr = alloca i32, align 4
  %left.addr = alloca i32, align 4
  %x.addr = alloca i8, align 1
  %y.addr = alloca i8, align 1
  store i32 %aFrom, i32* %ai.addr, align 4
  store i32 %bFrom, i32* %bi.addr, align 4
  store i32 %count, i32* %left.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond

while.cond:
  %8 = load i32, i32* %left.addr, align 4
  %9 = icmp sge i32 %8, 16
  br i1 %9, label %land.rhs.3, label %land.end.3

land.rhs.3:
  %10 = load i32, i32* %ai.addr, align 4
  %11 = icmp sge i32 %10, 0
  br label %land.end.3

land.end.3:
  %12 = phi i1 [ false, %while.cond ], [ %11, %land.rhs.3 ]
  br i1 %12, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %13 = load i32, i32* %ai.addr, align 4
  %14 = trunc i64 %1 to i32
  %15 = sub nsw i32 %14, 16
  %16 = icmp sle i32 %13, %15
  br label %land.end.2

land.end.2:
  %17 = phi i1 [ false, %land.end.3 ], [ %16, %land.rhs.2 ]
  br i1 %17, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %18 = load i32, i32* %bi.addr, align 4
  %19 = icmp sge i32 %18, 0
  br label %land.end.1

land.end.1:
  %20 = phi i1 [ false, %land.end.2 ], [ %19, %land.rhs.1 ]
  br i1 %20, label %land.rhs, label %land.end

land.rhs:
  %21 = load i32, i32* %bi.addr, align 4
  %22 = trunc i64 %5 to i32
  %23 = sub nsw i32 %22, 16
  %24 = icmp sle i32 %21, %23
  br label %land.end

land.end:
  %25 = phi i1 [ false, %land.end.1 ], [ %24, %land.rhs ]
  br i1 %25, label %while.body, label %while.end

while.body:
  %26 = load i32, i32* %ai.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = bitcast i8* %3 to i8*
  %29 = getelementptr inbounds i8, i8* %28, i64 %27
  %30 = bitcast i8* %29 to <16 x i8>*
  %31 = load <16 x i8>, <16 x i8>* %30, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %32 = load i32, i32* %bi.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %7 to i8*
  %35 = getelementptr inbounds i8, i8* %34, i64 %33
  %36 = bitcast i8* %35 to <16 x i8>*
  %37 = load <16 x i8>, <16 x i8>* %36, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  %38 = icmp eq <16 x i8> %31, %37
  %39 = bitcast <16 x i1> %38 to i16
  %40 = zext i16 %39 to i32
  %41 = icmp ne i32 %40, 65535
  br i1 %41, label %if.then, label %if.end

if.then:
  br label %while.end

if.end:
  %42 = load i32, i32* %ai.addr, align 4
  %43 = add nsw i32 %42, 16
  store i32 %43, i32* %ai.addr, align 4
  %44 = load i32, i32* %bi.addr, align 4
  %45 = add nsw i32 %44, 16
  store i32 %45, i32* %bi.addr, align 4
  %46 = load i32, i32* %left.addr, align 4
  %47 = sub nsw i32 %46, 16
  store i32 %47, i32* %left.addr, align 4
  br label %while.cond

while.end:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  br label %while.cond.1

while.cond.1:
  %56 = load i32, i32* %left.addr, align 4
  %57 = icmp sgt i32 %56, 0
  br i1 %57, label %land.rhs.7, label %land.end.7

land.rhs.7:
  %58 = load i32, i32* %ai.addr, align 4
  %59 = icmp sge i32 %58, 0
  br label %land.end.7

land.end.7:
  %60 = phi i1 [ false, %while.cond.1 ], [ %59, %land.rhs.7 ]
  br i1 %60, label %land.rhs.6, label %land.end.6

land.rhs.6:
  %61 = load i32, i32* %ai.addr, align 4
  %62 = trunc i64 %49 to i32
  %63 = icmp slt i32 %61, %62
  br label %land.end.6

land.end.6:
  %64 = phi i1 [ false, %land.end.7 ], [ %63, %land.rhs.6 ]
  br i1 %64, label %land.rhs.5, label %land.end.5

land.rhs.5:
  %65 = load i32, i32* %bi.addr, align 4
  %66 = icmp sge i32 %65, 0
  br label %land.end.5

land.end.5:
  %67 = phi i1 [ false, %land.end.6 ], [ %66, %land.rhs.5 ]
  br i1 %67, label %land.rhs.4, label %land.end.4

land.rhs.4:
  %68 = load i32, i32* %bi.addr, align 4
  %69 = trunc i64 %53 to i32
  %70 = icmp slt i32 %68, %69
  br label %land.end.4

land.end.4:
  %71 = phi i1 [ false, %land.end.5 ], [ %70, %land.rhs.4 ]
  br i1 %71, label %while.body.1, label %while.end.1

while.body.1:
  %72 = load i32, i32* %ai.addr, align 4
  %73 = sext i32 %72 to i64
  %74 = bitcast i8* %51 to i8*
  %75 = getelementptr inbounds i8, i8* %74, i64 %73
  %76 = load i8, i8* %75, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store i8 %76, i8* %x.addr, align 1
  %77 = load i32, i32* %bi.addr, align 4
  %78 = sext i32 %77 to i64
  %79 = bitcast i8* %55 to i8*
  %80 = getelementptr inbounds i8, i8* %79, i64 %78
  %81 = load i8, i8* %80, align 1, !alias.scope !4, !noalias !3, !tbaa !13
  store i8 %81, i8* %y.addr, align 1
  %82 = load i8, i8* %x.addr, align 1
  %83 = load i8, i8* %y.addr, align 1
  %84 = icmp ne i8 %82, %83
  br i1 %84, label %if.then.1, label %if.end.1

if.then.1:
  %85 = load i8, i8* %x.addr, align 1
  %86 = load i8, i8* %y.addr, align 1
  %87 = icmp ult i8 %85, %86
  br i1 %87, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %88 = phi i32 [ -1, %cond.true ], [ 1, %cond.false ]
  ret i32 %88

if.end.1:
  %89 = load i32, i32* %ai.addr, align 4
  %90 = add nsw i32 %89, 1
  store i32 %90, i32* %ai.addr, align 4
  %91 = load i32, i32* %bi.addr, align 4
  %92 = add nsw i32 %91, 1
  store i32 %92, i32* %bi.addr, align 4
  %93 = load i32, i32* %left.addr, align 4
  %94 = sub nsw i32 %93, 1
  store i32 %94, i32* %left.addr, align 4
  br label %while.cond.1

while.end.1:
  ret i32 0
}

define noundef zeroext i1 @nish.equalBytes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, i32 noundef %aFrom, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %bFrom, i32 noundef %count) #0 {
entry:
  %0 = call i1 @nish.rangesInside(%struct.nish_array* %a, i32 %aFrom, %struct.nish_array* %b, i32 %bFrom, i32 %count)
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = call i32 @nish.orderWalk(%struct.nish_array* %a, i32 %aFrom, %struct.nish_array* %b, i32 %bFrom, i32 %count)
  %2 = icmp eq i32 %1, 0
  br label %land.end

land.end:
  %3 = phi i1 [ false, %entry ], [ %2, %land.rhs ]
  ret i1 %3
}

define noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @nish.compareBytes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, i32 noundef %aFrom, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %bFrom, i32 noundef %count) #0 {
entry:
  %0 = call i1 @nish.rangesInside(%struct.nish_array* %a, i32 %aFrom, %struct.nish_array* %b, i32 %bFrom, i32 %count)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i32 @nish.orderWalk(%struct.nish_array* %a, i32 %aFrom, %struct.nish_array* %b, i32 %bFrom, i32 %count)
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.nish_result.i32.str*
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %3, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %3, i32 0, i32 1
  store i32 %1, i32* %5, align 4
  ret %struct.nish_result.i32.str* %3

if.end:
  %6 = icmp slt i32 %count, 0
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = call i8* @nish_str_from_i32(i32 %count)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.32 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [13 x i8] }* @.str.33 to i8*))
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.i32.str*
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  store i1 false, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 2
  store i8* %9, i8** %13, align 8
  ret %struct.nish_result.i32.str* %11

if.end.1:
  %14 = icmp slt i32 %aFrom, 0
  br i1 %14, label %lor.end, label %lor.rhs

lor.rhs:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = trunc i64 %16 to i32
  %18 = sub nsw i32 %17, %count
  %19 = icmp sgt i32 %aFrom, %18
  br label %lor.end

lor.end:
  %20 = phi i1 [ true, %if.end.1 ], [ %19, %lor.rhs ]
  br i1 %20, label %if.then.2, label %if.end.2

if.then.2:
  %21 = call i8* @nish_str_from_i32(i32 %aFrom)
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.34 to i8*), i8* %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %24 = sext i32 %aFrom to i64
  %25 = sext i32 %count to i64
  %26 = add nsw i64 %24, %25
  %27 = call i8* @nish_str_from_i64(i64 %26)
  %28 = call i8* @nish_str_concat(i8* %23, i8* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [28 x i8] }* @.str.36 to i8*))
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %a, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = trunc i64 %31 to i32
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  %35 = call i8* @nish_alloc_struct(i64 16)
  %36 = bitcast i8* %35 to %struct.nish_result.i32.str*
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 0
  store i1 false, i1* %37, align 1
  %38 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 2
  store i8* %34, i8** %38, align 8
  ret %struct.nish_result.i32.str* %36

if.end.2:
  %39 = call i8* @nish_str_from_i32(i32 %bFrom)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.37 to i8*), i8* %39)
  %41 = call i8* @nish_str_concat(i8* %40, i8* bitcast ({ i64, [3 x i8] }* @.str.35 to i8*))
  %42 = sext i32 %bFrom to i64
  %43 = sext i32 %count to i64
  %44 = add nsw i64 %42, %43
  %45 = call i8* @nish_str_from_i64(i64 %44)
  %46 = call i8* @nish_str_concat(i8* %41, i8* %45)
  %47 = call i8* @nish_str_concat(i8* %46, i8* bitcast ({ i64, [28 x i8] }* @.str.36 to i8*))
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %b, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = trunc i64 %49 to i32
  %51 = call i8* @nish_str_from_i32(i32 %50)
  %52 = call i8* @nish_str_concat(i8* %47, i8* %51)
  %53 = call i8* @nish_alloc_struct(i64 16)
  %54 = bitcast i8* %53 to %struct.nish_result.i32.str*
  %55 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %54, i32 0, i32 0
  store i1 false, i1* %55, align 1
  %56 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %54, i32 0, i32 2
  store i8* %52, i8** %56, align 8
  ret %struct.nish_result.i32.str* %54
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn memory(argmem: read, inaccessiblemem: readwrite) "probe-stack"="inline-asm" }
attributes #7 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #8 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!12 = !{!"element i8", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"element i32", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
