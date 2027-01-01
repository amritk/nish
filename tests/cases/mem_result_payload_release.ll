%struct.Req = type { i8* }
%struct.Named = type { i8* }
%struct.Holder = type { %struct.Named* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.$Named.i32 = type { i1, %struct.Named*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"the error of pass \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"the name of pass \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [37 x i8] } { i64 36, [37 x i8] c"build/mem_result_payload_release.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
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

define internal void @Named.constructor(%struct.Named* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %name) #0 {
entry:
  %0 = getelementptr inbounds %struct.Named, %struct.Named* %this, i32 0, i32 0
  store i8* %name, i8** %0, align 8, !tbaa !6
  ret void
}

define internal void @Holder.constructor(%struct.Holder* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Named* noundef nonnull align 8 dereferenceable(8) %named) #0 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  store %struct.Named* %named, %struct.Named** %0, align 8, !tbaa !8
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
  store i64 0, i64* %11, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %12, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %13, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %14 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %18 = load i64, i64* %17, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 1
  %20 = load i64, i64* %19, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %21 = icmp eq i64 %18, %20
  br i1 %21, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %14, i64 8)
  br label %push.store

push.store:
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %23 = load i8*, i8** %22, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  %24 = bitcast i8* %23 to i8**
  %25 = getelementptr inbounds i8*, i8** %24, i64 %18
  store i8* %16, i8** %25, align 8, !alias.scope !13, !noalias !12, !tbaa !21
  %26 = add i64 %18, 1
  store i64 %26, i64* %17, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %27 = trunc i64 %26 to i32
  %28 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !12, !noalias !13, !tbaa !17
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
  %13 = load i64, i64* %12, align 8, !alias.scope !12, !noalias !13, !tbaa !17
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

define internal { i1, i64, i8* } @text(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 %n to i64
  %2 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %1, 1
  ret { i1, i64, i8* } %2

if.end:
  %3 = call i8* @nish_str_from_i32(i32 %n)
  %4 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.0 to i8*), i8* %3)
  %5 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %4, 2
  ret { i1, i64, i8* } %5
}

define internal noundef i32 @builtError({ i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %q.addr = alloca %struct.Req*, align 8
  %Req.obj = alloca %struct.Req, align 8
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
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %11)
  store %struct.Req* %Req.obj, %struct.Req** %q.addr, align 8
  %12 = load %struct.Req*, %struct.Req** %q.addr, align 8
  %13 = getelementptr inbounds %struct.Req, %struct.Req* %12, i32 0, i32 0
  %14 = load i8*, i8** %13, align 8, !tbaa !4
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = trunc i64 %16 to i32
  ret i32 %17
}

define internal { i1, i8*, i64 } @named(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 1 to i64
  %2 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %1, 2
  ret { i1, i8*, i64 } %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 8)
  %4 = bitcast i8* %3 to %struct.Named*
  %5 = call i8* @nish_str_from_i32(i32 %n)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.1 to i8*), i8* %5)
  call void @Named.constructor(%struct.Named* %4, i8* %6)
  %7 = bitcast %struct.Named* %4 to i8*
  %8 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %7, 1
  ret { i1, i8*, i64 } %8
}

define internal noundef i32 @builtObject({ i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.$Named.i32.obj = alloca %struct.nish_result.$Named.i32, align 8
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = bitcast i8* %2 to %struct.Named*
  %4 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 1
  store %struct.Named* %3, %struct.Named** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %12 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 1
  %13 = load %struct.Named*, %struct.Named** %12, align 8
  call void @Holder.constructor(%struct.Holder* %Holder.obj, %struct.Named* %13)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %14 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %15 = getelementptr inbounds %struct.Holder, %struct.Holder* %14, i32 0, i32 0
  %16 = load %struct.Named*, %struct.Named** %15, align 8, !tbaa !8
  %17 = getelementptr inbounds %struct.Named, %struct.Named* %16, i32 0, i32 0
  %18 = load i8*, i8** %17, align 8, !tbaa !6
  %19 = bitcast i8* %18 to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  ret i32 %21
}

define internal noundef i32 @errorOf(i32 noundef %n) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @text(i32 %n)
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
  %8 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i8* } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 1
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = insertvalue { i1, i64, i8* } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i8* } %16, i8* %12, 2
  %18 = call i32 @builtError({ i1, i64, i8* } %17)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %18
}

