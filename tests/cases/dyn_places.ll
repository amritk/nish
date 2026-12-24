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
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.A*
  %2 = bitcast %struct.A* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %6 = call i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } %5, i32 1)
  ret i32 %6
}

define internal noundef i32 @reassigned(i32 noundef %n) #0 {
entry:
  %s.addr = alloca { i32, %struct.Shape* }, align 8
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
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.B*
  %2 = bitcast %struct.B* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  store { i32, %struct.Shape* } %4, { i32, %struct.Shape* }* %s.addr, align 8
  %5 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %6 = call %struct.nish_array* @nish.map$i32$i32$fn.15.captured$arrow0(%struct.nish_array* %xs, { i32, %struct.Shape* } %5)
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %6, i64 0, i32 0
  %8 = load i64, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %9 = trunc i64 %8 to i32
  %10 = load { i32, %struct.Shape* }, { i32, %struct.Shape* }* %s.addr, align 8
  %11 = call i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } %10, i32 5)
  %12 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %9, i32 %11)
  %13 = extractvalue { i32, i1 } %12, 0
  %14 = extractvalue { i32, i1 } %12, 1
  br i1 %14, label %ovf.fail, label %ovf.ok

ovf.ok:
  ret i32 %13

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
  %base.addr = alloca %struct.Base*, align 8
  %Base.obj = alloca %struct.Base, align 8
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
  %16 = call i8* @nish_alloc_struct(i64 0)
  %17 = bitcast i8* %16 to %struct.A*
  %18 = bitcast %struct.A* %17 to %struct.Shape*
  %19 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %20 = insertvalue { i32, %struct.Shape* } %19, %struct.Shape* %18, 1
  %21 = call i32 @param({ i32, %struct.Shape* } %20)
  %22 = call i8* @nish_str_from_i32(i32 %21)
  %23 = call i8* @nish_str_concat(i8* %22, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %24 = call i8* @nish_alloc_struct(i64 0)
  %25 = bitcast i8* %24 to %struct.C*
  %26 = bitcast %struct.C* %25 to %struct.Shape*
  %27 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %28 = insertvalue { i32, %struct.Shape* } %27, %struct.Shape* %26, 1
  %29 = call i32 @param({ i32, %struct.Shape* } %28)
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %23, i8* %30)
  call void @nish_print(i8* %31)
  %32 = call i32 @through(i32 1)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* %33, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %35 = call i32 @through(i32 3)
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %34, i8* %36)
  %38 = call i8* @nish_str_concat(i8* %37, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %39 = call { i32, %struct.Shape* } @arrowMake(i32 1)
  %40 = call i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } %39, i32 4)
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %38, i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %44 = call { i32, %struct.Shape* } @arrowMake(i32 3)
  %45 = call i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } %44, i32 4)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  %47 = call i8* @nish_str_concat(i8* %43, i8* %46)
  call void @nish_print(i8* %47)
  %48 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %49 = call i32 @captured(%struct.nish_array* %48)
  %50 = call i8* @nish_str_from_i32(i32 %49)
  call void @nish_print(i8* %50)
  %51 = call i8* @nish_alloc_struct(i64 0)
  %52 = bitcast i8* %51 to %struct.A*
  %53 = bitcast %struct.A* %52 to %struct.Shape*
  %54 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %55 = insertvalue { i32, %struct.Shape* } %54, %struct.Shape* %53, 1
  %56 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %57 = call i32 @capturedParam({ i32, %struct.Shape* } %55, %struct.nish_array* %56)
  %58 = call i8* @nish_str_from_i32(i32 %57)
  call void @nish_print(i8* %58)
  %59 = call i8* @nish_alloc_struct(i64 0)
  %60 = bitcast i8* %59 to %struct.A*
  %61 = bitcast %struct.A* %60 to %struct.Shape*
  %62 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %63 = insertvalue { i32, %struct.Shape* } %62, %struct.Shape* %61, 1
  %64 = call i32 @byRef({ i32, %struct.Shape* } %63)
  %65 = call i8* @nish_str_from_i32(i32 %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %67 = call i32 @pick(i32 1)
  %68 = call i8* @nish_alloc_struct(i64 0)
  %69 = bitcast i8* %68 to %struct.D*
  %70 = bitcast %struct.D* %69 to %struct.Shape*
  %71 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %72 = insertvalue { i32, %struct.Shape* } %71, %struct.Shape* %70, 1
  %73 = call i32 @$ref.0.fr1.dyn.$Shape.i32.0(i32 %67, { i32, %struct.Shape* } %72)
  %74 = call i8* @nish_str_from_i32(i32 %73)
  %75 = call i8* @nish_str_concat(i8* %66, i8* %74)
  %76 = call i8* @nish_str_concat(i8* %75, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %77 = call i32 @pick(i32 3)
  %78 = call i8* @nish_alloc_struct(i64 0)
  %79 = bitcast i8* %78 to %struct.D*
  %80 = bitcast %struct.D* %79 to %struct.Shape*
  %81 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %82 = insertvalue { i32, %struct.Shape* } %81, %struct.Shape* %80, 1
  %83 = call i32 @$ref.0.fr1.dyn.$Shape.i32.0(i32 %77, { i32, %struct.Shape* } %82)
  %84 = call i8* @nish_str_from_i32(i32 %83)
  %85 = call i8* @nish_str_concat(i8* %76, i8* %84)
  call void @nish_print(i8* %85)
  %86 = call i8* @nish_alloc_struct(i64 0)
  %87 = bitcast i8* %86 to %struct.D*
  %88 = bitcast %struct.D* %87 to %struct.Shape*
  %89 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %90 = insertvalue { i32, %struct.Shape* } %89, %struct.Shape* %88, 1
  %91 = call i32 @later({ i32, %struct.Shape* } %90, i32 2)
  %92 = call i8* @nish_str_from_i32(i32 %91)
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %94 = call i8* @nish_alloc_struct(i64 0)
  %95 = bitcast i8* %94 to %struct.A*
  %96 = bitcast %struct.A* %95 to %struct.Shape*
  %97 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %98 = insertvalue { i32, %struct.Shape* } %97, %struct.Shape* %96, 1
  %99 = call i32 @later({ i32, %struct.Shape* } %98, i32 1)
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* %93, i8* %100)
  call void @nish_print(i8* %101)
  %102 = call i8* @nish_alloc_struct(i64 0)
  %103 = bitcast i8* %102 to %struct.A*
  %104 = bitcast %struct.A* %103 to %struct.Shape*
  %105 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %106 = insertvalue { i32, %struct.Shape* } %105, %struct.Shape* %104, 1
  %107 = call i32 @generic$i32({ i32, %struct.Shape* } %106, i32 1)
  %108 = call i8* @nish_str_from_i32(i32 %107)
  %109 = call i8* @nish_str_concat(i8* %108, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %110 = call i8* @nish_alloc_struct(i64 0)
  %111 = bitcast i8* %110 to %struct.B*
  %112 = bitcast %struct.B* %111 to %struct.Shape*
  %113 = insertvalue { i32, %struct.Shape* } undef, i32 2, 0
  %114 = insertvalue { i32, %struct.Shape* } %113, %struct.Shape* %112, 1
  %115 = call i32 @generic$str({ i32, %struct.Shape* } %114, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %116 = call i8* @nish_str_from_i32(i32 %115)
  %117 = call i8* @nish_str_concat(i8* %109, i8* %116)
  call void @nish_print(i8* %117)
  %118 = call i32 @apply$fn.5.param()
  %119 = call i8* @nish_str_from_i32(i32 %118)
  %120 = call i8* @nish_str_concat(i8* %119, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %121 = call i32 @apply$fn.16.nish_main$arrow0()
  %122 = call i8* @nish_str_from_i32(i32 %121)
  %123 = call i8* @nish_str_concat(i8* %120, i8* %122)
  call void @nish_print(i8* %123)
  %124 = call i8* @nish_alloc_struct(i64 0)
  %125 = bitcast i8* %124 to %struct.D*
  %126 = bitcast %struct.D* %125 to %struct.Shape*
  %127 = insertvalue { i32, %struct.Shape* } undef, i32 4, 0
  %128 = insertvalue { i32, %struct.Shape* } %127, %struct.Shape* %126, 1
  call void @Base.constructor(%struct.Base* %Base.obj, { i32, %struct.Shape* } %128)
  store %struct.Base* %Base.obj, %struct.Base** %base.addr, align 8
  %129 = load %struct.Base*, %struct.Base** %base.addr, align 8
  %130 = getelementptr inbounds %struct.Base, %struct.Base* %129, i32 0, i32 0
  %131 = load i32, i32* %130, align 4, !tbaa !16
  %132 = call i8* @nish_str_from_i32(i32 %131)
  %133 = call i8* @nish_str_concat(i8* %132, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %134 = load %struct.Base*, %struct.Base** %base.addr, align 8
  %135 = call i8* @nish_alloc_struct(i64 0)
  %136 = bitcast i8* %135 to %struct.A*
  %137 = bitcast %struct.A* %136 to %struct.Shape*
  %138 = insertvalue { i32, %struct.Shape* } undef, i32 1, 0
  %139 = insertvalue { i32, %struct.Shape* } %138, %struct.Shape* %137, 1
  %140 = call i32 @Base.take(%struct.Base* %134, { i32, %struct.Shape* } %139)
  %141 = call i8* @nish_str_from_i32(i32 %140)
  %142 = call i8* @nish_str_concat(i8* %133, i8* %141)
  call void @nish_print(i8* %142)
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
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.C*
  %2 = bitcast %struct.C* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  %5 = call i32 @param({ i32, %struct.Shape* } %4)
  ret i32 %5
}

define internal noundef i32 @apply$fn.16.nish_main$arrow0() #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 0)
  %1 = bitcast i8* %0 to %struct.C*
  %2 = bitcast %struct.C* %1 to %struct.Shape*
  %3 = insertvalue { i32, %struct.Shape* } undef, i32 3, 0
  %4 = insertvalue { i32, %struct.Shape* } %3, %struct.Shape* %2, 1
  %5 = call i32 @nish_main$arrow0({ i32, %struct.Shape* } %4)
  ret i32 %5
}

define internal noundef i32 @$dyn.0.Shape.id.0({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.A*
  %2 = call i32 @A.id(%struct.A* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.1({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.2({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
    i32 2, label %sw.case.1
    i32 3, label %sw.case.2
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.case.1:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.B*
  %6 = call i32 @B.id(%struct.B* %5, i32 %$a0)
  ret i32 %6

sw.case.2:
  %7 = extractvalue { i32, %struct.Shape* } %$d, 1
  %8 = bitcast %struct.Shape* %7 to %struct.C*
  %9 = call i32 @C.id(%struct.C* %8, i32 %$a0)
  ret i32 %9

sw.default:
  %10 = extractvalue { i32, %struct.Shape* } %$d, 1
  %11 = bitcast %struct.Shape* %10 to %struct.D*
  %12 = call i32 @D.id(%struct.D* %11, i32 %$a0)
  ret i32 %12
}

define internal noundef i32 @$dyn.0.Shape.id.3({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 3, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.C*
  %3 = call i32 @C.id(%struct.C* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.D*
  %6 = call i32 @D.id(%struct.D* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.4({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.B*
  %2 = call i32 @B.id(%struct.B* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.5({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.A*
  %3 = call i32 @A.id(%struct.A* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
  %5 = bitcast %struct.Shape* %4 to %struct.D*
  %6 = call i32 @D.id(%struct.D* %5, i32 %$a0)
  ret i32 %6
}

define internal noundef i32 @$dyn.0.Shape.id.6({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 1
  %1 = bitcast %struct.Shape* %0 to %struct.D*
  %2 = call i32 @D.id(%struct.D* %1, i32 %$a0)
  ret i32 %2
}

define internal noundef i32 @$dyn.0.Shape.id.7({ i32, %struct.Shape* } noundef %$d, i32 noundef %$a0) #0 {
entry:
  %0 = extractvalue { i32, %struct.Shape* } %$d, 0
  switch i32 %0, label %sw.default [
    i32 2, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Shape* } %$d, 1
  %2 = bitcast %struct.Shape* %1 to %struct.B*
  %3 = call i32 @B.id(%struct.B* %2, i32 %$a0)
  ret i32 %3

sw.default:
  %4 = extractvalue { i32, %struct.Shape* } %$d, 1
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
