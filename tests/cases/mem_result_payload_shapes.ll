%struct.Named = type { i8*, i32 }
%struct.Box = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.$Named.i32 = type { i1, %struct.Named*, i32 }
%struct.nish_result.str.str = type { i1, i8*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"record number \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"no\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [36 x i8] } { i64 35, [36 x i8] c"build/mem_result_payload_shapes.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"field \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"recursion \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"generic \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"method stores \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"method returns \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"array \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"object \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"result \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"new result \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"alias \00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"nested \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #5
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
declare void @nish_panic_index(i64 noundef, i64 noundef) #6

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #7 {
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

define internal noundef i32 @Box.take(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %this, { i1, i8*, i64 } %r) #0 {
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
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i8* [ %10, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  %12 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i8* %11, i8** %12, align 8, !tbaa !4
  ret i32 0
}

define internal noundef nonnull align 8 i8* @Box.give(%struct.Box* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i1, i8*, i64 } %r) #1 {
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
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i8* [ %10, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  ret i8* %11
}

define internal noundef i32 @churn() #2 {
entry:
  %junk.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !15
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
  %10 = load i64, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %12 = load i64, i64* %11, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %13 = icmp eq i64 %10, %12
  br i1 %13, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 8)
  br label %push.store

push.store:
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %15 = load i8*, i8** %14, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %16 = bitcast i8* %15 to i8**
  %17 = getelementptr inbounds i8*, i8** %16, i64 %10
  store i8* %8, i8** %17, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %18 = add i64 %10, 1
  store i64 %18, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !13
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
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal { i1, i8*, i64 } @makeNamed(i32 noundef %n) #2 {
entry:
  %made.addr = alloca %struct.Named*, align 8
  %0 = icmp slt i32 %n, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = zext i32 1 to i64
  %2 = insertvalue { i1, i8*, i64 } { i1 false, i8* undef, i64 undef }, i64 %1, 2
  ret { i1, i8*, i64 } %2

if.end:
  %3 = call i8* @nish_alloc_struct(i64 16)
  %4 = bitcast i8* %3 to %struct.Named*
  %5 = call i8* @nish_str_from_i32(i32 %n)
  %6 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.2 to i8*), i8* %5)
  %7 = getelementptr inbounds %struct.Named, %struct.Named* %4, i32 0, i32 0
  store i8* %6, i8** %7, align 8
  %8 = getelementptr inbounds %struct.Named, %struct.Named* %4, i32 0, i32 1
  store i32 %n, i32* %8, align 4
  store %struct.Named* %4, %struct.Named** %made.addr, align 8
  %9 = load %struct.Named*, %struct.Named** %made.addr, align 8
  %10 = bitcast %struct.Named* %9 to i8*
  %11 = insertvalue { i1, i8*, i64 } { i1 true, i8* undef, i64 undef }, i8* %10, 1
  ret { i1, i8*, i64 } %11
}

define internal noundef nonnull align 8 i8* @nameOf({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.$Named.i32.obj = alloca %struct.nish_result.$Named.i32, align 8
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
  br i1 %11, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %12 = getelementptr inbounds %struct.nish_result.$Named.i32, %struct.nish_result.$Named.i32* %nish_result.$Named.i32.obj, i32 0, i32 1
  %13 = load %struct.Named*, %struct.Named** %12, align 8
  %14 = getelementptr inbounds %struct.Named, %struct.Named* %13, i32 0, i32 0
  %15 = load i8*, i8** %14, align 8
  br label %cond.end

cond.end:
  %16 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %15, %cond.false ]
  ret i8* %16
}

define internal noundef nonnull align 8 i8* @fieldOfPayload(i32 noundef %n) #2 {
entry:
  %t.addr = alloca i8*, align 8
  %nish_result.$Named.i32.obj = alloca %struct.nish_result.$Named.i32, align 8
  %0 = call { i1, i8*, i64 } @makeNamed(i32 %n)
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
  %20 = call i8* @nameOf({ i1, i8*, i64 } %19)
  store i8* %20, i8** %t.addr, align 8
  %21 = icmp eq i32 %n, 99
  br i1 %21, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %22 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %23 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %22, %cond.false ]
  ret i8* %23
}

define internal noundef nonnull align 8 i8* @down({ i1, i8*, i64 } %r, i32 noundef %n) #3 {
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
  %7 = icmp sle i32 %n, 0
  br i1 %7, label %if.then, label %if.end

