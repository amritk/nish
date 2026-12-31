%struct.H = type { i32 }
%struct.G = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #5
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0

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

define internal noundef i32 @G.pick(%struct.G* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #0 {
entry:
  ret i32 1
}

define internal noundef nonnull align 8 dereferenceable(4) %struct.G* @makeG() #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.G*
  %2 = getelementptr inbounds %struct.G, %struct.G* %1, i32 0, i32 0
  store i32 1, i32* %2, align 4, !tbaa !4
  ret %struct.G* %1
}

define internal noundef i32 @keep(i32 noundef %k) #0 {
entry:
  ret i32 %k
}

define internal noundef zeroext i1 @elementFieldStore(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %gs, i32 noundef %n) #2 {
entry:
  %j.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %j.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %gs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %gs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, %n
  br i1 %5, label %while.body, label %while.end

while.body:
  %6 = icmp ult i64 0, %1
  br i1 %6, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %7 = bitcast i8* %3 to %struct.G**
  %8 = getelementptr inbounds %struct.G*, %struct.G** %7, i64 0
  %9 = load %struct.G*, %struct.G** %8, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %10 = getelementptr inbounds %struct.G, %struct.G* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4, !tbaa !4
  store i32 %11, i32* %j.addr, align 4
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %12, 1
  store i32 %13, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %14 = load i32, i32* %j.addr, align 4
  %15 = icmp eq i32 %14, 2
  ret i1 %15
}

define internal noundef zeroext i1 @elementMethodStore(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %gs, i32 noundef %n) #2 {
entry:
  %j.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %j.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %gs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %gs, i64 0, i32 2
  %3 = load i8*, i8** %2, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %while.cond

while.cond:
  %4 = load i32, i32* %i.addr, align 4
  %5 = icmp slt i32 %4, %n
  br i1 %5, label %while.body, label %while.end

while.body:
  %6 = icmp ult i64 0, %1
  br i1 %6, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %7 = bitcast i8* %3 to %struct.G**
  %8 = getelementptr inbounds %struct.G*, %struct.G** %7, i64 0
  %9 = load %struct.G*, %struct.G** %8, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %10 = call i32 @G.pick(%struct.G* %9)
  store i32 %10, i32* %j.addr, align 4
  %11 = load i32, i32* %i.addr, align 4
  %12 = add nsw i32 %11, 1
  store i32 %12, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %13 = load i32, i32* %j.addr, align 4
  %14 = icmp eq i32 %13, 2
  ret i1 %14
}

define internal noundef zeroext i1 @callResultStore(i32 noundef %n) #2 {
entry:
  %j.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %j.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = call %struct.G* @makeG()
  %7 = getelementptr inbounds %struct.G, %struct.G* %6, i32 0, i32 0
  %8 = load i32, i32* %7, align 4, !tbaa !4
  store i32 %8, i32* %j.addr, align 4
  %9 = load i32, i32* %i.addr, align 4
  %10 = add nsw i32 %9, 1
  store i32 %10, i32* %i.addr, align 4
  %11 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %12 = load i8*, i8** %11, align 8
  %13 = icmp eq i8* %12, %3
  br i1 %13, label %pass.rewind, label %pass.free

pass.rewind:
  %14 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %14, align 8
  br label %pass.done

pass.free:
  %15 = ptrtoint i8* %3 to i64
  %16 = add i64 %15, %5
  call void @nish_arena_release(i64 %16)
  br label %pass.done

pass.done:
  br label %while.cond

while.end:
  %17 = load i32, i32* %j.addr, align 4
  %18 = icmp eq i32 %17, 2
  call void @nish_arena_release(i64 %arena.mark)
  ret i1 %18
}

define internal noundef zeroext i1 @loopReceiverStore(i32 noundef %n) #2 {
entry:
  %j.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %g.addr = alloca %struct.G*, align 8
  %G.obj = alloca %struct.G, align 8
  store i32 0, i32* %j.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %do.body

do.body:
  %0 = getelementptr inbounds %struct.G, %struct.G* %G.obj, i32 0, i32 0
  store i32 1, i32* %0, align 4, !tbaa !4
  store %struct.G* %G.obj, %struct.G** %g.addr, align 8
  %1 = load %struct.G*, %struct.G** %g.addr, align 8
  %2 = getelementptr inbounds %struct.G, %struct.G* %1, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !4
  store i32 %3, i32* %j.addr, align 4
  %4 = load i32, i32* %i.addr, align 4
  %5 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %4, i32 1)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %6, i32* %i.addr, align 4
  br label %do.cond

do.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = icmp slt i32 %8, %n
  br i1 %9, label %do.body, label %do.end

