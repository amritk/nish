%struct.Coverage = type { %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, double }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"0123456789abcdef\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"??\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" at \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"4 pixels\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"a quarter to the right\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"half a pixel to the right\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"3 pixels and a half\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a tenth of a pixel\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"a hole\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"no point on the curve\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"two parts\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nothing\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"nothing at no scale\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"nothing at a scale below none\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"no scale\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"a scale below none\00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a scale that is no number\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a shift that is no number\00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"the largest side\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"a side that is larger\00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [21 x i8] } { i64 20, [21 x i8] c"covered to each side\00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"outside: \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c" edges: \00" }, align 8
@.str.28 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.29 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.30 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"the widest\00" }, align 8
@.str.31 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a pixel too wide\00" }, align 8
@.str.32 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"the highest\00" }, align 8
@.str.33 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"a pixel too high\00" }, align 8
@.str.34 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"two bars a pixel apart\00" }, align 8
@.str.35 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"an arm on a stem\00" }, align 8
@.str.36 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"a start on the last point\00" }, align 8
@.str.37 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"a start halfway to the last point\00" }, align 8
@.str.38 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"far to the right: \00" }, align 8
@.str.39 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"tests/fonts/roboto-subset.ttf\00" }, align 8
@.str.40 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/fonts/roboto-subset.ttf is not there\00" }, align 8
@.str.41 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"ag&@\00" }, align 8
@.str.42 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" at 14\00" }, align 8
@.str.43 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"R at 12 and \00" }, align 8
@.str.44 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" quarters\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare noundef i32 @nish.Coverage.at(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Coverage.open(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare noundef zeroext i1 @nish.Coverage.line(%struct.Coverage* noundef nonnull align 8 dereferenceable(40) nocapture, double noundef, double noundef, double noundef, double noundef) #0
declare void @nish.Coverage.span(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture, i32 noundef, double noundef, double noundef, double noundef, i32 noundef) #0
declare void @nish.Coverage.close(%struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture) #2
declare noundef zeroext i1 @nish.coverGlyph(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, double noundef, double noundef, %struct.Coverage* noundef nonnull align 8 dereferenceable(40)) #0
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #2
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #2
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @madeFont(i1 noundef zeroext, i1 noundef zeroext) #0
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #2
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #3
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #2
declare noundef i32 @nish.Font.entry(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6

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

define internal noundef nonnull align 8 i8* @two(i32 noundef %v) #0 {
entry:
  %high.addr = alloca i32, align 4
  %low.addr = alloca i32, align 4
  %0 = ashr i32 %v, 4
  store i32 %0, i32* %high.addr, align 4
  %1 = and i32 %v, 15
  store i32 %1, i32* %low.addr, align 4
  %2 = load i32, i32* %high.addr, align 4
  %3 = icmp sge i32 %2, 0
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load i32, i32* %high.addr, align 4
  %5 = icmp slt i32 %4, 16
  br label %land.end

land.end:
  %6 = phi i1 [ false, %entry ], [ %5, %land.rhs ]
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  %7 = bitcast i8* bitcast ({ i64, [17 x i8] }* @.str.0 to i8*) to i64*
  %8 = load i64, i64* %7, align 8
  %9 = load i32, i32* %high.addr, align 4
  %10 = sext i32 %9 to i64
  %11 = load i32, i32* %high.addr, align 4
  %12 = add nsw i32 %11, 1
  %13 = sext i32 %12 to i64
  %14 = icmp ule i64 %10, %13
  %15 = icmp ule i64 %13, %8
  %16 = and i1 %14, %15
  br i1 %16, label %slice.ok, label %slice.fail

slice.fail:
  call void @nish_panic_slice(i64 %10, i64 %13, i64 %8)
  unreachable

slice.ok:
  %17 = sub i64 %13, %10
  %18 = getelementptr inbounds i8, i8* bitcast ({ i64, [17 x i8] }* @.str.0 to i8*), i64 8
  %19 = getelementptr inbounds i8, i8* %18, i64 %10
  %20 = call i8* @nish_str_new(i8* %19, i64 %17)
  %21 = bitcast i8* bitcast ({ i64, [17 x i8] }* @.str.0 to i8*) to i64*
  %22 = load i64, i64* %21, align 8
  %23 = load i32, i32* %low.addr, align 4
  %24 = sext i32 %23 to i64
  %25 = load i32, i32* %low.addr, align 4
  %26 = add nsw i32 %25, 1
  %27 = sext i32 %26 to i64
  %28 = icmp ule i64 %24, %27
  %29 = icmp ule i64 %27, %22
  %30 = and i1 %28, %29
  br i1 %30, label %slice.ok.1, label %slice.fail.1

slice.fail.1:
  call void @nish_panic_slice(i64 %24, i64 %27, i64 %22)
  unreachable

slice.ok.1:
  %31 = sub i64 %27, %24
  %32 = getelementptr inbounds i8, i8* bitcast ({ i64, [17 x i8] }* @.str.0 to i8*), i64 8
  %33 = getelementptr inbounds i8, i8* %32, i64 %24
  %34 = call i8* @nish_str_new(i8* %33, i64 %31)
  %35 = call i8* @nish_str_concat(i8* %20, i8* %34)
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %36 = phi i8* [ %35, %slice.ok.1 ], [ bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), %cond.false ]
  ret i8* %36
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %title, %struct.Coverage* noundef nonnull readonly align 8 dereferenceable(40) nocapture %c) #0 {
entry:
  %y.addr = alloca i32, align 4
  %row.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %x.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %1 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 4
  %2 = load i32, i32* %1, align 4, !tbaa !6
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %0, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %6 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 5
  %7 = load i32, i32* %6, align 4, !tbaa !7
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %5, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %11 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 2
  %12 = load i32, i32* %11, align 4, !tbaa !8
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %10, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %16 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 3
  %17 = load i32, i32* %16, align 4, !tbaa !9
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  call void @nish_print(i8* %19)
  store i32 0, i32* %y.addr, align 4
  br label %for.cond

for.cond:
  %20 = load i32, i32* %y.addr, align 4
  %21 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 5
  %22 = load i32, i32* %21, align 4, !tbaa !7
  %23 = icmp slt i32 %20, %22
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %25 = load i8*, i8** %24, align 8
  %26 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %27 = load i64, i64* %26, align 8
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %row.addr, align 8
  store i32 0, i32* %x.addr, align 4
  br label %for.cond.1

for.cond.1:
  %31 = load i32, i32* %x.addr, align 4
  %32 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 4
  %33 = load i32, i32* %32, align 4, !tbaa !6
  %34 = icmp slt i32 %31, %33
  br i1 %34, label %for.body.1, label %for.end.1

