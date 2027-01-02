%struct.Box = type { i8* }
%struct.Outer = type { %struct.Box* }
%struct.Maybe = type { i8* }
%struct.Row = type { i8* }
%struct.Plain = type { i32 }
%struct.Text = type { i32, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.$Box.i32 = type { i1, %struct.Box*, i32 }
%struct.nish_result.i32.$Box = type { i1, i32, %struct.Box* }
%struct.nish_array = type { i64, i64, i8* }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [58 x i8] } { i64 57, [58 x i8] c"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"field \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"method \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nested \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"nullable \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"row \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"union \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"array \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"ok arm \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"error arm \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"returned \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"read and stored \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"read and stored, ok arm \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"read and stored, error arm \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"read and returned \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"package.json\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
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

define internal noundef i32 @Box.put(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %this, %struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i8* %5, i8** %6, align 8, !tbaa !4
  ret i32 1
}

define internal noundef i32 @inField(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store i8* %5, i8** %6, align 8, !tbaa !4
  ret i32 1
}

define internal noundef i32 @inNested(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Outer* noundef nonnull readonly align 8 dereferenceable(8) nocapture %o) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.Outer, %struct.Outer* %o, i32 0, i32 0
  %5 = load %struct.Box*, %struct.Box** %4, align 8, !tbaa !6
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %7 = load i8*, i8** %6, align 8
  %8 = getelementptr inbounds %struct.Box, %struct.Box* %5, i32 0, i32 0
  store i8* %7, i8** %8, align 8, !tbaa !4
  ret i32 1
}

define internal noundef i32 @inNullable(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Maybe* noundef nonnull align 8 dereferenceable(8) nocapture %m) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Maybe, %struct.Maybe* %m, i32 0, i32 0
  store i8* %5, i8** %6, align 8, !tbaa !8
  ret i32 1
}

define internal noundef i32 @inRow(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Row* noundef nonnull align 8 dereferenceable(8) nocapture %row) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.Row, %struct.Row* %row, i32 0, i32 0
  store i8* %5, i8** %6, align 8
  ret i32 1
}

define internal noundef i32 @inUnion(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %union.tagged* noundef %e) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %union.tagged, %union.tagged* %e, i32 0, i32 0
  %5 = load i32, i32* %4, align 4
  %6 = icmp eq i32 %5, 1
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  %7 = bitcast %union.tagged* %e to %struct.Text*
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.Text, %struct.Text* %7, i32 0, i32 1
  store i8* %9, i8** %10, align 8, !tbaa !11
  br label %if.end.1

if.end.1:
  ret i32 1
}

define internal noundef i32 @inArray(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %into) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 0
  %7 = load i64, i64* %6, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 1
  %9 = load i64, i64* %8, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %10 = icmp eq i64 %7, %9
  br i1 %10, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %into, i64 8)
  br label %push.store

push.store:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %into, i64 0, i32 2
  %12 = load i8*, i8** %11, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %13 = bitcast i8* %12 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 %7
  store i8* %5, i8** %14, align 8, !alias.scope !16, !noalias !15, !tbaa !24
  %15 = add i64 %7, 1
  store i64 %15, i64* %6, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %16 = trunc i64 %15 to i32
  ret i32 1
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Box.i32* @okOf(%struct.Box* noundef nonnull align 8 dereferenceable(8) %b, i32 noundef %i) #0 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_result.$Box.i32*
  %3 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %2, i32 0, i32 2
  store i32 %i, i32* %4, align 4
  br label %cond.end

cond.false:
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.$Box.i32*
  %7 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %6, i32 0, i32 0
  store i1 true, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %6, i32 0, i32 1
  store %struct.Box* %b, %struct.Box** %8, align 8
  br label %cond.end

cond.end:
  %9 = phi %struct.nish_result.$Box.i32* [ %2, %cond.true ], [ %6, %cond.false ]
  ret %struct.nish_result.$Box.i32* %9
}

define internal noundef i32 @inOkArm(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_result.$Box.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %q) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %q, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = xor i1 %5, true
  %7 = call i1 @llvm.expect.i1(i1 %6, i1 false)
  br i1 %7, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 0

if.end.1:
  %8 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %q, i32 0, i32 1
  %9 = load %struct.Box*, %struct.Box** %8, align 8
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.Box, %struct.Box* %9, i32 0, i32 0
  store i8* %11, i8** %12, align 8, !tbaa !4
  ret i32 1
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$Box* @errOf(%struct.Box* noundef nonnull align 8 dereferenceable(8) %b, i32 noundef %i) #0 {
entry:
  %0 = icmp slt i32 %i, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.$Box*
  %3 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %2, i32 0, i32 1
  store i32 %i, i32* %4, align 4
  br label %cond.end

