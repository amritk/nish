%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.i32.i32 = type { i1, i32, i32 }
%struct.nish_result.str.str = type { i1, i8*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"three\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"empty: \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"0\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"negative \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"odd \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"v\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"w\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"empty \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"<\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c">\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"s\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"d\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"e\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef i64 @nish_arena_used() #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4
declare { i32, i1 } @llvm.smul.with.overflow.i32(i32, i32) #4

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

define internal noundef i32 @pick(i32 noundef %n) #0 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %1, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = srem i32 %n, 3
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %land.rhs, label %land.end

land.rhs:
  %4 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %4, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = call i1 @llvm.expect.i1(i1 %6, i1 true)
  br label %land.end

land.end:
  %8 = phi i1 [ false, %entry ], [ %7, %land.rhs ]
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8** %10, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %11 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  br i1 %13, label %res.ok, label %res.alt

res.ok:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %16 = phi i32 [ %15, %res.ok ], [ -1, %res.alt ]
  ret i32 %16
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @parse(i8* noundef nonnull noalias readonly align 8 nocapture %s) #1 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8* %s)
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.i32.str*
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 2
  store i8* %4, i8** %8, align 8
  ret %struct.nish_result.i32.str* %6

if.end:
  %9 = bitcast i8* %s to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = call i8* @nish_alloc_struct(i64 16)
  %13 = bitcast i8* %12 to %struct.nish_result.i32.str*
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 0
  store i1 true, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 1
  store i32 %11, i32* %15, align 4
  ret %struct.nish_result.i32.str* %13
}

define internal noundef i32 @parseOrZero(i8* noundef nonnull noalias readonly align 8 %s) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @parse(i8* %s)
  store %struct.nish_result.i32.str* %0, %struct.nish_result.i32.str** %r.addr, align 8
  %1 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call %struct.nish_result.i32.str* @parse(i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store %struct.nish_result.i32.str* %6, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %7 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  %11 = load i32, i32* %10, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i32 [ %11, %res.ok ], [ -1, %res.alt ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
}

define internal noundef i32 @keepsOld(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %old.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %1, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  store %struct.nish_result.i32.str* %2, %struct.nish_result.i32.str** %old.addr, align 8
  %3 = add nsw i32 %n, 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %3, i32* %5, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  %6 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %old.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 1
  %10 = load i32, i32* %9, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i32 [ %10, %res.ok ], [ 0, %res.alt ]
  %12 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %11, i32 10)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  %15 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 0
  %17 = load i1, i1* %16, align 1
  br i1 %17, label %res.ok.1, label %res.alt.1

res.ok.1:
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %15, i32 0, i32 1
  %19 = load i32, i32* %18, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %20 = phi i32 [ %19, %res.ok.1 ], [ 0, %res.alt.1 ]
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %13, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  ret i32 %22

ovf.fail:
  %ovf.op = phi i32 [ 2, %res.end ], [ 0, %res.end.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef i32 @viaClosure(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %v.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %1, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = icmp sgt i32 %n, 2
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %3, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = mul nsw i32 %n, 2
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 true, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %8, i32* %10, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %11 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  br i1 %13, label %res.ok, label %res.alt

res.ok:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %16 = phi i32 [ %15, %res.ok ], [ 0, %res.alt ]
  store i32 %16, i32* %v.addr, align 4
  %17 = load i32, i32* %v.addr, align 4
  %18 = call i32 @apply$fn.17.viaClosure$arrow0(i32 %17)
  ret i32 %18
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @returned(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 1
  store i32 %n, i32* %3, align 4
  store %struct.nish_result.i32.str* %1, %struct.nish_result.i32.str** %r.addr, align 8
  %4 = icmp slt i32 %n, 0
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = call i8* @nish_str_from_i32(i32 %n)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.3 to i8*), i8* %10)
  %12 = call i8* @nish_alloc_struct(i64 16)
  %13 = bitcast i8* %12 to %struct.nish_result.i32.str*
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 0
  store i1 false, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %13, i32 0, i32 2
  store i8* %11, i8** %15, align 8
  store %struct.nish_result.i32.str* %13, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %16 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  ret %struct.nish_result.i32.str* %16
}

define internal { i1, i32, i32 } @returnedByValue(i32 noundef %n) #0 {
entry:
  %r.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %n, i32* %1, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %r.addr, align 8
  %2 = icmp slt i32 %n, 0
  br i1 %2, label %land.rhs, label %land.end

land.rhs:
  %3 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %4 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %3, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  br label %land.end

land.end:
  %7 = phi i1 [ false, %entry ], [ %6, %land.rhs ]
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %n, i32* %9, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %r.addr, align 8
  br label %if.end

if.end:
  %10 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = insertvalue { i1, i32, i32 } undef, i1 %12, 0
  %14 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %10, i32 0, i32 1
  %17 = load i32, i32* %16, align 4
  %18 = insertvalue { i1, i32, i32 } %13, i32 %17, 1
  %19 = insertvalue { i1, i32, i32 } %18, i32 %15, 2
  ret { i1, i32, i32 } %19
}

