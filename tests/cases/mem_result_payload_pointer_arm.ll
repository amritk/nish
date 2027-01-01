%struct.Box = type { i8* }
%struct.Cell = type { i8*, %struct.Box*, %struct.nish_result.str.i32* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.$Box.i32 = type { i1, %struct.Box*, i32 }
%struct.nish_result.bool.str = type { i1, i1, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"text \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"direct \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"direct error \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"boxed \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"twice \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"whole \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"pad \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"made here \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"passed on \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"lost\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #2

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

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i8* %s, i8** %0, align 8, !tbaa !4
  ret void
}

define internal void @Cell.constructor(%struct.Cell* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Cell, %struct.Cell* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !6
  %1 = call i8* @nish_alloc_struct(i64 8)
  %2 = bitcast i8* %1 to %struct.Box*
  call void @Box.constructor(%struct.Box* %2, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  %3 = getelementptr inbounds %struct.Cell, %struct.Cell* %this, i32 0, i32 1
  store %struct.Box* %2, %struct.Box** %3, align 8, !tbaa !7
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 false, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 0, i32* %7, align 4
  %8 = getelementptr inbounds %struct.Cell, %struct.Cell* %this, i32 0, i32 2
  store %struct.nish_result.str.i32* %5, %struct.nish_result.str.i32** %8, align 8, !tbaa !8
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %t.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %t.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 200
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = load i32, i32* %t.addr, align 4
  %7 = load i32, i32* %i.addr, align 4
  %8 = call i8* @nish_str_from_i32(i32 %7)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i8* %8)
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %6, i32 %12)
  %14 = extractvalue { i32, i1 } %13, 0
  %15 = extractvalue { i32, i1 } %13, 1
  br i1 %15, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %14, i32* %t.addr, align 4
  %16 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %17 = load i8*, i8** %16, align 8
  %18 = icmp eq i8* %17, %3
  br i1 %18, label %pass.rewind, label %pass.free

pass.rewind:
  %19 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %19, align 8
  br label %pass.done

pass.free:
  %20 = ptrtoint i8* %3 to i64
  %21 = add i64 %20, %5
  call void @nish_arena_release(i64 %21)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load i32, i32* %t.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %24

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal { i1, i8*, i64 } @okText(i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %0 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %s, 1
  ret { i1, i8*, i64 } %0
}

define internal { i1, i64, i8* } @errText(i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %0 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %s, 2
  ret { i1, i64, i8* } %0
}

define internal { i1, i8*, i64 } @okBox(%struct.Box* noundef nonnull align 8 dereferenceable(8) %b) #0 {
entry:
  %0 = bitcast %struct.Box* %b to i8*
  %1 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %0, 1
  ret { i1, i8*, i64 } %1
}

define internal { i1, i8*, i64 } @text(i32 noundef %n) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %n, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = call i8* @nish_str_from_i32(i32 %n)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %3)
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %4, i8** %6, align 8
  br label %cond.end

cond.end:
  %7 = phi %struct.nish_result.str.i32* [ %nish_result.str.i32.obj, %cond.true ], [ %nish_result.str.i32.obj.1, %cond.false ]
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  ret { i1, i8*, i64 } %17
}

define internal { i1, i8*, i64 } @same({ i1, i8*, i64 } %r) #2 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = insertvalue { i1, i8*, i64 } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = insertvalue { i1, i8*, i64 } %9, i8* %14, 1
  %16 = insertvalue { i1, i8*, i64 } %15, i64 %12, 2
  ret { i1, i8*, i64 } %16
}

