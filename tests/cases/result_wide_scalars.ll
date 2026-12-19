%struct.Meter = type { i64 }
%struct.nish_result.u64.i32 = type { i1, i64, i32 }
%struct.nish_result.f64.i32 = type { i1, double, i32 }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"nan \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"negz \00" }, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal { i1, i64, i64 } @big(i64 noundef %n) #0 {
entry:
  %nish_result.u64.i32.obj = alloca %struct.nish_result.u64.i32, align 8
  %nish_result.u64.i32.obj.1 = alloca %struct.nish_result.u64.i32, align 8
  %0 = sext i32 1000 to i64
  %1 = icmp ugt i64 %n, %0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = sext i32 3 to i64
  %3 = mul i64 %n, %2
  %4 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  store i64 %3, i64* %5, align 8
  br label %cond.end

cond.false:
  %6 = trunc i64 %n to i32
  %7 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 0
  store i1 false, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 2
  store i32 %6, i32* %8, align 4
  br label %cond.end

cond.end:
  %9 = phi %struct.nish_result.u64.i32* [ %nish_result.u64.i32.obj, %cond.true ], [ %nish_result.u64.i32.obj.1, %cond.false ]
  %10 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i64, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 1
  %17 = load i64, i64* %16, align 8
  %18 = insertvalue { i1, i64, i64 } %12, i64 %17, 1
  %19 = insertvalue { i1, i64, i64 } %18, i64 %15, 2
  ret { i1, i64, i64 } %19
}

define internal { i1, i64, i64 } @scale(double noundef %x) #0 {
entry:
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.1 = alloca %struct.nish_result.f64.i32, align 8
  %0 = fcmp oeq double %x, 0x4058C00000000000
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  %1 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 false, i1* %1, align 1
  %2 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 99, i32* %2, align 4
  br label %cond.end

cond.false:
  %3 = fmul double %x, 0x4000000000000000
  %4 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %4, align 1
  %5 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 1
  store double %3, double* %5, align 8
  br label %cond.end

cond.end:
  %6 = phi %struct.nish_result.f64.i32* [ %nish_result.f64.i32.obj, %cond.true ], [ %nish_result.f64.i32.obj.1, %cond.false ]
  %7 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %6, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = insertvalue { i1, i64, i64 } undef, i1 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %6, i32 0, i32 2
  %11 = load i32, i32* %10, align 4
  %12 = zext i32 %11 to i64
  %13 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %6, i32 0, i32 1
  %14 = load double, double* %13, align 8
  %15 = bitcast double %14 to i64
  %16 = insertvalue { i1, i64, i64 } %9, i64 %15, 1
  %17 = insertvalue { i1, i64, i64 } %16, i64 %12, 2
  ret { i1, i64, i64 } %17
}

define internal noundef nonnull align 8 i8* @showU({ i1, i64, i64 } %r) #1 {
entry:
  %nish_result.u64.i32.obj = alloca %struct.nish_result.u64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  store i64 %2, i64* %3, align 8
  %4 = extractvalue { i1, i64, i64 } %r, 2
  %5 = trunc i64 %4 to i32
  %6 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  store i32 %5, i32* %6, align 4
  %7 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  %8 = load i1, i1* %7, align 1
  %9 = call i1 @llvm.expect.i1(i1 %8, i1 true)
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  %11 = load i64, i64* %10, align 8
  %12 = call i8* @nish_str_from_u64(i64 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %12)
  br label %cond.end

cond.false:
  %14 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  %15 = load i32, i32* %14, align 4
  %16 = call i8* @nish_str_from_i32(i32 %15)
  %17 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %16)
  br label %cond.end

cond.end:
  %18 = phi i8* [ %13, %cond.true ], [ %17, %cond.false ]
  ret i8* %18
}

