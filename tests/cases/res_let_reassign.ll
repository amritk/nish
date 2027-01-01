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

define internal { i1, i64, i8* } @parse(i8* noundef nonnull noalias readonly align 8 nocapture %s) #1 {
entry:
  %0 = bitcast i8* %s to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*), i8* %s)
  %5 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %4, 2
  ret { i1, i64, i8* } %5

if.end:
  %6 = bitcast i8* %s to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  %9 = zext i32 %8 to i64
  %10 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %9, 1
  ret { i1, i64, i8* } %10
}

define internal noundef i32 @parseOrZero(i8* noundef nonnull noalias readonly align 8 %s) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @parse(i8* %s)
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %6, i8** %7, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %8 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = call { i1, i64, i8* } @parse(i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  %14 = extractvalue { i1, i64, i8* } %13, 0
  %15 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = extractvalue { i1, i64, i8* } %13, 1
  %17 = trunc i64 %16 to i32
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %17, i32* %18, align 4
  %19 = extractvalue { i1, i64, i8* } %13, 2
  %20 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %19, i8** %20, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %21 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %21, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  br i1 %23, label %res.ok, label %res.alt

res.ok:
  %24 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %21, i32 0, i32 1
  %25 = load i32, i32* %24, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %26 = phi i32 [ %25, %res.ok ], [ -1, %res.alt ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %26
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

define internal { i1, i64, i8* } @returned(i32 noundef %n) #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %n, i32* %1, align 4
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %r.addr, align 8
  %2 = icmp slt i32 %n, 0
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
  %8 = call i8* @nish_str_from_i32(i32 %n)
  %9 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.3 to i8*), i8* %8)
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 false, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %9, i8** %11, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %r.addr, align 8
  br label %if.end

if.end:
  %12 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = insertvalue { i1, i64, i8* } undef, i1 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 2
  %17 = load i8*, i8** %16, align 8
  %18 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %12, i32 0, i32 1
  %19 = load i32, i32* %18, align 4
  %20 = zext i32 %19 to i64
  %21 = insertvalue { i1, i64, i8* } %15, i64 %20, 1
  %22 = insertvalue { i1, i64, i8* } %21, i8* %17, 2
  ret { i1, i64, i8* } %22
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
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %b.addr = alloca %struct.nish_result.i32.str*, align 8
  %nish_result.i32.str.obj.1 = alloca %struct.nish_result.i32.str, align 8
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
  %20 = call { i1, i64, i8* } @returned(i32 7)
  %21 = extractvalue { i1, i64, i8* } %20, 0
  %22 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = extractvalue { i1, i64, i8* } %20, 1
  %24 = trunc i64 %23 to i32
  %25 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  store i32 %24, i32* %25, align 4
  %26 = extractvalue { i1, i64, i8* } %20, 2
  %27 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  store i8* %26, i8** %27, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj, %struct.nish_result.i32.str** %a.addr, align 8
  %28 = call { i1, i64, i8* } @returned(i32 -2)
  %29 = extractvalue { i1, i64, i8* } %28, 0
  %30 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 0
  store i1 %29, i1* %30, align 1
  %31 = extractvalue { i1, i64, i8* } %28, 1
  %32 = trunc i64 %31 to i32
  %33 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 1
  store i32 %32, i32* %33, align 4
  %34 = extractvalue { i1, i64, i8* } %28, 2
  %35 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, i32 0, i32 2
  store i8* %34, i8** %35, align 8
  store %struct.nish_result.i32.str* %nish_result.i32.str.obj.1, %struct.nish_result.i32.str** %b.addr, align 8
  %36 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %a.addr, align 8
  %37 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 0
  %38 = load i1, i1* %37, align 1
  br i1 %38, label %res.ok, label %res.alt