define internal { i1, i8*, i64 } @proved({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i8*, i64 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = insertvalue { i1, i8*, i64 } %11, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %14, 2
  ret { i1, i8*, i64 } %18

if.end:
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %20 = load i32, i32* %19, align 4
  %21 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %20, i32 1)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok

ovf.ok:
  %24 = zext i32 %22 to i64
  %25 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %24, 2
  ret { i1, i8*, i64 } %25

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal void @put({ i1, i8*, i64 } %r, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %2, i8** %3, align 8
  %4 = extractvalue { i1, i8*, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.Cell, %struct.Cell* %c, i32 0, i32 0
  store i8* %10, i8** %11, align 8, !tbaa !6
  br label %if.end

if.end:
  ret void
}

define internal void @putError({ i1, i64, i8* } %r, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = extractvalue { i1, i64, i8* } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i8* } %r, 1
  %3 = trunc i64 %2 to i32
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %3, i32* %4, align 4
  %5 = extractvalue { i1, i64, i8* } %r, 2
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %5, i8** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.Cell, %struct.Cell* %c, i32 0, i32 0
  store i8* %12, i8** %13, align 8, !tbaa !6
  br label %if.end

if.end:
  ret void
}

define internal void @putBox({ i1, i8*, i64 } %r, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %nish_result.$Box.i32.obj = alloca %struct.nish_result.$Box.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = bitcast i8* %2 to %struct.Box*
  %4 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 1
  store %struct.Box* %3, %struct.Box** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 1
  %11 = load %struct.Box*, %struct.Box** %10, align 8
  %12 = getelementptr inbounds %struct.Cell, %struct.Cell* %c, i32 0, i32 1
  store %struct.Box* %11, %struct.Box** %12, align 8, !tbaa !7
  br label %if.end

if.end:
  ret void
}

define internal void @putWhole({ i1, i8*, i64 } %r, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_result.str.i32*
  %2 = extractvalue { i1, i8*, i64 } %r, 0
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %1, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i8*, i64 } %r, 1
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %1, i32 0, i32 1
  store i8* %4, i8** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %r, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %1, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.Cell, %struct.Cell* %c, i32 0, i32 2
  store %struct.nish_result.str.i32* %1, %struct.nish_result.str.i32** %9, align 8, !tbaa !8
  ret void
}

define internal void @direct(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.3 to i8*), i8* %0)
  %2 = call { i1, i8*, i64 } @okText(i8* %1)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %5, i8** %6, align 8
  %7 = extractvalue { i1, i8*, i64 } %2, 2
  %8 = trunc i64 %7 to i32
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i8*, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = insertvalue { i1, i8*, i64 } %12, i8* %17, 1
  %19 = insertvalue { i1, i8*, i64 } %18, i64 %15, 2
  call void @put({ i1, i8*, i64 } %19, %struct.Cell* %c)
  ret void
}

define internal void @directError(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.4 to i8*), i8* %0)
  %2 = call { i1, i64, i8* } @errText(i8* %1)
  %3 = extractvalue { i1, i64, i8* } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i64, i8* } %2, 1
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = extractvalue { i1, i64, i8* } %2, 2
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %8, i8** %9, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i64, i8* } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %14 = load i8*, i8** %13, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  %17 = zext i32 %16 to i64
  %18 = insertvalue { i1, i64, i8* } %12, i64 %17, 1
  %19 = insertvalue { i1, i64, i8* } %18, i8* %14, 2
  call void @putError({ i1, i64, i8* } %19, %struct.Cell* %c)
  ret void
}

define internal void @boxed(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %nish_result.$Box.i32.obj = alloca %struct.nish_result.$Box.i32, align 8
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.Box*
  %2 = call i8* @nish_str_from_i32(i32 %n)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %2)
  call void @Box.constructor(%struct.Box* %1, i8* %3)
  %4 = call { i1, i8*, i64 } @okBox(%struct.Box* %1)
  %5 = extractvalue { i1, i8*, i64 } %4, 0
  %6 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = extractvalue { i1, i8*, i64 } %4, 1
  %8 = bitcast i8* %7 to %struct.Box*
  %9 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 1
  store %struct.Box* %8, %struct.Box** %9, align 8
  %10 = extractvalue { i1, i8*, i64 } %4, 2
  %11 = trunc i64 %10 to i32
  %12 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 2
  store i32 %11, i32* %12, align 4
  %13 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = insertvalue { i1, i8*, i64 } undef, i1 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 2
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_result.$Box.i32, %struct.nish_result.$Box.i32* %nish_result.$Box.i32.obj, i32 0, i32 1
  %20 = load %struct.Box*, %struct.Box** %19, align 8
  %21 = bitcast %struct.Box* %20 to i8*
  %22 = insertvalue { i1, i8*, i64 } %15, i8* %21, 1
  %23 = insertvalue { i1, i8*, i64 } %22, i64 %18, 2
  call void @putBox({ i1, i8*, i64 } %23, %struct.Cell* %c)
  ret void
}

