%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"null\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"0123456789abcdef\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"ok    \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"FAIL  \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"five limbs: p - 1 is itself\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"five limbs: p is 0\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"0000000000000000000000000000000000000000000000000000000000000000\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"five limbs: 2^255 - 1 is 18\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"1200000000000000000000000000000000000000000000000000000000000000\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"five limbs: limb 1 below the carry\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"fffffffffffff7ffffffffffffffffffffffffffffffffffffffffffffffff7f\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"five limbs: limb 2 below the carry\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"ffffffffffffffffffffffffbfffffffffffffffffffffffffffffffffffff7f\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"five limbs: limb 3 below the carry\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"fffffffffffffffffffffffffffffffffffffffdffffffffffffffffffffff7f\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [35 x i8] } { i64 34, [35 x i8] c"five limbs: limb 4 below the carry\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"ffffffffffffffffffffffffffffffffffffffffffffffffffefffffffffff7f\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [45 x i8] } { i64 44, [45 x i8] c"five limbs: limb 1 at 2^51 carries to limb 4\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"0000000000000000000000000000000000000000000000000010000000000000\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"five limbs: 2^255 + 5 is 24\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"1800000000000000000000000000000000000000000000000000000000000000\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"RFC 7748 \C2\A75.2 first vector\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4\00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552\00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"RFC 7748 \C2\A75.2 second vector\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"4b66e9d4d1b4673c5ad22691957d6af5c11b6421e0ea01d42ca4169e7918ba0d\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"e5210f12786811d3f4b7959d0538ae2c31dbe7106fc03c3efc4cd549c715a493\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"95cbde9476e8907d7aade45cb4b873f88b595a68799fa152e6f8f7647aac7957\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"RFC 7748 \C2\A76.1 Alice's public key\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"0900000000000000000000000000000000000000000000000000000000000000\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"RFC 7748 \C2\A75.2 iterated 1,000 times\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [65 x i8] } { i64 64, [65 x i8] c"684cf59ba83309552800ef566f2f4d3c1c3887c49360e3875f2eb94d99532c51\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [40 x i8] } { i64 39, [40 x i8] c"five limbs: RFC 7748 \C2\A75.2 first vector\00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [41 x i8] } { i64 40, [41 x i8] c"five limbs: RFC 7748 \C2\A75.2 second vector\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [46 x i8] } { i64 45, [46 x i8] c"five limbs: RFC 7748 \C2\A76.1 Alice's public key\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [48 x i8] } { i64 47, [48 x i8] c"five limbs: RFC 7748 \C2\A75.2 iterated 1,000 times\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #5
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #6
declare extern_weak void @nish_panic_overflow(i32 noundef) #6
declare i64 @llvm.smin.i64(i64, i64) #0
declare i64 @llvm.smax.i64(i64, i64) #0
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #0
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #0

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

define internal noundef i64 @fieldAdd64(i64 noundef %a, i64 noundef %b) #0 {
entry:
  %0 = add i64 %a, %b
  ret i64 %0
}

define internal noundef i64 @fieldSub64(i64 noundef %a, i64 noundef %b) #0 {
entry:
  %0 = sub i64 %a, %b
  ret i64 %0
}

define internal noundef i64 @fieldMul64(i64 noundef %a, i64 noundef %b) #0 {
entry:
  %0 = mul i64 %a, %b
  ret i64 %0
}

define internal noundef i64 @fieldWidth(i32 noundef %i) #0 {
entry:
  %odd.addr = alloca i64, align 8
  %0 = and i32 %i, 1
  %1 = sext i32 %0 to i64
  store i64 %1, i64* %odd.addr, align 8
  %2 = load i64, i64* %odd.addr, align 8
  %3 = sub nsw i64 26, %2
  ret i64 %3
}

define internal noundef i64 @fieldLimbMask(i32 noundef %i) #0 {
entry:
  %0 = sext i32 1 to i64
  %1 = call i64 @fieldWidth(i32 %i)
  %2 = and i64 %1, 63
  %3 = shl i64 %0, %2
  %4 = sext i32 1 to i64
  %5 = tail call i64 @fieldSub64(i64 %3, i64 %4)
  ret i64 %5
}

define internal void @fieldCopy(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 10
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %3 to i64*
  %11 = getelementptr inbounds i64, i64* %10, i64 %9
  %12 = load i64, i64* %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %13 = bitcast i8* %1 to i64*
  %14 = getelementptr inbounds i64, i64* %13, i64 %7
  store i64 %12, i64* %14, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %15 = load i32, i32* %i.addr, align 4
  %16 = add nsw i32 %15, 1
  store i32 %16, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @fieldCarryChain(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %h) #1 {
entry:
  %i.addr = alloca i32, align 4
  %c.addr = alloca i64, align 8
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 9
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %i.addr, align 4
  %5 = sext i32 %4 to i64
  %6 = bitcast i8* %1 to i64*
  %7 = getelementptr inbounds i64, i64* %6, i64 %5
  %8 = load i64, i64* %7, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %9 = load i32, i32* %i.addr, align 4
  %10 = call i64 @fieldWidth(i32 %9)
  %11 = and i64 %10, 63
  %12 = ashr i64 %8, %11
  store i64 %12, i64* %c.addr, align 8
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %1 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %16
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i64 @fieldLimbMask(i32 %20)
  %22 = and i64 %19, %21
  %23 = bitcast i8* %1 to i64*
  %24 = getelementptr inbounds i64, i64* %23, i64 %14
  store i64 %22, i64* %24, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  %27 = sext i32 %26 to i64
  %28 = load i32, i32* %i.addr, align 4
  %29 = add nsw i32 %28, 1
  %30 = sext i32 %29 to i64
  %31 = bitcast i8* %1 to i64*
  %32 = getelementptr inbounds i64, i64* %31, i64 %30
  %33 = load i64, i64* %32, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %34 = load i64, i64* %c.addr, align 8
  %35 = call i64 @fieldAdd64(i64 %33, i64 %34)
  %36 = bitcast i8* %1 to i64*
  %37 = getelementptr inbounds i64, i64* %36, i64 %27
  store i64 %35, i64* %37, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %38 = load i32, i32* %i.addr, align 4
  %39 = add nsw i32 %38, 1
  store i32 %39, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @fieldCarry(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %h) #1 {
entry:
  %top.addr = alloca i64, align 8
  %c0.addr = alloca i64, align 8
  call void @fieldCarryChain(%struct.nish_array* %h)
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 9
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = sext i32 25 to i64
  %6 = and i64 %5, 63
  %7 = ashr i64 %4, %6
  store i64 %7, i64* %top.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to i64*
  %11 = getelementptr inbounds i64, i64* %10, i64 9
  %12 = load i64, i64* %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %13 = call i64 @fieldLimbMask(i32 9)
  %14 = and i64 %12, %13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 9
  store i64 %14, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %21 = bitcast i8* %20 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 0
  %23 = load i64, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = load i64, i64* %top.addr, align 8
  %25 = sext i32 19 to i64
  %26 = call i64 @fieldMul64(i64 %24, i64 %25)
  %27 = call i64 @fieldAdd64(i64 %23, i64 %26)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = bitcast i8* %29 to i64*
  %31 = getelementptr inbounds i64, i64* %30, i64 0
  store i64 %27, i64* %31, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = bitcast i8* %33 to i64*
  %35 = getelementptr inbounds i64, i64* %34, i64 0
  %36 = load i64, i64* %35, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = sext i32 26 to i64
  %38 = and i64 %37, 63
  %39 = ashr i64 %36, %38
  store i64 %39, i64* %c0.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %41 = load i8*, i8** %40, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = bitcast i8* %41 to i64*
  %43 = getelementptr inbounds i64, i64* %42, i64 0
  %44 = load i64, i64* %43, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %45 = call i64 @fieldLimbMask(i32 0)
  %46 = and i64 %44, %45
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to i64*
  %50 = getelementptr inbounds i64, i64* %49, i64 0
  store i64 %46, i64* %50, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %52 = load i8*, i8** %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = bitcast i8* %52 to i64*
  %54 = getelementptr inbounds i64, i64* %53, i64 1
  %55 = load i64, i64* %54, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %56 = load i64, i64* %c0.addr, align 8
  %57 = call i64 @fieldAdd64(i64 %55, i64 %56)
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %h, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = bitcast i8* %59 to i64*
  %61 = getelementptr inbounds i64, i64* %60, i64 1
  store i64 %57, i64* %61, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret void
}

define void @fieldAdd(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 10
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %3 to i64*
  %13 = getelementptr inbounds i64, i64* %12, i64 %11
  %14 = load i64, i64* %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %5 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %16
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = call i64 @fieldAdd64(i64 %14, i64 %19)
  %21 = bitcast i8* %1 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %9
  store i64 %20, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldSub(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 10
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %3 to i64*
  %13 = getelementptr inbounds i64, i64* %12, i64 %11
  %14 = load i64, i64* %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %5 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %16
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = call i64 @fieldSub64(i64 %14, i64 %19)
  %21 = bitcast i8* %1 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %9
  store i64 %20, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal void @fieldMulRow(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %wide, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %doubled, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g, i32 noundef %i) #1 {
entry:
  %j.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %fi.addr = alloca i64, align 8
  store i32 0, i32* %j.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %doubled, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %wide, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %8 = load i32, i32* %j.addr, align 4
  %9 = icmp slt i32 %8, 10
  br i1 %9, label %for.body, label %for.end

for.body:
  %10 = load i32, i32* %j.addr, align 4
  %11 = add nsw i32 %i, %10
  store i32 %11, i32* %k.addr, align 4
  %12 = load i32, i32* %j.addr, align 4
  %13 = and i32 %i, %12
  %14 = and i32 %13, 1
  %15 = icmp eq i32 %14, 1
  br i1 %15, label %cond.true, label %cond.false

cond.true:
  %16 = sext i32 %i to i64
  %17 = bitcast i8* %1 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %16
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %cond.end

cond.false:
  %20 = sext i32 %i to i64
  %21 = bitcast i8* %3 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %20
  %23 = load i64, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %cond.end

cond.end:
  %24 = phi i64 [ %19, %cond.true ], [ %23, %cond.false ]
  store i64 %24, i64* %fi.addr, align 8
  %25 = load i32, i32* %k.addr, align 4
  %26 = icmp sge i32 %25, 0
  br i1 %26, label %land.rhs, label %land.end

land.rhs:
  %27 = load i32, i32* %k.addr, align 4
  %28 = icmp slt i32 %27, 19
  br label %land.end

land.end:
  %29 = phi i1 [ false, %cond.end ], [ %28, %land.rhs ]
  br i1 %29, label %if.then, label %if.end

if.then:
  %30 = load i32, i32* %k.addr, align 4
  %31 = sext i32 %30 to i64
  %32 = load i32, i32* %k.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %5 to i64*
  %35 = getelementptr inbounds i64, i64* %34, i64 %33
  %36 = load i64, i64* %35, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = load i64, i64* %fi.addr, align 8
  %38 = load i32, i32* %j.addr, align 4
  %39 = sext i32 %38 to i64
  %40 = bitcast i8* %7 to i64*
  %41 = getelementptr inbounds i64, i64* %40, i64 %39
  %42 = load i64, i64* %41, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %43 = call i64 @fieldMul64(i64 %37, i64 %42)
  %44 = call i64 @fieldAdd64(i64 %36, i64 %43)
  %45 = bitcast i8* %5 to i64*
  %46 = getelementptr inbounds i64, i64* %45, i64 %31
  store i64 %44, i64* %46, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %47 = load i32, i32* %j.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %j.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldMul(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %doubled.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %i.addr = alloca i32, align 4
  %wide.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [19 x i64], align 8
  %h.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %k.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %doubled.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %5 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 10
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load i32, i32* %i.addr, align 4
  %13 = sext i32 %12 to i64
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %9 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load i32, i32* %i.addr, align 4
  %20 = and i32 %19, 1
  %21 = add nsw i32 %20, 1
  %22 = sext i32 %21 to i64
  %23 = call i64 @fieldMul64(i64 %18, i64 %22)
  %24 = bitcast i8* %7 to i64*
  %25 = getelementptr inbounds i64, i64* %24, i64 %13
  store i64 %23, i64* %25, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 19, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 19, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %30 = mul i64 19, 8
  %31 = bitcast [19 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %31, i8 0, i64 %30, i1 false), !alias.scope !4, !noalias !3
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %31, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %wide.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %33, %struct.nish_array* %f, %struct.nish_array* %34, %struct.nish_array* %g, i32 0)
  %35 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %35, %struct.nish_array* %f, %struct.nish_array* %36, %struct.nish_array* %g, i32 1)
  %37 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %37, %struct.nish_array* %f, %struct.nish_array* %38, %struct.nish_array* %g, i32 2)
  %39 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %39, %struct.nish_array* %f, %struct.nish_array* %40, %struct.nish_array* %g, i32 3)
  %41 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %42 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %41, %struct.nish_array* %f, %struct.nish_array* %42, %struct.nish_array* %g, i32 4)
  %43 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %44 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %43, %struct.nish_array* %f, %struct.nish_array* %44, %struct.nish_array* %g, i32 5)
  %45 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %46 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %45, %struct.nish_array* %f, %struct.nish_array* %46, %struct.nish_array* %g, i32 6)
  %47 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %48 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %47, %struct.nish_array* %f, %struct.nish_array* %48, %struct.nish_array* %g, i32 7)
  %49 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %49, %struct.nish_array* %f, %struct.nish_array* %50, %struct.nish_array* %g, i32 8)
  %51 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %doubled.addr, align 8
  call void @fieldMulRow(%struct.nish_array* %51, %struct.nish_array* %f, %struct.nish_array* %52, %struct.nish_array* %g, i32 9)
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %55 = mul i64 10, 8
  %56 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %56, i8 0, i64 %55, i1 false), !alias.scope !4, !noalias !3
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %56, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %h.addr, align 8
  store i32 0, i32* %k.addr, align 4
  %58 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %60 = load i8*, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %64 = load i32, i32* %k.addr, align 4
  %65 = icmp slt i32 %64, 9
  br i1 %65, label %for.body.1, label %for.end.1

for.body.1:
  %66 = load i32, i32* %k.addr, align 4
  %67 = sext i32 %66 to i64
  %68 = load i32, i32* %k.addr, align 4
  %69 = sext i32 %68 to i64
  %70 = bitcast i8* %63 to i64*
  %71 = getelementptr inbounds i64, i64* %70, i64 %69
  %72 = load i64, i64* %71, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %73 = load i32, i32* %k.addr, align 4
  %74 = add nsw i32 %73, 10
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %63 to i64*
  %77 = getelementptr inbounds i64, i64* %76, i64 %75
  %78 = load i64, i64* %77, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %79 = sext i32 19 to i64
  %80 = call i64 @fieldMul64(i64 %78, i64 %79)
  %81 = call i64 @fieldAdd64(i64 %72, i64 %80)
  %82 = bitcast i8* %60 to i64*
  %83 = getelementptr inbounds i64, i64* %82, i64 %67
  store i64 %81, i64* %83, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc.1

for.inc.1:
  %84 = load i32, i32* %k.addr, align 4
  %85 = add nsw i32 %84, 1
  store i32 %85, i32* %k.addr, align 4
  br label %for.cond.1

for.end.1:
  %86 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %87 = load %struct.nish_array*, %struct.nish_array** %wide.addr, align 8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = bitcast i8* %89 to i64*
  %91 = getelementptr inbounds i64, i64* %90, i64 9
  %92 = load i64, i64* %91, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %93 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %94 = load i8*, i8** %93, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %95 = bitcast i8* %94 to i64*
  %96 = getelementptr inbounds i64, i64* %95, i64 9
  store i64 %92, i64* %96, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %97 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCarry(%struct.nish_array* %97)
  %98 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCopy(%struct.nish_array* %out, %struct.nish_array* %98)
  ret void
}

define void @fieldSquare(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %f, %struct.nish_array* %f)
  ret void
}

define void @fieldSquareTimes(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  call void @fieldSquare(%struct.nish_array* %out, %struct.nish_array* %f)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  call void @fieldSquare(%struct.nish_array* %out, %struct.nish_array* %out)
  br label %for.inc

for.inc:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 1
  store i32 %3, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldMulA24(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 10
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = bitcast i8* %3 to i64*
  %11 = getelementptr inbounds i64, i64* %10, i64 %9
  %12 = load i64, i64* %11, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %13 = sext i32 121665 to i64
  %14 = call i64 @fieldMul64(i64 %12, i64 %13)
  %15 = bitcast i8* %1 to i64*
  %16 = getelementptr inbounds i64, i64* %15, i64 %7
  store i64 %14, i64* %16, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  call void @fieldCarry(%struct.nish_array* %out)
  ret void
}

define void @fieldPow250(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z11, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %z) #1 {
entry:
  %z2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %e2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %e5.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %e10.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [10 x i64], align 8
  %e50.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %z2.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 10, 8
  %8 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %e2.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 10, 8
  %13 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %e5.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 10, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 10, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 10, 8
  %18 = bitcast [10 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %e10.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 10, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 10, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 10, 8
  %23 = bitcast [10 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e50.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 10, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 10, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 10, 8
  %28 = bitcast [10 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %t.addr, align 8
  %30 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  call void @fieldSquare(%struct.nish_array* %30, %struct.nish_array* %z)
  %31 = load %struct.nish_array*, %struct.nish_array** %e2.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  call void @fieldMul(%struct.nish_array* %31, %struct.nish_array* %32, %struct.nish_array* %z)
  %33 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %33, %struct.nish_array* %34, i32 2)
  %35 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %e2.addr, align 8
  call void @fieldMul(%struct.nish_array* %z11, %struct.nish_array* %35, %struct.nish_array* %36)
  %37 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %e2.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %37, %struct.nish_array* %38, i32 2)
  %39 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %40 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %41 = load %struct.nish_array*, %struct.nish_array** %e2.addr, align 8
  call void @fieldMul(%struct.nish_array* %39, %struct.nish_array* %40, %struct.nish_array* %41)
  %42 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %43 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldSquare(%struct.nish_array* %42, %struct.nish_array* %43)
  %44 = load %struct.nish_array*, %struct.nish_array** %e5.addr, align 8
  %45 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldMul(%struct.nish_array* %44, %struct.nish_array* %45, %struct.nish_array* %z)
  %46 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %47 = load %struct.nish_array*, %struct.nish_array** %e5.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %46, %struct.nish_array* %47, i32 5)
  %48 = load %struct.nish_array*, %struct.nish_array** %e10.addr, align 8
  %49 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %e5.addr, align 8
  call void @fieldMul(%struct.nish_array* %48, %struct.nish_array* %49, %struct.nish_array* %50)
  %51 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %e10.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %51, %struct.nish_array* %52, i32 10)
  %53 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %e10.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %53, %struct.nish_array* %54)
  %55 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %55, %struct.nish_array* %out, i32 20)
  %56 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %56, %struct.nish_array* %out)
  %57 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %57, %struct.nish_array* %out, i32 10)
  %58 = load %struct.nish_array*, %struct.nish_array** %e50.addr, align 8
  %59 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %60 = load %struct.nish_array*, %struct.nish_array** %e10.addr, align 8
  call void @fieldMul(%struct.nish_array* %58, %struct.nish_array* %59, %struct.nish_array* %60)
  %61 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %62 = load %struct.nish_array*, %struct.nish_array** %e50.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %61, %struct.nish_array* %62, i32 50)
  %63 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %64 = load %struct.nish_array*, %struct.nish_array** %e50.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %63, %struct.nish_array* %64)
  %65 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %65, %struct.nish_array* %out, i32 100)
  %66 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %66, %struct.nish_array* %out)
  %67 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %67, %struct.nish_array* %out, i32 50)
  %68 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %69 = load %struct.nish_array*, %struct.nish_array** %e50.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %68, %struct.nish_array* %69)
  ret void
}