res.ok:
  %39 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %36, i32 0, i32 1
  %40 = load i32, i32* %39, align 4
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %41 = phi i32 [ %40, %res.ok ], [ 0, %res.alt ]
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %44 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %b.addr, align 8
  %45 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %44, i32 0, i32 0
  %46 = load i1, i1* %45, align 1
  %47 = xor i1 %46, true
  %48 = call i1 @llvm.expect.i1(i1 %47, i1 false)
  %49 = select i1 %48, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*)
  %50 = call i8* @nish_str_concat(i8* %43, i8* %49)
  call void @nish_print(i8* %50)
  %51 = call { i1, i32, i32 } @returnedByValue(i32 8)
  %52 = extractvalue { i1, i32, i32 } %51, 0
  %53 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 0
  store i1 %52, i1* %53, align 1
  %54 = extractvalue { i1, i32, i32 } %51, 1
  %55 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 1
  store i32 %54, i32* %55, align 4
  %56 = extractvalue { i1, i32, i32 } %51, 2
  %57 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, i32 0, i32 2
  store i32 %56, i32* %57, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj, %struct.nish_result.i32.i32** %c.addr, align 8
  %58 = call { i1, i32, i32 } @returnedByValue(i32 -3)
  %59 = extractvalue { i1, i32, i32 } %58, 0
  %60 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = extractvalue { i1, i32, i32 } %58, 1
  %62 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 1
  store i32 %61, i32* %62, align 4
  %63 = extractvalue { i1, i32, i32 } %58, 2
  %64 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, i32 0, i32 2
  store i32 %63, i32* %64, align 4
  store %struct.nish_result.i32.i32* %nish_result.i32.i32.obj.1, %struct.nish_result.i32.i32** %d.addr, align 8
  %65 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %c.addr, align 8
  %66 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 0
  %67 = load i1, i1* %66, align 1
  br i1 %67, label %res.ok.1, label %res.alt.1

res.ok.1:
  %68 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %65, i32 0, i32 1
  %69 = load i32, i32* %68, align 4
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %70 = phi i32 [ %69, %res.ok.1 ], [ 0, %res.alt.1 ]
  %71 = call i8* @nish_str_from_i32(i32 %70)
  %72 = call i8* @nish_str_concat(i8* %71, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %73 = load %struct.nish_result.i32.i32*, %struct.nish_result.i32.i32** %d.addr, align 8
  %74 = getelementptr inbounds %struct.nish_result.i32.i32, %struct.nish_result.i32.i32* %73, i32 0, i32 0
  %75 = load i1, i1* %74, align 1
  %76 = xor i1 %75, true
  %77 = call i1 @llvm.expect.i1(i1 %76, i1 false)
  %78 = select i1 %77, i8* bitcast ({ i64, [5 x i8] }* @.str.14 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.15 to i8*)
  %79 = call i8* @nish_str_concat(i8* %72, i8* %78)
  call void @nish_print(i8* %79)
  %80 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %80, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %82 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %82, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %out.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %83 = load i32, i32* %i.addr, align 4
  %84 = icmp slt i32 %83, 5
  br i1 %84, label %for.body, label %for.end

for.body:
  %85 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %86 = load i32, i32* %i.addr, align 4
  call void @pushInto(%struct.nish_array* %85, i32 %86)
  br label %for.inc

for.inc:
  %87 = load i32, i32* %i.addr, align 4
  %88 = add nsw i32 %87, 1
  store i32 %88, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %oks.addr, align 4
  %89 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %90 = load i64, i64* %forof.idx, align 8
  %91 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 0
  %92 = load i64, i64* %91, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %93 = icmp ult i64 %90, %92
  br i1 %93, label %forof.body, label %forof.end

forof.body:
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %89, i64 0, i32 2
  %95 = load i8*, i8** %94, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %96 = bitcast i8* %95 to %struct.nish_result.i32.str**
  %97 = getelementptr inbounds %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %96, i64 %90
  %98 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %97, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_result.i32.str* %98, %struct.nish_result.i32.str** %x.addr, align 8
  %99 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %100 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %99, i32 0, i32 0
  %101 = load i1, i1* %100, align 1
  %102 = call i1 @llvm.expect.i1(i1 %101, i1 true)
  br i1 %102, label %if.then, label %if.end

if.then:
  %103 = load i32, i32* %oks.addr, align 4
  %104 = load %struct.nish_result.i32.str*, %struct.nish_result.i32.str** %x.addr, align 8
  %105 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %104, i32 0, i32 0
  %106 = load i1, i1* %105, align 1
  br i1 %106, label %res.ok.2, label %res.alt.2

res.ok.2:
  %107 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %104, i32 0, i32 1
  %108 = load i32, i32* %107, align 4
  br label %res.end.2

res.alt.2:
  br label %res.end.2

res.end.2:
  %109 = phi i32 [ %108, %res.ok.2 ], [ 0, %res.alt.2 ]
  %110 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %103, i32 %109)
  %111 = extractvalue { i32, i1 } %110, 0
  %112 = extractvalue { i32, i1 } %110, 1
  br i1 %112, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %111, i32* %oks.addr, align 4
  br label %if.end

if.end:
  br label %forof.inc

