%struct.ThreadScope = type { i32 }
%struct.AtomicI32 = type { i32 }
%struct.AtomicI64 = type { i64 }
%struct.AtomicI32Array = type { i32, %struct.nish_array* }
%struct.AtomicI64Array = type { i32, %struct.nish_array* }
%struct.Tally = type { i32, i32 }
%struct.Mutex$$Tally = type { %struct.MutexGuard$$Tally* }
%struct.MutexGuard$$Tally = type { %struct.Tally*, i32 }
%struct.Weights = type { i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.$AtomicI32Array.str = type { i1, %struct.AtomicI32Array*, i8* }
%struct.nish_result.$AtomicI64Array.str = type { i1, %struct.AtomicI64Array*, i8* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@llvm.global_ctors = appending global [1 x { i32, void ()*, i8* }] [{ i32, void ()*, i8* } { i32 101, void ()* @nish.round.init, i8* null }]
@.str.0 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"parallelMapInto: dst has \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c" elements and src has \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"spawn: destination index \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c" is out of range for an array of \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c" elements\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"scopeWithStack: a stack of \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c" bytes is below the minimum of \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"array length out of range\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@nish_arena = external thread_local(initialexec) global %struct.nish_arena, align 8

declare double @floor(double)
declare double @ceil(double)
declare double @trunc(double)
declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare noundef i32 @Weights.scaledSum$arrow0(i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.Weights* noundef nonnull readonly align 8 dereferenceable(4) nocapture) #1
declare noundef i32 @scaledParts$arrow0(i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef i32 @scaledParts$arrow1(i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare noundef i32 @weighted$arrow0(i32 noundef, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, %struct.Weights* noundef nonnull readonly align 8 dereferenceable(4) nocapture) #1
declare void @nish_main$arrow0(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture) #1
declare void @nish_main$arrow1(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture, i32 noundef) #1
declare void @nish_main$arrow2(i8* noundef nonnull noalias readonly align 8 nocapture, %struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture, i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #3
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare double @nish_floor(double) #0
declare double @nish_ceil(double) #0
declare void @nish_round_init(double (double)*, double (double)*, double (double)*) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #4
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare void @nish_scope_spawn(i8* noundef nonnull, void (i8*)* noundef nonnull, void (i8*)* noundef nonnull, i8* noundef nonnull, i64 noundef) #1
declare void @nish_mutex_wait(i32* noundef nonnull) #1
declare i32 @llvm.fptosi.sat.i32.f64(double) #0

define internal void @nish.round.init() nounwind {
entry:
  call void @nish_round_init(double (double)* @floor, double (double)* @ceil, double (double)* @trunc)
  ret void
}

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

define internal noundef i32 @nish.reduceBlockCount(i32 noundef %n) #0 {
entry:
  %wanted.addr = alloca i32, align 4
  %0 = sitofp i32 %n to double
  %1 = sitofp i32 1048576 to double
  %2 = fdiv double %0, %1
  %3 = call double @nish_ceil(double %2)
  %4 = call i32 @llvm.fptosi.sat.i32.f64(double %3)
  store i32 %4, i32* %wanted.addr, align 4
  %5 = load i32, i32* %wanted.addr, align 4
  %6 = icmp slt i32 %5, 64
  br i1 %6, label %cond.true, label %cond.false

cond.true:
  %7 = load i32, i32* %wanted.addr, align 4
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ %7, %cond.true ], [ 64, %cond.false ]
  ret i32 %8
}

define internal noundef i32 @nish.reduceBlockStart(i32 noundef %n, i32 noundef %blocks, i32 noundef %k) #0 {
entry:
  %0 = sitofp i32 %n to double
  %1 = sitofp i32 %k to double
  %2 = fmul double %0, %1
  %3 = sitofp i32 %blocks to double
  %4 = fdiv double %2, %3
  %5 = call double @nish_floor(double %4)
  %6 = call i32 @llvm.fptosi.sat.i32.f64(double %5)
  ret i32 %6
}

define internal void @nish.dstTooShort(i32 noundef %have, i32 noundef %want) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %have)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.0 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [23 x i8] }* @.str.1 to i8*))
  %3 = call i8* @nish_str_from_i32(i32 %want)
  %4 = call i8* @nish_str_concat(i8* %2, i8* %3)
  call void @nish_panic(i8* %4)
  unreachable
}

define internal void @nish.slotOutOfRange(i32 noundef %at, i32 noundef %length) #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_str_from_i32(i32 %at)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.2 to i8*), i8* %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [34 x i8] }* @.str.3 to i8*))
  %3 = call i8* @nish_str_from_i32(i32 %length)
  %4 = call i8* @nish_str_concat(i8* %2, i8* %3)
  %5 = call i8* @nish_str_concat(i8* %4, i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*))
  call void @nish_panic(i8* %5)
  unreachable
}

define internal noundef zeroext i1 @nish.slotWritten(i32 noundef %at) #0 {
entry:
  %0 = icmp slt i32 %at, 0
  br i1 %0, label %lor.end, label %lor.rhs

lor.rhs:
  %1 = icmp sge i32 %at, 0
  br label %lor.end

lor.end:
  %2 = phi i1 [ true, %entry ], [ %1, %lor.rhs ]
  ret i1 %2
}

define { i1, i32, i32 } @nish.ThreadScope.join(%struct.ThreadScope* noundef nonnull readonly align 8 dereferenceable(4) nocapture %this) #2 {
entry:
  ret { i1, i32, i32 } { i1 true, i32 undef, i32 undef }
}

