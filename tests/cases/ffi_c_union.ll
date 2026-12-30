%struct.KeyInfo = type { i32, i8* }
%struct.EvKey = type { i32, %struct.KeyInfo* }
%struct.EvNeg = type { i32, double }
%struct.EvTxt = type { i32, i64 }
%struct.Event = type { [32 x i8] }
%struct.SmallA = type { i32, i16 }
%struct.SmallB = type { i32, float }
%struct.Late = type { [6 x i8] }
%union.tagged = type { i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"key \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c", a pointer: \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"neg \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"txt \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"`Late.body` was read while `kind` names no member of the union\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"a \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"b \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [64 x i8] } { i64 63, [64 x i8] c"`Event.data` was read while `type` names no member of the union\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"churned \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", after \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"C reads \00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c", tag \00" }, align 8
@.str.14 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", lead \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @ev_fill(%struct.Event*, i32)
declare i32 @ev_sum(%struct.Event*)
declare void @late_fill(%struct.Late*, i32)
declare i32 @late_sum(%struct.Late*)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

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

define internal void @put(%struct.Event* noundef nonnull align 8 dereferenceable(32) nocapture %ev, %union.tagged* noundef %d) #0 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %d, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  switch i32 %1, label %union.none [
    i32 3, label %union.store
    i32 -2, label %union.store.1
    i32 700, label %union.store.2
  ]

union.none:
  unreachable

union.store:
  %2 = bitcast %union.tagged* %d to %struct.EvKey*
  %3 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %2, i32 0, i32 1
  %4 = load %struct.KeyInfo*, %struct.KeyInfo** %3, align 8
  %5 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %6 = bitcast i8* %5 to %struct.KeyInfo*
  %7 = bitcast %struct.KeyInfo* %6 to i8*
  %8 = bitcast %struct.KeyInfo* %4 to i8*
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %7, i8* align 8 %8, i64 16, i1 false)
  %9 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %10 = bitcast i8* %9 to i32*
  store i32 3, i32* %10, align 4
  br label %union.written

union.store.1:
  %11 = bitcast %union.tagged* %d to %struct.EvNeg*
  %12 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %11, i32 0, i32 1
  %13 = load double, double* %12, align 8
  %14 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %15 = bitcast i8* %14 to double*
  store double %13, double* %15, align 8
  %16 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %17 = bitcast i8* %16 to i32*
  store i32 -2, i32* %17, align 4
  br label %union.written

union.store.2:
  %18 = bitcast %union.tagged* %d to %struct.EvTxt*
  %19 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %18, i32 0, i32 1
  %20 = load i64, i64* %19, align 8
  %21 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %22 = bitcast i8* %21 to i64*
  store i64 %20, i64* %22, align 8
  %23 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %24 = bitcast i8* %23 to i32*
  store i32 700, i32* %24, align 4
  br label %union.written

union.written:
  ret void
}

define internal void @putLate(%struct.Late* noundef nonnull align 8 dereferenceable(6) nocapture %l, %union.tagged* noundef %d) #0 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %d, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  switch i32 %1, label %union.none [
    i32 1, label %union.store
    i32 200, label %union.store.1
  ]

union.none:
  unreachable

union.store:
  %2 = bitcast %union.tagged* %d to %struct.SmallA*
  %3 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %2, i32 0, i32 1
  %4 = load i16, i16* %3, align 2
  %5 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 1
  %6 = bitcast i8* %5 to i16*
  store i16 %4, i16* %6, align 1
  %7 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 5
  store i8 1, i8* %7, align 1
  br label %union.written

union.store.1:
  %8 = bitcast %union.tagged* %d to %struct.SmallB*
  %9 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %8, i32 0, i32 1
  %10 = load float, float* %9, align 4
  %11 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 1
  %12 = bitcast i8* %11 to float*
  store float %10, float* %12, align 1
  %13 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 5
  store i8 200, i8* %13, align 1
  br label %union.written

union.written:
  ret void
}

define internal noundef nonnull align 8 i8* @show(%union.tagged* noundef %e) #1 {
entry:
  %0 = getelementptr inbounds %union.tagged, %union.tagged* %e, i32 0, i32 0
  %1 = load i32, i32* %0, align 4
  switch i32 %1, label %sw.unreachable [
    i32 3, label %sw.case
    i32 -2, label %sw.case.1
    i32 700, label %sw.case.2
  ]