define internal void @twice(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.2 = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %0)
  %2 = call { i1, i8*, i64 } @okText(i8* %1)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %5, i8** %6, align 8
  %7 = extractvalue { i1, i8*, i64 } %2, 2
  %8 = trunc i64 %7 to i32
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i8*, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = insertvalue { i1, i8*, i64 } %12, i8* %17, 1
  %19 = insertvalue { i1, i8*, i64 } %18, i64 %15, 2
  %20 = call { i1, i8*, i64 } @proved({ i1, i8*, i64 } %19)
  %21 = extractvalue { i1, i8*, i64 } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i8*, i64 } %20, 1
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %23, i8** %24, align 8
  %25 = extractvalue { i1, i8*, i64 } %20, 2
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %26, i32* %27, align 4
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i8*, i64 } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  %32 = load i32, i32* %31, align 4
  %33 = zext i32 %32 to i64
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  %36 = insertvalue { i1, i8*, i64 } %30, i8* %35, 1
  %37 = insertvalue { i1, i8*, i64 } %36, i64 %33, 2
  %38 = call { i1, i8*, i64 } @same({ i1, i8*, i64 } %37)
  %39 = extractvalue { i1, i8*, i64 } %38, 0
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  store i1 %39, i1* %40, align 1
  %41 = extractvalue { i1, i8*, i64 } %38, 1
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  store i8* %41, i8** %42, align 8
  %43 = extractvalue { i1, i8*, i64 } %38, 2
  %44 = trunc i64 %43 to i32
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  store i32 %44, i32* %45, align 4
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 0
  %47 = load i1, i1* %46, align 1
  %48 = insertvalue { i1, i8*, i64 } undef, i1 %47, 0
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 2
  %50 = load i32, i32* %49, align 4
  %51 = zext i32 %50 to i64
  %52 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.2, i32 0, i32 1
  %53 = load i8*, i8** %52, align 8
  %54 = insertvalue { i1, i8*, i64 } %48, i8* %53, 1
  %55 = insertvalue { i1, i8*, i64 } %54, i64 %51, 2
  call void @put({ i1, i8*, i64 } %55, %struct.Cell* %c)
  ret void
}

define internal void @whole(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %nish_result.str.i32.obj.1 = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.7 to i8*), i8* %0)
  %2 = call { i1, i8*, i64 } @okText(i8* %1)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %5, i8** %6, align 8
  %7 = extractvalue { i1, i8*, i64 } %2, 2
  %8 = trunc i64 %7 to i32
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i8*, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = insertvalue { i1, i8*, i64 } %12, i8* %17, 1
  %19 = insertvalue { i1, i8*, i64 } %18, i64 %15, 2
  %20 = call { i1, i8*, i64 } @proved({ i1, i8*, i64 } %19)
  %21 = extractvalue { i1, i8*, i64 } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i8*, i64 } %20, 1
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  store i8* %23, i8** %24, align 8
  %25 = extractvalue { i1, i8*, i64 } %20, 2
  %26 = trunc i64 %25 to i32
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  store i32 %26, i32* %27, align 4
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  %30 = insertvalue { i1, i8*, i64 } undef, i1 %29, 0
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 2
  %32 = load i32, i32* %31, align 4
  %33 = zext i32 %32 to i64
  %34 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj.1, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  %36 = insertvalue { i1, i8*, i64 } %30, i8* %35, 1
  %37 = insertvalue { i1, i8*, i64 } %36, i64 %33, 2
  call void @putWhole({ i1, i8*, i64 } %37, %struct.Cell* %c)
  ret void
}

define internal noundef i32 @answered(i32 noundef %n, %struct.Cell* noundef nonnull align 8 dereferenceable(24) nocapture %c) #1 {
entry:
  %pad.addr = alloca i8*, align 8
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.8 to i8*), i8* %0)
  store i8* %1, i8** %pad.addr, align 8
  %2 = call { i1, i8*, i64 } @text(i32 %n)
  %3 = extractvalue { i1, i8*, i64 } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i8*, i64 } %2, 1
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %5, i8** %6, align 8
  %7 = extractvalue { i1, i8*, i64 } %2, 2
  %8 = trunc i64 %7 to i32
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %8, i32* %9, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %10 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = insertvalue { i1, i8*, i64 } undef, i1 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = zext i32 %15 to i64
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8
  %19 = insertvalue { i1, i8*, i64 } %13, i8* %18, 1
  %20 = insertvalue { i1, i8*, i64 } %19, i64 %16, 2
  call void @put({ i1, i8*, i64 } %20, %struct.Cell* %c)
  %21 = load i8*, i8** %pad.addr, align 8
  %22 = bitcast i8* %21 to i64*
  %23 = load i64, i64* %22, align 8
  %24 = trunc i64 %23 to i32
  ret i32 %24
}

