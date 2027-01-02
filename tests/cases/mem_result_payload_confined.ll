%struct.Job = type { i8* }
%struct.Point = type { i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"package.json\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"no \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"alpha \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"beta\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #5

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

define internal void @Job.constructor(%struct.Job* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %0 = getelementptr inbounds %struct.Job, %struct.Job* %this, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @Job.size(%struct.Job* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Job, %struct.Job* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  ret i32 %4
}

define internal noundef i32 @handle(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %j.addr = alloca %struct.Job*, align 8
  %Job.obj = alloca %struct.Job, align 8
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
  call void @Job.constructor(%struct.Job* %Job.obj, i8* %5)
  store %struct.Job* %Job.obj, %struct.Job** %j.addr, align 8
  %6 = load %struct.Job*, %struct.Job** %j.addr, align 8
  %7 = call i32 @Job.size(%struct.Job* %6)
  ret i32 %7
}

define internal noundef i32 @step() #2 {
entry:
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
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
  %8 = call i32 @handle(%struct.nish_result.str.i32* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef i32 @inner() #2 {
entry:
  %0 = call i32 @step()
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 1)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @batch() #2 {
entry:
  %0 = call i32 @inner()
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 1)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @pass(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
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
  %8 = call i32 @handle(%struct.nish_result.str.i32* %3)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef i32 @passPoint(%struct.Point* noundef nonnull readonly align 8 dereferenceable(4) nocapture %p) #2 {
entry:
  %read.out = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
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
  %8 = call i32 @handle(%struct.nish_result.str.i32* %3)
  %9 = getelementptr inbounds %struct.Point, %struct.Point* %p, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !7
  %11 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %8, i32 %10)
  %12 = extractvalue { i32, i1 } %11, 0
  %13 = extractvalue { i32, i1 } %11, 1
  br i1 %13, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @failed(%struct.nish_result.i32.str* noundef nonnull align 8 dereferenceable(16) readonly nocapture %r) #0 {
entry:
  %j.addr = alloca %struct.Job*, align 8
  %Job.obj = alloca %struct.Job, align 8
  %0 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 1
  %4 = load i32, i32* %3, align 4
  ret i32 %4

if.end:
  %5 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %r, i32 0, i32 2
  %6 = load i8*, i8** %5, align 8
  call void @Job.constructor(%struct.Job* %Job.obj, i8* %6)
  store %struct.Job* %Job.obj, %struct.Job** %j.addr, align 8
  %7 = load %struct.Job*, %struct.Job** %j.addr, align 8
  %8 = call i32 @Job.size(%struct.Job* %7)
  ret i32 %8
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.str* @check(i32 noundef %n) #2 {
entry:
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.i32.str*
  %3 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 0
  store i1 true, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %2, i32 0, i32 1
  store i32 %n, i32* %4, align 4
  br label %cond.end

cond.false:
  %5 = call i8* @nish_str_from_i32(i32 %n)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.1 to i8*), i8* %5)
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = bitcast i8* %7 to %struct.nish_result.i32.str*
  %9 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %8, i32 0, i32 2
  store i8* %6, i8** %10, align 8
  br label %cond.end

cond.end:
  %11 = phi %struct.nish_result.i32.str* [ %2, %cond.true ], [ %8, %cond.false ]
  ret %struct.nish_result.i32.str* %11
}

define internal noundef i32 @passFailed(i32 noundef %n) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i32.str* @check(i32 %n)
  %1 = call i32 @failed(%struct.nish_result.i32.str* %0)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %1
}

define internal noundef i32 @lastOf(i32 noundef %n) #2 {
entry:
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %0)
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %2, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %3, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %4 = bitcast [2 x i8*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* %1, i8** %7, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  %8 = getelementptr inbounds i8*, i8** %6, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8** %8, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %names.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %9 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 0
  %11 = load i64, i64* %10, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %9, i64 0, i32 2
  %13 = load i8*, i8** %12, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  br label %for.cond

for.cond:
  %14 = load i32, i32* %i.addr, align 4
  %15 = trunc i64 %11 to i32
  %16 = icmp slt i32 %14, %15
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load i32, i32* %i.addr, align 4
  %18 = sext i32 %17 to i64
  %19 = bitcast i8* %13 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %18
  %21 = load i8*, i8** %20, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  store i8* %21, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %22 = load i32, i32* %i.addr, align 4
  %23 = add nsw i32 %22, 1
  store i32 %23, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %24 = load i8*, i8** %last.addr, align 8
  %25 = bitcast i8* %24 to i64*
  %26 = load i64, i64* %25, align 8
  %27 = trunc i64 %26 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %27
}

define internal noundef nonnull align 8 i8* @pick(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %names, i32 noundef %i) #1 {
entry:
  %0 = icmp sge i32 %i, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %3 = trunc i64 %2 to i32
  %4 = icmp slt i32 %i, %3
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  %6 = sext i32 %i to i64
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %names, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %9 = bitcast i8* %8 to i8**
  %10 = getelementptr inbounds i8*, i8** %9, i64 %6
  %11 = load i8*, i8** %10, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %12 = phi i8* [ %11, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), %cond.false ]
  ret i8* %12
}

