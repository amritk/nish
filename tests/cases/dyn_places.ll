%struct.Shape = type {}
%struct.A = type {}
%struct.B = type {}
%struct.C = type {}
%struct.D = type {}
%struct.Base = type { i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #1
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2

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

define internal noundef i32 @D.id(%struct.D* noundef nonnull readonly align 8 nocapture %this, i32 noundef %k) #0 {
entry:
  %0 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 400, i32 %k)
  %1 = extractvalue { i32, i1 } %0, 0
  %2 = extractvalue { i32, i1 } %0, 1
  br i1 %2, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %1

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @oneLocal() #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %A.obj = alloca %struct.A, align 8
  %0 = bitcast %struct.A* %A.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  store { i32, %struct.Shape* } %2, { i32, %struct.Shape* }* %s.addr, align 8
  %3 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %4 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %3, i32 1)
  ret i32 %4
}

define internal noundef i32 @reassigned(i32 noundef %n) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = icmp sgt i32 %n, 2
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = call i8* @nish_alloc_struct(i64 0)
  %7 = bitcast i8* %6 to %struct.B*
  %8 = bitcast %struct.B* %7 to %struct.Shape*
  %9 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %10 = insertvalue { i32, %struct.Shape* } %9, %struct.Shape* %8, 1
  store { i32, %struct.Shape* } %10, { i32, %struct.Shape* }* %s.addr, align 8
  br label %if.end

if.end:
  %11 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %12 = call i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } %11, i32 2)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %12
}

define internal noundef i32 @param({ i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 3)
  ret i32 %0
}

define internal noundef { i32, %struct.Shape* } @make(i32 noundef %n) #1 {
entry:
  %0 = icmp sgt i32 %n, 2
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 0)
  %2 = bitcast i8* %1 to %struct.C*
  %3 = bitcast %struct.C* %2 to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  ret { i32, %struct.Shape* } %5

if.end:
  %6 = call i8* @nish_alloc_struct(i64 0)
  %7 = bitcast i8* %6 to %struct.D*
  %8 = bitcast %struct.D* %7 to %struct.Shape*
  %9 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %10 = insertvalue { i32, %struct.Shape* } %9, %struct.Shape* %8, 1
  ret { i32, %struct.Shape* } %10
}

define internal noundef { i32, %struct.Shape* } @arrowMake(i32 noundef %n) #1 {
entry:
  %0 = icmp sgt i32 %n, 2
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = call i8* @nish_alloc_struct(i64 0)
  %2 = bitcast i8* %1 to %struct.B*
  %3 = bitcast %struct.B* %2 to %struct.Shape*
  %4 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %5 = insertvalue { i32, %struct.Shape* } %4, %struct.Shape* %3, 1
  br label %cond.end

cond.false:
  %6 = call i8* @nish_alloc_struct(i64 0)
  %7 = bitcast i8* %6 to %struct.D*
  %8 = bitcast %struct.D* %7 to %struct.Shape*
  %9 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %10 = insertvalue { i32, %struct.Shape* } %9, %struct.Shape* %8, 1
  br label %cond.end

cond.end:
  %11 = phi { i32, %struct.Shape* } [ %5, %cond.true ], [ %10, %cond.false ]
  ret { i32, %struct.Shape* } %11
}

define internal noundef i32 @through(i32 noundef %n) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %t.addr = alloca { i32, %struct.Shape* }, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i32, %struct.Shape* } @make(i32 %n)
  store { i32, %struct.Shape* } %0, { i32, %struct.Shape* }* %s.addr, align 8
  %1 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  store { i32, %struct.Shape* } %1, { i32, %struct.Shape* }* %t.addr, align 8
  %2 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %t.addr, align 8
  %3 = call i32 @$dyn.0.Shape.id.3({ i32, %struct.Shape* } %2, i32 4)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %3
}

