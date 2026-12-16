%struct.Rt = type { i32 }
%struct.Todo = type { i8*, i1 }
%struct.Computed$$Todo$str = type { %struct.Todo*, i32 }
%struct.Computed$$Todo$i32 = type { %struct.Todo*, i32 }
%struct.Computed$i32$i32 = type { i32, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"[x] \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"[ ] \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"write tests\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal void @Todo.constructor(%struct.Todo* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %title, i1 noundef zeroext %done) #0 {
entry:
  %0 = getelementptr inbounds %struct.Todo, %struct.Todo* %this, i32 0, i32 0
  store i8* %title, i8** %0, align 8, !tbaa !5
  %1 = getelementptr inbounds %struct.Todo, %struct.Todo* %this, i32 0, i32 1
  store i1 %done, i1* %1, align 1, !tbaa !6
  ret void
}

define internal noundef nonnull align 8 i8* @rowLabel(%struct.Todo* noundef nonnull readonly align 8 dereferenceable(16) nocapture %t) #1 {
entry:
  %0 = getelementptr inbounds %struct.Todo, %struct.Todo* %t, i32 0, i32 1
  %1 = load i1, i1* %0, align 1, !tbaa !6
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = getelementptr inbounds %struct.Todo, %struct.Todo* %t, i32 0, i32 0
  %3 = load i8*, i8** %2, align 8, !tbaa !5
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %3)
  br label %cond.end

cond.false:
  %5 = getelementptr inbounds %struct.Todo, %struct.Todo* %t, i32 0, i32 0
  %6 = load i8*, i8** %5, align 8, !tbaa !5
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %6)
  br label %cond.end

cond.end:
  %8 = phi i8* [ %4, %cond.true ], [ %7, %cond.false ]
  ret i8* %8
}

define internal noundef i32 @titleLength(%struct.Todo* noundef nonnull readonly align 8 dereferenceable(16) nocapture %t) #2 {
entry:
  %0 = getelementptr inbounds %struct.Todo, %struct.Todo* %t, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !5
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  ret i32 %4
}

define internal noundef i32 @twice(i32 noundef %n) #1 {
entry:
  %0 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %n, i32 2)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 2)
  unreachable
}