do.end:
  %10 = load i32, i32* %j.addr, align 4
  %11 = icmp eq i32 %10, 0
  ret i1 %11

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef zeroext i1 @swapStore(i32 noundef %n) #3 {
entry:
  %a.addr = alloca i32, align 4
  %b.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %t.addr = alloca i32, align 4
  store i32 0, i32* %a.addr, align 4
  store i32 1, i32* %b.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  %2 = load i32, i32* %a.addr, align 4
  store i32 %2, i32* %t.addr, align 4
  %3 = load i32, i32* %b.addr, align 4
  store i32 %3, i32* %a.addr, align 4
  %4 = load i32, i32* %t.addr, align 4
  store i32 %4, i32* %b.addr, align 4
  %5 = load i32, i32* %i.addr, align 4
  %6 = add nsw i32 %5, 1
  store i32 %6, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %7 = load i32, i32* %a.addr, align 4
  %8 = icmp eq i32 %7, 2
  ret i1 %8
}

define internal noundef zeroext i1 @selfTernaryStore(i32 noundef %n) #3 {
entry:
  %k.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %k.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load i32, i32* %i.addr, align 4
  %3 = add nsw i32 %2, 1
  store i32 %3, i32* %i.addr, align 4
  br label %for.inc

for.inc:
  %4 = load i32, i32* %k.addr, align 4
  %5 = icmp eq i32 %4, 0
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %6 = load i32, i32* %k.addr, align 4
  br label %cond.end

cond.end:
  %7 = phi i32 [ 1, %cond.true ], [ %6, %cond.false ]
  store i32 %7, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %8 = load i32, i32* %k.addr, align 4
  %9 = icmp eq i32 %8, 2
  ret i1 %9
}

define internal noundef zeroext i1 @bodyLetStore(i32 noundef %n) #3 {
entry:
  %j.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %t.addr = alloca i32, align 4
  store i32 0, i32* %j.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %n
  br i1 %1, label %while.body, label %while.end

while.body:
  store i32 1, i32* %t.addr, align 4
  %2 = load i32, i32* %t.addr, align 4
  store i32 %2, i32* %j.addr, align 4
  store i32 1, i32* %t.addr, align 4
  %3 = load i32, i32* %t.addr, align 4
  %4 = call i32 @keep(i32 %3)
  %5 = load i32, i32* %i.addr, align 4
  %6 = add nsw i32 %5, 1
  store i32 %6, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %7 = load i32, i32* %j.addr, align 4
  %8 = icmp eq i32 %7, 2
  ret i1 %8
}

define internal noundef zeroext i1 @nameUsedTwice(%struct.H* noundef nonnull align 8 dereferenceable(4) nocapture %h, i32 noundef %n) #2 {
entry:
  %i.addr = alloca i32, align 4
  %h.addr = alloca %struct.H*, align 8
  %H.obj = alloca %struct.H, align 8
  %0 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !18
  store i32 0, i32* %i.addr, align 4
  br label %while.cond

while.cond:
  %1 = load i32, i32* %i.addr, align 4
  %2 = icmp slt i32 %1, %n
  br i1 %2, label %while.body, label %while.end

while.body:
  %3 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 1, i32* %3, align 4, !tbaa !18
  %4 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  store i32 2, i32* %4, align 4, !tbaa !18
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp sgt i32 %5, 0
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = getelementptr inbounds %struct.H, %struct.H* %H.obj, i32 0, i32 0
  store i32 0, i32* %7, align 4, !tbaa !18
  store %struct.H* %H.obj, %struct.H** %h.addr, align 8
  %8 = load %struct.H*, %struct.H** %h.addr, align 8
  %9 = getelementptr inbounds %struct.H, %struct.H* %8, i32 0, i32 0
  %10 = load i32, i32* %9, align 4, !tbaa !18
  %11 = call i32 @keep(i32 %10)
  br label %if.end

if.end:
  %12 = load i32, i32* %i.addr, align 4
  %13 = add nsw i32 %12, 1
  store i32 %13, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %14 = getelementptr inbounds %struct.H, %struct.H* %h, i32 0, i32 0
  %15 = load i32, i32* %14, align 4, !tbaa !18
  %16 = icmp eq i32 %15, 1
  ret i1 %16
}

define internal noundef zeroext i1 @indexDeclaredInLoop(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %hs, i32 noundef %n) #2 {
entry:
  %i.addr = alloca i32, align 4
  %first.addr = alloca i32, align 4
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %2 = icmp ult i64 0, %1
  br i1 %2, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %1)
  unreachable

bounds.ok:
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %4 = load i8*, i8** %3, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %5 = bitcast i8* %4 to %struct.H**
  %6 = getelementptr inbounds %struct.H*, %struct.H** %5, i64 0
  %7 = load %struct.H*, %struct.H** %6, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %8 = getelementptr inbounds %struct.H, %struct.H* %7, i32 0, i32 0
  store i32 0, i32* %8, align 4, !tbaa !18
  store i32 0, i32* %i.addr, align 4
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %10 = load i8*, i8** %9, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  br label %while.cond

while.cond:
  %11 = load i32, i32* %i.addr, align 4
  %12 = icmp slt i32 %11, %n
  br i1 %12, label %while.body, label %while.end

