%struct.Span = type { i64 }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare i32 @llvm.smax.i32(i32, i32) #0
declare i64 @llvm.smin.i64(i64, i64) #0
declare i8 @llvm.umax.i8(i8, i8) #0

define internal noundef double @half(double noundef %x) #0 {
entry:
  %0 = fdiv double %x, 0x4000000000000000
  ret double %0
}

define internal noundef nonnull align 8 i8* @up(double noundef %x) #1 {
entry:
  %0 = fcmp uno double 0x0000000000000000, %x
  br i1 %0, label %max.end, label %max.num

max.num:
  %1 = fcmp ogt double 0x0000000000000000, %x
  %2 = select i1 %1, double 0x0000000000000000, double %x
  %3 = fcmp oeq double 0x0000000000000000, %x
  br i1 %3, label %max.same, label %max.end

max.same:
  %4 = bitcast double 0x0000000000000000 to i64
  %5 = icmp slt i64 %4, 0
  %6 = select i1 %5, double %x, double 0x0000000000000000
  br label %max.end

max.end:
  %7 = phi double [ 0x7FF8000000000000, %entry ], [ %2, %max.num ], [ %6, %max.same ]
  %8 = call i8* @nish_str_from_f64(double %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = fcmp uno double %x, 0x0000000000000000
  br i1 %10, label %max.end.1, label %max.num.1

max.num.1:
  %11 = fcmp ogt double %x, 0x0000000000000000
  %12 = select i1 %11, double %x, double 0x0000000000000000
  %13 = fcmp oeq double %x, 0x0000000000000000
  br i1 %13, label %max.same.1, label %max.end.1

max.same.1:
  %14 = bitcast double %x to i64
  %15 = icmp slt i64 %14, 0
  %16 = select i1 %15, double 0x0000000000000000, double %x
  br label %max.end.1

max.end.1:
  %17 = phi double [ 0x7FF8000000000000, %max.end ], [ %12, %max.num.1 ], [ %16, %max.same.1 ]
  %18 = call i8* @nish_str_from_f64(double %17)
  %19 = call i8* @nish_str_concat(i8* %9, i8* %18)
  ret i8* %19
}

define internal noundef nonnull align 8 i8* @down(double noundef %x) #1 {
entry:
  %0 = fcmp uno double 0x3FE0000000000000, %x
  br i1 %0, label %min.end, label %min.num

min.num:
  %1 = fcmp olt double 0x3FE0000000000000, %x
  %2 = select i1 %1, double 0x3FE0000000000000, double %x
  %3 = fcmp oeq double 0x3FE0000000000000, %x
  br i1 %3, label %min.same, label %min.end

min.same:
  %4 = bitcast double 0x3FE0000000000000 to i64
  %5 = icmp slt i64 %4, 0
  %6 = select i1 %5, double 0x3FE0000000000000, double %x
  br label %min.end

min.end:
  %7 = phi double [ 0x7FF8000000000000, %entry ], [ %2, %min.num ], [ %6, %min.same ]
  %8 = call i8* @nish_str_from_f64(double %7)
  %9 = call i8* @nish_str_concat(i8* %8, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %10 = fcmp uno double %x, 0x3FE0000000000000
  br i1 %10, label %min.end.1, label %min.num.1

min.num.1:
  %11 = fcmp olt double %x, 0x3FE0000000000000
  %12 = select i1 %11, double %x, double 0x3FE0000000000000
  %13 = fcmp oeq double %x, 0x3FE0000000000000
  br i1 %13, label %min.same.1, label %min.end.1

min.same.1:
  %14 = bitcast double %x to i64
  %15 = icmp slt i64 %14, 0
  %16 = select i1 %15, double %x, double 0x3FE0000000000000
  br label %min.end.1

min.end.1:
  %17 = phi double [ 0x7FF8000000000000, %min.end ], [ %12, %min.num.1 ], [ %16, %min.same.1 ]
  %18 = call i8* @nish_str_from_f64(double %17)
  %19 = call i8* @nish_str_concat(i8* %9, i8* %18)
  ret i8* %19
}

define internal noundef nonnull align 8 i8* @signed(double noundef %x) #1 {
entry:
  %0 = fneg double 0x3FF0000000000000
  %1 = fcmp uno double %0, %x
  br i1 %1, label %max.end, label %max.num

max.num:
  %2 = fcmp ogt double %0, %x
  %3 = select i1 %2, double %0, double %x
  %4 = fcmp oeq double %0, %x
  br i1 %4, label %max.same, label %max.end

max.same:
  %5 = bitcast double %0 to i64
  %6 = icmp slt i64 %5, 0
  %7 = select i1 %6, double %x, double %0
  br label %max.end

max.end:
  %8 = phi double [ 0x7FF8000000000000, %entry ], [ %3, %max.num ], [ %7, %max.same ]
  %9 = call i8* @nish_str_from_f64(double %8)
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %11 = fneg double 0x3FF0000000000000
  %12 = fcmp uno double %x, %11
  br i1 %12, label %max.end.1, label %max.num.1