define noundef nonnull align 8 dereferenceable(4) %struct.ThreadScope* @nish.scope() #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 4)
  %1 = bitcast i8* %0 to %struct.ThreadScope*
  %2 = getelementptr inbounds %struct.ThreadScope, %struct.ThreadScope* %1, i32 0, i32 0
  store i32 0, i32* %2, align 4, !tbaa !4
  ret %struct.ThreadScope* %1
}

define noundef nonnull align 8 dereferenceable(4) %struct.ThreadScope* @nish.scopeWithStack(i32 noundef %bytes) #1 {
entry:
  %s.addr = alloca %struct.ThreadScope*, align 8
  %0 = icmp slt i32 %bytes, 131072
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_str_from_i32(i32 %bytes)
  %2 = call i8* @nish_str_concat(i8* bitcast ({ i64, [28 x i8] }* @.str.5 to i8*), i8* %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [32 x i8] }* @.str.6 to i8*))
  %4 = call i8* @nish_str_from_i32(i32 131072)
  %5 = call i8* @nish_str_concat(i8* %3, i8* %4)
  call void @nish_panic(i8* %5)
  unreachable

if.end:
  %6 = call %struct.ThreadScope* @nish.scope()
  store %struct.ThreadScope* %6, %struct.ThreadScope** %s.addr, align 8
  %7 = load %struct.ThreadScope*, %struct.ThreadScope** %s.addr, align 8
  %8 = getelementptr inbounds %struct.ThreadScope, %struct.ThreadScope* %7, i32 0, i32 0
  store i32 %bytes, i32* %8, align 4, !tbaa !4
  %9 = load %struct.ThreadScope*, %struct.ThreadScope** %s.addr, align 8
  ret %struct.ThreadScope* %9
}

define void @nish.AtomicI32.constructor(%struct.AtomicI32* noundef nonnull noalias align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  store i32 %value, i32* %0, align 4, !tbaa !6
  ret void
}

define noundef i32 @nish.AtomicI32.load(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = load atomic i32, i32* %0 seq_cst, align 4
  ret i32 %1
}

define void @nish.AtomicI32.store(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  store atomic i32 %value, i32* %0 seq_cst, align 4
  ret void
}

define noundef i32 @nish.AtomicI32.add(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %delta) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = atomicrmw add i32* %0, i32 %delta seq_cst, align 4
  ret i32 %1
}

define noundef i32 @nish.AtomicI32.sub(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %delta) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = atomicrmw sub i32* %0, i32 %delta seq_cst, align 4
  ret i32 %1
}

define noundef i32 @nish.AtomicI32.min(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = atomicrmw min i32* %0, i32 %value seq_cst, align 4
  ret i32 %1
}

define noundef i32 @nish.AtomicI32.max(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = atomicrmw max i32* %0, i32 %value seq_cst, align 4
  ret i32 %1
}

define noundef i32 @nish.AtomicI32.exchange(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = atomicrmw xchg i32* %0, i32 %value seq_cst, align 4
  ret i32 %1
}

define noundef i32 @nish.AtomicI32.compareExchange(%struct.AtomicI32* noundef nonnull align 8 dereferenceable(4) nocapture %this, i32 noundef %expected, i32 noundef %desired) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32, %struct.AtomicI32* %this, i32 0, i32 0
  %1 = cmpxchg i32* %0, i32 %expected, i32 %desired seq_cst seq_cst, align 4
  %2 = extractvalue { i32, i1 } %1, 0
  ret i32 %2
}

define void @nish.AtomicI64.constructor(%struct.AtomicI64* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i64 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  store i64 %value, i64* %0, align 8, !tbaa !9
  ret void
}

define noundef i64 @nish.AtomicI64.load(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = load atomic i64, i64* %0 seq_cst, align 8
  ret i64 %1
}

define void @nish.AtomicI64.store(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  store atomic i64 %value, i64* %0 seq_cst, align 8
  ret void
}

define noundef i64 @nish.AtomicI64.add(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %delta) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = atomicrmw add i64* %0, i64 %delta seq_cst, align 8
  ret i64 %1
}

define noundef i64 @nish.AtomicI64.sub(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %delta) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = atomicrmw sub i64* %0, i64 %delta seq_cst, align 8
  ret i64 %1
}

define noundef i64 @nish.AtomicI64.min(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = atomicrmw min i64* %0, i64 %value seq_cst, align 8
  ret i64 %1
}

define noundef i64 @nish.AtomicI64.max(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = atomicrmw max i64* %0, i64 %value seq_cst, align 8
  ret i64 %1
}

define noundef i64 @nish.AtomicI64.exchange(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = atomicrmw xchg i64* %0, i64 %value seq_cst, align 8
  ret i64 %1
}

define noundef i64 @nish.AtomicI64.compareExchange(%struct.AtomicI64* noundef nonnull align 8 dereferenceable(8) nocapture %this, i64 noundef %expected, i64 noundef %desired) #2 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64, %struct.AtomicI64* %this, i32 0, i32 0
  %1 = cmpxchg i64* %0, i64 %expected, i64 %desired seq_cst seq_cst, align 8
  %2 = extractvalue { i64, i1 } %1, 0
  ret i64 %2
}

define noundef nonnull align 8 i8* @nish.atomicArrayLengthFault(i32 noundef %length) #0 {
entry:
  %0 = icmp slt i32 %length, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i8* [ bitcast ({ i64, [26 x i8] }* @.str.7 to i8*), %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.8 to i8*), %cond.false ]
  ret i8* %1
}

define internal void @nish.atomicArrayCheckLength(i32 noundef %length) #1 {
entry:
  %fault.addr = alloca i8*, align 8
  %0 = call i8* @nish.atomicArrayLengthFault(i32 %length)
  store i8* %0, i8** %fault.addr, align 8
  %1 = load i8*, i8** %fault.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i8*, i8** %fault.addr, align 8
  call void @nish_panic(i8* %6)
  unreachable

