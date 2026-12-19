%struct.Rt = type { i32, %struct.nish_array* }
%struct.Signal = type { %struct.Rt*, i32 }
%struct.Source = type { %struct.nish_array*, %struct.Computed$$Signal$i32* }
%struct.View = type { %struct.Signal*, %struct.Computed$$Signal$i32*, %struct.Computed$$Source$arr.i32* }
%struct.Effect = type { %struct.View*, i32 }
%struct.Computed$$Signal$i32 = type { %struct.Rt*, %struct.Signal*, i32, i32, i32, i32 }
%struct.Computed$$Source$arr.i32 = type { %struct.Rt*, %struct.Source*, i32, %struct.nish_array*, i32, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"count \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" doubled \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" kept [\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"]\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"doubled ran \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c" kept ran \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" version \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #6
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #6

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

define internal void @Signal.constructor(%struct.Signal* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  store i32 %value, i32* %1, align 4, !tbaa !6
  ret void
}

define internal noundef i32 @Signal.get(%struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !6
  ret i32 %1
}

define internal void @Signal.set(%struct.Signal* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %value) #2 {
entry:
  %e.addr = alloca %struct.Effect*, align 8
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !6
  %2 = icmp eq i32 %value, %1
  br i1 %2, label %if.then, label %if.end

if.then:
  ret void

if.end:
  %3 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 1
  store i32 %value, i32* %3, align 4, !tbaa !6
  %4 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %5 = load %struct.Rt*, %struct.Rt** %4, align 8, !tbaa !5
  %6 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %7 = load %struct.Rt*, %struct.Rt** %6, align 8, !tbaa !5
  %8 = getelementptr inbounds %struct.Rt, %struct.Rt* %7, i32 0, i32 0
  %9 = load i32, i32* %8, align 4, !tbaa !8
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 1)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = getelementptr inbounds %struct.Rt, %struct.Rt* %5, i32 0, i32 0
  store i32 %11, i32* %13, align 4, !tbaa !8
  %14 = getelementptr inbounds %struct.Signal, %struct.Signal* %this, i32 0, i32 0
  %15 = load %struct.Rt*, %struct.Rt** %14, align 8, !tbaa !5
  %16 = getelementptr inbounds %struct.Rt, %struct.Rt* %15, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8, !tbaa !9
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %18 = load i64, i64* %forof.idx, align 8
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %20 = load i64, i64* %19, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %21 = icmp ult i64 %18, %20
  br i1 %21, label %forof.body, label %forof.end

forof.body:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %24 = bitcast i8* %23 to %struct.Effect**
  %25 = getelementptr inbounds %struct.Effect*, %struct.Effect** %24, i64 %18
  %26 = load %struct.Effect*, %struct.Effect** %25, align 8, !alias.scope !14, !noalias !13, !tbaa !21
  store %struct.Effect* %26, %struct.Effect** %e.addr, align 8
  %27 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %28 = getelementptr inbounds %struct.Effect, %struct.Effect* %27, i32 0, i32 1
  %29 = load i32, i32* %28, align 4, !tbaa !23
  %30 = load %struct.Effect*, %struct.Effect** %e.addr, align 8
  %31 = getelementptr inbounds %struct.Effect, %struct.Effect* %30, i32 0, i32 0
  %32 = load %struct.View*, %struct.View** %31, align 8, !tbaa !24
  call void @$ref.0.fr1.$View.void.0(i32 %29, %struct.View* %32)
  br label %forof.inc

forof.inc:
  %33 = load i64, i64* %forof.idx, align 8
  %34 = add i64 %33, 1
  store i64 %34, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Computed$$Signal$i32.constructor(%struct.Computed$$Signal$i32* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, %struct.Signal* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn, i32 noundef %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 5
  store i32 1, i32* %0, align 4, !tbaa !26
  %1 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %1, align 8, !tbaa !27
  %2 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 1
  store %struct.Signal* %ctx, %struct.Signal** %2, align 8, !tbaa !28
  %3 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 2
  store i32 %fn, i32* %3, align 4, !tbaa !29
  %4 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 3
  store i32 %value, i32* %4, align 4, !tbaa !30
  %5 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !8
  %7 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 4
  store i32 %6, i32* %7, align 4, !tbaa !31
  ret void
}