define internal noundef i32 @objectOf(i32 noundef %n) #1 {
entry:
  %nish_result.$Named.i32.obj = alloca %struct.nish_result.$Named.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i8*, i64 } @named(i32 %n)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = bitcast i8* %3 to %struct.Named*
  %5 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 1
  store %struct.Named* %4, %struct.Named** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i8*, i64 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 1
  %16 = load %struct.Named*, %struct.Named** %15, align 8
  %17 = bitcast %struct.Named* %16 to i8*
  %18 = insertvalue { i1, i8*, i64 } %11, i8* %17, 1
  %19 = insertvalue { i1, i8*, i64 } %18, i64 %14, 2
  %20 = call i32 @builtObject({ i1, i8*, i64 } %19)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %20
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
  %read.out = alloca i8*, align 8
  %i.addr.1 = alloca i32, align 4
  %read.out.1 = alloca i8*, align 8
  %i.addr.2 = alloca i32, align 4
  %read.out.2 = alloca i8*, align 8
  %i.addr.3 = alloca i32, align 4
  %read.out.3 = alloca i8*, align 8
  %i.addr.4 = alloca i32, align 4
  %i.addr.5 = alloca i32, align 4
  store i8* bitcast ({ i64, [37 x i8] }* @.str.2 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 9, i32* %5, align 4, !alias.scope !13, !noalias !12, !tbaa !23
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 8, i32* %6, align 4, !alias.scope !13, !noalias !12, !tbaa !23
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 7, i32* %7, align 4, !alias.scope !13, !noalias !12, !tbaa !23
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %8 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = load i8*, i8** %path.addr, align 8
  %16 = call i32 @nish_write_file(i8* %15, i8* bitcast ({ i64, [24 x i8] }* @.str.4 to i8*))
  %17 = icmp eq i32 %16, 0
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %16, i32* %19, align 4
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %21 = load i1, i1* %20, align 1
  %22 = call i1 @llvm.expect.i1(i1 %21, i1 true)
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*)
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
  %30 = load i32, i32* %total.addr, align 4
  %31 = load i8*, i8** %path.addr, align 8
  %32 = call i32 @nish_read_file(i8* %31, i8** %read.out)
  %33 = load i8*, i8** %read.out, align 8
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_result.str.i32*
  %36 = icmp eq i32 %32, 0
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 0
  store i1 %36, i1* %37, align 1
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 1
  store i8* %33, i8** %38, align 8
  %39 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 2
  store i32 %32, i32* %39, align 4
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 0
  %41 = load i1, i1* %40, align 1
  %42 = insertvalue { i1, i8*, i64 } undef, i1 %41, 0
  %43 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 2
  %44 = load i32, i32* %43, align 4
  %45 = zext i32 %44 to i64
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %35, i32 0, i32 1
  %47 = load i8*, i8** %46, align 8
  %48 = insertvalue { i1, i8*, i64 } %42, i8* %47, 1
  %49 = insertvalue { i1, i8*, i64 } %48, i64 %45, 2
  %50 = call i32 @built({ i1, i8*, i64 } %49)
  %51 = add i32 %30, %50
  store i32 %51, i32* %total.addr, align 4
  %52 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %53 = load i8*, i8** %52, align 8
  %54 = icmp eq i8* %53, %27
  br i1 %54, label %pass.rewind, label %pass.free

pass.rewind:
  %55 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %29, i64* %55, align 8
  br label %pass.done

pass.free:
  %56 = ptrtoint i8* %27 to i64
  %57 = add i64 %56, %29
  call void @nish_arena_release(i64 %57)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %58 = load i32, i32* %i.addr, align 4
  %59 = add nsw i32 %58, 1
  store i32 %59, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %60 = load i32, i32* %i.addr.1, align 4
  %61 = icmp slt i32 %60, 3
  br i1 %61, label %for.body.1, label %for.end.1

