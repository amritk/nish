%struct.Kept = type { i8* }
%struct.Say = type { i8* }
%struct.Leak = type { i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"unused\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/mem_result_payload_held.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"field\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"give\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"save\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"leak\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"size\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"array\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"loop\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"maybe\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"again\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"swap\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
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

define internal void @Kept.constructor(%struct.Kept* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Kept, %struct.Kept* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %0, align 8, !tbaa !4
  ret void
}

define internal void @Say.constructor(%struct.Say* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %body) #0 {
entry:
  %0 = getelementptr inbounds %struct.Say, %struct.Say* %this, i32 0, i32 0
  store i8* %body, i8** %0, align 8, !tbaa !6
  ret void
}

define internal noundef nonnull align 8 i8* @Say.give(%struct.Say* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Say, %struct.Say* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !6
  ret i8* %1
}

define internal void @Say.save(%struct.Say* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = getelementptr inbounds %struct.Say, %struct.Say* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !6
  %2 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %1, i8** %2, align 8, !tbaa !4
  ret void
}

define internal void @Leak.constructor(%struct.Leak* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i8* noundef nonnull noalias readonly align 8 %body, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %0 = bitcast i8* %body to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = getelementptr inbounds %struct.Leak, %struct.Leak* %this, i32 0, i32 0
  store i32 %2, i32* %3, align 4, !tbaa !9
  %4 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %body, i8** %4, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @churn() #2 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !13, !noalias !14, !tbaa !20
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
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.1 to i8*), i8* %7)
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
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
  %24 = load i64, i64* %23, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %25 = trunc i64 %24 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %25
}

define internal noundef nonnull align 8 i8* @pick(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %5 = phi i8* [ %4, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.false ]
  ret i8* %5
}

define internal noundef nonnull align 8 i8* @hField(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %q.addr = alloca %struct.Say*, align 8
  %Say.obj = alloca %struct.Say, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @Say.constructor(%struct.Say* %Say.obj, i8* %5)
  store %struct.Say* %Say.obj, %struct.Say** %q.addr, align 8
  %6 = load %struct.Say*, %struct.Say** %q.addr, align 8
  %7 = getelementptr inbounds %struct.Say, %struct.Say* %6, i32 0, i32 0
  %8 = load i8*, i8** %7, align 8, !tbaa !6
  ret i8* %8
}

define internal noundef nonnull align 8 i8* @hGive(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %q.addr = alloca %struct.Say*, align 8
  %Say.obj = alloca %struct.Say, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = xor i1 %1, true
  %3 = call i1 @llvm.expect.i1(i1 %2, i1 false)
  br i1 %3, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  call void @Say.constructor(%struct.Say* %Say.obj, i8* %5)
  store %struct.Say* %Say.obj, %struct.Say** %q.addr, align 8
  %6 = load %struct.Say*, %struct.Say** %q.addr, align 8
  %7 = call i8* @Say.give(%struct.Say* %6)
  ret i8* %7
}

define internal void @hSave(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %q.addr = alloca %struct.Say*, align 8
  %Say.obj = alloca %struct.Say, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  call void @Say.constructor(%struct.Say* %Say.obj, i8* %4)
  store %struct.Say* %Say.obj, %struct.Say** %q.addr, align 8
  %5 = load %struct.Say*, %struct.Say** %q.addr, align 8
  call void @Say.save(%struct.Say* %5, %struct.Kept* %k)
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 i8* @hLeak(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %q.addr = alloca %struct.Leak*, align 8
  %Leak.obj = alloca %struct.Leak, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  call void @Leak.constructor(%struct.Leak* %Leak.obj, i8* %4, %struct.Kept* %k)
  store %struct.Leak* %Leak.obj, %struct.Leak** %q.addr, align 8
  %5 = load %struct.Leak*, %struct.Leak** %q.addr, align 8
  %6 = getelementptr inbounds %struct.Leak, %struct.Leak* %5, i32 0, i32 0
  %7 = load i32, i32* %6, align 4, !tbaa !9
  %8 = call i8* @nish_str_from_i32(i32 %7)
  ret i8* %8

if.end:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)
}