define internal void @pushInto(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 1
  store i32 %n, i32* %3, align 4
  store %struct.nish_result.i32.str* %1, %struct.nish_result.i32.str** %r.addr, align 8
  %4 = srem i32 %n, 2
  %5 = icmp ne i32 %4, 0
  br i1 %5, label %land.rhs, label %land.end

land.rhs:
  %6 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br label %land.end

land.end:
  %10 = phi i1 [ false, %entry ], [ %9, %land.rhs ]
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = call i8* @nish_str_from_i32(i32 %n)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %11)
  %13 = call i8* @nish_alloc_struct(i64 16)
  %14 = bitcast i8* %13 to %struct.nish_result.i32.str*
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 0
  store i1 false, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 2
  store i8* %12, i8** %16, align 8
  store %struct.nish_result.i32.str* %14, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %17 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %19 = load i64, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 1
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = icmp eq i64 %19, %21
  br i1 %22, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %out, i64 8)
  br label %push.store

push.store:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to %struct.nish_result.i32.str**
  %26 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %25, i64 %19
  store %struct.nish_result.i32.str* %17, %struct.nish_result.i32.str** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = add i64 %19, 1
  store i64 %27, i64* %18, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = trunc i64 %27 to i32
  ret void
}

define internal noundef i32 @lastOfLoop(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %prev.addr = alloca %struct.nish_result.i32.str*, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 -1, i32* %1, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  store %struct.nish_result.i32.str* %2, %struct.nish_result.i32.str** %prev.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, %n
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %prev.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  br i1 %8, label %if.then, label %if.end

if.then:
  %9 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  store %struct.nish_result.i32.str* %9, %struct.nish_result.i32.str** %prev.addr, align 8
  br label %if.end

if.end:
  %10 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = call i1 @llvm.expect.i1(i1 %12, i1 true)
  br i1 %13, label %lor.end, label %lor.rhs

lor.rhs:
  %14 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  %18 = call i1 @llvm.expect.i1(i1 %17, i1 false)
  br label %lor.end

lor.end:
  %19 = phi i1 [ true, %if.end ], [ %18, %lor.rhs ]
  br i1 %19, label %if.then.1, label %if.end.1

if.then.1:
  %20 = load i32, i32* %i.addr, align 4
  %21 = call i8* @nish_alloc_struct(i64 16)
  %22 = bitcast i8* %21 to %struct.nish_result.i32.str*
  %23 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %22, i32 0, i32 0
  store i1 true, i1* %23, align 1
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %22, i32 0, i32 1
  store i32 %20, i32* %24, align 4
  store %struct.nish_result.i32.str* %22, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end.1

if.end.1:
  br label %for.inc

for.inc:
  %25 = load i32, i32* %i.addr, align 4
  %26 = add nsw i32 %25, 1
  store i32 %26, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %27 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %prev.addr, align 8
  %28 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %27, i32 0, i32 0
  %29 = load i1, i1* %28, align 1
  br i1 %29, label %res.ok, label %res.alt

res.ok:
  %30 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %27, i32 0, i32 1
  %31 = load i32, i32* %30, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %32 = phi i32 [ %31, %res.ok ], [ -9, %res.alt ]
  %33 = call { i32, i1 } @llvm.smul.with.overflow.i32(i32 %32, i32 100)
  %34 = extractvalue { i32, i1 } %33, 0
  %35 = extractvalue { i32, i1 } %33, 1
  br i1 %35, label %ovf.fail, label %ovf.ok

ovf.ok:
  %36 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 0
  %38 = load i1, i1* %37, align 1
  br i1 %38, label %res.ok.1, label %res.alt.1

res.ok.1:
  %39 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %41 = phi i32 [ %40, %res.ok.1 ], [ -9, %res.alt.1 ]
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %34, i32 %41)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  br i1 %44, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %43