if.then:
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i8* [ %11, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  ret i8* %12

if.end:
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %14 = load i1, i1* %13, align 1
  %15 = insertvalue { i1, i8*, i64 } undef, i1 %14, 0
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %17 = load i32, i32* %16, align 4
  %18 = zext i32 %17 to i64
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %20 = load i8*, i8** %19, align 8
  %21 = insertvalue { i1, i8*, i64 } %15, i8* %20, 1
  %22 = insertvalue { i1, i8*, i64 } %21, i64 %18, 2
  %23 = sub nsw i32 %n, 1
  %24 = call i8* @down({ i1, i8*, i64 } %22, i32 %23)
  ret i8* %24
}

define internal noundef nonnull align 8 i8* @recursion(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i8* @down({ i1, i8*, i64 } %17, i32 3)
  store i8* %18, i8** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24
}

define internal noundef nonnull align 8 i8* @generic(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i8* @pick$str({ i1, i8*, i64 } %17, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store i8* %18, i8** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24
}

define internal noundef i32 @methodStores(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i32 @Box.take(%struct.Box* %b, { i1, i8*, i64 } %17)
  ret i32 %18
}

define internal noundef nonnull align 8 i8* @methodReturns(%struct.Box* noundef nonnull readonly align 8 dereferenceable(8) nocapture %b, i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i8* @Box.give(%struct.Box* %b, { i1, i8*, i64 } %17)
  store i8* %18, i8** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @inArray({ i1, i8*, i64 } %r) #0 {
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
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i8* [ %10, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 1, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = call i8* @nish_alloc_struct(i64 8)
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %18 = bitcast i8* %16 to i8**
  %19 = getelementptr inbounds i8*, i8** %18, i64 0
  store i8* %11, i8** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret %struct.nish_array* %13
}

define internal noundef nonnull align 8 i8* @arrayLiteral(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca %struct.nish_array*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call %struct.nish_array* @inArray({ i1, i8*, i64 } %17)
  store %struct.nish_array* %18, %struct.nish_array** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load %struct.nish_array*, %struct.nish_array** %t.addr, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %29 = bitcast i8* %28 to i8**
  %30 = getelementptr inbounds i8*, i8** %29, i64 0
  %31 = load i8*, i8** %30, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  br label %cond.end

cond.end:
  %32 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %31, %bounds.ok ]
  ret i8* %32
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Named* @inObject({ i1, i8*, i64 } %r) #0 {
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
  %7 = call i8* @nish_alloc_struct(i64 16)
  %8 = bitcast i8* %7 to %struct.Named*
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  br i1 %10, label %res.ok, label %res.alt

res.ok:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %13 = phi i8* [ %12, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  %14 = getelementptr inbounds %struct.Named, %struct.Named* %8, i32 0, i32 0
  store i8* %13, i8** %14, align 8
  %15 = getelementptr inbounds %struct.Named, %struct.Named* %8, i32 0, i32 1
  store i32 1, i32* %15, align 4
  ret %struct.Named* %8
}

define internal noundef nonnull align 8 i8* @objectLiteral(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca %struct.Named*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call %struct.Named* @inObject({ i1, i8*, i64 } %17)
  store %struct.Named* %18, %struct.Named** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load %struct.Named*, %struct.Named** %t.addr, align 8
  %24 = getelementptr inbounds %struct.Named, %struct.Named* %23, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8
  br label %cond.end

cond.end:
  %26 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %25, %cond.false ]
  ret i8* %26
}

define internal { i1, i8*, i64 } @same({ i1, i8*, i64 } %r) #4 {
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

define internal noundef nonnull align 8 i8* @theResultItself(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call { i1, i8*, i64 } @same({ i1, i8*, i64 } %17)
  %19 = extractvalue { i1, i8*, i64 } %18, 0
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = extractvalue { i1, i8*, i64 } %18, 1
  %22 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %21, i8** %22, align 8
  %23 = extractvalue { i1, i8*, i64 } %18, 2
  %24 = trunc i64 %23 to i32
  %25 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %24, i32* %25, align 4
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %t.addr, align 8
  %26 = bitcast i8* %p to i64*
  %27 = load i64, i64* %26, align 8
  %28 = trunc i64 %27 to i32
  %29 = icmp eq i32 %28, 0
  br i1 %29, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %30 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %t.addr, align 8
  %31 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  br i1 %32, label %res.ok, label %res.alt

res.ok:
  %33 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %30, i32 0, i32 1
  %34 = load i8*, i8** %33, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %35 = phi i8* [ %34, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  br label %cond.end

cond.end:
  %36 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %35, %res.end ]
  ret i8* %36
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.str.str* @rewrap({ i1, i8*, i64 } %r) #0 {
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
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = bitcast i8* %11 to %struct.nish_result.str.str*
  %13 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %12, i32 0, i32 0
  store i1 false, i1* %13, align 1
  %14 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %12, i32 0, i32 2
  store i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*), i8** %14, align 8
  ret %struct.nish_result.str.str* %12

if.end:
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_result.str.str*
  %19 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %18, i32 0, i32 0
  store i1 true, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %18, i32 0, i32 1
  store i8* %16, i8** %20, align 8
  ret %struct.nish_result.str.str* %18
}