define internal noundef i32 @Computed$$Signal$i32.get(%struct.Computed$$Signal$i32* noundef nonnull align 8 dereferenceable(32) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 4
  %1 = load i32, i32* %0, align 4, !tbaa !31
  %2 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !27
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = icmp ne i32 %1, %5
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 2
  %8 = load i32, i32* %7, align 4, !tbaa !29
  %9 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 1
  %10 = load %struct.Signal*, %struct.Signal** %9, align 8, !tbaa !28
  %11 = call i32 @$ref.0.fr1.$Signal.i32.1(i32 %8, %struct.Signal* %10)
  %12 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 3
  store i32 %11, i32* %12, align 4, !tbaa !30
  %13 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 0
  %14 = load %struct.Rt*, %struct.Rt** %13, align 8, !tbaa !27
  %15 = getelementptr inbounds %struct.Rt, %struct.Rt* %14, i32 0, i32 0
  %16 = load i32, i32* %15, align 4, !tbaa !8
  %17 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 4
  store i32 %16, i32* %17, align 4, !tbaa !31
  %18 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 5
  %19 = load i32, i32* %18, align 4, !tbaa !26
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %19, i32 1)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok

ovf.ok:
  %23 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 5
  store i32 %21, i32* %23, align 4, !tbaa !26
  br label %if.end

if.end:
  %24 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %this, i32 0, i32 3
  %25 = load i32, i32* %24, align 4, !tbaa !30
  ret i32 %25

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Source.constructor(%struct.Source* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %items, %struct.Computed$$Signal$i32* noundef nonnull align 8 dereferenceable(32) %doubled) #0 {
entry:
  %0 = getelementptr inbounds %struct.Source, %struct.Source* %this, i32 0, i32 0
  store %struct.nish_array* %items, %struct.nish_array** %0, align 8, !tbaa !33
  %1 = getelementptr inbounds %struct.Source, %struct.Source* %this, i32 0, i32 1
  store %struct.Computed$$Signal$i32* %doubled, %struct.Computed$$Signal$i32** %1, align 8, !tbaa !34
  ret void
}

define internal void @Computed$$Source$arr.i32.constructor(%struct.Computed$$Source$arr.i32* noundef nonnull noalias align 8 dereferenceable(40) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, %struct.Source* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %value) #0 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 5
  store i32 1, i32* %0, align 4, !tbaa !36
  %1 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 0
  store %struct.Rt* %rt, %struct.Rt** %1, align 8, !tbaa !37
  %2 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 1
  store %struct.Source* %ctx, %struct.Source** %2, align 8, !tbaa !38
  %3 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 2
  store i32 %fn, i32* %3, align 4, !tbaa !39
  %4 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 3
  store %struct.nish_array* %value, %struct.nish_array** %4, align 8, !tbaa !40
  %5 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !8
  %7 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 4
  store i32 %6, i32* %7, align 4, !tbaa !41
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @Computed$$Source$arr.i32.get(%struct.Computed$$Source$arr.i32* noundef nonnull align 8 dereferenceable(40) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 4
  %1 = load i32, i32* %0, align 4, !tbaa !41
  %2 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 0
  %3 = load %struct.Rt*, %struct.Rt** %2, align 8, !tbaa !37
  %4 = getelementptr inbounds %struct.Rt, %struct.Rt* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !8
  %6 = icmp ne i32 %1, %5
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 2
  %8 = load i32, i32* %7, align 4, !tbaa !39
  %9 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 1
  %10 = load %struct.Source*, %struct.Source** %9, align 8, !tbaa !38
  %11 = call %struct.nish_array* @$ref.0.fr1.$Source.arr.i32.2(i32 %8, %struct.Source* %10)
  %12 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 3
  store %struct.nish_array* %11, %struct.nish_array** %12, align 8, !tbaa !40
  %13 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 0
  %14 = load %struct.Rt*, %struct.Rt** %13, align 8, !tbaa !37
  %15 = getelementptr inbounds %struct.Rt, %struct.Rt* %14, i32 0, i32 0
  %16 = load i32, i32* %15, align 4, !tbaa !8
  %17 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 4
  store i32 %16, i32* %17, align 4, !tbaa !41
  %18 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 5
  %19 = load i32, i32* %18, align 4, !tbaa !36
  %20 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %19, i32 1)
  %21 = extractvalue { i32, i1 } %20, 0
  %22 = extractvalue { i32, i1 } %20, 1
  br i1 %22, label %ovf.fail, label %ovf.ok