cond.false:
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.$Box*
  %7 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %6, i32 0, i32 2
  store %struct.Box* %b, %struct.Box** %8, align 8
  br label %cond.end

cond.end:
  %9 = phi %struct.nish_result.i32.$Box* [ %2, %cond.true ], [ %6, %cond.false ]
  ret %struct.nish_result.i32.$Box* %9
}

define internal noundef i32 @inErrArm(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_result.i32.$Box* noundef nonnull align 8 dereferenceable(16) readonly nocapture %q) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %q, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  br i1 %6, label %if.then.1, label %if.end.1

if.then.1:
  ret i32 0

if.end.1:
  %7 = getelementptr inbounds %struct.nish_result.i32.$Box, %struct.nish_result.i32.$Box* %q, i32 0, i32 2
  %8 = load %struct.Box*, %struct.Box** %7, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.Box, %struct.Box* %8, i32 0, i32 0
  store i8* %10, i8** %11, align 8, !tbaa !4
  ret i32 1
}

define internal noundef nonnull align 8 i8* @returned(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  br label %cond.end

cond.end:
  %6 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %5, %cond.false ]
  ret i8* %6
}

define internal noundef i32 @readInto(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b) #2 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @inField(%struct.nish_result.str.i32* %3, %struct.Box* %b)
  ret i32 %8
}

define internal noundef nonnull align 8 i8* @readBack(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i8* @returned(%struct.nish_result.str.i32* %3)
  ret i8* %8
}

define internal noundef i32 @readIntoOk(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_result.$Box.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %q) #2 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @inOkArm(%struct.nish_result.str.i32* %3, %struct.nish_result.$Box.i32* %q)
  ret i32 %8
}

define internal noundef i32 @readIntoErr(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.nish_result.i32.$Box* noundef nonnull align 8 dereferenceable(16) readonly nocapture %q) #2 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %1 = load i8*, i8** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  store i8* %1, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = call i32 @inErrArm(%struct.nish_result.str.i32* %3, %struct.nish_result.i32.$Box* %q)
  ret i32 %8
}

define internal noundef i32 @churn(i32 noundef %n) #2 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %junk.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [58 x i8] }* @.str.1 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !16, !noalias !15, !tbaa !24
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %19 = trunc i64 %18 to i32
  br label %for.inc

for.inc:
  %20 = load i32, i32* %i.addr, align 4
  %21 = add nsw i32 %20, 1
  store i32 %21, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %22 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef i32 @once(i8* noundef nonnull noalias readonly align 8 %path, i1 noundef zeroext %show) #2 {