ovf.fail:
  %ovf.op = phi i32 [ 2, %res.end ], [ 0, %res.end.1 ]
  call void @nish_panic_overflow(i32 %ovf.op)
  unreachable
}

define internal noundef nonnull align 8 i8* @label(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.str*, align 8
  %nish_result.str.str.obj = alloca %struct.nish_result.str.str, align 8
  %nish_result.str.str.obj.1 = alloca %struct.nish_result.str.str, align 8
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*), i8* %0)
  %2 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %nish_result.str.str.obj, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %nish_result.str.str.obj, i32 0, i32 1
  store i8* %1, i8** %3, align 8
  store %struct.nish_result.str.str* %nish_result.str.str.obj, %struct.nish_result.str.str** %r.addr, align 8
  %4 = icmp sgt i32 %n, 3
  br i1 %4, label %land.rhs, label %land.end

land.rhs:
  %5 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %6 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %5, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  br label %land.end

land.end:
  %9 = phi i1 [ false, %entry ], [ %8, %land.rhs ]
  br i1 %9, label %if.then, label %if.end

if.then:
  %10 = call i8* @nish_str_from_i32(i32 %n)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*), i8* %10)
  %12 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %nish_result.str.str.obj.1, i32 0, i32 0
  store i1 true, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %nish_result.str.str.obj.1, i32 0, i32 1
  store i8* %11, i8** %13, align 8
  store %struct.nish_result.str.str* %nish_result.str.str.obj.1, %struct.nish_result.str.str** %r.addr, align 8
  br label %if.end

if.end:
  %14 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  br i1 %16, label %res.ok, label %res.alt

res.ok:
  %17 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %14, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %19 = phi i8* [ %18, %res.ok ], [ bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %res.alt ]
  ret i8* %19
}

define internal noundef i32 @selfAssign(i32 noundef %n) #0 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.nish_result.i32.str*
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 0
  store i1 true, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %1, i32 0, i32 1
  store i32 %n, i32* %3, align 4
  store %struct.nish_result.i32.str* %1, %struct.nish_result.i32.str** %r.addr, align 8
  %4 = icmp sgt i32 %n, 5
  br i1 %4, label %cond.true, label %cond.false

cond.true:
  %5 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  br label %cond.end

cond.false:
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.i32.str*
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 0
  store i1 true, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %7, i32 0, i32 1
  store i32 0, i32* %9, align 4
  br label %cond.end

cond.end:
  %10 = phi %struct.nish_result.i32.str* [ %5, %cond.true ], [ %7, %cond.false ]
  store %struct.nish_result.i32.str* %10, %struct.nish_result.i32.str** %r.addr, align 8
  %11 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  br i1 %13, label %res.ok, label %res.alt

res.ok:
  %14 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %11, i32 0, i32 1
  %15 = load i32, i32* %14, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %16 = phi i32 [ %15, %res.ok ], [ -1, %res.alt ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %16
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.str* @parseStr(i8* noundef nonnull noalias readonly align 8 nocapture %s) #1 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*), i8* %s)
  %5 = call i8* @nish_alloc_struct(i64 24)
  %6 = bitcast i8* %5 to %struct.nish_result.str.str*
  %7 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %6, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %6, i32 0, i32 2
  store i8* %4, i8** %8, align 8
  ret %struct.nish_result.str.str* %6

if.end:
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.9 to i8*), i8* %s)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_result.str.str*
  %13 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %12, i32 0, i32 0
  store i1 true, i1* %13, align 1
  %14 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %12, i32 0, i32 1
  store i8* %10, i8** %14, align 8
  ret %struct.nish_result.str.str* %12
}