define internal noundef i32 @pickedOf(i32 noundef %n) #2 {
entry:
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i8*], align 8
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %n)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8* %0)
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %2, align 8, !alias.scope !11, !noalias !12, !tbaa !16
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %3, align 8, !alias.scope !11, !noalias !12, !tbaa !17
  %4 = bitcast [2 x i8*]* %arr.data to i8*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %4, i8** %5, align 8, !alias.scope !11, !noalias !12, !tbaa !18
  %6 = bitcast i8* %4 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 0
  store i8* %1, i8** %7, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  %8 = getelementptr inbounds i8*, i8** %6, i64 1
  store i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8** %8, align 8, !alias.scope !12, !noalias !11, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %names.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %9 = load i32, i32* %i.addr, align 4
  %10 = icmp slt i32 %9, 2
  br i1 %10, label %for.body, label %for.end

for.body:
  %11 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %12 = load i32, i32* %i.addr, align 4
  %13 = call i8* @pick(%struct.nish_array* %11, i32 %12)
  store i8* %13, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %14 = load i32, i32* %i.addr, align 4
  %15 = add nsw i32 %14, 1
  store i32 %15, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %16 = load i8*, i8** %last.addr, align 8
  %17 = bitcast i8* %16 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = trunc i64 %18 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19
}

define noundef i32 @nish_main() #2 {
entry:
  %point.addr = alloca %struct.Point*, align 8
  %Point.obj = alloca %struct.Point, align 8
  %size.addr = alloca i32, align 4
  %read.out = alloca i8*, align 8
  %right.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %read.out.1 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.Point, %struct.Point* %Point.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4, !tbaa !7
  store %struct.Point* %Point.obj, %struct.Point** %point.addr, align 8
  %1 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out)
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
  %9 = call i32 @handle(%struct.nish_result.str.i32* %4)
  store i32 %9, i32* %size.addr, align 4
  store i32 0, i32* %right.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 3
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %13 = load i8*, i8** %12, align 8
  %14 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %15 = load i64, i64* %14, align 8
  %16 = load i32, i32* %right.addr, align 4
  %17 = call i32 @nish_read_file(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %read.out.1)
  %18 = load i8*, i8** %read.out.1, align 8
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_result.str.i32*
  %21 = icmp eq i32 %17, 0
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 0
  store i1 %21, i1* %22, align 1
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 1
  store i8* %18, i8** %23, align 8
  %24 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %20, i32 0, i32 2
  store i32 %17, i32* %24, align 4
  %25 = call i32 @handle(%struct.nish_result.str.i32* %20)
  %26 = load i32, i32* %size.addr, align 4
  %27 = icmp eq i32 %25, %26
  br i1 %27, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %28 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  %29 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %16, i32 %28)
  %30 = extractvalue { i32, i1 } %29, 0
  %31 = extractvalue { i32, i1 } %29, 1
  br i1 %31, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %30, i32* %right.addr, align 4
  %32 = load i32, i32* %right.addr, align 4
  %33 = call i32 @step()
  %34 = load i32, i32* %size.addr, align 4
  %35 = icmp eq i32 %33, %34
  br i1 %35, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %36 = phi i32 [ 1, %cond.true.1 ], [ 0, %cond.false.1 ]
  %37 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %32, i32 %36)
  %38 = extractvalue { i32, i1 } %37, 0
  %39 = extractvalue { i32, i1 } %37, 1
  br i1 %39, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %38, i32* %right.addr, align 4
  %40 = load i32, i32* %right.addr, align 4
  %41 = call i32 @batch()
  %42 = load i32, i32* %size.addr, align 4
  %43 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %42, i32 2)
  %44 = extractvalue { i32, i1 } %43, 0
  %45 = extractvalue { i32, i1 } %43, 1
  br i1 %45, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  %46 = icmp eq i32 %41, %44
  br i1 %46, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  br label %cond.end.2

cond.end.2:
  %47 = phi i32 [ 1, %cond.true.2 ], [ 0, %cond.false.2 ]
  %48 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %40, i32 %47)
  %49 = extractvalue { i32, i1 } %48, 0
  %50 = extractvalue { i32, i1 } %48, 1
  br i1 %50, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %49, i32* %right.addr, align 4
  %51 = load i32, i32* %right.addr, align 4
  %52 = call i32 @pass(i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*))
  %53 = load i32, i32* %size.addr, align 4
  %54 = icmp eq i32 %52, %53
  br i1 %54, label %cond.true.3, label %cond.false.3

cond.true.3:
  br label %cond.end.3

cond.false.3:
  br label %cond.end.3

cond.end.3:
  %55 = phi i32 [ 1, %cond.true.3 ], [ 0, %cond.false.3 ]
  %56 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %51, i32 %55)
  %57 = extractvalue { i32, i1 } %56, 0
  %58 = extractvalue { i32, i1 } %56, 1
  br i1 %58, label %ovf.fail, label %ovf.ok.4

