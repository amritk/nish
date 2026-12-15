%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"readable\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"build/test/mem_read_value_scope.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"kept\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @load(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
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
  ret %struct.nish_result.str.i32* %3
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.i32* @wrap(i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %0 = call %struct.nish_result.str.i32* @load(i8* %path)
  ret %struct.nish_result.str.i32* %0
}

define internal noundef nonnull align 8 i8* @viaLocal(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %2 = load i8*, i8** %read.out, align 8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.str.i32*
  %5 = icmp eq i32 %1, 0
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 1
  store i8* %2, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 2
  store i32 %1, i32* %8, align 4
  store %struct.nish_result.str.i32* %4, %struct.nish_result.str.i32** %read.addr, align 8
  %9 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  br label %cond.end

cond.end:
  %16 = phi i8* [ null, %cond.true ], [ %15, %cond.false ]
  store i8* %16, i8** %text.addr, align 8
  %17 = load i8*, i8** %label.addr, align 8
  %18 = bitcast i8* %17 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = trunc i64 %19 to i32
  %21 = icmp sgt i32 %20, 0
  br i1 %21, label %land.rhs, label %land.end

land.rhs:
  %22 = load i8*, i8** %text.addr, align 8
  %23 = icmp ne i8* %22, null
  br label %land.end

land.end:
  %24 = phi i1 [ false, %cond.end ], [ %23, %land.rhs ]
  br i1 %24, label %cond.true.1, label %cond.false.1

cond.true.1:
  %25 = load i8*, i8** %text.addr, align 8
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %26 = phi i8* [ %25, %cond.true.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.false.1 ]
  ret i8* %26
}

define internal noundef nonnull align 8 i8* @viaTernary(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %2 = load i8*, i8** %read.out, align 8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.str.i32*
  %5 = icmp eq i32 %1, 0
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 1
  store i8* %2, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 2
  store i32 %1, i32* %8, align 4
  store %struct.nish_result.str.i32* %4, %struct.nish_result.str.i32** %read.addr, align 8
  %9 = load i8*, i8** %label.addr, align 8
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = icmp eq i32 %12, 0
  br i1 %13, label %lor.end, label %lor.rhs

lor.rhs:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  br label %lor.end

lor.end:
  %18 = phi i1 [ true, %entry ], [ %17, %lor.rhs ]
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %19 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  br label %cond.end

cond.end:
  %22 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.true ], [ %21, %cond.false ]
  ret i8* %22
}

define internal noundef nonnull align 8 i8* @viaUnwrap(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = load i8*, i8** %label.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %7 = load i8*, i8** %read.out, align 8
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_result.str.i32*
  %10 = icmp eq i32 %6, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  store i8* %7, i8** %12, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 2
  store i32 %6, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  br i1 %15, label %res.ok, label %res.alt

res.ok:
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %18 = phi i8* [ %17, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %res.alt ]
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %19 = phi i8* [ %18, %res.end ], [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.false ]
  ret i8* %19
}

define internal noundef nonnull align 8 i8* @viaCallee(i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call %struct.nish_result.str.i32* @load(i8* %path)
  store %struct.nish_result.str.i32* %1, %struct.nish_result.str.i32** %read.addr, align 8
  %2 = load i8*, i8** %label.addr, align 8
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = trunc i64 %4 to i32
  %6 = icmp eq i32 %5, 0
  br i1 %6, label %lor.end, label %lor.rhs

lor.rhs:
  %7 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  br label %lor.end

lor.end:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs ]
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %12 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %12, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  br label %cond.end

cond.end:
  %15 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.true ], [ %14, %cond.false ]
  ret i8* %15
}

define internal noundef nonnull align 8 i8* @viaWrapper(i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call %struct.nish_result.str.i32* @wrap(i8* %path)
  store %struct.nish_result.str.i32* %1, %struct.nish_result.str.i32** %read.addr, align 8
  %2 = load i8*, i8** %label.addr, align 8
  %3 = bitcast i8* %2 to i64*
  %4 = load i64, i64* %3, align 8
  %5 = trunc i64 %4 to i32
  %6 = icmp eq i32 %5, 0
  br i1 %6, label %lor.end, label %lor.rhs

lor.rhs:
  %7 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  br label %lor.end

lor.end:
  %11 = phi i1 [ true, %entry ], [ %10, %lor.rhs ]
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %12 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %12, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  br label %cond.end

cond.end:
  %15 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.true ], [ %14, %cond.false ]
  ret i8* %15
}

define internal noundef nonnull align 8 i8* @viaExpect(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = load i8*, i8** %label.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %7 = load i8*, i8** %read.out, align 8
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_result.str.i32*
  %10 = icmp eq i32 %6, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  store i8* %7, i8** %12, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 2
  store i32 %6, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  br i1 %15, label %res.ok, label %res.panic

res.panic:
  call void @nish_panic(i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*))
  unreachable