define internal noundef nonnull align 8 i8* @parseOr(i8* noundef nonnull noalias readonly align 8 %s, i8* noundef nonnull noalias readonly align 8 %d) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.str*, align 8
  %0 = call %struct.nish_result.str.str* @parseStr(i8* %s)
  store %struct.nish_result.str.str* %0, %struct.nish_result.str.str** %r.addr, align 8
  %1 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call %struct.nish_result.str.str* @parseStr(i8* %d)
  store %struct.nish_result.str.str* %6, %struct.nish_result.str.str** %r.addr, align 8
  br label %if.end

if.end:
  %7 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %7, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i8* [ %11, %res.ok ], [ bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), %res.alt ]
  ret i8* %12
}

define internal noundef nonnull align 8 i8* @parseOld(i8* noundef nonnull noalias readonly align 8 %s, i8* noundef nonnull noalias readonly align 8 %d) #1 {
entry:
  %r.addr = alloca %struct.nish_result.str.str*, align 8
  %old.addr = alloca %struct.nish_result.str.str*, align 8
  %0 = call %struct.nish_result.str.str* @parseStr(i8* %s)
  store %struct.nish_result.str.str* %0, %struct.nish_result.str.str** %r.addr, align 8
  %1 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  store %struct.nish_result.str.str* %1, %struct.nish_result.str.str** %old.addr, align 8
  %2 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %3 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %2, i32 0, i32 0
  %4 = load i1, i1* %3, align 1
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 true)
  br i1 %5, label %lor.end, label %lor.rhs

lor.rhs:
  %6 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br label %lor.end

lor.end:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs ]
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call %struct.nish_result.str.str* @parseStr(i8* %d)
  store %struct.nish_result.str.str* %12, %struct.nish_result.str.str** %r.addr, align 8
  br label %if.end

if.end:
  %13 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %r.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %13, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 true)
  br i1 %16, label %cond.true, label %cond.false

cond.true:
  %17 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %old.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %17, i32 0, i32 0
  %19 = load i1, i1* %18, align 1
  br i1 %19, label %res.ok, label %res.alt

res.ok:
  %20 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %17, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %22 = phi i8* [ %21, %res.ok ], [ bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), %res.alt ]
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %23 = phi i8* [ %22, %res.end ], [ bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), %cond.false ]
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @flat() #1 {
entry:
  %total.addr = alloca i32, align 4
  %before.addr = alloca i64, align 8
  %same.addr = alloca i1, align 1
  %i.addr = alloca i32, align 4
  %n.addr = alloca i32, align 4
  store i32 0, i32* %total.addr, align 4
  %0 = call i64 @nish_arena_used()
  store i64 %0, i64* %before.addr, align 8
  store i1 true, i1* %same.addr, align 1
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, 100000
  br i1 %2, label %for.body, label %for.end

for.body:
  %3 = load i32, i32* %i.addr, align 4
  %4 = srem i32 %3, 1000
  store i32 %4, i32* %n.addr, align 4
  %5 = load i32, i32* %total.addr, align 4
  %6 = load i32, i32* %n.addr, align 4
  %7 = call i32 @pick(i32 %6)
  %8 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %5, i32 %7)
  %9 = extractvalue { i32, i1 } %8, 0
  %10 = extractvalue { i32, i1 } %8, 1
  br i1 %10, label %ovf.fail, label %ovf.ok

ovf.ok:
  %11 = load i32, i32* %n.addr, align 4
  %12 = srem i32 %11, 2
  %13 = icmp eq i32 %12, 0
  br i1 %13, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), %cond.true ], [ bitcast ({ i64, [4 x i8] }* @.str.13 to i8*), %cond.false ]
  %15 = call i32 @parseOrZero(i8* %14)
  %16 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %15)
  %17 = extractvalue { i32, i1 } %16, 0
  %18 = extractvalue { i32, i1 } %16, 1
  br i1 %18, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %19 = load i32, i32* %n.addr, align 4
  %20 = call i32 @keepsOld(i32 %19)
  %21 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %17, i32 %20)
  %22 = extractvalue { i32, i1 } %21, 0
  %23 = extractvalue { i32, i1 } %21, 1
  br i1 %23, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %24 = srem i32 %22, 1000003
  store i32 %24, i32* %total.addr, align 4
  %25 = load i32, i32* %total.addr, align 4
  %26 = load i32, i32* %n.addr, align 4
  %27 = call i32 @viaClosure(i32 %26)
  %28 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %27)
  %29 = extractvalue { i32, i1 } %28, 0
  %30 = extractvalue { i32, i1 } %28, 1
  br i1 %30, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  %31 = load i32, i32* %n.addr, align 4
  %32 = srem i32 %31, 4
  %33 = call i32 @lastOfLoop(i32 %32)
  %34 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %29, i32 %33)
  %35 = extractvalue { i32, i1 } %34, 0
  %36 = extractvalue { i32, i1 } %34, 1
  br i1 %36, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  %37 = srem i32 %35, 1000003
  store i32 %37, i32* %total.addr, align 4
  %38 = call i64 @nish_arena_used()
  %39 = load i64, i64* %before.addr, align 8
  %40 = icmp ne i64 %38, %39
  br i1 %40, label %if.then, label %if.end