for.body.1:
  %62 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %63 = load i8*, i8** %62, align 8
  %64 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %65 = load i64, i64* %64, align 8
  %66 = load i32, i32* %total.addr, align 4
  %67 = load i8*, i8** %path.addr, align 8
  %68 = call i32 @nish_read_file(i8* %67, i8** %read.out.1)
  %69 = load i8*, i8** %read.out.1, align 8
  %70 = call i8* @nish_alloc_struct(i64 24)
  %71 = bitcast i8* %70 to %struct.nish_result.str.i32*
  %72 = icmp eq i32 %68, 0
  %73 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 0
  store i1 %72, i1* %73, align 1
  %74 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 1
  store i8* %69, i8** %74, align 8
  %75 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 2
  store i32 %68, i32* %75, align 4
  %76 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 0
  %77 = load i1, i1* %76, align 1
  %78 = insertvalue { i1, i8*, i64 } undef, i1 %77, 0
  %79 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 2
  %80 = load i32, i32* %79, align 4
  %81 = zext i32 %80 to i64
  %82 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %71, i32 0, i32 1
  %83 = load i8*, i8** %82, align 8
  %84 = insertvalue { i1, i8*, i64 } %78, i8* %83, 1
  %85 = insertvalue { i1, i8*, i64 } %84, i64 %81, 2
  %86 = call i32 @gathered({ i1, i8*, i64 } %85)
  %87 = add i32 %66, %86
  store i32 %87, i32* %total.addr, align 4
  %88 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %89 = load i8*, i8** %88, align 8
  %90 = icmp eq i8* %89, %63
  br i1 %90, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %91 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %65, i64* %91, align 8
  br label %pass.done.1

pass.free.1:
  %92 = ptrtoint i8* %63 to i64
  %93 = add i64 %92, %65
  call void @nish_arena_release(i64 %93)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %94 = load i32, i32* %i.addr.1, align 4
  %95 = add nsw i32 %94, 1
  store i32 %95, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %96 = load i32, i32* %i.addr.2, align 4
  %97 = icmp slt i32 %96, 3
  br i1 %97, label %for.body.2, label %for.end.2

for.body.2:
  %98 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %99 = load i8*, i8** %98, align 8
  %100 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %101 = load i64, i64* %100, align 8
  %102 = load i32, i32* %total.addr, align 4
  %103 = load i8*, i8** %path.addr, align 8
  %104 = call i32 @nish_read_file(i8* %103, i8** %read.out.2)
  %105 = load i8*, i8** %read.out.2, align 8
  %106 = call i8* @nish_alloc_struct(i64 24)
  %107 = bitcast i8* %106 to %struct.nish_result.str.i32*
  %108 = icmp eq i32 %104, 0
  %109 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 0
  store i1 %108, i1* %109, align 1
  %110 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 1
  store i8* %105, i8** %110, align 8
  %111 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 2
  store i32 %104, i32* %111, align 4
  %112 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 0
  %113 = load i1, i1* %112, align 1
  %114 = insertvalue { i1, i8*, i64 } undef, i1 %113, 0
  %115 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 2
  %116 = load i32, i32* %115, align 4
  %117 = zext i32 %116 to i64
  %118 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %107, i32 0, i32 1
  %119 = load i8*, i8** %118, align 8
  %120 = insertvalue { i1, i8*, i64 } %114, i8* %119, 1
  %121 = insertvalue { i1, i8*, i64 } %120, i64 %117, 2
  %122 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %123 = call i32 @beside({ i1, i8*, i64 } %121, %struct.nish_array* %122)
  %124 = add i32 %102, %123
  store i32 %124, i32* %total.addr, align 4
  %125 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %126 = load i8*, i8** %125, align 8
  %127 = icmp eq i8* %126, %99
  br i1 %127, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %128 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %101, i64* %128, align 8
  br label %pass.done.2

pass.free.2:
  %129 = ptrtoint i8* %99 to i64
  %130 = add i64 %129, %101
  call void @nish_arena_release(i64 %130)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %131 = load i32, i32* %i.addr.2, align 4
  %132 = add nsw i32 %131, 1
  store i32 %132, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %133 = load i32, i32* %i.addr.3, align 4
  %134 = icmp slt i32 %133, 3
  br i1 %134, label %for.body.3, label %for.end.3