for.body.1:
  %35 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %36 = load i32, i32* %x.addr, align 4
  %37 = load i32, i32* %y.addr, align 4
  %38 = call i32 @nish.Coverage.at(%struct.Coverage* %c, i32 %36, i32 %37)
  %39 = call i64 @nish_arena_mark()
  %40 = call i8* @two(i32 %38)
  %41 = call i8* @nish_arena_keep(i64 %39, i8* %40)
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 1
  %45 = load i64, i64* %44, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %46 = icmp eq i64 %43, %45
  br i1 %46, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %35, i64 8)
  br label %push.store

push.store:
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %35, i64 0, i32 2
  %48 = load i8*, i8** %47, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %49 = bitcast i8* %48 to i8**
  %50 = getelementptr inbounds i8*, i8** %49, i64 %43
  store i8* %41, i8** %50, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %51 = add i64 %43, 1
  store i64 %51, i64* %42, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %52 = trunc i64 %51 to i32
  br label %for.inc.1

for.inc.1:
  %53 = load i32, i32* %x.addr, align 4
  %54 = add nsw i32 %53, 1
  store i32 %54, i32* %x.addr, align 4
  br label %for.cond.1

for.end.1:
  %55 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 0
  %57 = load i64, i64* %56, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %58 = bitcast i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*) to i64*
  %59 = load i64, i64* %58, align 8
  %60 = sub i64 %57, 1
  %61 = mul i64 %59, %60
  %62 = icmp eq i64 %57, 0
  %63 = select i1 %62, i64 0, i64 %61
  store i64 %63, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %64 = load i64, i64* %join.at, align 8
  %65 = icmp ult i64 %64, %57
  br i1 %65, label %join.sum.body, label %join.copy

join.sum.body:
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %67 = load i8*, i8** %66, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %68 = bitcast i8* %67 to i8**
  %69 = getelementptr inbounds i8*, i8** %68, i64 %64
  %70 = load i8*, i8** %69, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %71 = load i64, i64* %join.total, align 8
  %72 = bitcast i8* %70 to i64*
  %73 = load i64, i64* %72, align 8
  %74 = add i64 %71, %73
  store i64 %74, i64* %join.total, align 8
  %75 = add i64 %64, 1
  store i64 %75, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %76 = load i64, i64* %join.total, align 8
  %77 = icmp ugt i64 %76, 2147483647
  %78 = add i64 %76, 9
  %79 = select i1 %77, i64 4611686018427387904, i64 %78
  %80 = call i8* @nish_alloc_struct(i64 %79)
  %81 = bitcast i8* %80 to i64*
  store i64 %76, i64* %81, align 8
  %82 = getelementptr inbounds i8, i8* %80, i64 8
  store i8* %82, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %83 = load i64, i64* %join.at, align 8
  %84 = icmp ult i64 %83, %57
  br i1 %84, label %join.part, label %join.end

join.part:
  %85 = load i8*, i8** %join.p, align 8
  %86 = icmp eq i64 %83, 0
  %87 = select i1 %86, i64 0, i64 %59
  %88 = getelementptr inbounds i8, i8* bitcast ({ i64, [1 x i8] }* @.str.6 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %85, i8* %88, i64 %87, i1 false)
  %89 = getelementptr inbounds i8, i8* %85, i64 %87
  %90 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %55, i64 0, i32 2
  %91 = load i8*, i8** %90, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %92 = bitcast i8* %91 to i8**
  %93 = getelementptr inbounds i8*, i8** %92, i64 %83
  %94 = load i8*, i8** %93, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %95 = bitcast i8* %94 to i64*
  %96 = load i64, i64* %95, align 8
  %97 = getelementptr inbounds i8, i8* %94, i64 8
  %98 = icmp eq i64 %96, 1
  br i1 %98, label %join.byte, label %join.bulk

join.byte:
  %99 = load i8, i8* %97, align 1
  store i8 %99, i8* %89, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %89, i8* %97, i64 %96, i1 false)
  br label %join.next

join.next:
  %100 = getelementptr inbounds i8, i8* %89, i64 %96
  store i8* %100, i8** %join.p, align 8
  %101 = add i64 %83, 1
  store i64 %101, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %102 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %102, align 1
  call void @nish_print(i8* %80)
  %103 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %104 = load i8*, i8** %103, align 8
  %105 = icmp eq i8* %104, %25
  br i1 %105, label %pass.rewind, label %pass.free

pass.rewind:
  %106 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %27, i64* %106, align 8
  br label %pass.done

pass.free:
  %107 = ptrtoint i8* %25 to i64
  %108 = add i64 %107, %27
  call void @nish_arena_release(i64 %108)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %109 = load i32, i32* %y.addr, align 4
  %110 = add nsw i32 %109, 1
  store i32 %110, i32* %y.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @made() #0 {