if.then:
  store i1 false, i1* %same.addr, align 1
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %41 = load i32, i32* %i.addr, align 4
  %42 = add nsw i32 %41, 1
  store i32 %42, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %43 = load i1, i1* %same.addr, align 1
  %44 = select i1 %43, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*)
  %45 = call i8* @nish_str_concat(i8* %44, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %46 = load i32, i32* %total.addr, align 4
  %47 = call i8* @nish_str_from_i32(i32 %46)
  %48 = call i8* @nish_str_concat(i8* %45, i8* %47)
  ret i8* %48

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define void @nish_main() #1 {
entry:
  %a.addr = alloca %struct.nish_result.i32.str*, align 8
  %b.addr = alloca %struct.nish_result.i32.str*, align 8
  %c.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj = alloca %struct.nish_result.i32.i32, align 8
  %d.addr = alloca %struct.nish_result.i32.i32*, align 8
  %nish_result.i32.i32.obj.1 = alloca %struct.nish_result.i32.i32, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %oks.addr = alloca i32, align 4
  %x.addr = alloca %struct.nish_result.i32.str*, align 8
  %forof.idx = alloca i64, align 8
  %labels.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %i.addr.1 = alloca i32, align 4
  %s.addr = alloca i8*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @pick(i32 4)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %3 = call i32 @pick(i32 6)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  call void @nish_print(i8* %5)
  %6 = call i32 @parseOrZero(i8* bitcast ({ i64, [4 x i8] }* @.str.13 to i8*))
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %9 = call i32 @parseOrZero(i8* bitcast ({ i64, [1 x i8] }* @.str.12 to i8*))
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* %8, i8* %10)
  call void @nish_print(i8* %11)
  %12 = call i32 @keepsOld(i32 4)
  %13 = call i8* @nish_str_from_i32(i32 %12)
  call void @nish_print(i8* %13)
  %14 = call i32 @viaClosure(i32 1)
  %15 = call i8* @nish_str_from_i32(i32 %14)
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %17 = call i32 @viaClosure(i32 5)
  %18 = call i8* @nish_str_from_i32(i32 %17)
  %19 = call i8* @nish_str_concat(i8* %16, i8* %18)
  call void @nish_print(i8* %19)
  %20 = call %struct.nish_result.i32.str* @returned(i32 7)
  store %struct.nish_result.i32.str* %20, %struct.nish_result.i32.str** %a.addr, align 8
  %21 = call %struct.nish_result.i32.str* @returned(i32 -2)
  store %struct.nish_result.i32.str* %21, %struct.nish_result.i32.str** %b.addr, align 8
  %22 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %23 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %22, i32 0, i32 0
  %24 = load i1, i1* %23, align 1
  br i1 %24, label %res.ok, label %res.alt