define internal noundef i32 @captured(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
  %B.obj = alloca %struct.B, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.B* %B.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  store { i32, %struct.Shape* } %2, { i32, %struct.Shape* }* %s.addr, align 8
  %3 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %4 = call %struct.nish_array* @nish.map$i32$i32$fn.15.captured$arrow0(%struct.nish_array* %xs, { i32, %struct.Shape* } %3)
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  %8 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %9 = call i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } %8, i32 5)
  %10 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %7, i32 %9)
  %11 = extractvalue { i32, i1 } %10, 0
  %12 = extractvalue { i32, i1 } %10, 1
  br i1 %12, label %ovf.fail, label %ovf.ok

ovf.ok:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %11

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define internal noundef i32 @capturedParam({ i32, %struct.Shape* } noundef %s, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_array* @nish.map$i32$i32$fn.20.capturedParam$arrow0(%struct.nish_array* %xs, { i32, %struct.Shape* } %s)
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 0, %2
  br i1 %3, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %2)
  unreachable

bounds.ok:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %0, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 0
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define internal noundef i32 @byRef({ i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 7)
  ret i32 %0
}

define internal noundef i32 @pick(i32 noundef %n) #2 {
entry:
  %0 = icmp sgt i32 %n, 2
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ 2, %cond.true ], [ 1, %cond.false ]
  ret i32 %1
}

define internal noundef i32 @later({ i32, %struct.Shape* } noundef %s, i32 noundef %k) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } %s, i32 %k)
  ret i32 %0
}

define internal noundef i32 @Base.take(%struct.Base* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 10)
  ret i32 %0
}

