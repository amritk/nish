%struct.Shape = type {}
%struct.E = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%struct.Visitor = type { i32 }
%struct.Holder = type { i32, i32 }
%struct.Pair = type {}
%struct.P = type {}
%struct.Q = type {}
%struct.Box$i32 = type { i32, i32 }
%struct.Box$str = type { i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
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

define internal noundef i32 @E.id(%struct.E* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 500, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @A.id(%struct.A* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 100, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @B.id(%struct.B* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 200, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @C.id(%struct.C* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 300, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @Visitor.id(%struct.Visitor* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.B*
  %2 = bitcast %struct.B* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  %5 = call i32 @Visitor.see(%struct.Visitor* %this, { i32, %struct.Shape* } %4)
  %6 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %5, i32 %k)
  %7 = extractvalue { i32, i1 } %6, 0
  %8 = extractvalue { i32, i1 } %6, 1
  br i1 %8, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %7

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @Visitor.see(%struct.Visitor* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 6)
  ret i32 %0
}

define internal noundef i32 @measure({ i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } %s, i32 7)
  ret i32 %0
}

define internal void @Holder.constructor(%struct.Holder* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !4
  %1 = call i8* @nish_alloc_struct(i64 0)
  %2 = bitcast i8* %1 to %struct.C*
  %3 = bitcast %struct.C* %2 to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  %6 = call i32 @measure({ i32, %struct.Shape* } %5)
  %7 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 0
  store i32 %6, i32* %7, align 4, !tbaa !5
  ret void
}

define internal noundef i32 @P.both(%struct.P* noundef nonnull readonly align 8 nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 8)
  ret i32 %0
}

define internal noundef i32 @Q.both(%struct.Q* noundef nonnull readonly align 8 nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 9)
  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 1000)
  %2 = extractvalue { i32, i1 } %1, 0
  %3 = extractvalue { i32, i1 } %1, 1
  br i1 %3, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %2

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @run({ i32, %struct.Pair* } noundef %p, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Pair.both.3({ i32, %struct.Pair* } %p, { i32, %struct.Shape* } %s)
  ret i32 %0
}

define internal noundef i32 @loops(i32 noundef %n) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %sum.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %t.addr = alloca { i32, %struct.Shape* }, align 8
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  store i32 0, i32* %sum.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %i.addr, align 4
  %6 = icmp slt i32 %5, %n
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %sum.addr, align 4
  %8 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %9 = call i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } %8, i32 0)
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %9)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  %13 = srem i32 %11, 100000
  store i32 %13, i32* %sum.addr, align 4
  %14 = load i32, i32* %i.addr, align 4
  %15 = icmp eq i32 %14, 1
  br i1 %15, label %if.then, label %if.else

if.then:
  %16 = call i8* @nish_alloc_struct(i64 0)
  %17 = bitcast i8* %16 to %struct.B*
  %18 = bitcast %struct.B* %17 to %struct.Shape*
  %19 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %20 = insertvalue { i32, %struct.Shape* } %19, %struct.Shape* %18, 1
  store { i32, %struct.Shape* } %20, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.else:
  %21 = load i32, i32* %i.addr, align 4
  %22 = icmp eq i32 %21, 2
  br i1 %22, label %if.then.1, label %if.end.1

if.then.1:
  %23 = call i8* @nish_alloc_struct(i64 0)
  %24 = bitcast i8* %23 to %struct.C*
  %25 = bitcast %struct.C* %24 to %struct.Shape*
  %26 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %27 = insertvalue { i32, %struct.Shape* } %26, %struct.Shape* %25, 1
  store { i32, %struct.Shape* } %27, { i32, %struct.Shape* }* %t.addr, align 8
  %28 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %t.addr, align 8
  store { i32, %struct.Shape* } %28, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end.1

if.end.1:
  br label %if.end

if.end:
  br label %for.inc

for.inc:
  %29 = load i32, i32* %i.addr, align 4
  %30 = add nsw i32 %29, 1
  store i32 %30, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %31 = load i32, i32* %sum.addr, align 4
  ret i32 %31

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @early(i32 noundef %k) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %s.addr.1 = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  switch i32 %k, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.E*
  %2 = bitcast %struct.E* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %6 = call i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } %5, i32 %k)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6

sw.default:
  %7 = icmp sgt i32 %k, 5
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  %8 = call i8* @nish_alloc_struct(i64 0)
  %9 = bitcast i8* %8 to %struct.A*
  %10 = bitcast %struct.A* %9 to %struct.Shape*
  %11 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %12 = insertvalue { i32, %struct.Shape* } %11, %struct.Shape* %10, 1
  br label %cond.end