entry:
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %draw.addr = alloca { i32, [3 x i64] }, align 8
  %nought.addr = alloca double, align 8
  %none.addr = alloca double, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @madeFont(i1 true, i1 true)
  %1 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %0)
  store %struct.nish_result.$Font.str* %1, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %2 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %3 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %2, i32 0, i32 0
  %4 = load i1, i1* %3, align 1
  %5 = xor i1 %4, true
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 false)
  br i1 %6, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %7 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %7, i32 0, i32 1
  %9 = load %struct.Font*, %struct.Font** %8, align 8
  store %struct.Font* %9, %struct.Font** %font.addr, align 8
  %10 = call i8* @nish_alloc_struct(i64 48)
  %11 = bitcast i8* %10 to %struct.Outline*
  %12 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 0
  store i32 0, i32* %12, align 4, !tbaa !24
  %13 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 1
  store i32 0, i32* %13, align 4, !tbaa !25
  %14 = call i8* @nish_alloc_struct(i64 24)
  %15 = bitcast i8* %14 to %struct.nish_array*
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %19 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 2
  store %struct.nish_array* %15, %struct.nish_array** %19, align 8, !tbaa !26
  %20 = call i8* @nish_alloc_struct(i64 24)
  %21 = bitcast i8* %20 to %struct.nish_array*
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  store i64 0, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 1
  store i64 0, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 2
  store i8* null, i8** %24, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %25 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 3
  store %struct.nish_array* %21, %struct.nish_array** %25, align 8, !tbaa !27
  %26 = call i8* @nish_alloc_struct(i64 24)
  %27 = bitcast i8* %26 to %struct.nish_array*
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 0
  store i64 0, i64* %28, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 1
  store i64 0, i64* %29, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %27, i64 0, i32 2
  store i8* null, i8** %30, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %31 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 4
  store %struct.nish_array* %27, %struct.nish_array** %31, align 8, !tbaa !28
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_array*
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 0
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 1
  store i64 0, i64* %35, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %36 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %33, i64 0, i32 2
  store i8* null, i8** %36, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %37 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 5
  store %struct.nish_array* %33, %struct.nish_array** %37, align 8, !tbaa !29
  %38 = getelementptr inbounds %struct.Outline, %struct.Outline* %11, i32 0, i32 6
  store i32 0, i32* %38, align 4, !tbaa !30
  store %struct.Outline* %11, %struct.Outline** %out.addr, align 8
  %39 = call i8* @nish_alloc_struct(i64 40)
  %40 = bitcast i8* %39 to %struct.Coverage*
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.nish_array*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  store i64 0, i64* %43, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 1
  store i64 0, i64* %44, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  store i8* null, i8** %45, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 0
  store %struct.nish_array* %42, %struct.nish_array** %46, align 8, !tbaa !31
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 0, i64* %49, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 0, i64* %50, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* null, i8** %51, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %52 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 1
  store %struct.nish_array* %48, %struct.nish_array** %52, align 8, !tbaa !32
  %53 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 2
  store i32 0, i32* %53, align 4, !tbaa !8
  %54 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 3
  store i32 0, i32* %54, align 4, !tbaa !9
  %55 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 4
  store i32 0, i32* %55, align 4, !tbaa !6
  %56 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 5
  store i32 0, i32* %56, align 4, !tbaa !7
  %57 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %40, i32 0, i32 6
  store double 0x0000000000000000, double* %57, align 8, !tbaa !33
  store %struct.Coverage* %40, %struct.Coverage** %c.addr, align 8
  %58 = insertvalue { i32, [3 x i64] } zeroinitializer, i32 1, 0
  %59 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %60 = ptrtoint %struct.Font* %59 to i64
  %61 = insertvalue { i32, [3 x i64] } %58, i64 %60, 1, 0
  %62 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %63 = ptrtoint %struct.Outline* %62 to i64
  %64 = insertvalue { i32, [3 x i64] } %61, i64 %63, 1, 1
  %65 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %66 = ptrtoint %struct.Coverage* %65 to i64
  %67 = insertvalue { i32, [3 x i64] } %64, i64 %66, 1, 2
  store { i32, [3 x i64] } %67, { i32, [3 x i64] }* %draw.addr, align 8
  store double 0x0000000000000000, double* %nought.addr, align 8
  %68 = load double, double* %nought.addr, align 8
  %69 = load double, double* %nought.addr, align 8
  %70 = fdiv double %68, %69
  store double %70, double* %none.addr, align 8
  %71 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %71, i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*), i32 1, double 0x3F847AE147AE147B, double 0x0000000000000000)
  %72 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %72, i8* bitcast ({ i64, [23 x i8] }* @.str.8 to i8*), i32 1, double 0x3F847AE147AE147B, double 0x3FD0000000000000)
  %73 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %73, i8* bitcast ({ i64, [26 x i8] }* @.str.9 to i8*), i32 1, double 0x3F847AE147AE147B, double 0x3FE0000000000000)
  %74 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %74, i8* bitcast ({ i64, [20 x i8] }* @.str.10 to i8*), i32 1, double 0x3F81EB851EB851EC, double 0x0000000000000000)
  %75 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %75, i8* bitcast ({ i64, [19 x i8] }* @.str.11 to i8*), i32 1, double 0x3F30624DD2F1A9FC, double 0x0000000000000000)
  %76 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %76, i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i32 0, double 0x3F847AE147AE147B, double 0x0000000000000000)
  %77 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %77, i8* bitcast ({ i64, [22 x i8] }* @.str.13 to i8*), i32 2, double 0x3F889374BC6A7EFA, double 0x0000000000000000)
  %78 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %78, i8* bitcast ({ i64, [10 x i8] }* @.str.14 to i8*), i32 5, double 0x3F847AE147AE147B, double 0x0000000000000000)
  %79 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %79, i8* bitcast ({ i64, [8 x i8] }* @.str.15 to i8*), i32 4, double 0x3F847AE147AE147B, double 0x0000000000000000)
  %80 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %80, i8* bitcast ({ i64, [20 x i8] }* @.str.16 to i8*), i32 4, double 0x0000000000000000, double 0x0000000000000000)
  %81 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %82 = fneg double 0x3F847AE147AE147B
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %81, i8* bitcast ({ i64, [30 x i8] }* @.str.17 to i8*), i32 4, double %82, double 0x0000000000000000)
  %83 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %83, i8* bitcast ({ i64, [9 x i8] }* @.str.18 to i8*), i32 1, double 0x0000000000000000, double 0x0000000000000000)
  %84 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %85 = fneg double 0x3F847AE147AE147B
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %84, i8* bitcast ({ i64, [19 x i8] }* @.str.19 to i8*), i32 1, double %85, double 0x0000000000000000)
  %86 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %87 = load double, double* %none.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %86, i8* bitcast ({ i64, [26 x i8] }* @.str.20 to i8*), i32 1, double %87, double 0x0000000000000000)
  %88 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %89 = load double, double* %none.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %88, i8* bitcast ({ i64, [26 x i8] }* @.str.21 to i8*), i32 1, double 0x3F847AE147AE147B, double %89)
  %90 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %91 = sitofp i32 2048 to double
  %92 = fdiv double %91, 0x4079000000000000
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %90, i8* bitcast ({ i64, [17 x i8] }* @.str.22 to i8*), i32 1, double %92, double 0x0000000000000000)
  %93 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  %94 = add nsw i32 2048, 1
  %95 = sitofp i32 %94 to double
  %96 = fdiv double %95, 0x4079000000000000
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %93, i8* bitcast ({ i64, [22 x i8] }* @.str.23 to i8*), i32 1, double %96, double 0x0000000000000000)
  %97 = load { i32, [3 x i64] }, { i32, [3 x i64] }* %draw.addr, align 8
  call void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %97, i8* bitcast ({ i64, [21 x i8] }* @.str.24 to i8*), i32 1, double 0x3F847AE147AE147B, double 0x0000000000000000)
  %98 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %99 = call i32 @nish.Coverage.at(%struct.Coverage* %98, i32 -1, i32 1)
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.25 to i8*), i8* %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %103 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %104 = call i32 @nish.Coverage.at(%struct.Coverage* %103, i32 1, i32 -1)
  %105 = call i8* @nish_str_from_i32(i32 %104)
  %106 = call i8* @nish_str_concat(i8* %102, i8* %105)
  %107 = call i8* @nish_str_concat(i8* %106, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %108 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %109 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %110 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %109, i32 0, i32 4
  %111 = load i32, i32* %110, align 4, !tbaa !6
  %112 = call i32 @nish.Coverage.at(%struct.Coverage* %108, i32 %111, i32 0)
  %113 = call i8* @nish_str_from_i32(i32 %112)
  %114 = call i8* @nish_str_concat(i8* %107, i8* %113)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %116 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %117 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %118 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %117, i32 0, i32 5
  %119 = load i32, i32* %118, align 4, !tbaa !7
  %120 = call i32 @nish.Coverage.at(%struct.Coverage* %116, i32 1, i32 %119)
  %121 = call i8* @nish_str_from_i32(i32 %120)
  %122 = call i8* @nish_str_concat(i8* %115, i8* %121)
  call void @nish_print(i8* %122)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @steps() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %side.addr = alloca double, align 8
  %edges.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %to.addr = alloca double, align 8
  %isDrawn.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !24
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !25
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !27
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !28
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !29
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !30
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 40)
  %30 = bitcast i8* %29 to %struct.Coverage*
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !31
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %42 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 1
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !32
  %43 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 2
  store i32 0, i32* %43, align 4, !tbaa !8
  %44 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 3
  store i32 0, i32* %44, align 4, !tbaa !9
  %45 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 4
  store i32 0, i32* %45, align 4, !tbaa !6
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 5
  store i32 0, i32* %46, align 4, !tbaa !7
  %47 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 6
  store double 0x0000000000000000, double* %47, align 8, !tbaa !33
  store %struct.Coverage* %30, %struct.Coverage** %c.addr, align 8
  %48 = sitofp i32 2048 to double
  store double %48, double* %side.addr, align 8
  store i32 254, i32* %edges.addr, align 4
  br label %for.cond