if.end:
  ret void
}

define void @nish.AtomicI32Array.constructor(%struct.AtomicI32Array* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %length) #1 {
entry:
  %fill.at = alloca i64, align 8
  call void @nish.atomicArrayCheckLength(i32 %length)
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 0
  store i32 %length, i32* %0, align 4, !tbaa !12
  %1 = icmp sge i32 %length, 0
  br i1 %1, label %if.then, label %if.else

if.then:
  %2 = sext i32 %length to i64
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 %2, i64* %5, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 %2, i64* %6, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %7 = mul i64 %2, 4
  %8 = add i64 %7, 192
  %9 = call i8* @nish_alloc_struct(i64 %8)
  %10 = ptrtoint i8* %9 to i64
  %11 = sub i64 0, %10
  %12 = and i64 %11, 63
  %13 = add i64 %12, 64
  %14 = getelementptr inbounds i8, i8* %9, i64 %13
  call void @llvm.memset.p0i8.i64(i8* align 8 %14, i8 0, i64 %7, i1 false), !alias.scope !17, !noalias !16
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %16 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %16, align 8, !tbaa !24
  br label %if.end

if.else:
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_array*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %22 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  store %struct.nish_array* %18, %struct.nish_array** %22, align 8, !tbaa !24
  br label %if.end

if.end:
  %23 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !tbaa !24
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  store i64 0, i64* %fill.at, align 8
  br label %fill.cond

fill.cond:
  %27 = load i64, i64* %fill.at, align 8
  %28 = icmp slt i64 %27, %26
  br i1 %28, label %fill.body, label %fill.end

fill.body:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = bitcast i8* %30 to i32*
  %32 = getelementptr inbounds i32, i32* %31, i64 %27
  store i32 0, i32* %32, align 4, !alias.scope !17, !noalias !16, !tbaa !26
  %33 = add i64 %27, 1
  store i64 %33, i64* %fill.at, align 8
  br label %fill.cond

fill.end:
  ret void
}

define noundef i32 @nish.AtomicI32Array.load(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = load atomic i32, i32* %9 seq_cst, align 4
  ret i32 %10
}

define void @nish.AtomicI32Array.store(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  store atomic i32 %value, i32* %9 seq_cst, align 4
  ret void
}

define noundef i32 @nish.AtomicI32Array.add(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %delta) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = atomicrmw add i32* %9, i32 %delta seq_cst, align 4
  ret i32 %10
}

define noundef i32 @nish.AtomicI32Array.sub(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %delta) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = atomicrmw sub i32* %9, i32 %delta seq_cst, align 4
  ret i32 %10
}

define noundef i32 @nish.AtomicI32Array.min(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = atomicrmw min i32* %9, i32 %value seq_cst, align 4
  ret i32 %10
}

define noundef i32 @nish.AtomicI32Array.max(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = atomicrmw max i32* %9, i32 %value seq_cst, align 4
  ret i32 %10
}

define noundef i32 @nish.AtomicI32Array.exchange(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = atomicrmw xchg i32* %9, i32 %value seq_cst, align 4
  ret i32 %10
}

define noundef i32 @nish.AtomicI32Array.compareExchange(%struct.AtomicI32Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i32 noundef %expected, i32 noundef %desired) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI32Array, %struct.AtomicI32Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !24
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i32*
  %9 = getelementptr inbounds i32, i32* %8, i64 %2
  %10 = cmpxchg i32* %9, i32 %expected, i32 %desired seq_cst seq_cst, align 4
  %11 = extractvalue { i32, i1 } %10, 0
  ret i32 %11
}

define void @nish.AtomicI64Array.constructor(%struct.AtomicI64Array* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i32 noundef %length) #1 {
entry:
  %fill.at = alloca i64, align 8
  call void @nish.atomicArrayCheckLength(i32 %length)
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 0
  store i32 %length, i32* %0, align 4, !tbaa !28
  %1 = icmp sge i32 %length, 0
  br i1 %1, label %if.then, label %if.else

if.then:
  %2 = sext i32 %length to i64
  %3 = call i8* @nish_alloc_struct(i64 24)
  %4 = bitcast i8* %3 to %struct.nish_array*
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 0
  store i64 %2, i64* %5, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 1
  store i64 %2, i64* %6, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %7 = mul i64 %2, 8
  %8 = add i64 %7, 192
  %9 = call i8* @nish_alloc_struct(i64 %8)
  %10 = ptrtoint i8* %9 to i64
  %11 = sub i64 0, %10
  %12 = and i64 %11, 63
  %13 = add i64 %12, 64
  %14 = getelementptr inbounds i8, i8* %9, i64 %13
  call void @llvm.memset.p0i8.i64(i8* align 8 %14, i8 0, i64 %7, i1 false), !alias.scope !17, !noalias !16
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %4, i64 0, i32 2
  store i8* %14, i8** %15, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %16 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  store %struct.nish_array* %4, %struct.nish_array** %16, align 8, !tbaa !29
  br label %if.end

if.else:
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_array*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  store i64 0, i64* %19, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  store i64 0, i64* %20, align 8, !alias.scope !16, !noalias !17, !tbaa !22
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  store i8* null, i8** %21, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %22 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  store %struct.nish_array* %18, %struct.nish_array** %22, align 8, !tbaa !29
  br label %if.end

if.end:
  %23 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %24 = load %struct.nish_array*, %struct.nish_array** %23, align 8, !tbaa !29
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  store i64 0, i64* %fill.at, align 8
  br label %fill.cond

