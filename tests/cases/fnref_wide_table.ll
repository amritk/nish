%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log0 \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log1 \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log2 \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log3 \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log4 \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log5 \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log6 \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log7 \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"log8 \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n0:\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n1:\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n2:\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n3:\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n4:\00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n5:\00" }, align 8
@.str.15 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n6:\00" }, align 8
@.str.16 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n7:\00" }, align 8
@.str.17 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"n8:\00" }, align 8
@.str.18 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@$ref.0.fr1.i32.i32.0.tab = internal unnamed_addr constant [16 x i32 (i32)*] [i32 (i32)* @op11, i32 (i32)* @op0, i32 (i32)* @op1, i32 (i32)* @op2, i32 (i32)* @op3, i32 (i32)* @op4, i32 (i32)* @op5, i32 (i32)* @op6, i32 (i32)* @op7, i32 (i32)* @op8, i32 (i32)* @op9, i32 (i32)* @op10, i32 (i32)* @op11, i32 (i32)* @op11, i32 (i32)* @op11, i32 (i32)* @op11]
@$ref.0.fr1.i32.void.1.tab = internal unnamed_addr constant [16 x void (i32)*] [void (i32)* @log8, void (i32)* @log0, void (i32)* @log1, void (i32)* @log2$, void (i32)* @log3, void (i32)* @log4, void (i32)* @log5, void (i32)* @log6, void (i32)* @log7, void (i32)* @log8, void (i32)* @log8, void (i32)* @log8, void (i32)* @log8, void (i32)* @log8, void (i32)* @log8, void (i32)* @log8]
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2

define internal noundef i32 @op0(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 37
  ret i32 %0
}

define internal noundef i32 @op1(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 74
  ret i32 %0
}

define internal noundef i32 @op2(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 111
  ret i32 %0
}

define internal noundef i32 @op3(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 148
  ret i32 %0
}

define internal noundef i32 @op4(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 185
  ret i32 %0
}

define internal noundef i32 @op5(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 222
  ret i32 %0
}

define internal noundef i32 @op6(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 259
  ret i32 %0
}

define internal noundef i32 @op7(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 296
  ret i32 %0
}

define internal noundef i32 @op8(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 333
  ret i32 %0
}

define internal noundef i32 @op9(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 370
  ret i32 %0
}

define internal noundef i32 @op10(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 407
  ret i32 %0
}

define internal noundef i32 @op11(i32 noundef %x) #0 {
entry:
  %0 = xor i32 %x, 444
  ret i32 %0
}