for.cond:
  %49 = load i32, i32* %edges.addr, align 4
  %50 = icmp sle i32 %49, 256
  br i1 %50, label %for.body, label %for.end

for.body:
  %51 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.clear(%struct.Outline* %51)
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %52 = load i32, i32* %i.addr, align 4
  %53 = load i32, i32* %edges.addr, align 4
  %54 = icmp slt i32 %52, %53
  br i1 %54, label %for.body.1, label %for.end.1

for.body.1:
  %55 = load i32, i32* %i.addr, align 4
  %56 = srem i32 %55, 2
  %57 = icmp eq i32 %56, 0
  br i1 %57, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %58 = load double, double* %side.addr, align 8
  br label %cond.end

cond.end:
  %59 = phi double [ 0x0000000000000000, %cond.true ], [ %58, %cond.false ]
  store double %59, double* %to.addr, align 8
  %60 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.point(%struct.Outline* %60, i32 1)
  %61 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %62 = load i32, i32* %i.addr, align 4
  %63 = load double, double* %to.addr, align 8
  %64 = load double, double* %to.addr, align 8
  call void @nish.Outline.place(%struct.Outline* %61, i32 %62, double %63, double %64)
  br label %for.inc.1

for.inc.1:
  %65 = load i32, i32* %i.addr, align 4
  %66 = add nsw i32 %65, 1
  store i32 %66, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %67 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %68 = load i32, i32* %edges.addr, align 4
  call void @nish.Outline.close(%struct.Outline* %67, i32 %68)
  %69 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %70 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %71 = call i1 @nish.coverGlyph(%struct.Outline* %69, double 0x3FF0000000000000, double 0x0000000000000000, %struct.Coverage* %70)
  store i1 %71, i1* %isDrawn.addr, align 1
  %72 = load i32, i32* %edges.addr, align 4
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %73, i8* bitcast ({ i64, [9 x i8] }* @.str.27 to i8*))
  %75 = load i1, i1* %isDrawn.addr, align 1
  %76 = select i1 %75, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %77 = call i8* @nish_str_concat(i8* %74, i8* %76)
  %78 = call i8* @nish_str_concat(i8* %77, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %79 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %80 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %79, i32 0, i32 4
  %81 = load i32, i32* %80, align 4, !tbaa !6
  %82 = call i8* @nish_str_from_i32(i32 %81)
  %83 = call i8* @nish_str_concat(i8* %78, i8* %82)
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %85 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %86 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %85, i32 0, i32 5
  %87 = load i32, i32* %86, align 4, !tbaa !7
  %88 = call i8* @nish_str_from_i32(i32 %87)
  %89 = call i8* @nish_str_concat(i8* %84, i8* %88)
  call void @nish_print(i8* %89)
  br label %for.inc

for.inc:
  %90 = load i32, i32* %edges.addr, align 4
  %91 = add nsw i32 %90, 2
  store i32 %91, i32* %edges.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @box(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture %out, double noundef %left, double noundef %bottom, double noundef %right, double noundef %top) #0 {
entry:
  %at.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Outline, %struct.Outline* %out, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !24
  store i32 %1, i32* %at.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %2 = load i32, i32* %i.addr, align 4
  %3 = icmp slt i32 %2, 4
  br i1 %3, label %for.body, label %for.end

for.body:
  call void @nish.Outline.point(%struct.Outline* %out, i32 1)
  br label %for.inc

for.inc:
  %4 = load i32, i32* %i.addr, align 4
  %5 = add nsw i32 %4, 1
  store i32 %5, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %6 = load i32, i32* %at.addr, align 4
  call void @nish.Outline.place(%struct.Outline* %out, i32 %6, double %left, double %bottom)
  %7 = load i32, i32* %at.addr, align 4
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 1)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish.Outline.place(%struct.Outline* %out, i32 %9, double %left, double %top)
  %11 = load i32, i32* %at.addr, align 4
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %11, i32 2)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @nish.Outline.place(%struct.Outline* %out, i32 %13, double %right, double %top)
  %15 = load i32, i32* %at.addr, align 4
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %15, i32 3)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  call void @nish.Outline.place(%struct.Outline* %out, i32 %17, double %right, double %bottom)
  %19 = load i32, i32* %at.addr, align 4
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %19, i32 4)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  call void @nish.Outline.close(%struct.Outline* %out, i32 %21)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @sides() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %over.addr = alloca double, align 8
  %draw.addr = alloca { i32, [2 x i64] }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !24
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !25
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !27
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !28
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !29
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !30
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 40)
  %30 = bitcast i8* %29 to %struct.Coverage*
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !31
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %42 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 1
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !32
  %43 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 2
  store i32 0, i32* %43, align 4, !tbaa !8
  %44 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 3
  store i32 0, i32* %44, align 4, !tbaa !9
  %45 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 4
  store i32 0, i32* %45, align 4, !tbaa !6
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 5
  store i32 0, i32* %46, align 4, !tbaa !7
  %47 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 6
  store double 0x0000000000000000, double* %47, align 8, !tbaa !33
  store %struct.Coverage* %30, %struct.Coverage** %c.addr, align 8
  %48 = sitofp i32 2048 to double
  %49 = fadd double %48, 0x3FF0000000000000
  store double %49, double* %over.addr, align 8
  %50 = insertvalue { i32, [2 x i64] } zeroinitializer, i32 1, 0
  %51 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %52 = ptrtoint %struct.Outline* %51 to i64
  %53 = insertvalue { i32, [2 x i64] } %50, i64 %52, 1, 0
  %54 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %55 = ptrtoint %struct.Coverage* %54 to i64
  %56 = insertvalue { i32, [2 x i64] } %53, i64 %55, 1, 1
  store { i32, [2 x i64] } %56, { i32, [2 x i64] }* %draw.addr, align 8
  %57 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %draw.addr, align 8
  %58 = sitofp i32 2048 to double
  call void @$ref.0.fr3.str.f64.f64.void.1({ i32, [2 x i64] } %57, i8* bitcast ({ i64, [11 x i8] }* @.str.30 to i8*), double %58, double 0x4024000000000000)
  %59 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %draw.addr, align 8
  %60 = load double, double* %over.addr, align 8
  call void @$ref.0.fr3.str.f64.f64.void.1({ i32, [2 x i64] } %59, i8* bitcast ({ i64, [17 x i8] }* @.str.31 to i8*), double %60, double 0x4024000000000000)
  %61 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %draw.addr, align 8
  %62 = sitofp i32 2048 to double
  call void @$ref.0.fr3.str.f64.f64.void.1({ i32, [2 x i64] } %61, i8* bitcast ({ i64, [12 x i8] }* @.str.32 to i8*), double 0x4024000000000000, double %62)
  %63 = load { i32, [2 x i64] }, { i32, [2 x i64] }* %draw.addr, align 8
  %64 = load double, double* %over.addr, align 8
  call void @$ref.0.fr3.str.f64.f64.void.1({ i32, [2 x i64] } %63, i8* bitcast ({ i64, [17 x i8] }* @.str.33 to i8*), double 0x4024000000000000, double %64)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @columns() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !24
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !25
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !27
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !28
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !29
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !30
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 40)
  %30 = bitcast i8* %29 to %struct.Coverage*
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !31
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %42 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 1
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !32
  %43 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 2
  store i32 0, i32* %43, align 4, !tbaa !8
  %44 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 3
  store i32 0, i32* %44, align 4, !tbaa !9
  %45 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 4
  store i32 0, i32* %45, align 4, !tbaa !6
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 5
  store i32 0, i32* %46, align 4, !tbaa !7
  %47 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 6
  store double 0x0000000000000000, double* %47, align 8, !tbaa !33
  store %struct.Coverage* %30, %struct.Coverage** %c.addr, align 8
  %48 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @box(%struct.Outline* %48, double 0x0000000000000000, double 0x0000000000000000, double 0x3FF0000000000000, double 0x3FF0000000000000)
  %49 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @box(%struct.Outline* %49, double 0x4000000000000000, double 0x0000000000000000, double 0x4008000000000000, double 0x3FF0000000000000)
  %50 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %51 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %52 = call i1 @nish.coverGlyph(%struct.Outline* %50, double 0x3FF0000000000000, double 0x0000000000000000, %struct.Coverage* %51)
  %53 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  call void @show(i8* bitcast ({ i64, [23 x i8] }* @.str.34 to i8*), %struct.Coverage* %53)
  %54 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.clear(%struct.Outline* %54)
  %55 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @box(%struct.Outline* %55, double 0x0000000000000000, double 0x0000000000000000, double 0x4000000000000000, double 0x4008000000000000)
  %56 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @box(%struct.Outline* %56, double 0x4000000000000000, double 0x3FF0000000000000, double 0x4014000000000000, double 0x3FF8000000000000)
  %57 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %58 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %59 = call i1 @nish.coverGlyph(%struct.Outline* %57, double 0x3FF0000000000000, double 0x0000000000000000, %struct.Coverage* %58)
  %60 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  call void @show(i8* bitcast ({ i64, [17 x i8] }* @.str.35 to i8*), %struct.Coverage* %60)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @starts() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %last.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !24
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !25
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !27
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !28
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !29
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !30
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 40)
  %30 = bitcast i8* %29 to %struct.Coverage*
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !31
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %42 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 1
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !32
  %43 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 2
  store i32 0, i32* %43, align 4, !tbaa !8
  %44 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 3
  store i32 0, i32* %44, align 4, !tbaa !9
  %45 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 4
  store i32 0, i32* %45, align 4, !tbaa !6
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 5
  store i32 0, i32* %46, align 4, !tbaa !7
  %47 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 6
  store double 0x0000000000000000, double* %47, align 8, !tbaa !33
  store %struct.Coverage* %30, %struct.Coverage** %c.addr, align 8
  store i32 1, i32* %last.addr, align 4
  br label %for.cond