define internal noundef nonnull align 8 i8* @showF({ i1, i64, i64 } %r) #1 {
entry:
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = bitcast i64 %2 to double
  %4 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  store double %3, double* %4, align 8
  %5 = extractvalue { i1, i64, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  %12 = load double, double* %11, align 8
  %13 = call i8* @nish_str_from_f64(double %12)
  %14 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %13)
  br label %cond.end

cond.false:
  %15 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  %16 = load i32, i32* %15, align 4
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %17)
  br label %cond.end

cond.end:
  %19 = phi i8* [ %14, %cond.true ], [ %18, %cond.false ]
  ret i8* %19
}

define internal { i1, i64, i64 } @relayF({ i1, i64, i64 } %r) #2 {
entry:
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = bitcast i64 %2 to double
  %4 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  store double %3, double* %4, align 8
  %5 = extractvalue { i1, i64, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  %15 = load double, double* %14, align 8
  %16 = bitcast double %15 to i64
  %17 = insertvalue { i1, i64, i64 } %10, i64 %16, 1
  %18 = insertvalue { i1, i64, i64 } %17, i64 %13, 2
  ret { i1, i64, i64 } %18
}

define internal void @Meter.constructor(%struct.Meter* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i64 noundef %base) #0 {
entry:
  %0 = getelementptr inbounds %struct.Meter, %struct.Meter* %this, i32 0, i32 0
  store i64 %base, i64* %0, align 8, !tbaa !4
  ret void
}

define internal { i1, i64, i64 } @Meter.read(%struct.Meter* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, i64 noundef %n) #0 {
entry:
  %nish_result.u64.i32.obj = alloca %struct.nish_result.u64.i32, align 8
  %nish_result.u64.i32.obj.1 = alloca %struct.nish_result.u64.i32, align 8
  %0 = sext i32 0 to i64
  %1 = icmp eq i64 %n, %0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  store i1 false, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  store i32 -1, i32* %3, align 4
  br label %cond.end

cond.false:
  %4 = getelementptr inbounds %struct.Meter, %struct.Meter* %this, i32 0, i32 0
  %5 = load i64, i64* %4, align 8, !tbaa !4
  %6 = add i64 %5, %n
  %7 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 1
  store i64 %6, i64* %8, align 8
  br label %cond.end

cond.end:
  %9 = phi %struct.nish_result.u64.i32* [ %nish_result.u64.i32.obj, %cond.true ], [ %nish_result.u64.i32.obj.1, %cond.false ]
  %10 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i64, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %9, i32 0, i32 1
  %17 = load i64, i64* %16, align 8
  %18 = insertvalue { i1, i64, i64 } %12, i64 %17, 1
  %19 = insertvalue { i1, i64, i64 } %18, i64 %15, 2
  ret { i1, i64, i64 } %19
}

define internal { i1, i64, i64 } @Meter.half(%struct.Meter* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, { i1, i64, i64 } %r) #0 {
entry:
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.1 = alloca %struct.nish_result.f64.i32, align 8
  %0 = extractvalue { i1, i64, i64 } %r, 0
  %1 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 %0, i1* %1, align 1
  %2 = extractvalue { i1, i64, i64 } %r, 1
  %3 = bitcast i64 %2 to double
  %4 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  store double %3, double* %4, align 8
  %5 = extractvalue { i1, i64, i64 } %r, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = call i1 @llvm.expect.i1(i1 %9, i1 true)
  br i1 %10, label %cond.true, label %cond.false

cond.true:
  %11 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  %12 = load double, double* %11, align 8
  %13 = fdiv double %12, 0x4000000000000000
  %14 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 0
  store i1 true, i1* %14, align 1
  %15 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 1
  store double %13, double* %15, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi %struct.nish_result.f64.i32* [ %nish_result.f64.i32.obj.1, %cond.true ], [ %nish_result.f64.i32.obj, %cond.false ]
  %17 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %16, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = insertvalue { i1, i64, i64 } undef, i1 %18, 0
  %20 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %16, i32 0, i32 2
  %21 = load i32, i32* %20, align 4
  %22 = zext i32 %21 to i64
  %23 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %16, i32 0, i32 1
  %24 = load double, double* %23, align 8
  %25 = bitcast double %24 to i64
  %26 = insertvalue { i1, i64, i64 } %19, i64 %25, 1
  %27 = insertvalue { i1, i64, i64 } %26, i64 %22, 2
  ret { i1, i64, i64 } %27
}