max.num.1:
  %13 = fcmp ogt double %x, %11
  %14 = select i1 %13, double %x, double %11
  %15 = fcmp oeq double %x, %11
  br i1 %15, label %max.same.1, label %max.end.1

max.same.1:
  %16 = bitcast double %x to i64
  %17 = icmp slt i64 %16, 0
  %18 = select i1 %17, double %11, double %x
  br label %max.end.1

max.end.1:
  %19 = phi double [ 0x7FF8000000000000, %max.end ], [ %14, %max.num.1 ], [ %18, %max.same.1 ]
  %20 = call i8* @nish_str_from_f64(double %19)
  %21 = call i8* @nish_str_concat(i8* %10, i8* %20)
  ret i8* %21
}

define internal noundef nonnull align 8 i8* @nested(double noundef %x) #1 {
entry:
  %0 = fcmp uno double 0x0000000000000000, %x
  br i1 %0, label %max.end, label %max.num

max.num:
  %1 = fcmp ogt double 0x0000000000000000, %x
  %2 = select i1 %1, double 0x0000000000000000, double %x
  %3 = fcmp oeq double 0x0000000000000000, %x
  br i1 %3, label %max.same, label %max.end

max.same:
  %4 = bitcast double 0x0000000000000000 to i64
  %5 = icmp slt i64 %4, 0
  %6 = select i1 %5, double %x, double 0x0000000000000000
  br label %max.end

max.end:
  %7 = phi double [ 0x7FF8000000000000, %entry ], [ %2, %max.num ], [ %6, %max.same ]
  %8 = fcmp uno double 0x3FF0000000000000, %7
  br i1 %8, label %min.end, label %min.num

min.num:
  %9 = fcmp olt double 0x3FF0000000000000, %7
  %10 = select i1 %9, double 0x3FF0000000000000, double %7
  %11 = fcmp oeq double 0x3FF0000000000000, %7
  br i1 %11, label %min.same, label %min.end

min.same:
  %12 = bitcast double 0x3FF0000000000000 to i64
  %13 = icmp slt i64 %12, 0
  %14 = select i1 %13, double 0x3FF0000000000000, double %7
  br label %min.end

min.end:
  %15 = phi double [ 0x7FF8000000000000, %max.end ], [ %10, %min.num ], [ %14, %min.same ]
  %16 = call i8* @nish_str_from_f64(double %15)
  %17 = call i8* @nish_str_concat(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %18 = fcmp uno double %x, 0x0000000000000000
  br i1 %18, label %max.end.1, label %max.num.1

max.num.1:
  %19 = fcmp ogt double %x, 0x0000000000000000
  %20 = select i1 %19, double %x, double 0x0000000000000000
  %21 = fcmp oeq double %x, 0x0000000000000000
  br i1 %21, label %max.same.1, label %max.end.1

max.same.1:
  %22 = bitcast double %x to i64
  %23 = icmp slt i64 %22, 0
  %24 = select i1 %23, double 0x0000000000000000, double %x
  br label %max.end.1

max.end.1:
  %25 = phi double [ 0x7FF8000000000000, %min.end ], [ %20, %max.num.1 ], [ %24, %max.same.1 ]
  %26 = fcmp uno double %25, 0x3FF0000000000000
  br i1 %26, label %min.end.1, label %min.num.1

min.num.1:
  %27 = fcmp olt double %25, 0x3FF0000000000000
  %28 = select i1 %27, double %25, double 0x3FF0000000000000
  %29 = fcmp oeq double %25, 0x3FF0000000000000
  br i1 %29, label %min.same.1, label %min.end.1

min.same.1:
  %30 = bitcast double %25 to i64
  %31 = icmp slt i64 %30, 0
  %32 = select i1 %31, double %25, double 0x3FF0000000000000
  br label %min.end.1

min.end.1:
  %33 = phi double [ 0x7FF8000000000000, %max.end.1 ], [ %28, %min.num.1 ], [ %32, %min.same.1 ]
  %34 = call i8* @nish_str_from_f64(double %33)
  %35 = call i8* @nish_str_concat(i8* %17, i8* %34)
  ret i8* %35
}

define internal noundef nonnull align 8 i8* @sums(double noundef %x) #1 {
entry:
  %0 = fadd double 0x3FF0000000000000, 0x3FE0000000000000
  %1 = call double @half(double %x)
  %2 = fadd double %1, %x
  %3 = fcmp uno double %0, %2
  br i1 %3, label %max.end, label %max.num

max.num:
  %4 = fcmp ogt double %0, %2
  %5 = select i1 %4, double %0, double %2
  %6 = fcmp oeq double %0, %2
  br i1 %6, label %max.same, label %max.end