for.cond:
  %48 = load i32, i32* %last.addr, align 4
  %49 = icmp sge i32 %48, 0
  br i1 %49, label %for.body, label %for.end

for.body:
  %50 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.clear(%struct.Outline* %50)
  %51 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.point(%struct.Outline* %51, i32 0)
  %52 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.point(%struct.Outline* %52, i32 1)
  %53 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %54 = load i32, i32* %last.addr, align 4
  call void @nish.Outline.point(%struct.Outline* %53, i32 %54)
  %55 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.place(%struct.Outline* %55, i32 0, double 0x0000000000000000, double 0x4024000000000000)
  %56 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.place(%struct.Outline* %56, i32 1, double 0x4024000000000000, double 0x4024000000000000)
  %57 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.place(%struct.Outline* %57, i32 2, double 0x4024000000000000, double 0x0000000000000000)
  %58 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.close(%struct.Outline* %58, i32 3)
  %59 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %60 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %61 = call i1 @nish.coverGlyph(%struct.Outline* %59, double 0x3FF0000000000000, double 0x0000000000000000, %struct.Coverage* %60)
  %62 = load i32, i32* %last.addr, align 4
  %63 = icmp eq i32 %62, 1
  br i1 %63, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %64 = phi i8* [ bitcast ({ i64, [26 x i8] }* @.str.36 to i8*), %cond.true ], [ bitcast ({ i64, [34 x i8] }* @.str.37 to i8*), %cond.false ]
  %65 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  call void @show(i8* %64, %struct.Coverage* %65)
  br label %for.inc

for.inc:
  %66 = load i32, i32* %last.addr, align 4
  %67 = sub nsw i32 %66, 1
  store i32 %67, i32* %last.addr, align 4
  br label %for.cond