sw.case:
  %2 = bitcast %union.tagged* %e to %struct.EvKey*
  %3 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %2, i32 0, i32 1
  %4 = load %struct.KeyInfo*, %struct.KeyInfo** %3, align 8
  %5 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %4, i32 0, i32 0
  %6 = load i32, i32* %5, align 4
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*))
  %10 = bitcast %union.tagged* %e to %struct.EvKey*
  %11 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %10, i32 0, i32 1
  %12 = load %struct.KeyInfo*, %struct.KeyInfo** %11, align 8
  %13 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %12, i32 0, i32 1
  %14 = load i8*, i8** %13, align 8
  %15 = icmp ne i8* %14, null
  %16 = select i1 %15, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  %17 = call i8* @nish_str_concat(i8* %9, i8* %16)
  ret i8* %17

sw.case.1:
  %18 = bitcast %union.tagged* %e to %struct.EvNeg*
  %19 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %18, i32 0, i32 1
  %20 = load double, double* %19, align 8
  %21 = call i8* @nish_str_from_f64(double %20)
  %22 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* %21)
  ret i8* %22

sw.case.2:
  %23 = bitcast %union.tagged* %e to %struct.EvTxt*
  %24 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %23, i32 0, i32 1
  %25 = load i64, i64* %24, align 8
  %26 = call i8* @nish_str_from_i64(i64 %25)
  %27 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), i8* %26)
  ret i8* %27

sw.unreachable:
  unreachable
}

define internal noundef nonnull align 8 i8* @showLate(%struct.Late* noundef nonnull readonly align 8 dereferenceable(6) nocapture %l) #1 {
entry:
  %body.addr = alloca %union.tagged*, align 8
  %0 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 5
  %1 = load i8, i8* %0, align 1
  %2 = zext i8 %1 to i32
  switch i32 %2, label %union.unknown [
    i32 1, label %union.member
    i32 200, label %union.member.1
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [63 x i8] }* @.str.6 to i8*))
  unreachable

union.member:
  %3 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 1
  %4 = bitcast i8* %3 to i16*
  %5 = load i16, i16* %4, align 1
  %6 = call i8* @nish_alloc_struct(i64 8)
  %7 = bitcast i8* %6 to %struct.SmallA*
  %8 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %7, i32 0, i32 0
  store i32 1, i32* %8, align 4
  %9 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %7, i32 0, i32 1
  store i16 %5, i16* %9, align 2
  %10 = bitcast %struct.SmallA* %7 to %union.tagged*
  br label %union.read

union.member.1:
  %11 = getelementptr inbounds %struct.Late, %struct.Late* %l, i32 0, i32 0, i64 1
  %12 = bitcast i8* %11 to float*
  %13 = load float, float* %12, align 1
  %14 = call i8* @nish_alloc_struct(i64 8)
  %15 = bitcast i8* %14 to %struct.SmallB*
  %16 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %15, i32 0, i32 0
  store i32 200, i32* %16, align 4
  %17 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %15, i32 0, i32 1
  store float %13, float* %17, align 4
  %18 = bitcast %struct.SmallB* %15 to %union.tagged*
  br label %union.read

union.read:
  %19 = phi %union.tagged* [ %10, %union.member ], [ %18, %union.member.1 ]
  store %union.tagged* %19, %union.tagged** %body.addr, align 8
  %20 = load %union.tagged*, %union.tagged** %body.addr, align 8
  %21 = getelementptr inbounds %union.tagged, %union.tagged* %20, i32 0, i32 0
  %22 = load i32, i32* %21, align 4
  %23 = icmp eq i32 %22, 1
  br i1 %23, label %cond.true, label %cond.false

cond.true:
  %24 = load %union.tagged*, %union.tagged** %body.addr, align 8
  %25 = bitcast %union.tagged* %24 to %struct.SmallA*
  %26 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %25, i32 0, i32 1
  %27 = load i16, i16* %26, align 2
  %28 = zext i16 %27 to i64
  %29 = call i8* @nish_str_from_u64(i64 %28)
  %30 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.7 to i8*), i8* %29)
  br label %cond.end