define internal void @log0(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log1(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log2$(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log3(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log4(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log5(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log6(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.6 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log7(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal void @log8(i32 noundef %x) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.8 to i8*), i8* %0)
  call void @nish_print(i8* %1)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef nonnull align 8 i8* @name0(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name1(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.10 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name2(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.11 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name3(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.12 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name4(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.13 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name5(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.14 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name6(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.15 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name7(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.16 to i8*), i8* %0)
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @name8(i32 noundef %x) #1 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %x)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.17 to i8*), i8* %0)
  ret i8* %1
}

define void @nish_main() #1 {
entry:
  %ops.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [12 x i32], align 8
  %total.addr = alloca i32, align 4
  %r.addr = alloca i32, align 4
  %op.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %pick.addr = alloca i32, align 4
  %logs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [9 x i32], align 8
  %i.addr = alloca i32, align 4
  %names.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [9 x i32], align 8
  %i.addr.1 = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 12, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 12, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [12 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i32, i32* %4, i64 3
  store i32 4, i32* %8, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i32, i32* %4, i64 4
  store i32 5, i32* %9, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %10 = getelementptr inbounds i32, i32* %4, i64 5
  store i32 6, i32* %10, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %11 = getelementptr inbounds i32, i32* %4, i64 6
  store i32 7, i32* %11, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %12 = getelementptr inbounds i32, i32* %4, i64 7
  store i32 8, i32* %12, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i32, i32* %4, i64 8
  store i32 9, i32* %13, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %14 = getelementptr inbounds i32, i32* %4, i64 9
  store i32 10, i32* %14, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = getelementptr inbounds i32, i32* %4, i64 10
  store i32 11, i32* %15, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %16 = getelementptr inbounds i32, i32* %4, i64 11
  store i32 12, i32* %16, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ops.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %r.addr, align 4
  br label %for.cond

for.cond:
  %17 = load i32, i32* %r.addr, align 4
  %18 = icmp slt i32 %17, 3
  br i1 %18, label %for.body, label %for.end

for.body:
  %19 = load %struct.nish_array*, %struct.nish_array** %ops.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %20 = load i64, i64* %forof.idx, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %forof.body, label %forof.end

forof.body:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i32*
  %27 = getelementptr inbounds i32, i32* %26, i64 %20
  %28 = load i32, i32* %27, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %28, i32* %op.addr, align 4
  %29 = load i32, i32* %total.addr, align 4
  %30 = load i32, i32* %op.addr, align 4
  %31 = load i32, i32* %r.addr, align 4
  %32 = call i32 @$ref.0.fr1.i32.i32.0(i32 %30, i32 %31)
  %33 = load i32, i32* %r.addr, align 4
  %34 = and i32 %33, 31
  %35 = shl i32 %32, %34
  %36 = xor i32 %29, %35
  store i32 %36, i32* %total.addr, align 4
  br label %forof.inc

forof.inc:
  %37 = load i64, i64* %forof.idx, align 8
  %38 = add i64 %37, 1
  store i64 %38, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  br label %for.inc

for.inc:
  %39 = load i32, i32* %r.addr, align 4
  %40 = add nsw i32 %39, 1
  store i32 %40, i32* %r.addr, align 4
  br label %for.cond

for.end:
  %41 = load %struct.nish_array*, %struct.nish_array** %ops.addr, align 8
  %42 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %41, i64 0, i32 2
  %43 = load i8*, i8** %42, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %44 = bitcast i8* %43 to i32*
  %45 = getelementptr inbounds i32, i32* %44, i64 7
  %46 = load i32, i32* %45, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store i32 %46, i32* %pick.addr, align 4
  %47 = load i32, i32* %total.addr, align 4
  %48 = call i8* @nish_str_from_i32(i32 %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.18 to i8*))
  %50 = load i32, i32* %pick.addr, align 4
  %51 = call i32 @$ref.0.fr1.i32.i32.0(i32 %50, i32 10)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* %49, i8* %52)
  call void @nish_print(i8* %53)
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 9, i64* %54, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 9, i64* %55, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %56 = bitcast [9 x i32]* %arr.data.1 to i8*
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %56, i8** %57, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %58 = bitcast i8* %56 to i32*
  %59 = getelementptr inbounds i32, i32* %58, i64 0
  store i32 1, i32* %59, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %60 = getelementptr inbounds i32, i32* %58, i64 1
  store i32 2, i32* %60, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %61 = getelementptr inbounds i32, i32* %58, i64 2
  store i32 3, i32* %61, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %62 = getelementptr inbounds i32, i32* %58, i64 3
  store i32 4, i32* %62, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %63 = getelementptr inbounds i32, i32* %58, i64 4
  store i32 5, i32* %63, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %64 = getelementptr inbounds i32, i32* %58, i64 5
  store i32 6, i32* %64, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %65 = getelementptr inbounds i32, i32* %58, i64 6
  store i32 7, i32* %65, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %66 = getelementptr inbounds i32, i32* %58, i64 7
  store i32 8, i32* %66, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %67 = getelementptr inbounds i32, i32* %58, i64 8
  store i32 9, i32* %67, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %logs.addr, align 8
  store i32 0, i32* %i.addr, align 4
  %68 = load %struct.nish_array*, %struct.nish_array** %logs.addr, align 8
  %69 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 0
  %70 = load i64, i64* %69, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %68, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.1

for.cond.1:
  %73 = load i32, i32* %i.addr, align 4
  %74 = trunc i64 %70 to i32
  %75 = icmp slt i32 %73, %74
  br i1 %75, label %for.body.1, label %for.end.1

for.body.1:
  %76 = load i32, i32* %i.addr, align 4
  %77 = sext i32 %76 to i64
  %78 = bitcast i8* %72 to i32*
  %79 = getelementptr inbounds i32, i32* %78, i64 %77
  %80 = load i32, i32* %79, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %81 = load i32, i32* %i.addr, align 4
  call void @$ref.0.fr1.i32.void.1(i32 %80, i32 %81)
  br label %for.inc.1

for.inc.1:
  %82 = load i32, i32* %i.addr, align 4
  %83 = add nsw i32 %82, 1
  store i32 %83, i32* %i.addr, align 4
  br label %for.cond.1

for.end.1:
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 9, i64* %84, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %85 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 9, i64* %85, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast [9 x i32]* %arr.data.2 to i8*
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %86, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %88 = bitcast i8* %86 to i32*
  %89 = getelementptr inbounds i32, i32* %88, i64 0
  store i32 1, i32* %89, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %90 = getelementptr inbounds i32, i32* %88, i64 1
  store i32 2, i32* %90, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %91 = getelementptr inbounds i32, i32* %88, i64 2
  store i32 3, i32* %91, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %92 = getelementptr inbounds i32, i32* %88, i64 3
  store i32 4, i32* %92, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %93 = getelementptr inbounds i32, i32* %88, i64 4
  store i32 5, i32* %93, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %94 = getelementptr inbounds i32, i32* %88, i64 5
  store i32 6, i32* %94, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %95 = getelementptr inbounds i32, i32* %88, i64 6
  store i32 7, i32* %95, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %96 = getelementptr inbounds i32, i32* %88, i64 7
  store i32 8, i32* %96, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %97 = getelementptr inbounds i32, i32* %88, i64 8
  store i32 9, i32* %97, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %names.addr, align 8
  store i32 0, i32* %i.addr.1, align 4
  %98 = load %struct.nish_array*, %struct.nish_array** %names.addr, align 8
  %99 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 0
  %100 = load i64, i64* %99, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %101 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %98, i64 0, i32 2
  %102 = load i8*, i8** %101, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond.2

for.cond.2:
  %103 = load i32, i32* %i.addr.1, align 4
  %104 = trunc i64 %100 to i32
  %105 = icmp slt i32 %103, %104
  br i1 %105, label %for.body.2, label %for.end.2

for.body.2:
  %106 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %107 = load i8*, i8** %106, align 8
  %108 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %109 = load i64, i64* %108, align 8
  %110 = load i32, i32* %i.addr.1, align 4
  %111 = sext i32 %110 to i64
  %112 = bitcast i8* %102 to i32*
  %113 = getelementptr inbounds i32, i32* %112, i64 %111
  %114 = load i32, i32* %113, align 4, !alias.scope !4, !noalias !3, !tbaa !14
  %115 = load i32, i32* %i.addr.1, align 4
  %116 = call i64 @nish_arena_mark()
  %117 = call i8* @$ref.0.fr1.i32.str.2(i32 %114, i32 %115)
  %118 = call i8* @nish_arena_keep(i64 %116, i8* %117)
  call void @nish_print(i8* %118)
  %119 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %120 = load i8*, i8** %119, align 8
  %121 = icmp eq i8* %120, %107
  br i1 %121, label %pass.rewind, label %pass.free

pass.rewind:
  %122 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %109, i64* %122, align 8
  br label %pass.done

pass.free:
  %123 = ptrtoint i8* %107 to i64
  %124 = add i64 %123, %109
  call void @nish_arena_release(i64 %124)
  br label %pass.done

pass.done:
  br label %for.inc.2

for.inc.2:
  %125 = load i32, i32* %i.addr.1, align 4
  %126 = add nsw i32 %125, 1
  store i32 %126, i32* %i.addr.1, align 4
  br label %for.cond.2

for.end.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0(i32 noundef %$t, i32 noundef %$a0) #0 {
entry:
  %tab.i = and i32 %$t, 15
  %tab.x = zext i32 %tab.i to i64
  %tab.p = getelementptr inbounds [16 x i32 (i32)*], [16 x i32 (i32)*]* @$ref.0.fr1.i32.i32.0.tab, i64 0, i64 %tab.x
  %tab.f = load i32 (i32)*, i32 (i32)** %tab.p
  %tab.r = tail call i32 %tab.f(i32 %$a0)
  ret i32 %tab.r
}

define internal void @$ref.0.fr1.i32.void.1(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  %tab.i = and i32 %$t, 15
  %tab.x = zext i32 %tab.i to i64
  %tab.p = getelementptr inbounds [16 x void (i32)*], [16 x void (i32)*]* @$ref.0.fr1.i32.void.1.tab, i64 0, i64 %tab.x
  %tab.f = load void (i32)*, void (i32)** %tab.p
  call void %tab.f(i32 %$a0)
  ret void
}

define internal noundef nonnull align 8 i8* @$ref.0.fr1.i32.str.2(i32 noundef %$t, i32 noundef %$a0) #1 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
    i32 4, label %sw.case.3
    i32 5, label %sw.case.4
    i32 6, label %sw.case.5
    i32 7, label %sw.case.6
    i32 8, label %sw.case.7
  ]

sw.case:
  %0 = call i64 @nish_arena_mark()
  %1 = call i8* @name0(i32 %$a0)
  %2 = call i8* @nish_arena_keep(i64 %0, i8* %1)
  ret i8* %2

sw.case.1:
  %3 = call i64 @nish_arena_mark()
  %4 = call i8* @name1(i32 %$a0)
  %5 = call i8* @nish_arena_keep(i64 %3, i8* %4)
  ret i8* %5

sw.case.2:
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @name2(i32 %$a0)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  ret i8* %8

sw.case.3:
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @name3(i32 %$a0)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  ret i8* %11

sw.case.4:
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @name4(i32 %$a0)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  ret i8* %14

sw.case.5:
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @name5(i32 %$a0)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  ret i8* %17

sw.case.6:
  %18 = call i64 @nish_arena_mark()
  %19 = call i8* @name6(i32 %$a0)
  %20 = call i8* @nish_arena_keep(i64 %18, i8* %19)
  ret i8* %20

sw.case.7:
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @name7(i32 %$a0)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  ret i8* %23

sw.default:
  %24 = call i64 @nish_arena_mark()
  %25 = call i8* @name8(i32 %$a0)
  %26 = call i8* @nish_arena_keep(i64 %24, i8* %25)
  ret i8* %26
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!15, !16, !17, !18, !19}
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
!13 = !{!"element i32", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
