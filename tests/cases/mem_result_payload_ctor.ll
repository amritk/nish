%struct.Kept = type { i8* }
%struct.ReadsBack = type { i8* }
%struct.CallsMethod = type { i8* }
%struct.HandsThis = type { i8* }
%struct.FromArrow = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/mem_result_payload_ctor.txt\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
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
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #4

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

define internal void @ReadsBack.constructor(%struct.ReadsBack* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.ReadsBack, %struct.ReadsBack* %this, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.ReadsBack, %struct.ReadsBack* %this, i32 0, i32 0
  %2 = load i8*, i8** %1, align 8, !tbaa !4
  %3 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %2, i8** %3, align 8, !tbaa !6
  ret void
}

define internal void @CallsMethod.constructor(%struct.CallsMethod* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.CallsMethod, %struct.CallsMethod* %this, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !8
  call void @CallsMethod.stash(%struct.CallsMethod* %this, %struct.Kept* %k)
  ret void
}

define internal void @CallsMethod.stash(%struct.CallsMethod* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.CallsMethod, %struct.CallsMethod* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !8
  %2 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %1, i8** %2, align 8, !tbaa !6
  ret void
}

define internal void @HandsThis.constructor(%struct.HandsThis* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.HandsThis, %struct.HandsThis* %this, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !10
  call void @stash(%struct.HandsThis* %this, %struct.Kept* %k)
  ret void
}

define internal void @FromArrow.constructor(%struct.FromArrow* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %text, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i32], align 8
  %0 = getelementptr inbounds %struct.FromArrow, %struct.FromArrow* %this, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !12
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %1, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %2, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %3 = bitcast [2 x i32]* %arr.data to i8*
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %3, i8** %4, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %5 = bitcast i8* %3 to i32*
  %6 = getelementptr inbounds i32, i32* %5, i64 0
  store i32 1, i32* %6, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  %7 = getelementptr inbounds i32, i32* %5, i64 1
  store i32 2, i32* %7, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  call void @nish.forEach$i32$fn.28.FromArrow.constructor$arrow0(%struct.nish_array* %arr.hdr, %struct.Kept* %k, i8* %text)
  ret void
}

define internal void @stash(%struct.HandsThis* noundef nonnull readonly align 8 dereferenceable(8) nocapture %own, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.HandsThis, %struct.HandsThis* %own, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !10
  %2 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %1, i8** %2, align 8, !tbaa !6
  ret void
}

define internal noundef i32 @churn() #1 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !16, !noalias !17, !tbaa !23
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
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !17, !noalias !16, !tbaa !27
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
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
  %24 = load i64, i64* %23, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef i32 @readsBack(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %ReadsBack.obj = alloca %struct.ReadsBack, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @ReadsBack.constructor(%struct.ReadsBack* %ReadsBack.obj, i8* %5, %struct.Kept* %k)
  %6 = getelementptr inbounds %struct.ReadsBack, %struct.ReadsBack* %ReadsBack.obj, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !4
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  br label %cond.end

cond.end:
  %11 = phi i32 [ 0, %cond.true ], [ %10, %cond.false ]
  ret i32 %11
}

define internal noundef i32 @callsMethod(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %CallsMethod.obj = alloca %struct.CallsMethod, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @CallsMethod.constructor(%struct.CallsMethod* %CallsMethod.obj, i8* %5, %struct.Kept* %k)
  %6 = getelementptr inbounds %struct.CallsMethod, %struct.CallsMethod* %CallsMethod.obj, i32 0, i32 0
  %7 = load i8*, i8** %6, align 8, !tbaa !8
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  br label %cond.end

cond.end:
  %11 = phi i32 [ 0, %cond.true ], [ %10, %cond.false ]
  ret i32 %11
}