max.same:
  %7 = bitcast double %0 to i64
  %8 = icmp slt i64 %7, 0
  %9 = select i1 %8, double %2, double %0
  br label %max.end

max.end:
  %10 = phi double [ 0x7FF8000000000000, %entry ], [ %5, %max.num ], [ %9, %max.same ]
  %11 = call i8* @nish_str_from_f64(double %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %13 = call double @half(double %x)
  %14 = fadd double %13, %x
  %15 = fadd double 0x3FF0000000000000, 0x3FE0000000000000
  %16 = fcmp uno double %14, %15
  br i1 %16, label %max.end.1, label %max.num.1

max.num.1:
  %17 = fcmp ogt double %14, %15
  %18 = select i1 %17, double %14, double %15
  %19 = fcmp oeq double %14, %15
  br i1 %19, label %max.same.1, label %max.end.1

max.same.1:
  %20 = bitcast double %14 to i64
  %21 = icmp slt i64 %20, 0
  %22 = select i1 %21, double %15, double %14
  br label %max.end.1

max.end.1:
  %23 = phi double [ 0x7FF8000000000000, %max.end ], [ %18, %max.num.1 ], [ %22, %max.same.1 ]
  %24 = call i8* @nish_str_from_f64(double %23)
  %25 = call i8* @nish_str_concat(i8* %12, i8* %24)
  ret i8* %25
}

define internal noundef nonnull align 8 i8* @wide(%struct.Span* noundef nonnull readonly align 8 dereferenceable(8) nocapture %s) #1 {
entry:
  %0 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %1 = load i64, i64* %0, align 8
  %2 = call i64 @llvm.smin.i64(i64 5000000000, i64 %1)
  %3 = call i8* @nish_str_from_i64(i64 %2)
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %5 = getelementptr inbounds %struct.Span, %struct.Span* %s, i32 0, i32 0
  %6 = load i64, i64* %5, align 8
  %7 = call i64 @llvm.smin.i64(i64 %6, i64 5000000000)
  %8 = call i8* @nish_str_from_i64(i64 %7)
  %9 = call i8* @nish_str_concat(i8* %4, i8* %8)
  ret i8* %9
}

define internal noundef nonnull align 8 i8* @byte(i8 noundef %b) #1 {
entry:
  %0 = call i8 @llvm.umax.i8(i8 200, i8 %b)
  %1 = zext i8 %0 to i64
  %2 = call i8* @nish_str_from_u64(i64 %1)
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %4 = call i8 @llvm.umax.i8(i8 %b, i8 200)
  %5 = zext i8 %4 to i64
  %6 = call i8* @nish_str_from_u64(i64 %5)
  %7 = call i8* @nish_str_concat(i8* %3, i8* %6)
  ret i8* %7
}

define internal noundef nonnull align 8 i8* @whole(i32 noundef %n) #1 {
entry:
  %0 = call i32 @llvm.smax.i32(i32 0, i32 %n)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %3 = call i32 @llvm.smax.i32(i32 %n, i32 0)
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  ret i8* %5
}

define noundef i32 @nish_main() #1 {
entry:
  %span.addr = alloca %struct.Span*, align 8
  %Span.obj = alloca %struct.Span, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = fneg double 0x3FF8000000000000
  %1 = call i64 @nish_arena_mark()
  %2 = call i8* @up(double %0)
  %3 = call i8* @nish_arena_keep(i64 %1, i8* %2)
  call void @nish_print(i8* %3)
  %4 = call i64 @nish_arena_mark()
  %5 = call i8* @down(double 0x3FE8000000000000)
  %6 = call i8* @nish_arena_keep(i64 %4, i8* %5)
  call void @nish_print(i8* %6)
  %7 = fneg double 0x3FF8000000000000
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @signed(double %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  call void @nish_print(i8* %10)
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @nested(double 0x4004000000000000)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  call void @nish_print(i8* %13)
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @sums(double 0x3FD0000000000000)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  call void @nish_print(i8* %16)
  %17 = getelementptr inbounds %struct.Span, %struct.Span* %Span.obj, i32 0, i32 0
  store i64 6000000000, i64* %17, align 8
  store %struct.Span* %Span.obj, %struct.Span** %span.addr, align 8
  %18 = load %struct.Span*, %struct.Span** %span.addr, align 8
  %19 = call i64 @nish_arena_mark()
  %20 = call i8* @wide(%struct.Span* %18)
  %21 = call i8* @nish_arena_keep(i64 %19, i8* %20)
  call void @nish_print(i8* %21)
  %22 = call i64 @nish_arena_mark()
  %23 = call i8* @byte(i8 9)
  %24 = call i8* @nish_arena_keep(i64 %22, i8* %23)
  call void @nish_print(i8* %24)
  %25 = call i64 @nish_arena_mark()
  %26 = call i8* @whole(i32 -4)
  %27 = call i8* @nish_arena_keep(i64 %25, i8* %26)
  call void @nish_print(i8* %27)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