define internal void @hArray(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #0 {
entry:
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %part.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %4 = load i1, i1* %3, align 1
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 true)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !13, !noalias !14, !tbaa !19
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %6, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %19 = trunc i64 %18 to i32
  br label %if.end

if.end:
  %20 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %21 = load i64, i64* %forof.idx, align 8
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %23 = load i64, i64* %22, align 8, !alias.scope !13, !noalias !14, !tbaa !18
  %24 = icmp ult i64 %21, %23
  br i1 %24, label %forof.body, label %forof.end

forof.body:
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %26 = load i8*, i8** %25, align 8, !alias.scope !13, !noalias !14, !tbaa !20
  %27 = bitcast i8* %26 to i8**
  %28 = getelementptr inbounds i8*, i8** %27, i64 %21
  %29 = load i8*, i8** %28, align 8, !alias.scope !14, !noalias !13, !tbaa !22
  store i8* %29, i8** %part.addr, align 8
  %30 = load i8*, i8** %part.addr, align 8
  %31 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %30, i8** %31, align 8, !tbaa !4
  br label %forof.inc

forof.inc:
  %32 = load i64, i64* %forof.idx, align 8
  %33 = add i64 %32, 1
  store i64 %33, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 i8* @hLoop(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %last.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %text.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %last.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, 2
  br i1 %1, label %for.body, label %for.end

for.body:
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %text.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = call i1 @llvm.expect.i1(i1 %3, i1 true)
  br i1 %4, label %if.then, label %if.end

if.then:
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %6 = load i8*, i8** %5, align 8
  store i8* %6, i8** %text.addr, align 8
  br label %if.end

if.end:
  %7 = load i8*, i8** %text.addr, align 8
  store i8* %7, i8** %last.addr, align 8
  br label %for.inc

for.inc:
  %8 = load i32, i32* %i.addr, align 4
  %9 = add nsw i32 %8, 1
  store i32 %9, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %10 = load i8*, i8** %last.addr, align 8
  ret i8* %10
}

define internal noundef nonnull align 8 i8* @hMaybe(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #1 {
entry:
  %text.addr = alloca i8*, align 8
  store i8* null, i8** %text.addr, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  %2 = call i1 @llvm.expect.i1(i1 %1, i1 true)
  br i1 %2, label %if.then, label %if.end

if.then:
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %r, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  store i8* %4, i8** %text.addr, align 8
  br label %if.end

if.end:
  %5 = load i8*, i8** %text.addr, align 8
  %6 = icmp eq i8* %5, null
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %7 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %8 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %7, %cond.false ]
  ret i8* %8
}

define internal noundef nonnull align 8 i8* @hAgain(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r, i32 noundef %n) #3 {
entry:
  %text.addr = alloca i8*, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %text.addr, align 8
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = sub nsw i32 %n, 1
  %2 = call i8* @hAgain(%struct.nish_result.str.i32* %r, i32 %1)
  store i8* %2, i8** %text.addr, align 8
  br label %if.end

if.else:
  %3 = call i8* @pick(%struct.nish_result.str.i32* %r)
  store i8* %3, i8** %text.addr, align 8
  br label %if.end

if.end:
  %4 = load i8*, i8** %text.addr, align 8
  ret i8* %4
}

define internal void @hSwap(%struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %a, %struct.nish_result.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %b, i32 noundef %n, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #2 {
entry:
  %0 = icmp sgt i32 %n, 0
  br i1 %0, label %if.then, label %if.else

if.then:
  %1 = sub nsw i32 %n, 1
  call void @hSwap(%struct.nish_result.str.i32* %b, %struct.nish_result.str.i32* %a, i32 %1, %struct.Kept* %k)
  br label %if.end

if.else:
  %2 = call i8* @pick(%struct.nish_result.str.i32* %a)
  %3 = getelementptr inbounds %struct.Kept, %struct.Kept* %k, i32 0, i32 0
  store i8* %2, i8** %3, align 8, !tbaa !4
  br label %if.end

if.end:
  ret void
}