define internal { i1, i64, i8* } @madeHere(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*), i8* %0)
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %1, i8** %3, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %4 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  br i1 %6, label %res.ok, label %res.propagate

res.propagate:
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 2
  %8 = load i8*, i8** %7, align 8
  %9 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %8, 2
  ret { i1, i64, i8* } %9

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %12, 1
  ret { i1, i64, i8* } %13
}

define internal { i1, i64, i8* } @passedOn(i32 noundef %n) #1 {
entry:
  %v.addr = alloca i32, align 4
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %0)
  %2 = call { i1, i64, i8* } @errText(i8* %1)
  %3 = extractvalue { i1, i64, i8* } %2, 0
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = extractvalue { i1, i64, i8* } %2, 1
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %6, i32* %7, align 4
  %8 = extractvalue { i1, i64, i8* } %2, 2
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %8, i8** %9, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  br i1 %11, label %res.ok, label %res.propagate

res.propagate:
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %13 = load i8*, i8** %12, align 8
  %14 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %13, 2
  ret { i1, i64, i8* } %14

res.ok:
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  store i32 %16, i32* %v.addr, align 4
  %17 = load i32, i32* %v.addr, align 4
  %18 = icmp sgt i32 %17, 0
  %19 = zext i1 %18 to i64
  %20 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %19, 1
  ret { i1, i64, i8* } %20
}

define internal noundef i32 @lastOf(i32 noundef %n) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %r.addr = alloca %struct.nish_result.str.i32*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = call { i1, i8*, i64 } @text(i32 %2)
  %4 = extractvalue { i1, i8*, i64 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i8*, i64 } %3, 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %6, i8** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %3, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %r.addr, align 8
  %11 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  br i1 %13, label %if.then, label %if.end

if.then:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  store i8* %16, i8** %last.addr, align 8
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %17 = load i32, i32* %i.addr, align 4
  %18 = add nsw i32 %17, 1
  store i32 %18, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %19 = call i32 @churn()
  %20 = load i8*, i8** %last.addr, align 8
  call void @nish_print(i8* %20)
  %21 = load i8*, i8** %last.addr, align 8
  %22 = bitcast i8* %21 to i64*
  %23 = load i64, i64* %22, align 8
  %24 = trunc i64 %23 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %24
}

define noundef i32 @nish_main() #1 {
entry:
  %c.addr = alloca %struct.Cell*, align 8
  %Cell.obj = alloca %struct.Cell, align 8
  %held.addr = alloca %struct.nish_result.str.i32*, align 8
  %made.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %passed.addr = alloca %struct.nish_result.bool.str*, align 8
  %nish_result.bool.str.obj = alloca %struct.nish_result.bool.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Cell.constructor(%struct.Cell* %Cell.obj)
  store %struct.Cell* %Cell.obj, %struct.Cell** %c.addr, align 8
  %0 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  call void @direct(i32 1, %struct.Cell* %0)
  %1 = call i32 @churn()
  %2 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %3 = getelementptr inbounds %struct.Cell, %struct.Cell* %2, i32 0, i32 0
  %4 = load i8*, i8** %3, align 8, !tbaa !6
  call void @nish_print(i8* %4)
  %5 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  call void @directError(i32 2, %struct.Cell* %5)
  %6 = call i32 @churn()
  %7 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %8 = getelementptr inbounds %struct.Cell, %struct.Cell* %7, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8, !tbaa !6
  call void @nish_print(i8* %9)
  %10 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  call void @boxed(i32 3, %struct.Cell* %10)
  %11 = call i32 @churn()
  %12 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %13 = getelementptr inbounds %struct.Cell, %struct.Cell* %12, i32 0, i32 1
  %14 = load %struct.Box*, %struct.Box** %13, align 8, !tbaa !7
  %15 = getelementptr inbounds %struct.Box, %struct.Box* %14, i32 0, i32 0
  %16 = load i8*, i8** %15, align 8, !tbaa !4
  call void @nish_print(i8* %16)
  %17 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  call void @twice(i32 4, %struct.Cell* %17)
  %18 = call i32 @churn()
  %19 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %20 = getelementptr inbounds %struct.Cell, %struct.Cell* %19, i32 0, i32 0
  %21 = load i8*, i8** %20, align 8, !tbaa !6
  call void @nish_print(i8* %21)
  %22 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  call void @whole(i32 5, %struct.Cell* %22)
  %23 = call i32 @churn()
  %24 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %25 = getelementptr inbounds %struct.Cell, %struct.Cell* %24, i32 0, i32 2
  %26 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %25, align 8, !tbaa !8
  store %struct.nish_result.str.i32* %26, %struct.nish_result.str.i32** %held.addr, align 8
  %27 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %held.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %27, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  br i1 %29, label %res.ok, label %res.alt