entry:
  %field.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %method.addr = alloca %struct.Box*, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %own.addr = alloca %struct.Box*, align 8
  %Box.obj.2 = alloca %struct.Box, align 8
  %ok.addr = alloca %struct.Box*, align 8
  %err.addr = alloca %struct.Box*, align 8
  %ownOk.addr = alloca %struct.Box*, align 8
  %ownErr.addr = alloca %struct.Box*, align 8
  %nested.addr = alloca %struct.Outer*, align 8
  %nullable.addr = alloca %struct.Maybe*, align 8
  %Maybe.obj = alloca %struct.Maybe, align 8
  %row.addr = alloca %struct.Row*, align 8
  %Row.obj = alloca %struct.Row, align 8
  %text.addr = alloca %struct.Text*, align 8
  %Text.obj = alloca %struct.Text, align 8
  %array.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %back.addr = alloca i8*, align 8
  %read.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %read.out.2 = alloca i8*, align 8
  %read.out.3 = alloca i8*, align 8
  %read.out.4 = alloca i8*, align 8
  %read.out.5 = alloca i8*, align 8
  %read.out.6 = alloca i8*, align 8
  %read.out.7 = alloca i8*, align 8
  %read.out.8 = alloca i8*, align 8
  %read.out.9 = alloca i8*, align 8
  %want.addr = alloca i8*, align 8
  %read.out.10 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !4
  store %struct.Box* %Box.obj, %struct.Box** %field.addr, align 8
  %1 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.1, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %1, align 8, !tbaa !4
  store %struct.Box* %Box.obj.1, %struct.Box** %method.addr, align 8
  %2 = getelementptr inbounds %struct.Box, %struct.Box* %Box.obj.2, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %2, align 8, !tbaa !4
  store %struct.Box* %Box.obj.2, %struct.Box** %own.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 8)
  %4 = bitcast i8* %3 to %struct.Box*
  %5 = getelementptr inbounds %struct.Box, %struct.Box* %4, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %5, align 8, !tbaa !4
  store %struct.Box* %4, %struct.Box** %ok.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.Box*
  %8 = getelementptr inbounds %struct.Box, %struct.Box* %7, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %8, align 8, !tbaa !4
  store %struct.Box* %7, %struct.Box** %err.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 8)
  %10 = bitcast i8* %9 to %struct.Box*
  %11 = getelementptr inbounds %struct.Box, %struct.Box* %10, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %11, align 8, !tbaa !4
  store %struct.Box* %10, %struct.Box** %ownOk.addr, align 8
  %12 = call i8* @nish_alloc_struct(i64 8)
  %13 = bitcast i8* %12 to %struct.Box*
  %14 = getelementptr inbounds %struct.Box, %struct.Box* %13, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %14, align 8, !tbaa !4
  store %struct.Box* %13, %struct.Box** %ownErr.addr, align 8
  %15 = call i8* @nish_alloc_struct(i64 8)
  %16 = bitcast i8* %15 to %struct.Outer*
  %17 = call i8* @nish_alloc_struct(i64 8)
  %18 = bitcast i8* %17 to %struct.Box*
  %19 = getelementptr inbounds %struct.Box, %struct.Box* %18, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %19, align 8, !tbaa !4
  %20 = getelementptr inbounds %struct.Outer, %struct.Outer* %16, i32 0, i32 0
  store %struct.Box* %18, %struct.Box** %20, align 8, !tbaa !6
  store %struct.Outer* %16, %struct.Outer** %nested.addr, align 8
  %21 = getelementptr inbounds %struct.Maybe, %struct.Maybe* %Maybe.obj, i32 0, i32 0
  store i8* null, i8** %21, align 8, !tbaa !8
  store %struct.Maybe* %Maybe.obj, %struct.Maybe** %nullable.addr, align 8
  %22 = getelementptr inbounds %struct.Row, %struct.Row* %Row.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %22, align 8
  store %struct.Row* %Row.obj, %struct.Row** %row.addr, align 8
  %23 = getelementptr inbounds %struct.Text, %struct.Text* %Text.obj, i32 0, i32 0
  store i32 1, i32* %23, align 4, !tbaa !25
  %24 = getelementptr inbounds %struct.Text, %struct.Text* %Text.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %24, align 8, !tbaa !11
  store %struct.Text* %Text.obj, %struct.Text** %text.addr, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %25, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %26, align 8, !alias.scope !15, !noalias !16, !tbaa !21
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %27, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %array.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %back.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %read.addr, align 8
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %28 = load i32, i32* %i.addr, align 4
  %29 = icmp slt i32 %28, 2
  br i1 %29, label %for.body, label %for.end