define void @fieldInvert(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %z) #1 {
entry:
  %z11.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %acc.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %z11.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 10, 8
  %8 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %acc.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 10, 8
  %13 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %t.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %acc.addr, align 8
  %16 = load %struct.nish_array*, %struct.nish_array** %z11.addr, align 8
  call void @fieldPow250(%struct.nish_array* %15, %struct.nish_array* %16, %struct.nish_array* %z)
  %17 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %acc.addr, align 8
  call void @fieldSquareTimes(%struct.nish_array* %17, %struct.nish_array* %18, i32 5)
  %19 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %20 = load %struct.nish_array*, %struct.nish_array** %z11.addr, align 8
  call void @fieldMul(%struct.nish_array* %out, %struct.nish_array* %19, %struct.nish_array* %20)
  ret void
}

define void @condSwap(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %g, i64 noundef %bit) #1 {
entry:
  %mask.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %t.addr = alloca i64, align 8
  %0 = sext i32 0 to i64
  %1 = call i64 @fieldSub64(i64 %0, i64 %bit)
  %2 = call i64 asm "", "=r,0"(i64 %1) readnone nounwind
  %3 = and i64 -1, %2
  %4 = xor i64 %2, -1
  %5 = and i64 0, %4
  %6 = or i64 %3, %5
  store i64 %6, i64* %mask.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = icmp slt i32 %11, 10
  br i1 %12, label %for.body, label %for.end