res.ok:
  %25 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %22, i32 0, i32 1
  %26 = load i32, i32* %25, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %27 = phi i32 [ %26, %res.ok ], [ 0, %res.alt ]
  %28 = call i8* @nish_str_from_i32(i32 %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %30 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %30, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = xor i1 %32, true
  %34 = call i1 @llvm.expect.i1(i1 %33, i1 false)
  %35 = select i1 %34, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*)
  %36 = call i8* @nish_str_concat(i8* %29, i8* %35)
  call void @nish_print(i8* %36)
  %37 = call { i1, i32, i32 } @returnedByValue(i32 8)
  %38 = extractvalue { i1, i32, i32 } %37, 0
  %39 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = extractvalue { i1, i32, i32 } %37, 1
  %41 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %40, i32* %41, align 4
  %42 = extractvalue { i1, i32, i32 } %37, 2
  %43 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %42, i32* %43, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %c.addr, align 8
  %44 = call { i1, i32, i32 } @returnedByValue(i32 -3)
  %45 = extractvalue { i1, i32, i32 } %44, 0
  %46 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %45, i1* %46, align 1
  %47 = extractvalue { i1, i32, i32 } %44, 1
  %48 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %47, i32* %48, align 4
  %49 = extractvalue { i1, i32, i32 } %44, 2
  %50 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %49, i32* %50, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %d.addr, align 8
  %51 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %c.addr, align 8
  %52 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %51, i32 0, i32 0
  %53 = load i1, i1* %52, align 1
  br i1 %53, label %res.ok.1, label %res.alt.1

res.ok.1:
  %54 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %51, i32 0, i32 1
  %55 = load i32, i32* %54, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %56 = phi i32 [ %55, %res.ok.1 ], [ 0, %res.alt.1 ]
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %59 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %d.addr, align 8
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %59, i32 0, i32 0
  %61 = load i1, i1* %60, align 1
  %62 = xor i1 %61, true
  %63 = call i1 @llvm.expect.i1(i1 %62, i1 false)
  %64 = select i1 %63, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*)
  %65 = call i8* @nish_str_concat(i8* %58, i8* %64)
  call void @nish_print(i8* %65)
  %66 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %66, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %67, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %68, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %69 = load i32, i32* %i.addr, align 4
  %70 = icmp slt i32 %69, 5
  br i1 %70, label %for.body, label %for.end

for.body:
  %71 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %72 = load i32, i32* %i.addr, align 4
  call void @pushInto(%struct.nish_array* %71, i32 %72)
  br label %for.inc

for.inc:
  %73 = load i32, i32* %i.addr, align 4
  %74 = add nsw i32 %73, 1
  store i32 %74, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %oks.addr, align 4
  %75 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %76 = load i64, i64* %forof.idx, align 8
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 0
  %78 = load i64, i64* %77, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %79 = icmp ult i64 %76, %78
  br i1 %79, label %forof.body, label %forof.end

forof.body:
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %75, i64 0, i32 2
  %81 = load i8*, i8** %80, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %82 = bitcast i8* %81 to %struct.nish_result.i32.str**
  %83 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %82, i64 %76
  %84 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %83, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_result.i32.str* %84, %struct.nish_result.i32.str** %x.addr, align 8
  %85 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %86 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %85, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = call i1 @llvm.expect.i1(i1 %87, i1 true)
  br i1 %88, label %if.then, label %if.end

if.then:
  %89 = load i32, i32* %oks.addr, align 4
  %90 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %91 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %90, i32 0, i32 0
  %92 = load i1, i1* %91, align 1
  br i1 %92, label %res.ok.2, label %res.alt.2

res.ok.2:
  %93 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %90, i32 0, i32 1
  %94 = load i32, i32* %93, align 4
  br label %res.end.2

res.alt.2:
  br label %res.end.2