ovf.ok:
  %23 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 5
  store i32 %21, i32* %23, align 4, !tbaa !36
  br label %if.end

if.end:
  %24 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %this, i32 0, i32 3
  %25 = load %struct.nish_array*, %struct.nish_array** %24, align 8, !tbaa !40
  ret %struct.nish_array* %25

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @View.constructor(%struct.View* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, %struct.Signal* noundef nonnull align 8 dereferenceable(16) %count, %struct.Computed$$Signal$i32* noundef nonnull align 8 dereferenceable(32) %doubled, %struct.Computed$$Source$arr.i32* noundef nonnull align 8 dereferenceable(40) %kept) #0 {
entry:
  %0 = getelementptr inbounds %struct.View, %struct.View* %this, i32 0, i32 0
  store %struct.Signal* %count, %struct.Signal** %0, align 8, !tbaa !43
  %1 = getelementptr inbounds %struct.View, %struct.View* %this, i32 0, i32 1
  store %struct.Computed$$Signal$i32* %doubled, %struct.Computed$$Signal$i32** %1, align 8, !tbaa !44
  %2 = getelementptr inbounds %struct.View, %struct.View* %this, i32 0, i32 2
  store %struct.Computed$$Source$arr.i32* %kept, %struct.Computed$$Source$arr.i32** %2, align 8, !tbaa !45
  ret void
}

define internal void @Effect.constructor(%struct.Effect* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.View* noundef nonnull align 8 dereferenceable(24) %view, i32 noundef %fn) #0 {
entry:
  %0 = getelementptr inbounds %struct.Effect, %struct.Effect* %this, i32 0, i32 0
  store %struct.View* %view, %struct.View** %0, align 8, !tbaa !24
  %1 = getelementptr inbounds %struct.Effect, %struct.Effect* %this, i32 0, i32 1
  store i32 %fn, i32* %1, align 4, !tbaa !23
  ret void
}

define internal void @effect(%struct.Rt* noundef nonnull readonly align 8 dereferenceable(16) nocapture %rt, %struct.View* noundef nonnull align 8 dereferenceable(24) %view, i32 noundef %fn) #2 {
entry:
  %0 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !9
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.Effect*
  call void @Effect.constructor(%struct.Effect* %3, %struct.View* %view, i32 %fn)
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  %7 = load i64, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !46
  %8 = icmp eq i64 %5, %7
  br i1 %8, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %1, i64 8)
  br label %push.store

push.store:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %11 = bitcast i8* %10 to %struct.Effect**
  %12 = getelementptr inbounds %struct.Effect*, %struct.Effect** %11, i64 %5
  store %struct.Effect* %3, %struct.Effect** %12, align 8, !alias.scope !14, !noalias !13, !tbaa !21
  %13 = add i64 %5, 1
  store i64 %13, i64* %4, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %14 = trunc i64 %13 to i32
  call void @$ref.0.fr1.$View.void.0(i32 %fn, %struct.View* %view)
  ret void
}

define internal noundef i32 @double(%struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %s) #2 {
entry:
  %0 = call i32 @Signal.get(%struct.Signal* %s)
  %1 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %0, i32 2)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @keepAbove(%struct.Source* noundef nonnull readonly align 8 dereferenceable(16) nocapture %src) #2 {
entry:
  %floor.addr = alloca i32, align 4
  %out.addr = alloca %struct.nish_array*, align 8
  %x.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %0 = getelementptr inbounds %struct.Source, %struct.Source* %src, i32 0, i32 1
  %1 = load %struct.Computed$$Signal$i32*, %struct.Computed$$Signal$i32** %0, align 8, !tbaa !34
  %2 = call i32 @Computed$$Signal$i32.get(%struct.Computed$$Signal$i32* %1)
  store i32 %2, i32* %floor.addr, align 4
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !46
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  store %struct.nish_array* %4, %struct.nish_array** %out.addr, align 8
  %8 = getelementptr inbounds %struct.Source, %struct.Source* %src, i32 0, i32 0
  %9 = load %struct.nish_array*, %struct.nish_array** %8, align 8, !tbaa !33
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %10 = load i64, i64* %forof.idx, align 8
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %13 = icmp ult i64 %10, %12
  br i1 %13, label %forof.body, label %forof.end

forof.body:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %16 = bitcast i8* %15 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %10
  %18 = load i32, i32* %17, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  store i32 %18, i32* %x.addr, align 4
  %19 = load i32, i32* %x.addr, align 4
  %20 = load i32, i32* %floor.addr, align 4
  %21 = icmp sgt i32 %19, %20
  br i1 %21, label %if.then, label %if.end