cond.false:
  %13 = call i8* @nish_alloc_struct(i64 4)
  %14 = bitcast i8* %13 to %struct.Visitor*
  %15 = getelementptr inbounds %struct.Visitor, %struct.Visitor* %14, i32 0, i32 0
  store i32 0, i32* %15, align 4
  %16 = bitcast %struct.Visitor* %14 to %struct.Shape*
  %17 = insertvalue { i32, %struct.Shape* } undef, i32 5, 0
  %18 = insertvalue { i32, %struct.Shape* } %17, %struct.Shape* %16, 1
  br label %cond.end

cond.end:
  %19 = phi { i32, %struct.Shape* } [ %12, %cond.true ], [ %18, %cond.false ]
  store { i32, %struct.Shape* } %19, { i32, %struct.Shape* }* %s.addr.1, align 8
  %20 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr.1, align 8
  %21 = call i32 @$dyn.0.Shape.id.6({ i32, %struct.Shape* } %20, i32 %k)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %21
}

define noundef i32 @nish_main() #0 {
entry:
  %h.addr = alloca %struct.Holder*, align 8
  %Holder.obj = alloca %struct.Holder, align 8
  %b.addr = alloca %struct.Box$i32*, align 8
  %Box$i32.obj = alloca %struct.Box$i32, align 8
  %c.addr = alloca %struct.Box$str*, align 8
  %Box$str.obj = alloca %struct.Box$str, align 8
  %v.addr = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Holder.constructor(%struct.Holder* %Holder.obj)
  store %struct.Holder* %Holder.obj, %struct.Holder** %h.addr, align 8
  %0 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %0, i32 0, i32 0
  %2 = load i32, i32* %1, align 4, !tbaa !5
  %3 = call i8* @nish_str_from_i32(i32 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 0)
  %7 = bitcast i8* %6 to %struct.A*
  %8 = bitcast %struct.A* %7 to %struct.Shape*
  %9 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %10 = insertvalue { i32, %struct.Shape* } %9, %struct.Shape* %8, 1
  %11 = call i32 @Holder.add$i32(%struct.Holder* %5, { i32, %struct.Shape* } %10, i32 1)
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* %4, i8* %12)
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %15 = load %struct.Holder*, %struct.Holder** %h.addr, align 8
  %16 = call i8* @nish_alloc_struct(i64 0)
  %17 = bitcast i8* %16 to %struct.B*
  %18 = bitcast %struct.B* %17 to %struct.Shape*
  %19 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %20 = insertvalue { i32, %struct.Shape* } %19, %struct.Shape* %18, 1
  %21 = call i32 @Holder.add$str(%struct.Holder* %15, { i32, %struct.Shape* } %20, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %14, i8* %22)
  call void @nish_print(i8* %23)
  %24 = call i8* @nish_alloc_struct(i64 0)
  %25 = bitcast i8* %24 to %struct.E*
  %26 = bitcast %struct.E* %25 to %struct.Shape*
  %27 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %28 = insertvalue { i32, %struct.Shape* } %27, %struct.Shape* %26, 1
  call void @Box$i32.constructor(%struct.Box$i32* %Box$i32.obj, i32 1, { i32, %struct.Shape* } %28)
  store %struct.Box$i32* %Box$i32.obj, %struct.Box$i32** %b.addr, align 8
  %29 = call i8* @nish_alloc_struct(i64 0)
  %30 = bitcast i8* %29 to %struct.A*
  %31 = bitcast %struct.A* %30 to %struct.Shape*
  %32 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %33 = insertvalue { i32, %struct.Shape* } %32, %struct.Shape* %31, 1
  call void @Box$str.constructor(%struct.Box$str* %Box$str.obj, i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), { i32, %struct.Shape* } %33)
  store %struct.Box$str* %Box$str.obj, %struct.Box$str** %c.addr, align 8
  %34 = load %struct.Box$i32*, %struct.Box$i32** %b.addr, align 8
  %35 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %34, i32 0, i32 1
  %36 = load i32, i32* %35, align 4, !tbaa !7
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = load %struct.Box$str*, %struct.Box$str** %c.addr, align 8
  %40 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %39, i32 0, i32 1
  %41 = load i32, i32* %40, align 4, !tbaa !10
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %38, i8* %42)
  %44 = call i8* @nish_str_concat(i8* %43, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %45 = load %struct.Box$i32*, %struct.Box$i32** %b.addr, align 8
  %46 = call i8* @nish_alloc_struct(i64 0)
  %47 = bitcast i8* %46 to %struct.C*
  %48 = bitcast %struct.C* %47 to %struct.Shape*
  %49 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %50 = insertvalue { i32, %struct.Shape* } %49, %struct.Shape* %48, 1
  %51 = call i32 @Box$i32.use(%struct.Box$i32* %45, { i32, %struct.Shape* } %50)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* %44, i8* %52)
  %54 = call i8* @nish_str_concat(i8* %53, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %55 = load %struct.Box$str*, %struct.Box$str** %c.addr, align 8
  %56 = call i8* @nish_alloc_struct(i64 0)
  %57 = bitcast i8* %56 to %struct.B*
  %58 = bitcast %struct.B* %57 to %struct.Shape*
  %59 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %60 = insertvalue { i32, %struct.Shape* } %59, %struct.Shape* %58, 1
  %61 = call i32 @Box$str.use(%struct.Box$str* %55, { i32, %struct.Shape* } %60)
  %62 = call i8* @nish_str_from_i32(i32 %61)
  %63 = call i8* @nish_str_concat(i8* %54, i8* %62)
  call void @nish_print(i8* %63)
  %64 = call i8* @nish_alloc_struct(i64 4)
  %65 = bitcast i8* %64 to %struct.Visitor*
  %66 = getelementptr inbounds %struct.Visitor, %struct.Visitor* %65, i32 0, i32 0
  store i32 0, i32* %66, align 4
  %67 = bitcast %struct.Visitor* %65 to %struct.Shape*
  %68 = insertvalue { i32, %struct.Shape* } undef, i32 5, 0
  %69 = insertvalue { i32, %struct.Shape* } %68, %struct.Shape* %67, 1
  store { i32, %struct.Shape* } %69, { i32, %struct.Shape* }* %v.addr, align 8
  %70 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %v.addr, align 8
  %71 = call i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } %70, i32 1)
  %72 = call i8* @nish_str_from_i32(i32 %71)
  %73 = call i8* @nish_str_concat(i8* %72, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %74 = call i8* @nish_alloc_struct(i64 0)
  %75 = bitcast i8* %74 to %struct.P*
  %76 = bitcast %struct.P* %75 to %struct.Pair*
  %77 = insertvalue { i32, %struct.Pair* } undef, i32 1, 0
  %78 = insertvalue { i32, %struct.Pair* } %77, %struct.Pair* %76, 1
  %79 = call i8* @nish_alloc_struct(i64 0)
  %80 = bitcast i8* %79 to %struct.A*
  %81 = bitcast %struct.A* %80 to %struct.Shape*
  %82 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %83 = insertvalue { i32, %struct.Shape* } %82, %struct.Shape* %81, 1
  %84 = call i32 @run({ i32, %struct.Pair* } %78, { i32, %struct.Shape* } %83)
  %85 = call i8* @nish_str_from_i32(i32 %84)
  %86 = call i8* @nish_str_concat(i8* %73, i8* %85)
  %87 = call i8* @nish_str_concat(i8* %86, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %88 = call i8* @nish_alloc_struct(i64 0)
  %89 = bitcast i8* %88 to %struct.Q*
  %90 = bitcast %struct.Q* %89 to %struct.Pair*
  %91 = insertvalue { i32, %struct.Pair* } undef, i32 2, 0
  %92 = insertvalue { i32, %struct.Pair* } %91, %struct.Pair* %90, 1
  %93 = call i8* @nish_alloc_struct(i64 0)
  %94 = bitcast i8* %93 to %struct.E*
  %95 = bitcast %struct.E* %94 to %struct.Shape*
  %96 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %97 = insertvalue { i32, %struct.Shape* } %96, %struct.Shape* %95, 1
  %98 = call i32 @run({ i32, %struct.Pair* } %92, { i32, %struct.Shape* } %97)
  %99 = call i8* @nish_str_from_i32(i32 %98)
  %100 = call i8* @nish_str_concat(i8* %87, i8* %99)
  call void @nish_print(i8* %100)
  %101 = call i32 @loops(i32 5)
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* %102, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %104 = call i32 @early(i32 1)
  %105 = call i8* @nish_str_from_i32(i32 %104)
  %106 = call i8* @nish_str_concat(i8* %103, i8* %105)
  %107 = call i8* @nish_str_concat(i8* %106, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %108 = call i32 @early(i32 2)
  %109 = call i8* @nish_str_from_i32(i32 %108)
  %110 = call i8* @nish_str_concat(i8* %107, i8* %109)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %112 = call i32 @early(i32 9)
  %113 = call i8* @nish_str_from_i32(i32 %112)
  %114 = call i8* @nish_str_concat(i8* %111, i8* %113)
  call void @nish_print(i8* %114)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @Box$i32.constructor(%struct.Box$i32* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %v, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !7
  %1 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 0
  store i32 %v, i32* %1, align 4, !tbaa !11
  %2 = call i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } %s, i32 4)
  %3 = getelementptr inbounds %struct.Box$i32, %struct.Box$i32* %this, i32 0, i32 1
  store i32 %2, i32* %3, align 4, !tbaa !7
  ret void
}

define internal noundef i32 @Box$i32.use(%struct.Box$i32* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } %s, i32 5)
  ret i32 %0
}