res.end.2:
  %95 = phi i32 [ %94, %res.ok.2 ], [ 0, %res.alt.2 ]
  %96 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %89, i32 %95)
  %97 = extractvalue { i32, i1 } %96, 0
  %98 = extractvalue { i32, i1 } %96, 1
  br i1 %98, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %97, i32* %oks.addr, align 4
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %99 = load i64, i64* %forof.idx, align 8
  %100 = add i64 %99, 1
  store i64 %100, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %101 = load i32, i32* %oks.addr, align 4
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* %102, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %104 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 0
  %106 = load i64, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %107 = trunc i64 %106 to i32
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %103, i8* %108)
  call void @nish_print(i8* %109)
  %110 = call i32 @lastOfLoop(i32 0)
  %111 = call i8* @nish_str_from_i32(i32 %110)
  %112 = call i8* @nish_str_concat(i8* %111, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %113 = call i32 @lastOfLoop(i32 1)
  %114 = call i8* @nish_str_from_i32(i32 %113)
  %115 = call i8* @nish_str_concat(i8* %112, i8* %114)
  %116 = call i8* @nish_str_concat(i8* %115, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %117 = call i32 @lastOfLoop(i32 5)
  %118 = call i8* @nish_str_from_i32(i32 %117)
  %119 = call i8* @nish_str_concat(i8* %116, i8* %118)
  call void @nish_print(i8* %119)
  %120 = call i32 @selfAssign(i32 9)
  %121 = call i8* @nish_str_from_i32(i32 %120)
  %122 = call i8* @nish_str_concat(i8* %121, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %123 = call i32 @selfAssign(i32 2)
  %124 = call i8* @nish_str_from_i32(i32 %123)
  %125 = call i8* @nish_str_concat(i8* %122, i8* %124)
  call void @nish_print(i8* %125)
  %126 = call i8* @label(i32 1)
  %127 = call i8* @label(i32 5)
  %128 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %128, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %129, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %130 = bitcast [2 x i8*]* %arr.data to i8*
  %131 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %130, i8** %131, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %132 = bitcast i8* %130 to i8**
  %133 = getelementptr inbounds i8*, i8** %132, i64 0
  store i8* %126, i8** %133, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %134 = getelementptr inbounds i8*, i8** %132, i64 1
  store i8* %127, i8** %134, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %labels.addr, align 8
  %135 = load %struct.nish_array*, %struct.nish_array** %labels.addr, align 8
  %136 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %135, i64 0, i32 2
  %137 = load i8*, i8** %136, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %138 = bitcast i8* %137 to i8**
  %139 = getelementptr inbounds i8*, i8** %138, i64 0
  %140 = load i8*, i8** %139, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %141 = call i8* @nish_str_concat(i8* %140, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %142 = load %struct.nish_array*, %struct.nish_array** %labels.addr, align 8
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %142, i64 0, i32 2
  %144 = load i8*, i8** %143, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %145 = bitcast i8* %144 to i8**
  %146 = getelementptr inbounds i8*, i8** %145, i64 1
  %147 = load i8*, i8** %146, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %148 = call i8* @nish_str_concat(i8* %141, i8* %147)
  call void @nish_print(i8* %148)
  %149 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %149, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %150, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %151 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %151, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %words.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %152 = load i32, i32* %i.addr.1, align 4
  %153 = icmp slt i32 %152, 3
  br i1 %153, label %for.body.1, label %for.end.1

for.body.1:
  %154 = load i32, i32* %i.addr.1, align 4
  %155 = icmp eq i32 %154, 1
  br i1 %155, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %156 = load i32, i32* %i.addr.1, align 4
  %157 = call i8* @nish_str_from_i32(i32 %156)
  %158 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*), i8* %157)
  br label %cond.end

cond.end:
  %159 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), %cond.true ], [ %158, %cond.false ]
  store i8* %159, i8** %s.addr, align 8
  %160 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %161 = load i8*, i8** %s.addr, align 8
  %162 = load i32, i32* %i.addr.1, align 4
  %163 = call i8* @nish_str_from_i32(i32 %162)
  %164 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8* %163)
  %165 = call i8* @parseOr(i8* %161, i8* %164)
  %166 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 0
  %167 = load i64, i64* %166, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %168 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 1
  %169 = load i64, i64* %168, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %170 = icmp eq i64 %167, %169
  br i1 %170, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %160, i64 8)
  br label %push.store

push.store:
  %171 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %160, i64 0, i32 2
  %172 = load i8*, i8** %171, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %173 = bitcast i8* %172 to i8**
  %174 = getelementptr inbounds i8*, i8** %173, i64 %167
  store i8* %165, i8** %174, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %175 = add i64 %167, 1
  store i64 %175, i64* %166, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %176 = trunc i64 %175 to i32
  %177 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %178 = load i8*, i8** %s.addr, align 8
  %179 = load i32, i32* %i.addr.1, align 4
  %180 = icmp eq i32 %179, 2
  br i1 %180, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %181 = load i32, i32* %i.addr.1, align 4
  %182 = call i8* @nish_str_from_i32(i32 %181)
  %183 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i8* %182)
  br label %cond.end.1