define internal void @Base.constructor(%struct.Base* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = getelementptr inbounds %struct.Base, %struct.Base* %this, i32 0, i32 0
  store i32 0, i32* %0, align 4, !tbaa !16
  %1 = call i32 @$dyn.0.Shape.id.6({ i32, %struct.Shape* } %s, i32 12)
  %2 = getelementptr inbounds %struct.Base, %struct.Base* %this, i32 0, i32 0
  store i32 %1, i32* %2, align 4, !tbaa !16
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i32], align 8
  %A.obj = alloca %struct.A, align 8
  %C.obj = alloca %struct.C, align 8
  %A.obj.1 = alloca %struct.A, align 8
  %A.obj.2 = alloca %struct.A, align 8
  %D.obj = alloca %struct.D, align 8
  %D.obj.1 = alloca %struct.D, align 8
  %D.obj.2 = alloca %struct.D, align 8
  %A.obj.3 = alloca %struct.A, align 8
  %A.obj.4 = alloca %struct.A, align 8
  %B.obj = alloca %struct.B, align 8
  %base.addr = alloca %struct.Base*, align 8
  %Base.obj = alloca %struct.Base, align 8
  %D.obj.3 = alloca %struct.D, align 8
  %A.obj.5 = alloca %struct.A, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %2 = bitcast [3 x i32]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %4 = bitcast i8* %2 to i32*
  %5 = getelementptr inbounds i32, i32* %4, i64 0
  store i32 1, i32* %5, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %6 = getelementptr inbounds i32, i32* %4, i64 1
  store i32 2, i32* %6, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %7 = getelementptr inbounds i32, i32* %4, i64 2
  store i32 3, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %8 = call i32 @oneLocal()
  %9 = call i8* @nish_str_from_i32(i32 %8)
  call void @nish_print(i8* %9)
  %10 = call i32 @reassigned(i32 1)
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %13 = call i32 @reassigned(i32 3)
  %14 = call i8* @nish_str_from_i32(i32 %13)
  %15 = call i8* @nish_str_concat(i8* %12, i8* %14)
  call void @nish_print(i8* %15)
  %16 = bitcast %struct.A* %A.obj to %struct.Shape*
  %17 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %18 = insertvalue { i32, %struct.Shape* } %17, %struct.Shape* %16, 1
  %19 = call i32 @param({ i32, %struct.Shape* } %18)
  %20 = call i8* @nish_str_from_i32(i32 %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %22 = bitcast %struct.C* %C.obj to %struct.Shape*
  %23 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %24 = insertvalue { i32, %struct.Shape* } %23, %struct.Shape* %22, 1
  %25 = call i32 @param({ i32, %struct.Shape* } %24)
  %26 = call i8* @nish_str_from_i32(i32 %25)
  %27 = call i8* @nish_str_concat(i8* %21, i8* %26)
  call void @nish_print(i8* %27)
  %28 = call i32 @through(i32 1)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* %29, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %31 = call i32 @through(i32 3)
  %32 = call i8* @nish_str_from_i32(i32 %31)
  %33 = call i8* @nish_str_concat(i8* %30, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %35 = call { i32, %struct.Shape* } @arrowMake(i32 1)
  %36 = call i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } %35, i32 4)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* %34, i8* %37)
  %39 = call i8* @nish_str_concat(i8* %38, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %40 = call { i32, %struct.Shape* } @arrowMake(i32 3)
  %41 = call i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } %40, i32 4)
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %39, i8* %42)
  call void @nish_print(i8* %43)
  %44 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %45 = call i32 @captured(%struct.nish_array* %44)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  call void @nish_print(i8* %46)
  %47 = bitcast %struct.A* %A.obj.1 to %struct.Shape*
  %48 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %49 = insertvalue { i32, %struct.Shape* } %48, %struct.Shape* %47, 1
  %50 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %51 = call i32 @capturedParam({ i32, %struct.Shape* } %49, %struct.nish_array* %50)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  call void @nish_print(i8* %52)
  %53 = bitcast %struct.A* %A.obj.2 to %struct.Shape*
  %54 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %55 = insertvalue { i32, %struct.Shape* } %54, %struct.Shape* %53, 1
  %56 = call i32 @byRef({ i32, %struct.Shape* } %55)
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %57, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %59 = call i32 @pick(i32 1)
  %60 = bitcast %struct.D* %D.obj to %struct.Shape*
  %61 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %62 = insertvalue { i32, %struct.Shape* } %61, %struct.Shape* %60, 1
  %63 = call i32 @$ref.0.fr1.dyn.$Shape.i32.0(i32 %59, { i32, %struct.Shape* } %62)
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %58, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %67 = call i32 @pick(i32 3)
  %68 = bitcast %struct.D* %D.obj.1 to %struct.Shape*
  %69 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %70 = insertvalue { i32, %struct.Shape* } %69, %struct.Shape* %68, 1
  %71 = call i32 @$ref.0.fr1.dyn.$Shape.i32.0(i32 %67, { i32, %struct.Shape* } %70)
  %72 = call i8* @nish_str_from_i32(i32 %71)
  %73 = call i8* @nish_str_concat(i8* %66, i8* %72)
  call void @nish_print(i8* %73)
  %74 = bitcast %struct.D* %D.obj.2 to %struct.Shape*
  %75 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %76 = insertvalue { i32, %struct.Shape* } %75, %struct.Shape* %74, 1
  %77 = call i32 @later({ i32, %struct.Shape* } %76, i32 2)
  %78 = call i8* @nish_str_from_i32(i32 %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %80 = bitcast %struct.A* %A.obj.3 to %struct.Shape*
  %81 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %82 = insertvalue { i32, %struct.Shape* } %81, %struct.Shape* %80, 1
  %83 = call i32 @later({ i32, %struct.Shape* } %82, i32 1)
  %84 = call i8* @nish_str_from_i32(i32 %83)
  %85 = call i8* @nish_str_concat(i8* %79, i8* %84)
  call void @nish_print(i8* %85)
  %86 = bitcast %struct.A* %A.obj.4 to %struct.Shape*
  %87 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %88 = insertvalue { i32, %struct.Shape* } %87, %struct.Shape* %86, 1
  %89 = call i32 @generic$i32({ i32, %struct.Shape* } %88, i32 1)
  %90 = call i8* @nish_str_from_i32(i32 %89)
  %91 = call i8* @nish_str_concat(i8* %90, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %92 = bitcast %struct.B* %B.obj to %struct.Shape*
  %93 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %94 = insertvalue { i32, %struct.Shape* } %93, %struct.Shape* %92, 1
  %95 = call i32 @generic$str({ i32, %struct.Shape* } %94, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* %91, i8* %96)
  call void @nish_print(i8* %97)
  %98 = call i32 @apply$fn.5.param()
  %99 = call i8* @nish_str_from_i32(i32 %98)
  %100 = call i8* @nish_str_concat(i8* %99, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %101 = call i32 @apply$fn.16.nish_main$arrow0()
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* %100, i8* %102)
  call void @nish_print(i8* %103)
  %104 = bitcast %struct.D* %D.obj.3 to %struct.Shape*
  %105 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %106 = insertvalue { i32, %struct.Shape* } %105, %struct.Shape* %104, 1
  call void @Base.constructor(%struct.Base* %Base.obj, { i32, %struct.Shape* } %106)
  store %struct.Base* %Base.obj, %struct.Base** %base.addr, align 8
  %107 = load %struct.Base*, %struct.Base** %base.addr, align 8
  %108 = getelementptr inbounds %struct.Base, %struct.Base* %107, i32 0, i32 0
  %109 = load i32, i32* %108, align 4, !tbaa !16
  %110 = call i8* @nish_str_from_i32(i32 %109)
  %111 = call i8* @nish_str_concat(i8* %110, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %112 = load %struct.Base*, %struct.Base** %base.addr, align 8
  %113 = bitcast %struct.A* %A.obj.5 to %struct.Shape*
  %114 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %115 = insertvalue { i32, %struct.Shape* } %114, %struct.Shape* %113, 1
  %116 = call i32 @Base.take(%struct.Base* %112, { i32, %struct.Shape* } %115)
  %117 = call i8* @nish_str_from_i32(i32 %116)
  %118 = call i8* @nish_str_concat(i8* %111, i8* %117)
  call void @nish_print(i8* %118)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef i32 @captured$arrow0(i32 noundef %x, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } %s, i32 %x)
  ret i32 %0
}

define hidden noundef i32 @capturedParam$arrow0(i32 noundef %x, { i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 %x)
  ret i32 %0
}

define internal noundef i32 @nish_main$arrow0({ i32, %struct.Shape* } noundef %s) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } %s, i32 1)
  ret i32 %0
}

