%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"build/test\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"/file_result_forms.bin\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"bytes written: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"churn \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"bytes read: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" same \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c" from 0x80 \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c" churn \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"/file_result_forms.mode\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"mode written: \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"private\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"mode read: \00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"failed\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"/file_result_forms.lock\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"created: \00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"first\00" }, align 8
@.str.19 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"created again: \00" }, align 8
@.str.20 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"second\00" }, align 8
@.str.21 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"lock holds: \00" }, align 8
@.str.22 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"/file_result_forms_absent/x\00" }, align 8
@.str.23 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"missing readBytesSync: \00" }, align 8
@.str.24 = private unnamed_addr constant { i64, [30 x i8] } { i64 29, [30 x i8] c"missing writeFileSync bytes: \00" }, align 8
@.str.25 = private unnamed_addr constant { i64, [29 x i8] } { i64 28, [29 x i8] c"missing writeFileSync mode: \00" }, align 8
@.str.26 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.27 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"missing createFileSync: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_unlink(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_write_file_mode(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_create_file_exclusive(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3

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

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @bytesOf(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %r.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_read_bytes(i8* %path, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.u8.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.u8.i32* %3, %struct.nish_result.arr.u8.i32** %r.addr, align 8
  %8 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %r.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  br i1 %11, label %if.then, label %if.end

if.then:
  %12 = call i8* @nish_alloc_struct(i64 24)
  %13 = bitcast i8* %12 to %struct.nish_array*
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  store i64 0, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  store i8* null, i8** %16, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  ret %struct.nish_array* %13

if.end:
  %17 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %r.addr, align 8
  %18 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %17, i32 0, i32 1
  %19 = load %struct.nish_array*, %struct.nish_array** %18, align 8
  ret %struct.nish_array* %19
}

define internal noundef i32 @errnoOf({ i1, i32, i32 } %r) #1 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %0 = extractvalue { i1, i32, i32 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i32, i32 } %r, 2
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  %7 = load i32, i32* %6, align 4
  br label %cond.end

cond.end:
  %8 = phi i32 [ 0, %cond.true ], [ %7, %cond.false ]
  ret i32 %8
}

define noundef i32 @nish_main() #0 {
entry:
  %all.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %i.addr = alloca i32, align 4
  %bin.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %back.addr = alloca %struct.nish_array*, align 8
  %churn.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %i.addr.1 = alloca i32, align 4
  %same.addr = alloca i1, align 1
  %high.addr = alloca i32, align 4
  %i.addr.2 = alloca i32, align 4
  %mode.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %text.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %lock.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %held.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.1 = alloca i8*, align 8
  %missing.addr = alloca i8*, align 8
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.2 = alloca %struct.nish_array*, align 8
  %nish_result.void.i32.obj.4 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.5 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.6 = alloca %struct.nish_result.void.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %2, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %all.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %3 = load i32, i32* %i.addr, align 4
  %4 = icmp slt i32 %3, 256
  br i1 %4, label %for.body, label %for.end

for.body:
  %5 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %6 = load i32, i32* %i.addr, align 4
  %7 = trunc i32 %6 to i8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 0
  %9 = load i64, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 1
  %11 = load i64, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %12 = icmp eq i64 %9, %11
  br i1 %12, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %5, i64 1)
  br label %push.store

push.store:
  %13 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %5, i64 0, i32 2
  %14 = load i8*, i8** %13, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %15 = bitcast i8* %14 to i8*
  %16 = getelementptr inbounds i8, i8* %15, i64 %9
  store i8 %7, i8* %16, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = add i64 %9, 1
  store i64 %17, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  br label %for.inc

for.inc:
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %21 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [23 x i8] }* @.str.1 to i8*))
  store i8* %21, i8** %bin.addr, align 8
  %22 = load i8*, i8** %bin.addr, align 8
  %23 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %24 = call i32 @nish_write_file_bytes(i8* %22, %struct.nish_array* %23)
  %25 = icmp slt i32 %24, 0
  %26 = sub i32 0, %24
  %27 = select i1 %25, i32 %26, i32 0
  %28 = icmp eq i32 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %27, i32* %30, align 4
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = select i1 %32, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.2 to i8*), i8* %33)
  call void @nish_print(i8* %34)
  %35 = load i8*, i8** %bin.addr, align 8
  %36 = call %struct.nish_array* @bytesOf(i8* %35)
  store %struct.nish_array* %36, %struct.nish_array** %back.addr, align 8
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %37, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %39, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %churn.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  br label %for.cond.1

