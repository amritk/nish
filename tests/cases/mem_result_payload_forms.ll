%struct.Box = type { i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_result.i32.str = type { i1, i32, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"no file at \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"overwrite the rewound arena \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"build/mem_result_payload_forms\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"/only_entry\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"the payload of the file\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"stored \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"pushed \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"build/no_such_file\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"erred \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"first \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"last \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"named \00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"throughTwo \00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"boxed \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"viaValue \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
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
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #4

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

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i8* %s, i8** %0, align 8, !tbaa !4
  ret void
}

define internal noundef i32 @storeValue(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, { i1, i8*, i64 } %r) #0 {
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
  ret i32 1

if.end:
  %11 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %nish_result.str.i32.obj, i32 0, i32 1
  %12 = load i8*, i8** %11, align 8
  %13 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  store i8* %12, i8** %13, align 8, !tbaa !4
  ret i32 0
}

define internal noundef i32 @stored(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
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
  %18 = call i32 @storeValue(%struct.Box* %box, { i1, i8*, i64 } %17)
  ret i32 %18
}

define internal noundef i32 @pushValue(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, { i1, i8*, i64 } %r) #0 {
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
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 1
  %15 = load i64, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %16 = icmp eq i64 %13, %15
  br i1 %16, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %out, i64 8)
  br label %push.store

push.store:
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 2
  %18 = load i8*, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %19 = bitcast i8* %18 to i8**
  %20 = getelementptr inbounds i8*, i8** %19, i64 %13
  store i8* %11, i8** %20, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %21 = add i64 %13, 1
  store i64 %21, i64* %12, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %22 = trunc i64 %21 to i32
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %out, i64 0, i32 0
  %24 = load i64, i64* %23, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %25 = trunc i64 %24 to i32
  ret i32 %25
}

define internal noundef i32 @pushed(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %out, i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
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
  %18 = call i32 @pushValue(%struct.nish_array* %out, { i1, i8*, i64 } %17)
  ret i32 %18
}

define internal { i1, i64, i8* } @describe(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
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
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.1 to i8*), i8* %path)
  %13 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %12, 2
  ret { i1, i64, i8* } %13

if.end:
  %14 = zext i32 1 to i64
  %15 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %14, 1
  ret { i1, i64, i8* } %15
}

define internal noundef i32 @storeError(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, { i1, i64, i8* } %r) #0 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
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
  ret i32 1

if.end:
  %10 = getelementptr inbounds %struct.nish_result.i32.str, %struct.nish_result.i32.str* %nish_result.i32.str.obj, i32 0, i32 2
  %11 = load i8*, i8** %10, align 8
  %12 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  store i8* %11, i8** %12, align 8, !tbaa !4
  ret i32 0
}

define internal noundef i32 @erred(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, i8* noundef nonnull noalias readonly align 8 %path) #1 {
entry:
  %nish_result.i32.str.obj = alloca %struct.nish_result.i32.str, align 8
  %0 = call { i1, i64, i8* } @describe(i8* %path)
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
  %18 = call i32 @storeError(%struct.Box* %box, { i1, i64, i8* } %17)
  ret i32 %18
}

define internal noundef nonnull align 8 i8* @firstName({ i1, i8*, i64 } %r) #1 {
entry:
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %lor.end, label %lor.rhs

lor.rhs:
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %16 = trunc i64 %15 to i32
  %17 = icmp eq i32 %16, 0
  br label %lor.end

lor.end:
  %18 = phi i1 [ true, %entry ], [ %17, %lor.rhs ]
  br i1 %18, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*)

if.end:
  %19 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  %20 = load %struct.nish_array*, %struct.nish_array** %19, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %23 = icmp ult i64 0, %22
  br i1 %23, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %22)
  unreachable

bounds.ok:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %26 = bitcast i8* %25 to i8**
  %27 = getelementptr inbounds i8*, i8** %26, i64 0
  %28 = load i8*, i8** %27, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  ret i8* %28
}

define internal noundef nonnull align 8 i8* @first(i8* noundef nonnull noalias readonly align 8 nocapture %dir) #1 {
entry:
  %name.addr = alloca i8*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %dir, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = bitcast %struct.nish_array* %15 to i8*
  %17 = insertvalue { i1, i8*, i64 } %10, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %13, 2
  %19 = call i8* @firstName({ i1, i8*, i64 } %18)
  store i8* %19, i8** %name.addr, align 8
  %20 = bitcast i8* %dir to i64*
  %21 = load i64, i64* %20, align 8
  %22 = trunc i64 %21 to i32
  %23 = icmp eq i32 %22, 0
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %24 = load i8*, i8** %name.addr, align 8
  br label %cond.end