cond.false:
  %31 = load %union.tagged*, %union.tagged** %body.addr, align 8
  %32 = bitcast %union.tagged* %31 to %struct.SmallB*
  %33 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %32, i32 0, i32 1
  %34 = load float, float* %33, align 4
  %35 = fpext float %34 to double
  %36 = call i8* @nish_str_from_f64(double %35)
  %37 = call i8* @nish_str_concat(i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*), i8* %36)
  br label %cond.end

cond.end:
  %38 = phi i8* [ %30, %cond.true ], [ %37, %cond.false ]
  ret i8* %38
}

define internal noundef i32 @churn(%struct.Event* noundef nonnull readonly align 8 dereferenceable(32) nocapture %ev, i32 noundef %passes) #1 {
entry:
  %keys.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %e.addr = alloca %union.tagged*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 0, i32* %keys.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %passes
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %3 = load i8*, i8** %2, align 8
  %4 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %5 = load i64, i64* %4, align 8
  %6 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 0
  %7 = bitcast i8* %6 to i32*
  %8 = load i32, i32* %7, align 4
  switch i32 %8, label %union.unknown [
    i32 3, label %union.member
    i32 -2, label %union.member.1
    i32 700, label %union.member.2
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.9 to i8*))
  unreachable

union.member:
  %9 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %10 = bitcast i8* %9 to %struct.KeyInfo*
  %11 = bitcast %struct.KeyInfo* %10 to i8*
  %12 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %12, i8* align 8 %11, i64 16, i1 false)
  %13 = bitcast i8* %12 to %struct.KeyInfo*
  %14 = call i8* @nish_alloc_struct(i64 16)
  %15 = bitcast i8* %14 to %struct.EvKey*
  %16 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %15, i32 0, i32 0
  store i32 3, i32* %16, align 4
  %17 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %15, i32 0, i32 1
  store %struct.KeyInfo* %13, %struct.KeyInfo** %17, align 8
  %18 = bitcast %struct.EvKey* %15 to %union.tagged*
  br label %union.read

union.member.1:
  %19 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %20 = bitcast i8* %19 to double*
  %21 = load double, double* %20, align 8
  %22 = call i8* @nish_alloc_struct(i64 16)
  %23 = bitcast i8* %22 to %struct.EvNeg*
  %24 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %23, i32 0, i32 0
  store i32 -2, i32* %24, align 4
  %25 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %23, i32 0, i32 1
  store double %21, double* %25, align 8
  %26 = bitcast %struct.EvNeg* %23 to %union.tagged*
  br label %union.read

union.member.2:
  %27 = getelementptr inbounds %struct.Event, %struct.Event* %ev, i32 0, i32 0, i64 8
  %28 = bitcast i8* %27 to i64*
  %29 = load i64, i64* %28, align 8
  %30 = call i8* @nish_alloc_struct(i64 16)
  %31 = bitcast i8* %30 to %struct.EvTxt*
  %32 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %31, i32 0, i32 0
  store i32 700, i32* %32, align 4
  %33 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %31, i32 0, i32 1
  store i64 %29, i64* %33, align 8
  %34 = bitcast %struct.EvTxt* %31 to %union.tagged*
  br label %union.read

union.read:
  %35 = phi %union.tagged* [ %18, %union.member ], [ %26, %union.member.1 ], [ %34, %union.member.2 ]
  store %union.tagged* %35, %union.tagged** %e.addr, align 8
  %36 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %37 = getelementptr inbounds %union.tagged, %union.tagged* %36, i32 0, i32 0
  %38 = load i32, i32* %37, align 4
  %39 = icmp eq i32 %38, 3
  br i1 %39, label %land.rhs, label %land.end

land.rhs:
  %40 = load %union.tagged*, %union.tagged** %e.addr, align 8
  %41 = bitcast %union.tagged* %40 to %struct.EvKey*
  %42 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %41, i32 0, i32 1
  %43 = load %struct.KeyInfo*, %struct.KeyInfo** %42, align 8
  %44 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %43, i32 0, i32 0
  %45 = load i32, i32* %44, align 4
  %46 = icmp eq i32 %45, 33
  br label %land.end

land.end:
  %47 = phi i1 [ false, %union.read ], [ %46, %land.rhs ]
  br i1 %47, label %if.then, label %if.end

if.then:
  %48 = load i32, i32* %i.addr, align 4
  store i32 %48, i32* %keys.addr, align 4
  br label %if.end