res.ok:
  %30 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %27, i32 0, i32 1
  %31 = load i8*, i8** %30, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %32 = phi i8* [ %31, %res.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), %res.alt ]
  call void @nish_print(i8* %32)
  %33 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %34 = call i32 @answered(i32 6, %struct.Cell* %33)
  %35 = call i32 @churn()
  %36 = load %struct.Cell*, %struct.Cell** %c.addr, align 8
  %37 = getelementptr inbounds %struct.Cell, %struct.Cell* %36, i32 0, i32 0
  %38 = load i8*, i8** %37, align 8, !tbaa !6
  call void @nish_print(i8* %38)
  %39 = call { i1, i64, i8* } @madeHere(i32 7)
  %40 = extractvalue { i1, i64, i8* } %39, 0
  %41 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %40, i1* %41, align 1
  %42 = extractvalue { i1, i64, i8* } %39, 1
  %43 = trunc i64 %42 to i32
  %44 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %43, i32* %44, align 4
  %45 = extractvalue { i1, i64, i8* } %39, 2
  %46 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %45, i8** %46, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %made.addr, align 8
  %47 = call i32 @churn()
  %48 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %made.addr, align 8
  %49 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %48, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = xor i1 %50, true
  %52 = call i1 @llvm.expect.i1(i1 %51, i1 false)
  br i1 %52, label %if.then, label %if.end

if.then:
  %53 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %made.addr, align 8
  %54 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %53, i32 0, i32 2
  %55 = load i8*, i8** %54, align 8
  call void @nish_print(i8* %55)
  br label %if.end

if.end:
  %56 = call { i1, i64, i8* } @passedOn(i32 8)
  %57 = extractvalue { i1, i64, i8* } %56, 0
  %58 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %nish_result.bool.str.obj, i32 0, i32 0
  store i1 %57, i1* %58, align 1
  %59 = extractvalue { i1, i64, i8* } %56, 1
  %60 = trunc i64 %59 to i1
  %61 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %nish_result.bool.str.obj, i32 0, i32 1
  store i1 %60, i1* %61, align 1
  %62 = extractvalue { i1, i64, i8* } %56, 2
  %63 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %nish_result.bool.str.obj, i32 0, i32 2
  store i8* %62, i8** %63, align 8
  store %struct.nish_result.bool.str* %nish_result.bool.str.obj, %struct.nish_result.bool.str** %passed.addr, align 8
  %64 = call i32 @churn()
  %65 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %passed.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %65, i32 0, i32 0
  %67 = load i1, i1* %66, align 1
  %68 = xor i1 %67, true
  %69 = call i1 @llvm.expect.i1(i1 %68, i1 false)
  br i1 %69, label %if.then.1, label %if.end.1

if.then.1:
  %70 = load %struct.nish_result.bool.str*, %struct.nish_result.bool.str** %passed.addr, align 8
  %71 = getelementptr inbounds %struct.nish_result.bool.str, %struct.nish_result.bool.str* %70, i32 0, i32 2
  %72 = load i8*, i8** %71, align 8
  call void @nish_print(i8* %72)
  br label %if.end.1

if.end.1:
  %73 = call i32 @lastOf(i32 9)
  %74 = icmp eq i32 %73, 6
  br i1 %74, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %75 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %75
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!9, !10, !11, !12, !13}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Cell", !2, i64 0, !2, i64 8, !2, i64 16}
!6 = !{!5, !2, i64 0}
!7 = !{!5, !2, i64 8}
!8 = !{!5, !2, i64 16}
!9 = !{i32 8, !"cf-protection-branch", i32 1}
!10 = !{i32 8, !"cf-protection-return", i32 1}
!11 = !{i32 8, !"branch-target-enforcement", i32 1}
!12 = !{i32 8, !"sign-return-address", i32 1}
!13 = !{i32 4, !"probe-stack", !"inline-asm"}
