%struct.nish_array = type { i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"zz\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"ab\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8

declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2
declare i64 @llvm.smin.i64(i64, i64) #4
declare i64 @llvm.smax.i64(i64, i64) #4

define internal noundef zeroext i1 @has(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8* noundef noalias readonly align 8 nocapture %x) #0 {
entry:
  %idx.at = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %2 = load i64, i64* %idx.at, align 8
  %3 = icmp ult i64 %2, %1
  br i1 %3, label %idx.test, label %idx.miss

idx.test:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %2
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = icmp eq i8* %8, %x
  br i1 %9, label %eq.end, label %eq.null

eq.null:
  %10 = icmp eq i8* %8, null
  %11 = icmp eq i8* %x, null
  %12 = or i1 %10, %11
  br i1 %12, label %eq.end, label %eq.text

eq.text:
  %13 = call zeroext i1 @nish_str_eq(i8* %8, i8* %x)
  br label %eq.end

eq.end:
  %14 = phi i1 [ true, %idx.test ], [ false, %eq.null ], [ %13, %eq.text ]
  br i1 %14, label %idx.found, label %idx.next

idx.next:
  %15 = add i64 %2, 1
  store i64 %15, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %16 = phi i1 [ true, %eq.end ], [ false, %idx.miss ]
  ret i1 %16
}

define internal noundef i32 @at(%struct.nish_array* noundef nonnull align 8 dereferenceable(24) readonly nocapture %xs, i8* noundef noalias readonly align 8 nocapture %x) #0 {
entry:
  %idx.at = alloca i64, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 0
  %1 = load i64, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  store i64 0, i64* %idx.at, align 8
  br label %idx.scan

idx.scan:
  %2 = load i64, i64* %idx.at, align 8
  %3 = icmp ult i64 %2, %1
  br i1 %3, label %idx.test, label %idx.miss

idx.test:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %xs, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i8**
  %7 = getelementptr inbounds i8*, i8** %6, i64 %2
  %8 = load i8*, i8** %7, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %9 = icmp eq i8* %8, %x
  br i1 %9, label %eq.end, label %eq.null

eq.null:
  %10 = icmp eq i8* %8, null
  %11 = icmp eq i8* %x, null
  %12 = or i1 %10, %11
  br i1 %12, label %eq.end, label %eq.text

eq.text:
  %13 = call zeroext i1 @nish_str_eq(i8* %8, i8* %x)
  br label %eq.end

eq.end:
  %14 = phi i1 [ true, %idx.test ], [ false, %eq.null ], [ %13, %eq.text ]
  br i1 %14, label %idx.found, label %idx.next

idx.next:
  %15 = add i64 %2, 1
  store i64 %15, i64* %idx.at, align 8
  br label %idx.scan

idx.miss:
  br label %idx.found

idx.found:
  %16 = phi i64 [ %2, %eq.end ], [ -1, %idx.miss ]
  %17 = trunc i64 %16 to i32
  ret i32 %17
}

define void @nish_main() #1 {
entry:
  %built.addr = alloca i8*, align 8
  %xs.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %full.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*) to i64*
  %1 = load i64, i64* %0, align 8
  %2 = call i64 @llvm.smin.i64(i64 2, i64 %1)
  %3 = call i64 @llvm.smax.i64(i64 %2, i64 0)
  %4 = call i64 @llvm.smin.i64(i64 0, i64 %3)
  %5 = call i64 @llvm.smax.i64(i64 0, i64 %3)
  %6 = sub i64 %5, %4
  %7 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i64 8
  %8 = getelementptr inbounds i8, i8* %7, i64 %4
  %9 = call i8* @nish_str_new(i8* %8, i64 %6)
  store i8* %9, i8** %built.addr, align 8
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %11, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %xs.addr, align 8
  %13 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %14 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 0
  %15 = load i64, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 1
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %18 = icmp eq i64 %15, %17
  br i1 %18, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %13, i64 8)
  br label %push.store

push.store:
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %13, i64 0, i32 2
  %20 = load i8*, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = bitcast i8* %20 to i8**
  %22 = getelementptr inbounds i8*, i8** %21, i64 %15
  store i8* null, i8** %22, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %23 = add i64 %15, 1
  store i64 %23, i64* %14, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %24 = trunc i64 %23 to i32
  %25 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 0
  %27 = load i64, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 1
  %29 = load i64, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %30 = icmp eq i64 %27, %29
  br i1 %30, label %push.grow.1, label %push.store.1

push.grow.1:
  call void @nish_array_grow(%struct.nish_array* %25, i64 8)
  br label %push.store.1

push.store.1:
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %25, i64 0, i32 2
  %32 = load i8*, i8** %31, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %33 = bitcast i8* %32 to i8**
  %34 = getelementptr inbounds i8*, i8** %33, i64 %27
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %34, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %35 = add i64 %27, 1
  store i64 %35, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %36 = trunc i64 %35 to i32
  %37 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 1
  %41 = load i64, i64* %40, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %42 = icmp eq i64 %39, %41
  br i1 %42, label %push.grow.2, label %push.store.2