ovf.ok.4:
  store i32 %57, i32* %right.addr, align 4
  %59 = load i32, i32* %right.addr, align 4
  %60 = load %struct.Point*, %struct.Point** %point.addr, align 8
  %61 = call i32 @passPoint(%struct.Point* %60)
  %62 = load i32, i32* %size.addr, align 4
  %63 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %62, i32 1)
  %64 = extractvalue { i32, i1 } %63, 0
  %65 = extractvalue { i32, i1 } %63, 1
  br i1 %65, label %ovf.fail, label %ovf.ok.5

ovf.ok.5:
  %66 = icmp eq i32 %61, %64
  br i1 %66, label %cond.true.4, label %cond.false.4

cond.true.4:
  br label %cond.end.4

cond.false.4:
  br label %cond.end.4

cond.end.4:
  %67 = phi i32 [ 1, %cond.true.4 ], [ 0, %cond.false.4 ]
  %68 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %59, i32 %67)
  %69 = extractvalue { i32, i1 } %68, 0
  %70 = extractvalue { i32, i1 } %68, 1
  br i1 %70, label %ovf.fail, label %ovf.ok.6

ovf.ok.6:
  store i32 %69, i32* %right.addr, align 4
  %71 = load i32, i32* %right.addr, align 4
  %72 = load i32, i32* %i.addr, align 4
  %73 = sub nsw i32 0, %72
  %74 = call i32 @passFailed(i32 %73)
  %75 = load i32, i32* %i.addr, align 4
  %76 = icmp sgt i32 %75, 0
  br i1 %76, label %cond.true.6, label %cond.false.6

cond.true.6:
  br label %cond.end.6

cond.false.6:
  br label %cond.end.6

cond.end.6:
  %77 = phi i32 [ 5, %cond.true.6 ], [ 4, %cond.false.6 ]
  %78 = icmp eq i32 %74, %77
  br i1 %78, label %cond.true.5, label %cond.false.5

cond.true.5:
  br label %cond.end.5

cond.false.5:
  br label %cond.end.5

cond.end.5:
  %79 = phi i32 [ 1, %cond.true.5 ], [ 0, %cond.false.5 ]
  %80 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %71, i32 %79)
  %81 = extractvalue { i32, i1 } %80, 0
  %82 = extractvalue { i32, i1 } %80, 1
  br i1 %82, label %ovf.fail, label %ovf.ok.7

ovf.ok.7:
  store i32 %81, i32* %right.addr, align 4
  %83 = load i32, i32* %right.addr, align 4
  %84 = load i32, i32* %i.addr, align 4
  %85 = call i32 @lastOf(i32 %84)
  %86 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %83, i32 %85)
  %87 = extractvalue { i32, i1 } %86, 0
  %88 = extractvalue { i32, i1 } %86, 1
  br i1 %88, label %ovf.fail, label %ovf.ok.8

ovf.ok.8:
  store i32 %87, i32* %right.addr, align 4
  %89 = load i32, i32* %right.addr, align 4
  %90 = load i32, i32* %i.addr, align 4
  %91 = call i32 @pickedOf(i32 %90)
  %92 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %89, i32 %91)
  %93 = extractvalue { i32, i1 } %92, 0
  %94 = extractvalue { i32, i1 } %92, 1
  br i1 %94, label %ovf.fail, label %ovf.ok.9

ovf.ok.9:
  store i32 %93, i32* %right.addr, align 4
  %95 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %96 = load i8*, i8** %95, align 8
  %97 = icmp eq i8* %96, %13
  br i1 %97, label %pass.rewind, label %pass.free

pass.rewind:
  %98 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %15, i64* %98, align 8
  br label %pass.done

pass.free:
  %99 = ptrtoint i8* %13 to i64
  %100 = add i64 %99, %15
  call void @nish_arena_release(i64 %100)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %101 = load i32, i32* %i.addr, align 4
  %102 = add nsw i32 %101, 1
  store i32 %102, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %103 = load i32, i32* %right.addr, align 4
  %104 = call i8* @nish_str_from_i32(i32 %103)
  call void @nish_print(i8* %104)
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
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!21, !22, !23, !24, !25}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Job", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"i32", !1, i64 0}
!6 = !{!"Point", !5, i64 0}
!7 = !{!6, !5, i64 0}
!8 = !{!"nish array"}
!9 = !{!"header", !8}
!10 = !{!"elements", !8}
!11 = !{!9}
!12 = !{!10}
!13 = !{!"header i64", !1, i64 0}
!14 = !{!"header ptr", !1, i64 0}
!15 = !{!"array header", !13, i64 0, !13, i64 8, !14, i64 16}
!16 = !{!15, !13, i64 0}
!17 = !{!15, !13, i64 8}
!18 = !{!15, !14, i64 16}
!19 = !{!"element ptr", !1, i64 0}
!20 = !{!19, !19, i64 0}
!21 = !{i32 8, !"cf-protection-branch", i32 1}
!22 = !{i32 8, !"cf-protection-return", i32 1}
!23 = !{i32 8, !"branch-target-enforcement", i32 1}
!24 = !{i32 8, !"sign-return-address", i32 1}
!25 = !{i32 4, !"probe-stack", !"inline-asm"}