for.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @far() #0 {
entry:
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %isDrawn.addr = alloca i1, align 1
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 48)
  %1 = bitcast i8* %0 to %struct.Outline*
  %2 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !24
  %3 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 1
  store i32 0, i32* %3, align 4, !tbaa !25
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_array*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  store i64 0, i64* %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  store i8* null, i8** %8, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %9 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 2
  store %struct.nish_array* %5, %struct.nish_array** %9, align 8, !tbaa !26
  %10 = call i8* @nish_alloc_struct(i64 24)
  %11 = bitcast i8* %10 to %struct.nish_array*
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  store i64 0, i64* %12, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 1
  store i64 0, i64* %13, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 2
  store i8* null, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %15 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %15, align 8, !tbaa !27
  %16 = call i8* @nish_alloc_struct(i64 24)
  %17 = bitcast i8* %16 to %struct.nish_array*
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  store i64 0, i64* %18, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  store i64 0, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  store i8* null, i8** %20, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %21 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 4
  store %struct.nish_array* %17, %struct.nish_array** %21, align 8, !tbaa !28
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_array*
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  store i64 0, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  store i64 0, i64* %25, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  store i8* null, i8** %26, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 5
  store %struct.nish_array* %23, %struct.nish_array** %27, align 8, !tbaa !29
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %1, i32 0, i32 6
  store i32 0, i32* %28, align 4, !tbaa !30
  store %struct.Outline* %1, %struct.Outline** %out.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 40)
  %30 = bitcast i8* %29 to %struct.Coverage*
  %31 = call i8* @nish_alloc_struct(i64 24)
  %32 = bitcast i8* %31 to %struct.nish_array*
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 0
  store i64 0, i64* %33, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 1
  store i64 0, i64* %34, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %32, i64 0, i32 2
  store i8* null, i8** %35, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %36 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 0
  store %struct.nish_array* %32, %struct.nish_array** %36, align 8, !tbaa !31
  %37 = call i8* @nish_alloc_struct(i64 24)
  %38 = bitcast i8* %37 to %struct.nish_array*
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  store i64 0, i64* %39, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 1
  store i64 0, i64* %40, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  store i8* null, i8** %41, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %42 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 1
  store %struct.nish_array* %38, %struct.nish_array** %42, align 8, !tbaa !32
  %43 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 2
  store i32 0, i32* %43, align 4, !tbaa !8
  %44 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 3
  store i32 0, i32* %44, align 4, !tbaa !9
  %45 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 4
  store i32 0, i32* %45, align 4, !tbaa !6
  %46 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 5
  store i32 0, i32* %46, align 4, !tbaa !7
  %47 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %30, i32 0, i32 6
  store double 0x0000000000000000, double* %47, align 8, !tbaa !33
  store %struct.Coverage* %30, %struct.Coverage** %c.addr, align 8
  %48 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.point(%struct.Outline* %48, i32 1)
  %49 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.place(%struct.Outline* %49, i32 0, double 0x40DFFFC000000000, double 0x0000000000000000)
  %50 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  call void @nish.Outline.close(%struct.Outline* %50, i32 1)
  %51 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %52 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %53 = call i1 @nish.coverGlyph(%struct.Outline* %51, double 0x408F400000000000, double 0x0000000000000000, %struct.Coverage* %52)
  store i1 %53, i1* %isDrawn.addr, align 1
  %54 = load i1, i1* %isDrawn.addr, align 1
  %55 = select i1 %54, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.38 to i8*), i8* %55)
  %57 = call i8* @nish_str_concat(i8* %56, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %58 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %59 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %58, i32 0, i32 4
  %60 = load i32, i32* %59, align 4, !tbaa !6
  %61 = call i8* @nish_str_from_i32(i32 %60)
  %62 = call i8* @nish_str_concat(i8* %57, i8* %61)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %64 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %65 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %64, i32 0, i32 5
  %66 = load i32, i32* %65, align 4, !tbaa !7
  %67 = call i8* @nish_str_from_i32(i32 %66)
  %68 = call i8* @nish_str_concat(i8* %63, i8* %67)
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*))
  %70 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %71 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %70, i32 0, i32 2
  %72 = load i32, i32* %71, align 4, !tbaa !8
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %69, i8* %73)
  %75 = call i8* @nish_str_concat(i8* %74, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %76 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %77 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %76, i32 0, i32 3
  %78 = load i32, i32* %77, align 4, !tbaa !9
  %79 = call i8* @nish_str_from_i32(i32 %78)
  %80 = call i8* @nish_str_concat(i8* %75, i8* %79)
  call void @nish_print(i8* %80)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @roboto() #0 {
entry:
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %out.addr = alloca %struct.Outline*, align 8
  %c.addr = alloca %struct.Coverage*, align 8
  %text.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %quarter.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [30 x i8] }* @.str.39 to i8*), %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.u8.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.u8.i32* %3, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %8 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [43 x i8] }* @.str.40 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %13 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = call %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* %15)
  store %struct.nish_result.$Font.str* %16, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %17 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %17, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  %20 = xor i1 %19, true
  %21 = call i1 @llvm.expect.i1(i1 %20, i1 false)
  br i1 %21, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %22 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %23 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %22, i32 0, i32 1
  %24 = load %struct.Font*, %struct.Font** %23, align 8
  store %struct.Font* %24, %struct.Font** %font.addr, align 8
  %25 = call i8* @nish_alloc_struct(i64 48)
  %26 = bitcast i8* %25 to %struct.Outline*
  %27 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 0
  store i32 0, i32* %27, align 4, !tbaa !24
  %28 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 1
  store i32 0, i32* %28, align 4, !tbaa !25
  %29 = call i8* @nish_alloc_struct(i64 24)
  %30 = bitcast i8* %29 to %struct.nish_array*
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 0
  store i64 0, i64* %31, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 1
  store i64 0, i64* %32, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %30, i64 0, i32 2
  store i8* null, i8** %33, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %34 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 2
  store %struct.nish_array* %30, %struct.nish_array** %34, align 8, !tbaa !26
  %35 = call i8* @nish_alloc_struct(i64 24)
  %36 = bitcast i8* %35 to %struct.nish_array*
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 0
  store i64 0, i64* %37, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 1
  store i64 0, i64* %38, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %36, i64 0, i32 2
  store i8* null, i8** %39, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %40 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 3
  store %struct.nish_array* %36, %struct.nish_array** %40, align 8, !tbaa !27
  %41 = call i8* @nish_alloc_struct(i64 24)
  %42 = bitcast i8* %41 to %struct.nish_array*
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  store i64 0, i64* %43, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 1
  store i64 0, i64* %44, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  store i8* null, i8** %45, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %46 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 4
  store %struct.nish_array* %42, %struct.nish_array** %46, align 8, !tbaa !28
  %47 = call i8* @nish_alloc_struct(i64 24)
  %48 = bitcast i8* %47 to %struct.nish_array*
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  store i64 0, i64* %49, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 1
  store i64 0, i64* %50, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  store i8* null, i8** %51, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %52 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 5
  store %struct.nish_array* %48, %struct.nish_array** %52, align 8, !tbaa !29
  %53 = getelementptr inbounds %struct.Outline, %struct.Outline* %26, i32 0, i32 6
  store i32 0, i32* %53, align 4, !tbaa !30
  store %struct.Outline* %26, %struct.Outline** %out.addr, align 8
  %54 = call i8* @nish_alloc_struct(i64 40)
  %55 = bitcast i8* %54 to %struct.Coverage*
  %56 = call i8* @nish_alloc_struct(i64 24)
  %57 = bitcast i8* %56 to %struct.nish_array*
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  store i64 0, i64* %58, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %59 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 1
  store i64 0, i64* %59, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  store i8* null, i8** %60, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %61 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 0
  store %struct.nish_array* %57, %struct.nish_array** %61, align 8, !tbaa !31
  %62 = call i8* @nish_alloc_struct(i64 24)
  %63 = bitcast i8* %62 to %struct.nish_array*
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 0
  store i64 0, i64* %64, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 1
  store i64 0, i64* %65, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %63, i64 0, i32 2
  store i8* null, i8** %66, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %67 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 1
  store %struct.nish_array* %63, %struct.nish_array** %67, align 8, !tbaa !32
  %68 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 2
  store i32 0, i32* %68, align 4, !tbaa !8
  %69 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 3
  store i32 0, i32* %69, align 4, !tbaa !9
  %70 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 4
  store i32 0, i32* %70, align 4, !tbaa !6
  %71 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 5
  store i32 0, i32* %71, align 4, !tbaa !7
  %72 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %55, i32 0, i32 6
  store double 0x0000000000000000, double* %72, align 8, !tbaa !33
  store %struct.Coverage* %55, %struct.Coverage** %c.addr, align 8
  store i8* bitcast ({ i64, [5 x i8] }* @.str.41 to i8*), i8** %text.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %73 = load i32, i32* %i.addr, align 4
  %74 = load i8*, i8** %text.addr, align 8
  %75 = bitcast i8* %74 to i64*
  %76 = load i64, i64* %75, align 8
  %77 = trunc i64 %76 to i32
  %78 = icmp slt i32 %73, %77
  br i1 %78, label %for.body, label %for.end