define internal noundef i32 @handsThis(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %own.addr = alloca %struct.HandsThis*, align 8
  %HandsThis.obj = alloca %struct.HandsThis, align 8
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
  call void @HandsThis.constructor(%struct.HandsThis* %HandsThis.obj, i8* %5, %struct.Kept* %k)
  store %struct.HandsThis* %HandsThis.obj, %struct.HandsThis** %own.addr, align 8
  %6 = load %struct.HandsThis*, %struct.HandsThis** %own.addr, align 8
  %7 = getelementptr inbounds %struct.HandsThis, %struct.HandsThis* %6, i32 0, i32 0
  %8 = load i8*, i8** %7, align 8, !tbaa !10
  %9 = bitcast i8* %8 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  ret i32 %11
}

define internal noundef i32 @fromArrow(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
entry:
  %own.addr = alloca %struct.FromArrow*, align 8
  %FromArrow.obj = alloca %struct.FromArrow, align 8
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
  call void @FromArrow.constructor(%struct.FromArrow* %FromArrow.obj, i8* %5, %struct.Kept* %k)
  store %struct.FromArrow* %FromArrow.obj, %struct.FromArrow** %own.addr, align 8
  %6 = load %struct.FromArrow*, %struct.FromArrow** %own.addr, align 8
  %7 = getelementptr inbounds %struct.FromArrow, %struct.FromArrow* %6, i32 0, i32 0
  %8 = load i8*, i8** %7, align 8, !tbaa !12
  %9 = bitcast i8* %8 to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  ret i32 %11
}

