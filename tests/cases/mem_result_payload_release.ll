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

define internal noundef i32 @built(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %q.addr = alloca %struct.Req*, align 8
  %Req.obj = alloca %struct.Req, align 8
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
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %5)
  store %struct.Req* %Req.obj, %struct.Req** %q.addr, align 8
  %6 = load %struct.Req*, %struct.Req** %q.addr, align 8
  %7 = getelementptr inbounds %struct.Req, %struct.Req* %6, i32 0, i32 0
  %8 = load i8*, i8** %7, align 8, !tbaa !4
  %9 = bitcast i8* %8 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  ret i32 %11
}

define internal noundef i32 @gathered(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %4, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %5, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %6, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %7 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 1
  %13 = load i64, i64* %12, align 8, !alias.scope !12, !noalias !13, !tbaa !18
  %14 = icmp eq i64 %11, %13
  br i1 %14, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %7, i64 8)
  br label %push.store

push.store:
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %7, i64 0, i32 2
  %16 = load i8*, i8** %15, align 8, !alias.scope !12, !noalias !13, !tbaa !19
  %17 = bitcast i8* %16 to i8**
  %18 = getelementptr inbounds i8*, i8** %17, i64 %11
  store i8* %9, i8** %18, align 8, !alias.scope !13, !noalias !12, !tbaa !21
  %19 = add i64 %11, 1
  store i64 %19, i64* %10, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %20 = trunc i64 %19 to i32
  %21 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %21, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %24 = trunc i64 %23 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %24
}

define internal noundef i32 @beside(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #1 {
entry:
  %ys.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @nish.map$i32$i32$fn.13.beside$arrow0(%struct.nish_array* %xs)
  store %struct.nish_array* %0, %struct.nish_array** %ys.addr, align 8
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 true)
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = load %struct.nish_array*, %struct.nish_array** %ys.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !12, !noalias !13, !tbaa !17
  %7 = trunc i64 %6 to i32
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ %7, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef i32 @again(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #2 {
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
  %6 = bitcast i8* %5 to i64*
  %7 = load i64, i64* %6, align 8
  %8 = trunc i64 %7 to i32
  %9 = icmp sgt i32 %8, 2000000
  br i1 %9, label %if.then.1, label %if.end.1

if.then.1:
  %10 = call i32 @again(%struct.nish_result.str.i32* %r)
  ret i32 %10

if.end.1:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = bitcast i8* %12 to i64*
  %14 = load i64, i64* %13, align 8
  %15 = trunc i64 %14 to i32
  ret i32 %15
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @text(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.str*
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 1
  store i32 %n, i32* %4, align 4
  ret %struct.nish_result.i32.str* %2

if.end:
  %5 = call i8* @nish_str_from_i32(i32 %n)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.0 to i8*), i8* %5)
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = bitcast i8* %7 to %struct.nish_result.i32.str*
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 2
  store i8* %6, i8** %10, align 8
  ret %struct.nish_result.i32.str* %8
}

define internal noundef i32 @builtError(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %q.addr = alloca %struct.Req*, align 8
  %Req.obj = alloca %struct.Req, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %4 = load i8*, i8** %3, align 8
  call void @Req.constructor(%struct.Req* %Req.obj, i8* %4)
  store %struct.Req* %Req.obj, %struct.Req** %q.addr, align 8
  %5 = load %struct.Req*, %struct.Req** %q.addr, align 8
  %6 = getelementptr inbounds %struct.Req, %struct.Req* %5, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !4
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  ret i32 %10
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$Named.i32* @named(i32 noundef %n) #1 {
entry:
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.nish_result.$Named.i32*
  %3 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %2, i32 0, i32 2
  store i32 1, i32* %4, align 4
  ret %struct.nish_result.$Named.i32* %2

if.end:
  %5 = call i8* @nish_alloc_struct(i64 8)
  %6 = bitcast i8* %5 to %struct.Named*
  %7 = call i8* @nish_str_from_i32(i32 %n)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [18 x i8] }* @.str.1 to i8*), i8* %7)
  call void @Named.constructor(%struct.Named* %6, i8* %8)
  %9 = call i8* @nish_alloc_struct(i64 24)
  %10 = bitcast i8* %9 to %struct.nish_result.$Named.i32*
  %11 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %10, i32 0, i32 0
  store i1 true, i1* %11, align 1
  %12 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %10, i32 0, i32 1
  store %struct.Named* %6, %struct.Named** %12, align 8
  ret %struct.nish_result.$Named.i32* %10
}