for.body:
  %30 = load i32, i32* %n.addr, align 4
  %31 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %32 = load i8*, i8** %read.out, align 8
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_result.str.i32*
  %35 = icmp eq i32 %31, 0
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 1
  store i8* %32, i8** %37, align 8
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 2
  store i32 %31, i32* %38, align 4
  %39 = load %struct.Box*, %struct.Box** %field.addr, align 8
  %40 = call i32 @inField(%struct.nish_result.str.i32* %34, %struct.Box* %39)
  %41 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %30, i32 %40)
  %42 = extractvalue { i32, i1 } %41, 0
  %43 = extractvalue { i32, i1 } %41, 1
  br i1 %43, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %42, i32* %n.addr, align 4
  %44 = load i32, i32* %n.addr, align 4
  %45 = load %struct.Box*, %struct.Box** %method.addr, align 8
  %46 = call i32 @nish_read_file(i8* %path, i8** %read.out.1)
  %47 = load i8*, i8** %read.out.1, align 8
  %48 = call i8* @nish_alloc_struct(i64 24)
  %49 = bitcast i8* %48 to %struct.nish_result.str.i32*
  %50 = icmp eq i32 %46, 0
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %49, i32 0, i32 0
  store i1 %50, i1* %51, align 1
  %52 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %49, i32 0, i32 1
  store i8* %47, i8** %52, align 8
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %49, i32 0, i32 2
  store i32 %46, i32* %53, align 4
  %54 = call i32 @Box.put(%struct.Box* %45, %struct.nish_result.str.i32* %49)
  %55 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %44, i32 %54)
  %56 = extractvalue { i32, i1 } %55, 0
  %57 = extractvalue { i32, i1 } %55, 1
  br i1 %57, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %56, i32* %n.addr, align 4
  %58 = load i32, i32* %n.addr, align 4
  %59 = call i32 @nish_read_file(i8* %path, i8** %read.out.2)
  %60 = load i8*, i8** %read.out.2, align 8
  %61 = call i8* @nish_alloc_struct(i64 24)
  %62 = bitcast i8* %61 to %struct.nish_result.str.i32*
  %63 = icmp eq i32 %59, 0
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 0
  store i1 %63, i1* %64, align 1
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 1
  store i8* %60, i8** %65, align 8
  %66 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %62, i32 0, i32 2
  store i32 %59, i32* %66, align 4
  %67 = load %struct.Outer*, %struct.Outer** %nested.addr, align 8
  %68 = call i32 @inNested(%struct.nish_result.str.i32* %62, %struct.Outer* %67)
  %69 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %58, i32 %68)
  %70 = extractvalue { i32, i1 } %69, 0
  %71 = extractvalue { i32, i1 } %69, 1
  br i1 %71, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %70, i32* %n.addr, align 4
  %72 = load i32, i32* %n.addr, align 4
  %73 = call i32 @nish_read_file(i8* %path, i8** %read.out.3)
  %74 = load i8*, i8** %read.out.3, align 8
  %75 = call i8* @nish_alloc_struct(i64 24)
  %76 = bitcast i8* %75 to %struct.nish_result.str.i32*
  %77 = icmp eq i32 %73, 0
  %78 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %76, i32 0, i32 0
  store i1 %77, i1* %78, align 1
  %79 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %76, i32 0, i32 1
  store i8* %74, i8** %79, align 8
  %80 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %76, i32 0, i32 2
  store i32 %73, i32* %80, align 4
  %81 = load %struct.Maybe*, %struct.Maybe** %nullable.addr, align 8
  %82 = call i32 @inNullable(%struct.nish_result.str.i32* %76, %struct.Maybe* %81)
  %83 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %72, i32 %82)
  %84 = extractvalue { i32, i1 } %83, 0
  %85 = extractvalue { i32, i1 } %83, 1
  br i1 %85, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %84, i32* %n.addr, align 4
  %86 = load i32, i32* %n.addr, align 4
  %87 = call i32 @nish_read_file(i8* %path, i8** %read.out.4)
  %88 = load i8*, i8** %read.out.4, align 8
  %89 = call i8* @nish_alloc_struct(i64 24)
  %90 = bitcast i8* %89 to %struct.nish_result.str.i32*
  %91 = icmp eq i32 %87, 0
  %92 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 0
  store i1 %91, i1* %92, align 1
  %93 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 1
  store i8* %88, i8** %93, align 8
  %94 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %90, i32 0, i32 2
  store i32 %87, i32* %94, align 4
  %95 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %96 = call i32 @inRow(%struct.nish_result.str.i32* %90, %struct.Row* %95)
  %97 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %86, i32 %96)
  %98 = extractvalue { i32, i1 } %97, 0
  %99 = extractvalue { i32, i1 } %97, 1
  br i1 %99, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %98, i32* %n.addr, align 4
  %100 = load i32, i32* %n.addr, align 4
  %101 = call i32 @nish_read_file(i8* %path, i8** %read.out.5)
  %102 = load i8*, i8** %read.out.5, align 8
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_result.str.i32*
  %105 = icmp eq i32 %101, 0
  %106 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 1
  store i8* %102, i8** %107, align 8
  %108 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 2
  store i32 %101, i32* %108, align 4
  %109 = load %struct.Text*, %struct.Text** %text.addr, align 8
  %110 = bitcast %struct.Text* %109 to %union.tagged*
  %111 = call i32 @inUnion(%struct.nish_result.str.i32* %104, %union.tagged* %110)
  %112 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %100, i32 %111)
  %113 = extractvalue { i32, i1 } %112, 0
  %114 = extractvalue { i32, i1 } %112, 1
  br i1 %114, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  store i32 %113, i32* %n.addr, align 4
  %115 = load i32, i32* %n.addr, align 4
  %116 = call i32 @nish_read_file(i8* %path, i8** %read.out.6)
  %117 = load i8*, i8** %read.out.6, align 8
  %118 = call i8* @nish_alloc_struct(i64 24)
  %119 = bitcast i8* %118 to %struct.nish_result.str.i32*
  %120 = icmp eq i32 %116, 0
  %121 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %119, i32 0, i32 0
  store i1 %120, i1* %121, align 1
  %122 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %119, i32 0, i32 1
  store i8* %117, i8** %122, align 8
  %123 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %119, i32 0, i32 2
  store i32 %116, i32* %123, align 4
  %124 = load %struct.nish_array*, %struct.nish_array** %array.addr, align 8
  %125 = call i32 @inArray(%struct.nish_result.str.i32* %119, %struct.nish_array* %124)
  %126 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %115, i32 %125)
  %127 = extractvalue { i32, i1 } %126, 0
  %128 = extractvalue { i32, i1 } %126, 1
  br i1 %128, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %127, i32* %n.addr, align 4
  %129 = load i32, i32* %n.addr, align 4
  %130 = call i32 @nish_read_file(i8* %path, i8** %read.out.7)
  %131 = load i8*, i8** %read.out.7, align 8
  %132 = call i8* @nish_alloc_struct(i64 24)
  %133 = bitcast i8* %132 to %struct.nish_result.str.i32*
  %134 = icmp eq i32 %130, 0
  %135 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %133, i32 0, i32 0
  store i1 %134, i1* %135, align 1
  %136 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %133, i32 0, i32 1
  store i8* %131, i8** %136, align 8
  %137 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %133, i32 0, i32 2
  store i32 %130, i32* %137, align 4
  %138 = load %struct.Box*, %struct.Box** %ok.addr, align 8
  %139 = load i32, i32* %i.addr, align 4
  %140 = call %struct.nish_result.$Box.i32* @okOf(%struct.Box* %138, i32 %139)
  %141 = call i32 @inOkArm(%struct.nish_result.str.i32* %133, %struct.nish_result.$Box.i32* %140)
  %142 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %129, i32 %141)
  %143 = extractvalue { i32, i1 } %142, 0
  %144 = extractvalue { i32, i1 } %142, 1
  br i1 %144, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i32 %143, i32* %n.addr, align 4
  %145 = load i32, i32* %n.addr, align 4
  %146 = call i32 @nish_read_file(i8* %path, i8** %read.out.8)
  %147 = load i8*, i8** %read.out.8, align 8
  %148 = call i8* @nish_alloc_struct(i64 24)
  %149 = bitcast i8* %148 to %struct.nish_result.str.i32*
  %150 = icmp eq i32 %146, 0
  %151 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %149, i32 0, i32 0
  store i1 %150, i1* %151, align 1
  %152 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %149, i32 0, i32 1
  store i8* %147, i8** %152, align 8
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %149, i32 0, i32 2
  store i32 %146, i32* %153, align 4
  %154 = load %struct.Box*, %struct.Box** %err.addr, align 8
  %155 = load i32, i32* %i.addr, align 4
  %156 = call %struct.nish_result.i32.$Box* @errOf(%struct.Box* %154, i32 %155)
  %157 = call i32 @inErrArm(%struct.nish_result.str.i32* %149, %struct.nish_result.i32.$Box* %156)
  %158 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %145, i32 %157)
  %159 = extractvalue { i32, i1 } %158, 0
  %160 = extractvalue { i32, i1 } %158, 1
  br i1 %160, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  store i32 %159, i32* %n.addr, align 4
  %161 = load i32, i32* %n.addr, align 4
  %162 = load %struct.Box*, %struct.Box** %own.addr, align 8
  %163 = call i32 @readInto(i8* %path, %struct.Box* %162)
  %164 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %161, i32 %163)
  %165 = extractvalue { i32, i1 } %164, 0
  %166 = extractvalue { i32, i1 } %164, 1
  br i1 %166, label %ovf.fail, label %ovf.ok.9