for.body:
  %79 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %80 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %81 = load i8*, i8** %text.addr, align 8
  %82 = load i32, i32* %i.addr, align 4
  %83 = sext i32 %82 to i64
  %84 = getelementptr inbounds i8, i8* %81, i64 8
  %85 = getelementptr inbounds i8, i8* %84, i64 %83
  %86 = load i8, i8* %85, align 1
  %87 = zext i8 %86 to i32
  %88 = call i32 @nish.Font.glyphOf(%struct.Font* %80, i32 %87)
  %89 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %90 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %79, i32 %88, %struct.Outline* %89)
  %91 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %90, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  %93 = xor i1 %92, true
  %94 = call i1 @llvm.expect.i1(i1 %93, i1 false)
  br i1 %94, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %95 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %96 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %97 = getelementptr inbounds %struct.Font, %struct.Font* %96, i32 0, i32 3
  %98 = load i32, i32* %97, align 4, !tbaa !36
  %99 = sitofp i32 %98 to double
  %100 = fdiv double 0x402C000000000000, %99
  %101 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %102 = call i1 @nish.coverGlyph(%struct.Outline* %95, double %100, double 0x0000000000000000, %struct.Coverage* %101)
  %103 = load i8*, i8** %text.addr, align 8
  %104 = bitcast i8* %103 to i64*
  %105 = load i64, i64* %104, align 8
  %106 = load i32, i32* %i.addr, align 4
  %107 = sext i32 %106 to i64
  %108 = load i32, i32* %i.addr, align 4
  %109 = add nsw i32 %108, 1
  %110 = sext i32 %109 to i64
  %111 = sub i64 %110, %107
  %112 = getelementptr inbounds i8, i8* %103, i64 8
  %113 = getelementptr inbounds i8, i8* %112, i64 %107
  %114 = call i8* @nish_str_new(i8* %113, i64 %111)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [7 x i8] }* @.str.42 to i8*))
  %116 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  call void @show(i8* %115, %struct.Coverage* %116)
  br label %for.inc

for.inc:
  %117 = load i32, i32* %i.addr, align 4
  %118 = add nsw i32 %117, 1
  store i32 %118, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %119 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %120 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %121 = call i32 @nish.Font.glyphOf(%struct.Font* %120, i32 82)
  %122 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %123 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %119, i32 %121, %struct.Outline* %122)
  %124 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %123, i32 0, i32 0
  %125 = load i1, i1* %124, align 1
  %126 = xor i1 %125, true
  %127 = call i1 @llvm.expect.i1(i1 %126, i1 false)
  br i1 %127, label %if.then.3, label %if.end.3

if.then.3:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.3:
  store i32 0, i32* %quarter.addr, align 4
  br label %for.cond.1

for.cond.1:
  %128 = load i32, i32* %quarter.addr, align 4
  %129 = icmp slt i32 %128, 4
  br i1 %129, label %for.body.1, label %for.end.1

for.body.1:
  %130 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %131 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %132 = getelementptr inbounds %struct.Font, %struct.Font* %131, i32 0, i32 3
  %133 = load i32, i32* %132, align 4, !tbaa !36
  %134 = sitofp i32 %133 to double
  %135 = fdiv double 0x4028000000000000, %134
  %136 = load i32, i32* %quarter.addr, align 4
  %137 = sitofp i32 %136 to double
  %138 = fdiv double %137, 0x4010000000000000
  %139 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  %140 = call i1 @nish.coverGlyph(%struct.Outline* %130, double %135, double %138, %struct.Coverage* %139)
  %141 = load i32, i32* %quarter.addr, align 4
  %142 = call i8* @nish_str_from_i32(i32 %141)
  %143 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.43 to i8*), i8* %142)
  %144 = call i8* @nish_str_concat(i8* %143, i8* bitcast ({ i64, [10 x i8] }* @.str.44 to i8*))
  %145 = load %struct.Coverage*, %struct.Coverage** %c.addr, align 8
  call void @show(i8* %144, %struct.Coverage* %145)
  br label %for.inc.1

for.inc.1:
  %146 = load i32, i32* %quarter.addr, align 4
  %147 = add nsw i32 %146, 1
  store i32 %147, i32* %quarter.addr, align 4
  br label %for.cond.1

for.end.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @nish_main() #0 {
entry:
  call void @steps()
  call void @sides()
  call void @columns()
  call void @starts()
  call void @far()
  %0 = call i32 @made()
  %1 = call i32 @roboto()
  %2 = add nsw i32 %0, %1
  ret i32 %2
}