for.body:
  %13 = load i64, i64* %mask.addr, align 8
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %8 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %10 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %20
  %23 = load i64, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = xor i64 %18, %23
  %25 = and i64 %13, %24
  store i64 %25, i64* %t.addr, align 8
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = load i32, i32* %i.addr, align 4
  %29 = sext i32 %28 to i64
  %30 = bitcast i8* %8 to i64*
  %31 = getelementptr inbounds i64, i64* %30, i64 %29
  %32 = load i64, i64* %31, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %33 = load i64, i64* %t.addr, align 8
  %34 = xor i64 %32, %33
  %35 = bitcast i8* %8 to i64*
  %36 = getelementptr inbounds i64, i64* %35, i64 %27
  store i64 %34, i64* %36, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = load i32, i32* %i.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = load i32, i32* %i.addr, align 4
  %40 = sext i32 %39 to i64
  %41 = bitcast i8* %10 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 %40
  %43 = load i64, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %44 = load i64, i64* %t.addr, align 8
  %45 = xor i64 %43, %44
  %46 = bitcast i8* %10 to i64*
  %47 = getelementptr inbounds i64, i64* %46, i64 %38
  store i64 %45, i64* %47, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldDecodeInto(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #1 {
entry:
  %acc.addr = alloca i64, align 8
  %bits.addr = alloca i64, align 8
  %limb.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %b.addr = alloca i64, align 8
  %width.addr = alloca i64, align 8
  store i64 0, i64* %acc.addr, align 8
  store i64 0, i64* %bits.addr, align 8
  store i32 0, i32* %limb.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 32
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = bitcast i8* %1 to i8*
  %9 = getelementptr inbounds i8, i8* %8, i64 %7
  %10 = load i8, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = zext i8 %10 to i64
  store i64 %11, i64* %b.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = icmp eq i32 %12, 31
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load i64, i64* %b.addr, align 8
  %15 = sext i32 127 to i64
  %16 = and i64 %14, %15
  store i64 %16, i64* %b.addr, align 8
  br label %if.end

if.end:
  %17 = load i64, i64* %acc.addr, align 8
  %18 = load i64, i64* %b.addr, align 8
  %19 = load i64, i64* %bits.addr, align 8
  %20 = and i64 %19, 63
  %21 = shl i64 %18, %20
  %22 = or i64 %17, %21
  store i64 %22, i64* %acc.addr, align 8
  %23 = load i64, i64* %bits.addr, align 8
  %24 = sext i32 63 to i64
  %25 = and i64 %23, %24
  %26 = sext i32 8 to i64
  %27 = add nsw i64 %25, %26
  store i64 %27, i64* %bits.addr, align 8
  %28 = load i32, i32* %limb.addr, align 4
  %29 = icmp sge i32 %28, 0
  br i1 %29, label %land.rhs, label %land.end

land.rhs:
  %30 = load i32, i32* %limb.addr, align 4
  %31 = icmp slt i32 %30, 10
  br label %land.end

land.end:
  %32 = phi i1 [ false, %if.end ], [ %31, %land.rhs ]
  br i1 %32, label %if.then.1, label %if.end.1

if.then.1:
  %33 = load i32, i32* %limb.addr, align 4
  %34 = call i64 @fieldWidth(i32 %33)
  store i64 %34, i64* %width.addr, align 8
  %35 = load i64, i64* %bits.addr, align 8
  %36 = load i64, i64* %width.addr, align 8
  %37 = icmp sge i64 %35, %36
  br i1 %37, label %if.then.2, label %if.end.2

if.then.2:
  %38 = load i32, i32* %limb.addr, align 4
  %39 = sext i32 %38 to i64
  %40 = load i64, i64* %acc.addr, align 8
  %41 = load i32, i32* %limb.addr, align 4
  %42 = call i64 @fieldLimbMask(i32 %41)
  %43 = and i64 %40, %42
  %44 = bitcast i8* %3 to i64*
  %45 = getelementptr inbounds i64, i64* %44, i64 %39
  store i64 %43, i64* %45, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %46 = load i64, i64* %acc.addr, align 8
  %47 = load i64, i64* %width.addr, align 8
  %48 = and i64 %47, 63
  %49 = ashr i64 %46, %48
  store i64 %49, i64* %acc.addr, align 8
  %50 = load i64, i64* %bits.addr, align 8
  %51 = sext i32 63 to i64
  %52 = and i64 %50, %51
  %53 = load i64, i64* %width.addr, align 8
  %54 = sext i32 31 to i64
  %55 = and i64 %53, %54
  %56 = sub nsw i64 %52, %55
  store i64 %56, i64* %bits.addr, align 8
  %57 = load i32, i32* %limb.addr, align 4
  %58 = add nsw i32 %57, 1
  store i32 %58, i32* %limb.addr, align 4
  br label %if.end.2

if.end.2:
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %59 = load i32, i32* %i.addr, align 4
  %60 = add nsw i32 %59, 1
  store i32 %60, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @fieldDecode(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #1 {
entry:
  %f.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 10, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 10, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = mul i64 10, 8
  %5 = call i8* @nish_alloc_struct(i64 %4)
  call void @llvm.memset.p0i8.i64(i8* align 8 %5, i8 0, i64 %4, i1 false), !alias.scope !4, !noalias !3
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %1, %struct.nish_array** %f.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  call void @fieldDecodeInto(%struct.nish_array* %7, %struct.nish_array* %bytes)
  %8 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  ret %struct.nish_array* %8
}

define void @fieldEncodeInto(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #2 {
entry:
  %h.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %q.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %acc.addr = alloca i64, align 8
  %bits.addr = alloca i64, align 8
  %at.addr = alloca i32, align 4
  %i.addr.1 = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %h.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCopy(%struct.nish_array* %5, %struct.nish_array* %f)
  %6 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCarry(%struct.nish_array* %6)
  %7 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCarry(%struct.nish_array* %7)
  %8 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = bitcast i8* %10 to i64*
  %12 = getelementptr inbounds i64, i64* %11, i64 0
  %13 = load i64, i64* %12, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %14 = sext i32 19 to i64
  %15 = call i64 @fieldAdd64(i64 %13, i64 %14)
  %16 = sext i32 26 to i64
  %17 = and i64 %16, 63
  %18 = ashr i64 %15, %17
  store i64 %18, i64* %q.addr, align 8
  store i32 1, i32* %i.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = icmp slt i32 %22, 10
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = bitcast i8* %21 to i64*
  %27 = getelementptr inbounds i64, i64* %26, i64 %25
  %28 = load i64, i64* %27, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = load i64, i64* %q.addr, align 8
  %30 = call i64 @fieldAdd64(i64 %28, i64 %29)
  %31 = load i32, i32* %i.addr, align 4
  %32 = call i64 @fieldWidth(i32 %31)
  %33 = and i64 %32, 63
  %34 = ashr i64 %30, %33
  store i64 %34, i64* %q.addr, align 8
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %38 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = bitcast i8* %40 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 0
  %43 = load i64, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %44 = load i64, i64* %q.addr, align 8
  %45 = sext i32 19 to i64
  %46 = call i64 @fieldMul64(i64 %44, i64 %45)
  %47 = call i64 @fieldAdd64(i64 %43, i64 %46)
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = bitcast i8* %49 to i64*
  %51 = getelementptr inbounds i64, i64* %50, i64 0
  store i64 %47, i64* %51, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %52 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldCarryChain(%struct.nish_array* %52)
  %53 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = bitcast i8* %56 to i64*
  %58 = getelementptr inbounds i64, i64* %57, i64 9
  %59 = load i64, i64* %58, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %60 = call i64 @fieldLimbMask(i32 9)
  %61 = and i64 %59, %60
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %53, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = bitcast i8* %63 to i64*
  %65 = getelementptr inbounds i64, i64* %64, i64 9
  store i64 %61, i64* %65, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i64 0, i64* %acc.addr, align 8
  store i64 0, i64* %bits.addr, align 8
  store i32 0, i32* %at.addr, align 4
  store i32 0, i32* %i.addr.1, align 4
  %66 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %66, i64 0, i32 2
  %68 = load i8*, i8** %67, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %70 = load i8*, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %71 = load i32, i32* %i.addr.1, align 4
  %72 = icmp slt i32 %71, 10
  br i1 %72, label %for.body.1, label %for.end.1

for.body.1:
  %73 = load i64, i64* %acc.addr, align 8
  %74 = load i32, i32* %i.addr.1, align 4
  %75 = sext i32 %74 to i64
  %76 = bitcast i8* %68 to i64*
  %77 = getelementptr inbounds i64, i64* %76, i64 %75
  %78 = load i64, i64* %77, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %79 = load i64, i64* %bits.addr, align 8
  %80 = and i64 %79, 63
  %81 = shl i64 %78, %80
  %82 = or i64 %73, %81
  store i64 %82, i64* %acc.addr, align 8
  %83 = load i64, i64* %bits.addr, align 8
  %84 = sext i32 63 to i64
  %85 = and i64 %83, %84
  %86 = load i32, i32* %i.addr.1, align 4
  %87 = call i64 @fieldWidth(i32 %86)
  %88 = sext i32 31 to i64
  %89 = and i64 %87, %88
  %90 = add nsw i64 %85, %89
  store i64 %90, i64* %bits.addr, align 8
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %92 = load i8*, i8** %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond

while.cond:
  %93 = load i64, i64* %bits.addr, align 8
  %94 = sext i32 8 to i64
  %95 = icmp sge i64 %93, %94
  br i1 %95, label %land.rhs.1, label %land.end.1

land.rhs.1:
  %96 = load i32, i32* %at.addr, align 4
  %97 = icmp sge i32 %96, 0
  br label %land.end.1

land.end.1:
  %98 = phi i1 [ false, %while.cond ], [ %97, %land.rhs.1 ]
  br i1 %98, label %land.rhs, label %land.end

land.rhs:
  %99 = load i32, i32* %at.addr, align 4
  %100 = icmp slt i32 %99, 32
  br label %land.end

land.end:
  %101 = phi i1 [ false, %land.end.1 ], [ %100, %land.rhs ]
  br i1 %101, label %while.body, label %while.end

while.body:
  %102 = load i32, i32* %at.addr, align 4
  %103 = sext i32 %102 to i64
  %104 = load i64, i64* %acc.addr, align 8
  %105 = sext i32 255 to i64
  %106 = and i64 %104, %105
  %107 = trunc i64 %106 to i8
  %108 = bitcast i8* %92 to i8*
  %109 = getelementptr inbounds i8, i8* %108, i64 %103
  store i8 %107, i8* %109, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %110 = load i64, i64* %acc.addr, align 8
  %111 = sext i32 8 to i64
  %112 = and i64 %111, 63
  %113 = ashr i64 %110, %112
  store i64 %113, i64* %acc.addr, align 8
  %114 = load i64, i64* %bits.addr, align 8
  %115 = sext i32 63 to i64
  %116 = and i64 %114, %115
  %117 = sext i32 8 to i64
  %118 = sub nsw i64 %116, %117
  store i64 %118, i64* %bits.addr, align 8
  %119 = load i32, i32* %at.addr, align 4
  %120 = add nsw i32 %119, 1
  store i32 %120, i32* %at.addr, align 4
  br label %while.cond

while.end:
  br label %for.inc.1

for.inc.1:
  %121 = load i32, i32* %i.addr.1, align 4
  %122 = add nsw i32 %121, 1
  store i32 %122, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %123 = load i32, i32* %at.addr, align 4
  %124 = icmp sge i32 %123, 0
  br i1 %124, label %land.rhs.2, label %land.end.2

land.rhs.2:
  %125 = load i32, i32* %at.addr, align 4
  %126 = icmp slt i32 %125, 32
  br label %land.end.2

land.end.2:
  %127 = phi i1 [ false, %for.end.1 ], [ %126, %land.rhs.2 ]
  br i1 %127, label %if.then, label %if.end

if.then:
  %128 = load i32, i32* %at.addr, align 4
  %129 = sext i32 %128 to i64
  %130 = load i64, i64* %acc.addr, align 8
  %131 = sext i32 255 to i64
  %132 = and i64 %130, %131
  %133 = trunc i64 %132 to i8
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %135 = load i8*, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %136 = bitcast i8* %135 to i8*
  %137 = getelementptr inbounds i8, i8* %136, i64 %129
  store i8 %133, i8* %137, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @fieldEncode(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #2 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 32, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 32, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 32)
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  call void @fieldEncodeInto(%struct.nish_array* %6, %struct.nish_array* %f)
  %7 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %7
}

define internal void @ladderStep(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, i64 noundef %swap, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %aa, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %bb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %c, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %da, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  call void @condSwap(%struct.nish_array* %x2, %struct.nish_array* %x3, i64 %swap)
  call void @condSwap(%struct.nish_array* %z2, %struct.nish_array* %z3, i64 %swap)
  call void @fieldAdd(%struct.nish_array* %a, %struct.nish_array* %x2, %struct.nish_array* %z2)
  call void @fieldSquare(%struct.nish_array* %aa, %struct.nish_array* %a)
  call void @fieldSub(%struct.nish_array* %b, %struct.nish_array* %x2, %struct.nish_array* %z2)
  call void @fieldSquare(%struct.nish_array* %bb, %struct.nish_array* %b)
  call void @fieldSub(%struct.nish_array* %e, %struct.nish_array* %aa, %struct.nish_array* %bb)
  call void @fieldAdd(%struct.nish_array* %c, %struct.nish_array* %x3, %struct.nish_array* %z3)
  call void @fieldSub(%struct.nish_array* %d, %struct.nish_array* %x3, %struct.nish_array* %z3)
  call void @fieldMul(%struct.nish_array* %da, %struct.nish_array* %d, %struct.nish_array* %a)
  call void @fieldMul(%struct.nish_array* %cb, %struct.nish_array* %c, %struct.nish_array* %b)
  call void @fieldAdd(%struct.nish_array* %t, %struct.nish_array* %da, %struct.nish_array* %cb)
  call void @fieldSquare(%struct.nish_array* %x3, %struct.nish_array* %t)
  call void @fieldSub(%struct.nish_array* %t, %struct.nish_array* %da, %struct.nish_array* %cb)
  call void @fieldSquare(%struct.nish_array* %t, %struct.nish_array* %t)
  call void @fieldMul(%struct.nish_array* %z3, %struct.nish_array* %u, %struct.nish_array* %t)
  call void @fieldMul(%struct.nish_array* %x2, %struct.nish_array* %aa, %struct.nish_array* %bb)
  call void @fieldMulA24(%struct.nish_array* %t, %struct.nish_array* %e)
  call void @fieldAdd(%struct.nish_array* %t, %struct.nish_array* %aa, %struct.nish_array* %t)
  call void @fieldMul(%struct.nish_array* %z2, %struct.nish_array* %e, %struct.nish_array* %t)
  ret void
}

define internal void @ladderLoop(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %k, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %aa, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %bb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %c, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %da, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  %swap.addr = alloca i64, align 8
  %byte.addr = alloca i32, align 4
  %shift.addr = alloca i32, align 4
  %bit.addr = alloca i64, align 8
  store i64 0, i64* %swap.addr, align 8
  store i32 31, i32* %byte.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %2 = load i32, i32* %byte.addr, align 4
  %3 = icmp sge i32 %2, 0
  br i1 %3, label %for.body, label %for.end

for.body:
  store i32 7, i32* %shift.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %6 = load i32, i32* %shift.addr, align 4
  %7 = icmp sge i32 %6, 0
  br i1 %7, label %for.body.1, label %for.end.1

for.body.1:
  %8 = load i32, i32* %byte.addr, align 4
  %9 = icmp eq i32 %8, 31
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %shift.addr, align 4
  %11 = icmp eq i32 %10, 7
  br label %land.end

land.end:
  %12 = phi i1 [ false, %for.body.1 ], [ %11, %land.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  br label %for.inc.1

if.end:
  %13 = load i32, i32* %byte.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %5 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %18 = load i32, i32* %shift.addr, align 4
  %19 = trunc i32 %18 to i8
  %20 = and i8 %19, 7
  %21 = lshr i8 %17, %20
  %22 = zext i8 %21 to i64
  %23 = sext i32 1 to i64
  %24 = and i64 %22, %23
  store i64 %24, i64* %bit.addr, align 8
  %25 = load i64, i64* %swap.addr, align 8
  %26 = load i64, i64* %bit.addr, align 8
  %27 = xor i64 %25, %26
  store i64 %27, i64* %swap.addr, align 8
  %28 = load i64, i64* %swap.addr, align 8
  call void @ladderStep(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, i64 %28, %struct.nish_array* %a, %struct.nish_array* %aa, %struct.nish_array* %b, %struct.nish_array* %bb, %struct.nish_array* %e, %struct.nish_array* %c, %struct.nish_array* %d, %struct.nish_array* %da, %struct.nish_array* %cb, %struct.nish_array* %t)
  %29 = load i64, i64* %bit.addr, align 8
  store i64 %29, i64* %swap.addr, align 8
  br label %for.inc.1

for.inc.1:
  %30 = load i32, i32* %shift.addr, align 4
  %31 = sub nsw i32 %30, 1
  store i32 %31, i32* %shift.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %32 = load i32, i32* %byte.addr, align 4
  %33 = sub nsw i32 %32, 1
  store i32 %33, i32* %byte.addr, align 4
  br label %for.cond

for.end:
  %34 = load i64, i64* %swap.addr, align 8
  call void @condSwap(%struct.nish_array* %x2, %struct.nish_array* %x3, i64 %34)
  %35 = load i64, i64* %swap.addr, align 8
  call void @condSwap(%struct.nish_array* %z2, %struct.nish_array* %z3, i64 %35)
  ret void
}

define internal void @fieldFold51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, i64 noundef %r0, i64 noundef %r1, i64 noundef %r2, i64 noundef %r3, i64 noundef %r4) #1 {
entry:
  %s1.addr = alloca i64, align 8
  %s2.addr = alloca i64, align 8
  %s3.addr = alloca i64, align 8
  %s4.addr = alloca i64, align 8
  %s0.addr = alloca i64, align 8
  %0 = lshr i64 %r0, 51
  %1 = add i64 %r1, %0
  store i64 %1, i64* %s1.addr, align 8
  %2 = load i64, i64* %s1.addr, align 8
  %3 = lshr i64 %2, 51
  %4 = add i64 %r2, %3
  store i64 %4, i64* %s2.addr, align 8
  %5 = load i64, i64* %s2.addr, align 8
  %6 = lshr i64 %5, 51
  %7 = add i64 %r3, %6
  store i64 %7, i64* %s3.addr, align 8
  %8 = load i64, i64* %s3.addr, align 8
  %9 = lshr i64 %8, 51
  %10 = add i64 %r4, %9
  store i64 %10, i64* %s4.addr, align 8
  %11 = and i64 %r0, 2251799813685247
  %12 = load i64, i64* %s4.addr, align 8
  %13 = lshr i64 %12, 51
  %14 = mul i64 %13, 19
  %15 = add i64 %11, %14
  store i64 %15, i64* %s0.addr, align 8
  %16 = load i64, i64* %s0.addr, align 8
  %17 = and i64 %16, 2251799813685247
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = bitcast i8* %19 to i64*
  %21 = getelementptr inbounds i64, i64* %20, i64 0
  store i64 %17, i64* %21, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %22 = load i64, i64* %s1.addr, align 8
  %23 = and i64 %22, 2251799813685247
  %24 = load i64, i64* %s0.addr, align 8
  %25 = lshr i64 %24, 51
  %26 = add i64 %23, %25
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = bitcast i8* %28 to i64*
  %30 = getelementptr inbounds i64, i64* %29, i64 1
  store i64 %26, i64* %30, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %31 = load i64, i64* %s2.addr, align 8
  %32 = and i64 %31, 2251799813685247
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %34 = load i8*, i8** %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = bitcast i8* %34 to i64*
  %36 = getelementptr inbounds i64, i64* %35, i64 2
  store i64 %32, i64* %36, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = load i64, i64* %s3.addr, align 8
  %38 = and i64 %37, 2251799813685247
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = bitcast i8* %40 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 3
  store i64 %38, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %43 = load i64, i64* %s4.addr, align 8
  %44 = and i64 %43, 2251799813685247
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = bitcast i8* %46 to i64*
  %48 = getelementptr inbounds i64, i64* %47, i64 4
  store i64 %44, i64* %48, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret void
}

define void @fieldMul51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %a0.addr = alloca i64, align 8
  %a1.addr = alloca i64, align 8
  %a2.addr = alloca i64, align 8
  %a3.addr = alloca i64, align 8
  %a4.addr = alloca i64, align 8
  %b0.addr = alloca i64, align 8
  %b1.addr = alloca i64, align 8
  %b2.addr = alloca i64, align 8
  %b3.addr = alloca i64, align 8
  %b4.addr = alloca i64, align 8
  %w1.addr = alloca i64, align 8
  %w2.addr = alloca i64, align 8
  %w3.addr = alloca i64, align 8
  %w4.addr = alloca i64, align 8
  %h0.addr = alloca i64, align 8
  %l0.addr = alloca i64, align 8
  %h1.addr = alloca i64, align 8
  %l1.addr = alloca i64, align 8
  %h2.addr = alloca i64, align 8
  %l2.addr = alloca i64, align 8
  %h3.addr = alloca i64, align 8
  %l3.addr = alloca i64, align 8
  %h4.addr = alloca i64, align 8
  %l4.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 0
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = shl i64 %4, 7
  store i64 %5, i64* %a0.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 1
  %10 = load i64, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = shl i64 %10, 7
  store i64 %11, i64* %a1.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i64*
  %15 = getelementptr inbounds i64, i64* %14, i64 2
  %16 = load i64, i64* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = shl i64 %16, 7
  store i64 %17, i64* %a2.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = bitcast i8* %19 to i64*
  %21 = getelementptr inbounds i64, i64* %20, i64 3
  %22 = load i64, i64* %21, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %23 = shl i64 %22, 7
  store i64 %23, i64* %a3.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i64*
  %27 = getelementptr inbounds i64, i64* %26, i64 4
  %28 = load i64, i64* %27, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = shl i64 %28, 7
  store i64 %29, i64* %a4.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %31 = load i8*, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = bitcast i8* %31 to i64*
  %33 = getelementptr inbounds i64, i64* %32, i64 0
  %34 = load i64, i64* %33, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %35 = shl i64 %34, 6
  store i64 %35, i64* %b0.addr, align 8
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = bitcast i8* %37 to i64*
  %39 = getelementptr inbounds i64, i64* %38, i64 1
  %40 = load i64, i64* %39, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %41 = shl i64 %40, 6
  store i64 %41, i64* %b1.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %44 = bitcast i8* %43 to i64*
  %45 = getelementptr inbounds i64, i64* %44, i64 2
  %46 = load i64, i64* %45, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %47 = shl i64 %46, 6
  store i64 %47, i64* %b2.addr, align 8
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = bitcast i8* %49 to i64*
  %51 = getelementptr inbounds i64, i64* %50, i64 3
  %52 = load i64, i64* %51, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %53 = shl i64 %52, 6
  store i64 %53, i64* %b3.addr, align 8
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %56 = bitcast i8* %55 to i64*
  %57 = getelementptr inbounds i64, i64* %56, i64 4
  %58 = load i64, i64* %57, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %59 = shl i64 %58, 6
  store i64 %59, i64* %b4.addr, align 8
  %60 = load i64, i64* %b1.addr, align 8
  %61 = mul i64 %60, 19
  store i64 %61, i64* %w1.addr, align 8
  %62 = load i64, i64* %b2.addr, align 8
  %63 = mul i64 %62, 19
  store i64 %63, i64* %w2.addr, align 8
  %64 = load i64, i64* %b3.addr, align 8
  %65 = mul i64 %64, 19
  store i64 %65, i64* %w3.addr, align 8
  %66 = load i64, i64* %b4.addr, align 8
  %67 = mul i64 %66, 19
  store i64 %67, i64* %w4.addr, align 8
  %68 = load i64, i64* %a0.addr, align 8
  %69 = load i64, i64* %b0.addr, align 8
  %70 = zext i64 %68 to i128
  %71 = zext i64 %69 to i128
  %72 = mul i128 %70, %71
  %73 = lshr i128 %72, 64
  %74 = trunc i128 %73 to i64
  %75 = load i64, i64* %a1.addr, align 8
  %76 = load i64, i64* %w4.addr, align 8
  %77 = zext i64 %75 to i128
  %78 = zext i64 %76 to i128
  %79 = mul i128 %77, %78
  %80 = lshr i128 %79, 64
  %81 = trunc i128 %80 to i64
  %82 = add i64 %74, %81
  %83 = load i64, i64* %a2.addr, align 8
  %84 = load i64, i64* %w3.addr, align 8
  %85 = zext i64 %83 to i128
  %86 = zext i64 %84 to i128
  %87 = mul i128 %85, %86
  %88 = lshr i128 %87, 64
  %89 = trunc i128 %88 to i64
  %90 = add i64 %82, %89
  %91 = load i64, i64* %a3.addr, align 8
  %92 = load i64, i64* %w2.addr, align 8
  %93 = zext i64 %91 to i128
  %94 = zext i64 %92 to i128
  %95 = mul i128 %93, %94
  %96 = lshr i128 %95, 64
  %97 = trunc i128 %96 to i64
  %98 = add i64 %90, %97
  %99 = load i64, i64* %a4.addr, align 8
  %100 = load i64, i64* %w1.addr, align 8
  %101 = zext i64 %99 to i128
  %102 = zext i64 %100 to i128
  %103 = mul i128 %101, %102
  %104 = lshr i128 %103, 64
  %105 = trunc i128 %104 to i64
  %106 = add i64 %98, %105
  store i64 %106, i64* %h0.addr, align 8
  %107 = load i64, i64* %a0.addr, align 8
  %108 = load i64, i64* %b0.addr, align 8
  %109 = mul i64 %107, %108
  %110 = lshr i64 %109, 13
  %111 = load i64, i64* %a1.addr, align 8
  %112 = load i64, i64* %w4.addr, align 8
  %113 = mul i64 %111, %112
  %114 = lshr i64 %113, 13
  %115 = add i64 %110, %114
  %116 = load i64, i64* %a2.addr, align 8
  %117 = load i64, i64* %w3.addr, align 8
  %118 = mul i64 %116, %117
  %119 = lshr i64 %118, 13
  %120 = add i64 %115, %119
  %121 = load i64, i64* %a3.addr, align 8
  %122 = load i64, i64* %w2.addr, align 8
  %123 = mul i64 %121, %122
  %124 = lshr i64 %123, 13
  %125 = add i64 %120, %124
  %126 = load i64, i64* %a4.addr, align 8
  %127 = load i64, i64* %w1.addr, align 8
  %128 = mul i64 %126, %127
  %129 = lshr i64 %128, 13
  %130 = add i64 %125, %129
  store i64 %130, i64* %l0.addr, align 8
  %131 = load i64, i64* %a0.addr, align 8
  %132 = load i64, i64* %b1.addr, align 8
  %133 = zext i64 %131 to i128
  %134 = zext i64 %132 to i128
  %135 = mul i128 %133, %134
  %136 = lshr i128 %135, 64
  %137 = trunc i128 %136 to i64
  %138 = load i64, i64* %a1.addr, align 8
  %139 = load i64, i64* %b0.addr, align 8
  %140 = zext i64 %138 to i128
  %141 = zext i64 %139 to i128
  %142 = mul i128 %140, %141
  %143 = lshr i128 %142, 64
  %144 = trunc i128 %143 to i64
  %145 = add i64 %137, %144
  %146 = load i64, i64* %a2.addr, align 8
  %147 = load i64, i64* %w4.addr, align 8
  %148 = zext i64 %146 to i128
  %149 = zext i64 %147 to i128
  %150 = mul i128 %148, %149
  %151 = lshr i128 %150, 64
  %152 = trunc i128 %151 to i64
  %153 = add i64 %145, %152
  %154 = load i64, i64* %a3.addr, align 8
  %155 = load i64, i64* %w3.addr, align 8
  %156 = zext i64 %154 to i128
  %157 = zext i64 %155 to i128
  %158 = mul i128 %156, %157
  %159 = lshr i128 %158, 64
  %160 = trunc i128 %159 to i64
  %161 = add i64 %153, %160
  %162 = load i64, i64* %a4.addr, align 8
  %163 = load i64, i64* %w2.addr, align 8
  %164 = zext i64 %162 to i128
  %165 = zext i64 %163 to i128
  %166 = mul i128 %164, %165
  %167 = lshr i128 %166, 64
  %168 = trunc i128 %167 to i64
  %169 = add i64 %161, %168
  store i64 %169, i64* %h1.addr, align 8
  %170 = load i64, i64* %a0.addr, align 8
  %171 = load i64, i64* %b1.addr, align 8
  %172 = mul i64 %170, %171
  %173 = lshr i64 %172, 13
  %174 = load i64, i64* %a1.addr, align 8
  %175 = load i64, i64* %b0.addr, align 8
  %176 = mul i64 %174, %175
  %177 = lshr i64 %176, 13
  %178 = add i64 %173, %177
  %179 = load i64, i64* %a2.addr, align 8
  %180 = load i64, i64* %w4.addr, align 8
  %181 = mul i64 %179, %180
  %182 = lshr i64 %181, 13
  %183 = add i64 %178, %182
  %184 = load i64, i64* %a3.addr, align 8
  %185 = load i64, i64* %w3.addr, align 8
  %186 = mul i64 %184, %185
  %187 = lshr i64 %186, 13
  %188 = add i64 %183, %187
  %189 = load i64, i64* %a4.addr, align 8
  %190 = load i64, i64* %w2.addr, align 8
  %191 = mul i64 %189, %190
  %192 = lshr i64 %191, 13
  %193 = add i64 %188, %192
  store i64 %193, i64* %l1.addr, align 8
  %194 = load i64, i64* %a0.addr, align 8
  %195 = load i64, i64* %b2.addr, align 8
  %196 = zext i64 %194 to i128
  %197 = zext i64 %195 to i128
  %198 = mul i128 %196, %197
  %199 = lshr i128 %198, 64
  %200 = trunc i128 %199 to i64
  %201 = load i64, i64* %a1.addr, align 8
  %202 = load i64, i64* %b1.addr, align 8
  %203 = zext i64 %201 to i128
  %204 = zext i64 %202 to i128
  %205 = mul i128 %203, %204
  %206 = lshr i128 %205, 64
  %207 = trunc i128 %206 to i64
  %208 = add i64 %200, %207
  %209 = load i64, i64* %a2.addr, align 8
  %210 = load i64, i64* %b0.addr, align 8
  %211 = zext i64 %209 to i128
  %212 = zext i64 %210 to i128
  %213 = mul i128 %211, %212
  %214 = lshr i128 %213, 64
  %215 = trunc i128 %214 to i64
  %216 = add i64 %208, %215
  %217 = load i64, i64* %a3.addr, align 8
  %218 = load i64, i64* %w4.addr, align 8
  %219 = zext i64 %217 to i128
  %220 = zext i64 %218 to i128
  %221 = mul i128 %219, %220
  %222 = lshr i128 %221, 64
  %223 = trunc i128 %222 to i64
  %224 = add i64 %216, %223
  %225 = load i64, i64* %a4.addr, align 8
  %226 = load i64, i64* %w3.addr, align 8
  %227 = zext i64 %225 to i128
  %228 = zext i64 %226 to i128
  %229 = mul i128 %227, %228
  %230 = lshr i128 %229, 64
  %231 = trunc i128 %230 to i64
  %232 = add i64 %224, %231
  store i64 %232, i64* %h2.addr, align 8
  %233 = load i64, i64* %a0.addr, align 8
  %234 = load i64, i64* %b2.addr, align 8
  %235 = mul i64 %233, %234
  %236 = lshr i64 %235, 13
  %237 = load i64, i64* %a1.addr, align 8
  %238 = load i64, i64* %b1.addr, align 8
  %239 = mul i64 %237, %238
  %240 = lshr i64 %239, 13
  %241 = add i64 %236, %240
  %242 = load i64, i64* %a2.addr, align 8
  %243 = load i64, i64* %b0.addr, align 8
  %244 = mul i64 %242, %243
  %245 = lshr i64 %244, 13
  %246 = add i64 %241, %245
  %247 = load i64, i64* %a3.addr, align 8
  %248 = load i64, i64* %w4.addr, align 8
  %249 = mul i64 %247, %248
  %250 = lshr i64 %249, 13
  %251 = add i64 %246, %250
  %252 = load i64, i64* %a4.addr, align 8
  %253 = load i64, i64* %w3.addr, align 8
  %254 = mul i64 %252, %253
  %255 = lshr i64 %254, 13
  %256 = add i64 %251, %255
  store i64 %256, i64* %l2.addr, align 8
  %257 = load i64, i64* %a0.addr, align 8
  %258 = load i64, i64* %b3.addr, align 8
  %259 = zext i64 %257 to i128
  %260 = zext i64 %258 to i128
  %261 = mul i128 %259, %260
  %262 = lshr i128 %261, 64
  %263 = trunc i128 %262 to i64
  %264 = load i64, i64* %a1.addr, align 8
  %265 = load i64, i64* %b2.addr, align 8
  %266 = zext i64 %264 to i128
  %267 = zext i64 %265 to i128
  %268 = mul i128 %266, %267
  %269 = lshr i128 %268, 64
  %270 = trunc i128 %269 to i64
  %271 = add i64 %263, %270
  %272 = load i64, i64* %a2.addr, align 8
  %273 = load i64, i64* %b1.addr, align 8
  %274 = zext i64 %272 to i128
  %275 = zext i64 %273 to i128
  %276 = mul i128 %274, %275
  %277 = lshr i128 %276, 64
  %278 = trunc i128 %277 to i64
  %279 = add i64 %271, %278
  %280 = load i64, i64* %a3.addr, align 8
  %281 = load i64, i64* %b0.addr, align 8
  %282 = zext i64 %280 to i128
  %283 = zext i64 %281 to i128
  %284 = mul i128 %282, %283
  %285 = lshr i128 %284, 64
  %286 = trunc i128 %285 to i64
  %287 = add i64 %279, %286
  %288 = load i64, i64* %a4.addr, align 8
  %289 = load i64, i64* %w4.addr, align 8
  %290 = zext i64 %288 to i128
  %291 = zext i64 %289 to i128
  %292 = mul i128 %290, %291
  %293 = lshr i128 %292, 64
  %294 = trunc i128 %293 to i64
  %295 = add i64 %287, %294
  store i64 %295, i64* %h3.addr, align 8
  %296 = load i64, i64* %a0.addr, align 8
  %297 = load i64, i64* %b3.addr, align 8
  %298 = mul i64 %296, %297
  %299 = lshr i64 %298, 13
  %300 = load i64, i64* %a1.addr, align 8
  %301 = load i64, i64* %b2.addr, align 8
  %302 = mul i64 %300, %301
  %303 = lshr i64 %302, 13
  %304 = add i64 %299, %303
  %305 = load i64, i64* %a2.addr, align 8
  %306 = load i64, i64* %b1.addr, align 8
  %307 = mul i64 %305, %306
  %308 = lshr i64 %307, 13
  %309 = add i64 %304, %308
  %310 = load i64, i64* %a3.addr, align 8
  %311 = load i64, i64* %b0.addr, align 8
  %312 = mul i64 %310, %311
  %313 = lshr i64 %312, 13
  %314 = add i64 %309, %313
  %315 = load i64, i64* %a4.addr, align 8
  %316 = load i64, i64* %w4.addr, align 8
  %317 = mul i64 %315, %316
  %318 = lshr i64 %317, 13
  %319 = add i64 %314, %318
  store i64 %319, i64* %l3.addr, align 8
  %320 = load i64, i64* %a0.addr, align 8
  %321 = load i64, i64* %b4.addr, align 8
  %322 = zext i64 %320 to i128
  %323 = zext i64 %321 to i128
  %324 = mul i128 %322, %323
  %325 = lshr i128 %324, 64
  %326 = trunc i128 %325 to i64
  %327 = load i64, i64* %a1.addr, align 8
  %328 = load i64, i64* %b3.addr, align 8
  %329 = zext i64 %327 to i128
  %330 = zext i64 %328 to i128
  %331 = mul i128 %329, %330
  %332 = lshr i128 %331, 64
  %333 = trunc i128 %332 to i64
  %334 = add i64 %326, %333
  %335 = load i64, i64* %a2.addr, align 8
  %336 = load i64, i64* %b2.addr, align 8
  %337 = zext i64 %335 to i128
  %338 = zext i64 %336 to i128
  %339 = mul i128 %337, %338
  %340 = lshr i128 %339, 64
  %341 = trunc i128 %340 to i64
  %342 = add i64 %334, %341
  %343 = load i64, i64* %a3.addr, align 8
  %344 = load i64, i64* %b1.addr, align 8
  %345 = zext i64 %343 to i128
  %346 = zext i64 %344 to i128
  %347 = mul i128 %345, %346
  %348 = lshr i128 %347, 64
  %349 = trunc i128 %348 to i64
  %350 = add i64 %342, %349
  %351 = load i64, i64* %a4.addr, align 8
  %352 = load i64, i64* %b0.addr, align 8
  %353 = zext i64 %351 to i128
  %354 = zext i64 %352 to i128
  %355 = mul i128 %353, %354
  %356 = lshr i128 %355, 64
  %357 = trunc i128 %356 to i64
  %358 = add i64 %350, %357
  store i64 %358, i64* %h4.addr, align 8
  %359 = load i64, i64* %a0.addr, align 8
  %360 = load i64, i64* %b4.addr, align 8
  %361 = mul i64 %359, %360
  %362 = lshr i64 %361, 13
  %363 = load i64, i64* %a1.addr, align 8
  %364 = load i64, i64* %b3.addr, align 8
  %365 = mul i64 %363, %364
  %366 = lshr i64 %365, 13
  %367 = add i64 %362, %366
  %368 = load i64, i64* %a2.addr, align 8
  %369 = load i64, i64* %b2.addr, align 8
  %370 = mul i64 %368, %369
  %371 = lshr i64 %370, 13
  %372 = add i64 %367, %371
  %373 = load i64, i64* %a3.addr, align 8
  %374 = load i64, i64* %b1.addr, align 8
  %375 = mul i64 %373, %374
  %376 = lshr i64 %375, 13
  %377 = add i64 %372, %376
  %378 = load i64, i64* %a4.addr, align 8
  %379 = load i64, i64* %b0.addr, align 8
  %380 = mul i64 %378, %379
  %381 = lshr i64 %380, 13
  %382 = add i64 %377, %381
  store i64 %382, i64* %l4.addr, align 8
  %383 = load i64, i64* %l0.addr, align 8
  %384 = load i64, i64* %h4.addr, align 8
  %385 = mul i64 %384, 19
  %386 = add i64 %383, %385
  %387 = load i64, i64* %l1.addr, align 8
  %388 = load i64, i64* %h0.addr, align 8
  %389 = add i64 %387, %388
  %390 = load i64, i64* %l2.addr, align 8
  %391 = load i64, i64* %h1.addr, align 8
  %392 = add i64 %390, %391
  %393 = load i64, i64* %l3.addr, align 8
  %394 = load i64, i64* %h2.addr, align 8
  %395 = add i64 %393, %394
  %396 = load i64, i64* %l4.addr, align 8
  %397 = load i64, i64* %h3.addr, align 8
  %398 = add i64 %396, %397
  call void @fieldFold51(%struct.nish_array* %out, i64 %386, i64 %389, i64 %392, i64 %395, i64 %398)
  ret void
}