forof.inc:
  %113 = load i64, i64* %forof.idx, align 8
  %114 = add i64 %113, 1
  store i64 %114, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %115 = load i32, i32* %oks.addr, align 4
  %116 = call i8* @nish_str_from_i32(i32 %115)
  %117 = call i8* @nish_str_concat(i8* %116, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %118 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %119 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %118, i64 0, i32 0
  %120 = load i64, i64* %119, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %121 = trunc i64 %120 to i32
  %122 = call i8* @nish_str_from_i32(i32 %121)
  %123 = call i8* @nish_str_concat(i8* %117, i8* %122)
  call void @nish_print(i8* %123)
  %124 = call i32 @lastOfLoop(i32 0)
  %125 = call i8* @nish_str_from_i32(i32 %124)
  %126 = call i8* @nish_str_concat(i8* %125, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %127 = call i32 @lastOfLoop(i32 1)
  %128 = call i8* @nish_str_from_i32(i32 %127)
  %129 = call i8* @nish_str_concat(i8* %126, i8* %128)
  %130 = call i8* @nish_str_concat(i8* %129, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %131 = call i32 @lastOfLoop(i32 5)
  %132 = call i8* @nish_str_from_i32(i32 %131)
  %133 = call i8* @nish_str_concat(i8* %130, i8* %132)
  call void @nish_print(i8* %133)
  %134 = call i32 @selfAssign(i32 9)
  %135 = call i8* @nish_str_from_i32(i32 %134)
  %136 = call i8* @nish_str_concat(i8* %135, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %137 = call i32 @selfAssign(i32 2)
  %138 = call i8* @nish_str_from_i32(i32 %137)
  %139 = call i8* @nish_str_concat(i8* %136, i8* %138)
  call void @nish_print(i8* %139)
  %140 = call i8* @label(i32 1)
  %141 = call i8* @label(i32 5)
  %142 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %142, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %143 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %143, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %144 = bitcast [2 x i8*]* %arr.data to i8*
  %145 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %144, i8** %145, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %146 = bitcast i8* %144 to i8**
  %147 = getelementptr inbounds i8*, i8** %146, i64 0
  store i8* %140, i8** %147, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %148 = getelementptr inbounds i8*, i8** %146, i64 1
  store i8* %141, i8** %148, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %labels.addr, align 8
  %149 = load %struct.nish_array*, %struct.nish_array** %labels.addr, align 8
  %150 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %149, i64 0, i32 2
  %151 = load i8*, i8** %150, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %152 = bitcast i8* %151 to i8**
  %153 = getelementptr inbounds i8*, i8** %152, i64 0
  %154 = load i8*, i8** %153, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %155 = call i8* @nish_str_concat(i8* %154, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*))
  %156 = load %struct.nish_array*, %struct.nish_array** %labels.addr, align 8
  %157 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %156, i64 0, i32 2
  %158 = load i8*, i8** %157, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %159 = bitcast i8* %158 to i8**
  %160 = getelementptr inbounds i8*, i8** %159, i64 1
  %161 = load i8*, i8** %160, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %162 = call i8* @nish_str_concat(i8* %155, i8* %161)
  call void @nish_print(i8* %162)
  %163 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 0, i64* %163, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %164 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 0, i64* %164, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %165 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* null, i8** %165, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %words.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %166 = load i32, i32* %i.addr.1, align 4
  %167 = icmp slt i32 %166, 3
  br i1 %167, label %for.body.1, label %for.end.1

for.body.1:
  %168 = load i32, i32* %i.addr.1, align 4
  %169 = icmp eq i32 %168, 1
  br i1 %169, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %170 = load i32, i32* %i.addr.1, align 4
  %171 = call i8* @nish_str_from_i32(i32 %170)
  %172 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.17 to i8*), i8* %171)
  br label %cond.end

cond.end:
  %173 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), %cond.true ], [ %172, %cond.false ]
  store i8* %173, i8** %s.addr, align 8
  %174 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %175 = load i8*, i8** %s.addr, align 8
  %176 = load i32, i32* %i.addr.1, align 4
  %177 = call i8* @nish_str_from_i32(i32 %176)
  %178 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*), i8* %177)
  %179 = call i8* @parseOr(i8* %175, i8* %178)
  %180 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 0
  %181 = load i64, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %182 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 1
  %183 = load i64, i64* %182, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %184 = icmp eq i64 %181, %183
  br i1 %184, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %174, i64 8)
  br label %push.store

