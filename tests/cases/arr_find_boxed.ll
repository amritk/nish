%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.i64.bool = type { i1, i64, i1 }
%struct.nish_result.u64.bool = type { i1, i64, i1 }
%struct.nish_result.f64.bool = type { i1, double, i1 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #3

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

define noundef i64 @wide(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i64 noundef %limit) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.i64.bool* @nish.findScalar$i64$fn.11.wide$arrow0(%struct.nish_array* %xs, i64 %limit)
  %1 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  %3 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %0, i32 0, i32 1
  %4 = load i64, i64* %3, align 8
  br i1 %2, label %nullish.value, label %nullish.default

nullish.value:
  br label %nullish.end

nullish.default:
  br label %nullish.end

nullish.end:
  %5 = phi i64 [ %4, %nullish.value ], [ -1, %nullish.default ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %5
}

define noundef i64 @unsigned(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i64 noundef %limit) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.u64.bool* @nish.findScalar$u64$fn.15.unsigned$arrow0(%struct.nish_array* %xs, i64 %limit)
  %1 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  %3 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %0, i32 0, i32 1
  %4 = load i64, i64* %3, align 8
  %5 = select i1 %2, i64 %4, i64 0
  call void @nish_arena_release(i64 %arena.mark)
  ret i64 %5
}

define noundef double @half(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, double noundef %limit) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.f64.bool* @nish.findScalar$f64$fn.11.half$arrow0(%struct.nish_array* %xs, double %limit)
  %1 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %0, i32 0, i32 0
  %2 = load i1, i1* %1, align 1
  %3 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %0, i32 0, i32 1
  %4 = load double, double* %3, align 8
  br i1 %2, label %nullish.value, label %nullish.default

nullish.value:
  br label %nullish.end

nullish.default:
  %5 = fneg double 0x3FE0000000000000
  br label %nullish.end

nullish.end:
  %6 = phi double [ %4, %nullish.value ], [ %5, %nullish.default ]
  call void @nish_arena_release(i64 %arena.mark)
  ret double %6
}

