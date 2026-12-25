%struct.Font = type { %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i32, i1, i1, i1 }
%struct.Outline = type { i32, i32, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, %struct.nish_array*, i32 }
%struct.Table = type { i32, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_result.$Font.str = type { i1, %struct.Font*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"tests/fonts/roboto-subset.ttf\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"tests/fonts/roboto-subset.ttf is not there\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c": malformed\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"empty\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"AVATAR\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"To. Ty, We\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"LT\22r,\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"fox\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"11\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare i1 @llvm.expect.i1(i1, i1)
declare void @nish.Font.constructor(%struct.Font* noundef nonnull noalias align 8 dereferenceable(72) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare noundef i32 @nish.Font.glyphOf(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.narrowGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.wideGlyph(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #2
declare noundef i32 @nish.Font.advance(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.kern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #2
declare noundef nonnull align 8 dereferenceable(16) %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef i32 @nish.Font.bearing(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.record(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef i32 @nish.Font.located(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.part(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef zeroext i1 @nish.Font.simple(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef double @nish.Font.step(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.composite(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef, i32 noundef, %struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #0
declare noundef nonnull align 8 i8* @nish.Font.open(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef align 8 %struct.Table* @nish.Font.table(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openMap(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.openGpos(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture) #1
declare noundef i32 @nish.Font.language(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Font.openLookup(%struct.Font* noundef nonnull align 8 dereferenceable(72) nocapture, i32 noundef, i32 noundef) #1
declare noundef zeroext i1 @nish.Font.openKern(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture) #1
declare noundef zeroext i1 @nish.Font.has(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture, i8* noundef nonnull noalias readonly align 8) #3
declare void @nish.Outline.clear(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture) #1
declare noundef double @nish.Outline.x(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef double @nish.Outline.y(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef zeroext i1 @nish.Outline.isOn(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare noundef i32 @nish.Outline.end(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.point(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef i32 @nish.Outline.flag(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef) #3
declare void @nish.Outline.place(%struct.Outline* noundef nonnull readonly align 8 dereferenceable(48) nocapture, i32 noundef, double noundef, double noundef) #1
declare void @nish.Outline.close(%struct.Outline* noundef nonnull align 8 dereferenceable(48) nocapture, i32 noundef) #1
declare noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Font.str* @nish.parseFont(%struct.nish_array* noundef nonnull align 8 dereferenceable(24)) #1
declare void @nish.Table.constructor(%struct.Table* noundef nonnull noalias align 8 dereferenceable(8) nocapture, i32 noundef, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1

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

define internal void @kerned(%struct.Font* noundef nonnull readonly align 8 dereferenceable(72) nocapture %font, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %row.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x i8*], align 8
  %i.addr = alloca i32, align 4
  %left.addr = alloca i32, align 4
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [1 x i8*]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8**
  %5 = getelementptr inbounds i8*, i8** %4, i64 0
  store i8* %text, i8** %5, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %row.addr, align 8
  store i32 1, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %6 = load i32, i32* %i.addr, align 4
  %7 = bitcast i8* %text to i64*
  %8 = load i64, i64* %7, align 8
  %9 = trunc i64 %8 to i32
  %10 = icmp slt i32 %6, %9
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load i32, i32* %i.addr, align 4
  %12 = sub nsw i32 %11, 1
  %13 = sext i32 %12 to i64
  %14 = getelementptr inbounds i8, i8* %text, i64 8
  %15 = getelementptr inbounds i8, i8* %14, i64 %13
  %16 = load i8, i8* %15, align 1
  %17 = zext i8 %16 to i32
  %18 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 %17)
  store i32 %18, i32* %left.addr, align 4
  %19 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %20 = load i32, i32* %left.addr, align 4
  %21 = load i32, i32* %i.addr, align 4
  %22 = sext i32 %21 to i64
  %23 = getelementptr inbounds i8, i8* %text, i64 8
  %24 = getelementptr inbounds i8, i8* %23, i64 %22
  %25 = load i8, i8* %24, align 1
  %26 = zext i8 %25 to i32
  %27 = call i32 @nish.Font.glyphOf(%struct.Font* %font, i32 %26)
  %28 = call i32 @nish.Font.kern(%struct.Font* %font, i32 %20, i32 %27)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %31 = load i64, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %34 = icmp eq i64 %31, %33
  br i1 %34, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %19, i64 8)
  br label %push.store

push.store:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i8**
  %38 = getelementptr inbounds i8*, i8** %37, i64 %31
  store i8* %29, i8** %38, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %39 = add i64 %31, 1
  store i64 %39, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = trunc i64 %39 to i32
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load %struct.nish_array*, %struct.nish_array** %row.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*) to i64*
  %47 = load i64, i64* %46, align 8
  %48 = sub i64 %45, 1
  %49 = mul i64 %47, %48
  %50 = icmp eq i64 %45, 0
  %51 = select i1 %50, i64 0, i64 %49
  store i64 %51, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %52 = load i64, i64* %join.at, align 8
  %53 = icmp ult i64 %52, %45
  br i1 %53, label %join.sum.body, label %join.copy

join.sum.body:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %52
  %58 = load i8*, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %59 = load i64, i64* %join.total, align 8
  %60 = bitcast i8* %58 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = add i64 %59, %61
  store i64 %62, i64* %join.total, align 8
  %63 = add i64 %52, 1
  store i64 %63, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %64 = load i64, i64* %join.total, align 8
  %65 = icmp ugt i64 %64, 2147483647
  %66 = add i64 %64, 9
  %67 = select i1 %65, i64 4611686018427387904, i64 %66
  %68 = call i8* @nish_alloc_struct(i64 %67)
  %69 = bitcast i8* %68 to i64*
  store i64 %64, i64* %69, align 8
  %70 = getelementptr inbounds i8, i8* %68, i64 8
  store i8* %70, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %71 = load i64, i64* %join.at, align 8
  %72 = icmp ult i64 %71, %45
  br i1 %72, label %join.part, label %join.end

join.part:
  %73 = load i8*, i8** %join.p, align 8
  %74 = icmp eq i64 %71, 0
  %75 = select i1 %74, i64 0, i64 %47
  %76 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %73, i8* %76, i64 %75, i1 false)
  %77 = getelementptr inbounds i8, i8* %73, i64 %75
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %80 = bitcast i8* %79 to i8**
  %81 = getelementptr inbounds i8*, i8** %80, i64 %71
  %82 = load i8*, i8** %81, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %83 = bitcast i8* %82 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = getelementptr inbounds i8, i8* %82, i64 8
  %86 = icmp eq i64 %84, 1
  br i1 %86, label %join.byte, label %join.bulk

join.byte:
  %87 = load i8, i8* %85, align 1
  store i8 %87, i8* %77, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %85, i64 %84, i1 false)
  br label %join.next

join.next:
  %88 = getelementptr inbounds i8, i8* %77, i64 %84
  store i8* %88, i8** %join.p, align 8
  %89 = add i64 %71, 1
  store i64 %89, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %90 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %90, align 1
  call void @nish_print(i8* %68)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %parsed.addr = alloca %struct.nish_result.$Font.str*, align 8
  %font.addr = alloca %struct.Font*, align 8
  %out.addr = alloca %struct.Outline*, align 8
  %code.addr = alloca i32, align 4
  %glyph.addr = alloca i32, align 4
  %left.addr = alloca double, align 8
  %low.addr = alloca double, align 8
  %right.addr = alloca double, align 8
  %high.addr = alloca double, align 8
  %on.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %box.addr = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8*], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [30 x i8] }* @.str.1 to i8*), %struct.nish_array** %read.out)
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
  call void @nish_print(i8* bitcast ({ i64, [43 x i8] }* @.str.2 to i8*))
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
  %22 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %23 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %22, i32 0, i32 2
  %24 = load i8*, i8** %23, align 8
  call void @nish_print(i8* %24)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %25 = load %struct.nish_result.$Font.str*, %struct.nish_result.$Font.str** %parsed.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.$Font.str, %struct.nish_result.$Font.str* %25, i32 0, i32 1
  %27 = load %struct.Font*, %struct.Font** %26, align 8
  store %struct.Font* %27, %struct.Font** %font.addr, align 8
  %28 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %29 = getelementptr inbounds %struct.Font, %struct.Font* %28, i32 0, i32 3
  %30 = load i32, i32* %29, align 4, !tbaa !19
  %31 = call i8* @nish_str_from_i32(i32 %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %33 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %34 = getelementptr inbounds %struct.Font, %struct.Font* %33, i32 0, i32 4
  %35 = load i32, i32* %34, align 4, !tbaa !20
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %32, i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %40 = getelementptr inbounds %struct.Font, %struct.Font* %39, i32 0, i32 5
  %41 = load i32, i32* %40, align 4, !tbaa !21
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %38, i8* %42)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %45 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %46 = getelementptr inbounds %struct.Font, %struct.Font* %45, i32 0, i32 6
  %47 = load i32, i32* %46, align 4, !tbaa !22
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* %44, i8* %48)
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %51 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %52 = getelementptr inbounds %struct.Font, %struct.Font* %51, i32 0, i32 7
  %53 = load i32, i32* %52, align 4, !tbaa !23
  %54 = call i8* @nish_str_from_i32(i32 %53)
  %55 = call i8* @nish_str_concat(i8* %50, i8* %54)
  call void @nish_print(i8* %55)
  %56 = call i8* @nish_alloc_struct(i64 48)
  %57 = bitcast i8* %56 to %struct.Outline*
  %58 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 0
  store i32 0, i32* %58, align 4, !tbaa !25
  %59 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 1
  store i32 0, i32* %59, align 4, !tbaa !26
  %60 = call i8* @nish_alloc_struct(i64 24)
  %61 = bitcast i8* %60 to %struct.nish_array*
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  store i64 0, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 1
  store i64 0, i64* %63, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  store i8* null, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 2
  store %struct.nish_array* %61, %struct.nish_array** %65, align 8, !tbaa !27
  %66 = call i8* @nish_alloc_struct(i64 24)
  %67 = bitcast i8* %66 to %struct.nish_array*
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  store i64 0, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 1
  store i64 0, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %70 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  store i8* null, i8** %70, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %71 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 3
  store %struct.nish_array* %67, %struct.nish_array** %71, align 8, !tbaa !28
  %72 = call i8* @nish_alloc_struct(i64 24)
  %73 = bitcast i8* %72 to %struct.nish_array*
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  store i64 0, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 1
  store i64 0, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  store i8* null, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %77 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 4
  store %struct.nish_array* %73, %struct.nish_array** %77, align 8, !tbaa !29
  %78 = call i8* @nish_alloc_struct(i64 24)
  %79 = bitcast i8* %78 to %struct.nish_array*
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 0
  store i64 0, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 1
  store i64 0, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %79, i64 0, i32 2
  store i8* null, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %83 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 5
  store %struct.nish_array* %79, %struct.nish_array** %83, align 8, !tbaa !30
  %84 = getelementptr inbounds %struct.Outline, %struct.Outline* %57, i32 0, i32 6
  store i32 0, i32* %84, align 4, !tbaa !31
  store %struct.Outline* %57, %struct.Outline** %out.addr, align 8
  store i32 0, i32* %code.addr, align 4
  br label %for.cond

for.cond:
  %85 = load i32, i32* %code.addr, align 4
  %86 = icmp slt i32 %85, 8300
  br i1 %86, label %for.body, label %for.end

for.body:
  %87 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %88 = load i32, i32* %code.addr, align 4
  %89 = call i32 @nish.Font.glyphOf(%struct.Font* %87, i32 %88)
  store i32 %89, i32* %glyph.addr, align 4
  %90 = load i32, i32* %glyph.addr, align 4
  %91 = icmp eq i32 %90, 0
  br i1 %91, label %if.then.2, label %if.end.2

if.then.2:
  br label %for.inc

if.end.2:
  %92 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %93 = load i32, i32* %glyph.addr, align 4
  %94 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %95 = call %struct.nish_result.bool.str* @nish.Font.outline(%struct.Font* %92, i32 %93, %struct.Outline* %94)
  %96 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %95, i32 0, i32 0
  %97 = load i1, i1* %96, align 1
  %98 = xor i1 %97, true
  %99 = call i1 @llvm.expect.i1(i1 %98, i1 false)
  br i1 %99, label %if.then.3, label %if.end.3

if.then.3:
  %100 = load i32, i32* %code.addr, align 4
  %101 = call i8* @nish_str_from_i32(i32 %100)
  %102 = call i8* @nish_str_concat(i8* %101, i8* bitcast ({ i64, [12 x i8] }* @.str.3 to i8*))
  call void @nish_print(i8* %102)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.3:
  store double 0x40F86A0000000000, double* %left.addr, align 8
  store double 0x40F86A0000000000, double* %low.addr, align 8
  %103 = fneg double 0x40F86A0000000000
  store double %103, double* %right.addr, align 8
  %104 = fneg double 0x40F86A0000000000
  store double %104, double* %high.addr, align 8
  store i32 0, i32* %on.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond.1

for.cond.1:
  %105 = load i32, i32* %i.addr, align 4
  %106 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %107 = getelementptr inbounds %struct.Outline, %struct.Outline* %106, i32 0, i32 0
  %108 = load i32, i32* %107, align 4, !tbaa !25
  %109 = icmp slt i32 %105, %108
  br i1 %109, label %for.body.1, label %for.end.1

for.body.1:
  %110 = load double, double* %left.addr, align 8
  %111 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %112 = load i32, i32* %i.addr, align 4
  %113 = call double @nish.Outline.x(%struct.Outline* %111, i32 %112)
  %114 = fcmp uno double %110, %113
  br i1 %114, label %min.end, label %min.num

min.num:
  %115 = fcmp olt double %110, %113
  %116 = select i1 %115, double %110, double %113
  %117 = fcmp oeq double %110, %113
  br i1 %117, label %min.same, label %min.end

min.same:
  %118 = bitcast double %110 to i64
  %119 = icmp slt i64 %118, 0
  %120 = select i1 %119, double %110, double %113
  br label %min.end

min.end:
  %121 = phi double [ 0x7FF8000000000000, %for.body.1 ], [ %116, %min.num ], [ %120, %min.same ]
  store double %121, double* %left.addr, align 8
  %122 = load double, double* %right.addr, align 8
  %123 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %124 = load i32, i32* %i.addr, align 4
  %125 = call double @nish.Outline.x(%struct.Outline* %123, i32 %124)
  %126 = fcmp uno double %122, %125
  br i1 %126, label %max.end, label %max.num

max.num:
  %127 = fcmp ogt double %122, %125
  %128 = select i1 %127, double %122, double %125
  %129 = fcmp oeq double %122, %125
  br i1 %129, label %max.same, label %max.end

max.same:
  %130 = bitcast double %122 to i64
  %131 = icmp slt i64 %130, 0
  %132 = select i1 %131, double %125, double %122
  br label %max.end

max.end:
  %133 = phi double [ 0x7FF8000000000000, %min.end ], [ %128, %max.num ], [ %132, %max.same ]
  store double %133, double* %right.addr, align 8
  %134 = load double, double* %low.addr, align 8
  %135 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %136 = load i32, i32* %i.addr, align 4
  %137 = call double @nish.Outline.y(%struct.Outline* %135, i32 %136)
  %138 = fcmp uno double %134, %137
  br i1 %138, label %min.end.1, label %min.num.1

min.num.1:
  %139 = fcmp olt double %134, %137
  %140 = select i1 %139, double %134, double %137
  %141 = fcmp oeq double %134, %137
  br i1 %141, label %min.same.1, label %min.end.1

min.same.1:
  %142 = bitcast double %134 to i64
  %143 = icmp slt i64 %142, 0
  %144 = select i1 %143, double %134, double %137
  br label %min.end.1

min.end.1:
  %145 = phi double [ 0x7FF8000000000000, %max.end ], [ %140, %min.num.1 ], [ %144, %min.same.1 ]
  store double %145, double* %low.addr, align 8
  %146 = load double, double* %high.addr, align 8
  %147 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %148 = load i32, i32* %i.addr, align 4
  %149 = call double @nish.Outline.y(%struct.Outline* %147, i32 %148)
  %150 = fcmp uno double %146, %149
  br i1 %150, label %max.end.1, label %max.num.1

max.num.1:
  %151 = fcmp ogt double %146, %149
  %152 = select i1 %151, double %146, double %149
  %153 = fcmp oeq double %146, %149
  br i1 %153, label %max.same.1, label %max.end.1

max.same.1:
  %154 = bitcast double %146 to i64
  %155 = icmp slt i64 %154, 0
  %156 = select i1 %155, double %149, double %146
  br label %max.end.1

max.end.1:
  %157 = phi double [ 0x7FF8000000000000, %min.end.1 ], [ %152, %max.num.1 ], [ %156, %max.same.1 ]
  store double %157, double* %high.addr, align 8
  %158 = load i32, i32* %on.addr, align 4
  %159 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %160 = load i32, i32* %i.addr, align 4
  %161 = call i1 @nish.Outline.isOn(%struct.Outline* %159, i32 %160)
  br i1 %161, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %162 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %163 = add nsw i32 %158, %162
  store i32 %163, i32* %on.addr, align 4
  br label %for.inc.1

for.inc.1:
  %164 = load i32, i32* %i.addr, align 4
  %165 = add nsw i32 %164, 1
  store i32 %165, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %166 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %167 = getelementptr inbounds %struct.Outline, %struct.Outline* %166, i32 0, i32 0
  %168 = load i32, i32* %167, align 4, !tbaa !25
  %169 = icmp sgt i32 %168, 0
  br i1 %169, label %cond.true.1, label %cond.false.1

cond.true.1:
  %170 = load double, double* %left.addr, align 8
  %171 = call i8* @nish_str_from_f64(double %170)
  %172 = call i8* @nish_str_concat(i8* %171, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %173 = load double, double* %low.addr, align 8
  %174 = call i8* @nish_str_from_f64(double %173)
  %175 = call i8* @nish_str_concat(i8* %172, i8* %174)
  %176 = call i8* @nish_str_concat(i8* %175, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %177 = load double, double* %right.addr, align 8
  %178 = call i8* @nish_str_from_f64(double %177)
  %179 = call i8* @nish_str_concat(i8* %176, i8* %178)
  %180 = call i8* @nish_str_concat(i8* %179, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %181 = load double, double* %high.addr, align 8
  %182 = call i8* @nish_str_from_f64(double %181)
  %183 = call i8* @nish_str_concat(i8* %180, i8* %182)
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %184 = phi i8* [ %183, %cond.true.1 ], [ bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), %cond.false.1 ]
  store i8* %184, i8** %box.addr, align 8
  %185 = load i32, i32* %code.addr, align 4
  %186 = call i8* @nish_str_from_i32(i32 %185)
  %187 = call i8* @nish_str_concat(i8* %186, i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*))
  %188 = load i32, i32* %glyph.addr, align 4
  %189 = call i8* @nish_str_from_i32(i32 %188)
  %190 = call i8* @nish_str_concat(i8* %187, i8* %189)
  %191 = call i8* @nish_str_concat(i8* %190, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %192 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %193 = load i32, i32* %glyph.addr, align 4
  %194 = call i32 @nish.Font.advance(%struct.Font* %192, i32 %193)
  %195 = call i8* @nish_str_from_i32(i32 %194)
  %196 = call i8* @nish_str_concat(i8* %191, i8* %195)
  %197 = call i8* @nish_str_concat(i8* %196, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %198 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %199 = getelementptr inbounds %struct.Outline, %struct.Outline* %198, i32 0, i32 1
  %200 = load i32, i32* %199, align 4, !tbaa !26
  %201 = call i8* @nish_str_from_i32(i32 %200)
  %202 = call i8* @nish_str_concat(i8* %197, i8* %201)
  %203 = call i8* @nish_str_concat(i8* %202, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %204 = load i32, i32* %on.addr, align 4
  %205 = call i8* @nish_str_from_i32(i32 %204)
  %206 = call i8* @nish_str_concat(i8* %203, i8* %205)
  %207 = call i8* @nish_str_concat(i8* %206, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %208 = load %struct.Outline*, %struct.Outline** %out.addr, align 8
  %209 = getelementptr inbounds %struct.Outline, %struct.Outline* %208, i32 0, i32 0
  %210 = load i32, i32* %209, align 4, !tbaa !25
  %211 = call i8* @nish_str_from_i32(i32 %210)
  %212 = call i8* @nish_str_concat(i8* %207, i8* %211)
  %213 = call i8* @nish_str_concat(i8* %212, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %214 = load i8*, i8** %box.addr, align 8
  %215 = call i8* @nish_str_concat(i8* %213, i8* %214)
  call void @nish_print(i8* %215)
  br label %for.inc

for.inc:
  %216 = load i32, i32* %code.addr, align 4
  %217 = add nsw i32 %216, 1
  store i32 %217, i32* %code.addr, align 4
  br label %for.cond

for.end:
  %218 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %218, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %219 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %219, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %220 = bitcast [5 x i8*]* %arr.data to i8*
  %221 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %220, i8** %221, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %222 = bitcast i8* %220 to i8**
  %223 = getelementptr inbounds i8*, i8** %222, i64 0
  store i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8** %223, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %224 = getelementptr inbounds i8*, i8** %222, i64 1
  store i8* bitcast ({ i64, [11 x i8] }* @.str.8 to i8*), i8** %224, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %225 = getelementptr inbounds i8*, i8** %222, i64 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8** %225, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %226 = getelementptr inbounds i8*, i8** %222, i64 3
  store i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), i8** %226, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %227 = getelementptr inbounds i8*, i8** %222, i64 4
  store i8* bitcast ({ i64, [3 x i8] }* @.str.11 to i8*), i8** %227, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %228 = load i64, i64* %forof.idx, align 8
  %229 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  %230 = load i64, i64* %229, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %231 = icmp ult i64 %228, %230
  br i1 %231, label %forof.body, label %forof.end

forof.body:
  %232 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  %233 = load i8*, i8** %232, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %234 = bitcast i8* %233 to i8**
  %235 = getelementptr inbounds i8*, i8** %234, i64 %228
  %236 = load i8*, i8** %235, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %236, i8** %text.addr, align 8
  %237 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %238 = load i8*, i8** %237, align 8
  %239 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %240 = load i64, i64* %239, align 8
  %241 = load %struct.Font*, %struct.Font** %font.addr, align 8
  %242 = load i8*, i8** %text.addr, align 8
  call void @kerned(%struct.Font* %241, i8* %242)
  %243 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %244 = load i8*, i8** %243, align 8
  %245 = icmp eq i8* %244, %238
  br i1 %245, label %pass.rewind, label %pass.free

pass.rewind:
  %246 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %240, i64* %246, align 8
  br label %pass.done

pass.free:
  %247 = ptrtoint i8* %238 to i64
  %248 = add i64 %247, %240
  call void @nish_arena_release(i64 %248)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %249 = load i64, i64* %forof.idx, align 8
  %250 = add i64 %249, 1
  store i64 %250, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!32, !33, !34, !35, !36}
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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"ptr", !6, i64 0}
!16 = !{!"i32", !6, i64 0}
!17 = !{!"i1", !6, i64 0}
!18 = !{!"Font", !15, i64 0, !15, i64 8, !15, i64 16, !16, i64 24, !16, i64 28, !16, i64 32, !16, i64 36, !16, i64 40, !16, i64 44, !16, i64 48, !16, i64 52, !16, i64 56, !16, i64 60, !16, i64 64, !17, i64 68, !17, i64 69, !17, i64 70}
!19 = !{!18, !16, i64 24}
!20 = !{!18, !16, i64 28}
!21 = !{!18, !16, i64 32}
!22 = !{!18, !16, i64 36}
!23 = !{!18, !16, i64 40}
!24 = !{!"Outline", !16, i64 0, !16, i64 4, !15, i64 8, !15, i64 16, !15, i64 24, !15, i64 32, !16, i64 40}
!25 = !{!24, !16, i64 0}
!26 = !{!24, !16, i64 4}
!27 = !{!24, !15, i64 8}
!28 = !{!24, !15, i64 16}
!29 = !{!24, !15, i64 24}
!30 = !{!24, !15, i64 32}
!31 = !{!24, !16, i64 40}
!32 = !{i32 8, !"cf-protection-branch", i32 1}
!33 = !{i32 8, !"cf-protection-return", i32 1}
!34 = !{i32 8, !"branch-target-enforcement", i32 1}
!35 = !{i32 8, !"sign-return-address", i32 1}
!36 = !{i32 4, !"probe-stack", !"inline-asm"}