fill.cond:
  %27 = load i64, i64* %fill.at, align 8
  %28 = icmp slt i64 %27, %26
  br i1 %28, label %fill.body, label %fill.end

fill.body:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %24, i64 0, i32 2
  %30 = load i8*, i8** %29, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %31 = bitcast i8* %30 to i64*
  %32 = getelementptr inbounds i64, i64* %31, i64 %27
  store i64 0, i64* %32, align 8, !alias.scope !17, !noalias !16, !tbaa !31
  %33 = add i64 %27, 1
  store i64 %33, i64* %fill.at, align 8
  br label %fill.cond

fill.end:
  ret void
}

define noundef i64 @nish.AtomicI64Array.load(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = load atomic i64, i64* %9 seq_cst, align 8
  ret i64 %10
}

define void @nish.AtomicI64Array.store(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  store atomic i64 %value, i64* %9 seq_cst, align 8
  ret void
}

define noundef i64 @nish.AtomicI64Array.add(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %delta) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = atomicrmw add i64* %9, i64 %delta seq_cst, align 8
  ret i64 %10
}

define noundef i64 @nish.AtomicI64Array.sub(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %delta) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = atomicrmw sub i64* %9, i64 %delta seq_cst, align 8
  ret i64 %10
}

define noundef i64 @nish.AtomicI64Array.min(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = atomicrmw min i64* %9, i64 %value seq_cst, align 8
  ret i64 %10
}

define noundef i64 @nish.AtomicI64Array.max(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = atomicrmw max i64* %9, i64 %value seq_cst, align 8
  ret i64 %10
}

define noundef i64 @nish.AtomicI64Array.exchange(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %value) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = atomicrmw xchg i64* %9, i64 %value seq_cst, align 8
  ret i64 %10
}

define noundef i64 @nish.AtomicI64Array.compareExchange(%struct.AtomicI64Array* noundef nonnull align 8 dereferenceable(16) nocapture %this, i32 noundef %i, i64 noundef %expected, i64 noundef %desired) #1 {
entry:
  %0 = getelementptr inbounds %struct.AtomicI64Array, %struct.AtomicI64Array* %this, i32 0, i32 1
  %1 = load %struct.nish_array*, %struct.nish_array** %0, align 8, !tbaa !29
  %2 = sext i32 %i to i64
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %5 = icmp ult i64 %2, %4
  br i1 %5, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %2, i64 %4)
  unreachable

bounds.ok:
  %6 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %1, i64 0, i32 2
  %7 = load i8*, i8** %6, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %8 = bitcast i8* %7 to i64*
  %9 = getelementptr inbounds i64, i64* %8, i64 %2
  %10 = cmpxchg i64* %9, i64 %expected, i64 %desired seq_cst seq_cst, align 8
  %11 = extractvalue { i64, i1 } %10, 0
  ret i64 %11
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$AtomicI32Array.str* @nish.atomicI32ArrayChecked(i32 noundef %length) #1 {
entry:
  %fault.addr = alloca i8*, align 8
  %0 = call i8* @nish.atomicArrayLengthFault(i32 %length)
  store i8* %0, i8** %fault.addr, align 8
  %1 = load i8*, i8** %fault.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i8*, i8** %fault.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_result.$AtomicI32Array.str*
  %9 = getelementptr inbounds %struct.nish_result.$AtomicI32Array.str, %struct.nish_result.$AtomicI32Array.str* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.$AtomicI32Array.str, %struct.nish_result.$AtomicI32Array.str* %8, i32 0, i32 2
  store i8* %6, i8** %10, align 8
  ret %struct.nish_result.$AtomicI32Array.str* %8

if.end:
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.AtomicI32Array*
  call void @nish.AtomicI32Array.constructor(%struct.AtomicI32Array* %12, i32 %length)
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_result.$AtomicI32Array.str*
  %15 = getelementptr inbounds %struct.nish_result.$AtomicI32Array.str, %struct.nish_result.$AtomicI32Array.str* %14, i32 0, i32 0
  store i1 true, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.$AtomicI32Array.str, %struct.nish_result.$AtomicI32Array.str* %14, i32 0, i32 1
  store %struct.AtomicI32Array* %12, %struct.AtomicI32Array** %16, align 8
  ret %struct.nish_result.$AtomicI32Array.str* %14
}

define noundef nonnull align 8 dereferenceable(24) %struct.nish_result.$AtomicI64Array.str* @nish.atomicI64ArrayChecked(i32 noundef %length) #1 {
entry:
  %fault.addr = alloca i8*, align 8
  %0 = call i8* @nish.atomicArrayLengthFault(i32 %length)
  store i8* %0, i8** %fault.addr, align 8
  %1 = load i8*, i8** %fault.addr, align 8
  %2 = bitcast i8* %1 to i64*
  %3 = load i64, i64* %2, align 8
  %4 = trunc i64 %3 to i32
  %5 = icmp sgt i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i8*, i8** %fault.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_result.$AtomicI64Array.str*
  %9 = getelementptr inbounds %struct.nish_result.$AtomicI64Array.str, %struct.nish_result.$AtomicI64Array.str* %8, i32 0, i32 0
  store i1 false, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.$AtomicI64Array.str, %struct.nish_result.$AtomicI64Array.str* %8, i32 0, i32 2
  store i8* %6, i8** %10, align 8
  ret %struct.nish_result.$AtomicI64Array.str* %8