cond.end:
  %25 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %24, %cond.false ]
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @lastName({ i1, i8*, i64 } %r) #2 {
entry:
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %last.addr = alloca i8*, align 8
  %name.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  store i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), i8** %last.addr, align 8
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = load i8*, i8** %last.addr, align 8
  ret i8* %12

if.end:
  %13 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %15 = load i64, i64* %forof.idx, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %18 = icmp ult i64 %15, %17
  br i1 %18, label %forof.body, label %forof.end

forof.body:
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %14, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %21 = bitcast i8* %20 to i8**
  %22 = getelementptr inbounds i8*, i8** %21, i64 %15
  %23 = load i8*, i8** %22, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %23, i8** %name.addr, align 8
  %24 = load i8*, i8** %name.addr, align 8
  store i8* %24, i8** %last.addr, align 8
  br label %forof.inc

forof.inc:
  %25 = load i64, i64* %forof.idx, align 8
  %26 = add i64 %25, 1
  store i64 %26, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %27 = load i8*, i8** %last.addr, align 8
  ret i8* %27
}

define internal noundef nonnull align 8 i8* @last(i8* noundef nonnull noalias readonly align 8 nocapture %dir) #0 {
entry:
  %name.addr = alloca i8*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %dir, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = bitcast %struct.nish_array* %15 to i8*
  %17 = insertvalue { i1, i8*, i64 } %10, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %13, 2
  %19 = call i8* @lastName({ i1, i8*, i64 } %18)
  store i8* %19, i8** %name.addr, align 8
  %20 = bitcast i8* %dir to i64*
  %21 = load i64, i64* %20, align 8
  %22 = trunc i64 %21 to i32
  %23 = icmp eq i32 %22, 0
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %24 = load i8*, i8** %name.addr, align 8
  br label %cond.end

cond.end:
  %25 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %24, %cond.false ]
  ret i8* %25
}

define internal noundef i32 @keepName(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, { i1, i8*, i64 } %r) #0 {
entry:
  %nish_result.arr.str.i32.obj = alloca %struct.nish_result.arr.str.i32, align 8
  %name.addr = alloca i8*, align 8
  %forof.idx = alloca i64, align 8
  %0 = extractvalue { i1, i8*, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i8*, i64 } %r, 1
  %3 = bitcast i8* %2 to %struct.nish_array*
  %4 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %4, align 8
  %5 = extractvalue { i1, i8*, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = xor i1 %9, true
  %11 = call i1 @llvm.expect.i1(i1 %10, i1 false)
  br i1 %11, label %if.then, label %if.end

if.then:
  ret i32 0

if.end:
  %12 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  %13 = load %struct.nish_array*, %struct.nish_array** %12, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %14 = load i64, i64* %forof.idx, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %16 = load i64, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %17 = icmp ult i64 %14, %16
  br i1 %17, label %forof.body, label %forof.end

forof.body:
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %19 = load i8*, i8** %18, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %20 = bitcast i8* %19 to i8**
  %21 = getelementptr inbounds i8*, i8** %20, i64 %14
  %22 = load i8*, i8** %21, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store i8* %22, i8** %name.addr, align 8
  %23 = load i8*, i8** %name.addr, align 8
  %24 = getelementptr inbounds %struct.Box, %struct.Box* %box, i32 0, i32 0
  store i8* %23, i8** %24, align 8, !tbaa !4
  br label %forof.inc

forof.inc:
  %25 = load i64, i64* %forof.idx, align 8
  %26 = add i64 %25, 1
  store i64 %26, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %27 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %nish_result.arr.str.i32.obj, i32 0, i32 1
  %28 = load %struct.nish_array*, %struct.nish_array** %27, align 8
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %30 = load i64, i64* %29, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %31 = trunc i64 %30 to i32
  ret i32 %31
}

define internal noundef i32 @named(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, i8* noundef nonnull noalias readonly align 8 nocapture %dir) #0 {
entry:
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %dir, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i8*, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = bitcast %struct.nish_array* %15 to i8*
  %17 = insertvalue { i1, i8*, i64 } %10, i8* %16, 1
  %18 = insertvalue { i1, i8*, i64 } %17, i64 %13, 2
  %19 = call i32 @keepName(%struct.Box* %box, { i1, i8*, i64 } %18)
  ret i32 %19
}

define internal noundef nonnull align 8 i8* @inner({ i1, i8*, i64 } %r) #2 {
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