define internal noundef nonnull align 8 i8* @newResult(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca %struct.nish_result.str.str*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call %struct.nish_result.str.str* @rewrap({ i1, i8*, i64 } %17)
  store %struct.nish_result.str.str* %18, %struct.nish_result.str.str** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load %struct.nish_result.str.str*, %struct.nish_result.str.str** %t.addr, align 8
  %24 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %23, i32 0, i32 0
  %25 = load i1, i1* %24, align 1
  br i1 %25, label %res.ok, label %res.alt

res.ok:
  %26 = getelementptr inbounds %struct.nish_result.str.str, %struct.nish_result.str.str* %23, i32 0, i32 1
  %27 = load i8*, i8** %26, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %28 = phi i8* [ %27, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  br label %cond.end

cond.end:
  %29 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %28, %res.end ]
  ret i8* %29
}

define internal noundef nonnull align 8 i8* @aliased({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %q.addr = alloca %struct.nish_result.str.i32*, align 8
  %s.addr = alloca i8*, align 8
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
  store %struct.nish_result.str.i32* %nish_result.str.i32.obj, %struct.nish_result.str.i32** %q.addr, align 8
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %s.addr, align 8
  %7 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %q.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %7, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %if.then, label %if.end

if.then:
  %11 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %q.addr, align 8
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %11, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  store i8* %13, i8** %s.addr, align 8
  br label %if.end

if.end:
  %14 = load i8*, i8** %s.addr, align 8
  ret i8* %14
}

define internal noundef nonnull align 8 i8* @alias(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %held.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %t.addr = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  store %struct.nish_result.str.i32* %3, %struct.nish_result.str.i32** %held.addr, align 8
  %8 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %held.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i8*, i64 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %8, i32 0, i32 1
  %16 = load i8*, i8** %15, align 8
  %17 = insertvalue { i1, i8*, i64 } %11, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %14, 2
  %19 = call i8* @aliased({ i1, i8*, i64 } %18)
  store i8* %19, i8** %t.addr, align 8
  %20 = bitcast i8* %p to i64*
  %21 = load i64, i64* %20, align 8
  %22 = trunc i64 %21 to i32
  %23 = icmp eq i32 %22, 0
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %24 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %25 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %24, %cond.false ]
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @nested({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %inner.addr = alloca i32, align 4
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
  store i32 1, i32* %inner.addr, align 4
  %7 = load i32, i32* %inner.addr, align 4
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  br i1 %9, label %res.ok, label %res.alt

res.ok:
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %11 = load i8*, i8** %10, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %12 = phi i8* [ %11, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %res.alt ]
  %13 = call i8* @$ref.0.fr1.str.str.0(i32 %7, i8* %12)
  ret i8* %13
}

define internal noundef nonnull align 8 i8* @nestedArrow(i8* noundef nonnull noalias readonly align 8 nocapture %p) #2 {
entry:
  %t.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i32 @nish_read_file(i8* %p, i8** %read.out)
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  %18 = call i8* @nested({ i1, i8*, i64 } %17)
  store i8* %18, i8** %t.addr, align 8
  %19 = bitcast i8* %p to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24
}

define void @nish_main() #2 {
entry:
  %p.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %box.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %a.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %c.addr = alloca i8*, align 8
  %d.addr = alloca i8*, align 8
  %e.addr = alloca i8*, align 8
  %f.addr = alloca i8*, align 8
  %g.addr = alloca i8*, align 8
  %h.addr = alloca i8*, align 8
  %i.addr = alloca i8*, align 8
  %j.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [36 x i8] }* @.str.4 to i8*), i8** %p.addr, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  %7 = load i8*, i8** %p.addr, align 8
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
  call void @Box.constructor(%struct.Box* %Box.obj, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Box* %Box.obj, %struct.Box** %box.addr, align 8
  %16 = call i8* @fieldOfPayload(i32 7)
  store i8* %16, i8** %a.addr, align 8
  %17 = call i32 @churn()
  %18 = load i8*, i8** %a.addr, align 8
  %19 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), i8* %18)
  call void @nish_print(i8* %19)
  %20 = load i8*, i8** %p.addr, align 8
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @recursion(i8* %20)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  store i8* %23, i8** %b.addr, align 8
  %24 = call i32 @churn()
  %25 = load i8*, i8** %b.addr, align 8
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.10 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  %27 = load i8*, i8** %p.addr, align 8
  %28 = call i64 @nish_arena_mark()
  %29 = call i8* @generic(i8* %27)
  %30 = call i8* @nish_arena_keep(i64 %28, i8* %29)
  store i8* %30, i8** %c.addr, align 8
  %31 = call i32 @churn()
  %32 = load i8*, i8** %c.addr, align 8
  %33 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*), i8* %32)
  call void @nish_print(i8* %33)
  %34 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %35 = load i8*, i8** %p.addr, align 8
  %36 = call i32 @methodStores(%struct.Box* %34, i8* %35)
  %37 = call i32 @churn()
  %38 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %39 = getelementptr inbounds %struct.Box, %struct.Box* %38, i32 0, i32 0
  %40 = load i8*, i8** %39, align 8, !tbaa !4
  %41 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), i8* %40)
  call void @nish_print(i8* %41)
  %42 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %43 = load i8*, i8** %p.addr, align 8
  %44 = call i64 @nish_arena_mark()
  %45 = call i8* @methodReturns(%struct.Box* %42, i8* %43)
  %46 = call i8* @nish_arena_keep(i64 %44, i8* %45)
  store i8* %46, i8** %d.addr, align 8
  %47 = call i32 @churn()
  %48 = load i8*, i8** %d.addr, align 8
  %49 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.13 to i8*), i8* %48)
  call void @nish_print(i8* %49)
  %50 = load i8*, i8** %p.addr, align 8
  %51 = call i8* @arrayLiteral(i8* %50)
  store i8* %51, i8** %e.addr, align 8
  %52 = call i32 @churn()
  %53 = load i8*, i8** %e.addr, align 8
  %54 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.14 to i8*), i8* %53)
  call void @nish_print(i8* %54)
  %55 = load i8*, i8** %p.addr, align 8
  %56 = call i8* @objectLiteral(i8* %55)
  store i8* %56, i8** %f.addr, align 8
  %57 = call i32 @churn()
  %58 = load i8*, i8** %f.addr, align 8
  %59 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.15 to i8*), i8* %58)
  call void @nish_print(i8* %59)
  %60 = load i8*, i8** %p.addr, align 8
  %61 = call i64 @nish_arena_mark()
  %62 = call i8* @theResultItself(i8* %60)
  %63 = call i8* @nish_arena_keep(i64 %61, i8* %62)
  store i8* %63, i8** %g.addr, align 8
  %64 = call i32 @churn()
  %65 = load i8*, i8** %g.addr, align 8
  %66 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.16 to i8*), i8* %65)
  call void @nish_print(i8* %66)
  %67 = load i8*, i8** %p.addr, align 8
  %68 = call i8* @newResult(i8* %67)
  store i8* %68, i8** %h.addr, align 8
  %69 = call i32 @churn()
  %70 = load i8*, i8** %h.addr, align 8
  %71 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.17 to i8*), i8* %70)
  call void @nish_print(i8* %71)
  %72 = load i8*, i8** %p.addr, align 8
  %73 = call i8* @alias(i8* %72)
  store i8* %73, i8** %i.addr, align 8
  %74 = call i32 @churn()
  %75 = load i8*, i8** %i.addr, align 8
  %76 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.18 to i8*), i8* %75)
  call void @nish_print(i8* %76)
  %77 = load i8*, i8** %p.addr, align 8
  %78 = call i8* @nestedArrow(i8* %77)
  store i8* %78, i8** %j.addr, align 8
  %79 = call i32 @churn()
  %80 = load i8*, i8** %j.addr, align 8
  %81 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.19 to i8*), i8* %80)
  call void @nish_print(i8* %81)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 i8* @nested$arrow0(i8* noundef nonnull noalias readonly align 8 %k) #4 {
entry:
  ret i8* %k
}

define internal noundef nonnull align 8 i8* @pick$str({ i1, i8*, i64 } %r, i8* noundef nonnull noalias readonly align 8 %d) #1 {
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
  br i1 %8, label %res.ok, label %res.alt

res.ok:
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %10 = load i8*, i8** %9, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %11 = phi i8* [ %10, %res.ok ], [ %d, %res.alt ]
  ret i8* %11
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.str.str.0(i32 noundef %$t, i8* noundef nonnull noalias readonly align 8 %$a0) #4 {
entry:
  %0 = call i8* @nested$arrow0(i8* %$a0)
  ret i8* %0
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
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #6 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #7 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Box", !2, i64 0}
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
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