if.end:
  %11 = call i8* @nish_alloc_struct(i64 16)
  %12 = bitcast i8* %11 to %struct.AtomicI64Array*
  call void @nish.AtomicI64Array.constructor(%struct.AtomicI64Array* %12, i32 %length)
  %13 = call i8* @nish_alloc_struct(i64 24)
  %14 = bitcast i8* %13 to %struct.nish_result.$AtomicI64Array.str*
  %15 = getelementptr inbounds %struct.nish_result.$AtomicI64Array.str, %struct.nish_result.$AtomicI64Array.str* %14, i32 0, i32 0
  store i1 true, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.$AtomicI64Array.str, %struct.nish_result.$AtomicI64Array.str* %14, i32 0, i32 1
  store %struct.AtomicI64Array* %12, %struct.AtomicI64Array** %16, align 8
  ret %struct.nish_result.$AtomicI64Array.str* %14
}

define void @nish.MutexGuard$$Tally.constructor(%struct.MutexGuard$$Tally* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, %struct.Tally* noundef nonnull align 8 dereferenceable(8) %value) #2 {
entry:
  %0 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %this, i32 0, i32 1
  store i32 0, i32* %0, align 4, !tbaa !33
  %1 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %this, i32 0, i32 0
  store %struct.Tally* %value, %struct.Tally** %1, align 8, !tbaa !34
  ret void
}

define void @nish.Mutex$$Tally.constructor(%struct.Mutex$$Tally* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, %struct.Tally* noundef nonnull align 8 dereferenceable(8) %init) #2 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.MutexGuard$$Tally*
  call void @nish.MutexGuard$$Tally.constructor(%struct.MutexGuard$$Tally* %1, %struct.Tally* %init)
  %2 = getelementptr inbounds %struct.Mutex$$Tally, %struct.Mutex$$Tally* %this, i32 0, i32 0
  store %struct.MutexGuard$$Tally* %1, %struct.MutexGuard$$Tally** %2, align 8, !tbaa !36
  ret void
}