if.end:
  %49 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %50 = load i8*, i8** %49, align 8
  %51 = icmp eq i8* %50, %3
  br i1 %51, label %pass.rewind, label %pass.free

pass.rewind:
  %52 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %5, i64* %52, align 8
  br label %pass.done

pass.free:
  %53 = ptrtoint i8* %3 to i64
  %54 = add i64 %53, %5
  call void @nish_arena_release(i64 %54)
  br label %pass.done

pass.done:
  br label %for.inc

for.inc:
  %55 = load i32, i32* %i.addr, align 4
  %56 = add nsw i32 %55, 1
  store i32 %56, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %57 = load i32, i32* %keys.addr, align 4
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %57
}

define noundef i32 @run() #1 {
entry:
  %ev.addr = alloca %struct.Event*, align 8
  %Event.obj = alloca %struct.Event, align 8
  %kept.addr = alloca %union.tagged*, align 8
  %info.addr = alloca %struct.KeyInfo*, align 8
  %key.addr = alloca %struct.EvKey*, align 8
  %neg.addr = alloca %struct.EvNeg*, align 8
  %late.addr = alloca %struct.Late*, align 8
  %Late.obj = alloca %struct.Late, align 8
  %wide.addr = alloca i16, align 2
  %a.addr = alloca %struct.SmallA*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast %struct.Event* %Event.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %0, i8 0, i64 32, i1 false)
  store %struct.Event* %Event.obj, %struct.Event** %ev.addr, align 8
  %1 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  call void @ev_fill(%struct.Event* %1, i32 3)
  %2 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %3 = getelementptr inbounds %struct.Event, %struct.Event* %2, i32 0, i32 0, i64 0
  %4 = bitcast i8* %3 to i32*
  %5 = load i32, i32* %4, align 4
  switch i32 %5, label %union.unknown [
    i32 3, label %union.member
    i32 -2, label %union.member.1
    i32 700, label %union.member.2
  ]

union.unknown:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.9 to i8*))
  unreachable

union.member:
  %6 = getelementptr inbounds %struct.Event, %struct.Event* %2, i32 0, i32 0, i64 8
  %7 = bitcast i8* %6 to %struct.KeyInfo*
  %8 = bitcast %struct.KeyInfo* %7 to i8*
  %9 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %9, i8* align 8 %8, i64 16, i1 false)
  %10 = bitcast i8* %9 to %struct.KeyInfo*
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.EvKey*
  %13 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %12, i32 0, i32 0
  store i32 3, i32* %13, align 4
  %14 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %12, i32 0, i32 1
  store %struct.KeyInfo* %10, %struct.KeyInfo** %14, align 8
  %15 = bitcast %struct.EvKey* %12 to %union.tagged*
  br label %union.read

union.member.1:
  %16 = getelementptr inbounds %struct.Event, %struct.Event* %2, i32 0, i32 0, i64 8
  %17 = bitcast i8* %16 to double*
  %18 = load double, double* %17, align 8
  %19 = call i8* @nish_alloc_struct(i64 16)
  %20 = bitcast i8* %19 to %struct.EvNeg*
  %21 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %20, i32 0, i32 0
  store i32 -2, i32* %21, align 4
  %22 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %20, i32 0, i32 1
  store double %18, double* %22, align 8
  %23 = bitcast %struct.EvNeg* %20 to %union.tagged*
  br label %union.read

union.member.2:
  %24 = getelementptr inbounds %struct.Event, %struct.Event* %2, i32 0, i32 0, i64 8
  %25 = bitcast i8* %24 to i64*
  %26 = load i64, i64* %25, align 8
  %27 = call i8* @nish_alloc_struct(i64 16)
  %28 = bitcast i8* %27 to %struct.EvTxt*
  %29 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %28, i32 0, i32 0
  store i32 700, i32* %29, align 4
  %30 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %28, i32 0, i32 1
  store i64 %26, i64* %30, align 8
  %31 = bitcast %struct.EvTxt* %28 to %union.tagged*
  br label %union.read