for.body.3:
  %135 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %136 = load i8*, i8** %135, align 8
  %137 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %138 = load i64, i64* %137, align 8
  %139 = load i32, i32* %total.addr, align 4
  %140 = load i8*, i8** %path.addr, align 8
  %141 = call i32 @nish_read_file(i8* %140, i8** %read.out.3)
  %142 = load i8*, i8** %read.out.3, align 8
  %143 = call i8* @nish_alloc_struct(i64 24)
  %144 = bitcast i8* %143 to %struct.nish_result.str.i32*
  %145 = icmp eq i32 %141, 0
  %146 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 0
  store i1 %145, i1* %146, align 1
  %147 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 1
  store i8* %142, i8** %147, align 8
  %148 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 2
  store i32 %141, i32* %148, align 4
  %149 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 0
  %150 = load i1, i1* %149, align 1
  %151 = insertvalue { i1, i8*, i64 } undef, i1 %150, 0
  %152 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 2
  %153 = load i32, i32* %152, align 4
  %154 = zext i32 %153 to i64
  %155 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %144, i32 0, i32 1
  %156 = load i8*, i8** %155, align 8
  %157 = insertvalue { i1, i8*, i64 } %151, i8* %156, 1
  %158 = insertvalue { i1, i8*, i64 } %157, i64 %154, 2
  %159 = call i32 @again({ i1, i8*, i64 } %158)
  %160 = add i32 %139, %159
  store i32 %160, i32* %total.addr, align 4
  %161 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %162 = load i8*, i8** %161, align 8
  %163 = icmp eq i8* %162, %136
  br i1 %163, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %164 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %138, i64* %164, align 8
  br label %pass.done.3

pass.free.3:
  %165 = ptrtoint i8* %136 to i64
  %166 = add i64 %165, %138
  call void @nish_arena_release(i64 %166)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %167 = load i32, i32* %i.addr.3, align 4
  %168 = add nsw i32 %167, 1
  store i32 %168, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %169 = load i32, i32* %total.addr, align 4
  %170 = call i8* @nish_str_from_i32(i32 %169)
  call void @nish_print(i8* %170)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %171 = load i32, i32* %i.addr.4, align 4
  %172 = icmp slt i32 %171, 3
  br i1 %172, label %for.body.4, label %for.end.4

for.body.4:
  %173 = load i32, i32* %total.addr, align 4
  %174 = load i32, i32* %i.addr.4, align 4
  %175 = call i32 @errorOf(i32 %174)
  %176 = add i32 %173, %175
  store i32 %176, i32* %total.addr, align 4
  br label %for.inc.4

for.inc.4:
  %177 = load i32, i32* %i.addr.4, align 4
  %178 = add nsw i32 %177, 1
  store i32 %178, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %179 = load i32, i32* %i.addr.5, align 4
  %180 = icmp slt i32 %179, 3
  br i1 %180, label %for.body.5, label %for.end.5

for.body.5:
  %181 = load i32, i32* %total.addr, align 4
  %182 = load i32, i32* %i.addr.5, align 4
  %183 = call i32 @objectOf(i32 %182)
  %184 = add i32 %181, %183
  store i32 %184, i32* %total.addr, align 4
  br label %for.inc.5

for.inc.5:
  %185 = load i32, i32* %i.addr.5, align 4
  %186 = add nsw i32 %185, 1
  store i32 %186, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %187 = load i32, i32* %total.addr, align 4
  %188 = call i8* @nish_str_from_i32(i32 %187)
  call void @nish_print(i8* %188)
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
  store i64 0, i64* %2, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !12, !noalias !13, !tbaa !17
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
  %13 = load i64, i64* %12, align 8, !alias.scope !12, !noalias !13, !tbaa !17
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
  %21 = load i8*, i8** %20, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !13, !noalias !12, !tbaa !23
  %25 = call i32 @beside$arrow0(i32 %24)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !13, !noalias !12, !tbaa !23
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !12, !noalias !13, !tbaa !17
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

!llvm.module.flags = !{!24, !25, !26, !27, !28}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Req", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Named", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"Holder", !2, i64 0}
!8 = !{!7, !2, i64 0}
!9 = !{!"nish array"}
!10 = !{!"header", !9}
!11 = !{!"elements", !9}
!12 = !{!10}
!13 = !{!11}
!14 = !{!"header i64", !1, i64 0}
!15 = !{!"header ptr", !1, i64 0}
!16 = !{!"array header", !14, i64 0, !14, i64 8, !15, i64 16}
!17 = !{!16, !14, i64 0}
!18 = !{!16, !14, i64 8}
!19 = !{!16, !15, i64 16}
!20 = !{!"element ptr", !1, i64 0}
!21 = !{!20, !20, i64 0}
!22 = !{!"element i32", !1, i64 0}
!23 = !{!22, !22, i64 0}
!24 = !{i32 8, !"cf-protection-branch", i32 1}
!25 = !{i32 8, !"cf-protection-return", i32 1}
!26 = !{i32 8, !"branch-target-enforcement", i32 1}
!27 = !{i32 8, !"sign-return-address", i32 1}
!28 = !{i32 4, !"probe-stack", !"inline-asm"}