define void @fieldSquare51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  %a0.addr = alloca i64, align 8
  %a1.addr = alloca i64, align 8
  %a2.addr = alloca i64, align 8
  %a3.addr = alloca i64, align 8
  %a4.addr = alloca i64, align 8
  %d0.addr = alloca i64, align 8
  %d1.addr = alloca i64, align 8
  %d2.addr = alloca i64, align 8
  %d3.addr = alloca i64, align 8
  %b0.addr = alloca i64, align 8
  %b1.addr = alloca i64, align 8
  %b2.addr = alloca i64, align 8
  %b3.addr = alloca i64, align 8
  %b4.addr = alloca i64, align 8
  %w3.addr = alloca i64, align 8
  %w4.addr = alloca i64, align 8
  %h0.addr = alloca i64, align 8
  %l0.addr = alloca i64, align 8
  %h1.addr = alloca i64, align 8
  %l1.addr = alloca i64, align 8
  %h2.addr = alloca i64, align 8
  %l2.addr = alloca i64, align 8
  %h3.addr = alloca i64, align 8
  %l3.addr = alloca i64, align 8
  %h4.addr = alloca i64, align 8
  %l4.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 0
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = shl i64 %4, 7
  store i64 %5, i64* %a0.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 1
  %10 = load i64, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = shl i64 %10, 7
  store i64 %11, i64* %a1.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i64*
  %15 = getelementptr inbounds i64, i64* %14, i64 2
  %16 = load i64, i64* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = shl i64 %16, 7
  store i64 %17, i64* %a2.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = bitcast i8* %19 to i64*
  %21 = getelementptr inbounds i64, i64* %20, i64 3
  %22 = load i64, i64* %21, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %23 = shl i64 %22, 7
  store i64 %23, i64* %a3.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i64*
  %27 = getelementptr inbounds i64, i64* %26, i64 4
  %28 = load i64, i64* %27, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = shl i64 %28, 7
  store i64 %29, i64* %a4.addr, align 8
  %30 = load i64, i64* %a0.addr, align 8
  %31 = shl i64 %30, 1
  store i64 %31, i64* %d0.addr, align 8
  %32 = load i64, i64* %a1.addr, align 8
  %33 = shl i64 %32, 1
  store i64 %33, i64* %d1.addr, align 8
  %34 = load i64, i64* %a2.addr, align 8
  %35 = shl i64 %34, 1
  store i64 %35, i64* %d2.addr, align 8
  %36 = load i64, i64* %a3.addr, align 8
  %37 = shl i64 %36, 1
  store i64 %37, i64* %d3.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = bitcast i8* %39 to i64*
  %41 = getelementptr inbounds i64, i64* %40, i64 0
  %42 = load i64, i64* %41, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %43 = shl i64 %42, 6
  store i64 %43, i64* %b0.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %45 = load i8*, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* %45 to i64*
  %47 = getelementptr inbounds i64, i64* %46, i64 1
  %48 = load i64, i64* %47, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %49 = shl i64 %48, 6
  store i64 %49, i64* %b1.addr, align 8
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %52 = bitcast i8* %51 to i64*
  %53 = getelementptr inbounds i64, i64* %52, i64 2
  %54 = load i64, i64* %53, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %55 = shl i64 %54, 6
  store i64 %55, i64* %b2.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = bitcast i8* %57 to i64*
  %59 = getelementptr inbounds i64, i64* %58, i64 3
  %60 = load i64, i64* %59, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %61 = shl i64 %60, 6
  store i64 %61, i64* %b3.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = bitcast i8* %63 to i64*
  %65 = getelementptr inbounds i64, i64* %64, i64 4
  %66 = load i64, i64* %65, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %67 = shl i64 %66, 6
  store i64 %67, i64* %b4.addr, align 8
  %68 = load i64, i64* %b3.addr, align 8
  %69 = mul i64 %68, 19
  store i64 %69, i64* %w3.addr, align 8
  %70 = load i64, i64* %b4.addr, align 8
  %71 = mul i64 %70, 19
  store i64 %71, i64* %w4.addr, align 8
  %72 = load i64, i64* %a0.addr, align 8
  %73 = load i64, i64* %b0.addr, align 8
  %74 = zext i64 %72 to i128
  %75 = zext i64 %73 to i128
  %76 = mul i128 %74, %75
  %77 = lshr i128 %76, 64
  %78 = trunc i128 %77 to i64
  %79 = load i64, i64* %d1.addr, align 8
  %80 = load i64, i64* %w4.addr, align 8
  %81 = zext i64 %79 to i128
  %82 = zext i64 %80 to i128
  %83 = mul i128 %81, %82
  %84 = lshr i128 %83, 64
  %85 = trunc i128 %84 to i64
  %86 = add i64 %78, %85
  %87 = load i64, i64* %d2.addr, align 8
  %88 = load i64, i64* %w3.addr, align 8
  %89 = zext i64 %87 to i128
  %90 = zext i64 %88 to i128
  %91 = mul i128 %89, %90
  %92 = lshr i128 %91, 64
  %93 = trunc i128 %92 to i64
  %94 = add i64 %86, %93
  store i64 %94, i64* %h0.addr, align 8
  %95 = load i64, i64* %a0.addr, align 8
  %96 = load i64, i64* %b0.addr, align 8
  %97 = mul i64 %95, %96
  %98 = lshr i64 %97, 13
  %99 = load i64, i64* %d1.addr, align 8
  %100 = load i64, i64* %w4.addr, align 8
  %101 = mul i64 %99, %100
  %102 = lshr i64 %101, 13
  %103 = add i64 %98, %102
  %104 = load i64, i64* %d2.addr, align 8
  %105 = load i64, i64* %w3.addr, align 8
  %106 = mul i64 %104, %105
  %107 = lshr i64 %106, 13
  %108 = add i64 %103, %107
  store i64 %108, i64* %l0.addr, align 8
  %109 = load i64, i64* %d0.addr, align 8
  %110 = load i64, i64* %b1.addr, align 8
  %111 = zext i64 %109 to i128
  %112 = zext i64 %110 to i128
  %113 = mul i128 %111, %112
  %114 = lshr i128 %113, 64
  %115 = trunc i128 %114 to i64
  %116 = load i64, i64* %d2.addr, align 8
  %117 = load i64, i64* %w4.addr, align 8
  %118 = zext i64 %116 to i128
  %119 = zext i64 %117 to i128
  %120 = mul i128 %118, %119
  %121 = lshr i128 %120, 64
  %122 = trunc i128 %121 to i64
  %123 = add i64 %115, %122
  %124 = load i64, i64* %a3.addr, align 8
  %125 = load i64, i64* %w3.addr, align 8
  %126 = zext i64 %124 to i128
  %127 = zext i64 %125 to i128
  %128 = mul i128 %126, %127
  %129 = lshr i128 %128, 64
  %130 = trunc i128 %129 to i64
  %131 = add i64 %123, %130
  store i64 %131, i64* %h1.addr, align 8
  %132 = load i64, i64* %d0.addr, align 8
  %133 = load i64, i64* %b1.addr, align 8
  %134 = mul i64 %132, %133
  %135 = lshr i64 %134, 13
  %136 = load i64, i64* %d2.addr, align 8
  %137 = load i64, i64* %w4.addr, align 8
  %138 = mul i64 %136, %137
  %139 = lshr i64 %138, 13
  %140 = add i64 %135, %139
  %141 = load i64, i64* %a3.addr, align 8
  %142 = load i64, i64* %w3.addr, align 8
  %143 = mul i64 %141, %142
  %144 = lshr i64 %143, 13
  %145 = add i64 %140, %144
  store i64 %145, i64* %l1.addr, align 8
  %146 = load i64, i64* %d0.addr, align 8
  %147 = load i64, i64* %b2.addr, align 8
  %148 = zext i64 %146 to i128
  %149 = zext i64 %147 to i128
  %150 = mul i128 %148, %149
  %151 = lshr i128 %150, 64
  %152 = trunc i128 %151 to i64
  %153 = load i64, i64* %a1.addr, align 8
  %154 = load i64, i64* %b1.addr, align 8
  %155 = zext i64 %153 to i128
  %156 = zext i64 %154 to i128
  %157 = mul i128 %155, %156
  %158 = lshr i128 %157, 64
  %159 = trunc i128 %158 to i64
  %160 = add i64 %152, %159
  %161 = load i64, i64* %d3.addr, align 8
  %162 = load i64, i64* %w4.addr, align 8
  %163 = zext i64 %161 to i128
  %164 = zext i64 %162 to i128
  %165 = mul i128 %163, %164
  %166 = lshr i128 %165, 64
  %167 = trunc i128 %166 to i64
  %168 = add i64 %160, %167
  store i64 %168, i64* %h2.addr, align 8
  %169 = load i64, i64* %d0.addr, align 8
  %170 = load i64, i64* %b2.addr, align 8
  %171 = mul i64 %169, %170
  %172 = lshr i64 %171, 13
  %173 = load i64, i64* %a1.addr, align 8
  %174 = load i64, i64* %b1.addr, align 8
  %175 = mul i64 %173, %174
  %176 = lshr i64 %175, 13
  %177 = add i64 %172, %176
  %178 = load i64, i64* %d3.addr, align 8
  %179 = load i64, i64* %w4.addr, align 8
  %180 = mul i64 %178, %179
  %181 = lshr i64 %180, 13
  %182 = add i64 %177, %181
  store i64 %182, i64* %l2.addr, align 8
  %183 = load i64, i64* %d0.addr, align 8
  %184 = load i64, i64* %b3.addr, align 8
  %185 = zext i64 %183 to i128
  %186 = zext i64 %184 to i128
  %187 = mul i128 %185, %186
  %188 = lshr i128 %187, 64
  %189 = trunc i128 %188 to i64
  %190 = load i64, i64* %d1.addr, align 8
  %191 = load i64, i64* %b2.addr, align 8
  %192 = zext i64 %190 to i128
  %193 = zext i64 %191 to i128
  %194 = mul i128 %192, %193
  %195 = lshr i128 %194, 64
  %196 = trunc i128 %195 to i64
  %197 = add i64 %189, %196
  %198 = load i64, i64* %a4.addr, align 8
  %199 = load i64, i64* %w4.addr, align 8
  %200 = zext i64 %198 to i128
  %201 = zext i64 %199 to i128
  %202 = mul i128 %200, %201
  %203 = lshr i128 %202, 64
  %204 = trunc i128 %203 to i64
  %205 = add i64 %197, %204
  store i64 %205, i64* %h3.addr, align 8
  %206 = load i64, i64* %d0.addr, align 8
  %207 = load i64, i64* %b3.addr, align 8
  %208 = mul i64 %206, %207
  %209 = lshr i64 %208, 13
  %210 = load i64, i64* %d1.addr, align 8
  %211 = load i64, i64* %b2.addr, align 8
  %212 = mul i64 %210, %211
  %213 = lshr i64 %212, 13
  %214 = add i64 %209, %213
  %215 = load i64, i64* %a4.addr, align 8
  %216 = load i64, i64* %w4.addr, align 8
  %217 = mul i64 %215, %216
  %218 = lshr i64 %217, 13
  %219 = add i64 %214, %218
  store i64 %219, i64* %l3.addr, align 8
  %220 = load i64, i64* %d0.addr, align 8
  %221 = load i64, i64* %b4.addr, align 8
  %222 = zext i64 %220 to i128
  %223 = zext i64 %221 to i128
  %224 = mul i128 %222, %223
  %225 = lshr i128 %224, 64
  %226 = trunc i128 %225 to i64
  %227 = load i64, i64* %d1.addr, align 8
  %228 = load i64, i64* %b3.addr, align 8
  %229 = zext i64 %227 to i128
  %230 = zext i64 %228 to i128
  %231 = mul i128 %229, %230
  %232 = lshr i128 %231, 64
  %233 = trunc i128 %232 to i64
  %234 = add i64 %226, %233
  %235 = load i64, i64* %a2.addr, align 8
  %236 = load i64, i64* %b2.addr, align 8
  %237 = zext i64 %235 to i128
  %238 = zext i64 %236 to i128
  %239 = mul i128 %237, %238
  %240 = lshr i128 %239, 64
  %241 = trunc i128 %240 to i64
  %242 = add i64 %234, %241
  store i64 %242, i64* %h4.addr, align 8
  %243 = load i64, i64* %d0.addr, align 8
  %244 = load i64, i64* %b4.addr, align 8
  %245 = mul i64 %243, %244
  %246 = lshr i64 %245, 13
  %247 = load i64, i64* %d1.addr, align 8
  %248 = load i64, i64* %b3.addr, align 8
  %249 = mul i64 %247, %248
  %250 = lshr i64 %249, 13
  %251 = add i64 %246, %250
  %252 = load i64, i64* %a2.addr, align 8
  %253 = load i64, i64* %b2.addr, align 8
  %254 = mul i64 %252, %253
  %255 = lshr i64 %254, 13
  %256 = add i64 %251, %255
  store i64 %256, i64* %l4.addr, align 8
  %257 = load i64, i64* %l0.addr, align 8
  %258 = load i64, i64* %h4.addr, align 8
  %259 = mul i64 %258, 19
  %260 = add i64 %257, %259
  %261 = load i64, i64* %l1.addr, align 8
  %262 = load i64, i64* %h0.addr, align 8
  %263 = add i64 %261, %262
  %264 = load i64, i64* %l2.addr, align 8
  %265 = load i64, i64* %h1.addr, align 8
  %266 = add i64 %264, %265
  %267 = load i64, i64* %l3.addr, align 8
  %268 = load i64, i64* %h2.addr, align 8
  %269 = add i64 %267, %268
  %270 = load i64, i64* %l4.addr, align 8
  %271 = load i64, i64* %h3.addr, align 8
  %272 = add i64 %270, %271
  call void @fieldFold51(%struct.nish_array* %out, i64 %260, i64 %263, i64 %266, i64 %269, i64 %272)
  ret void
}

define void @fieldSquareTimes51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, i32 noundef %n) #1 {
entry:
  %i.addr = alloca i32, align 4
  call void @fieldSquare51(%struct.nish_array* %out, %struct.nish_array* %f)
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  call void @fieldSquare51(%struct.nish_array* %out, %struct.nish_array* %out)
  br label %for.inc

for.inc:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 1
  store i32 %3, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldMulSmall51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  %by.addr = alloca i64, align 8
  %a0.addr = alloca i64, align 8
  %a1.addr = alloca i64, align 8
  %a2.addr = alloca i64, align 8
  %a3.addr = alloca i64, align 8
  %a4.addr = alloca i64, align 8
  %h0.addr = alloca i64, align 8
  %l0.addr = alloca i64, align 8
  %h1.addr = alloca i64, align 8
  %l1.addr = alloca i64, align 8
  %h2.addr = alloca i64, align 8
  %l2.addr = alloca i64, align 8
  %h3.addr = alloca i64, align 8
  %l3.addr = alloca i64, align 8
  %h4.addr = alloca i64, align 8
  %l4.addr = alloca i64, align 8
  store i64 486660, i64* %by.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 0
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = shl i64 %4, 11
  store i64 %5, i64* %a0.addr, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 1
  %10 = load i64, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = shl i64 %10, 11
  store i64 %11, i64* %a1.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i64*
  %15 = getelementptr inbounds i64, i64* %14, i64 2
  %16 = load i64, i64* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %17 = shl i64 %16, 11
  store i64 %17, i64* %a2.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = bitcast i8* %19 to i64*
  %21 = getelementptr inbounds i64, i64* %20, i64 3
  %22 = load i64, i64* %21, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %23 = shl i64 %22, 11
  store i64 %23, i64* %a3.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i64*
  %27 = getelementptr inbounds i64, i64* %26, i64 4
  %28 = load i64, i64* %27, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %29 = shl i64 %28, 11
  store i64 %29, i64* %a4.addr, align 8
  %30 = load i64, i64* %a0.addr, align 8
  %31 = load i64, i64* %by.addr, align 8
  %32 = zext i64 %30 to i128
  %33 = zext i64 %31 to i128
  %34 = mul i128 %32, %33
  %35 = lshr i128 %34, 64
  %36 = trunc i128 %35 to i64
  store i64 %36, i64* %h0.addr, align 8
  %37 = load i64, i64* %a0.addr, align 8
  %38 = load i64, i64* %by.addr, align 8
  %39 = mul i64 %37, %38
  %40 = lshr i64 %39, 13
  store i64 %40, i64* %l0.addr, align 8
  %41 = load i64, i64* %a1.addr, align 8
  %42 = load i64, i64* %by.addr, align 8
  %43 = zext i64 %41 to i128
  %44 = zext i64 %42 to i128
  %45 = mul i128 %43, %44
  %46 = lshr i128 %45, 64
  %47 = trunc i128 %46 to i64
  store i64 %47, i64* %h1.addr, align 8
  %48 = load i64, i64* %a1.addr, align 8
  %49 = load i64, i64* %by.addr, align 8
  %50 = mul i64 %48, %49
  %51 = lshr i64 %50, 13
  store i64 %51, i64* %l1.addr, align 8
  %52 = load i64, i64* %a2.addr, align 8
  %53 = load i64, i64* %by.addr, align 8
  %54 = zext i64 %52 to i128
  %55 = zext i64 %53 to i128
  %56 = mul i128 %54, %55
  %57 = lshr i128 %56, 64
  %58 = trunc i128 %57 to i64
  store i64 %58, i64* %h2.addr, align 8
  %59 = load i64, i64* %a2.addr, align 8
  %60 = load i64, i64* %by.addr, align 8
  %61 = mul i64 %59, %60
  %62 = lshr i64 %61, 13
  store i64 %62, i64* %l2.addr, align 8
  %63 = load i64, i64* %a3.addr, align 8
  %64 = load i64, i64* %by.addr, align 8
  %65 = zext i64 %63 to i128
  %66 = zext i64 %64 to i128
  %67 = mul i128 %65, %66
  %68 = lshr i128 %67, 64
  %69 = trunc i128 %68 to i64
  store i64 %69, i64* %h3.addr, align 8
  %70 = load i64, i64* %a3.addr, align 8
  %71 = load i64, i64* %by.addr, align 8
  %72 = mul i64 %70, %71
  %73 = lshr i64 %72, 13
  store i64 %73, i64* %l3.addr, align 8
  %74 = load i64, i64* %a4.addr, align 8
  %75 = load i64, i64* %by.addr, align 8
  %76 = zext i64 %74 to i128
  %77 = zext i64 %75 to i128
  %78 = mul i128 %76, %77
  %79 = lshr i128 %78, 64
  %80 = trunc i128 %79 to i64
  store i64 %80, i64* %h4.addr, align 8
  %81 = load i64, i64* %a4.addr, align 8
  %82 = load i64, i64* %by.addr, align 8
  %83 = mul i64 %81, %82
  %84 = lshr i64 %83, 13
  store i64 %84, i64* %l4.addr, align 8
  %85 = load i64, i64* %l0.addr, align 8
  %86 = load i64, i64* %h4.addr, align 8
  %87 = mul i64 %86, 19
  %88 = add i64 %85, %87
  %89 = load i64, i64* %l1.addr, align 8
  %90 = load i64, i64* %h0.addr, align 8
  %91 = add i64 %89, %90
  %92 = load i64, i64* %l2.addr, align 8
  %93 = load i64, i64* %h1.addr, align 8
  %94 = add i64 %92, %93
  %95 = load i64, i64* %l3.addr, align 8
  %96 = load i64, i64* %h2.addr, align 8
  %97 = add i64 %95, %96
  %98 = load i64, i64* %l4.addr, align 8
  %99 = load i64, i64* %h3.addr, align 8
  %100 = add i64 %98, %99
  call void @fieldFold51(%struct.nish_array* %out, i64 %88, i64 %91, i64 %94, i64 %97, i64 %100)
  ret void
}