if.then:
  %22 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %23 = load i32, i32* %x.addr, align 4
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 1
  %27 = load i64, i64* %26, align 8, !alias.scope !13, !noalias !14, !tbaa !46
  %28 = icmp eq i64 %25, %27
  br i1 %28, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %22, i64 4)
  br label %push.store

push.store:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %22, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %31 = bitcast i8* %30 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 %25
  store i32 %23, i32* %32, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %33 = add i64 %25, 1
  store i64 %33, i64* %24, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %34 = trunc i64 %33 to i32
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %35 = load i64, i64* %forof.idx, align 8
  %36 = add i64 %35, 1
  store i64 %36, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %37 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %37
}

define internal noundef nonnull align 8 i8* @list(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs) #2 {
entry:
  %s.addr = alloca i8*, align 8
  %x.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %0
  %8 = load i32, i32* %7, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  store i32 %8, i32* %x.addr, align 4
  %9 = load i8*, i8** %s.addr, align 8
  %10 = call zeroext i1 @nish_str_eq(i8* %9, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load i32, i32* %x.addr, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %s.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %15 = load i32, i32* %x.addr, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* %14, i8* %16)
  br label %cond.end

cond.end:
  %18 = phi i8* [ %12, %cond.true ], [ %17, %cond.false ]
  store i8* %18, i8** %s.addr, align 8
  br label %forof.inc

forof.inc:
  %19 = load i64, i64* %forof.idx, align 8
  %20 = add i64 %19, 1
  store i64 %20, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %21 = load i8*, i8** %s.addr, align 8
  ret i8* %21
}