define internal noundef i32 @builtObject(%struct.nish_result.$Named.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %0 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %4 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %r, i32 0, i32 1
  %5 = load %struct.Named*, %struct.Named** %4, align 8
  call void @Holder.constructor(%struct.Holder* %Holder.obj, %struct.Named* %5)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %6 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %7 = getelementptr inbounds %struct.Holder, %struct.Holder* %6, i32 0, i32 0
  %8 = load %struct.Named*, %struct.Named** %7, align 8, !tbaa !8
  %9 = getelementptr inbounds %struct.Named, %struct.Named* %8, i32 0, i32 0
  %10 = load i8*, i8** %9, align 8, !tbaa !6
  %11 = bitcast i8* %10 to i64*
  %12 = load i64, i64* %11, align 8
  %13 = trunc i64 %12 to i32
  ret i32 %13
}

define internal noundef i32 @errorOf(i32 noundef %n) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @text(i32 %n)
  %1 = call i32 @builtError(%struct.nish_result.i32.str* %0)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %1
}

define internal noundef i32 @objectOf(i32 noundef %n) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.$Named.i32* @named(i32 %n)
  %1 = call i32 @builtObject(%struct.nish_result.$Named.i32* %0)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %1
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
  %arena.mark = call i64 @nish_arena_mark()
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
  %40 = call i32 @built(%struct.nish_result.str.i32* %35)
  %41 = add i32 %30, %40
  store i32 %41, i32* %total.addr, align 4
  %42 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %43 = load i8*, i8** %42, align 8
  %44 = icmp eq i8* %43, %27
  br i1 %44, label %pass.rewind, label %pass.free

pass.rewind:
  %45 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %29, i64* %45, align 8
  br label %pass.done

pass.free:
  %46 = ptrtoint i8* %27 to i64
  %47 = add i64 %46, %29
  call void @nish_arena_release(i64 %47)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %48 = load i32, i32* %i.addr, align 4
  %49 = add nsw i32 %48, 1
  store i32 %49, i32* %i.addr, align 4
  br label %for.cond

for.end:
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %50 = load i32, i32* %i.addr.1, align 4
  %51 = icmp slt i32 %50, 3
  br i1 %51, label %for.body.1, label %for.end.1

for.body.1:
  %52 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %53 = load i8*, i8** %52, align 8
  %54 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %55 = load i64, i64* %54, align 8
  %56 = load i32, i32* %total.addr, align 4
  %57 = load i8*, i8** %path.addr, align 8
  %58 = call i32 @nish_read_file(i8* %57, i8** %read.out.1)
  %59 = load i8*, i8** %read.out.1, align 8
  %60 = call i8* @nish_alloc_struct(i64 24)
  %61 = bitcast i8* %60 to %struct.nish_result.str.i32*
  %62 = icmp eq i32 %58, 0
  %63 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %61, i32 0, i32 0
  store i1 %62, i1* %63, align 1
  %64 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %61, i32 0, i32 1
  store i8* %59, i8** %64, align 8
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %61, i32 0, i32 2
  store i32 %58, i32* %65, align 4
  %66 = call i32 @gathered(%struct.nish_result.str.i32* %61)
  %67 = add i32 %56, %66
  store i32 %67, i32* %total.addr, align 4
  %68 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %69 = load i8*, i8** %68, align 8
  %70 = icmp eq i8* %69, %53
  br i1 %70, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %71 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %55, i64* %71, align 8
  br label %pass.done.1

pass.free.1:
  %72 = ptrtoint i8* %53 to i64
  %73 = add i64 %72, %55
  call void @nish_arena_release(i64 %73)
  br label %pass.done.1

pass.done.1:
  br label %for.inc.1

for.inc.1:
  %74 = load i32, i32* %i.addr.1, align 4
  %75 = add nsw i32 %74, 1
  store i32 %75, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  store i32 0, i32* %i.addr.2, align 4
  br label %for.cond.2

for.cond.2:
  %76 = load i32, i32* %i.addr.2, align 4
  %77 = icmp slt i32 %76, 3
  br i1 %77, label %for.body.2, label %for.end.2

for.body.2:
  %78 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %79 = load i8*, i8** %78, align 8
  %80 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %81 = load i64, i64* %80, align 8
  %82 = load i32, i32* %total.addr, align 4
  %83 = load i8*, i8** %path.addr, align 8
  %84 = call i32 @nish_read_file(i8* %83, i8** %read.out.2)
  %85 = load i8*, i8** %read.out.2, align 8
  %86 = call i8* @nish_alloc_struct(i64 24)
  %87 = bitcast i8* %86 to %struct.nish_result.str.i32*
  %88 = icmp eq i32 %84, 0
  %89 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 0
  store i1 %88, i1* %89, align 1
  %90 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 1
  store i8* %85, i8** %90, align 8
  %91 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %87, i32 0, i32 2
  store i32 %84, i32* %91, align 4
  %92 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %93 = call i32 @beside(%struct.nish_result.str.i32* %87, %struct.nish_array* %92)
  %94 = add i32 %82, %93
  store i32 %94, i32* %total.addr, align 4
  %95 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %96 = load i8*, i8** %95, align 8
  %97 = icmp eq i8* %96, %79
  br i1 %97, label %pass.rewind.2, label %pass.free.2