define void @nish_main() #1 {
entry:
  %rt.addr = alloca %struct.Rt*, align 8
  %Rt.obj = alloca %struct.Rt, align 8
  %t.addr = alloca %struct.Todo*, align 8
  %label.addr = alloca %struct.Computed$$Todo$str*, align 8
  %length.addr = alloca i32, align 4
  %size.addr = alloca %struct.Computed$$Todo$i32*, align 8
  %doubled.addr = alloca %struct.Computed$i32$i32*, align 8
  %direct.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Rt, %struct.Rt* %Rt.obj, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !9
  store %struct.Rt* %Rt.obj, %struct.Rt** %rt.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.Todo*
  call void @Todo.constructor(%struct.Todo* %2, i8* bitcast ({ i64, [12 x i8] }* @.str.2 to i8*), i1 false)
  store %struct.Todo* %2, %struct.Todo** %t.addr, align 8
  %3 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %4 = load %struct.Todo*, %struct.Todo** %t.addr, align 8
  %5 = call %struct.Computed$$Todo$str* @computed$$Todo$str(%struct.Rt* %3, %struct.Todo* %4, i32 1)
  store %struct.Computed$$Todo$str* %5, %struct.Computed$$Todo$str** %label.addr, align 8
  store i32 1, i32* %length.addr, align 4
  %6 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %7 = load %struct.Todo*, %struct.Todo** %t.addr, align 8
  %8 = load i32, i32* %length.addr, align 4
  %9 = call %struct.Computed$$Todo$i32* @computed$$Todo$i32(%struct.Rt* %6, %struct.Todo* %7, i32 %8)
  store %struct.Computed$$Todo$i32* %9, %struct.Computed$$Todo$i32** %size.addr, align 8
  %10 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %11 = call %struct.Computed$i32$i32* @computed$i32$i32(%struct.Rt* %10, i32 21, i32 1)
  store %struct.Computed$i32$i32* %11, %struct.Computed$i32$i32** %doubled.addr, align 8
  %12 = load %struct.Computed$$Todo$str*, %struct.Computed$$Todo$str** %label.addr, align 8
  %13 = call i64 @nish_arena_mark()
  %14 = call i8* @read$$Todo$str(%struct.Computed$$Todo$str* %12, i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*))
  %15 = call i8* @nish_arena_keep(i64 %13, i8* %14)
  call void @nish_print(i8* %15)
  %16 = load %struct.Todo*, %struct.Todo** %t.addr, align 8
  %17 = getelementptr inbounds %struct.Todo, %struct.Todo* %16, i32 0, i32 1
  store i1 true, i1* %17, align 1, !tbaa !6
  %18 = load %struct.Computed$$Todo$str*, %struct.Computed$$Todo$str** %label.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @read$$Todo$str(%struct.Computed$$Todo$str* %18, i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*))
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  call void @nish_print(i8* %21)
  %22 = load %struct.Computed$$Todo$i32*, %struct.Computed$$Todo$i32** %size.addr, align 8
  %23 = call i32 @read$$Todo$i32(%struct.Computed$$Todo$i32* %22, i32 0)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %26 = load %struct.Computed$i32$i32*, %struct.Computed$i32$i32** %doubled.addr, align 8
  %27 = call i32 @read$i32$i32(%struct.Computed$i32$i32* %26, i32 0)
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %25, i8* %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %31 = load %struct.Rt*, %struct.Rt** %rt.addr, align 8
  %32 = getelementptr inbounds %struct.Rt, %struct.Rt* %31, i32 0, i32 0
  %33 = load i32, i32* %32, align 4, !tbaa !9
  %34 = call i8* @nish_str_from_i32(i32 %33)
  %35 = call i8* @nish_str_concat(i8* %30, i8* %34)
  call void @nish_print(i8* %35)
  store i32 1, i32* %direct.addr, align 4
  %36 = load i32, i32* %direct.addr, align 4
  %37 = load %struct.Todo*, %struct.Todo** %t.addr, align 8
  %38 = call i64 @nish_arena_mark()
  %39 = call i8* @$ref.0.fr1.$Todo.str.0(i32 %36, %struct.Todo* %37)
  %40 = call i8* @nish_arena_keep(i64 %38, i8* %39)
  call void @nish_print(i8* %40)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @Computed$$Todo$str.constructor(%struct.Computed$$Todo$str* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, %struct.Todo* noundef nonnull align 8 dereferenceable(16) %ctx) #1 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Todo$str, %struct.Computed$$Todo$str* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !11
  %1 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !9
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 1)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  %6 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  store i32 %4, i32* %6, align 4, !tbaa !9
  %7 = getelementptr inbounds %struct.Computed$$Todo$str, %struct.Computed$$Todo$str* %this, i32 0, i32 0
  store %struct.Todo* %ctx, %struct.Todo** %7, align 8, !tbaa !12
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Computed$$Todo$i32.constructor(%struct.Computed$$Todo$i32* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, %struct.Todo* noundef nonnull align 8 dereferenceable(16) %ctx) #1 {
entry:
  %0 = getelementptr inbounds %struct.Computed$$Todo$i32, %struct.Computed$$Todo$i32* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !14
  %1 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !9
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 1)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  %6 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  store i32 %4, i32* %6, align 4, !tbaa !9
  %7 = getelementptr inbounds %struct.Computed$$Todo$i32, %struct.Computed$$Todo$i32* %this, i32 0, i32 0
  store %struct.Todo* %ctx, %struct.Todo** %7, align 8, !tbaa !15
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal void @Computed$i32$i32.constructor(%struct.Computed$i32$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, i32 noundef %ctx) #1 {
entry:
  %0 = getelementptr inbounds %struct.Computed$i32$i32, %struct.Computed$i32$i32* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !17
  %1 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !9
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %2, i32 1)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  %6 = getelementptr inbounds %struct.Rt, %struct.Rt* %rt, i32 0, i32 0
  store i32 %4, i32* %6, align 4, !tbaa !9
  %7 = getelementptr inbounds %struct.Computed$i32$i32, %struct.Computed$i32$i32* %this, i32 0, i32 0
  store i32 %ctx, i32* %7, align 4, !tbaa !18
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Computed$$Todo$str* @computed$$Todo$str(%struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, %struct.Todo* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn) #1 {
entry:
  %c.addr = alloca %struct.Computed$$Todo$str*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Computed$$Todo$str*
  call void @Computed$$Todo$str.constructor(%struct.Computed$$Todo$str* %1, %struct.Rt* %rt, %struct.Todo* %ctx)
  store %struct.Computed$$Todo$str* %1, %struct.Computed$$Todo$str** %c.addr, align 8
  %2 = load %struct.Computed$$Todo$str*, %struct.Computed$$Todo$str** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Computed$$Todo$str, %struct.Computed$$Todo$str* %2, i32 0, i32 1
  store i32 %fn, i32* %3, align 4, !tbaa !11
  %4 = load %struct.Computed$$Todo$str*, %struct.Computed$$Todo$str** %c.addr, align 8
  ret %struct.Computed$$Todo$str* %4
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Computed$$Todo$i32* @computed$$Todo$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, %struct.Todo* noundef nonnull align 8 dereferenceable(16) %ctx, i32 noundef %fn) #1 {
entry:
  %c.addr = alloca %struct.Computed$$Todo$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Computed$$Todo$i32*
  call void @Computed$$Todo$i32.constructor(%struct.Computed$$Todo$i32* %1, %struct.Rt* %rt, %struct.Todo* %ctx)
  store %struct.Computed$$Todo$i32* %1, %struct.Computed$$Todo$i32** %c.addr, align 8
  %2 = load %struct.Computed$$Todo$i32*, %struct.Computed$$Todo$i32** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Computed$$Todo$i32, %struct.Computed$$Todo$i32* %2, i32 0, i32 1
  store i32 %fn, i32* %3, align 4, !tbaa !14
  %4 = load %struct.Computed$$Todo$i32*, %struct.Computed$$Todo$i32** %c.addr, align 8
  ret %struct.Computed$$Todo$i32* %4
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Computed$i32$i32* @computed$i32$i32(%struct.Rt* noundef nonnull align 8 dereferenceable(4) nocapture %rt, i32 noundef %ctx, i32 noundef %fn) #1 {
entry:
  %c.addr = alloca %struct.Computed$i32$i32*, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Computed$i32$i32*
  call void @Computed$i32$i32.constructor(%struct.Computed$i32$i32* %1, %struct.Rt* %rt, i32 %ctx)
  store %struct.Computed$i32$i32* %1, %struct.Computed$i32$i32** %c.addr, align 8
  %2 = load %struct.Computed$i32$i32*, %struct.Computed$i32$i32** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Computed$i32$i32, %struct.Computed$i32$i32* %2, i32 0, i32 1
  store i32 %fn, i32* %3, align 4, !tbaa !17
  %4 = load %struct.Computed$i32$i32*, %struct.Computed$i32$i32** %c.addr, align 8
  ret %struct.Computed$i32$i32* %4
}

