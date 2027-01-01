%struct.Ops = type { i32, i32 }
%struct.Box = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"text made of \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"!\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [38 x i8] } { i64 37, [38 x i8] c"build/mem_result_payload_fn_value.txt\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"param result \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"param text \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"field result \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"field text \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"store result \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"store text \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #1
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define internal noundef i32 @churn() #1 {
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
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.0 to i8*), i8* %7)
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

define internal { i1, i8*, i64 } @readIt(i8* noundef nonnull noalias readonly align 8 nocapture %p) #1 {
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
  ret { i1, i8*, i64 } %17
}

define internal noundef nonnull align 8 i8* @textOf(i8* noundef nonnull noalias readonly align 8 nocapture %p) #1 {
entry:
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*), i8* %p)
  ret i8* %0
}

define internal noundef nonnull align 8 i8* @fieldResult(i8* noundef nonnull noalias readonly align 8 %p, %struct.Ops* noundef nonnull readonly align 4 dereferenceable(8) nocapture %o) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %t.addr = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = getelementptr inbounds %struct.Ops, %struct.Ops* %o, i32 0, i32 0
  %2 = load i32, i32* %1, align 4
  %3 = call { i1, i8*, i64 } @$ref.0.fr1.str.res.str.i32.0(i32 %2, i8* %p)
  %4 = extractvalue { i1, i8*, i64 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i8*, i64 } %3, 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %6, i8** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %3, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  br i1 %12, label %res.ok, label %res.alt

res.ok:
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %15 = phi i8* [ %14, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %res.alt ]
  store i8* %15, i8** %t.addr, align 8
  %16 = load i8*, i8** %key.addr, align 8
  %17 = bitcast i8* %16 to i64*
  %18 = load i64, i64* %17, align 8
  %19 = trunc i64 %18 to i32
  %20 = icmp eq i32 %19, 0
  br i1 %20, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %21 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %22 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ %21, %cond.false ]
  ret i8* %22
}

define internal noundef nonnull align 8 i8* @fieldText(i8* noundef nonnull noalias readonly align 8 %p, %struct.Ops* noundef nonnull readonly align 4 dereferenceable(8) nocapture %o) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %t.addr = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = getelementptr inbounds %struct.Ops, %struct.Ops* %o, i32 0, i32 1
  %2 = load i32, i32* %1, align 4
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @$ref.0.fr1.str.str.1(i32 %2, i8* %p)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  store i8* %5, i8** %t.addr, align 8
  %6 = load i8*, i8** %key.addr, align 8
  %7 = bitcast i8* %6 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = trunc i64 %8 to i32
  %10 = icmp eq i32 %9, 0
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %11 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %12 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ %11, %cond.false ]
  ret i8* %12
}

define internal noundef i32 @storeResult(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, i8* noundef nonnull noalias readonly align 8 %p, %struct.Ops* noundef nonnull readonly align 4 dereferenceable(8) nocapture %o) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = getelementptr inbounds %struct.Ops, %struct.Ops* %o, i32 0, i32 0
  %2 = load i32, i32* %1, align 4
  %3 = call { i1, i8*, i64 } @$ref.0.fr1.str.res.str.i32.0(i32 %2, i8* %p)
  %4 = extractvalue { i1, i8*, i64 } %3, 0
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = extractvalue { i1, i8*, i64 } %3, 1
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %6, i8** %7, align 8
  %8 = extractvalue { i1, i8*, i64 } %3, 2
  %9 = trunc i64 %8 to i32
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %9, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  br i1 %12, label %res.ok, label %res.alt

res.ok:
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %15 = phi i8* [ %14, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %res.alt ]
  %16 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store i8* %15, i8** %16, align 8, !tbaa !4
  %17 = load i8*, i8** %key.addr, align 8
  %18 = bitcast i8* %17 to i64*
  %19 = load i64, i64* %18, align 8
  %20 = trunc i64 %19 to i32
  ret i32 %20
}

define internal noundef i32 @storeText(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %b, i8* noundef nonnull noalias readonly align 8 %p, %struct.Ops* noundef nonnull readonly align 4 dereferenceable(8) nocapture %o) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = getelementptr inbounds %struct.Ops, %struct.Ops* %o, i32 0, i32 1
  %2 = load i32, i32* %1, align 4
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @$ref.0.fr1.str.str.1(i32 %2, i8* %p)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  %6 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  store i8* %5, i8** %6, align 8, !tbaa !4
  %7 = load i8*, i8** %key.addr, align 8
  %8 = bitcast i8* %7 to i64*
  %9 = load i64, i64* %8, align 8
  %10 = trunc i64 %9 to i32
  ret i32 %10
}