union.read:
  %32 = phi %union.tagged* [ %15, %union.member ], [ %23, %union.member.1 ], [ %31, %union.member.2 ]
  store %union.tagged* %32, %union.tagged** %kept.addr, align 8
  %33 = load %union.tagged*, %union.tagged** %kept.addr, align 8
  %34 = call i64 @nish_arena_mark()
  %35 = call i8* @show(%union.tagged* %33)
  %36 = call i8* @nish_arena_keep(i64 %34, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %38 = call i32 @churn(%struct.Event* %37, i32 1000)
  %39 = call i8* @nish_str_from_i32(i32 %38)
  %40 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.10 to i8*), i8* %39)
  call void @nish_print(i8* %40)
  %41 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  call void @ev_fill(%struct.Event* %41, i32 -2)
  %42 = load %union.tagged*, %union.tagged** %kept.addr, align 8
  %43 = call i64 @nish_arena_mark()
  %44 = call i8* @show(%union.tagged* %42)
  %45 = call i8* @nish_arena_keep(i64 %43, i8* %44)
  call void @nish_print(i8* %45)
  %46 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %47 = getelementptr inbounds %struct.Event, %struct.Event* %46, i32 0, i32 0, i64 0
  %48 = bitcast i8* %47 to i32*
  %49 = load i32, i32* %48, align 4
  switch i32 %49, label %union.unknown.1 [
    i32 3, label %union.member.3
    i32 -2, label %union.member.4
    i32 700, label %union.member.5
  ]

union.unknown.1:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.9 to i8*))
  unreachable

union.member.3:
  %50 = getelementptr inbounds %struct.Event, %struct.Event* %46, i32 0, i32 0, i64 8
  %51 = bitcast i8* %50 to %struct.KeyInfo*
  %52 = bitcast %struct.KeyInfo* %51 to i8*
  %53 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %53, i8* align 8 %52, i64 16, i1 false)
  %54 = bitcast i8* %53 to %struct.KeyInfo*
  %55 = call i8* @nish_alloc_struct(i64 16)
  %56 = bitcast i8* %55 to %struct.EvKey*
  %57 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %56, i32 0, i32 0
  store i32 3, i32* %57, align 4
  %58 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %56, i32 0, i32 1
  store %struct.KeyInfo* %54, %struct.KeyInfo** %58, align 8
  %59 = bitcast %struct.EvKey* %56 to %union.tagged*
  br label %union.read.1

union.member.4:
  %60 = getelementptr inbounds %struct.Event, %struct.Event* %46, i32 0, i32 0, i64 8
  %61 = bitcast i8* %60 to double*
  %62 = load double, double* %61, align 8
  %63 = call i8* @nish_alloc_struct(i64 16)
  %64 = bitcast i8* %63 to %struct.EvNeg*
  %65 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %64, i32 0, i32 0
  store i32 -2, i32* %65, align 4
  %66 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %64, i32 0, i32 1
  store double %62, double* %66, align 8
  %67 = bitcast %struct.EvNeg* %64 to %union.tagged*
  br label %union.read.1

union.member.5:
  %68 = getelementptr inbounds %struct.Event, %struct.Event* %46, i32 0, i32 0, i64 8
  %69 = bitcast i8* %68 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = call i8* @nish_alloc_struct(i64 16)
  %72 = bitcast i8* %71 to %struct.EvTxt*
  %73 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %72, i32 0, i32 0
  store i32 700, i32* %73, align 4
  %74 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %72, i32 0, i32 1
  store i64 %70, i64* %74, align 8
  %75 = bitcast %struct.EvTxt* %72 to %union.tagged*
  br label %union.read.1

union.read.1:
  %76 = phi %union.tagged* [ %59, %union.member.3 ], [ %67, %union.member.4 ], [ %75, %union.member.5 ]
  %77 = call i64 @nish_arena_mark()
  %78 = call i8* @show(%union.tagged* %76)
  %79 = call i8* @nish_arena_keep(i64 %77, i8* %78)
  call void @nish_print(i8* %79)
  %80 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  call void @ev_fill(%struct.Event* %80, i32 700)
  %81 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %82 = getelementptr inbounds %struct.Event, %struct.Event* %81, i32 0, i32 0, i64 0
  %83 = bitcast i8* %82 to i32*
  %84 = load i32, i32* %83, align 4
  switch i32 %84, label %union.unknown.2 [
    i32 3, label %union.member.6
    i32 -2, label %union.member.7
    i32 700, label %union.member.8
  ]

union.unknown.2:
  call void @nish_panic(i8* bitcast ({ i64, [64 x i8] }* @.str.9 to i8*))
  unreachable