define noundef i32 @nish_main() #1 {
entry:
  %huge.addr = alloca i64, align 8
  %odd.addr = alloca i64, align 8
  %zero.addr = alloca double, align 8
  %nish_result.u64.i32.obj = alloca %struct.nish_result.u64.i32, align 8
  %nish_result.u64.i32.obj.1 = alloca %struct.nish_result.u64.i32, align 8
  %pick.addr = alloca i32, align 4
  %nish_result.u64.i32.obj.2 = alloca %struct.nish_result.u64.i32, align 8
  %fs.addr = alloca i32, align 4
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.1 = alloca %struct.nish_result.f64.i32, align 8
  %m.addr = alloca %struct.Meter*, align 8
  %Meter.obj = alloca %struct.Meter, align 8
  %nish_result.u64.i32.obj.3 = alloca %struct.nish_result.u64.i32, align 8
  %nish_result.u64.i32.obj.4 = alloca %struct.nish_result.u64.i32, align 8
  %nish_result.f64.i32.obj.2 = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.3 = alloca %struct.nish_result.f64.i32, align 8
  %nan.addr = alloca %struct.nish_result.f64.i32*, align 8
  %nish_result.f64.i32.obj.4 = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.5 = alloca %struct.nish_result.f64.i32, align 8
  %negz.addr = alloca %struct.nish_result.f64.i32*, align 8
  %nish_result.f64.i32.obj.6 = alloca %struct.nish_result.f64.i32, align 8
  %nish_result.f64.i32.obj.7 = alloca %struct.nish_result.f64.i32, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = sext i32 1 to i64
  %1 = sext i32 62 to i64
  %2 = and i64 %1, 63
  %3 = shl i64 %0, %2
  %4 = sext i32 7 to i64
  %5 = add i64 %3, %4
  store i64 %5, i64* %huge.addr, align 8
  %6 = sext i32 1 to i64
  %7 = sext i32 53 to i64
  %8 = and i64 %7, 63
  %9 = shl i64 %6, %8
  %10 = sext i32 1 to i64
  %11 = add i64 %9, %10
  store i64 %11, i64* %odd.addr, align 8
  store double 0x0000000000000000, double* %zero.addr, align 8
  %12 = load i64, i64* %huge.addr, align 8
  %13 = call { i1, i64, i64 } @big(i64 %12)
  %14 = extractvalue { i1, i64, i64 } %13, 0
  %15 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = extractvalue { i1, i64, i64 } %13, 1
  %17 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  store i64 %16, i64* %17, align 8
  %18 = extractvalue { i1, i64, i64 } %13, 2
  %19 = trunc i64 %18 to i32
  %20 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  store i32 %19, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = insertvalue { i1, i64, i64 } undef, i1 %22, 0
  %24 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  %25 = load i32, i32* %24, align 4
  %26 = zext i32 %25 to i64
  %27 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  %28 = load i64, i64* %27, align 8
  %29 = insertvalue { i1, i64, i64 } %23, i64 %28, 1
  %30 = insertvalue { i1, i64, i64 } %29, i64 %26, 2
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @showU({ i1, i64, i64 } %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  call void @nish_print(i8* %33)
  %34 = sext i32 7 to i64
  %35 = call { i1, i64, i64 } @big(i64 %34)
  %36 = extractvalue { i1, i64, i64 } %35, 0
  %37 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 0
  store i1 %36, i1* %37, align 1
  %38 = extractvalue { i1, i64, i64 } %35, 1
  %39 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 1
  store i64 %38, i64* %39, align 8
  %40 = extractvalue { i1, i64, i64 } %35, 2
  %41 = trunc i64 %40 to i32
  %42 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 2
  store i32 %41, i32* %42, align 4
  %43 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 0
  %44 = load i1, i1* %43, align 1
  %45 = insertvalue { i1, i64, i64 } undef, i1 %44, 0
  %46 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 2
  %47 = load i32, i32* %46, align 4
  %48 = zext i32 %47 to i64
  %49 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.1, i32 0, i32 1
  %50 = load i64, i64* %49, align 8
  %51 = insertvalue { i1, i64, i64 } %45, i64 %50, 1
  %52 = insertvalue { i1, i64, i64 } %51, i64 %48, 2
  %53 = call i64 @nish_arena_mark()
  %54 = call i8* @showU({ i1, i64, i64 } %52)
  %55 = call i8* @nish_arena_keep(i64 %53, i8* %54)
  call void @nish_print(i8* %55)
  store i32 1, i32* %pick.addr, align 4
  %56 = load i32, i32* %pick.addr, align 4
  %57 = sext i32 5000 to i64
  %58 = call { i1, i64, i64 } @$ref.0.fr1.u64.res.u64.i32.0(i32 %56, i64 %57)
  %59 = extractvalue { i1, i64, i64 } %58, 0
  %60 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 0
  store i1 %59, i1* %60, align 1
  %61 = extractvalue { i1, i64, i64 } %58, 1
  %62 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 1
  store i64 %61, i64* %62, align 8
  %63 = extractvalue { i1, i64, i64 } %58, 2
  %64 = trunc i64 %63 to i32
  %65 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 2
  store i32 %64, i32* %65, align 4
  %66 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 0
  %67 = load i1, i1* %66, align 1
  %68 = insertvalue { i1, i64, i64 } undef, i1 %67, 0
  %69 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 2
  %70 = load i32, i32* %69, align 4
  %71 = zext i32 %70 to i64
  %72 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.2, i32 0, i32 1
  %73 = load i64, i64* %72, align 8
  %74 = insertvalue { i1, i64, i64 } %68, i64 %73, 1
  %75 = insertvalue { i1, i64, i64 } %74, i64 %71, 2
  %76 = call i64 @nish_arena_mark()
  %77 = call i8* @showU({ i1, i64, i64 } %75)
  %78 = call i8* @nish_arena_keep(i64 %76, i8* %77)
  call void @nish_print(i8* %78)
  store i32 1, i32* %fs.addr, align 4
  %79 = load i32, i32* %fs.addr, align 4
  %80 = call { i1, i64, i64 } @$ref.0.fr1.f64.res.f64.i32.1(i32 %79, double 0x3FF4000000000000)
  %81 = extractvalue { i1, i64, i64 } %80, 0
  %82 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 %81, i1* %82, align 1
  %83 = extractvalue { i1, i64, i64 } %80, 1
  %84 = bitcast i64 %83 to double
  %85 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  store double %84, double* %85, align 8
  %86 = extractvalue { i1, i64, i64 } %80, 2
  %87 = trunc i64 %86 to i32
  %88 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 %87, i32* %88, align 4
  %89 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  %90 = load i1, i1* %89, align 1
  %91 = insertvalue { i1, i64, i64 } undef, i1 %90, 0
  %92 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  %93 = load i32, i32* %92, align 4
  %94 = zext i32 %93 to i64
  %95 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  %96 = load double, double* %95, align 8
  %97 = bitcast double %96 to i64
  %98 = insertvalue { i1, i64, i64 } %91, i64 %97, 1
  %99 = insertvalue { i1, i64, i64 } %98, i64 %94, 2
  %100 = call i64 @nish_arena_mark()
  %101 = call i8* @showF({ i1, i64, i64 } %99)
  %102 = call i8* @nish_arena_keep(i64 %100, i8* %101)
  call void @nish_print(i8* %102)
  %103 = load i32, i32* %fs.addr, align 4
  %104 = call { i1, i64, i64 } @$ref.0.fr1.f64.res.f64.i32.1(i32 %103, double 0x4058C00000000000)
  %105 = extractvalue { i1, i64, i64 } %104, 0
  %106 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = extractvalue { i1, i64, i64 } %104, 1
  %108 = bitcast i64 %107 to double
  %109 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 1
  store double %108, double* %109, align 8
  %110 = extractvalue { i1, i64, i64 } %104, 2
  %111 = trunc i64 %110 to i32
  %112 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 2
  store i32 %111, i32* %112, align 4
  %113 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 0
  %114 = load i1, i1* %113, align 1
  %115 = insertvalue { i1, i64, i64 } undef, i1 %114, 0
  %116 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 2
  %117 = load i32, i32* %116, align 4
  %118 = zext i32 %117 to i64
  %119 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.1, i32 0, i32 1
  %120 = load double, double* %119, align 8
  %121 = bitcast double %120 to i64
  %122 = insertvalue { i1, i64, i64 } %115, i64 %121, 1
  %123 = insertvalue { i1, i64, i64 } %122, i64 %118, 2
  %124 = call i64 @nish_arena_mark()
  %125 = call i8* @showF({ i1, i64, i64 } %123)
  %126 = call i8* @nish_arena_keep(i64 %124, i8* %125)
  call void @nish_print(i8* %126)
  %127 = load i64, i64* %odd.addr, align 8
  call void @Meter.constructor(%struct.Meter* %Meter.obj, i64 %127)
  store %struct.Meter* %Meter.obj, %struct.Meter** %m.addr, align 8
  %128 = load %struct.Meter*, %struct.Meter** %m.addr, align 8
  %129 = sext i32 1 to i64
  %130 = call { i1, i64, i64 } @Meter.read(%struct.Meter* %128, i64 %129)
  %131 = extractvalue { i1, i64, i64 } %130, 0
  %132 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 0
  store i1 %131, i1* %132, align 1
  %133 = extractvalue { i1, i64, i64 } %130, 1
  %134 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 1
  store i64 %133, i64* %134, align 8
  %135 = extractvalue { i1, i64, i64 } %130, 2
  %136 = trunc i64 %135 to i32
  %137 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 2
  store i32 %136, i32* %137, align 4
  %138 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 0
  %139 = load i1, i1* %138, align 1
  %140 = insertvalue { i1, i64, i64 } undef, i1 %139, 0
  %141 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 2
  %142 = load i32, i32* %141, align 4
  %143 = zext i32 %142 to i64
  %144 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.3, i32 0, i32 1
  %145 = load i64, i64* %144, align 8
  %146 = insertvalue { i1, i64, i64 } %140, i64 %145, 1
  %147 = insertvalue { i1, i64, i64 } %146, i64 %143, 2
  %148 = call i64 @nish_arena_mark()
  %149 = call i8* @showU({ i1, i64, i64 } %147)
  %150 = call i8* @nish_arena_keep(i64 %148, i8* %149)
  call void @nish_print(i8* %150)
  %151 = load %struct.Meter*, %struct.Meter** %m.addr, align 8
  %152 = sext i32 0 to i64
  %153 = call { i1, i64, i64 } @Meter.read(%struct.Meter* %151, i64 %152)
  %154 = extractvalue { i1, i64, i64 } %153, 0
  %155 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 0
  store i1 %154, i1* %155, align 1
  %156 = extractvalue { i1, i64, i64 } %153, 1
  %157 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 1
  store i64 %156, i64* %157, align 8
  %158 = extractvalue { i1, i64, i64 } %153, 2
  %159 = trunc i64 %158 to i32
  %160 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 2
  store i32 %159, i32* %160, align 4
  %161 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 0
  %162 = load i1, i1* %161, align 1
  %163 = insertvalue { i1, i64, i64 } undef, i1 %162, 0
  %164 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 2
  %165 = load i32, i32* %164, align 4
  %166 = zext i32 %165 to i64
  %167 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj.4, i32 0, i32 1
  %168 = load i64, i64* %167, align 8
  %169 = insertvalue { i1, i64, i64 } %163, i64 %168, 1
  %170 = insertvalue { i1, i64, i64 } %169, i64 %166, 2
  %171 = call i64 @nish_arena_mark()
  %172 = call i8* @showU({ i1, i64, i64 } %170)
  %173 = call i8* @nish_arena_keep(i64 %171, i8* %172)
  call void @nish_print(i8* %173)
  %174 = load %struct.Meter*, %struct.Meter** %m.addr, align 8
  %175 = call { i1, i64, i64 } @scale(double 0x4008000000000000)
  %176 = extractvalue { i1, i64, i64 } %175, 0
  %177 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 0
  store i1 %176, i1* %177, align 1
  %178 = extractvalue { i1, i64, i64 } %175, 1
  %179 = bitcast i64 %178 to double
  %180 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 1
  store double %179, double* %180, align 8
  %181 = extractvalue { i1, i64, i64 } %175, 2
  %182 = trunc i64 %181 to i32
  %183 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 2
  store i32 %182, i32* %183, align 4
  %184 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 0
  %185 = load i1, i1* %184, align 1
  %186 = insertvalue { i1, i64, i64 } undef, i1 %185, 0
  %187 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 2
  %188 = load i32, i32* %187, align 4
  %189 = zext i32 %188 to i64
  %190 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.2, i32 0, i32 1
  %191 = load double, double* %190, align 8
  %192 = bitcast double %191 to i64
  %193 = insertvalue { i1, i64, i64 } %186, i64 %192, 1
  %194 = insertvalue { i1, i64, i64 } %193, i64 %189, 2
  %195 = call { i1, i64, i64 } @Meter.half(%struct.Meter* %174, { i1, i64, i64 } %194)
  %196 = extractvalue { i1, i64, i64 } %195, 0
  %197 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 0
  store i1 %196, i1* %197, align 1
  %198 = extractvalue { i1, i64, i64 } %195, 1
  %199 = bitcast i64 %198 to double
  %200 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 1
  store double %199, double* %200, align 8
  %201 = extractvalue { i1, i64, i64 } %195, 2
  %202 = trunc i64 %201 to i32
  %203 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 2
  store i32 %202, i32* %203, align 4
  %204 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 0
  %205 = load i1, i1* %204, align 1
  %206 = insertvalue { i1, i64, i64 } undef, i1 %205, 0
  %207 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 2
  %208 = load i32, i32* %207, align 4
  %209 = zext i32 %208 to i64
  %210 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.3, i32 0, i32 1
  %211 = load double, double* %210, align 8
  %212 = bitcast double %211 to i64
  %213 = insertvalue { i1, i64, i64 } %206, i64 %212, 1
  %214 = insertvalue { i1, i64, i64 } %213, i64 %209, 2
  %215 = call i64 @nish_arena_mark()
  %216 = call i8* @showF({ i1, i64, i64 } %214)
  %217 = call i8* @nish_arena_keep(i64 %215, i8* %216)
  call void @nish_print(i8* %217)
  %218 = load double, double* %zero.addr, align 8
  %219 = load double, double* %zero.addr, align 8
  %220 = fdiv double %218, %219
  %221 = call { i1, i64, i64 } @scale(double %220)
  %222 = extractvalue { i1, i64, i64 } %221, 0
  %223 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 0
  store i1 %222, i1* %223, align 1
  %224 = extractvalue { i1, i64, i64 } %221, 1
  %225 = bitcast i64 %224 to double
  %226 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 1
  store double %225, double* %226, align 8
  %227 = extractvalue { i1, i64, i64 } %221, 2
  %228 = trunc i64 %227 to i32
  %229 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 2
  store i32 %228, i32* %229, align 4
  %230 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 0
  %231 = load i1, i1* %230, align 1
  %232 = insertvalue { i1, i64, i64 } undef, i1 %231, 0
  %233 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 2
  %234 = load i32, i32* %233, align 4
  %235 = zext i32 %234 to i64
  %236 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.4, i32 0, i32 1
  %237 = load double, double* %236, align 8
  %238 = bitcast double %237 to i64
  %239 = insertvalue { i1, i64, i64 } %232, i64 %238, 1
  %240 = insertvalue { i1, i64, i64 } %239, i64 %235, 2
  %241 = call { i1, i64, i64 } @relayF({ i1, i64, i64 } %240)
  %242 = extractvalue { i1, i64, i64 } %241, 0
  %243 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.5, i32 0, i32 0
  store i1 %242, i1* %243, align 1
  %244 = extractvalue { i1, i64, i64 } %241, 1
  %245 = bitcast i64 %244 to double
  %246 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.5, i32 0, i32 1
  store double %245, double* %246, align 8
  %247 = extractvalue { i1, i64, i64 } %241, 2
  %248 = trunc i64 %247 to i32
  %249 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.5, i32 0, i32 2
  store i32 %248, i32* %249, align 4
  store %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.5, %struct.nish_result.f64.i32** %nan.addr, align 8
  %250 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %nan.addr, align 8
  %251 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %250, i32 0, i32 0
  %252 = load i1, i1* %251, align 1
  %253 = call i1 @llvm.expect.i1(i1 %252, i1 true)
  br i1 %253, label %land.rhs, label %land.end

land.rhs:
  %254 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %nan.addr, align 8
  %255 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %254, i32 0, i32 1
  %256 = load double, double* %255, align 8
  %257 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %nan.addr, align 8
  %258 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %257, i32 0, i32 1
  %259 = load double, double* %258, align 8
  %260 = fcmp une double %256, %259
  br label %land.end

land.end:
  %261 = phi i1 [ false, %entry ], [ %260, %land.rhs ]
  %262 = select i1 %261, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %263 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* %262)
  call void @nish_print(i8* %263)
  %264 = load %struct.Meter*, %struct.Meter** %m.addr, align 8
  %265 = load double, double* %zero.addr, align 8
  %266 = fneg double %265
  %267 = bitcast double %266 to i64
  %268 = insertvalue { i1, i64, i64 } { i1 true, i64 undef, i64 undef }, i64 %267, 1
  %269 = call { i1, i64, i64 } @Meter.half(%struct.Meter* %264, { i1, i64, i64 } %268)
  %270 = extractvalue { i1, i64, i64 } %269, 0
  %271 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 0
  store i1 %270, i1* %271, align 1
  %272 = extractvalue { i1, i64, i64 } %269, 1
  %273 = bitcast i64 %272 to double
  %274 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 1
  store double %273, double* %274, align 8
  %275 = extractvalue { i1, i64, i64 } %269, 2
  %276 = trunc i64 %275 to i32
  %277 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 2
  store i32 %276, i32* %277, align 4
  %278 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 0
  %279 = load i1, i1* %278, align 1
  %280 = insertvalue { i1, i64, i64 } undef, i1 %279, 0
  %281 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 2
  %282 = load i32, i32* %281, align 4
  %283 = zext i32 %282 to i64
  %284 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.6, i32 0, i32 1
  %285 = load double, double* %284, align 8
  %286 = bitcast double %285 to i64
  %287 = insertvalue { i1, i64, i64 } %280, i64 %286, 1
  %288 = insertvalue { i1, i64, i64 } %287, i64 %283, 2
  %289 = call { i1, i64, i64 } @relayF({ i1, i64, i64 } %288)
  %290 = extractvalue { i1, i64, i64 } %289, 0
  %291 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.7, i32 0, i32 0
  store i1 %290, i1* %291, align 1
  %292 = extractvalue { i1, i64, i64 } %289, 1
  %293 = bitcast i64 %292 to double
  %294 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.7, i32 0, i32 1
  store double %293, double* %294, align 8
  %295 = extractvalue { i1, i64, i64 } %289, 2
  %296 = trunc i64 %295 to i32
  %297 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.7, i32 0, i32 2
  store i32 %296, i32* %297, align 4
  store %struct.nish_result.f64.i32* %nish_result.f64.i32.obj.7, %struct.nish_result.f64.i32** %negz.addr, align 8
  %298 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %negz.addr, align 8
  %299 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %298, i32 0, i32 0
  %300 = load i1, i1* %299, align 1
  %301 = call i1 @llvm.expect.i1(i1 %300, i1 true)
  br i1 %301, label %cond.true, label %cond.false