define void @nish_main() #1 {
entry:
  %p.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %ops.addr = alloca %struct.Ops*, align 8
  %Ops.obj = alloca %struct.Ops, align 8
  %box.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %a.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %c.addr = alloca i8*, align 8
  %d.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [38 x i8] }* @.str.4 to i8*), i8** %p.addr, align 8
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
  %16 = getelementptr inbounds %struct.Ops, %struct.Ops* %Ops.obj, i32 0, i32 0
  store i32 1, i32* %16, align 4
  %17 = getelementptr inbounds %struct.Ops, %struct.Ops* %Ops.obj, i32 0, i32 1
  store i32 1, i32* %17, align 4
  store %struct.Ops* %Ops.obj, %struct.Ops** %ops.addr, align 8
  call void @Box.constructor(%struct.Box* %Box.obj, i8* bitcast ({ i64, [1 x i8] }* @.str.3 to i8*))
  store %struct.Box* %Box.obj, %struct.Box** %box.addr, align 8
  %18 = load i8*, i8** %p.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @paramResult$fn.6.readIt(i8* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  store i8* %21, i8** %a.addr, align 8
  %22 = call i32 @churn()
  %23 = load i8*, i8** %a.addr, align 8
  %24 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.9 to i8*), i8* %23)
  call void @nish_print(i8* %24)
  %25 = load i8*, i8** %p.addr, align 8
  %26 = call i64 @nish_arena_mark()
  %27 = call i8* @paramText$fn.6.textOf(i8* %25)
  %28 = call i8* @nish_arena_keep(i64 %26, i8* %27)
  store i8* %28, i8** %b.addr, align 8
  %29 = call i32 @churn()
  %30 = load i8*, i8** %b.addr, align 8
  %31 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8* %30)
  call void @nish_print(i8* %31)
  %32 = load i8*, i8** %p.addr, align 8
  %33 = load %struct.Ops*, %struct.Ops** %ops.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @fieldResult(i8* %32, %struct.Ops* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  store i8* %36, i8** %c.addr, align 8
  %37 = call i32 @churn()
  %38 = load i8*, i8** %c.addr, align 8
  %39 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.11 to i8*), i8* %38)
  call void @nish_print(i8* %39)
  %40 = load i8*, i8** %p.addr, align 8
  %41 = load %struct.Ops*, %struct.Ops** %ops.addr, align 8
  %42 = call i64 @nish_arena_mark()
  %43 = call i8* @fieldText(i8* %40, %struct.Ops* %41)
  %44 = call i8* @nish_arena_keep(i64 %42, i8* %43)
  store i8* %44, i8** %d.addr, align 8
  %45 = call i32 @churn()
  %46 = load i8*, i8** %d.addr, align 8
  %47 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.12 to i8*), i8* %46)
  call void @nish_print(i8* %47)
  %48 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %49 = load i8*, i8** %p.addr, align 8
  %50 = load %struct.Ops*, %struct.Ops** %ops.addr, align 8
  %51 = call i32 @storeResult(%struct.Box* %48, i8* %49, %struct.Ops* %50)
  %52 = call i32 @churn()
  %53 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %54 = getelementptr inbounds %struct.Box, %struct.Box* %53, i32 0, i32 0
  %55 = load i8*, i8** %54, align 8, !tbaa !4
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [14 x i8] }* @.str.13 to i8*), i8* %55)
  call void @nish_print(i8* %56)
  %57 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %58 = load i8*, i8** %p.addr, align 8
  %59 = load %struct.Ops*, %struct.Ops** %ops.addr, align 8
  %60 = call i32 @storeText(%struct.Box* %57, i8* %58, %struct.Ops* %59)
  %61 = call i32 @churn()
  %62 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %63 = getelementptr inbounds %struct.Box, %struct.Box* %62, i32 0, i32 0
  %64 = load i8*, i8** %63, align 8, !tbaa !4
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.14 to i8*), i8* %64)
  call void @nish_print(i8* %65)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 i8* @paramResult$fn.6.readIt(i8* noundef nonnull noalias readonly align 8 %p) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %t.addr = alloca i8*, align 8
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = call { i1, i8*, i64 } @readIt(i8* %p)
  %2 = extractvalue { i1, i8*, i64 } %1, 0
  %3 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = extractvalue { i1, i8*, i64 } %1, 1
  %5 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %4, i8** %5, align 8
  %6 = extractvalue { i1, i8*, i64 } %1, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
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
  %13 = phi i8* [ %12, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %res.alt ]
  store i8* %13, i8** %t.addr, align 8
  %14 = load i8*, i8** %key.addr, align 8
  %15 = bitcast i8* %14 to i64*
  %16 = load i64, i64* %15, align 8
  %17 = trunc i64 %16 to i32
  %18 = icmp eq i32 %17, 0
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %19 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %20 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ %19, %cond.false ]
  ret i8* %20
}

define internal noundef nonnull align 8 i8* @paramText$fn.6.textOf(i8* noundef nonnull noalias readonly align 8 %p) #1 {
entry:
  %key.addr = alloca i8*, align 8
  %t.addr = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* %p, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*))
  store i8* %0, i8** %key.addr, align 8
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @textOf(i8* %p)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  store i8* %3, i8** %t.addr, align 8
  %4 = load i8*, i8** %key.addr, align 8
  %5 = bitcast i8* %4 to i64*
  %6 = load i64, i64* %5, align 8
  %7 = trunc i64 %6 to i32
  %8 = icmp eq i32 %7, 0
  br i1 %8, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %9 = load i8*, i8** %t.addr, align 8
  br label %cond.end

cond.end:
  %10 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.3 to i8*), %cond.true ], [ %9, %cond.false ]
  ret i8* %10
}

define internal { i1, i8*, i64 } @$ref.0.fr1.str.res.str.i32.0(i32 noundef %$t, i8* noundef nonnull noalias readonly align 8 %$a0) #1 {
entry:
  %nish_result.str.i32.obj = alloca %struct.nish_result.str.i32, align 8
  %0 = call { i1, i8*, i64 } @readIt(i8* %$a0)
  %1 = extractvalue { i1, i8*, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i8*, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  store i8* %3, i8** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %15 = load i8*, i8** %14, align 8
  %16 = insertvalue { i1, i8*, i64 } %10, i8* %15, 1
  %17 = insertvalue { i1, i8*, i64 } %16, i64 %13, 2
  ret { i1, i8*, i64 } %17
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.str.str.1(i32 noundef %$t, i8* noundef nonnull noalias readonly align 8 %$a0) #1 {
entry:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @textOf(i8* %$a0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