union.member.6:
  %85 = getelementptr inbounds %struct.Event, %struct.Event* %81, i32 0, i32 0, i64 8
  %86 = bitcast i8* %85 to %struct.KeyInfo*
  %87 = bitcast %struct.KeyInfo* %86 to i8*
  %88 = call i8* @nish_alloc_struct(i64 16)
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* align 8 %88, i8* align 8 %87, i64 16, i1 false)
  %89 = bitcast i8* %88 to %struct.KeyInfo*
  %90 = call i8* @nish_alloc_struct(i64 16)
  %91 = bitcast i8* %90 to %struct.EvKey*
  %92 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %91, i32 0, i32 0
  store i32 3, i32* %92, align 4
  %93 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %91, i32 0, i32 1
  store %struct.KeyInfo* %89, %struct.KeyInfo** %93, align 8
  %94 = bitcast %struct.EvKey* %91 to %union.tagged*
  br label %union.read.2

union.member.7:
  %95 = getelementptr inbounds %struct.Event, %struct.Event* %81, i32 0, i32 0, i64 8
  %96 = bitcast i8* %95 to double*
  %97 = load double, double* %96, align 8
  %98 = call i8* @nish_alloc_struct(i64 16)
  %99 = bitcast i8* %98 to %struct.EvNeg*
  %100 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %99, i32 0, i32 0
  store i32 -2, i32* %100, align 4
  %101 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %99, i32 0, i32 1
  store double %97, double* %101, align 8
  %102 = bitcast %struct.EvNeg* %99 to %union.tagged*
  br label %union.read.2

union.member.8:
  %103 = getelementptr inbounds %struct.Event, %struct.Event* %81, i32 0, i32 0, i64 8
  %104 = bitcast i8* %103 to i64*
  %105 = load i64, i64* %104, align 8
  %106 = call i8* @nish_alloc_struct(i64 16)
  %107 = bitcast i8* %106 to %struct.EvTxt*
  %108 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %107, i32 0, i32 0
  store i32 700, i32* %108, align 4
  %109 = getelementptr inbounds %struct.EvTxt, %struct.EvTxt* %107, i32 0, i32 1
  store i64 %105, i64* %109, align 8
  %110 = bitcast %struct.EvTxt* %107 to %union.tagged*
  br label %union.read.2