cond.true:
  %302 = load %struct.nish_result.f64.i32*, %struct.nish_result.f64.i32** %negz.addr, align 8
  %303 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %302, i32 0, i32 1
  %304 = load double, double* %303, align 8
  %305 = fdiv double 0x3FF0000000000000, %304
  br label %cond.end

cond.false:
  %306 = load double, double* %zero.addr, align 8
  br label %cond.end

cond.end:
  %307 = phi double [ %305, %cond.true ], [ %306, %cond.false ]
  %308 = call i8* @nish_str_from_f64(double %307)
  %309 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), i8* %308)
  call void @nish_print(i8* %309)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal { i1, i64, i64 } @$ref.0.fr1.u64.res.u64.i32.0(i32 noundef %$t, i64 noundef %$a0) #0 {
entry:
  %nish_result.u64.i32.obj = alloca %struct.nish_result.u64.i32, align 8
  %0 = call { i1, i64, i64 } @big(i64 %$a0)
  %1 = extractvalue { i1, i64, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i64 } %0, 1
  %4 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  store i64 %3, i64* %4, align 8
  %5 = extractvalue { i1, i64, i64 } %0, 2
  %6 = trunc i64 %5 to i32
  %7 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  store i32 %6, i32* %7, align 4
  %8 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 0
  %9 = load i1, i1* %8, align 1
  %10 = insertvalue { i1, i64, i64 } undef, i1 %9, 0
  %11 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 2
  %12 = load i32, i32* %11, align 4
  %13 = zext i32 %12 to i64
  %14 = getelementptr inbounds %struct.nish_result.u64.i32, %struct.nish_result.u64.i32* %nish_result.u64.i32.obj, i32 0, i32 1
  %15 = load i64, i64* %14, align 8
  %16 = insertvalue { i1, i64, i64 } %10, i64 %15, 1
  %17 = insertvalue { i1, i64, i64 } %16, i64 %13, 2
  ret { i1, i64, i64 } %17
}