define internal noundef i32 @generic$i32({ i32, %struct.Shape* } noundef %s, i32 noundef %x) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %s, i32 8)
  ret i32 %0
}

define internal noundef i32 @generic$str({ i32, %struct.Shape* } noundef %s, i8* noundef nonnull noalias readonly align 8 nocapture %x) #0 {
entry:
  %0 = call i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } %s, i32 8)
  ret i32 %0
}

define internal noundef i32 @apply$fn.5.param() #0 {
entry:
  %C.obj = alloca %struct.C, align 8
  %0 = bitcast %struct.C* %C.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  %3 = call i32 @param({ i32, %struct.Shape* } %2)
  ret i32 %3
}

define internal noundef i32 @apply$fn.16.nish_main$arrow0() #0 {
entry:
  %C.obj = alloca %struct.C, align 8
  %0 = bitcast %struct.C* %C.obj to %struct.Shape*
  %1 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %2 = insertvalue { i32, %struct.Shape* } %1, %struct.Shape* %0, 1
  %3 = call i32 @nish_main$arrow0({ i32, %struct.Shape* } %2)
  ret i32 %3
}

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.A*
  %2 = call i32 @A.id(%struct.A* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6

sw.case.2:
  %7 = extractvalue { i32, %struct.Shape* } %this, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.id(%struct.C* %8, i32 %$a0)
  ret i32 %9

sw.default:
  %10 = extractvalue { i32, %struct.Shape* } %this, 1
  %11 = bitcast %struct.Shape* %10 to %struct.D*
  %12 = call i32 @D.id(%struct.D* %11, i32 %$a0)
  ret i32 %12
}