define internal noundef nonnull align 8 i8* @read$$Todo$str(%struct.Computed$$Todo$str* noundef nonnull readonly align 8 dereferenceable(16) nocapture %c, i8* noundef nonnull noalias readonly align 8 %fallback) #1 {
entry:
  %fn.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Computed$$Todo$str, %struct.Computed$$Todo$str* %c, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !11
  store i32 %1, i32* %fn.addr, align 4
  %2 = load i32, i32* %fn.addr, align 4
  %3 = icmp ne i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %fn.addr, align 4
  %5 = getelementptr inbounds %struct.Computed$$Todo$str, %struct.Computed$$Todo$str* %c, i32 0, i32 0
  %6 = load %struct.Todo*, %struct.Todo** %5, align 8, !tbaa !12
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @$ref.0.fr1.$Todo.str.0(i32 %4, %struct.Todo* %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  ret i8* %9

if.end:
  ret i8* %fallback
}

define internal noundef i32 @read$$Todo$i32(%struct.Computed$$Todo$i32* noundef nonnull readonly align 8 dereferenceable(16) nocapture %c, i32 noundef %fallback) #2 {
entry:
  %fn.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Computed$$Todo$i32, %struct.Computed$$Todo$i32* %c, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !14
  store i32 %1, i32* %fn.addr, align 4
  %2 = load i32, i32* %fn.addr, align 4
  %3 = icmp ne i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %fn.addr, align 4
  %5 = getelementptr inbounds %struct.Computed$$Todo$i32, %struct.Computed$$Todo$i32* %c, i32 0, i32 0
  %6 = load %struct.Todo*, %struct.Todo** %5, align 8, !tbaa !15
  %7 = call i32 @$ref.0.fr1.$Todo.i32.1(i32 %4, %struct.Todo* %6)
  ret i32 %7