ovf.ok.9:
  store i32 %165, i32* %n.addr, align 4
  %167 = load i32, i32* %n.addr, align 4
  %168 = load %struct.Box*, %struct.Box** %ownOk.addr, align 8
  %169 = load i32, i32* %i.addr, align 4
  %170 = call %struct.nish_result.$Box.i32* @okOf(%struct.Box* %168, i32 %169)
  %171 = call i32 @readIntoOk(i8* %path, %struct.nish_result.$Box.i32* %170)
  %172 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %167, i32 %171)
  %173 = extractvalue { i32, i1 } %172, 0
  %174 = extractvalue { i32, i1 } %172, 1
  br i1 %174, label %ovf.fail, label %ovf.ok.10

ovf.ok.10:
  store i32 %173, i32* %n.addr, align 4
  %175 = load i32, i32* %n.addr, align 4
  %176 = load %struct.Box*, %struct.Box** %ownErr.addr, align 8
  %177 = load i32, i32* %i.addr, align 4
  %178 = call %struct.nish_result.i32.$Box* @errOf(%struct.Box* %176, i32 %177)
  %179 = call i32 @readIntoErr(i8* %path, %struct.nish_result.i32.$Box* %178)
  %180 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %175, i32 %179)
  %181 = extractvalue { i32, i1 } %180, 0
  %182 = extractvalue { i32, i1 } %180, 1
  br i1 %182, label %ovf.fail, label %ovf.ok.11