define internal void @Box$str.constructor(%struct.Box$str* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %v, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !10
  %1 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %this, i32 0, i32 0
  store i8* %v, i8** %1, align 8, !tbaa !12
  %2 = call i32 @$dyn.0.Shape.id.8({ i32, %struct.Shape* } %s, i32 4)
  %3 = getelementptr inbounds %struct.Box$str, %struct.Box$str* %this, i32 0, i32 1
  store i32 %2, i32* %3, align 4, !tbaa !10
  ret void
}

define internal noundef i32 @Box$str.use(%struct.Box$str* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 5)
  ret i32 %0
}

define internal noundef i32 @Holder.add$i32(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i32, %struct.Shape* } noundef %s, i32 noundef %x) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.8({ i32, %struct.Shape* } %s, i32 3)
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %2 = load i32, i32* %1, align 4, !tbaa !4
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %2)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %4

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @Holder.add$str(%struct.Holder* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i32, %struct.Shape* } noundef %s, i8* noundef nonnull noalias readonly align 8 nocapture %x) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 3)
  %1 = getelementptr inbounds %struct.Holder, %struct.Holder* %this, i32 0, i32 1
  %2 = load i32, i32* %1, align 4, !tbaa !4
  %3 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 %2)
  %4 = extractvalue { i32, i1 } %3, 0
  %5 = extractvalue { i32, i1 } %3, 1
  br i1 %5, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %4

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.B*
  %2 = call i32 @B.id(%struct.B* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.C*
  %2 = call i32 @C.id(%struct.C* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
    i32 4, label %sw.case.3
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.B*
  %3 = call i32 @B.id(%struct.B* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.C*
  %6 = call i32 @C.id(%struct.C* %5, i32 %$a0)
  ret i32 %6

sw.case.2:
  %7 = extractvalue { i32, %struct.Shape* } %$d, 1
  %8 = bitcast %struct.Shape* %7 to %struct.A*
  %9 = call i32 @A.id(%struct.A* %8, i32 %$a0)
  ret i32 %9

sw.case.3:
  %10 = extractvalue { i32, %struct.Shape* } %$d, 1
  %11 = bitcast %struct.Shape* %10 to %struct.E*
  %12 = call i32 @E.id(%struct.E* %11, i32 %$a0)
  ret i32 %12

sw.default:
  %13 = extractvalue { i32, %struct.Shape* } %$d, 1
  %14 = bitcast %struct.Shape* %13 to %struct.Visitor*
  %15 = call i32 @Visitor.id(%struct.Visitor* %14, i32 %$a0)
  ret i32 %15
}

define internal noundef i32 @$dyn.0.Pair.both.3({ i32, %struct.Pair* } noundef %$d, { i32, %struct.Shape* } noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Pair* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Pair* } %$d, 1
  %2 = bitcast %struct.Pair* %1 to %struct.P*
  %3 = call i32 @P.both(%struct.P* %2, { i32, %struct.Shape* } %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Pair* } %$d, 1
  %5 = bitcast %struct.Pair* %4 to %struct.Q*
  %6 = call i32 @Q.both(%struct.Q* %5, { i32, %struct.Shape* } %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.B*
  %3 = call i32 @B.id(%struct.B* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.C*
  %6 = call i32 @C.id(%struct.C* %5, i32 %$a0)
  ret i32 %6

sw.default:
  %7 = extractvalue { i32, %struct.Shape* } %$d, 1
  %8 = bitcast %struct.Shape* %7 to %struct.A*
  %9 = call i32 @A.id(%struct.A* %8, i32 %$a0)
  ret i32 %9
}

define internal noundef i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.E*
  %2 = call i32 @E.id(%struct.E* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.6({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 3, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.Visitor*
  %6 = call i32 @Visitor.id(%struct.Visitor* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.Visitor*
  %2 = call i32 @Visitor.id(%struct.Visitor* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.8({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.A*
  %2 = call i32 @A.id(%struct.A* %1, i32 %$a0)
  ret i32 %2
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!13, !14, !15, !16, !17}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Holder", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 4}
!5 = !{!3, !2, i64 0}
!6 = !{!"Box$i32", !2, i64 0, !2, i64 4}
!7 = !{!6, !2, i64 4}
!8 = !{!"ptr", !1, i64 0}
!9 = !{!"Box$str", !8, i64 0, !2, i64 8}
!10 = !{!9, !2, i64 8}
!11 = !{!6, !2, i64 0}
!12 = !{!9, !8, i64 0}
!13 = !{i32 8, !"cf-protection-branch", i32 1}
!14 = !{i32 8, !"cf-protection-return", i32 1}
!15 = !{i32 8, !"branch-target-enforcement", i32 1}
!16 = !{i32 8, !"sign-return-address", i32 1}
!17 = !{i32 4, !"probe-stack", !"inline-asm"}