pass.rewind.2:
  %98 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %81, i64* %98, align 8
  br label %pass.done.2

pass.free.2:
  %99 = ptrtoint i8* %79 to i64
  %100 = add i64 %99, %81
  call void @nish_arena_release(i64 %100)
  br label %pass.done.2

pass.done.2:
  br label %for.inc.2

for.inc.2:
  %101 = load i32, i32* %i.addr.2, align 4
  %102 = add nsw i32 %101, 1
  store i32 %102, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  store i32 0, i32* %i.addr.3, align 4
  br label %for.cond.3

for.cond.3:
  %103 = load i32, i32* %i.addr.3, align 4
  %104 = icmp slt i32 %103, 3
  br i1 %104, label %for.body.3, label %for.end.3

for.body.3:
  %105 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %106 = load i8*, i8** %105, align 8
  %107 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %108 = load i64, i64* %107, align 8
  %109 = load i32, i32* %total.addr, align 4
  %110 = load i8*, i8** %path.addr, align 8
  %111 = call i32 @nish_read_file(i8* %110, i8** %read.out.3)
  %112 = load i8*, i8** %read.out.3, align 8
  %113 = call i8* @nish_alloc_struct(i64 24)
  %114 = bitcast i8* %113 to %struct.nish_result.str.i32*
  %115 = icmp eq i32 %111, 0
  %116 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %114, i32 0, i32 0
  store i1 %115, i1* %116, align 1
  %117 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %114, i32 0, i32 1
  store i8* %112, i8** %117, align 8
  %118 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %114, i32 0, i32 2
  store i32 %111, i32* %118, align 4
  %119 = call i32 @again(%struct.nish_result.str.i32* %114)
  %120 = add i32 %109, %119
  store i32 %120, i32* %total.addr, align 4
  %121 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %122 = load i8*, i8** %121, align 8
  %123 = icmp eq i8* %122, %106
  br i1 %123, label %pass.rewind.3, label %pass.free.3

pass.rewind.3:
  %124 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %108, i64* %124, align 8
  br label %pass.done.3

pass.free.3:
  %125 = ptrtoint i8* %106 to i64
  %126 = add i64 %125, %108
  call void @nish_arena_release(i64 %126)
  br label %pass.done.3

pass.done.3:
  br label %for.inc.3

for.inc.3:
  %127 = load i32, i32* %i.addr.3, align 4
  %128 = add nsw i32 %127, 1
  store i32 %128, i32* %i.addr.3, align 4
  br label %for.cond.3

for.end.3:
  %129 = load i32, i32* %total.addr, align 4
  %130 = call i8* @nish_str_from_i32(i32 %129)
  call void @nish_print(i8* %130)
  store i32 0, i32* %i.addr.4, align 4
  br label %for.cond.4

for.cond.4:
  %131 = load i32, i32* %i.addr.4, align 4
  %132 = icmp slt i32 %131, 3
  br i1 %132, label %for.body.4, label %for.end.4

for.body.4:
  %133 = load i32, i32* %total.addr, align 4
  %134 = load i32, i32* %i.addr.4, align 4
  %135 = call i32 @errorOf(i32 %134)
  %136 = add i32 %133, %135
  store i32 %136, i32* %total.addr, align 4
  br label %for.inc.4

for.inc.4:
  %137 = load i32, i32* %i.addr.4, align 4
  %138 = add nsw i32 %137, 1
  store i32 %138, i32* %i.addr.4, align 4
  br label %for.cond.4

for.end.4:
  store i32 0, i32* %i.addr.5, align 4
  br label %for.cond.5

for.cond.5:
  %139 = load i32, i32* %i.addr.5, align 4
  %140 = icmp slt i32 %139, 3
  br i1 %140, label %for.body.5, label %for.end.5

for.body.5:
  %141 = load i32, i32* %total.addr, align 4
  %142 = load i32, i32* %i.addr.5, align 4
  %143 = call i32 @objectOf(i32 %142)
  %144 = add i32 %141, %143
  store i32 %144, i32* %total.addr, align 4
  br label %for.inc.5

for.inc.5:
  %145 = load i32, i32* %i.addr.5, align 4
  %146 = add nsw i32 %145, 1
  store i32 %146, i32* %i.addr.5, align 4
  br label %for.cond.5

for.end.5:
  %147 = load i32, i32* %total.addr, align 4
  %148 = call i8* @nish_str_from_i32(i32 %147)
  call void @nish_print(i8* %148)
  call void @nish_arena_release(i64 %arena.mark)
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