ovf.ok.11:
  store i32 %181, i32* %n.addr, align 4
  %183 = call i32 @nish_read_file(i8* %path, i8** %read.out.9)
  %184 = load i8*, i8** %read.out.9, align 8
  %185 = call i8* @nish_alloc_struct(i64 24)
  %186 = bitcast i8* %185 to %struct.nish_result.str.i32*
  %187 = icmp eq i32 %183, 0
  %188 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %186, i32 0, i32 0
  store i1 %187, i1* %188, align 1
  %189 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %186, i32 0, i32 1
  store i8* %184, i8** %189, align 8
  %190 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %186, i32 0, i32 2
  store i32 %183, i32* %190, align 4
  %191 = call i8* @returned(%struct.nish_result.str.i32* %186)
  store i8* %191, i8** %back.addr, align 8
  %192 = call i64 @nish_arena_mark()
  %193 = call i8* @readBack(i8* %path)
  %194 = call i8* @nish_arena_keep(i64 %192, i8* %193)
  store i8* %194, i8** %read.addr, align 8
  br label %for.inc

for.inc:
  %195 = load i32, i32* %i.addr, align 4
  %196 = add nsw i32 %195, 1
  store i32 %196, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %197 = call i32 @nish_read_file(i8* %path, i8** %read.out.10)
  %198 = load i8*, i8** %read.out.10, align 8
  %199 = call i8* @nish_alloc_struct(i64 24)
  %200 = bitcast i8* %199 to %struct.nish_result.str.i32*
  %201 = icmp eq i32 %197, 0
  %202 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 0
  store i1 %201, i1* %202, align 1
  %203 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 1
  store i8* %198, i8** %203, align 8
  %204 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 2
  store i32 %197, i32* %204, align 4
  %205 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 0
  %206 = load i1, i1* %205, align 1
  br i1 %206, label %res.ok, label %res.alt

res.ok:
  %207 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 1
  %208 = load i8*, i8** %207, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %209 = phi i8* [ %208, %res.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), %res.alt ]
  store i8* %209, i8** %want.addr, align 8
  %210 = load i32, i32* %n.addr, align 4
  %211 = call i32 @churn(i32 400)
  %212 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %210, i32 %211)
  %213 = extractvalue { i32, i1 } %212, 0
  %214 = extractvalue { i32, i1 } %212, 1
  br i1 %214, label %ovf.fail, label %ovf.ok.12

ovf.ok.12:
  store i32 %213, i32* %n.addr, align 4
  br i1 %show, label %if.then, label %if.end