define void @fieldAdd51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 5
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = load i32, i32* %i.addr, align 4
  %11 = sext i32 %10 to i64
  %12 = bitcast i8* %3 to i64*
  %13 = getelementptr inbounds i64, i64* %12, i64 %11
  %14 = load i64, i64* %13, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %15 = load i32, i32* %i.addr, align 4
  %16 = sext i32 %15 to i64
  %17 = bitcast i8* %5 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %16
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = add i64 %14, %19
  %21 = bitcast i8* %1 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %9
  store i64 %20, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldSub51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 0
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = add i64 %4, 4503599627370458
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 0
  %10 = load i64, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %11 = sub i64 %5, %10
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = bitcast i8* %13 to i64*
  %15 = getelementptr inbounds i64, i64* %14, i64 0
  store i64 %11, i64* %15, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store i32 1, i32* %i.addr, align 4
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = icmp slt i32 %22, 5
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  %25 = sext i32 %24 to i64
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = bitcast i8* %19 to i64*
  %29 = getelementptr inbounds i64, i64* %28, i64 %27
  %30 = load i64, i64* %29, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %31 = add i64 %30, 4503599627370494
  %32 = load i32, i32* %i.addr, align 4
  %33 = sext i32 %32 to i64
  %34 = bitcast i8* %21 to i64*
  %35 = getelementptr inbounds i64, i64* %34, i64 %33
  %36 = load i64, i64* %35, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = sub i64 %31, %36
  %38 = bitcast i8* %17 to i64*
  %39 = getelementptr inbounds i64, i64* %38, i64 %25
  store i64 %37, i64* %39, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %40 = load i32, i32* %i.addr, align 4
  %41 = add nsw i32 %40, 1
  store i32 %41, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldSwap51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %g, i64 noundef %bit) #1 {
entry:
  %zero.addr = alloca i64, align 8
  %mask.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  store i64 0, i64* %zero.addr, align 8
  %0 = load i64, i64* %zero.addr, align 8
  %1 = sub i64 %0, %bit
  %2 = call i64 asm "", "=r,0"(i64 %1) readnone nounwind
  %3 = and i64 -1, %2
  %4 = xor i64 %2, -1
  %5 = and i64 0, %4
  %6 = or i64 %3, %5
  store i64 %6, i64* %mask.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %g, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = icmp slt i32 %11, 5
  br i1 %12, label %for.body, label %for.end

for.body:
  %13 = load i64, i64* %mask.addr, align 8
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %8 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %19 = load i32, i32* %i.addr, align 4
  %20 = sext i32 %19 to i64
  %21 = bitcast i8* %10 to i64*
  %22 = getelementptr inbounds i64, i64* %21, i64 %20
  %23 = load i64, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %24 = xor i64 %18, %23
  %25 = and i64 %13, %24
  store i64 %25, i64* %x.addr, align 8
  %26 = load i32, i32* %i.addr, align 4
  %27 = sext i32 %26 to i64
  %28 = load i32, i32* %i.addr, align 4
  %29 = sext i32 %28 to i64
  %30 = bitcast i8* %8 to i64*
  %31 = getelementptr inbounds i64, i64* %30, i64 %29
  %32 = load i64, i64* %31, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %33 = load i64, i64* %x.addr, align 8
  %34 = xor i64 %32, %33
  %35 = bitcast i8* %8 to i64*
  %36 = getelementptr inbounds i64, i64* %35, i64 %27
  store i64 %34, i64* %36, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %37 = load i32, i32* %i.addr, align 4
  %38 = sext i32 %37 to i64
  %39 = load i32, i32* %i.addr, align 4
  %40 = sext i32 %39 to i64
  %41 = bitcast i8* %10 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 %40
  %43 = load i64, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %44 = load i64, i64* %x.addr, align 8
  %45 = xor i64 %43, %44
  %46 = bitcast i8* %10 to i64*
  %47 = getelementptr inbounds i64, i64* %46, i64 %38
  store i64 %45, i64* %47, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define internal noundef i64 @fieldLoad64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, i32 noundef %at) #3 {
entry:
  %word.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  store i64 0, i64* %word.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 8
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i64, i64* %word.addr, align 8
  %5 = load i32, i32* %i.addr, align 4
  %6 = add nsw i32 %at, %5
  %7 = sext i32 %6 to i64
  %8 = bitcast i8* %1 to i8*
  %9 = getelementptr inbounds i8, i8* %8, i64 %7
  %10 = load i8, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %11 = zext i8 %10 to i64
  %12 = load i32, i32* %i.addr, align 4
  %13 = mul nsw i32 8, %12
  %14 = sext i32 %13 to i64
  %15 = and i64 %14, 63
  %16 = shl i64 %11, %15
  %17 = or i64 %4, %16
  store i64 %17, i64* %word.addr, align 8
  br label %for.inc

for.inc:
  %18 = load i32, i32* %i.addr, align 4
  %19 = add nsw i32 %18, 1
  store i32 %19, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %20 = load i64, i64* %word.addr, align 8
  ret i64 %20
}

define void @fieldDecode51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes) #1 {
entry:
  %w0.addr = alloca i64, align 8
  %w1.addr = alloca i64, align 8
  %w2.addr = alloca i64, align 8
  %w3.addr = alloca i64, align 8
  %0 = call i64 @fieldLoad64(%struct.nish_array* %bytes, i32 0)
  store i64 %0, i64* %w0.addr, align 8
  %1 = call i64 @fieldLoad64(%struct.nish_array* %bytes, i32 8)
  store i64 %1, i64* %w1.addr, align 8
  %2 = call i64 @fieldLoad64(%struct.nish_array* %bytes, i32 16)
  store i64 %2, i64* %w2.addr, align 8
  %3 = call i64 @fieldLoad64(%struct.nish_array* %bytes, i32 24)
  store i64 %3, i64* %w3.addr, align 8
  %4 = load i64, i64* %w0.addr, align 8
  %5 = and i64 %4, 2251799813685247
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 0
  store i64 %5, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %10 = load i64, i64* %w0.addr, align 8
  %11 = lshr i64 %10, 51
  %12 = load i64, i64* %w1.addr, align 8
  %13 = shl i64 %12, 13
  %14 = or i64 %11, %13
  %15 = and i64 %14, 2251799813685247
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to i64*
  %19 = getelementptr inbounds i64, i64* %18, i64 1
  store i64 %15, i64* %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = load i64, i64* %w1.addr, align 8
  %21 = lshr i64 %20, 38
  %22 = load i64, i64* %w2.addr, align 8
  %23 = shl i64 %22, 26
  %24 = or i64 %21, %23
  %25 = and i64 %24, 2251799813685247
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %27 = load i8*, i8** %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = bitcast i8* %27 to i64*
  %29 = getelementptr inbounds i64, i64* %28, i64 2
  store i64 %25, i64* %29, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %30 = load i64, i64* %w2.addr, align 8
  %31 = lshr i64 %30, 25
  %32 = load i64, i64* %w3.addr, align 8
  %33 = shl i64 %32, 39
  %34 = or i64 %31, %33
  %35 = and i64 %34, 2251799813685247
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %37 = load i8*, i8** %36, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = bitcast i8* %37 to i64*
  %39 = getelementptr inbounds i64, i64* %38, i64 3
  store i64 %35, i64* %39, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %40 = load i64, i64* %w3.addr, align 8
  %41 = lshr i64 %40, 12
  %42 = and i64 %41, 2251799813685247
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %45 = bitcast i8* %44 to i64*
  %46 = getelementptr inbounds i64, i64* %45, i64 4
  store i64 %42, i64* %46, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret void
}

define internal void @fieldStore64(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, i32 noundef %at, i64 noundef %word) #1 {
entry:
  %i.addr = alloca i32, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 8
  br i1 %3, label %for.body, label %for.end

for.body:
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %at, %4
  %6 = sext i32 %5 to i64
  %7 = load i32, i32* %i.addr, align 4
  %8 = mul nsw i32 8, %7
  %9 = sext i32 %8 to i64
  %10 = and i64 %9, 63
  %11 = lshr i64 %word, %10
  %12 = and i64 %11, 255
  %13 = trunc i64 %12 to i8
  %14 = bitcast i8* %1 to i8*
  %15 = getelementptr inbounds i8, i8* %14, i64 %6
  store i8 %13, i8* %15, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc

for.inc:
  %16 = load i32, i32* %i.addr, align 4
  %17 = add nsw i32 %16, 1
  store i32 %17, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldEncode51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f) #1 {
entry:
  %q.addr = alloca i64, align 8
  %s0.addr = alloca i64, align 8
  %s1.addr = alloca i64, align 8
  %s2.addr = alloca i64, align 8
  %s3.addr = alloca i64, align 8
  %s4.addr = alloca i64, align 8
  %h0.addr = alloca i64, align 8
  %h1.addr = alloca i64, align 8
  %h2.addr = alloca i64, align 8
  %h3.addr = alloca i64, align 8
  %h4.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = bitcast i8* %1 to i64*
  %3 = getelementptr inbounds i64, i64* %2, i64 0
  %4 = load i64, i64* %3, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %5 = add i64 %4, 19
  %6 = lshr i64 %5, 51
  store i64 %6, i64* %q.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i64*
  %10 = getelementptr inbounds i64, i64* %9, i64 1
  %11 = load i64, i64* %10, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = load i64, i64* %q.addr, align 8
  %13 = add i64 %11, %12
  %14 = lshr i64 %13, 51
  store i64 %14, i64* %q.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 2
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = load i64, i64* %q.addr, align 8
  %21 = add i64 %19, %20
  %22 = lshr i64 %21, 51
  store i64 %22, i64* %q.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = bitcast i8* %24 to i64*
  %26 = getelementptr inbounds i64, i64* %25, i64 3
  %27 = load i64, i64* %26, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %28 = load i64, i64* %q.addr, align 8
  %29 = add i64 %27, %28
  %30 = lshr i64 %29, 51
  store i64 %30, i64* %q.addr, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to i64*
  %34 = getelementptr inbounds i64, i64* %33, i64 4
  %35 = load i64, i64* %34, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %36 = load i64, i64* %q.addr, align 8
  %37 = add i64 %35, %36
  %38 = lshr i64 %37, 51
  store i64 %38, i64* %q.addr, align 8
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = bitcast i8* %40 to i64*
  %42 = getelementptr inbounds i64, i64* %41, i64 0
  %43 = load i64, i64* %42, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %44 = load i64, i64* %q.addr, align 8
  %45 = mul i64 %44, 19
  %46 = add i64 %43, %45
  store i64 %46, i64* %s0.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = bitcast i8* %48 to i64*
  %50 = getelementptr inbounds i64, i64* %49, i64 1
  %51 = load i64, i64* %50, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %52 = load i64, i64* %s0.addr, align 8
  %53 = lshr i64 %52, 51
  %54 = add i64 %51, %53
  store i64 %54, i64* %s1.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %56 = load i8*, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %57 = bitcast i8* %56 to i64*
  %58 = getelementptr inbounds i64, i64* %57, i64 2
  %59 = load i64, i64* %58, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %60 = load i64, i64* %s1.addr, align 8
  %61 = lshr i64 %60, 51
  %62 = add i64 %59, %61
  store i64 %62, i64* %s2.addr, align 8
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %65 = bitcast i8* %64 to i64*
  %66 = getelementptr inbounds i64, i64* %65, i64 3
  %67 = load i64, i64* %66, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %68 = load i64, i64* %s2.addr, align 8
  %69 = lshr i64 %68, 51
  %70 = add i64 %67, %69
  store i64 %70, i64* %s3.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = bitcast i8* %72 to i64*
  %74 = getelementptr inbounds i64, i64* %73, i64 4
  %75 = load i64, i64* %74, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %76 = load i64, i64* %s3.addr, align 8
  %77 = lshr i64 %76, 51
  %78 = add i64 %75, %77
  store i64 %78, i64* %s4.addr, align 8
  %79 = load i64, i64* %s0.addr, align 8
  %80 = and i64 %79, 2251799813685247
  store i64 %80, i64* %h0.addr, align 8
  %81 = load i64, i64* %s1.addr, align 8
  %82 = and i64 %81, 2251799813685247
  store i64 %82, i64* %h1.addr, align 8
  %83 = load i64, i64* %s2.addr, align 8
  %84 = and i64 %83, 2251799813685247
  store i64 %84, i64* %h2.addr, align 8
  %85 = load i64, i64* %s3.addr, align 8
  %86 = and i64 %85, 2251799813685247
  store i64 %86, i64* %h3.addr, align 8
  %87 = load i64, i64* %s4.addr, align 8
  %88 = and i64 %87, 2251799813685247
  store i64 %88, i64* %h4.addr, align 8
  %89 = load i64, i64* %h0.addr, align 8
  %90 = load i64, i64* %h1.addr, align 8
  %91 = shl i64 %90, 51
  %92 = or i64 %89, %91
  call void @fieldStore64(%struct.nish_array* %out, i32 0, i64 %92)
  %93 = load i64, i64* %h1.addr, align 8
  %94 = lshr i64 %93, 13
  %95 = load i64, i64* %h2.addr, align 8
  %96 = shl i64 %95, 38
  %97 = or i64 %94, %96
  call void @fieldStore64(%struct.nish_array* %out, i32 8, i64 %97)
  %98 = load i64, i64* %h2.addr, align 8
  %99 = lshr i64 %98, 26
  %100 = load i64, i64* %h3.addr, align 8
  %101 = shl i64 %100, 25
  %102 = or i64 %99, %101
  call void @fieldStore64(%struct.nish_array* %out, i32 16, i64 %102)
  %103 = load i64, i64* %h3.addr, align 8
  %104 = lshr i64 %103, 39
  %105 = load i64, i64* %h4.addr, align 8
  %106 = shl i64 %105, 12
  %107 = or i64 %104, %106
  call void @fieldStore64(%struct.nish_array* %out, i32 24, i64 %107)
  ret void
}

define internal void @fieldInvert51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %z, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z11, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e5, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e10, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e50, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  call void @fieldSquare51(%struct.nish_array* %out, %struct.nish_array* %z)
  call void @fieldMul51(%struct.nish_array* %e2, %struct.nish_array* %out, %struct.nish_array* %z)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 2)
  call void @fieldMul51(%struct.nish_array* %z11, %struct.nish_array* %t, %struct.nish_array* %e2)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %e2, i32 2)
  call void @fieldMul51(%struct.nish_array* %t, %struct.nish_array* %t, %struct.nish_array* %e2)
  call void @fieldSquare51(%struct.nish_array* %t, %struct.nish_array* %t)
  call void @fieldMul51(%struct.nish_array* %e5, %struct.nish_array* %t, %struct.nish_array* %z)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %e5, i32 5)
  call void @fieldMul51(%struct.nish_array* %e10, %struct.nish_array* %t, %struct.nish_array* %e5)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %e10, i32 10)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %e10)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 20)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %out)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 10)
  call void @fieldMul51(%struct.nish_array* %e50, %struct.nish_array* %t, %struct.nish_array* %e10)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %e50, i32 50)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %e50)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 100)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %out)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 50)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %e50)
  call void @fieldSquareTimes51(%struct.nish_array* %t, %struct.nish_array* %out, i32 5)
  call void @fieldMul51(%struct.nish_array* %out, %struct.nish_array* %t, %struct.nish_array* %z11)
  ret void
}

define internal void @fieldLadderStep51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, i64 noundef %swap, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %aa, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %bb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %c, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %da, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  call void @fieldSwap51(%struct.nish_array* %x2, %struct.nish_array* %x3, i64 %swap)
  call void @fieldSwap51(%struct.nish_array* %z2, %struct.nish_array* %z3, i64 %swap)
  call void @fieldAdd51(%struct.nish_array* %a, %struct.nish_array* %x2, %struct.nish_array* %z2)
  call void @fieldSquare51(%struct.nish_array* %aa, %struct.nish_array* %a)
  call void @fieldSub51(%struct.nish_array* %b, %struct.nish_array* %x2, %struct.nish_array* %z2)
  call void @fieldSquare51(%struct.nish_array* %bb, %struct.nish_array* %b)
  call void @fieldSub51(%struct.nish_array* %e, %struct.nish_array* %aa, %struct.nish_array* %bb)
  call void @fieldAdd51(%struct.nish_array* %c, %struct.nish_array* %x3, %struct.nish_array* %z3)
  call void @fieldSub51(%struct.nish_array* %d, %struct.nish_array* %x3, %struct.nish_array* %z3)
  call void @fieldMul51(%struct.nish_array* %da, %struct.nish_array* %d, %struct.nish_array* %a)
  call void @fieldMul51(%struct.nish_array* %cb, %struct.nish_array* %c, %struct.nish_array* %b)
  call void @fieldAdd51(%struct.nish_array* %t, %struct.nish_array* %da, %struct.nish_array* %cb)
  call void @fieldSquare51(%struct.nish_array* %x3, %struct.nish_array* %t)
  call void @fieldSub51(%struct.nish_array* %t, %struct.nish_array* %da, %struct.nish_array* %cb)
  call void @fieldSquare51(%struct.nish_array* %t, %struct.nish_array* %t)
  call void @fieldMul51(%struct.nish_array* %z3, %struct.nish_array* %u, %struct.nish_array* %t)
  call void @fieldMul51(%struct.nish_array* %x2, %struct.nish_array* %aa, %struct.nish_array* %bb)
  call void @fieldMulSmall51(%struct.nish_array* %t, %struct.nish_array* %e)
  call void @fieldAdd51(%struct.nish_array* %t, %struct.nish_array* %aa, %struct.nish_array* %t)
  call void @fieldMul51(%struct.nish_array* %z2, %struct.nish_array* %e, %struct.nish_array* %t)
  ret void
}

define internal void @fieldLadderLoop51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %k, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %a, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %aa, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %b, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %bb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %e, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %c, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %d, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %da, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %cb, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %t) #1 {
entry:
  %swap.addr = alloca i64, align 8
  %byte.addr = alloca i32, align 4
  %shift.addr = alloca i32, align 4
  %bit.addr = alloca i64, align 8
  store i64 0, i64* %swap.addr, align 8
  store i32 31, i32* %byte.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %2 = load i32, i32* %byte.addr, align 4
  %3 = icmp sge i32 %2, 0
  br i1 %3, label %for.body, label %for.end

for.body:
  store i32 7, i32* %shift.addr, align 4
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond.1

for.cond.1:
  %6 = load i32, i32* %shift.addr, align 4
  %7 = icmp sge i32 %6, 0
  br i1 %7, label %for.body.1, label %for.end.1

for.body.1:
  %8 = load i32, i32* %byte.addr, align 4
  %9 = icmp eq i32 %8, 31
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %shift.addr, align 4
  %11 = icmp eq i32 %10, 7
  br label %land.end

land.end:
  %12 = phi i1 [ false, %for.body.1 ], [ %11, %land.rhs ]
  br i1 %12, label %if.then, label %if.end

if.then:
  br label %for.inc.1

