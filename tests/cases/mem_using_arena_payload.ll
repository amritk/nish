%struct.Req = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/mem_using_arena_payload.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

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

define internal void @Req.constructor(%struct.Req* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %body) #0 {
entry:
  %0 = getelementptr inbounds %struct.Req, %struct.Req* %this, i32 0, i32 0
  store i8* %body, i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @built({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %q.addr = alloca %struct.Req*, align 8
  %Req.obj = alloca %struct.Req, align 8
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
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %12)
  store %struct.Req* %Req.obj, %struct.Req** %q.addr, align 8
  %13 = load %struct.Req*, %struct.Req** %q.addr, align 8
  %14 = getelementptr inbounds %struct.Req, %struct.Req* %13, i32 0, i32 0
  %15 = load i8*, i8** %14, align 8, !tbaa !4
  %16 = bitcast i8* %15 to i64*
  %17 = load i64, i64* %16, align 8
  %18 = trunc i64 %17 to i32
  ret i32 %18
}

define internal noundef i32 @gathered({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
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
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = trunc i64 %30 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %31
}

define internal noundef i32 @beside({ i1, i8*, i64 } %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %ys.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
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
  %7 = call %struct.nish_array* @nish.map$i32$i32$fn.13.beside$arrow0(%struct.nish_array* %xs)
  store %struct.nish_array* %7, %struct.nish_array** %ys.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %11, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = trunc i64 %13 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %15 = phi i32 [ %14, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %15
}

define internal noundef i32 @again({ i1, i8*, i64 } %r) #2 {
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
  %9 = xor i1 %8, true
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 false)
  br i1 %10, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = trunc i64 %14 to i32
  %16 = icmp sgt i32 %15, 2000000
  br i1 %16, label %if.then.1, label %if.end.1

if.then.1:
  %17 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i8*, i64 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = zext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  %25 = insertvalue { i1, i8*, i64 } %19, i8* %24, 1
  %26 = insertvalue { i1, i8*, i64 } %25, i64 %22, 2
  %27 = call i32 @again({ i1, i8*, i64 } %26)
  ret i32 %27

if.end.1:
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %29 = load i8*, i8** %28, align 8
  %30 = bitcast i8* %29 to i64*
  %31 = load i64, i64* %30, align 8
  %32 = trunc i64 %31 to i32
  ret i32 %32
}