if.then:
  %215 = load %struct.Box*, %struct.Box** %field.addr, align 8
  %216 = getelementptr inbounds %struct.Box, %struct.Box* %215, i32 0, i32 0
  %217 = load i8*, i8** %216, align 8, !tbaa !4
  %218 = load i8*, i8** %want.addr, align 8
  %219 = call zeroext i1 @nish_str_eq(i8* %217, i8* %218)
  %220 = select i1 %219, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %221 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i8* %220)
  call void @nish_print(i8* %221)
  %222 = load %struct.Box*, %struct.Box** %method.addr, align 8
  %223 = getelementptr inbounds %struct.Box, %struct.Box* %222, i32 0, i32 0
  %224 = load i8*, i8** %223, align 8, !tbaa !4
  %225 = load i8*, i8** %want.addr, align 8
  %226 = call zeroext i1 @nish_str_eq(i8* %224, i8* %225)
  %227 = select i1 %226, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %228 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*), i8* %227)
  call void @nish_print(i8* %228)
  %229 = load %struct.Outer*, %struct.Outer** %nested.addr, align 8
  %230 = getelementptr inbounds %struct.Outer, %struct.Outer* %229, i32 0, i32 0
  %231 = load %struct.Box*, %struct.Box** %230, align 8, !tbaa !6
  %232 = getelementptr inbounds %struct.Box, %struct.Box* %231, i32 0, i32 0
  %233 = load i8*, i8** %232, align 8, !tbaa !4
  %234 = load i8*, i8** %want.addr, align 8
  %235 = call zeroext i1 @nish_str_eq(i8* %233, i8* %234)
  %236 = select i1 %235, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %237 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*), i8* %236)
  call void @nish_print(i8* %237)
  %238 = load %struct.Maybe*, %struct.Maybe** %nullable.addr, align 8
  %239 = getelementptr inbounds %struct.Maybe, %struct.Maybe* %238, i32 0, i32 0
  %240 = load i8*, i8** %239, align 8, !tbaa !8
  %241 = icmp ne i8* %240, null
  %242 = select i1 %241, i8* %240, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
  %243 = load i8*, i8** %want.addr, align 8
  %244 = call zeroext i1 @nish_str_eq(i8* %242, i8* %243)
  %245 = select i1 %244, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %246 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.8 to i8*), i8* %245)
  call void @nish_print(i8* %246)
  %247 = load %struct.Row*, %struct.Row** %row.addr, align 8
  %248 = getelementptr inbounds %struct.Row, %struct.Row* %247, i32 0, i32 0
  %249 = load i8*, i8** %248, align 8
  %250 = load i8*, i8** %want.addr, align 8
  %251 = call zeroext i1 @nish_str_eq(i8* %249, i8* %250)
  %252 = select i1 %251, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %253 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.9 to i8*), i8* %252)
  call void @nish_print(i8* %253)
  %254 = load %struct.Text*, %struct.Text** %text.addr, align 8
  %255 = getelementptr inbounds %struct.Text, %struct.Text* %254, i32 0, i32 1
  %256 = load i8*, i8** %255, align 8, !tbaa !11
  %257 = load i8*, i8** %want.addr, align 8
  %258 = call zeroext i1 @nish_str_eq(i8* %256, i8* %257)
  %259 = select i1 %258, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %260 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), i8* %259)
  call void @nish_print(i8* %260)
  %261 = load %struct.nish_array*, %struct.nish_array** %array.addr, align 8
  %262 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %261, i64 0, i32 0
  %263 = load i64, i64* %262, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %264 = icmp ult i64 0, %263
  br i1 %264, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %263)
  unreachable

bounds.ok:
  %265 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %261, i64 0, i32 2
  %266 = load i8*, i8** %265, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %267 = bitcast i8* %266 to i8**
  %268 = getelementptr inbounds i8*, i8** %267, i64 0
  %269 = load i8*, i8** %268, align 8, !alias.scope !16, !noalias !15, !tbaa !24
  %270 = load i8*, i8** %want.addr, align 8
  %271 = call zeroext i1 @nish_str_eq(i8* %269, i8* %270)
  br i1 %271, label %land.rhs, label %land.end

land.rhs:
  %272 = load %struct.nish_array*, %struct.nish_array** %array.addr, align 8
  %273 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %272, i64 0, i32 0
  %274 = load i64, i64* %273, align 8, !alias.scope !15, !noalias !16, !tbaa !20
  %275 = icmp ult i64 1, %274
  br i1 %275, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 1, i64 %274)
  unreachable

bounds.ok.1:
  %276 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %272, i64 0, i32 2
  %277 = load i8*, i8** %276, align 8, !alias.scope !15, !noalias !16, !tbaa !22
  %278 = bitcast i8* %277 to i8**
  %279 = getelementptr inbounds i8*, i8** %278, i64 1
  %280 = load i8*, i8** %279, align 8, !alias.scope !16, !noalias !15, !tbaa !24
  %281 = load i8*, i8** %want.addr, align 8
  %282 = call zeroext i1 @nish_str_eq(i8* %280, i8* %281)
  br label %land.end