define internal void @made$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %title, i32 noundef %glyph, double noundef %scale, double noundef %shift, %struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture %out, %struct.Coverage* noundef nonnull align 8 dereferenceable(40) %c) #0 {
entry:
  %isRead.addr = alloca i1, align 1
  %isDrawn.addr = alloca i1, align 1
  %0 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %font, i32 %glyph, %struct.Outline* %out)
  %1 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 true)
  store i1 %3, i1* %isRead.addr, align 1
  %4 = call i1 @nish.coverGlyph(%struct.Outline* %out, double %scale, double %shift, %struct.Coverage* %c)
  store i1 %4, i1* %isDrawn.addr, align 1
  %5 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 4
  %6 = load i32, i32* %5, align 4, !tbaa !6
  %7 = icmp sgt i32 %6, 40
  br i1 %7, label %if.then, label %if.else

if.then:
  %8 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %9 = load i1, i1* %isRead.addr, align 1
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %11 = call i8* @nish_str_concat(i8* %8, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %13 = load i1, i1* %isDrawn.addr, align 1
  %14 = select i1 %13, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %17 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 4
  %18 = load i32, i32* %17, align 4, !tbaa !6
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %22 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 5
  %23 = load i32, i32* %22, align 4, !tbaa !7
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  call void @nish_print(i8* %25)
  br label %if.end

if.else:
  %26 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %27 = load i1, i1* %isRead.addr, align 1
  %28 = select i1 %27, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %29 = call i8* @nish_str_concat(i8* %26, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %31 = load i1, i1* %isDrawn.addr, align 1
  %32 = select i1 %31, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %33 = call i8* @nish_str_concat(i8* %30, i8* %32)
  call void @show(i8* %33, %struct.Coverage* %c)
  br label %if.end

if.end:
  ret void
}

define internal void @sides$arrow0(i8* noundef nonnull noalias readonly align 8 nocapture %title, double noundef %right, double noundef %top, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture %out, %struct.Coverage* noundef nonnull align 8 dereferenceable(40) %c) #0 {
entry:
  %isDrawn.addr = alloca i1, align 1
  call void @nish.Outline.clear(%struct.Outline* %out)
  call void @box(%struct.Outline* %out, double 0x0000000000000000, double 0x0000000000000000, double %right, double %top)
  %0 = call i1 @nish.coverGlyph(%struct.Outline* %out, double 0x3FF0000000000000, double 0x0000000000000000, %struct.Coverage* %c)
  store i1 %0, i1* %isDrawn.addr, align 1
  %1 = call i8* @nish_str_concat(i8* %title, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %2 = load i1, i1* %isDrawn.addr, align 1
  %3 = select i1 %2, i8* bitcast ({ i64, [5 x i8] }* @.str.28 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.29 to i8*)
  %4 = call i8* @nish_str_concat(i8* %1, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*))
  %6 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 4
  %7 = load i32, i32* %6, align 4, !tbaa !6
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* %5, i8* %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %11 = getelementptr inbounds %struct.Coverage, %struct.Coverage* %c, i32 0, i32 5
  %12 = load i32, i32* %11, align 4, !tbaa !7
  %13 = call i8* @nish_str_from_i32(i32 %12)
  %14 = call i8* @nish_str_concat(i8* %10, i8* %13)
  call void @nish_print(i8* %14)
  ret void
}

define internal void @$ref.0.fr4.str.i32.f64.f64.void.0({ i32, [3 x i64] } %$env, i8* noundef nonnull noalias readonly align 8 %$a0, i32 noundef %$a1, double noundef %$a2, double noundef %$a3) #0 {
entry:
  %$t = extractvalue { i32, [3 x i64] } %$env, 0
  %0 = extractvalue { i32, [3 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Font*
  %2 = extractvalue { i32, [3 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.Outline*
  %4 = extractvalue { i32, [3 x i64] } %$env, 1, 2
  %5 = inttoptr i64 %4 to %struct.Coverage*
  call void @made$arrow0(i8* %$a0, i32 %$a1, double %$a2, double %$a3, %struct.Font* %1, %struct.Outline* %3, %struct.Coverage* %5)
  ret void
}

define internal void @$ref.0.fr3.str.f64.f64.void.1({ i32, [2 x i64] } %$env, i8* noundef nonnull noalias readonly align 8 %$a0, double noundef %$a1, double noundef %$a2) #0 {
entry:
  %$t = extractvalue { i32, [2 x i64] } %$env, 0
  %0 = extractvalue { i32, [2 x i64] } %$env, 1, 0
  %1 = inttoptr i64 %0 to %struct.Outline*
  %2 = extractvalue { i32, [2 x i64] } %$env, 1, 1
  %3 = inttoptr i64 %2 to %struct.Coverage*
  call void @sides$arrow0(i8* %$a0, double %$a1, double %$a2, %struct.Outline* %1, %struct.Coverage* %3)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!37, !38, !39, !40, !41}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"double", !1, i64 0}
!5 = !{!"Coverage", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 20, !3, i64 24, !3, i64 28, !4, i64 32}
!6 = !{!5, !3, i64 24}
!7 = !{!5, !3, i64 28}
!8 = !{!5, !3, i64 16}
!9 = !{!5, !3, i64 20}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"element ptr", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{!"Outline", !3, i64 0, !3, i64 4, !2, i64 8, !2, i64 16, !2, i64 24, !2, i64 32, !3, i64 40}
!24 = !{!23, !3, i64 0}
!25 = !{!23, !3, i64 4}
!26 = !{!23, !2, i64 8}
!27 = !{!23, !2, i64 16}
!28 = !{!23, !2, i64 24}
!29 = !{!23, !2, i64 32}
!30 = !{!23, !3, i64 40}
!31 = !{!5, !2, i64 0}
!32 = !{!5, !2, i64 8}
!33 = !{!5, !4, i64 32}
!34 = !{!"i1", !1, i64 0}
!35 = !{!"Font", !2, i64 0, !2, i64 8, !2, i64 16, !3, i64 24, !3, i64 28, !3, i64 32, !3, i64 36, !3, i64 40, !3, i64 44, !3, i64 48, !3, i64 52, !3, i64 56, !3, i64 60, !3, i64 64, !34, i64 68, !34, i64 69, !34, i64 70}
!36 = !{!35, !3, i64 24}
!37 = !{i32 8, !"cf-protection-branch", i32 1}
!38 = !{i32 8, !"cf-protection-return", i32 1}
!39 = !{i32 8, !"branch-target-enforcement", i32 1}
!40 = !{i32 8, !"sign-return-address", i32 1}
!41 = !{i32 4, !"probe-stack", !"inline-asm"}