define internal void @show(%struct.View* noundef nonnull readonly align 8 dereferenceable(24) nocapture %v) #2 {
entry:
  %0 = getelementptr inbounds %struct.View, %struct.View* %v, i32 0, i32 0
  %1 = load %struct.Signal*, %struct.Signal** %0, align 8, !tbaa !43
  %2 = call i32 @Signal.get(%struct.Signal* %1)
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [10 x i8] }* @.str.3 to i8*))
  %6 = getelementptr inbounds %struct.View, %struct.View* %v, i32 0, i32 1
  %7 = load %struct.Computed$$Signal$i32*, %struct.Computed$$Signal$i32** %6, align 8, !tbaa !44
  %8 = call i32 @Computed$$Signal$i32.get(%struct.Computed$$Signal$i32* %7)
  %9 = call i8* @nish_str_from_i32(i32 %8)
  %10 = call i8* @nish_str_concat(i8* %5, i8* %9)
  %11 = call i8* @nish_str_concat(i8* %10, i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*))
  %12 = getelementptr inbounds %struct.View, %struct.View* %v, i32 0, i32 2
  %13 = load %struct.Computed$$Source$arr.i32*, %struct.Computed$$Source$arr.i32** %12, align 8, !tbaa !45
  %14 = call %struct.nish_array* @Computed$$Source$arr.i32.get(%struct.Computed$$Source$arr.i32* %13)
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @list(%struct.nish_array* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  %18 = call i8* @nish_str_concat(i8* %11, i8* %17)
  %19 = call i8* @nish_str_concat(i8* %18, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  call void @nish_print(i8* %19)
  ret void
}

define noundef i32 @nish_main() #2 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %count.addr = alloca %struct.Signal*, align 8
  %doubled.addr = alloca %struct.Computed$$Signal$i32*, align 8
  %kept.addr = alloca %struct.Computed$$Source$arr.i32*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Rt*
  %2 = getelementptr inbounds %struct.Rt, %struct.Rt* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 0, i64* %5, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 0, i64* %6, align 8, !alias.scope !13, !noalias !14, !tbaa !46
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* null, i8** %7, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %8 = getelementptr inbounds %struct.Rt, %struct.Rt* %1, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %8, align 8, !tbaa !9
  store %struct.Rt* %1, %struct.Rt** %rt.addr, align 8
  %9 = call i8* @nish_alloc_struct(i64 16)
  %10 = bitcast i8* %9 to %struct.Signal*
  %11 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  call void @Signal.constructor(%struct.Signal* %10, %struct.Rt* %11, i32 1)
  store %struct.Signal* %10, %struct.Signal** %count.addr, align 8
  %12 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %13 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  %14 = call %struct.Computed$$Signal$i32* @computed$$Signal$i32(%struct.Rt* %12, %struct.Signal* %13, i32 1)
  store %struct.Computed$$Signal$i32* %14, %struct.Computed$$Signal$i32** %doubled.addr, align 8
  %15 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %16 = call i8* @nish_alloc_struct(i64 16)
  %17 = bitcast i8* %16 to %struct.Source*
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 7, i64* %20, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 7, i64* %21, align 8, !alias.scope !13, !noalias !14, !tbaa !46
  %22 = call i8* @nish_alloc_struct(i64 28)
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* %22, i8** %23, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %24 = bitcast i8* %22 to i32*
  %25 = getelementptr inbounds i32, i32* %24, i64 0
  store i32 1, i32* %25, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %26 = getelementptr inbounds i32, i32* %24, i64 1
  store i32 3, i32* %26, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %27 = getelementptr inbounds i32, i32* %24, i64 2
  store i32 5, i32* %27, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %28 = getelementptr inbounds i32, i32* %24, i64 3
  store i32 7, i32* %28, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %29 = getelementptr inbounds i32, i32* %24, i64 4
  store i32 9, i32* %29, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %30 = getelementptr inbounds i32, i32* %24, i64 5
  store i32 11, i32* %30, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %31 = getelementptr inbounds i32, i32* %24, i64 6
  store i32 13, i32* %31, align 4, !alias.scope !14, !noalias !13, !tbaa !48
  %32 = load %struct.Computed$$Signal$i32*, %struct.Computed$$Signal$i32** %doubled.addr, align 8
  call void @Source.constructor(%struct.Source* %17, %struct.nish_array* %19, %struct.Computed$$Signal$i32* %32)
  %33 = call %struct.Computed$$Source$arr.i32* @computed$$Source$arr.i32(%struct.Rt* %15, %struct.Source* %17, i32 1)
  store %struct.Computed$$Source$arr.i32* %33, %struct.Computed$$Source$arr.i32** %kept.addr, align 8
  %34 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %35 = call i8* @nish_alloc_struct(i64 24)
  %36 = bitcast i8* %35 to %struct.View*
  %37 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  %38 = load %struct.Computed$$Signal$i32*, %struct.Computed$$Signal$i32** %doubled.addr, align 8
  %39 = load %struct.Computed$$Source$arr.i32*, %struct.Computed$$Source$arr.i32** %kept.addr, align 8
  call void @View.constructor(%struct.View* %36, %struct.Signal* %37, %struct.Computed$$Signal$i32* %38, %struct.Computed$$Source$arr.i32* %39)
  call void @effect(%struct.Rt* %34, %struct.View* %36, i32 1)
  %40 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %40, i32 2)
  %41 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %41, i32 2)
  %42 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %42, i32 4)
  %43 = load %struct.Signal*, %struct.Signal** %count.addr, align 8
  call void @Signal.set(%struct.Signal* %43, i32 7)
  %44 = load %struct.Computed$$Signal$i32*, %struct.Computed$$Signal$i32** %doubled.addr, align 8
  %45 = getelementptr inbounds %struct.Computed$$Signal$i32, %struct.Computed$$Signal$i32* %44, i32 0, i32 5
  %46 = load i32, i32* %45, align 4, !tbaa !26
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.6 to i8*), i8* %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [11 x i8] }* @.str.7 to i8*))
  %50 = load %struct.Computed$$Source$arr.i32*, %struct.Computed$$Source$arr.i32** %kept.addr, align 8
  %51 = getelementptr inbounds %struct.Computed$$Source$arr.i32, %struct.Computed$$Source$arr.i32* %50, i32 0, i32 5
  %52 = load i32, i32* %51, align 4, !tbaa !36
  %53 = call i8* @nish_str_from_i32(i32 %52)
  %54 = call i8* @nish_str_concat(i8* %49, i8* %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [10 x i8] }* @.str.8 to i8*))
  %56 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %57 = getelementptr inbounds %struct.Rt, %struct.Rt* %56, i32 0, i32 0
  %58 = load i32, i32* %57, align 4, !tbaa !8
  %59 = call i8* @nish_str_from_i32(i32 %58)
  %60 = call i8* @nish_str_concat(i8* %55, i8* %59)
  call void @nish_print(i8* %60)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(32) %struct.Computed$$Signal$i32* @computed$$Signal$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, %struct.Signal* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 32)
  %1 = bitcast i8* %0 to %struct.Computed$$Signal$i32*
  %2 = call i32 @$ref.0.fr1.$Signal.i32.1(i32 %fn, %struct.Signal* %ctx)
  call void @Computed$$Signal$i32.constructor(%struct.Computed$$Signal$i32* %1, %struct.Rt* %rt, %struct.Signal* %ctx, i32 %fn, i32 %2)
  ret %struct.Computed$$Signal$i32* %1
}