push.grow.2:
  call void @nish_array_grow(%struct.nish_array* %37, i64 8)
  br label %push.store.2

push.store.2:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %45 = bitcast i8* %44 to i8**
  %46 = getelementptr inbounds i8*, i8** %45, i64 %39
  store i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*), i8** %46, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %47 = add i64 %39, 1
  store i64 %47, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = trunc i64 %47 to i32
  %49 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %50 = load i8*, i8** %built.addr, align 8
  %51 = call i1 @has(%struct.nish_array* %49, i8* %50)
  %52 = select i1 %51, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %53 = call i8* @nish_str_concat(i8* %52, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %54 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %55 = load i8*, i8** %built.addr, align 8
  %56 = call i32 @at(%struct.nish_array* %54, i8* %55)
  %57 = call i8* @nish_str_from_i32(i32 %56)
  %58 = call i8* @nish_str_concat(i8* %53, i8* %57)
  call void @nish_print(i8* %58)
  %59 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %60 = call i1 @has(%struct.nish_array* %59, i8* null)
  %61 = select i1 %60, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %63 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %64 = call i32 @at(%struct.nish_array* %63, i8* null)
  %65 = call i8* @nish_str_from_i32(i32 %64)
  %66 = call i8* @nish_str_concat(i8* %62, i8* %65)
  call void @nish_print(i8* %66)
  %67 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %68 = call i1 @has(%struct.nish_array* %67, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*))
  %69 = select i1 %68, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %70 = call i8* @nish_str_concat(i8* %69, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %71 = load %struct.nish_array*, %struct.nish_array** %xs.addr, align 8
  %72 = call i32 @at(%struct.nish_array* %71, i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*))
  %73 = call i8* @nish_str_from_i32(i32 %72)
  %74 = call i8* @nish_str_concat(i8* %70, i8* %73)
  call void @nish_print(i8* %74)
  %75 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %75, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %76, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %77 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %77, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %full.addr, align 8
  %78 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %79 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 0
  %80 = load i64, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 1
  %82 = load i64, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %83 = icmp eq i64 %80, %82
  br i1 %83, label %push.grow.3, label %push.store.3

push.grow.3:
  call void @nish_array_grow(%struct.nish_array* %78, i64 8)
  br label %push.store.3

push.store.3:
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %78, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %86 = bitcast i8* %85 to i8**
  %87 = getelementptr inbounds i8*, i8** %86, i64 %80
  store i8* bitcast ({ i64, [3 x i8] }* @.str.1 to i8*), i8** %87, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %88 = add i64 %80, 1
  store i64 %88, i64* %79, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = trunc i64 %88 to i32
  %90 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %91 = load i8*, i8** %built.addr, align 8
  %92 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 0
  %93 = load i64, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %94 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 1
  %95 = load i64, i64* %94, align 8, !alias.scope !3, !noalias !4, !tbaa !14
  %96 = icmp eq i64 %93, %95
  br i1 %96, label %push.grow.4, label %push.store.4

push.grow.4:
  call void @nish_array_grow(%struct.nish_array* %90, i64 8)
  br label %push.store.4

push.store.4:
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %90, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %99 = bitcast i8* %98 to i8**
  %100 = getelementptr inbounds i8*, i8** %99, i64 %93
  store i8* %91, i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %101 = add i64 %93, 1
  store i64 %101, i64* %92, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %102 = trunc i64 %101 to i32
  %103 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %104 = call i1 @has(%struct.nish_array* %103, i8* null)
  %105 = select i1 %104, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %106 = call i8* @nish_str_concat(i8* %105, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %107 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %108 = call i32 @at(%struct.nish_array* %107, i8* null)
  %109 = call i8* @nish_str_from_i32(i32 %108)
  %110 = call i8* @nish_str_concat(i8* %106, i8* %109)
  call void @nish_print(i8* %110)
  %111 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %112 = call i1 @has(%struct.nish_array* %111, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %113 = select i1 %112, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*)
  %114 = call i8* @nish_str_concat(i8* %113, i8* bitcast ({ i64, [2 x i8] }* @.str.5 to i8*))
  %115 = load %struct.nish_array*, %struct.nish_array** %full.addr, align 8
  %116 = call i32 @at(%struct.nish_array* %115, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %117 = call i8* @nish_str_from_i32(i32 %116)
  %118 = call i8* @nish_str_concat(i8* %114, i8* %117)
  call void @nish_print(i8* %118)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  call void @nish_main()
  call void @nish_free_arena()
  ret i32 0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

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
!11 = !{!9, !8, i64 16}
!12 = !{!"element ptr", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!9, !7, i64 8}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