push.store:
  %185 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %174, i64 0, i32 2
  %186 = load i8*, i8** %185, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %187 = bitcast i8* %186 to i8**
  %188 = getelementptr inbounds i8*, i8** %187, i64 %181
  store i8* %179, i8** %188, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %189 = add i64 %181, 1
  store i64 %189, i64* %180, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %190 = trunc i64 %189 to i32
  %191 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %192 = load i8*, i8** %s.addr, align 8
  %193 = load i32, i32* %i.addr.1, align 4
  %194 = icmp eq i32 %193, 2
  br i1 %194, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %195 = load i32, i32* %i.addr.1, align 4
  %196 = call i8* @nish_str_from_i32(i32 %195)
  %197 = call i8* @nish_str_concat(i8* bitcast ({ i64, [2 x i8] }* @.str.19 to i8*), i8* %196)
  br label %cond.end.1

cond.end.1:
  %198 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.12 to i8*), %cond.true.1 ], [ %197, %cond.false.1 ]
  %199 = call i8* @parseOld(i8* %192, i8* %198)
  %200 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 0
  %201 = load i64, i64* %200, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %202 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 1
  %203 = load i64, i64* %202, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %204 = icmp eq i64 %201, %203
  br i1 %204, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %191, i64 8)
  br label %push.store.1

push.store.1:
  %205 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %191, i64 0, i32 2
  %206 = load i8*, i8** %205, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %207 = bitcast i8* %206 to i8**
  %208 = getelementptr inbounds i8*, i8** %207, i64 %201
  store i8* %199, i8** %208, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %209 = add i64 %201, 1
  store i64 %209, i64* %200, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %210 = trunc i64 %209 to i32
  br label %for.inc.1

for.inc.1:
  %211 = load i32, i32* %i.addr.1, align 4
  %212 = add nsw i32 %211, 1
  store i32 %212, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %213 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %214 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %213, i64 0, i32 0
  %215 = load i64, i64* %214, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %216 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*) to i64*
  %217 = load i64, i64* %216, align 8
  %218 = sub i64 %215, 1
  %219 = mul i64 %217, %218
  %220 = icmp eq i64 %215, 0
  %221 = select i1 %220, i64 0, i64 %219
  store i64 %221, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %222 = load i64, i64* %join.at, align 8
  %223 = icmp ult i64 %222, %215
  br i1 %223, label %join.sum.body, label %join.copy

join.sum.body:
  %224 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %213, i64 0, i32 2
  %225 = load i8*, i8** %224, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %226 = bitcast i8* %225 to i8**
  %227 = getelementptr inbounds i8*, i8** %226, i64 %222
  %228 = load i8*, i8** %227, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %229 = load i64, i64* %join.total, align 8
  %230 = bitcast i8* %228 to i64*
  %231 = load i64, i64* %230, align 8
  %232 = add i64 %229, %231
  store i64 %232, i64* %join.total, align 8
  %233 = add i64 %222, 1
  store i64 %233, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %234 = load i64, i64* %join.total, align 8
  %235 = icmp ugt i64 %234, 2147483647
  %236 = add i64 %234, 9
  %237 = select i1 %235, i64 4611686018427387904, i64 %236
  %238 = call i8* @nish_alloc_struct(i64 %237)
  %239 = bitcast i8* %238 to i64*
  store i64 %234, i64* %239, align 8
  %240 = getelementptr inbounds i8, i8* %238, i64 8
  store i8* %240, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %241 = load i64, i64* %join.at, align 8
  %242 = icmp ult i64 %241, %215
  br i1 %242, label %join.part, label %join.end

join.part:
  %243 = load i8*, i8** %join.p, align 8
  %244 = icmp eq i64 %241, 0
  %245 = select i1 %244, i64 0, i64 %217
  %246 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.16 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %243, i8* %246, i64 %245, i1 false)
  %247 = getelementptr inbounds i8, i8* %243, i64 %245
  %248 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %213, i64 0, i32 2
  %249 = load i8*, i8** %248, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %250 = bitcast i8* %249 to i8**
  %251 = getelementptr inbounds i8*, i8** %250, i64 %241
  %252 = load i8*, i8** %251, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %253 = bitcast i8* %252 to i64*
  %254 = load i64, i64* %253, align 8
  %255 = getelementptr inbounds i8, i8* %252, i64 8
  %256 = icmp eq i64 %254, 1
  br i1 %256, label %join.byte, label %join.bulk

join.byte:
  %257 = load i8, i8* %255, align 1
  store i8 %257, i8* %247, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %247, i8* %255, i64 %254, i1 false)
  br label %join.next

join.next:
  %258 = getelementptr inbounds i8, i8* %247, i64 %254
  store i8* %258, i8** %join.p, align 8
  %259 = add i64 %241, 1
  store i64 %259, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %260 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %260, align 1
  call void @nish_print(i8* %238)
  %261 = call i8* @flat()
  call void @nish_print(i8* %261)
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