define void @nish_main() #1 {
entry:
  %path.addr = alloca i8*, align 8
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %total.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %a.addr = alloca i64, align 8
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %read.out.2 = alloca i8*, align 8
  %read.out.3 = alloca i8*, align 8
  store i8* bitcast ({ i64, [34 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 9, i32* %5, align 4, !alias.scope !9, !noalias !8, !tbaa !19
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 8, i32* %6, align 4, !alias.scope !9, !noalias !8, !tbaa !19
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 7, i32* %7, align 4, !alias.scope !9, !noalias !8, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %8 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = load i8*, i8** %path.addr, align 8
  %16 = call i32 @nish_write_file(i8* %15, i8* bitcast ({ i64, [24 x i8] }* @.str.2 to i8*))
  %17 = icmp eq i32 %16, 0
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %16, i32* %19, align 4
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 true)
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  call void @nish_print(i8* %23)
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp slt i32 %24, 3
  br i1 %25, label %for.body, label %for.end

for.body:
  %26 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %27 = load i8*, i8** %26, align 8
  %28 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %29 = load i64, i64* %28, align 8
  %30 = call i64 @nish_arena_mark()
  store i64 %30, i64* %a.addr, align 8
  %31 = load i64, i64* %a.addr, align 8
  %32 = load i32, i32* %total.addr, align 4
  %33 = load i8*, i8** %path.addr, align 8
  %34 = call i32 @nish_read_file(i8* %33, i8** %read.out)
  %35 = load i8*, i8** %read.out, align 8
  %36 = call i8* @nish_alloc_struct(i64 24)
  %37 = bitcast i8* %36 to %struct.nish_result.str.i32*
  %38 = icmp eq i32 %34, 0
  %39 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 0
  store i1 %38, i1* %39, align 1
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 1
  store i8* %35, i8** %40, align 8
  %41 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 2
  store i32 %34, i32* %41, align 4
  %42 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 0
  %43 = load i1, i1* %42, align 1
  %44 = insertvalue { i1, i8*, i64 } undef, i1 %43, 0
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 2
  %46 = load i32, i32* %45, align 4
  %47 = zext i32 %46 to i64
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %37, i32 0, i32 1
  %49 = load i8*, i8** %48, align 8
  %50 = insertvalue { i1, i8*, i64 } %44, i8* %49, 1
  %51 = insertvalue { i1, i8*, i64 } %50, i64 %47, 2
  %52 = call i32 @built({ i1, i8*, i64 } %51)
  %53 = add i32 %32, %52
  store i32 %53, i32* %total.addr, align 4
  %54 = load i32, i32* %total.addr, align 4
  %55 = load i8*, i8** %path.addr, align 8
  %56 = call i32 @nish_read_file(i8* %55, i8** %read.out.1)
  %57 = load i8*, i8** %read.out.1, align 8
  %58 = call i8* @nish_alloc_struct(i64 24)
  %59 = bitcast i8* %58 to %struct.nish_result.str.i32*
  %60 = icmp eq i32 %56, 0
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  store i1 %60, i1* %61, align 1
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 1
  store i8* %57, i8** %62, align 8
  %63 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 2
  store i32 %56, i32* %63, align 4
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 0
  %65 = load i1, i1* %64, align 1
  %66 = insertvalue { i1, i8*, i64 } undef, i1 %65, 0
  %67 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 2
  %68 = load i32, i32* %67, align 4
  %69 = zext i32 %68 to i64
  %70 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %59, i32 0, i32 1
  %71 = load i8*, i8** %70, align 8
  %72 = insertvalue { i1, i8*, i64 } %66, i8* %71, 1
  %73 = insertvalue { i1, i8*, i64 } %72, i64 %69, 2
  %74 = call i32 @gathered({ i1, i8*, i64 } %73)
  %75 = add i32 %54, %74
  store i32 %75, i32* %total.addr, align 4
  %76 = load i32, i32* %total.addr, align 4
  %77 = load i8*, i8** %path.addr, align 8
  %78 = call i32 @nish_read_file(i8* %77, i8** %read.out.2)
  %79 = load i8*, i8** %read.out.2, align 8
  %80 = call i8* @nish_alloc_struct(i64 24)
  %81 = bitcast i8* %80 to %struct.nish_result.str.i32*
  %82 = icmp eq i32 %78, 0
  %83 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 0
  store i1 %82, i1* %83, align 1
  %84 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 1
  store i8* %79, i8** %84, align 8
  %85 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 2
  store i32 %78, i32* %85, align 4
  %86 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 0
  %87 = load i1, i1* %86, align 1
  %88 = insertvalue { i1, i8*, i64 } undef, i1 %87, 0
  %89 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 2
  %90 = load i32, i32* %89, align 4
  %91 = zext i32 %90 to i64
  %92 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %81, i32 0, i32 1
  %93 = load i8*, i8** %92, align 8
  %94 = insertvalue { i1, i8*, i64 } %88, i8* %93, 1
  %95 = insertvalue { i1, i8*, i64 } %94, i64 %91, 2
  %96 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %97 = call i32 @beside({ i1, i8*, i64 } %95, %struct.nish_array* %96)
  %98 = add i32 %76, %97
  store i32 %98, i32* %total.addr, align 4
  %99 = load i32, i32* %total.addr, align 4
  %100 = load i8*, i8** %path.addr, align 8
  %101 = call i32 @nish_read_file(i8* %100, i8** %read.out.3)
  %102 = load i8*, i8** %read.out.3, align 8
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_result.str.i32*
  %105 = icmp eq i32 %101, 0
  %106 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 1
  store i8* %102, i8** %107, align 8
  %108 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 2
  store i32 %101, i32* %108, align 4
  %109 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 0
  %110 = load i1, i1* %109, align 1
  %111 = insertvalue { i1, i8*, i64 } undef, i1 %110, 0
  %112 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 2
  %113 = load i32, i32* %112, align 4
  %114 = zext i32 %113 to i64
  %115 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %104, i32 0, i32 1
  %116 = load i8*, i8** %115, align 8
  %117 = insertvalue { i1, i8*, i64 } %111, i8* %116, 1
  %118 = insertvalue { i1, i8*, i64 } %117, i64 %114, 2
  %119 = call i32 @again({ i1, i8*, i64 } %118)
  %120 = add i32 %99, %119
  store i32 %120, i32* %total.addr, align 4
  call void @nish_arena_release(i64 %31)
  %121 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %122 = load i8*, i8** %121, align 8
  %123 = icmp eq i8* %122, %27
  br i1 %123, label %pass.rewind, label %pass.free

pass.rewind:
  %124 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %29, i64* %124, align 8
  br label %pass.done

pass.free:
  %125 = ptrtoint i8* %27 to i64
  %126 = add i64 %125, %29
  call void @nish_arena_release(i64 %126)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %127 = load i32, i32* %i.addr, align 4
  %128 = add nsw i32 %127, 1
  store i32 %128, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %129 = load i32, i32* %total.addr, align 4
  %130 = call i8* @nish_str_from_i32(i32 %129)
  call void @nish_print(i8* %130)
  ret void
}

define hidden noundef i32 @beside$arrow0(i32 noundef %x) #3 {
entry:
  %0 = srem i32 %x, 7
  ret i32 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$i32$fn.13.beside$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !9, !noalias !8, !tbaa !19
  %25 = call i32 @beside$arrow0(i32 %24)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !9, !noalias !8, !tbaa !19
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Req", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element ptr", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{!"element i32", !1, i64 0}
!19 = !{!18, !18, i64 0}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