res.ok:
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %18 = phi i8* [ %17, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.1 to i8*), %cond.false ]
  ret i8* %18
}

define internal noundef nonnull align 8 i8* @viaNullish(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %2 = load i8*, i8** %read.out, align 8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.str.i32*
  %5 = icmp eq i32 %1, 0
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 1
  store i8* %2, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 2
  store i32 %1, i32* %8, align 4
  store %struct.nish_result.str.i32* %4, %struct.nish_result.str.i32** %read.addr, align 8
  %9 = load i8*, i8** %label.addr, align 8
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = icmp eq i32 %12, 0
  br i1 %13, label %lor.end, label %lor.rhs

lor.rhs:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  %17 = xor i1 %16, true
  br label %lor.end

lor.end:
  %18 = phi i1 [ true, %entry ], [ %17, %lor.rhs ]
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %19 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 1
  %21 = load i8*, i8** %20, align 8
  br label %cond.end

cond.end:
  %22 = phi i8* [ null, %cond.true ], [ %21, %cond.false ]
  store i8* %22, i8** %text.addr, align 8
  %23 = load i8*, i8** %text.addr, align 8
  %24 = icmp ne i8* %23, null
  %25 = select i1 %24, i8* %23, i8* bitcast ({ i64, [1 x i8] }* @.str.1 to i8*)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @viaLet(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %text.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = load i8*, i8** %label.addr, align 8
  store i8* %1, i8** %text.addr, align 8
  %2 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %3 = load i8*, i8** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  store i8* %3, i8** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  store %struct.nish_result.str.i32* %5, %struct.nish_result.str.i32** %read.addr, align 8
  %10 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %10, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  br i1 %12, label %if.then, label %if.end

if.then:
  %13 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %13, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  store i8* %15, i8** %text.addr, align 8
  br label %if.end

if.end:
  %16 = load i8*, i8** %text.addr, align 8
  ret i8* %16
}

define internal noundef i32 @lengthOf(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %2 = load i8*, i8** %read.out, align 8
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_result.str.i32*
  %5 = icmp eq i32 %1, 0
  %6 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 0
  store i1 %5, i1* %6, align 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 1
  store i8* %2, i8** %7, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %4, i32 0, i32 2
  store i32 %1, i32* %8, align 4
  store %struct.nish_result.str.i32* %4, %struct.nish_result.str.i32** %read.addr, align 8
  %9 = load i8*, i8** %label.addr, align 8
  %10 = bitcast i8* %9 to i64*
  %11 = load i64, i64* %10, align 8
  %12 = trunc i64 %11 to i32
  %13 = icmp sgt i32 %12, 0
  br i1 %13, label %land.rhs, label %land.end

land.rhs:
  %14 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %14, i32 0, i32 0
  %16 = load i1, i1* %15, align 1
  br label %land.end

land.end:
  %17 = phi i1 [ false, %entry ], [ %16, %land.rhs ]
  br i1 %17, label %cond.true, label %cond.false

cond.true:
  %18 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %18, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8
  %21 = bitcast i8* %20 to i64*
  %22 = load i64, i64* %21, align 8
  %23 = trunc i64 %22 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %24 = phi i32 [ %23, %cond.true ], [ -1, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %24
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @viaArray(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %out.addr = alloca %struct.nish_array*, align 8
  %read.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_array*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 0
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 1
  store i64 0, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %2, i64 0, i32 2
  store i8* null, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %2, %struct.nish_array** %out.addr, align 8
  %6 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %7 = load i8*, i8** %read.out, align 8
  %8 = call i8* @nish_alloc_struct(i64 24)
  %9 = bitcast i8* %8 to %struct.nish_result.str.i32*
  %10 = icmp eq i32 %6, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 0
  store i1 %10, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 1
  store i8* %7, i8** %12, align 8
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %9, i32 0, i32 2
  store i32 %6, i32* %13, align 4
  store %struct.nish_result.str.i32* %9, %struct.nish_result.str.i32** %read.addr, align 8
  %14 = load i8*, i8** %label.addr, align 8
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = trunc i64 %16 to i32
  %18 = icmp sgt i32 %17, 0
  br i1 %18, label %land.rhs, label %land.end

land.rhs:
  %19 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %19, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  br label %land.end

land.end:
  %22 = phi i1 [ false, %entry ], [ %21, %land.rhs ]
  br i1 %22, label %if.then, label %if.end

if.then:
  %23 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %24 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %read.addr, align 8
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 1
  %26 = load i8*, i8** %25, align 8
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %28 = load i64, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 1
  %30 = load i64, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = icmp eq i64 %28, %30
  br i1 %31, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %23, i64 8)
  br label %push.store

push.store:
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %33 = load i8*, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %34 = bitcast i8* %33 to i8**
  %35 = getelementptr inbounds i8*, i8** %34, i64 %28
  store i8* %26, i8** %35, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %36 = add i64 %28, 1
  store i64 %36, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %37 = trunc i64 %36 to i32
  br label %if.end

if.end:
  %38 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %38
}

define internal noundef i32 @churn() #0 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %junk.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 64
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %junk.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.3 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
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
  %24 = load i64, i64* %23, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %a.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %c.addr = alloca i8*, align 8
  %d.addr = alloca i8*, align 8
  %e.addr = alloca %struct.nish_array*, align 8
  %w.addr = alloca i8*, align 8
  %f.addr = alloca i8*, align 8
  %g.addr = alloca i8*, align 8
  %h.addr = alloca i8*, align 8
  %n.addr = alloca i32, align 4
  %line.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [36 x i8] }* @.str.4 to i8*), i8** %path.addr, align 8
  %0 = load i8*, i8** %path.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*))
  %2 = icmp eq i32 %1, 0
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = xor i1 %6, true
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %8 = load i8*, i8** %path.addr, align 8
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @viaLocal(i8* %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  store i8* %11, i8** %a.addr, align 8
  %12 = call i32 @churn()
  %13 = load i8*, i8** %path.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @viaTernary(i8* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  store i8* %16, i8** %b.addr, align 8
  %17 = call i32 @churn()
  %18 = load i8*, i8** %path.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @viaUnwrap(i8* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  store i8* %21, i8** %c.addr, align 8
  %22 = call i32 @churn()
  %23 = load i8*, i8** %path.addr, align 8
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @viaCallee(i8* %23)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  store i8* %26, i8** %d.addr, align 8
  %27 = call i32 @churn()
  %28 = load i8*, i8** %path.addr, align 8
  %29 = call %struct.nish_array* @viaArray(i8* %28)
  store %struct.nish_array* %29, %struct.nish_array** %e.addr, align 8
  %30 = call i32 @churn()
  %31 = load i8*, i8** %path.addr, align 8
  %32 = call i64 @nish_arena_mark()
  %33 = call i8* @viaWrapper(i8* %31)
  %34 = call i8* @nish_arena_keep(i64 %32, i8* %33)
  store i8* %34, i8** %w.addr, align 8
  %35 = call i32 @churn()
  %36 = load i8*, i8** %path.addr, align 8
  %37 = call i64 @nish_arena_mark()
  %38 = call i8* @viaExpect(i8* %36)
  %39 = call i8* @nish_arena_keep(i64 %37, i8* %38)
  store i8* %39, i8** %f.addr, align 8
  %40 = call i32 @churn()
  %41 = load i8*, i8** %path.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @viaNullish(i8* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  store i8* %44, i8** %g.addr, align 8
  %45 = call i32 @churn()
  %46 = load i8*, i8** %path.addr, align 8
  %47 = call i64 @nish_arena_mark()
  %48 = call i8* @viaLet(i8* %46)
  %49 = call i8* @nish_arena_keep(i64 %47, i8* %48)
  store i8* %49, i8** %h.addr, align 8
  %50 = call i32 @churn()
  %51 = load i8*, i8** %path.addr, align 8
  %52 = call i32 @lengthOf(i8* %51)
  store i32 %52, i32* %n.addr, align 4
  %53 = call i32 @churn()
  %54 = load i8*, i8** %a.addr, align 8
  call void @nish_print(i8* %54)
  %55 = load i8*, i8** %b.addr, align 8
  call void @nish_print(i8* %55)
  %56 = load i8*, i8** %c.addr, align 8
  call void @nish_print(i8* %56)
  %57 = load i8*, i8** %d.addr, align 8
  call void @nish_print(i8* %57)
  %58 = load %struct.nish_array*, %struct.nish_array** %e.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %59 = load i64, i64* %forof.idx, align 8
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 0
  %61 = load i64, i64* %60, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %62 = icmp ult i64 %59, %61
  br i1 %62, label %forof.body, label %forof.end

forof.body:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %58, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %59
  %67 = load i8*, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i8* %67, i8** %line.addr, align 8
  %68 = load i8*, i8** %line.addr, align 8
  call void @nish_print(i8* %68)
  br label %forof.inc

forof.inc:
  %69 = load i64, i64* %forof.idx, align 8
  %70 = add i64 %69, 1
  store i64 %70, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %71 = load i8*, i8** %w.addr, align 8
  call void @nish_print(i8* %71)
  %72 = load i8*, i8** %f.addr, align 8
  call void @nish_print(i8* %72)
  %73 = load i8*, i8** %g.addr, align 8
  call void @nish_print(i8* %73)
  %74 = load i8*, i8** %h.addr, align 8
  call void @nish_print(i8* %74)
  %75 = load i32, i32* %n.addr, align 4
  %76 = call i8* @nish_str_from_i32(i32 %75)
  call void @nish_print(i8* %76)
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
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