union.read.2:
  %111 = phi %union.tagged* [ %94, %union.member.6 ], [ %102, %union.member.7 ], [ %110, %union.member.8 ]
  %112 = call i64 @nish_arena_mark()
  %113 = call i8* @show(%union.tagged* %111)
  %114 = call i8* @nish_arena_keep(i64 %112, i8* %113)
  %115 = call i8* @nish_str_concat(i8* %114, i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*))
  %116 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %117 = getelementptr inbounds %struct.Event, %struct.Event* %116, i32 0, i32 0, i64 24
  %118 = bitcast i8* %117 to i32*
  %119 = load i32, i32* %118, align 4
  %120 = call i8* @nish_str_from_i32(i32 %119)
  %121 = call i8* @nish_str_concat(i8* %115, i8* %120)
  call void @nish_print(i8* %121)
  %122 = call i8* @nish_alloc_struct(i64 16)
  %123 = bitcast i8* %122 to %struct.KeyInfo*
  %124 = bitcast %struct.KeyInfo* %123 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %124, i8 0, i64 16, i1 false)
  store %struct.KeyInfo* %123, %struct.KeyInfo** %info.addr, align 8
  %125 = load %struct.KeyInfo*, %struct.KeyInfo** %info.addr, align 8
  %126 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %125, i32 0, i32 0
  store i32 41, i32* %126, align 4
  %127 = call i8* @nish_alloc_struct(i64 16)
  %128 = bitcast i8* %127 to %struct.EvKey*
  %129 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %128, i32 0, i32 0
  store i32 3, i32* %129, align 4
  %130 = load %struct.KeyInfo*, %struct.KeyInfo** %info.addr, align 8
  %131 = getelementptr inbounds %struct.EvKey, %struct.EvKey* %128, i32 0, i32 1
  store %struct.KeyInfo* %130, %struct.KeyInfo** %131, align 8
  store %struct.EvKey* %128, %struct.EvKey** %key.addr, align 8
  %132 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %133 = load %struct.EvKey*, %struct.EvKey** %key.addr, align 8
  %134 = bitcast %struct.EvKey* %133 to %union.tagged*
  call void @put(%struct.Event* %132, %union.tagged* %134)
  %135 = load %struct.KeyInfo*, %struct.KeyInfo** %info.addr, align 8
  %136 = getelementptr inbounds %struct.KeyInfo, %struct.KeyInfo* %135, i32 0, i32 0
  store i32 0, i32* %136, align 4
  %137 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %138 = call i32 @ev_sum(%struct.Event* %137)
  %139 = call i8* @nish_str_from_i32(i32 %138)
  %140 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), i8* %139)
  %141 = call i8* @nish_str_concat(i8* %140, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %142 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %143 = getelementptr inbounds %struct.Event, %struct.Event* %142, i32 0, i32 0, i64 0
  %144 = bitcast i8* %143 to i32*
  %145 = load i32, i32* %144, align 4
  %146 = call i8* @nish_str_from_i32(i32 %145)
  %147 = call i8* @nish_str_concat(i8* %141, i8* %146)
  %148 = call i8* @nish_str_concat(i8* %147, i8* bitcast ({ i64, [9 x i8] }* @.str.11 to i8*))
  %149 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %150 = getelementptr inbounds %struct.Event, %struct.Event* %149, i32 0, i32 0, i64 24
  %151 = bitcast i8* %150 to i32*
  %152 = load i32, i32* %151, align 4
  %153 = call i8* @nish_str_from_i32(i32 %152)
  %154 = call i8* @nish_str_concat(i8* %148, i8* %153)
  call void @nish_print(i8* %154)
  %155 = call i8* @nish_alloc_struct(i64 16)
  %156 = bitcast i8* %155 to %struct.EvNeg*
  %157 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %156, i32 0, i32 0
  store i32 -2, i32* %157, align 4
  %158 = getelementptr inbounds %struct.EvNeg, %struct.EvNeg* %156, i32 0, i32 1
  store double 0x4016000000000000, double* %158, align 8
  store %struct.EvNeg* %156, %struct.EvNeg** %neg.addr, align 8
  %159 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %160 = load %struct.EvNeg*, %struct.EvNeg** %neg.addr, align 8
  %161 = bitcast %struct.EvNeg* %160 to %union.tagged*
  call void @put(%struct.Event* %159, %union.tagged* %161)
  %162 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %163 = call i32 @ev_sum(%struct.Event* %162)
  %164 = call i8* @nish_str_from_i32(i32 %163)
  %165 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), i8* %164)
  %166 = call i8* @nish_str_concat(i8* %165, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %167 = load %struct.Event*, %struct.Event** %ev.addr, align 8
  %168 = getelementptr inbounds %struct.Event, %struct.Event* %167, i32 0, i32 0, i64 0
  %169 = bitcast i8* %168 to i32*
  %170 = load i32, i32* %169, align 4
  %171 = call i8* @nish_str_from_i32(i32 %170)
  %172 = call i8* @nish_str_concat(i8* %166, i8* %171)
  call void @nish_print(i8* %172)
  %173 = bitcast %struct.Late* %Late.obj to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %173, i8 0, i64 6, i1 false)
  store %struct.Late* %Late.obj, %struct.Late** %late.addr, align 8
  %174 = load %struct.Late*, %struct.Late** %late.addr, align 8
  call void @late_fill(%struct.Late* %174, i32 1)
  %175 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %176 = call i64 @nish_arena_mark()
  %177 = call i8* @showLate(%struct.Late* %175)
  %178 = call i8* @nish_arena_keep(i64 %176, i8* %177)
  call void @nish_print(i8* %178)
  %179 = load %struct.Late*, %struct.Late** %late.addr, align 8
  call void @late_fill(%struct.Late* %179, i32 200)
  %180 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %181 = call i64 @nish_arena_mark()
  %182 = call i8* @showLate(%struct.Late* %180)
  %183 = call i8* @nish_arena_keep(i64 %181, i8* %182)
  %184 = call i8* @nish_str_concat(i8* %183, i8* bitcast ({ i64, [8 x i8] }* @.str.14 to i8*))
  %185 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %186 = getelementptr inbounds %struct.Late, %struct.Late* %185, i32 0, i32 0, i64 0
  %187 = load i8, i8* %186, align 1
  %188 = zext i8 %187 to i64
  %189 = call i8* @nish_str_from_u64(i64 %188)
  %190 = call i8* @nish_str_concat(i8* %184, i8* %189)
  call void @nish_print(i8* %190)
  store i16 999, i16* %wide.addr, align 2
  %191 = call i8* @nish_alloc_struct(i64 8)
  %192 = bitcast i8* %191 to %struct.SmallA*
  %193 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %192, i32 0, i32 0
  store i32 1, i32* %193, align 4
  %194 = load i16, i16* %wide.addr, align 2
  %195 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %192, i32 0, i32 1
  store i16 %194, i16* %195, align 2
  store %struct.SmallA* %192, %struct.SmallA** %a.addr, align 8
  %196 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %197 = load %struct.SmallA*, %struct.SmallA** %a.addr, align 8
  %198 = bitcast %struct.SmallA* %197 to %union.tagged*
  call void @putLate(%struct.Late* %196, %union.tagged* %198)
  %199 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %200 = call i32 @late_sum(%struct.Late* %199)
  %201 = call i8* @nish_str_from_i32(i32 %200)
  %202 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.12 to i8*), i8* %201)
  %203 = call i8* @nish_str_concat(i8* %202, i8* bitcast ({ i64, [7 x i8] }* @.str.13 to i8*))
  %204 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %205 = getelementptr inbounds %struct.Late, %struct.Late* %204, i32 0, i32 0, i64 5
  %206 = load i8, i8* %205, align 1
  %207 = zext i8 %206 to i64
  %208 = call i8* @nish_str_from_u64(i64 %207)
  %209 = call i8* @nish_str_concat(i8* %203, i8* %208)
  call void @nish_print(i8* %209)
  %210 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %211 = getelementptr inbounds %struct.Late, %struct.Late* %210, i32 0, i32 0, i64 5
  store i8 200, i8* %211, align 1
  %212 = load %struct.Late*, %struct.Late** %late.addr, align 8
  %213 = getelementptr inbounds %struct.Late, %struct.Late* %212, i32 0, i32 0, i64 5
  %214 = load i8, i8* %213, align 1
  %215 = zext i8 %214 to i32
  switch i32 %215, label %union.unknown.3 [
    i32 1, label %union.member.9
    i32 200, label %union.member.10
  ]