for.cond.1:
  %40 = load i32, i32* %i.addr.1, align 4
  %41 = icmp slt i32 %40, 64
  br i1 %41, label %for.body.1, label %for.end.1

for.body.1:
  %42 = load %struct.nish_array*, %struct.nish_array** %churn.addr, align 8
  %43 = load i32, i32* %i.addr.1, align 4
  %44 = call i8* @nish_str_from_i32(i32 %43)
  %45 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*), i8* %44)
  %46 = call i8* @nish_str_concat(i8* %45, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %47 = load i32, i32* %i.addr.1, align 4
  %48 = mul nsw i32 %47, 7919
  %49 = call i8* @nish_str_from_i32(i32 %48)
  %50 = call i8* @nish_str_concat(i8* %46, i8* %49)
  %51 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 0
  %52 = load i64, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 1
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %55 = icmp eq i64 %52, %54
  br i1 %55, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %42, i64 8)
  br label %push.store.1

push.store.1:
  %56 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %42, i64 0, i32 2
  %57 = load i8*, i8** %56, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %57 to i8**
  %59 = getelementptr inbounds i8*, i8** %58, i64 %52
  store i8* %50, i8** %59, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %60 = add i64 %52, 1
  store i64 %60, i64* %51, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %61 = trunc i64 %60 to i32
  br label %for.inc.1

for.inc.1:
  %62 = load i32, i32* %i.addr.1, align 4
  %63 = add nsw i32 %62, 1
  store i32 %63, i32* %i.addr.1, align 4
  br label %for.cond.1

for.end.1:
  %64 = load %struct.nish_array*, %struct.nish_array** %back.addr, align 8
  %65 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %64, i64 0, i32 0
  %66 = load i64, i64* %65, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %67 = trunc i64 %66 to i32
  %68 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = trunc i64 %70 to i32
  %72 = icmp eq i32 %67, %71
  store i1 %72, i1* %same.addr, align 1
  store i32 0, i32* %high.addr, align 4
  store i32 0, i32* %i.addr.2, align 4
  %73 = load %struct.nish_array*, %struct.nish_array** %back.addr, align 8
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %75 = load i64, i64* %74, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 2
  %77 = load i8*, i8** %76, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %78 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %82 = load i8*, i8** %81, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.2

for.cond.2:
  %83 = load i32, i32* %i.addr.2, align 4
  %84 = trunc i64 %75 to i32
  %85 = icmp slt i32 %83, %84
  br i1 %85, label %for.body.2, label %for.end.2

for.body.2:
  %86 = load i32, i32* %i.addr.2, align 4
  %87 = sext i32 %86 to i64
  %88 = bitcast i8* %77 to i8*
  %89 = getelementptr inbounds i8, i8* %88, i64 %87
  %90 = load i8, i8* %89, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %91 = icmp uge i8 %90, 128
  br i1 %91, label %if.then, label %if.end

if.then:
  %92 = load i32, i32* %high.addr, align 4
  %93 = add nsw i32 %92, 1
  store i32 %93, i32* %high.addr, align 4
  br label %if.end

if.end:
  %94 = load i32, i32* %i.addr.2, align 4
  %95 = trunc i64 %80 to i32
  %96 = icmp slt i32 %94, %95
  br i1 %96, label %land.rhs, label %land.end

land.rhs:
  %97 = load i32, i32* %i.addr.2, align 4
  %98 = sext i32 %97 to i64
  %99 = bitcast i8* %77 to i8*
  %100 = getelementptr inbounds i8, i8* %99, i64 %98
  %101 = load i8, i8* %100, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %102 = load i32, i32* %i.addr.2, align 4
  %103 = sext i32 %102 to i64
  %104 = bitcast i8* %82 to i8*
  %105 = getelementptr inbounds i8, i8* %104, i64 %103
  %106 = load i8, i8* %105, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %107 = icmp ne i8 %101, %106
  br label %land.end