cond.end.1:
  %184 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), %cond.true.1 ], [ %183, %cond.false.1 ]
  %185 = call i8* @parseOld(i8* %178, i8* %184)
  %186 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 0
  %187 = load i64, i64* %186, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %188 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 1
  %189 = load i64, i64* %188, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %190 = icmp eq i64 %187, %189
  br i1 %190, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %177, i64 8)
  br label %push.store.1

push.store.1:
  %191 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %177, i64 0, i32 2
  %192 = load i8*, i8** %191, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %193 = bitcast i8* %192 to i8**
  %194 = getelementptr inbounds i8*, i8** %193, i64 %187
  store i8* %185, i8** %194, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %195 = add i64 %187, 1
  store i64 %195, i64* %186, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %196 = trunc i64 %195 to i32
  br label %for.inc.1

for.inc.1:
  %197 = load i32, i32* %i.addr.1, align 4
  %198 = add nsw i32 %197, 1
  store i32 %198, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %199 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %199, i64 0, i32 0
  %201 = load i64, i64* %200, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %202 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*) to i64*
  %203 = load i64, i64* %202, align 8
  %204 = sub i64 %201, 1
  %205 = mul i64 %203, %204
  %206 = icmp eq i64 %201, 0
  %207 = select i1 %206, i64 0, i64 %205
  store i64 %207, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %208 = load i64, i64* %join.at, align 8
  %209 = icmp ult i64 %208, %201
  br i1 %209, label %join.sum.body, label %join.copy

join.sum.body:
  %210 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %199, i64 0, i32 2
  %211 = load i8*, i8** %210, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %212 = bitcast i8* %211 to i8**
  %213 = getelementptr inbounds i8*, i8** %212, i64 %208
  %214 = load i8*, i8** %213, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %215 = load i64, i64* %join.total, align 8
  %216 = bitcast i8* %214 to i64*
  %217 = load i64, i64* %216, align 8
  %218 = add i64 %215, %217
  store i64 %218, i64* %join.total, align 8
  %219 = add i64 %208, 1
  store i64 %219, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %220 = load i64, i64* %join.total, align 8
  %221 = icmp ugt i64 %220, 2147483647
  %222 = add i64 %220, 9
  %223 = select i1 %221, i64 4611686018427387904, i64 %222
  %224 = call i8* @nish_alloc_struct(i64 %223)
  %225 = bitcast i8* %224 to i64*
  store i64 %220, i64* %225, align 8
  %226 = getelementptr inbounds i8, i8* %224, i64 8
  store i8* %226, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %227 = load i64, i64* %join.at, align 8
  %228 = icmp ult i64 %227, %201
  br i1 %228, label %join.part, label %join.end

join.part:
  %229 = load i8*, i8** %join.p, align 8
  %230 = icmp eq i64 %227, 0
  %231 = select i1 %230, i64 0, i64 %203
  %232 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %229, i8* %232, i64 %231, i1 false)
  %233 = getelementptr inbounds i8, i8* %229, i64 %231
  %234 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %199, i64 0, i32 2
  %235 = load i8*, i8** %234, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %236 = bitcast i8* %235 to i8**
  %237 = getelementptr inbounds i8*, i8** %236, i64 %227
  %238 = load i8*, i8** %237, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %239 = bitcast i8* %238 to i64*
  %240 = load i64, i64* %239, align 8
  %241 = getelementptr inbounds i8, i8* %238, i64 8
  %242 = icmp eq i64 %240, 1
  br i1 %242, label %join.byte, label %join.bulk

join.byte:
  %243 = load i8, i8* %241, align 1
  store i8 %243, i8* %233, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %233, i8* %241, i64 %240, i1 false)
  br label %join.next

join.next:
  %244 = getelementptr inbounds i8, i8* %233, i64 %240
  store i8* %244, i8** %join.p, align 8
  %245 = add i64 %227, 1
  store i64 %245, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %246 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %246, align 1
  call void @nish_print(i8* %224)
  %247 = call i8* @flat()
  call void @nish_print(i8* %247)
  call void @nish_arena_release(i64 %arena.mark)
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @viaClosure$arrow0(i32 noundef %v) #1 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %v, i32 1)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @apply$fn.17.viaClosure$arrow0(i32 noundef %cap.0) #1 {
entry:
  %0 = call i32 @viaClosure$arrow0(i32 %cap.0)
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
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