define internal { i1, i64, i64 } @$ref.0.fr1.f64.res.f64.i32.1(i32 noundef %$t, double noundef %$a0) #0 {
entry:
  %nish_result.f64.i32.obj = alloca %struct.nish_result.f64.i32, align 8
  %0 = call { i1, i64, i64 } @scale(double %$a0)
  %1 = extractvalue { i1, i64, i64 } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i64 } %0, 1
  %4 = bitcast i64 %3 to double
  %5 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  store double %4, double* %5, align 8
  %6 = extractvalue { i1, i64, i64 } %0, 2
  %7 = trunc i64 %6 to i32
  %8 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  store i32 %7, i32* %8, align 4
  %9 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = insertvalue { i1, i64, i64 } undef, i1 %10, 0
  %12 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 2
  %13 = load i32, i32* %12, align 4
  %14 = zext i32 %13 to i64
  %15 = getelementptr inbounds %struct.nish_result.f64.i32, %struct.nish_result.f64.i32* %nish_result.f64.i32.obj, i32 0, i32 1
  %16 = load double, double* %15, align 8
  %17 = bitcast double %16 to i64
  %18 = insertvalue { i1, i64, i64 } %11, i64 %17, 1
  %19 = insertvalue { i1, i64, i64 } %18, i64 %14, 2
  ret { i1, i64, i64 } %19
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i64", !1, i64 0}
!3 = !{!"Meter", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}