land.end:
  %108 = phi i1 [ false, %if.end ], [ %107, %land.rhs ]
  br i1 %108, label %if.then.1, label %if.end.1

if.then.1:
  store i1 false, i1* %same.addr, align 1
  br label %if.end.1

if.end.1:
  br label %for.inc.2

for.inc.2:
  %109 = load i32, i32* %i.addr.2, align 4
  %110 = add nsw i32 %109, 1
  store i32 %110, i32* %i.addr.2, align 4
  br label %for.cond.2

for.end.2:
  %111 = load %struct.nish_array*, %struct.nish_array** %back.addr, align 8
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %111, i64 0, i32 0
  %113 = load i64, i64* %112, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %114 = trunc i64 %113 to i32
  %115 = call i8* @nish_str_from_i32(i32 %114)
  %116 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.7 to i8*), i8* %115)
  %117 = call i8* @nish_str_concat(i8* %116, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %118 = load i1, i1* %same.addr, align 1
  %119 = select i1 %118, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %120 = call i8* @nish_str_concat(i8* %117, i8* %119)
  %121 = call i8* @nish_str_concat(i8* %120, i8* bitcast ({ i64, [12 x i8] }* @.str.9 to i8*))
  %122 = load i32, i32* %high.addr, align 4
  %123 = call i8* @nish_str_from_i32(i32 %122)
  %124 = call i8* @nish_str_concat(i8* %121, i8* %123)
  %125 = call i8* @nish_str_concat(i8* %124, i8* bitcast ({ i64, [8 x i8] }* @.str.10 to i8*))
  %126 = load %struct.nish_array*, %struct.nish_array** %churn.addr, align 8
  %127 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %126, i64 0, i32 0
  %128 = load i64, i64* %127, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %129 = trunc i64 %128 to i32
  %130 = call i8* @nish_str_from_i32(i32 %129)
  %131 = call i8* @nish_str_concat(i8* %125, i8* %130)
  call void @nish_print(i8* %131)
  %132 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.11 to i8*))
  store i8* %132, i8** %mode.addr, align 8
  %133 = load i8*, i8** %mode.addr, align 8
  %134 = call i32 @nish_unlink(i8* %133)
  %135 = load i8*, i8** %mode.addr, align 8
  %136 = call i32 @nish_write_file_mode(i8* %135, i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i32 384)
  %137 = icmp slt i32 %136, 0
  %138 = sub i32 0, %136
  %139 = select i1 %137, i32 %138, i32 0
  %140 = icmp eq i32 %139, 0
  %141 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %140, i1* %141, align 1
  %142 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %139, i32* %142, align 4
  %143 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %144 = load i1, i1* %143, align 1
  %145 = select i1 %144, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %146 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*), i8* %145)
  call void @nish_print(i8* %146)
  %147 = load i8*, i8** %mode.addr, align 8
  %148 = call i32 @nish_read_file(i8* %147, i8** %read.out)
  %149 = load i8*, i8** %read.out, align 8
  %150 = call i8* @nish_alloc_struct(i64 24)
  %151 = bitcast i8* %150 to %struct.nish_result.str.i32*
  %152 = icmp eq i32 %148, 0
  %153 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %151, i32 0, i32 0
  store i1 %152, i1* %153, align 1
  %154 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %151, i32 0, i32 1
  store i8* %149, i8** %154, align 8
  %155 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %151, i32 0, i32 2
  store i32 %148, i32* %155, align 4
  store %struct.nish_result.str.i32* %151, %struct.nish_result.str.i32** %text.addr, align 8
  %156 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %157 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %156, i32 0, i32 0
  %158 = load i1, i1* %157, align 1
  br i1 %158, label %cond.true, label %cond.false