while.body:
  store i32 0, i32* %first.addr, align 4
  %13 = load i32, i32* %first.addr, align 4
  %14 = sext i32 %13 to i64
  %15 = bitcast i8* %10 to %struct.H**
  %16 = getelementptr inbounds %struct.H*, %struct.H** %15, i64 %14
  %17 = load %struct.H*, %struct.H** %16, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %18 = getelementptr inbounds %struct.H, %struct.H* %17, i32 0, i32 0
  store i32 1, i32* %18, align 4, !tbaa !18
  %19 = load i32, i32* %i.addr, align 4
  %20 = add nsw i32 %19, 1
  store i32 %20, i32* %i.addr, align 4
  br label %while.cond

while.end:
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs, i64 0, i32 2
  %22 = load i8*, i8** %21, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %23 = bitcast i8* %22 to %struct.H**
  %24 = getelementptr inbounds %struct.H*, %struct.H** %23, i64 0
  %25 = load %struct.H*, %struct.H** %24, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %26 = getelementptr inbounds %struct.H, %struct.H* %25, i32 0, i32 0
  %27 = load i32, i32* %26, align 4, !tbaa !18
  %28 = icmp eq i32 %27, 2
  ret i1 %28
}

define void @nish_main() #2 {
entry:
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [1 x %struct.G*], align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [1 x %struct.G*], align 8
  %H.obj = alloca %struct.H, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [1 x %struct.H*], align 8
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.G*
  %2 = getelementptr inbounds %struct.G, %struct.G* %1, i32 0, i32 0
  store i32 1, i32* %2, align 4, !tbaa !4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 1, i64* %3, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 1, i64* %4, align 8, !alias.scope !8, !noalias !9, !tbaa !19
  %5 = bitcast [1 x %struct.G*]* %arr.data to i8*
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %5, i8** %6, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %7 = bitcast i8* %5 to %struct.G**
  %8 = getelementptr inbounds %struct.G*, %struct.G** %7, i64 0
  store %struct.G* %1, %struct.G** %8, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %9 = call i1 @elementFieldStore(%struct.nish_array* %arr.hdr, i32 2)
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %10)
  %11 = call i8* @nish_alloc_struct(i64 4)
  %12 = bitcast i8* %11 to %struct.G*
  %13 = getelementptr inbounds %struct.G, %struct.G* %12, i32 0, i32 0
  store i32 1, i32* %13, align 4, !tbaa !4
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 1, i64* %14, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 1, i64* %15, align 8, !alias.scope !8, !noalias !9, !tbaa !19
  %16 = bitcast [1 x %struct.G*]* %arr.data.1 to i8*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %18 = bitcast i8* %16 to %struct.G**
  %19 = getelementptr inbounds %struct.G*, %struct.G** %18, i64 0
  store %struct.G* %12, %struct.G** %19, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %20 = call i1 @elementMethodStore(%struct.nish_array* %arr.hdr.1, i32 2)
  %21 = select i1 %20, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %21)
  %22 = call i1 @callResultStore(i32 2)
  %23 = select i1 %22, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %23)
  %24 = call i1 @loopReceiverStore(i32 2)
  %25 = select i1 %24, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %25)
  %26 = call i1 @swapStore(i32 2)
  %27 = select i1 %26, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %27)
  %28 = call i1 @selfTernaryStore(i32 2)
  %29 = select i1 %28, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %29)
  %30 = call i1 @bodyLetStore(i32 2)
  %31 = select i1 %30, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %31)
  %32 = getelementptr inbounds %struct.H, %struct.H* %H.obj, i32 0, i32 0
  store i32 0, i32* %32, align 4, !tbaa !18
  %33 = call i1 @nameUsedTwice(%struct.H* %H.obj, i32 2)
  %34 = select i1 %33, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %34)
  %35 = call i8* @nish_alloc_struct(i64 4)
  %36 = bitcast i8* %35 to %struct.H*
  %37 = getelementptr inbounds %struct.H, %struct.H* %36, i32 0, i32 0
  store i32 0, i32* %37, align 4, !tbaa !18
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 1, i64* %38, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %39 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 1, i64* %39, align 8, !alias.scope !8, !noalias !9, !tbaa !19
  %40 = bitcast [1 x %struct.H*]* %arr.data.2 to i8*
  %41 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %40, i8** %41, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %42 = bitcast i8* %40 to %struct.H**
  %43 = getelementptr inbounds %struct.H*, %struct.H** %42, i64 0
  store %struct.H* %36, %struct.H** %43, align 8, !alias.scope !9, !noalias !8, !tbaa !16
  %44 = call i1 @indexDeclaredInLoop(%struct.nish_array* %arr.hdr.2, i32 2)
  %45 = select i1 %44, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %45)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!20, !21, !22, !23, !24}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"G", !2, i64 0}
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
!14 = !{!12, !11, i64 16}
!15 = !{!"element ptr", !1, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{!"H", !2, i64 0}
!18 = !{!17, !2, i64 0}
!19 = !{!12, !10, i64 8}
!20 = !{i32 8, !"cf-protection-branch", i32 1}
!21 = !{i32 8, !"cf-protection-return", i32 1}
!22 = !{i32 8, !"branch-target-enforcement", i32 1}
!23 = !{i32 8, !"sign-return-address", i32 1}
!24 = !{i32 4, !"probe-stack", !"inline-asm"}