define internal noundef i32 @viaReadsBack(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  %8 = call i32 @readsBack(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @viaCallsMethod(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  %8 = call i32 @callsMethod(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @viaHandsThis(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  %8 = call i32 @handsThis(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define internal noundef i32 @viaFromArrow(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #1 {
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
  %8 = call i32 @fromArrow(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret i32 %8
}

define noundef i32 @nish_main() #1 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %a.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %b.addr = alloca %struct.Kept*, align 8
  %Kept.obj.1 = alloca %struct.Kept, align 8
  %c.addr = alloca %struct.Kept*, align 8
  %Kept.obj.2 = alloca %struct.Kept, align 8
  %d.addr = alloca %struct.Kept*, align 8
  %Kept.obj.3 = alloca %struct.Kept, align 8
  %total.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [34 x i8] }* @.str.1 to i8*), i8** %path.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %path.addr, align 8
  %8 = call i32 @nish_write_file(i8* %7, i8* bitcast ({ i64, [24 x i8] }* @.str.3 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %15, align 8, !tbaa !6
  store %struct.Kept* %Kept.obj, %struct.Kept** %a.addr, align 8
  %16 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.1, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %16, align 8, !tbaa !6
  store %struct.Kept* %Kept.obj.1, %struct.Kept** %b.addr, align 8
  %17 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.2, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %17, align 8, !tbaa !6
  store %struct.Kept* %Kept.obj.2, %struct.Kept** %c.addr, align 8
  %18 = getelementptr inbounds %struct.Kept, %struct.Kept* %Kept.obj.3, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.4 to i8*), i8** %18, align 8, !tbaa !6
  store %struct.Kept* %Kept.obj.3, %struct.Kept** %d.addr, align 8
  %19 = load i8*, i8** %path.addr, align 8
  %20 = load %struct.Kept*, %struct.Kept** %a.addr, align 8
  %21 = call i32 @viaReadsBack(i8* %19, %struct.Kept* %20)
  %22 = load i8*, i8** %path.addr, align 8
  %23 = load %struct.Kept*, %struct.Kept** %b.addr, align 8
  %24 = call i32 @viaCallsMethod(i8* %22, %struct.Kept* %23)
  %25 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %21, i32 %24)
  %26 = extractvalue { i32, i1 } %25, 0
  %27 = extractvalue { i32, i1 } %25, 1
  br i1 %27, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %26, i32* %total.addr, align 4
  %28 = load i32, i32* %total.addr, align 4
  %29 = load i8*, i8** %path.addr, align 8
  %30 = load %struct.Kept*, %struct.Kept** %c.addr, align 8
  %31 = call i32 @viaHandsThis(i8* %29, %struct.Kept* %30)
  %32 = load i8*, i8** %path.addr, align 8
  %33 = load %struct.Kept*, %struct.Kept** %d.addr, align 8
  %34 = call i32 @viaFromArrow(i8* %32, %struct.Kept* %33)
  %35 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %31, i32 %34)
  %36 = extractvalue { i32, i1 } %35, 0
  %37 = extractvalue { i32, i1 } %35, 1
  br i1 %37, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  %38 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %28, i32 %36)
  %39 = extractvalue { i32, i1 } %38, 0
  %40 = extractvalue { i32, i1 } %38, 1
  br i1 %40, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %39, i32* %total.addr, align 4
  %41 = call i32 @churn()
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %44 = load i32, i32* %total.addr, align 4
  %45 = call i8* @nish_str_from_i32(i32 %44)
  %46 = call i8* @nish_str_concat(i8* %43, i8* %45)
  call void @nish_print(i8* %46)
  %47 = load %struct.Kept*, %struct.Kept** %a.addr, align 8
  %48 = getelementptr inbounds %struct.Kept, %struct.Kept* %47, i32 0, i32 0
  %49 = load i8*, i8** %48, align 8, !tbaa !6
  call void @nish_print(i8* %49)
  %50 = load %struct.Kept*, %struct.Kept** %b.addr, align 8
  %51 = getelementptr inbounds %struct.Kept, %struct.Kept* %50, i32 0, i32 0
  %52 = load i8*, i8** %51, align 8, !tbaa !6
  call void @nish_print(i8* %52)
  %53 = load %struct.Kept*, %struct.Kept** %c.addr, align 8
  %54 = getelementptr inbounds %struct.Kept, %struct.Kept* %53, i32 0, i32 0
  %55 = load i8*, i8** %54, align 8, !tbaa !6
  call void @nish_print(i8* %55)
  %56 = load %struct.Kept*, %struct.Kept** %d.addr, align 8
  %57 = getelementptr inbounds %struct.Kept, %struct.Kept* %56, i32 0, i32 0
  %58 = load i8*, i8** %57, align 8, !tbaa !6
  call void @nish_print(i8* %58)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define hidden void @FromArrow.constructor$arrow0(i32 noundef %x, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k, i8* noundef nonnull noalias readonly align 8 %text) #0 {
entry:
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %text, i8** %0, align 8, !tbaa !6
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.forEach$i32$fn.28.FromArrow.constructor$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %cap.0, i8* noundef nonnull noalias readonly align 8 %cap.1) #1 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i32*
  %17 = getelementptr inbounds i32, i32* %16, i64 %15
  %18 = load i32, i32* %17, align 4, !alias.scope !17, !noalias !16, !tbaa !25
  call void @FromArrow.constructor$arrow0(i32 %18, %struct.Kept* %cap.0, i8* %cap.1)
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  ret void
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!28, !29, !30, !31, !32}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"ReadsBack", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Kept", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"CallsMethod", !2, i64 0}
!8 = !{!7, !2, i64 0}
!9 = !{!"HandsThis", !2, i64 0}
!10 = !{!9, !2, i64 0}
!11 = !{!"FromArrow", !2, i64 0}
!12 = !{!11, !2, i64 0}
!13 = !{!"nish array"}
!14 = !{!"header", !13}
!15 = !{!"elements", !13}
!16 = !{!14}
!17 = !{!15}
!18 = !{!"header i64", !1, i64 0}
!19 = !{!"header ptr", !1, i64 0}
!20 = !{!"array header", !18, i64 0, !18, i64 8, !19, i64 16}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 8}
!23 = !{!20, !19, i64 16}
!24 = !{!"element i32", !1, i64 0}
!25 = !{!24, !24, i64 0}
!26 = !{!"element ptr", !1, i64 0}
!27 = !{!26, !26, i64 0}
!28 = !{i32 8, !"cf-protection-branch", i32 1}
!29 = !{i32 8, !"cf-protection-return", i32 1}
!30 = !{i32 8, !"branch-target-enforcement", i32 1}
!31 = !{i32 8, !"sign-return-address", i32 1}
!32 = !{i32 4, !"probe-stack", !"inline-asm"}