if.end:
  %13 = load i32, i32* %byte.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %5 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %18 = load i32, i32* %shift.addr, align 4
  %19 = trunc i32 %18 to i8
  %20 = and i8 %19, 7
  %21 = lshr i8 %17, %20
  %22 = zext i8 %21 to i64
  %23 = and i64 %22, 1
  store i64 %23, i64* %bit.addr, align 8
  %24 = load i64, i64* %swap.addr, align 8
  %25 = load i64, i64* %bit.addr, align 8
  %26 = xor i64 %24, %25
  store i64 %26, i64* %swap.addr, align 8
  %27 = load i64, i64* %swap.addr, align 8
  call void @fieldLadderStep51(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, i64 %27, %struct.nish_array* %a, %struct.nish_array* %aa, %struct.nish_array* %b, %struct.nish_array* %bb, %struct.nish_array* %e, %struct.nish_array* %c, %struct.nish_array* %d, %struct.nish_array* %da, %struct.nish_array* %cb, %struct.nish_array* %t)
  %28 = load i64, i64* %bit.addr, align 8
  store i64 %28, i64* %swap.addr, align 8
  br label %for.inc.1

for.inc.1:
  %29 = load i32, i32* %shift.addr, align 4
  %30 = sub nsw i32 %29, 1
  store i32 %30, i32* %shift.addr, align 4
  br label %for.cond.1

for.end.1:
  br label %for.inc

for.inc:
  %31 = load i32, i32* %byte.addr, align 4
  %32 = sub nsw i32 %31, 1
  store i32 %32, i32* %byte.addr, align 4
  br label %for.cond

for.end:
  %33 = load i64, i64* %swap.addr, align 8
  call void @fieldSwap51(%struct.nish_array* %x2, %struct.nish_array* %x3, i64 %33)
  %34 = load i64, i64* %swap.addr, align 8
  call void @fieldSwap51(%struct.nish_array* %z2, %struct.nish_array* %z3, i64 %34)
  ret void
}