land.end:
  %283 = phi i1 [ false, %bounds.ok ], [ %282, %bounds.ok.1 ]
  %284 = select i1 %283, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %285 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.11 to i8*), i8* %284)
  call void @nish_print(i8* %285)
  %286 = load %struct.Box*, %struct.Box** %ok.addr, align 8
  %287 = getelementptr inbounds %struct.Box, %struct.Box* %286, i32 0, i32 0
  %288 = load i8*, i8** %287, align 8, !tbaa !4
  %289 = load i8*, i8** %want.addr, align 8
  %290 = call zeroext i1 @nish_str_eq(i8* %288, i8* %289)
  %291 = select i1 %290, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %292 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %291)
  call void @nish_print(i8* %292)
  %293 = load %struct.Box*, %struct.Box** %err.addr, align 8
  %294 = getelementptr inbounds %struct.Box, %struct.Box* %293, i32 0, i32 0
  %295 = load i8*, i8** %294, align 8, !tbaa !4
  %296 = load i8*, i8** %want.addr, align 8
  %297 = call zeroext i1 @nish_str_eq(i8* %295, i8* %296)
  %298 = select i1 %297, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %299 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.13 to i8*), i8* %298)
  call void @nish_print(i8* %299)
  %300 = load i8*, i8** %back.addr, align 8
  %301 = load i8*, i8** %want.addr, align 8
  %302 = call zeroext i1 @nish_str_eq(i8* %300, i8* %301)
  %303 = select i1 %302, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %304 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.14 to i8*), i8* %303)
  call void @nish_print(i8* %304)
  %305 = load %struct.Box*, %struct.Box** %own.addr, align 8
  %306 = getelementptr inbounds %struct.Box, %struct.Box* %305, i32 0, i32 0
  %307 = load i8*, i8** %306, align 8, !tbaa !4
  %308 = load i8*, i8** %want.addr, align 8
  %309 = call zeroext i1 @nish_str_eq(i8* %307, i8* %308)
  %310 = select i1 %309, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %311 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.15 to i8*), i8* %310)
  call void @nish_print(i8* %311)
  %312 = load %struct.Box*, %struct.Box** %ownOk.addr, align 8
  %313 = getelementptr inbounds %struct.Box, %struct.Box* %312, i32 0, i32 0
  %314 = load i8*, i8** %313, align 8, !tbaa !4
  %315 = load i8*, i8** %want.addr, align 8
  %316 = call zeroext i1 @nish_str_eq(i8* %314, i8* %315)
  %317 = select i1 %316, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %318 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.16 to i8*), i8* %317)
  call void @nish_print(i8* %318)
  %319 = load %struct.Box*, %struct.Box** %ownErr.addr, align 8
  %320 = getelementptr inbounds %struct.Box, %struct.Box* %319, i32 0, i32 0
  %321 = load i8*, i8** %320, align 8, !tbaa !4
  %322 = load i8*, i8** %want.addr, align 8
  %323 = call zeroext i1 @nish_str_eq(i8* %321, i8* %322)
  %324 = select i1 %323, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %325 = call i8* @nish_str_concat(i8* bitcast ({ i64, [28 x i8] }* @.str.17 to i8*), i8* %324)
  call void @nish_print(i8* %325)
  %326 = load i8*, i8** %read.addr, align 8
  %327 = load i8*, i8** %want.addr, align 8
  %328 = call zeroext i1 @nish_str_eq(i8* %326, i8* %327)
  %329 = select i1 %328, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %330 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.18 to i8*), i8* %329)
  call void @nish_print(i8* %330)
  br label %if.end

if.end:
  %331 = load i32, i32* %n.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %331

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @nish_main() #2 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 3
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %n.addr, align 4
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp eq i32 %3, 2
  %5 = call i32 @once(i8* bitcast ({ i64, [13 x i8] }* @.str.19 to i8*), i1 %4)
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 %5)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %7, i32* %n.addr, align 4
  br label %for.inc

for.inc:
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %11 = load i32, i32* %n.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  call void @nish_print(i8* %12)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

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

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!26, !27, !28, !29, !30}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Outer", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"Maybe", !2, i64 0}
!8 = !{!7, !2, i64 0}
!9 = !{!"i32", !1, i64 0}
!10 = !{!"Text", !9, i64 0, !2, i64 8}
!11 = !{!10, !2, i64 8}
!12 = !{!"nish array"}
!13 = !{!"header", !12}
!14 = !{!"elements", !12}
!15 = !{!13}
!16 = !{!14}
!17 = !{!"header i64", !1, i64 0}
!18 = !{!"header ptr", !1, i64 0}
!19 = !{!"array header", !17, i64 0, !17, i64 8, !18, i64 16}
!20 = !{!19, !17, i64 0}
!21 = !{!19, !17, i64 8}
!22 = !{!19, !18, i64 16}
!23 = !{!"element ptr", !1, i64 0}
!24 = !{!23, !23, i64 0}
!25 = !{!10, !9, i64 0}
!26 = !{i32 8, !"cf-protection-branch", i32 1}
!27 = !{i32 8, !"cf-protection-return", i32 1}
!28 = !{i32 8, !"branch-target-enforcement", i32 1}
!29 = !{i32 8, !"sign-return-address", i32 1}
!30 = !{i32 4, !"probe-stack", !"inline-asm"}