define noundef i32 @nish_main() #0 {
entry:
  %longs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x i64], align 8
  %words.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [2 x i64], align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.2 = alloca %struct.nish_array, align 8
  %arr.data.2 = alloca [2 x double], align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [2 x i64]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i64*
  %5 = getelementptr inbounds i64, i64* %4, i64 0
  store i64 1, i64* %5, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i64, i64* %4, i64 1
  store i64 5000000000, i64* %6, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %longs.addr, align 8
  %7 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 2, i64* %7, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 2, i64* %8, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %9 = bitcast [2 x i64]* %arr.data.1 to i8*
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %9, i8** %10, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %11 = bitcast i8* %9 to i64*
  %12 = getelementptr inbounds i64, i64* %11, i64 0
  store i64 2, i64* %12, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %13 = getelementptr inbounds i64, i64* %11, i64 1
  store i64 6000000000, i64* %13, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %words.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 0
  store i64 2, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 1
  store i64 2, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %16 = bitcast [2 x double]* %arr.data.2 to i8*
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.2, i64 0, i32 2
  store i8* %16, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %18 = bitcast i8* %16 to double*
  %19 = getelementptr inbounds double, double* %18, i64 0
  store double 0x3FE0000000000000, double* %19, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %20 = getelementptr inbounds double, double* %18, i64 1
  store double 0x4002000000000000, double* %20, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store %struct.nish_array* %arr.hdr.2, %struct.nish_array** %parts.addr, align 8
  %21 = load %struct.nish_array*, %struct.nish_array** %longs.addr, align 8
  %22 = call i64 @wide(%struct.nish_array* %21, i64 1)
  %23 = call i8* @nish_str_from_i64(i64 %22)
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %25 = load %struct.nish_array*, %struct.nish_array** %longs.addr, align 8
  %26 = call i64 @wide(%struct.nish_array* %25, i64 9000000000)
  %27 = call i8* @nish_str_from_i64(i64 %26)
  %28 = call i8* @nish_str_concat(i8* %24, i8* %27)
  call void @nish_print(i8* %28)
  %29 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %30 = call i64 @unsigned(%struct.nish_array* %29, i64 2)
  %31 = call i8* @nish_str_from_u64(i64 %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %33 = load %struct.nish_array*, %struct.nish_array** %words.addr, align 8
  %34 = call i64 @unsigned(%struct.nish_array* %33, i64 9000000000)
  %35 = call i8* @nish_str_from_u64(i64 %34)
  %36 = call i8* @nish_str_concat(i8* %32, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %38 = call double @half(%struct.nish_array* %37, double 0x3FF0000000000000)
  %39 = call i8* @nish_str_from_f64(double %38)
  %40 = call i8* @nish_str_concat(i8* %39, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %41 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %42 = call double @half(%struct.nish_array* %41, double 0x4022000000000000)
  %43 = call i8* @nish_str_from_f64(double %42)
  %44 = call i8* @nish_str_concat(i8* %40, i8* %43)
  call void @nish_print(i8* %44)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define hidden noundef zeroext i1 @wide$arrow0(i64 noundef %x, i64 noundef %limit) #1 {
entry:
  %0 = icmp sgt i64 %x, %limit
  ret i1 %0
}

define hidden noundef zeroext i1 @unsigned$arrow0(i64 noundef %x, i64 noundef %limit) #1 {
entry:
  %0 = icmp ugt i64 %x, %limit
  ret i1 %0
}

define hidden noundef zeroext i1 @half$arrow0(double noundef %x, double noundef %limit) #1 {
entry:
  %0 = fcmp ogt double %x, %limit
  ret i1 %0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.i64.bool* @nish.findScalar$i64$fn.11.wide$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i64 noundef %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 %18, i64* %x.addr, align 8
  %19 = load i64, i64* %x.addr, align 8
  %20 = call i1 @wide$arrow0(i64 %19, i64 %cap.0)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i64, i64* %x.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_result.i64.bool*
  %24 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %23, i32 0, i32 0
  store i1 true, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %23, i32 0, i32 1
  store i64 %21, i64* %25, align 8
  ret %struct.nish_result.i64.bool* %23

if.end:
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_result.i64.bool*
  %30 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %29, i32 0, i32 0
  store i1 false, i1* %30, align 1
  %31 = getelementptr inbounds %struct.nish_result.i64.bool, %struct.nish_result.i64.bool* %29, i32 0, i32 2
  store i1 false, i1* %31, align 1
  ret %struct.nish_result.i64.bool* %29
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.u64.bool* @nish.findScalar$u64$fn.15.unsigned$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i64 noundef %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to i64*
  %17 = getelementptr inbounds i64, i64* %16, i64 %15
  %18 = load i64, i64* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 %18, i64* %x.addr, align 8
  %19 = load i64, i64* %x.addr, align 8
  %20 = call i1 @unsigned$arrow0(i64 %19, i64 %cap.0)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load i64, i64* %x.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_result.u64.bool*
  %24 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %23, i32 0, i32 0
  store i1 true, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %23, i32 0, i32 1
  store i64 %21, i64* %25, align 8
  ret %struct.nish_result.u64.bool* %23

if.end:
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_result.u64.bool*
  %30 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %29, i32 0, i32 0
  store i1 false, i1* %30, align 1
  %31 = getelementptr inbounds %struct.nish_result.u64.bool, %struct.nish_result.u64.bool* %29, i32 0, i32 2
  store i1 false, i1* %31, align 1
  ret %struct.nish_result.u64.bool* %29
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.nish_result.f64.bool* @nish.findScalar$f64$fn.11.half$arrow0(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, double noundef %cap.0) #0 {
entry:
  %n.addr = alloca i32, align 4
  %i.addr = alloca i32, align 4
  %x.addr = alloca double, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %2 = trunc i64 %1 to i32
  store i32 %2, i32* %n.addr, align 4
  store i32 0, i32* %i.addr, align 4
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %4 = load i64, i64* %3, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %5 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %6 = load i8*, i8** %5, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %7 = load i32, i32* %i.addr, align 4
  %8 = load i32, i32* %n.addr, align 4
  %9 = icmp slt i32 %7, %8
  br i1 %9, label %land.rhs, label %land.end

land.rhs:
  %10 = load i32, i32* %i.addr, align 4
  %11 = trunc i64 %4 to i32
  %12 = icmp slt i32 %10, %11
  br label %land.end

land.end:
  %13 = phi i1 [ false, %for.cond ], [ %12, %land.rhs ]
  br i1 %13, label %for.body, label %for.end

for.body:
  %14 = load i32, i32* %i.addr, align 4
  %15 = sext i32 %14 to i64
  %16 = bitcast i8* %6 to double*
  %17 = getelementptr inbounds double, double* %16, i64 %15
  %18 = load double, double* %17, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  store double %18, double* %x.addr, align 8
  %19 = load double, double* %x.addr, align 8
  %20 = call i1 @half$arrow0(double %19, double %cap.0)
  br i1 %20, label %if.then, label %if.end

if.then:
  %21 = load double, double* %x.addr, align 8
  %22 = call i8* @nish_alloc_struct(i64 24)
  %23 = bitcast i8* %22 to %struct.nish_result.f64.bool*
  %24 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %23, i32 0, i32 0
  store i1 true, i1* %24, align 1
  %25 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %23, i32 0, i32 1
  store double %21, double* %25, align 8
  ret %struct.nish_result.f64.bool* %23

if.end:
  br label %for.inc

for.inc:
  %26 = load i32, i32* %i.addr, align 4
  %27 = add nsw i32 %26, 1
  store i32 %27, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %28 = call i8* @nish_alloc_struct(i64 24)
  %29 = bitcast i8* %28 to %struct.nish_result.f64.bool*
  %30 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %29, i32 0, i32 0
  store i1 false, i1* %30, align 1
  %31 = getelementptr inbounds %struct.nish_result.f64.bool, %struct.nish_result.f64.bool* %29, i32 0, i32 2
  store i1 false, i1* %31, align 1
  ret %struct.nish_result.f64.bool* %29
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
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
!13 = !{!"element i64", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element double", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