define internal noundef nonnull align 8 i8* @outer({ i1, i8*, i64 } %r) #2 {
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
  %17 = call i8* @inner({ i1, i8*, i64 } %16)
  ret i8* %17
}

define internal noundef nonnull align 8 i8* @throughTwo(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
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
  %18 = call i8* @outer({ i1, i8*, i64 } %17)
  store i8* %18, i8** %text.addr, align 8
  %19 = bitcast i8* %path to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load i8*, i8** %text.addr, align 8
  br label %cond.end

cond.end:
  %24 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %23, %cond.false ]
  ret i8* %24
}

define internal noundef nonnull align 8 dereferenceable(8) %struct.Box* @boxOf({ i1, i8*, i64 } %r) #0 {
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
  %7 = call i8* @nish_alloc_struct(i64 8)
  %8 = bitcast i8* %7 to %struct.Box*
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
  call void @Box.constructor(%struct.Box* %8, i8* %13)
  ret %struct.Box* %8
}

define internal noundef nonnull align 8 i8* @boxed(i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
entry:
  %box.addr = alloca %struct.Box*, align 8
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
  %18 = call %struct.Box* @boxOf({ i1, i8*, i64 } %17)
  store %struct.Box* %18, %struct.Box** %box.addr, align 8
  %19 = bitcast i8* %path to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = icmp eq i32 %21, 0
  br i1 %22, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %23 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %24 = getelementptr inbounds %struct.Box, %struct.Box* %23, i32 0, i32 0
  %25 = load i8*, i8** %24, align 8, !tbaa !4
  br label %cond.end

cond.end:
  %26 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.0 to i8*), %cond.true ], [ %25, %cond.false ]
  ret i8* %26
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
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.2 to i8*), i8* %7)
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