cond.true:
  %159 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %text.addr, align 8
  %160 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %159, i32 0, i32 1
  %161 = load i8*, i8** %160, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %162 = phi i8* [ %161, %cond.true ], [ bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), %cond.false ]
  %163 = call i8* @nish_str_concat(i8* bitcast ({ i64, [12 x i8] }* @.str.14 to i8*), i8* %162)
  call void @nish_print(i8* %163)
  %164 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [24 x i8] }* @.str.16 to i8*))
  store i8* %164, i8** %lock.addr, align 8
  %165 = load i8*, i8** %lock.addr, align 8
  %166 = call i32 @nish_unlink(i8* %165)
  %167 = load i8*, i8** %lock.addr, align 8
  %168 = call i32 @nish_create_file_exclusive(i8* %167, i8* bitcast ({ i64, [6 x i8] }* @.str.18 to i8*), i32 384)
  %169 = icmp slt i32 %168, 0
  %170 = sub i32 0, %168
  %171 = select i1 %169, i32 %170, i32 0
  %172 = icmp eq i32 %171, 0
  %173 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %172, i1* %173, align 1
  %174 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %171, i32* %174, align 4
  %175 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %176 = load i1, i1* %175, align 1
  %177 = select i1 %176, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %178 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.17 to i8*), i8* %177)
  call void @nish_print(i8* %178)
  %179 = load i8*, i8** %lock.addr, align 8
  %180 = call i32 @nish_create_file_exclusive(i8* %179, i8* bitcast ({ i64, [7 x i8] }* @.str.20 to i8*), i32 384)
  %181 = icmp slt i32 %180, 0
  %182 = sub i32 0, %180
  %183 = select i1 %181, i32 %182, i32 0
  %184 = icmp eq i32 %183, 0
  %185 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %184, i1* %185, align 1
  %186 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %183, i32* %186, align 4
  %187 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %188 = load i1, i1* %187, align 1
  %189 = insertvalue { i1, i32, i32 } undef, i1 %188, 0
  %190 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  %191 = load i32, i32* %190, align 4
  %192 = insertvalue { i1, i32, i32 } %189, i32 %191, 2
  %193 = call i32 @errnoOf({ i1, i32, i32 } %192)
  %194 = call i8* @nish_str_from_i32(i32 %193)
  %195 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.19 to i8*), i8* %194)
  call void @nish_print(i8* %195)
  %196 = load i8*, i8** %lock.addr, align 8
  %197 = call i32 @nish_read_file(i8* %196, i8** %read.out.1)
  %198 = load i8*, i8** %read.out.1, align 8
  %199 = call i8* @nish_alloc_struct(i64 24)
  %200 = bitcast i8* %199 to %struct.nish_result.str.i32*
  %201 = icmp eq i32 %197, 0
  %202 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 0
  store i1 %201, i1* %202, align 1
  %203 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 1
  store i8* %198, i8** %203, align 8
  %204 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %200, i32 0, i32 2
  store i32 %197, i32* %204, align 4
  store %struct.nish_result.str.i32* %200, %struct.nish_result.str.i32** %held.addr, align 8
  %205 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %held.addr, align 8
  %206 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %205, i32 0, i32 0
  %207 = load i1, i1* %206, align 1
  br i1 %207, label %cond.true.1, label %cond.false.1

cond.true.1:
  %208 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %held.addr, align 8
  %209 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %208, i32 0, i32 1
  %210 = load i8*, i8** %209, align 8
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %211 = phi i8* [ %210, %cond.true.1 ], [ bitcast ({ i64, [7 x i8] }* @.str.15 to i8*), %cond.false.1 ]
  %212 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.21 to i8*), i8* %211)
  call void @nish_print(i8* %212)
  %213 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [28 x i8] }* @.str.22 to i8*))
  store i8* %213, i8** %missing.addr, align 8
  %214 = load i8*, i8** %missing.addr, align 8
  %215 = call i32 @nish_read_bytes(i8* %214, %struct.nish_array** %read.out.2)
  %216 = load %struct.nish_array*, %struct.nish_array** %read.out.2, align 8
  %217 = call i8* @nish_alloc_struct(i64 24)
  %218 = bitcast i8* %217 to %struct.nish_result.arr.u8.i32*
  %219 = icmp eq i32 %215, 0
  %220 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %218, i32 0, i32 0
  store i1 %219, i1* %220, align 1
  %221 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %218, i32 0, i32 1
  store %struct.nish_array* %216, %struct.nish_array** %221, align 8
  %222 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %218, i32 0, i32 2
  store i32 %215, i32* %222, align 4
  store %struct.nish_result.arr.u8.i32* %218, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %223 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %224 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %223, i32 0, i32 0
  %225 = load i1, i1* %224, align 1
  br i1 %225, label %cond.true.2, label %cond.false.2