define noundef nonnull align 8 dereferenceable(16) %struct.MutexGuard$$Tally* @nish.Mutex$$Tally.lock(%struct.Mutex$$Tally* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Mutex$$Tally, %struct.Mutex$$Tally* %this, i32 0, i32 0
  %1 = load %struct.MutexGuard$$Tally*, %struct.MutexGuard$$Tally** %0, align 8, !tbaa !36
  %2 = getelementptr inbounds %struct.MutexGuard$$Tally, %struct.MutexGuard$$Tally* %1, i32 0, i32 1
  %3 = cmpxchg i32* %2, i32 0, i32 1 acquire monotonic
  %4 = extractvalue { i32, i1 } %3, 1
  br i1 %4, label %lock.held, label %lock.wait

lock.wait:
  call void @nish_mutex_wait(i32* %2)
  br label %lock.held

lock.held:
  ret %struct.MutexGuard$$Tally* %1
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.24.Weights.scaledSum$arrow0$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 0
  %2 = load i32, i32* %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 3
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 4
  %6 = load %struct.Weights*, %struct.Weights** %5
  %7 = call i64 @nish_arena_mark()
  %8 = call i32 @Weights.scaledSum$arrow0(i32 %2, %struct.nish_array* %4, %struct.Weights* %6)
  call void @nish_arena_release(i64 %7)
  %9 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 5
  store i32 %8, i32* %9
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.24.Weights.scaledSum$arrow0$finish(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 2
  %4 = load i32, i32* %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 5
  %6 = load i32, i32* %5
  call void @nish.storeResult$i32(%struct.nish_array* %2, i32 %4, i32 %6)
  ret void
}

define void @nish.ThreadScope.spawn$i32$i32$fn.24.Weights.scaledSum$arrow0(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, %struct.Weights* noundef %cap.1) #1 {
entry:
  %task.payload = alloca { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, align 8
  %0 = call i1 @nish.slotWritten(i32 %at)
  %1 = xor i1 %0, true
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i32 @Weights.scaledSum$arrow0(i32 %arg, %struct.nish_array* %cap.0, %struct.Weights* %cap.1)
  ret void

if.end:
  %3 = icmp slt i32 %at, 0
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = trunc i64 %5 to i32
  %7 = icmp sge i32 %at, %6
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %if.end ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = trunc i64 %10 to i32
  call void @nish.slotOutOfRange(i32 %at, i32 %11)
  br label %if.end.1

if.end.1:
  %12 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 0
  store i32 %arg, i32* %12
  %13 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %dst, %struct.nish_array** %13
  %14 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 2
  store i32 %at, i32* %14
  %15 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 3
  store %struct.nish_array* %cap.0, %struct.nish_array** %15
  %16 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 4
  store %struct.Weights* %cap.1, %struct.Weights** %16
  %17 = bitcast { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload to i8*
  %18 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %18, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.24.Weights.scaledSum$arrow0$run, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.24.Weights.scaledSum$arrow0$finish, i8* %17, i64 ptrtoint ({ i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* getelementptr ({ i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow0$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 0
  %2 = load i32, i32* %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 3
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 4
  %6 = load i32, i32* %5
  %7 = call i64 @nish_arena_mark()
  %8 = call i32 @scaledParts$arrow0(i32 %2, %struct.nish_array* %4, i32 %6)
  call void @nish_arena_release(i64 %7)
  %9 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 5
  store i32 %8, i32* %9
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow0$finish(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 2
  %4 = load i32, i32* %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 5
  %6 = load i32, i32* %5
  call void @nish.storeResult$i32(%struct.nish_array* %2, i32 %4, i32 %6)
  ret void
}

define void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow0(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, i32 noundef %cap.1) #1 {
entry:
  %task.payload = alloca { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, align 8
  %0 = call i1 @nish.slotWritten(i32 %at)
  %1 = xor i1 %0, true
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i32 @scaledParts$arrow0(i32 %arg, %struct.nish_array* %cap.0, i32 %cap.1)
  ret void

if.end:
  %3 = icmp slt i32 %at, 0
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = trunc i64 %5 to i32
  %7 = icmp sge i32 %at, %6
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %if.end ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = trunc i64 %10 to i32
  call void @nish.slotOutOfRange(i32 %at, i32 %11)
  br label %if.end.1

if.end.1:
  %12 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 0
  store i32 %arg, i32* %12
  %13 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %dst, %struct.nish_array** %13
  %14 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 2
  store i32 %at, i32* %14
  %15 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 3
  store %struct.nish_array* %cap.0, %struct.nish_array** %15
  %16 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 4
  store i32 %cap.1, i32* %16
  %17 = bitcast { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload to i8*
  %18 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %18, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow0$run, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow0$finish, i8* %17, i64 ptrtoint ({ i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* getelementptr ({ i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow1$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 0
  %2 = load i32, i32* %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 3
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 4
  %6 = load i32, i32* %5
  %7 = call i64 @nish_arena_mark()
  %8 = call i32 @scaledParts$arrow1(i32 %2, %struct.nish_array* %4, i32 %6)
  call void @nish_arena_release(i64 %7)
  %9 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 5
  store i32 %8, i32* %9
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow1$finish(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 2
  %4 = load i32, i32* %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %0, i32 0, i32 5
  %6 = load i32, i32* %5
  call void @nish.storeResult$i32(%struct.nish_array* %2, i32 %4, i32 %6)
  ret void
}

define void @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow1(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, i32 noundef %cap.1) #1 {
entry:
  %task.payload = alloca { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, align 8
  %0 = call i1 @nish.slotWritten(i32 %at)
  %1 = xor i1 %0, true
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i32 @scaledParts$arrow1(i32 %arg, %struct.nish_array* %cap.0, i32 %cap.1)
  ret void

if.end:
  %3 = icmp slt i32 %at, 0
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = trunc i64 %5 to i32
  %7 = icmp sge i32 %at, %6
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %if.end ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = trunc i64 %10 to i32
  call void @nish.slotOutOfRange(i32 %at, i32 %11)
  br label %if.end.1

if.end.1:
  %12 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 0
  store i32 %arg, i32* %12
  %13 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %dst, %struct.nish_array** %13
  %14 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 2
  store i32 %at, i32* %14
  %15 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 3
  store %struct.nish_array* %cap.0, %struct.nish_array** %15
  %16 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload, i32 0, i32 4
  store i32 %cap.1, i32* %16
  %17 = bitcast { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* %task.payload to i8*
  %18 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %18, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow1$run, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.18.scaledParts$arrow1$finish, i8* %17, i64 ptrtoint ({ i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* getelementptr ({ i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, i32, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.15.weighted$arrow0$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 0
  %2 = load i32, i32* %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 3
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 4
  %6 = load %struct.Weights*, %struct.Weights** %5
  %7 = call i64 @nish_arena_mark()
  %8 = call i32 @weighted$arrow0(i32 %2, %struct.nish_array* %4, %struct.Weights* %6)
  call void @nish_arena_release(i64 %7)
  %9 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 5
  store i32 %8, i32* %9
  ret void
}

define internal void @nish.ThreadScope.spawn$i32$i32$fn.15.weighted$arrow0$finish(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }*
  %1 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 1
  %2 = load %struct.nish_array*, %struct.nish_array** %1
  %3 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 2
  %4 = load i32, i32* %3
  %5 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %0, i32 0, i32 5
  %6 = load i32, i32* %5
  call void @nish.storeResult$i32(%struct.nish_array* %2, i32 %4, i32 %6)
  ret void
}

define void @nish.ThreadScope.spawn$i32$i32$fn.15.weighted$arrow0(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, %struct.Weights* noundef %cap.1) #1 {
entry:
  %task.payload = alloca { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, align 8
  %0 = call i1 @nish.slotWritten(i32 %at)
  %1 = xor i1 %0, true
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = call i32 @weighted$arrow0(i32 %arg, %struct.nish_array* %cap.0, %struct.Weights* %cap.1)
  ret void

if.end:
  %3 = icmp slt i32 %at, 0
  br i1 %3, label %lor.end, label %lor.rhs

lor.rhs:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %6 = trunc i64 %5 to i32
  %7 = icmp sge i32 %at, %6
  br label %lor.end

lor.end:
  %8 = phi i1 [ true, %if.end ], [ %7, %lor.rhs ]
  br i1 %8, label %if.then.1, label %if.end.1

if.then.1:
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %10 = load i64, i64* %9, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %11 = trunc i64 %10 to i32
  call void @nish.slotOutOfRange(i32 %at, i32 %11)
  br label %if.end.1

if.end.1:
  %12 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 0
  store i32 %arg, i32* %12
  %13 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %dst, %struct.nish_array** %13
  %14 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 2
  store i32 %at, i32* %14
  %15 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 3
  store %struct.nish_array* %cap.0, %struct.nish_array** %15
  %16 = getelementptr inbounds { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload, i32 0, i32 4
  store %struct.Weights* %cap.1, %struct.Weights** %16
  %17 = bitcast { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* %task.payload to i8*
  %18 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %18, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.15.weighted$arrow0$run, void (i8*)* @nish.ThreadScope.spawn$i32$i32$fn.15.weighted$arrow0$finish, i8* %17, i64 ptrtoint ({ i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* getelementptr ({ i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }, { i32, %struct.nish_array*, i32, %struct.nish_array*, %struct.Weights*, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow0$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { %struct.Mutex$$Tally*, %struct.nish_array* }*
  %1 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array* }, { %struct.Mutex$$Tally*, %struct.nish_array* }* %0, i32 0, i32 0
  %2 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %1
  %3 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array* }, { %struct.Mutex$$Tally*, %struct.nish_array* }* %0, i32 0, i32 1
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = call i64 @nish_arena_mark()
  call void @nish_main$arrow0(%struct.Mutex$$Tally* %2, %struct.nish_array* %4)
  call void @nish_arena_release(i64 %5)
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow0$finish(i8* noundef %p) #1 {
entry:
  ret void
}

define void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow0(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, %struct.Mutex$$Tally* noundef %cap.0, %struct.nish_array* noundef %cap.1) #1 {
entry:
  %task.payload = alloca { %struct.Mutex$$Tally*, %struct.nish_array* }, align 8
  %0 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array* }, { %struct.Mutex$$Tally*, %struct.nish_array* }* %task.payload, i32 0, i32 0
  store %struct.Mutex$$Tally* %cap.0, %struct.Mutex$$Tally** %0
  %1 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array* }, { %struct.Mutex$$Tally*, %struct.nish_array* }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %cap.1, %struct.nish_array** %1
  %2 = bitcast { %struct.Mutex$$Tally*, %struct.nish_array* }* %task.payload to i8*
  %3 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %3, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow0$run, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow0$finish, i8* %2, i64 ptrtoint ({ %struct.Mutex$$Tally*, %struct.nish_array* }* getelementptr ({ %struct.Mutex$$Tally*, %struct.nish_array* }, { %struct.Mutex$$Tally*, %struct.nish_array* }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow1$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }*
  %1 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %0, i32 0, i32 0
  %2 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %1
  %3 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %0, i32 0, i32 1
  %4 = load %struct.nish_array*, %struct.nish_array** %3
  %5 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %0, i32 0, i32 2
  %6 = load i32, i32* %5
  %7 = call i64 @nish_arena_mark()
  call void @nish_main$arrow1(%struct.Mutex$$Tally* %2, %struct.nish_array* %4, i32 %6)
  call void @nish_arena_release(i64 %7)
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow1$finish(i8* noundef %p) #1 {
entry:
  ret void
}

define void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow1(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, %struct.Mutex$$Tally* noundef %cap.0, %struct.nish_array* noundef %cap.1, i32 noundef %cap.2) #1 {
entry:
  %task.payload = alloca { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, align 8
  %0 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %task.payload, i32 0, i32 0
  store %struct.Mutex$$Tally* %cap.0, %struct.Mutex$$Tally** %0
  %1 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %task.payload, i32 0, i32 1
  store %struct.nish_array* %cap.1, %struct.nish_array** %1
  %2 = getelementptr inbounds { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %task.payload, i32 0, i32 2
  store i32 %cap.2, i32* %2
  %3 = bitcast { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* %task.payload to i8*
  %4 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %4, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow1$run, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow1$finish, i8* %3, i64 ptrtoint ({ %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* getelementptr ({ %struct.Mutex$$Tally*, %struct.nish_array*, i32 }, { %struct.Mutex$$Tally*, %struct.nish_array*, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow2$run(i8* noundef %p) #1 {
entry:
  %0 = bitcast i8* %p to { i8*, %struct.Mutex$$Tally*, i32 }*
  %1 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %0, i32 0, i32 0
  %2 = load i8*, i8** %1
  %3 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %0, i32 0, i32 1
  %4 = load %struct.Mutex$$Tally*, %struct.Mutex$$Tally** %3
  %5 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %0, i32 0, i32 2
  %6 = load i32, i32* %5
  %7 = call i64 @nish_arena_mark()
  call void @nish_main$arrow2(i8* %2, %struct.Mutex$$Tally* %4, i32 %6)
  call void @nish_arena_release(i64 %7)
  ret void
}

define internal void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow2$finish(i8* noundef %p) #1 {
entry:
  ret void
}

define void @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow2(%struct.ThreadScope* noundef nonnull align 8 dereferenceable(4) %this, i8* noundef %cap.0, %struct.Mutex$$Tally* noundef %cap.1, i32 noundef %cap.2) #1 {
entry:
  %task.payload = alloca { i8*, %struct.Mutex$$Tally*, i32 }, align 8
  %0 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %task.payload, i32 0, i32 0
  store i8* %cap.0, i8** %0
  %1 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %task.payload, i32 0, i32 1
  store %struct.Mutex$$Tally* %cap.1, %struct.Mutex$$Tally** %1
  %2 = getelementptr inbounds { i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* %task.payload, i32 0, i32 2
  store i32 %cap.2, i32* %2
  %3 = bitcast { i8*, %struct.Mutex$$Tally*, i32 }* %task.payload to i8*
  %4 = bitcast %struct.ThreadScope* %this to i8*
  call void @nish_scope_spawn(i8* %4, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow2$run, void (i8*)* @nish.ThreadScope.spawnThunk$void$fn.16.nish_main$arrow2$finish, i8* %3, i64 ptrtoint ({ i8*, %struct.Mutex$$Tally*, i32 }* getelementptr ({ i8*, %struct.Mutex$$Tally*, i32 }, { i8*, %struct.Mutex$$Tally*, i32 }* null, i32 1) to i64))
  ret void
}

define internal void @nish.runTask$i32$i32$fn.24.Weights.scaledSum$arrow0(i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, %struct.Weights* noundef %cap.1) #1 {
entry:
  %0 = call i32 @Weights.scaledSum$arrow0(i32 %arg, %struct.nish_array* %cap.0, %struct.Weights* %cap.1)
  call void @nish.storeResult$i32(%struct.nish_array* %dst, i32 %at, i32 %0)
  ret void
}

define internal void @nish.runTask$i32$i32$fn.18.scaledParts$arrow0(i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, i32 noundef %cap.1) #1 {
entry:
  %0 = call i32 @scaledParts$arrow0(i32 %arg, %struct.nish_array* %cap.0, i32 %cap.1)
  call void @nish.storeResult$i32(%struct.nish_array* %dst, i32 %at, i32 %0)
  ret void
}

define internal void @nish.runTask$i32$i32$fn.18.scaledParts$arrow1(i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, i32 noundef %cap.1) #1 {
entry:
  %0 = call i32 @scaledParts$arrow1(i32 %arg, %struct.nish_array* %cap.0, i32 %cap.1)
  call void @nish.storeResult$i32(%struct.nish_array* %dst, i32 %at, i32 %0)
  ret void
}

define internal void @nish.runTask$i32$i32$fn.15.weighted$arrow0(i32 noundef %arg, %struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, %struct.nish_array* noundef %cap.0, %struct.Weights* noundef %cap.1) #1 {
entry:
  %0 = call i32 @weighted$arrow0(i32 %arg, %struct.nish_array* %cap.0, %struct.Weights* %cap.1)
  call void @nish.storeResult$i32(%struct.nish_array* %dst, i32 %at, i32 %0)
  ret void
}

define internal void @nish.runThunk$void$fn.16.nish_main$arrow0(%struct.Mutex$$Tally* noundef %cap.0, %struct.nish_array* noundef %cap.1) #1 {
entry:
  call void @nish_main$arrow0(%struct.Mutex$$Tally* %cap.0, %struct.nish_array* %cap.1)
  ret void
}

define internal void @nish.runThunk$void$fn.16.nish_main$arrow1(%struct.Mutex$$Tally* noundef %cap.0, %struct.nish_array* noundef %cap.1, i32 noundef %cap.2) #1 {
entry:
  call void @nish_main$arrow1(%struct.Mutex$$Tally* %cap.0, %struct.nish_array* %cap.1, i32 %cap.2)
  ret void
}

define internal void @nish.runThunk$void$fn.16.nish_main$arrow2(i8* noundef %cap.0, %struct.Mutex$$Tally* noundef %cap.1, i32 noundef %cap.2) #1 {
entry:
  call void @nish_main$arrow2(i8* %cap.0, %struct.Mutex$$Tally* %cap.1, i32 %cap.2)
  ret void
}

define internal void @nish.storeResult$i32(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) nocapture %dst, i32 noundef %at, i32 noundef %r) #1 {
entry:
  %0 = icmp sge i32 %at, 0
  br i1 %0, label %land.rhs, label %land.end

land.rhs:
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %3 = trunc i64 %2 to i32
  %4 = icmp slt i32 %at, %3
  br label %land.end

land.end:
  %5 = phi i1 [ false, %entry ], [ %4, %land.rhs ]
  br i1 %5, label %if.then, label %if.else

if.then:
  %6 = sext i32 %at to i64
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 2
  %8 = load i8*, i8** %7, align 8, !alias.scope !16, !noalias !17, !tbaa !23
  %9 = bitcast i8* %8 to i32*
  %10 = getelementptr inbounds i32, i32* %9, i64 %6
  store i32 %r, i32* %10, align 4, !alias.scope !17, !noalias !16, !tbaa !26
  br label %if.end

if.else:
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %dst, i64 0, i32 0
  %12 = load i64, i64* %11, align 8, !alias.scope !16, !noalias !17, !tbaa !21
  %13 = trunc i64 %12 to i32
  call void @nish.slotOutOfRange(i32 %at, i32 %13)
  br label %if.end

if.end:
  ret void
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!37, !38, !39, !40, !41}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"ThreadScope", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"AtomicI32", !2, i64 0}
!6 = !{!5, !2, i64 0}
!7 = !{!"i64", !1, i64 0}
!8 = !{!"AtomicI64", !7, i64 0}
!9 = !{!8, !7, i64 0}
!10 = !{!"ptr", !1, i64 0}
!11 = !{!"AtomicI32Array", !2, i64 0, !10, i64 8}
!12 = !{!11, !2, i64 0}
!13 = !{!"nish array"}
!14 = !{!"header", !13}
!15 = !{!"elements", !13}
!16 = !{!14}
!17 = !{!15}
!18 = !{!"header i64", !1, i64 0}
!19 = !{!"header ptr", !1, i64 0}
!20 = !{!"array header", !18, i64 0, !18, i64 8, !19, i64 16}
!21 = !{!20, !18, i64 0}
!22 = !{!20, !18, i64 8}
!23 = !{!20, !19, i64 16}
!24 = !{!11, !10, i64 8}
!25 = !{!"element i32", !1, i64 0}
!26 = !{!25, !25, i64 0}
!27 = !{!"AtomicI64Array", !2, i64 0, !10, i64 8}
!28 = !{!27, !2, i64 0}
!29 = !{!27, !10, i64 8}
!30 = !{!"element i64", !1, i64 0}
!31 = !{!30, !30, i64 0}
!32 = !{!"MutexGuard$$Tally", !10, i64 0, !2, i64 8}
!33 = !{!32, !2, i64 8}
!34 = !{!32, !10, i64 0}
!35 = !{!"Mutex$$Tally", !10, i64 0}
!36 = !{!35, !10, i64 0}
!37 = !{i32 8, !"cf-protection-branch", i32 1}
!38 = !{i32 8, !"cf-protection-return", i32 1}
!39 = !{i32 8, !"branch-target-enforcement", i32 1}
!40 = !{i32 8, !"sign-return-address", i32 1}
!41 = !{i32 4, !"probe-stack", !"inline-asm"}