define void @nish_main() #1 {
entry:
  %dir.addr = alloca i8*, align 8
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %box.addr = alloca %struct.Box*, align 8
  %Box.obj = alloca %struct.Box, align 8
  %box2.addr = alloca %struct.Box*, align 8
  %Box.obj.1 = alloca %struct.Box, align 8
  %box3.addr = alloca %struct.Box*, align 8
  %Box.obj.2 = alloca %struct.Box, align 8
  %box4.addr = alloca %struct.Box*, align 8
  %Box.obj.3 = alloca %struct.Box, align 8
  %list.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %a.addr = alloca i8*, align 8
  %b.addr = alloca i8*, align 8
  %c.addr = alloca i8*, align 8
  %d.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [31 x i8] }* @.str.3 to i8*), i8** %dir.addr, align 8
  %0 = load i8*, i8** %dir.addr, align 8
  %1 = call i8* @nish_str_concat(i8* %0, i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*))
  store i8* %1, i8** %path.addr, align 8
  %2 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*))
  %3 = icmp eq i32 %2, 0
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %3, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %5, align 4
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %7 = load i1, i1* %6, align 1
  %8 = call i1 @llvm.expect.i1(i1 %7, i1 true)
  %9 = load i8*, i8** %dir.addr, align 8
  %10 = call i32 @nish_mkdir_status(i8* %9)
  %11 = icmp eq i32 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %11, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %10, i32* %13, align 4
  %14 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %15 = load i1, i1* %14, align 1
  %16 = call i1 @llvm.expect.i1(i1 %15, i1 true)
  %17 = load i8*, i8** %path.addr, align 8
  %18 = call i32 @nish_write_file(i8* %17, i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*))
  %19 = icmp eq i32 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %19, i1* %20, align 1
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %18, i32* %21, align 4
  %22 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %23 = load i1, i1* %22, align 1
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 true)
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.7 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*)
  call void @nish_print(i8* %25)
  call void @Box.constructor(%struct.Box* %Box.obj, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Box* %Box.obj, %struct.Box** %box.addr, align 8
  call void @Box.constructor(%struct.Box* %Box.obj.1, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Box* %Box.obj.1, %struct.Box** %box2.addr, align 8
  call void @Box.constructor(%struct.Box* %Box.obj.2, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Box* %Box.obj.2, %struct.Box** %box3.addr, align 8
  call void @Box.constructor(%struct.Box* %Box.obj.3, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  store %struct.Box* %Box.obj.3, %struct.Box** %box4.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %list.addr, align 8
  %29 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %30 = load i8*, i8** %path.addr, align 8
  %31 = call i32 @stored(%struct.Box* %29, i8* %30)
  %32 = call i32 @churn()
  %33 = load %struct.Box*, %struct.Box** %box.addr, align 8
  %34 = getelementptr inbounds %struct.Box, %struct.Box* %33, i32 0, i32 0
  %35 = load i8*, i8** %34, align 8, !tbaa !4
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.9 to i8*), i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %38 = load i8*, i8** %path.addr, align 8
  %39 = call i32 @pushed(%struct.nish_array* %37, i8* %38)
  %40 = call i32 @churn()
  %41 = load %struct.nish_array*, %struct.nish_array** %list.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 0
  %43 = load i64, i64* %42, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %44 = icmp ult i64 0, %43
  br i1 %44, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %43)
  unreachable

bounds.ok:
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %46 = load i8*, i8** %45, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %47 = bitcast i8* %46 to i8**
  %48 = getelementptr inbounds i8*, i8** %47, i64 0
  %49 = load i8*, i8** %48, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %50 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*), i8* %49)
  call void @nish_print(i8* %50)
  %51 = load %struct.Box*, %struct.Box** %box2.addr, align 8
  %52 = call i32 @erred(%struct.Box* %51, i8* bitcast ({ i64, [19 x i8] }* @.str.11 to i8*))
  %53 = call i32 @churn()
  %54 = load %struct.Box*, %struct.Box** %box2.addr, align 8
  %55 = getelementptr inbounds %struct.Box, %struct.Box* %54, i32 0, i32 0
  %56 = load i8*, i8** %55, align 8, !tbaa !4
  %57 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.12 to i8*), i8* %56)
  call void @nish_print(i8* %57)
  %58 = load i8*, i8** %dir.addr, align 8
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @first(i8* %58)
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  store i8* %61, i8** %a.addr, align 8
  %62 = call i32 @churn()
  %63 = load i8*, i8** %a.addr, align 8
  %64 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*), i8* %63)
  call void @nish_print(i8* %64)
  %65 = load i8*, i8** %dir.addr, align 8
  %66 = call i8* @last(i8* %65)
  store i8* %66, i8** %b.addr, align 8
  %67 = call i32 @churn()
  %68 = load i8*, i8** %b.addr, align 8
  %69 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.14 to i8*), i8* %68)
  call void @nish_print(i8* %69)
  %70 = load %struct.Box*, %struct.Box** %box3.addr, align 8
  %71 = load i8*, i8** %dir.addr, align 8
  %72 = call i32 @named(%struct.Box* %70, i8* %71)
  %73 = call i32 @churn()
  %74 = load %struct.Box*, %struct.Box** %box3.addr, align 8
  %75 = getelementptr inbounds %struct.Box, %struct.Box* %74, i32 0, i32 0
  %76 = load i8*, i8** %75, align 8, !tbaa !4
  %77 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), i8* %76)
  call void @nish_print(i8* %77)
  %78 = load i8*, i8** %path.addr, align 8
  %79 = call i64 @nish_arena_mark()
  %80 = call i8* @throughTwo(i8* %78)
  %81 = call i8* @nish_arena_keep(i64 %79, i8* %80)
  store i8* %81, i8** %c.addr, align 8
  %82 = call i32 @churn()
  %83 = load i8*, i8** %c.addr, align 8
  %84 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.16 to i8*), i8* %83)
  call void @nish_print(i8* %84)
  %85 = load i8*, i8** %path.addr, align 8
  %86 = call i8* @boxed(i8* %85)
  store i8* %86, i8** %d.addr, align 8
  %87 = call i32 @churn()
  %88 = load i8*, i8** %d.addr, align 8
  %89 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.17 to i8*), i8* %88)
  call void @nish_print(i8* %89)
  %90 = load %struct.Box*, %struct.Box** %box4.addr, align 8
  %91 = load i8*, i8** %path.addr, align 8
  %92 = call i32 @viaValue$fn.10.storeValue(%struct.Box* %90, i8* %91)
  %93 = call i32 @churn()
  %94 = load %struct.Box*, %struct.Box** %box4.addr, align 8
  %95 = getelementptr inbounds %struct.Box, %struct.Box* %94, i32 0, i32 0
  %96 = load i8*, i8** %95, align 8, !tbaa !4
  %97 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.18 to i8*), i8* %96)
  call void @nish_print(i8* %97)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @viaValue$fn.10.storeValue(%struct.Box* noundef nonnull align 8 dereferenceable(8) nocapture %box, i8* noundef nonnull noalias readonly align 8 nocapture %path) #1 {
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
  %18 = call i32 @storeValue(%struct.Box* %box, { i1, i8*, i64 } %17)
  ret i32 %18
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