define void @ladderStepScratch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, i64 noundef %swap) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [10 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [10 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [10 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [10 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [10 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 10, 8
  %8 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %aa.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 10, 8
  %13 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 10, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 10, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 10, 8
  %18 = bitcast [10 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %bb.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 10, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 10, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 10, 8
  %23 = bitcast [10 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 10, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 10, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 10, 8
  %28 = bitcast [10 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 10, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 10, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = mul i64 10, 8
  %33 = bitcast [10 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %33, i8 0, i64 %32, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %d.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %37 = mul i64 10, 8
  %38 = bitcast [10 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 %37, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %da.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 10, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 10, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = mul i64 10, 8
  %43 = bitcast [10 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %43, i8 0, i64 %42, i1 false), !alias.scope !4, !noalias !3
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %43, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %cb.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 10, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 10, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %47 = mul i64 10, 8
  %48 = bitcast [10 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 %47, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %t.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %55 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %58 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %59 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @ladderStep(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, i64 %swap, %struct.nish_array* %50, %struct.nish_array* %51, %struct.nish_array* %52, %struct.nish_array* %53, %struct.nish_array* %54, %struct.nish_array* %55, %struct.nish_array* %56, %struct.nish_array* %57, %struct.nish_array* %58, %struct.nish_array* %59)
  ret void
}

define void @ladderLoopScratch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %k) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [10 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [10 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [10 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [10 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [10 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 10, 8
  %8 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %aa.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 10, 8
  %13 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 10, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 10, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 10, 8
  %18 = bitcast [10 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %bb.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 10, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 10, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 10, 8
  %23 = bitcast [10 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 10, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 10, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 10, 8
  %28 = bitcast [10 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 10, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 10, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = mul i64 10, 8
  %33 = bitcast [10 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %33, i8 0, i64 %32, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %d.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %37 = mul i64 10, 8
  %38 = bitcast [10 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 %37, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %da.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 10, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 10, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = mul i64 10, 8
  %43 = bitcast [10 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %43, i8 0, i64 %42, i1 false), !alias.scope !4, !noalias !3
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %43, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %cb.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 10, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 10, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %47 = mul i64 10, 8
  %48 = bitcast [10 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 %47, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %t.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %55 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %58 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %59 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @ladderLoop(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, %struct.nish_array* %k, %struct.nish_array* %50, %struct.nish_array* %51, %struct.nish_array* %52, %struct.nish_array* %53, %struct.nish_array* %54, %struct.nish_array* %55, %struct.nish_array* %56, %struct.nish_array* %57, %struct.nish_array* %58, %struct.nish_array* %59)
  ret void
}

define void @fieldLadderStep51Scratch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, i64 noundef %swap) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [5 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [5 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [5 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 5, 8
  %3 = bitcast [5 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 5, 8
  %8 = bitcast [5 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %aa.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 5, 8
  %13 = bitcast [5 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 5, 8
  %18 = bitcast [5 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %bb.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 5, 8
  %23 = bitcast [5 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 5, 8
  %28 = bitcast [5 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = mul i64 5, 8
  %33 = bitcast [5 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %33, i8 0, i64 %32, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %d.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 5, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 5, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %37 = mul i64 5, 8
  %38 = bitcast [5 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 %37, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %da.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 5, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 5, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = mul i64 5, 8
  %43 = bitcast [5 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %43, i8 0, i64 %42, i1 false), !alias.scope !4, !noalias !3
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %43, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %cb.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 5, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 5, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %47 = mul i64 5, 8
  %48 = bitcast [5 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 %47, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %t.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %55 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %58 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %59 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldLadderStep51(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, i64 %swap, %struct.nish_array* %50, %struct.nish_array* %51, %struct.nish_array* %52, %struct.nish_array* %53, %struct.nish_array* %54, %struct.nish_array* %55, %struct.nish_array* %56, %struct.nish_array* %57, %struct.nish_array* %58, %struct.nish_array* %59)
  ret void
}

define void @fieldLadderLoop51Scratch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %k) #1 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [5 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [5 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [5 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 5, 8
  %3 = bitcast [5 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 5, 8
  %8 = bitcast [5 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %aa.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 5, 8
  %13 = bitcast [5 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 5, 8
  %18 = bitcast [5 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %bb.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 5, 8
  %23 = bitcast [5 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 5, 8
  %28 = bitcast [5 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = mul i64 5, 8
  %33 = bitcast [5 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %33, i8 0, i64 %32, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %d.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 5, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 5, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %37 = mul i64 5, 8
  %38 = bitcast [5 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 %37, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %da.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 5, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 5, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = mul i64 5, 8
  %43 = bitcast [5 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %43, i8 0, i64 %42, i1 false), !alias.scope !4, !noalias !3
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %43, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %cb.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 5, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 5, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %47 = mul i64 5, 8
  %48 = bitcast [5 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 %47, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %t.addr, align 8
  %50 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %51 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %52 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %53 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %54 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %55 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %57 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %58 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %59 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldLadderLoop51(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, %struct.nish_array* %k, %struct.nish_array* %50, %struct.nish_array* %51, %struct.nish_array* %52, %struct.nish_array* %53, %struct.nish_array* %54, %struct.nish_array* %55, %struct.nish_array* %56, %struct.nish_array* %57, %struct.nish_array* %58, %struct.nish_array* %59)
  ret void
}

define void @fieldInvert51Scratch(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %z) #1 {
entry:
  %z11.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %e2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i64], align 8
  %e5.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i64], align 8
  %e10.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i64], align 8
  %e50.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 5, 8
  %3 = bitcast [5 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %z11.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 5, 8
  %8 = bitcast [5 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %e2.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 5, 8
  %13 = bitcast [5 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %e5.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 5, 8
  %18 = bitcast [5 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %e10.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 5, 8
  %23 = bitcast [5 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e50.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 5, 8
  %28 = bitcast [5 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %t.addr, align 8
  %30 = load %struct.nish_array*, %struct.nish_array** %z11.addr, align 8
  %31 = load %struct.nish_array*, %struct.nish_array** %e2.addr, align 8
  %32 = load %struct.nish_array*, %struct.nish_array** %e5.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %e10.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %e50.addr, align 8
  %35 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldInvert51(%struct.nish_array* %out, %struct.nish_array* %z, %struct.nish_array* %30, %struct.nish_array* %31, %struct.nish_array* %32, %struct.nish_array* %33, %struct.nish_array* %34, %struct.nish_array* %35)
  ret void
}

define noundef i64 @indexAfterMul(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table) #1 {
entry:
  %h.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %h.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldMul(%struct.nish_array* %5, %struct.nish_array* %f, %struct.nish_array* %g)
  %6 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i64*
  %10 = getelementptr inbounds i64, i64* %9, i64 0
  %11 = load i64, i64* %10, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = sext i32 7 to i64
  %13 = and i64 %11, %12
  %14 = trunc i64 %13 to i32
  %15 = sext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %17 = load i8*, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = bitcast i8* %17 to i64*
  %19 = getelementptr inbounds i64, i64* %18, i64 %15
  %20 = load i64, i64* %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret i64 %20
}

define noundef i64 @indexAfterMul51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table) #1 {
entry:
  %h.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 5, 8
  %3 = bitcast [5 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %h.addr, align 8
  %5 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  call void @fieldMul51(%struct.nish_array* %5, %struct.nish_array* %f, %struct.nish_array* %g)
  %6 = load %struct.nish_array*, %struct.nish_array** %h.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = bitcast i8* %8 to i64*
  %10 = getelementptr inbounds i64, i64* %9, i64 1
  %11 = load i64, i64* %10, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %12 = and i64 %11, 7
  %13 = trunc i64 %12 to i32
  %14 = sext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = bitcast i8* %16 to i64*
  %18 = getelementptr inbounds i64, i64* %17, i64 %14
  %19 = load i64, i64* %18, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  ret i64 %19
}

define void @ladderLoopToTopBit(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z2, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %x3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %z3, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %u, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %k) #2 {
entry:
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [10 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [10 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [10 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [10 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [10 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [10 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [10 x i64], align 8
  %top.addr = alloca i32, align 4
  %swap.addr = alloca i64, align 8
  %at.addr = alloca i32, align 4
  %bit.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 10, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 10, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = mul i64 10, 8
  %3 = bitcast [10 x i64]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %3, i8 0, i64 %2, i1 false), !alias.scope !4, !noalias !3
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %a.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %6, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %7 = mul i64 10, 8
  %8 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %8, i8 0, i64 %7, i1 false), !alias.scope !4, !noalias !3
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %8, i8** %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %aa.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = mul i64 10, 8
  %13 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %13, i8 0, i64 %12, i1 false), !alias.scope !4, !noalias !3
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %13, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %b.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 10, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 10, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %17 = mul i64 10, 8
  %18 = bitcast [10 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %18, i8 0, i64 %17, i1 false), !alias.scope !4, !noalias !3
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %bb.addr, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 10, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 10, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %22 = mul i64 10, 8
  %23 = bitcast [10 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %23, i8 0, i64 %22, i1 false), !alias.scope !4, !noalias !3
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %e.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 10, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 10, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %27 = mul i64 10, 8
  %28 = bitcast [10 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %28, i8 0, i64 %27, i1 false), !alias.scope !4, !noalias !3
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %28, i8** %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %c.addr, align 8
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 10, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 10, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %32 = mul i64 10, 8
  %33 = bitcast [10 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %33, i8 0, i64 %32, i1 false), !alias.scope !4, !noalias !3
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %33, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %d.addr, align 8
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %37 = mul i64 10, 8
  %38 = bitcast [10 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %38, i8 0, i64 %37, i1 false), !alias.scope !4, !noalias !3
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %38, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %da.addr, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 10, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 10, i64* %41, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = mul i64 10, 8
  %43 = bitcast [10 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %43, i8 0, i64 %42, i1 false), !alias.scope !4, !noalias !3
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %43, i8** %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %cb.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 10, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 10, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %47 = mul i64 10, 8
  %48 = bitcast [10 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %48, i8 0, i64 %47, i1 false), !alias.scope !4, !noalias !3
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %48, i8** %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %t.addr, align 8
  store i32 254, i32* %top.addr, align 4
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %51 = load i8*, i8** %50, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %while.cond

while.cond:
  %52 = load i32, i32* %top.addr, align 4
  %53 = icmp sgt i32 %52, 0
  br i1 %53, label %land.rhs, label %land.end

land.rhs:
  %54 = load i32, i32* %top.addr, align 4
  %55 = ashr i32 %54, 3
  %56 = sext i32 %55 to i64
  %57 = bitcast i8* %51 to i8*
  %58 = getelementptr inbounds i8, i8* %57, i64 %56
  %59 = load i8, i8* %58, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %60 = load i32, i32* %top.addr, align 4
  %61 = and i32 %60, 7
  %62 = trunc i32 %61 to i8
  %63 = and i8 %62, 7
  %64 = lshr i8 %59, %63
  %65 = trunc i32 1 to i8
  %66 = and i8 %64, %65
  %67 = trunc i32 0 to i8
  %68 = icmp eq i8 %66, %67
  br label %land.end

land.end:
  %69 = phi i1 [ false, %while.cond ], [ %68, %land.rhs ]
  br i1 %69, label %while.body, label %while.end

while.body:
  %70 = load i32, i32* %top.addr, align 4
  %71 = sub nsw i32 %70, 1
  store i32 %71, i32* %top.addr, align 4
  br label %while.cond

while.end:
  store i64 0, i64* %swap.addr, align 8
  %72 = load i32, i32* %top.addr, align 4
  store i32 %72, i32* %at.addr, align 4
  %73 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %k, i64 0, i32 2
  %74 = load i8*, i8** %73, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %75 = load i32, i32* %at.addr, align 4
  %76 = icmp sge i32 %75, 0
  br i1 %76, label %for.body, label %for.end

for.body:
  %77 = load i32, i32* %at.addr, align 4
  %78 = ashr i32 %77, 3
  %79 = sext i32 %78 to i64
  %80 = bitcast i8* %74 to i8*
  %81 = getelementptr inbounds i8, i8* %80, i64 %79
  %82 = load i8, i8* %81, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %83 = load i32, i32* %at.addr, align 4
  %84 = and i32 %83, 7
  %85 = trunc i32 %84 to i8
  %86 = and i8 %85, 7
  %87 = lshr i8 %82, %86
  %88 = zext i8 %87 to i64
  %89 = sext i32 1 to i64
  %90 = and i64 %88, %89
  store i64 %90, i64* %bit.addr, align 8
  %91 = load i64, i64* %swap.addr, align 8
  %92 = load i64, i64* %bit.addr, align 8
  %93 = xor i64 %91, %92
  store i64 %93, i64* %swap.addr, align 8
  %94 = load i64, i64* %swap.addr, align 8
  %95 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %96 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %97 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %98 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %99 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %100 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %101 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %103 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %104 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @ladderStep(%struct.nish_array* %x2, %struct.nish_array* %z2, %struct.nish_array* %x3, %struct.nish_array* %z3, %struct.nish_array* %u, i64 %94, %struct.nish_array* %95, %struct.nish_array* %96, %struct.nish_array* %97, %struct.nish_array* %98, %struct.nish_array* %99, %struct.nish_array* %100, %struct.nish_array* %101, %struct.nish_array* %102, %struct.nish_array* %103, %struct.nish_array* %104)
  %105 = load i64, i64* %bit.addr, align 8
  store i64 %105, i64* %swap.addr, align 8
  br label %for.inc

for.inc:
  %106 = load i32, i32* %at.addr, align 4
  %107 = sub nsw i32 %106, 1
  store i32 %107, i32* %at.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @decodeThroughTable(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %bytes, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %table) #1 {
entry:
  %acc.addr = alloca i64, align 8
  %i.addr = alloca i32, align 4
  store i64 0, i64* %acc.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %f, i64 0, i32 2
  %1 = load i8*, i8** %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %table, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = icmp slt i32 %6, 10
  br i1 %7, label %for.body, label %for.end

for.body:
  %8 = load i32, i32* %i.addr, align 4
  %9 = sext i32 %8 to i64
  %10 = load i64, i64* %acc.addr, align 8
  %11 = sext i32 7 to i64
  %12 = and i64 %10, %11
  %13 = trunc i64 %12 to i32
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %3 to i64*
  %16 = getelementptr inbounds i64, i64* %15, i64 %14
  %17 = load i64, i64* %16, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %18 = bitcast i8* %1 to i64*
  %19 = getelementptr inbounds i64, i64* %18, i64 %9
  store i64 %17, i64* %19, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %20 = load i32, i32* %i.addr, align 4
  %21 = sext i32 %20 to i64
  %22 = bitcast i8* %5 to i8*
  %23 = getelementptr inbounds i8, i8* %22, i64 %21
  %24 = load i8, i8* %23, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %25 = zext i8 %24 to i64
  store i64 %25, i64* %acc.addr, align 8
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

define void @fieldAddUnrolled(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %f, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %g) #1 {
entry:
  call void @fieldAdd(%struct.nish_array* %out, %struct.nish_array* %f, %struct.nish_array* %g)
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @ladder(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %scalar, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %uBytes) #2 {
entry:
  %k.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [32 x i8], align 8
  %i.addr = alloca i32, align 4
  %u.addr = alloca %struct.nish_array*, align 8
  %x2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [10 x i64], align 8
  %z2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [10 x i64], align 8
  %x3.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [10 x i64], align 8
  %z3.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [10 x i64], align 8
  %a.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [10 x i64], align 8
  %aa.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [10 x i64], align 8
  %b.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.7 = alloca %struct.nish_array, align 8
  %arr.data.7 = alloca [10 x i64], align 8
  %bb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.8 = alloca %struct.nish_array, align 8
  %arr.data.8 = alloca [10 x i64], align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.9 = alloca %struct.nish_array, align 8
  %arr.data.9 = alloca [10 x i64], align 8
  %c.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.10 = alloca %struct.nish_array, align 8
  %arr.data.10 = alloca [10 x i64], align 8
  %d.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.11 = alloca %struct.nish_array, align 8
  %arr.data.11 = alloca [10 x i64], align 8
  %da.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.12 = alloca %struct.nish_array, align 8
  %arr.data.12 = alloca [10 x i64], align 8
  %cb.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.13 = alloca %struct.nish_array, align 8
  %arr.data.13 = alloca [10 x i64], align 8
  %t.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.14 = alloca %struct.nish_array, align 8
  %arr.data.14 = alloca [10 x i64], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 32, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 32, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [32 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %k.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %4 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %scalar, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 32
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %8 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %18 = bitcast i8* %6 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %12
  store i8 %17, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 0
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %29 = trunc i32 248 to i8
  %30 = and i8 %28, %29
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 0
  store i8 %30, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %35 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 31
  %41 = load i8, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %42 = trunc i32 127 to i8
  %43 = and i8 %41, %42
  %44 = trunc i32 64 to i8
  %45 = or i8 %43, %44
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = bitcast i8* %47 to i8*
  %49 = getelementptr inbounds i8, i8* %48, i64 31
  store i8 %45, i8* %49, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %50 = call %struct.nish_array* @fieldDecode(%struct.nish_array* %uBytes)
  store %struct.nish_array* %50, %struct.nish_array** %u.addr, align 8
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 10, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 10, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %53 = mul i64 10, 8
  %54 = bitcast [10 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %54, i8 0, i64 %53, i1 false), !alias.scope !4, !noalias !3
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %54, i8** %55, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %x2.addr, align 8
  %56 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %57 = sext i32 1 to i64
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %56, i64 0, i32 2
  %59 = load i8*, i8** %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = bitcast i8* %59 to i64*
  %61 = getelementptr inbounds i64, i64* %60, i64 0
  store i64 %57, i64* %61, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 10, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 10, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %64 = mul i64 10, 8
  %65 = bitcast [10 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %65, i8 0, i64 %64, i1 false), !alias.scope !4, !noalias !3
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %65, i8** %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %z2.addr, align 8
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 10, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 10, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %69 = mul i64 10, 8
  %70 = bitcast [10 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %70, i8 0, i64 %69, i1 false), !alias.scope !4, !noalias !3
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %70, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %x3.addr, align 8
  %72 = load %struct.nish_array*, %struct.nish_array** %x3.addr, align 8
  %73 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  call void @fieldCopy(%struct.nish_array* %72, %struct.nish_array* %73)
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 10, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 10, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %76 = mul i64 10, 8
  %77 = bitcast [10 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %77, i8 0, i64 %76, i1 false), !alias.scope !4, !noalias !3
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %77, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %z3.addr, align 8
  %79 = load %struct.nish_array*, %struct.nish_array** %z3.addr, align 8
  %80 = sext i32 1 to i64
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = bitcast i8* %82 to i64*
  %84 = getelementptr inbounds i64, i64* %83, i64 0
  store i64 %80, i64* %84, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 10, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 10, i64* %86, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %87 = mul i64 10, 8
  %88 = bitcast [10 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %88, i8 0, i64 %87, i1 false), !alias.scope !4, !noalias !3
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %88, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %a.addr, align 8
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 10, i64* %90, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 10, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %92 = mul i64 10, 8
  %93 = bitcast [10 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %93, i8 0, i64 %92, i1 false), !alias.scope !4, !noalias !3
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %93, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %aa.addr, align 8
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 0
  store i64 10, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 1
  store i64 10, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %97 = mul i64 10, 8
  %98 = bitcast [10 x i64]* %arr.data.7 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %98, i8 0, i64 %97, i1 false), !alias.scope !4, !noalias !3
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.7, i64 0, i32 2
  store i8* %98, i8** %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.7, %struct.nish_array** %b.addr, align 8
  %100 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 0
  store i64 10, i64* %100, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 1
  store i64 10, i64* %101, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %102 = mul i64 10, 8
  %103 = bitcast [10 x i64]* %arr.data.8 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %103, i8 0, i64 %102, i1 false), !alias.scope !4, !noalias !3
  %104 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.8, i64 0, i32 2
  store i8* %103, i8** %104, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.8, %struct.nish_array** %bb.addr, align 8
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 0
  store i64 10, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 1
  store i64 10, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %107 = mul i64 10, 8
  %108 = bitcast [10 x i64]* %arr.data.9 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %108, i8 0, i64 %107, i1 false), !alias.scope !4, !noalias !3
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.9, i64 0, i32 2
  store i8* %108, i8** %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.9, %struct.nish_array** %e.addr, align 8
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 0
  store i64 10, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %111 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 1
  store i64 10, i64* %111, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %112 = mul i64 10, 8
  %113 = bitcast [10 x i64]* %arr.data.10 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %113, i8 0, i64 %112, i1 false), !alias.scope !4, !noalias !3
  %114 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.10, i64 0, i32 2
  store i8* %113, i8** %114, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.10, %struct.nish_array** %c.addr, align 8
  %115 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 0
  store i64 10, i64* %115, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %116 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 1
  store i64 10, i64* %116, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %117 = mul i64 10, 8
  %118 = bitcast [10 x i64]* %arr.data.11 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %118, i8 0, i64 %117, i1 false), !alias.scope !4, !noalias !3
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.11, i64 0, i32 2
  store i8* %118, i8** %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.11, %struct.nish_array** %d.addr, align 8
  %120 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 0
  store i64 10, i64* %120, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 1
  store i64 10, i64* %121, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %122 = mul i64 10, 8
  %123 = bitcast [10 x i64]* %arr.data.12 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %123, i8 0, i64 %122, i1 false), !alias.scope !4, !noalias !3
  %124 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.12, i64 0, i32 2
  store i8* %123, i8** %124, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.12, %struct.nish_array** %da.addr, align 8
  %125 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 0
  store i64 10, i64* %125, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %126 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 1
  store i64 10, i64* %126, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %127 = mul i64 10, 8
  %128 = bitcast [10 x i64]* %arr.data.13 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %128, i8 0, i64 %127, i1 false), !alias.scope !4, !noalias !3
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.13, i64 0, i32 2
  store i8* %128, i8** %129, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.13, %struct.nish_array** %cb.addr, align 8
  %130 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 0
  store i64 10, i64* %130, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 1
  store i64 10, i64* %131, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %132 = mul i64 10, 8
  %133 = bitcast [10 x i64]* %arr.data.14 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %133, i8 0, i64 %132, i1 false), !alias.scope !4, !noalias !3
  %134 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.14, i64 0, i32 2
  store i8* %133, i8** %134, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.14, %struct.nish_array** %t.addr, align 8
  %135 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %136 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  %137 = load %struct.nish_array*, %struct.nish_array** %x3.addr, align 8
  %138 = load %struct.nish_array*, %struct.nish_array** %z3.addr, align 8
  %139 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  %140 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %141 = load %struct.nish_array*, %struct.nish_array** %a.addr, align 8
  %142 = load %struct.nish_array*, %struct.nish_array** %aa.addr, align 8
  %143 = load %struct.nish_array*, %struct.nish_array** %b.addr, align 8
  %144 = load %struct.nish_array*, %struct.nish_array** %bb.addr, align 8
  %145 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  %146 = load %struct.nish_array*, %struct.nish_array** %c.addr, align 8
  %147 = load %struct.nish_array*, %struct.nish_array** %d.addr, align 8
  %148 = load %struct.nish_array*, %struct.nish_array** %da.addr, align 8
  %149 = load %struct.nish_array*, %struct.nish_array** %cb.addr, align 8
  %150 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @ladderLoop(%struct.nish_array* %135, %struct.nish_array* %136, %struct.nish_array* %137, %struct.nish_array* %138, %struct.nish_array* %139, %struct.nish_array* %140, %struct.nish_array* %141, %struct.nish_array* %142, %struct.nish_array* %143, %struct.nish_array* %144, %struct.nish_array* %145, %struct.nish_array* %146, %struct.nish_array* %147, %struct.nish_array* %148, %struct.nish_array* %149, %struct.nish_array* %150)
  %151 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %152 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  call void @fieldInvert(%struct.nish_array* %151, %struct.nish_array* %152)
  %153 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %154 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %155 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  call void @fieldMul(%struct.nish_array* %153, %struct.nish_array* %154, %struct.nish_array* %155)
  %156 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %157 = call %struct.nish_array* @fieldEncode(%struct.nish_array* %156)
  ret %struct.nish_array* %157
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @ladder51(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %scalar, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %uBytes) #1 {
entry:
  %k.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [32 x i8], align 8
  %i.addr = alloca i32, align 4
  %u.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [5 x i64], align 8
  %x2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [5 x i64], align 8
  %z2.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.3 = alloca %struct.nish_array, align 8
  %arr.data.3 = alloca [5 x i64], align 8
  %x3.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.4 = alloca %struct.nish_array, align 8
  %arr.data.4 = alloca [5 x i64], align 8
  %z3.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.5 = alloca %struct.nish_array, align 8
  %arr.data.5 = alloca [5 x i64], align 8
  %inverse.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.6 = alloca %struct.nish_array, align 8
  %arr.data.6 = alloca [5 x i64], align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 32, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 32, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [32 x i8]* %arr.data to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %2, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %k.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %4 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %scalar, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 32
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sext i32 %11 to i64
  %13 = load i32, i32* %i.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %8 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %14
  %17 = load i8, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %18 = bitcast i8* %6 to i8*
  %19 = getelementptr inbounds i8, i8* %18, i64 %12
  store i8 %17, i8* %19, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 0
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %29 = trunc i32 248 to i8
  %30 = and i8 %28, %29
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = bitcast i8* %32 to i8*
  %34 = getelementptr inbounds i8, i8* %33, i64 0
  store i8 %30, i8* %34, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %35 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %36 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %39 = bitcast i8* %38 to i8*
  %40 = getelementptr inbounds i8, i8* %39, i64 31
  %41 = load i8, i8* %40, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %42 = trunc i32 127 to i8
  %43 = and i8 %41, %42
  %44 = trunc i32 64 to i8
  %45 = or i8 %43, %44
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %47 = load i8*, i8** %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = bitcast i8* %47 to i8*
  %49 = getelementptr inbounds i8, i8* %48, i64 31
  store i8 %45, i8* %49, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 5, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 5, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %52 = mul i64 5, 8
  %53 = bitcast [5 x i64]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %53, i8 0, i64 %52, i1 false), !alias.scope !4, !noalias !3
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %53, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %u.addr, align 8
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 5, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 5, i64* %56, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %57 = mul i64 5, 8
  %58 = bitcast [5 x i64]* %arr.data.2 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %58, i8 0, i64 %57, i1 false), !alias.scope !4, !noalias !3
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %58, i8** %59, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %x2.addr, align 8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 0
  store i64 5, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 1
  store i64 5, i64* %61, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %62 = mul i64 5, 8
  %63 = bitcast [5 x i64]* %arr.data.3 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %63, i8 0, i64 %62, i1 false), !alias.scope !4, !noalias !3
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.3, i64 0, i32 2
  store i8* %63, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.3, %struct.nish_array** %z2.addr, align 8
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 0
  store i64 5, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 1
  store i64 5, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %67 = mul i64 5, 8
  %68 = bitcast [5 x i64]* %arr.data.4 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %68, i8 0, i64 %67, i1 false), !alias.scope !4, !noalias !3
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.4, i64 0, i32 2
  store i8* %68, i8** %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.4, %struct.nish_array** %x3.addr, align 8
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 0
  store i64 5, i64* %70, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 1
  store i64 5, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %72 = mul i64 5, 8
  %73 = bitcast [5 x i64]* %arr.data.5 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %73, i8 0, i64 %72, i1 false), !alias.scope !4, !noalias !3
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.5, i64 0, i32 2
  store i8* %73, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.5, %struct.nish_array** %z3.addr, align 8
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 0
  store i64 5, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 1
  store i64 5, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %77 = mul i64 5, 8
  %78 = bitcast [5 x i64]* %arr.data.6 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %78, i8 0, i64 %77, i1 false), !alias.scope !4, !noalias !3
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.6, i64 0, i32 2
  store i8* %78, i8** %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.6, %struct.nish_array** %inverse.addr, align 8
  %80 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  call void @fieldDecode51(%struct.nish_array* %80, %struct.nish_array* %uBytes)
  %81 = load %struct.nish_array*, %struct.nish_array** %x3.addr, align 8
  call void @fieldDecode51(%struct.nish_array* %81, %struct.nish_array* %uBytes)
  %82 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %83 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %82, i64 0, i32 2
  %84 = load i8*, i8** %83, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = bitcast i8* %84 to i64*
  %86 = getelementptr inbounds i64, i64* %85, i64 0
  store i64 1, i64* %86, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %87 = load %struct.nish_array*, %struct.nish_array** %z3.addr, align 8
  %88 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %87, i64 0, i32 2
  %89 = load i8*, i8** %88, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %90 = bitcast i8* %89 to i64*
  %91 = getelementptr inbounds i64, i64* %90, i64 0
  store i64 1, i64* %91, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %92 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %93 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  %94 = load %struct.nish_array*, %struct.nish_array** %x3.addr, align 8
  %95 = load %struct.nish_array*, %struct.nish_array** %z3.addr, align 8
  %96 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  %97 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  call void @fieldLadderLoop51Scratch(%struct.nish_array* %92, %struct.nish_array* %93, %struct.nish_array* %94, %struct.nish_array* %95, %struct.nish_array* %96, %struct.nish_array* %97)
  %98 = load %struct.nish_array*, %struct.nish_array** %inverse.addr, align 8
  %99 = load %struct.nish_array*, %struct.nish_array** %z2.addr, align 8
  call void @fieldInvert51Scratch(%struct.nish_array* %98, %struct.nish_array* %99)
  %100 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %101 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  %102 = load %struct.nish_array*, %struct.nish_array** %inverse.addr, align 8
  call void @fieldMul51(%struct.nish_array* %100, %struct.nish_array* %101, %struct.nish_array* %102)
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_array*
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 0
  store i64 32, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 1
  store i64 32, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %107 = call i8* @nish_alloc_struct(i64 32)
  call void @llvm.memset.p0i8.i64(i8* align 8 %107, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 2
  store i8* %107, i8** %108, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %104, %struct.nish_array** %out.addr, align 8
  %109 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %110 = load %struct.nish_array*, %struct.nish_array** %x2.addr, align 8
  call void @fieldEncode51(%struct.nish_array* %109, %struct.nish_array* %110)
  %111 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %111
}

define internal noundef i32 @hexNibble(i32 noundef %code) #2 {
entry:
  %0 = icmp sle i32 %code, 57
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %code, i32 48)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  br label %cond.end

cond.false:
  %4 = sub nsw i32 %code, 87
  br label %cond.end

cond.end:
  %5 = phi i32 [ %2, %ovf.ok ], [ %4, %cond.false ]
  ret i32 %5

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @fromHex(i8* noundef nonnull noalias readonly align 8 nocapture %text) #2 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %high.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 32, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 32, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 32)
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %6 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 32
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = mul nsw i32 2, %11
  %13 = sext i32 %12 to i64
  %14 = bitcast i8* %text to i64*
  %15 = load i64, i64* %14, align 8
  %16 = icmp ult i64 %13, %15
  br i1 %16, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %13, i64 %15)
  unreachable

bounds.ok:
  %17 = getelementptr inbounds i8, i8* %text, i64 8
  %18 = getelementptr inbounds i8, i8* %17, i64 %13
  %19 = load i8, i8* %18, align 1
  %20 = zext i8 %19 to i32
  %21 = call i32 @hexNibble(i32 %20)
  store i32 %21, i32* %high.addr, align 4
  %22 = load i32, i32* %i.addr, align 4
  %23 = mul nsw i32 2, %22
  %24 = add nsw i32 %23, 1
  %25 = sext i32 %24 to i64
  %26 = bitcast i8* %text to i64*
  %27 = load i64, i64* %26, align 8
  %28 = icmp ult i64 %25, %27
  br i1 %28, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 %25, i64 %27)
  unreachable

bounds.ok.1:
  %29 = getelementptr inbounds i8, i8* %text, i64 8
  %30 = getelementptr inbounds i8, i8* %29, i64 %25
  %31 = load i8, i8* %30, align 1
  %32 = zext i8 %31 to i32
  %33 = call i32 @hexNibble(i32 %32)
  store i32 %33, i32* %low.addr, align 4
  %34 = load i32, i32* %i.addr, align 4
  %35 = sext i32 %34 to i64
  %36 = load i32, i32* %high.addr, align 4
  %37 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %36, i32 16)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok

ovf.ok:
  %40 = load i32, i32* %low.addr, align 4
  %41 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %38, i32 %40)
  %42 = extractvalue { i32, i1 } %41, 0
  %43 = extractvalue { i32, i1 } %41, 1
  br i1 %43, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %44 = trunc i32 %42 to i8
  %45 = bitcast i8* %8 to i8*
  %46 = getelementptr inbounds i8, i8* %45, i64 %35
  store i8 %44, i8* %46, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  br label %for.inc

for.inc:
  %47 = load i32, i32* %i.addr, align 4
  %48 = add nsw i32 %47, 1
  store i32 %48, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %49 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %49

ovf.fail:
  %ovf.op = phi i32 [ 2, %bounds.ok.1 ], [ 0, %ovf.ok ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 i8* @toHex(%struct.nish_array* noundef readonly align 8 nocapture %bytes) #1 {
entry:
  %digits.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %v.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = icmp eq %struct.nish_array* %bytes, null
  br i1 %0, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*)

if.end:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %digits.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, 32
  br i1 %5, label %for.body, label %for.end

for.body:
  %6 = load i32, i32* %i.addr, align 4
  %7 = sext i32 %6 to i64
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %bytes, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to i8*
  %11 = getelementptr inbounds i8, i8* %10, i64 %7
  %12 = load i8, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %13 = zext i8 %12 to i32
  store i32 %13, i32* %v.addr, align 4
  %14 = load %struct.nish_array*, %struct.nish_array** %digits.addr, align 8
  %15 = bitcast i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*) to i64*
  %16 = load i64, i64* %15, align 8
  %17 = load i32, i32* %v.addr, align 4
  %18 = ashr i32 %17, 4
  %19 = sext i32 %18 to i64
  %20 = call i64 @llvm.smin.i64(i64 %19, i64 %16)
  %21 = call i64 @llvm.smax.i64(i64 %20, i64 0)
  %22 = load i32, i32* %v.addr, align 4
  %23 = ashr i32 %22, 4
  %24 = add nsw i32 %23, 1
  %25 = sext i32 %24 to i64
  %26 = call i64 @llvm.smin.i64(i64 %25, i64 %16)
  %27 = call i64 @llvm.smax.i64(i64 %26, i64 0)
  %28 = call i64 @llvm.smin.i64(i64 %21, i64 %27)
  %29 = call i64 @llvm.smax.i64(i64 %21, i64 %27)
  %30 = sub i64 %29, %28
  %31 = getelementptr inbounds i8, i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*), i64 8
  %32 = getelementptr inbounds i8, i8* %31, i64 %28
  %33 = call i8* @nish_str_new(i8* %32, i64 %30)
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %37 = load i64, i64* %36, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %38 = icmp eq i64 %35, %37
  br i1 %38, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %40 = load i8*, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %41 = bitcast i8* %40 to i8**
  %42 = getelementptr inbounds i8*, i8** %41, i64 %35
  store i8* %33, i8** %42, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %43 = add i64 %35, 1
  store i64 %43, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %44 = trunc i64 %43 to i32
  %45 = load %struct.nish_array*, %struct.nish_array** %digits.addr, align 8
  %46 = bitcast i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*) to i64*
  %47 = load i64, i64* %46, align 8
  %48 = load i32, i32* %v.addr, align 4
  %49 = and i32 %48, 15
  %50 = sext i32 %49 to i64
  %51 = call i64 @llvm.smin.i64(i64 %50, i64 %47)
  %52 = call i64 @llvm.smax.i64(i64 %51, i64 0)
  %53 = load i32, i32* %v.addr, align 4
  %54 = and i32 %53, 15
  %55 = add nsw i32 %54, 1
  %56 = sext i32 %55 to i64
  %57 = call i64 @llvm.smin.i64(i64 %56, i64 %47)
  %58 = call i64 @llvm.smax.i64(i64 %57, i64 0)
  %59 = call i64 @llvm.smin.i64(i64 %52, i64 %58)
  %60 = call i64 @llvm.smax.i64(i64 %52, i64 %58)
  %61 = sub i64 %60, %59
  %62 = getelementptr inbounds i8, i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*), i64 8
  %63 = getelementptr inbounds i8, i8* %62, i64 %59
  %64 = call i8* @nish_str_new(i8* %63, i64 %61)
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %66 = load i64, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 1
  %68 = load i64, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %69 = icmp eq i64 %66, %68
  br i1 %69, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %45, i64 8)
  br label %push.store.1

push.store.1:
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 2
  %71 = load i8*, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %72 = bitcast i8* %71 to i8**
  %73 = getelementptr inbounds i8*, i8** %72, i64 %66
  store i8* %64, i8** %73, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %74 = add i64 %66, 1
  store i64 %74, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %75 = trunc i64 %74 to i32
  br label %for.inc

for.inc:
  %76 = load i32, i32* %i.addr, align 4
  %77 = add nsw i32 %76, 1
  store i32 %77, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %78 = load %struct.nish_array*, %struct.nish_array** %digits.addr, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %81 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*) to i64*
  %82 = load i64, i64* %81, align 8
  %83 = sub i64 %80, 1
  %84 = mul i64 %82, %83
  %85 = icmp eq i64 %80, 0
  %86 = select i1 %85, i64 0, i64 %84
  store i64 %86, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %87 = load i64, i64* %join.at, align 8
  %88 = icmp ult i64 %87, %80
  br i1 %88, label %join.sum.body, label %join.copy

join.sum.body:
  %89 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %90 = load i8*, i8** %89, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %91 = bitcast i8* %90 to i8**
  %92 = getelementptr inbounds i8*, i8** %91, i64 %87
  %93 = load i8*, i8** %92, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %94 = load i64, i64* %join.total, align 8
  %95 = bitcast i8* %93 to i64*
  %96 = load i64, i64* %95, align 8
  %97 = add i64 %94, %96
  store i64 %97, i64* %join.total, align 8
  %98 = add i64 %87, 1
  store i64 %98, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %99 = load i64, i64* %join.total, align 8
  %100 = icmp ugt i64 %99, 2147483647
  %101 = add i64 %99, 9
  %102 = select i1 %100, i64 4611686018427387904, i64 %101
  %103 = call i8* @nish_alloc_struct(i64 %102)
  %104 = bitcast i8* %103 to i64*
  store i64 %99, i64* %104, align 8
  %105 = getelementptr inbounds i8, i8* %103, i64 8
  store i8* %105, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %106 = load i64, i64* %join.at, align 8
  %107 = icmp ult i64 %106, %80
  br i1 %107, label %join.part, label %join.end

join.part:
  %108 = load i8*, i8** %join.p, align 8
  %109 = icmp eq i64 %106, 0
  %110 = select i1 %109, i64 0, i64 %82
  %111 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %108, i8* %111, i64 %110, i1 false)
  %112 = getelementptr inbounds i8, i8* %108, i64 %110
  %113 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %114 = load i8*, i8** %113, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %115 = bitcast i8* %114 to i8**
  %116 = getelementptr inbounds i8*, i8** %115, i64 %106
  %117 = load i8*, i8** %116, align 8, !alias.scope !4, !noalias !3, !tbaa !18
  %118 = bitcast i8* %117 to i64*
  %119 = load i64, i64* %118, align 8
  %120 = getelementptr inbounds i8, i8* %117, i64 8
  %121 = icmp eq i64 %119, 1
  br i1 %121, label %join.byte, label %join.bulk

join.byte:
  %122 = load i8, i8* %120, align 1
  store i8 %122, i8* %112, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %112, i8* %120, i64 %119, i1 false)
  br label %join.next

join.next:
  %123 = getelementptr inbounds i8, i8* %112, i64 %119
  store i8* %123, i8** %join.p, align 8
  %124 = add i64 %106, 1
  store i64 %124, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %125 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %125, align 1
  ret i8* %103
}

define internal noundef i32 @check(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %got, i8* noundef nonnull noalias readonly align 8 nocapture %want) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call zeroext i1 @nish_str_eq(i8* %got, i8* %want)
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8* %label)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.4 to i8*), i8* %label)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %4 = call i8* @nish_str_concat(i8* %3, i8* %got)
  call void @nish_print(i8* %4)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1
}

define internal noundef nonnull align 8 i8* @iterate(i32 noundef %times, i1 noundef zeroext %five) #2 {
entry:
  %k.addr = alloca %struct.nish_array*, align 8
  %u.addr = alloca %struct.nish_array*, align 8
  %i.addr = alloca i32, align 4
  %next.addr = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 32, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 32, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %4 = call i8* @nish_alloc_struct(i64 32)
  call void @llvm.memset.p0i8.i64(i8* align 8 %4, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %1, %struct.nish_array** %k.addr, align 8
  %6 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %7 = trunc i32 9 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %9 = load i8*, i8** %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = bitcast i8* %9 to i8*
  %11 = getelementptr inbounds i8, i8* %10, i64 0
  store i8 %7, i8* %11, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 32, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 32, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %16 = call i8* @nish_alloc_struct(i64 32)
  call void @llvm.memset.p0i8.i64(i8* align 8 %16, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %13, %struct.nish_array** %u.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  %19 = trunc i32 9 to i8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = bitcast i8* %21 to i8*
  %23 = getelementptr inbounds i8, i8* %22, i64 0
  store i8 %19, i8* %23, align 1, !alias.scope !4, !noalias !3, !tbaa !16
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp slt i32 %24, %times
  br i1 %25, label %for.body, label %for.end

for.body:
  br i1 %five, label %cond.true, label %cond.false

cond.true:
  %26 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %27 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  %28 = call %struct.nish_array* @ladder51(%struct.nish_array* %26, %struct.nish_array* %27)
  br label %cond.end

cond.false:
  %29 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %30 = load %struct.nish_array*, %struct.nish_array** %u.addr, align 8
  %31 = call %struct.nish_array* @ladder(%struct.nish_array* %29, %struct.nish_array* %30)
  br label %cond.end

cond.end:
  %32 = phi %struct.nish_array* [ %28, %cond.true ], [ %31, %cond.false ]
  store %struct.nish_array* %32, %struct.nish_array** %next.addr, align 8
  %33 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  store %struct.nish_array* %33, %struct.nish_array** %u.addr, align 8
  %34 = load %struct.nish_array*, %struct.nish_array** %next.addr, align 8
  store %struct.nish_array* %34, %struct.nish_array** %k.addr, align 8
  br label %for.inc

for.inc:
  %35 = load i32, i32* %i.addr, align 4
  %36 = add nsw i32 %35, 1
  store i32 %36, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %37 = load %struct.nish_array*, %struct.nish_array** %k.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @toHex(%struct.nish_array* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  ret i8* %40
}

define internal noundef nonnull align 8 i8* @encodeLimbs(i64 noundef %f0, i64 noundef %f1, i64 noundef %f2, i64 noundef %f3, i64 noundef %f4) #1 {
entry:
  %f.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [32 x i8], align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %2 = bitcast [5 x i64]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = bitcast i8* %2 to i64*
  %5 = getelementptr inbounds i64, i64* %4, i64 0
  store i64 %f0, i64* %5, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %6 = getelementptr inbounds i64, i64* %4, i64 1
  store i64 %f1, i64* %6, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %7 = getelementptr inbounds i64, i64* %4, i64 2
  store i64 %f2, i64* %7, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %8 = getelementptr inbounds i64, i64* %4, i64 3
  store i64 %f3, i64* %8, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  %9 = getelementptr inbounds i64, i64* %4, i64 4
  store i64 %f4, i64* %9, align 8, !alias.scope !4, !noalias !3, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %f.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 32, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 32, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = bitcast [32 x i8]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %12, i8 0, i64 32, i1 false), !alias.scope !4, !noalias !3
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %12, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %out.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %15 = load %struct.nish_array*, %struct.nish_array** %f.addr, align 8
  call void @fieldEncode51(%struct.nish_array* %14, %struct.nish_array* %15)
  %16 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @toHex(%struct.nish_array* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  ret i8* %19
}

define internal noundef i32 @checkEncode51() #2 {
entry:
  %top.addr = alloca i64, align 8
  %less.addr = alloca i64, align 8
  %over.addr = alloca i64, align 8
  %failed.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i64 2251799813685247, i64* %top.addr, align 8
  store i64 2251799813685246, i64* %less.addr, align 8
  store i64 2251799813685248, i64* %over.addr, align 8
  store i32 0, i32* %failed.addr, align 4
  %0 = load i32, i32* %failed.addr, align 4
  %1 = load i64, i64* %top.addr, align 8
  %2 = load i64, i64* %top.addr, align 8
  %3 = load i64, i64* %top.addr, align 8
  %4 = load i64, i64* %top.addr, align 8
  %5 = call i64 @nish_arena_mark()
  %6 = call i8* @encodeLimbs(i64 2251799813685228, i64 %1, i64 %2, i64 %3, i64 %4)
  %7 = call i8* @nish_arena_keep(i64 %5, i8* %6)
  %8 = call i32 @check(i8* bitcast ({ i64, [28 x i8] }* @.str.6 to i8*), i8* %7, i8* bitcast ({ i64, [65 x i8] }* @.str.7 to i8*))
  %9 = add nsw i32 %0, %8
  store i32 %9, i32* %failed.addr, align 4
  %10 = load i32, i32* %failed.addr, align 4
  %11 = load i64, i64* %top.addr, align 8
  %12 = load i64, i64* %top.addr, align 8
  %13 = load i64, i64* %top.addr, align 8
  %14 = load i64, i64* %top.addr, align 8
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @encodeLimbs(i64 2251799813685229, i64 %11, i64 %12, i64 %13, i64 %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i32 @check(i8* bitcast ({ i64, [19 x i8] }* @.str.8 to i8*), i8* %17, i8* bitcast ({ i64, [65 x i8] }* @.str.9 to i8*))
  %19 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %10, i32 %18)
  %20 = extractvalue { i32, i1 } %19, 0
  %21 = extractvalue { i32, i1 } %19, 1
  br i1 %21, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %20, i32* %failed.addr, align 4
  %22 = load i32, i32* %failed.addr, align 4
  %23 = load i64, i64* %top.addr, align 8
  %24 = load i64, i64* %top.addr, align 8
  %25 = load i64, i64* %top.addr, align 8
  %26 = load i64, i64* %top.addr, align 8
  %27 = load i64, i64* %top.addr, align 8
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @encodeLimbs(i64 %23, i64 %24, i64 %25, i64 %26, i64 %27)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  %31 = call i32 @check(i8* bitcast ({ i64, [28 x i8] }* @.str.10 to i8*), i8* %30, i8* bitcast ({ i64, [65 x i8] }* @.str.11 to i8*))
  %32 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %22, i32 %31)
  %33 = extractvalue { i32, i1 } %32, 0
  %34 = extractvalue { i32, i1 } %32, 1
  br i1 %34, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %33, i32* %failed.addr, align 4
  %35 = load i32, i32* %failed.addr, align 4
  %36 = load i64, i64* %top.addr, align 8
  %37 = load i64, i64* %less.addr, align 8
  %38 = load i64, i64* %top.addr, align 8
  %39 = load i64, i64* %top.addr, align 8
  %40 = load i64, i64* %top.addr, align 8
  %41 = call i64 @nish_arena_mark()
  %42 = call i8* @encodeLimbs(i64 %36, i64 %37, i64 %38, i64 %39, i64 %40)
  %43 = call i8* @nish_arena_keep(i64 %41, i8* %42)
  %44 = call i32 @check(i8* bitcast ({ i64, [35 x i8] }* @.str.12 to i8*), i8* %43, i8* bitcast ({ i64, [65 x i8] }* @.str.13 to i8*))
  %45 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %35, i32 %44)
  %46 = extractvalue { i32, i1 } %45, 0
  %47 = extractvalue { i32, i1 } %45, 1
  br i1 %47, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %46, i32* %failed.addr, align 4
  %48 = load i32, i32* %failed.addr, align 4
  %49 = load i64, i64* %top.addr, align 8
  %50 = load i64, i64* %top.addr, align 8
  %51 = load i64, i64* %less.addr, align 8
  %52 = load i64, i64* %top.addr, align 8
  %53 = load i64, i64* %top.addr, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @encodeLimbs(i64 %49, i64 %50, i64 %51, i64 %52, i64 %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i32 @check(i8* bitcast ({ i64, [35 x i8] }* @.str.14 to i8*), i8* %56, i8* bitcast ({ i64, [65 x i8] }* @.str.15 to i8*))
  %58 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %48, i32 %57)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %59, i32* %failed.addr, align 4
  %61 = load i32, i32* %failed.addr, align 4
  %62 = load i64, i64* %top.addr, align 8
  %63 = load i64, i64* %top.addr, align 8
  %64 = load i64, i64* %top.addr, align 8
  %65 = load i64, i64* %less.addr, align 8
  %66 = load i64, i64* %top.addr, align 8
  %67 = call i64 @nish_arena_mark()
  %68 = call i8* @encodeLimbs(i64 %62, i64 %63, i64 %64, i64 %65, i64 %66)
  %69 = call i8* @nish_arena_keep(i64 %67, i8* %68)
  %70 = call i32 @check(i8* bitcast ({ i64, [35 x i8] }* @.str.16 to i8*), i8* %69, i8* bitcast ({ i64, [65 x i8] }* @.str.17 to i8*))
  %71 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %70)
  %72 = extractvalue { i32, i1 } %71, 0
  %73 = extractvalue { i32, i1 } %71, 1
  br i1 %73, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %72, i32* %failed.addr, align 4
  %74 = load i32, i32* %failed.addr, align 4
  %75 = load i64, i64* %top.addr, align 8
  %76 = load i64, i64* %top.addr, align 8
  %77 = load i64, i64* %top.addr, align 8
  %78 = load i64, i64* %top.addr, align 8
  %79 = load i64, i64* %less.addr, align 8
  %80 = call i64 @nish_arena_mark()
  %81 = call i8* @encodeLimbs(i64 %75, i64 %76, i64 %77, i64 %78, i64 %79)
  %82 = call i8* @nish_arena_keep(i64 %80, i8* %81)
  %83 = call i32 @check(i8* bitcast ({ i64, [35 x i8] }* @.str.18 to i8*), i8* %82, i8* bitcast ({ i64, [65 x i8] }* @.str.19 to i8*))
  %84 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %74, i32 %83)
  %85 = extractvalue { i32, i1 } %84, 0
  %86 = extractvalue { i32, i1 } %84, 1
  br i1 %86, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %85, i32* %failed.addr, align 4
  %87 = load i32, i32* %failed.addr, align 4
  %88 = load i64, i64* %over.addr, align 8
  %89 = load i64, i64* %top.addr, align 8
  %90 = load i64, i64* %top.addr, align 8
  %91 = call i64 @nish_arena_mark()
  %92 = call i8* @encodeLimbs(i64 0, i64 %88, i64 %89, i64 %90, i64 0)
  %93 = call i8* @nish_arena_keep(i64 %91, i8* %92)
  %94 = call i32 @check(i8* bitcast ({ i64, [45 x i8] }* @.str.20 to i8*), i8* %93, i8* bitcast ({ i64, [65 x i8] }* @.str.21 to i8*))
  %95 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %87, i32 %94)
  %96 = extractvalue { i32, i1 } %95, 0
  %97 = extractvalue { i32, i1 } %95, 1
  br i1 %97, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %96, i32* %failed.addr, align 4
  %98 = load i32, i32* %failed.addr, align 4
  %99 = load i64, i64* %over.addr, align 8
  %100 = load i64, i64* %top.addr, align 8
  %101 = load i64, i64* %top.addr, align 8
  %102 = load i64, i64* %top.addr, align 8
  %103 = call i64 @nish_arena_mark()
  %104 = call i8* @encodeLimbs(i64 5, i64 %99, i64 %100, i64 %101, i64 %102)
  %105 = call i8* @nish_arena_keep(i64 %103, i8* %104)
  %106 = call i32 @check(i8* bitcast ({ i64, [28 x i8] }* @.str.22 to i8*), i8* %105, i8* bitcast ({ i64, [65 x i8] }* @.str.23 to i8*))
  %107 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %98, i32 %106)
  %108 = extractvalue { i32, i1 } %107, 0
  %109 = extractvalue { i32, i1 } %107, 1
  br i1 %109, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i32 %108, i32* %failed.addr, align 4
  %110 = load i32, i32* %failed.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %110

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #2 {
entry:
  %failed.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %failed.addr, align 4
  %0 = load i32, i32* %failed.addr, align 4
  %1 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.25 to i8*))
  %2 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.26 to i8*))
  %3 = call %struct.nish_array* @ladder(%struct.nish_array* %1, %struct.nish_array* %2)
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @toHex(%struct.nish_array* %3)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  %7 = call i32 @check(i8* bitcast ({ i64, [28 x i8] }* @.str.24 to i8*), i8* %6, i8* bitcast ({ i64, [65 x i8] }* @.str.27 to i8*))
  %8 = add nsw i32 %0, %7
  store i32 %8, i32* %failed.addr, align 4
  %9 = load i32, i32* %failed.addr, align 4
  %10 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.29 to i8*))
  %11 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.30 to i8*))
  %12 = call %struct.nish_array* @ladder(%struct.nish_array* %10, %struct.nish_array* %11)
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @toHex(%struct.nish_array* %12)
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  %16 = call i32 @check(i8* bitcast ({ i64, [29 x i8] }* @.str.28 to i8*), i8* %15, i8* bitcast ({ i64, [65 x i8] }* @.str.31 to i8*))
  %17 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %16)
  %18 = extractvalue { i32, i1 } %17, 0
  %19 = extractvalue { i32, i1 } %17, 1
  br i1 %19, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %18, i32* %failed.addr, align 4
  %20 = load i32, i32* %failed.addr, align 4
  %21 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.33 to i8*))
  %22 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.34 to i8*))
  %23 = call %struct.nish_array* @ladder(%struct.nish_array* %21, %struct.nish_array* %22)
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @toHex(%struct.nish_array* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  %27 = call i32 @check(i8* bitcast ({ i64, [34 x i8] }* @.str.32 to i8*), i8* %26, i8* bitcast ({ i64, [65 x i8] }* @.str.35 to i8*))
  %28 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %20, i32 %27)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %29, i32* %failed.addr, align 4
  %31 = load i32, i32* %failed.addr, align 4
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @iterate(i32 1000, i1 false)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  %35 = call i32 @check(i8* bitcast ({ i64, [36 x i8] }* @.str.36 to i8*), i8* %34, i8* bitcast ({ i64, [65 x i8] }* @.str.37 to i8*))
  %36 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %31, i32 %35)
  %37 = extractvalue { i32, i1 } %36, 0
  %38 = extractvalue { i32, i1 } %36, 1
  br i1 %38, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %37, i32* %failed.addr, align 4
  %39 = load i32, i32* %failed.addr, align 4
  %40 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.25 to i8*))
  %41 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.26 to i8*))
  %42 = call %struct.nish_array* @ladder51(%struct.nish_array* %40, %struct.nish_array* %41)
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @toHex(%struct.nish_array* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  %46 = call i32 @check(i8* bitcast ({ i64, [40 x i8] }* @.str.38 to i8*), i8* %45, i8* bitcast ({ i64, [65 x i8] }* @.str.27 to i8*))
  %47 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %39, i32 %46)
  %48 = extractvalue { i32, i1 } %47, 0
  %49 = extractvalue { i32, i1 } %47, 1
  br i1 %49, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %48, i32* %failed.addr, align 4
  %50 = load i32, i32* %failed.addr, align 4
  %51 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.29 to i8*))
  %52 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.30 to i8*))
  %53 = call %struct.nish_array* @ladder51(%struct.nish_array* %51, %struct.nish_array* %52)
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @toHex(%struct.nish_array* %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  %57 = call i32 @check(i8* bitcast ({ i64, [41 x i8] }* @.str.39 to i8*), i8* %56, i8* bitcast ({ i64, [65 x i8] }* @.str.31 to i8*))
  %58 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %50, i32 %57)
  %59 = extractvalue { i32, i1 } %58, 0
  %60 = extractvalue { i32, i1 } %58, 1
  br i1 %60, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %59, i32* %failed.addr, align 4
  %61 = load i32, i32* %failed.addr, align 4
  %62 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.33 to i8*))
  %63 = call %struct.nish_array* @fromHex(i8* bitcast ({ i64, [65 x i8] }* @.str.34 to i8*))
  %64 = call %struct.nish_array* @ladder51(%struct.nish_array* %62, %struct.nish_array* %63)
  %65 = call i64 @nish_arena_mark()
  %66 = call i8* @toHex(%struct.nish_array* %64)
  %67 = call i8* @nish_arena_keep(i64 %65, i8* %66)
  %68 = call i32 @check(i8* bitcast ({ i64, [46 x i8] }* @.str.40 to i8*), i8* %67, i8* bitcast ({ i64, [65 x i8] }* @.str.35 to i8*))
  %69 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %61, i32 %68)
  %70 = extractvalue { i32, i1 } %69, 0
  %71 = extractvalue { i32, i1 } %69, 1
  br i1 %71, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %70, i32* %failed.addr, align 4
  %72 = load i32, i32* %failed.addr, align 4
  %73 = call i64 @nish_arena_mark()
  %74 = call i8* @iterate(i32 1000, i1 true)
  %75 = call i8* @nish_arena_keep(i64 %73, i8* %74)
  %76 = call i32 @check(i8* bitcast ({ i64, [48 x i8] }* @.str.41 to i8*), i8* %75, i8* bitcast ({ i64, [65 x i8] }* @.str.37 to i8*))
  %77 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %72, i32 %76)
  %78 = extractvalue { i32, i1 } %77, 0
  %79 = extractvalue { i32, i1 } %77, 1
  br i1 %79, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %78, i32* %failed.addr, align 4
  %80 = load i32, i32* %failed.addr, align 4
  %81 = call i32 @checkEncode51()
  %82 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %80, i32 %81)
  %83 = extractvalue { i32, i1 } %82, 0
  %84 = extractvalue { i32, i1 } %82, 1
  br i1 %84, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %83

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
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
!10 = !{!9, !8, i64 16}
!11 = !{!"element i64", !6, i64 0}
!12 = !{!11, !11, i64 0}
!13 = !{!9, !7, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{!"element i8", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"element ptr", !6, i64 0}
!18 = !{!17, !17, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