union.unknown.3:
  call void @nish_panic(i8* bitcast ({ i64, [63 x i8] }* @.str.6 to i8*))
  unreachable

union.member.9:
  %216 = getelementptr inbounds %struct.Late, %struct.Late* %212, i32 0, i32 0, i64 1
  %217 = bitcast i8* %216 to i16*
  %218 = load i16, i16* %217, align 1
  %219 = call i8* @nish_alloc_struct(i64 8)
  %220 = bitcast i8* %219 to %struct.SmallA*
  %221 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %220, i32 0, i32 0
  store i32 1, i32* %221, align 4
  %222 = getelementptr inbounds %struct.SmallA, %struct.SmallA* %220, i32 0, i32 1
  store i16 %218, i16* %222, align 2
  %223 = bitcast %struct.SmallA* %220 to %union.tagged*
  br label %union.read.3

union.member.10:
  %224 = getelementptr inbounds %struct.Late, %struct.Late* %212, i32 0, i32 0, i64 1
  %225 = bitcast i8* %224 to float*
  %226 = load float, float* %225, align 1
  %227 = call i8* @nish_alloc_struct(i64 8)
  %228 = bitcast i8* %227 to %struct.SmallB*
  %229 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %228, i32 0, i32 0
  store i32 200, i32* %229, align 4
  %230 = getelementptr inbounds %struct.SmallB, %struct.SmallB* %228, i32 0, i32 1
  store float %226, float* %230, align 4
  %231 = bitcast %struct.SmallB* %228 to %union.tagged*
  br label %union.read.3

union.read.3:
  %232 = phi %union.tagged* [ %223, %union.member.9 ], [ %231, %union.member.10 ]
  %233 = getelementptr inbounds %union.tagged, %union.tagged* %232, i32 0, i32 0
  %234 = load i32, i32* %233, align 4
  %235 = icmp eq i32 %234, 200
  %236 = select i1 %235, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*)
  call void @nish_print(i8* %236)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