if.end:
  ret i32 %fallback
}

define internal noundef i32 @read$i32$i32(%struct.Computed$i32$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture %c, i32 noundef %fallback) #1 {
entry:
  %fn.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.Computed$i32$i32, %struct.Computed$i32$i32* %c, i32 0, i32 1
  %1 = load i32, i32* %0, align 4, !tbaa !17
  store i32 %1, i32* %fn.addr, align 4
  %2 = load i32, i32* %fn.addr, align 4
  %3 = icmp ne i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = load i32, i32* %fn.addr, align 4
  %5 = getelementptr inbounds %struct.Computed$i32$i32, %struct.Computed$i32$i32* %c, i32 0, i32 0
  %6 = load i32, i32* %5, align 4, !tbaa !18
  %7 = call i32 @$ref.0.fr1.i32.i32.2(i32 %4, i32 %6)
  ret i32 %7

if.end:
  ret i32 %fallback
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.$Todo.str.0(i32 noundef %$t, %struct.Todo* noundef nonnull readonly align 8 dereferenceable(16) nocapture %$a0) #1 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @rowLabel(%struct.Todo* %$a0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
}

define internal noundef i32 @$ref.0.fr1.$Todo.i32.1(i32 noundef %$t, %struct.Todo* noundef nonnull readonly align 8 dereferenceable(16) nocapture %$a0) #2 {
entry:
  %0 = call i32 @titleLength(%struct.Todo* %$a0)
  ret i32 %0
}

define internal noundef i32 @$ref.0.fr1.i32.i32.2(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  %0 = tail call i32 @twice(i32 %$a0)
  ret i32 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!19, !20, !21, !22, !23}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"i1", !1, i64 0}
!4 = !{!"Todo", !2, i64 0, !3, i64 8}
!5 = !{!4, !2, i64 0}
!6 = !{!4, !3, i64 8}
!7 = !{!"i32", !1, i64 0}
!8 = !{!"Rt", !7, i64 0}
!9 = !{!8, !7, i64 0}
!10 = !{!"Computed$$Todo$str", !2, i64 0, !7, i64 8}
!11 = !{!10, !7, i64 8}
!12 = !{!10, !2, i64 0}
!13 = !{!"Computed$$Todo$i32", !2, i64 0, !7, i64 8}
!14 = !{!13, !7, i64 8}
!15 = !{!13, !2, i64 0}
!16 = !{!"Computed$i32$i32", !7, i64 0, !7, i64 4}
!17 = !{!16, !7, i64 4}
!18 = !{!16, !7, i64 0}
!19 = !{i32 8, !"cf-protection-branch", i32 1}
!20 = !{i32 8, !"cf-protection-return", i32 1}
!21 = !{i32 8, !"branch-target-enforcement", i32 1}
!22 = !{i32 8, !"sign-return-address", i32 1}
!23 = !{i32 4, !"probe-stack", !"inline-asm"}