define internal noundef nonnull align 8 i8* @field(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %text.addr = alloca i8*, align 8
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
  %8 = call i8* @hField(%struct.nish_result.str.i32* %3)
  store i8* %8, i8** %text.addr, align 8
  %9 = bitcast i8* %path to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define internal noundef nonnull align 8 i8* @give(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %text.addr = alloca i8*, align 8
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
  %8 = call i8* @hGive(%struct.nish_result.str.i32* %3)
  store i8* %8, i8** %text.addr, align 8
  %9 = bitcast i8* %path to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define internal void @save(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #2 {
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
  call void @hSave(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret void
}

define internal noundef nonnull align 8 i8* @leak(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #2 {
entry:
  %size.addr = alloca i8*, align 8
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
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @hLeak(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  store i8* %10, i8** %size.addr, align 8
  %11 = bitcast i8* %path to i64*
  %12 = load i64, i64* %11, align 8
  %13 = trunc i64 %12 to i32
  %14 = icmp eq i32 %13, 0
  br i1 %14, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %15 = load i8*, i8** %size.addr, align 8
  br label %cond.end

cond.end:
  %16 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define internal void @array(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #2 {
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
  call void @hArray(%struct.nish_result.str.i32* %3, %struct.Kept* %k)
  ret void
}

define internal noundef nonnull align 8 i8* @loop(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %text.addr = alloca i8*, align 8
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
  %8 = call i8* @hLoop(%struct.nish_result.str.i32* %3)
  store i8* %8, i8** %text.addr, align 8
  %9 = bitcast i8* %path to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define internal noundef nonnull align 8 i8* @maybe(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %text.addr = alloca i8*, align 8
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
  %8 = call i8* @hMaybe(%struct.nish_result.str.i32* %3)
  store i8* %8, i8** %text.addr, align 8
  %9 = bitcast i8* %path to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define internal noundef nonnull align 8 i8* @again(i8* noundef nonnull noalias readonly align 8 nocapture %path) #2 {
entry:
  %text.addr = alloca i8*, align 8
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
  %8 = call i8* @hAgain(%struct.nish_result.str.i32* %3, i32 2)
  store i8* %8, i8** %text.addr, align 8
  %9 = bitcast i8* %path to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = icmp eq i32 %11, 0
  br i1 %12, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %13 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %14 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %13, %cond.false ]
  ret i8* %14
}

define internal void @swap(i8* noundef nonnull noalias readonly align 8 nocapture %path, %struct.Kept* noundef nonnull align 8 dereferenceable(8) nocapture %k) #2 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %read.out = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 true, i1* %0, align 1
  %1 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [7 x i8] }* @.str.2 to i8*), i8** %1, align 8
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
  call void @hSwap(%struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32* %5, i32 1, %struct.Kept* %k)
  ret void
}

define internal void @show(i8* noundef nonnull noalias readonly align 8 nocapture %label, i8* noundef nonnull noalias readonly align 8 nocapture %text) #2 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @churn()
  %1 = call i8* @nish_str_concat(i8* %label, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %2 = call i8* @nish_str_concat(i8* %1, i8* %text)
  call void @nish_print(i8* %2)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define void @nish_main() #2 {
entry:
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %k.addr = alloca %struct.Kept*, align 8
  %Kept.obj = alloca %struct.Kept, align 8
  %size.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [34 x i8] }* @.str.4 to i8*), i8** %path.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %path.addr, align 8
  %8 = call i32 @nish_write_file(i8* %7, i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*)
  call void @nish_print(i8* %15)
  call void @Kept.constructor(%struct.Kept* %Kept.obj)
  store %struct.Kept* %Kept.obj, %struct.Kept** %k.addr, align 8
  %16 = load i8*, i8** %path.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @field(i8* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.9 to i8*), i8* %19)
  %20 = load i8*, i8** %path.addr, align 8
  %21 = call i8* @give(i8* %20)
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.10 to i8*), i8* %21)
  %22 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %23 = getelementptr inbounds %struct.Kept, %struct.Kept* %22, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %23, align 8, !tbaa !4
  %24 = load i8*, i8** %path.addr, align 8
  %25 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  call void @save(i8* %24, %struct.Kept* %25)
  %26 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %27 = getelementptr inbounds %struct.Kept, %struct.Kept* %26, i32 0, i32 0
  %28 = load i8*, i8** %27, align 8, !tbaa !4
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.11 to i8*), i8* %28)
  %29 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %30 = getelementptr inbounds %struct.Kept, %struct.Kept* %29, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %30, align 8, !tbaa !4
  %31 = load i8*, i8** %path.addr, align 8
  %32 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %33 = call i8* @leak(i8* %31, %struct.Kept* %32)
  store i8* %33, i8** %size.addr, align 8
  %34 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %35 = getelementptr inbounds %struct.Kept, %struct.Kept* %34, i32 0, i32 0
  %36 = load i8*, i8** %35, align 8, !tbaa !4
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.12 to i8*), i8* %36)
  %37 = load i8*, i8** %size.addr, align 8
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.13 to i8*), i8* %37)
  %38 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %39 = getelementptr inbounds %struct.Kept, %struct.Kept* %38, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %39, align 8, !tbaa !4
  %40 = load i8*, i8** %path.addr, align 8
  %41 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  call void @array(i8* %40, %struct.Kept* %41)
  %42 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %43 = getelementptr inbounds %struct.Kept, %struct.Kept* %42, i32 0, i32 0
  %44 = load i8*, i8** %43, align 8, !tbaa !4
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.14 to i8*), i8* %44)
  %45 = load i8*, i8** %path.addr, align 8
  %46 = call i64 @nish_arena_mark()
  %47 = call i8* @loop(i8* %45)
  %48 = call i8* @nish_arena_keep(i64 %46, i8* %47)
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.15 to i8*), i8* %48)
  %49 = load i8*, i8** %path.addr, align 8
  %50 = call i64 @nish_arena_mark()
  %51 = call i8* @maybe(i8* %49)
  %52 = call i8* @nish_arena_keep(i64 %50, i8* %51)
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.16 to i8*), i8* %52)
  %53 = load i8*, i8** %path.addr, align 8
  %54 = call i64 @nish_arena_mark()
  %55 = call i8* @again(i8* %53)
  %56 = call i8* @nish_arena_keep(i64 %54, i8* %55)
  call void @show(i8* bitcast ({ i64, [6 x i8] }* @.str.17 to i8*), i8* %56)
  %57 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %58 = getelementptr inbounds %struct.Kept, %struct.Kept* %57, i32 0, i32 0
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %58, align 8, !tbaa !4
  %59 = load i8*, i8** %path.addr, align 8
  %60 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  call void @swap(i8* %59, %struct.Kept* %60)
  %61 = load %struct.Kept*, %struct.Kept** %k.addr, align 8
  %62 = getelementptr inbounds %struct.Kept, %struct.Kept* %61, i32 0, i32 0
  %63 = load i8*, i8** %62, align 8, !tbaa !4
  call void @show(i8* bitcast ({ i64, [5 x i8] }* @.str.18 to i8*), i8* %63)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind readonly "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!23, !24, !25, !26, !27}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Kept", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"Say", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"i32", !1, i64 0}
!8 = !{!"Leak", !7, i64 0}
!9 = !{!8, !7, i64 0}
!10 = !{!"nish array"}
!11 = !{!"header", !10}
!12 = !{!"elements", !10}
!13 = !{!11}
!14 = !{!12}
!15 = !{!"header i64", !1, i64 0}
!16 = !{!"header ptr", !1, i64 0}
!17 = !{!"array header", !15, i64 0, !15, i64 8, !16, i64 16}
!18 = !{!17, !15, i64 0}
!19 = !{!17, !15, i64 8}
!20 = !{!17, !16, i64 16}
!21 = !{!"element ptr", !1, i64 0}
!22 = !{!21, !21, i64 0}
!23 = !{i32 8, !"cf-protection-branch", i32 1}
!24 = !{i32 8, !"cf-protection-return", i32 1}
!25 = !{i32 8, !"branch-target-enforcement", i32 1}
!26 = !{i32 8, !"sign-return-address", i32 1}
!27 = !{i32 4, !"probe-stack", !"inline-asm"}