define internal noundef i32 @$dyn.0.Shape.id.3({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 3, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.C*
  %3 = call i32 @C.id(%struct.C* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.D*
  %6 = call i32 @D.id(%struct.D* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.B*
  %2 = call i32 @B.id(%struct.B* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.D*
  %6 = call i32 @D.id(%struct.D* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.6({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 1
  %1 = bitcast %struct.Shape* %0 to %struct.D*
  %2 = call i32 @D.id(%struct.D* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } noundef %this, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %this, 0
  switch i32 %0, label %sw.default [
    i32 2, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %this, 1
  %2 = bitcast %struct.Shape* %1 to %struct.B*
  %3 = call i32 @B.id(%struct.B* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %this, 1
  %5 = bitcast %struct.Shape* %4 to %struct.D*
  %6 = call i32 @D.id(%struct.D* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$ref.0.fr1.dyn.$Shape.i32.0(i32 noundef %$t, { i32, %struct.Shape* } noundef %$a0) #0 {
entry:
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = call i32 @param({ i32, %struct.Shape* } %$a0)
  ret i32 %0

sw.default:
  %1 = call i32 @byRef({ i32, %struct.Shape* } %$a0)
  ret i32 %1
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$i32$fn.15.captured$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, { i32, %struct.Shape* } noundef %cap.0) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = call i32 @captured$arrow0(i32 %24, { i32, %struct.Shape* } %cap.0)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_array* @nish.map$i32$i32$fn.20.capturedParam$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %xs, { i32, %struct.Shape* } noundef %cap.0) #0 {
entry:
  %out.addr = alloca %struct.nish_array*, align 8
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.nish_array*
  %2 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  store i64 0, i64* %2, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 1
  store i64 0, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  store i8* null, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %1, %struct.nish_array** %out.addr, align 8
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %6 = load i64, i64* %5, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %7 = trunc i64 %6 to i32
  store i32 %7, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %8 = load i32, i32* %i.addr, align 4
  %9 = load i32, i32* %n.addr, align 4
  %10 = icmp slt i32 %8, %9
  br i1 %10, label %land.rhs, label %land.end

land.rhs:
  %11 = load i32, i32* %i.addr, align 4
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %13 = load i64, i64* %12, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %14 = trunc i64 %13 to i32
  %15 = icmp slt i32 %11, %14
  br label %land.end

land.end:
  %16 = phi i1 [ false, %for.cond ], [ %15, %land.rhs ]
  br i1 %16, label %for.body, label %for.end

for.body:
  %17 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  %18 = load i32, i32* %i.addr, align 4
  %19 = sext i32 %18 to i64
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %21 = load i8*, i8** %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %22 = bitcast i8* %21 to i32*
  %23 = getelementptr inbounds i32, i32* %22, i64 %19
  %24 = load i32, i32* %23, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %25 = call i32 @capturedParam$arrow0(i32 %24, { i32, %struct.Shape* } %cap.0)
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !17
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %17, i64 4)
  br label %push.store

push.store:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %17, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i32*
  %34 = getelementptr inbounds i32, i32* %33, i64 %27
  store i32 %25, i32* %34, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = trunc i64 %35 to i32
  br label %for.inc

for.inc:
  %37 = load i32, i32* %i.addr, align 4
  %38 = add nsw i32 %37, 1
  store i32 %38, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %39 = load %struct.nish_array*, %struct.nish_array** %out.addr, align 8
  ret %struct.nish_array* %39
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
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
!11 = !{!9, !8, i64 16}
!12 = !{!"element i32", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"i32", !6, i64 0}
!15 = !{!"Base", !14, i64 0}
!16 = !{!15, !14, i64 0}
!17 = !{!9, !7, i64 8}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