define internal noundef nonnull align 8 dereferenceable(40) %struct.Computed$$Source$arr.i32* @computed$$Source$arr.i32(%struct.Rt* noundef nonnull align 8 dereferenceable(16) %rt, %struct.Source* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 40)
  %1 = bitcast i8* %0 to %struct.Computed$$Source$arr.i32*
  %2 = call %struct.nish_array* @$ref.0.fr1.$Source.arr.i32.2(i32 %fn, %struct.Source* %ctx)
  call void @Computed$$Source$arr.i32.constructor(%struct.Computed$$Source$arr.i32* %1, %struct.Rt* %rt, %struct.Source* %ctx, i32 %fn, %struct.nish_array* %2)
  ret %struct.Computed$$Source$arr.i32* %1
}

define internal void @$ref.0.fr1.$View.void.0(i32 noundef %$t, %struct.View* noundef nonnull readonly align 8 dereferenceable(24) nocapture %$a0) #2 {
entry:
  call void @show(%struct.View* %$a0)
  ret void
}

define internal noundef i32 @$ref.0.fr1.$Signal.i32.1(i32 noundef %$t, %struct.Signal* noundef nonnull readonly align 8 dereferenceable(16) nocapture %$a0) #2 {
entry:
  %0 = call i32 @double(%struct.Signal* %$a0)
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @$ref.0.fr1.$Source.arr.i32.2(i32 noundef %$t, %struct.Source* noundef nonnull readonly align 8 dereferenceable(16) nocapture %$a0) #2 {
entry:
  %0 = call %struct.nish_array* @keepAbove(%struct.Source* %$a0)
  ret %struct.nish_array* %0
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

!llvm.module.flags = !{!49, !50, !51, !52, !53}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i32", !1, i64 0}
!4 = !{!"Signal", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"Rt", !3, i64 0, !2, i64 8}
!8 = !{!7, !3, i64 0}
!9 = !{!7, !2, i64 8}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !16, i64 16}
!20 = !{!"element ptr", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!"Effect", !2, i64 0, !3, i64 8}
!23 = !{!22, !3, i64 8}
!24 = !{!22, !2, i64 0}
!25 = !{!"Computed$$Signal$i32", !2, i64 0, !2, i64 8, !3, i64 16, !3, i64 20, !3, i64 24, !3, i64 28}
!26 = !{!25, !3, i64 28}
!27 = !{!25, !2, i64 0}
!28 = !{!25, !2, i64 8}
!29 = !{!25, !3, i64 16}
!30 = !{!25, !3, i64 20}
!31 = !{!25, !3, i64 24}
!32 = !{!"Source", !2, i64 0, !2, i64 8}
!33 = !{!32, !2, i64 0}
!34 = !{!32, !2, i64 8}
!35 = !{!"Computed$$Source$arr.i32", !2, i64 0, !2, i64 8, !3, i64 16, !2, i64 24, !3, i64 32, !3, i64 36}
!36 = !{!35, !3, i64 36}
!37 = !{!35, !2, i64 0}
!38 = !{!35, !2, i64 8}
!39 = !{!35, !3, i64 16}
!40 = !{!35, !2, i64 24}
!41 = !{!35, !3, i64 32}
!42 = !{!"View", !2, i64 0, !2, i64 8, !2, i64 16}
!43 = !{!42, !2, i64 0}
!44 = !{!42, !2, i64 8}
!45 = !{!42, !2, i64 16}
!46 = !{!17, !15, i64 8}
!47 = !{!"element i32", !1, i64 0}
!48 = !{!47, !47, i64 0}
!49 = !{i32 8, !"cf-protection-branch", i32 1}
!50 = !{i32 8, !"cf-protection-return", i32 1}
!51 = !{i32 8, !"branch-target-enforcement", i32 1}
!52 = !{i32 8, !"sign-return-address", i32 1}
!53 = !{i32 4, !"probe-stack", !"inline-asm"}