cond.true.2:
  br label %cond.end.2

cond.false.2:
  %226 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %227 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %226, i32 0, i32 2
  %228 = load i32, i32* %227, align 4
  br label %cond.end.2

cond.end.2:
  %229 = phi i32 [ 0, %cond.true.2 ], [ %228, %cond.false.2 ]
  %230 = call i8* @nish_str_from_i32(i32 %229)
  %231 = call i8* @nish_str_concat(i8* bitcast ({ i64, [24 x i8] }* @.str.23 to i8*), i8* %230)
  call void @nish_print(i8* %231)
  %232 = load i8*, i8** %missing.addr, align 8
  %233 = load %struct.nish_array*, %struct.nish_array** %all.addr, align 8
  %234 = call i32 @nish_write_file_bytes(i8* %232, %struct.nish_array* %233)
  %235 = icmp slt i32 %234, 0
  %236 = sub i32 0, %234
  %237 = select i1 %235, i32 %236, i32 0
  %238 = icmp eq i32 %237, 0
  %239 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  store i1 %238, i1* %239, align 1
  %240 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  store i32 %237, i32* %240, align 4
  %241 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 0
  %242 = load i1, i1* %241, align 1
  %243 = insertvalue { i1, i32, i32 } undef, i1 %242, 0
  %244 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.4, i32 0, i32 1
  %245 = load i32, i32* %244, align 4
  %246 = insertvalue { i1, i32, i32 } %243, i32 %245, 2
  %247 = call i32 @errnoOf({ i1, i32, i32 } %246)
  %248 = call i8* @nish_str_from_i32(i32 %247)
  %249 = call i8* @nish_str_concat(i8* bitcast ({ i64, [30 x i8] }* @.str.24 to i8*), i8* %248)
  call void @nish_print(i8* %249)
  %250 = load i8*, i8** %missing.addr, align 8
  %251 = call i32 @nish_write_file_mode(i8* %250, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*), i32 384)
  %252 = icmp slt i32 %251, 0
  %253 = sub i32 0, %251
  %254 = select i1 %252, i32 %253, i32 0
  %255 = icmp eq i32 %254, 0
  %256 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  store i1 %255, i1* %256, align 1
  %257 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  store i32 %254, i32* %257, align 4
  %258 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 0
  %259 = load i1, i1* %258, align 1
  %260 = insertvalue { i1, i32, i32 } undef, i1 %259, 0
  %261 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.5, i32 0, i32 1
  %262 = load i32, i32* %261, align 4
  %263 = insertvalue { i1, i32, i32 } %260, i32 %262, 2
  %264 = call i32 @errnoOf({ i1, i32, i32 } %263)
  %265 = call i8* @nish_str_from_i32(i32 %264)
  %266 = call i8* @nish_str_concat(i8* bitcast ({ i64, [29 x i8] }* @.str.25 to i8*), i8* %265)
  call void @nish_print(i8* %266)
  %267 = load i8*, i8** %missing.addr, align 8
  %268 = call i32 @nish_create_file_exclusive(i8* %267, i8* bitcast ({ i64, [2 x i8] }* @.str.26 to i8*), i32 384)
  %269 = icmp slt i32 %268, 0
  %270 = sub i32 0, %268
  %271 = select i1 %269, i32 %270, i32 0
  %272 = icmp eq i32 %271, 0
  %273 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  store i1 %272, i1* %273, align 1
  %274 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  store i32 %271, i32* %274, align 4
  %275 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 0
  %276 = load i1, i1* %275, align 1
  %277 = insertvalue { i1, i32, i32 } undef, i1 %276, 0
  %278 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.6, i32 0, i32 1
  %279 = load i32, i32* %278, align 4
  %280 = insertvalue { i1, i32, i32 } %277, i32 %279, 2
  %281 = call i32 @errnoOf({ i1, i32, i32 } %280)
  %282 = call i8* @nish_str_from_i32(i32 %281)
  %283 = call i8* @nish_str_concat(i8* bitcast ({ i64, [25 x i8] }* @.str.27 to i8*), i8* %282)
  call void @nish_print(i8* %283)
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
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!17, !18, !19, !20, !21}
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
