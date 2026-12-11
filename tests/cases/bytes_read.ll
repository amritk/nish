%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [27 x i8] } { i64 26, [27 x i8] c"tests/cases/bytes_read.bin\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"missing\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [31 x i8] } { i64 30, [31 x i8] c"tests/cases/bytes_read.missing\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"bytes\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"errno \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"tests/cases\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #2

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #3 {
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

define noundef i32 @nish_main() #0 {
entry:
  %read.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %b.addr = alloca i8, align 1
  %forof.idx = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %gone.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %dir.addr = alloca %struct.nish_result.arr.u8.i32*, align 8
  %read.out.2 = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [27 x i8] }* @.str.0 to i8*), %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.u8.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.u8.i32* %3, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %8 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  br i1 %11, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
  ret i32 1

if.end:
  %12 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %12, i32 0, i32 1
  %14 = load %struct.nish_array*, %struct.nish_array** %13, align 8
  store %struct.nish_array* %14, %struct.nish_array** %bytes.addr, align 8
  %15 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %15, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %17, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %18 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %19 = load i64, i64* %forof.idx, align 8
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  %21 = load i64, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = icmp ult i64 %19, %21
  br i1 %22, label %forof.body, label %forof.end

forof.body:
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  %24 = load i8*, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %24 to i8*
  %26 = getelementptr inbounds i8, i8* %25, i64 %19
  %27 = load i8, i8* %26, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store i8 %27, i8* %b.addr, align 1
  %28 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %29 = load i8, i8* %b.addr, align 1
  %30 = zext i8 %29 to i64
  %31 = call i8* @nish_str_from_u64(i64 %30)
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 1
  %35 = load i64, i64* %34, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %36 = icmp eq i64 %33, %35
  br i1 %36, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %28, i64 8)
  br label %push.store

push.store:
  %37 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %28, i64 0, i32 2
  %38 = load i8*, i8** %37, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %39 = bitcast i8* %38 to i8**
  %40 = getelementptr inbounds i8*, i8** %39, i64 %33
  store i8* %31, i8** %40, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %41 = add i64 %33, 1
  store i64 %41, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %42 = sitofp i64 %41 to double
  br label %forof.inc

forof.inc:
  %43 = load i64, i64* %forof.idx, align 8
  %44 = add i64 %43, 1
  store i64 %44, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %45 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %46 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %47 = load i64, i64* %46, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %48 = sitofp i64 %47 to double
  %49 = call i8* @nish_str_from_f64(double %48)
  %50 = call i8* @nish_str_concat(i8* %49, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %51 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 0
  %53 = load i64, i64* %52, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %54 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*) to i64*
  %55 = load i64, i64* %54, align 8
  %56 = sub i64 %53, 1
  %57 = mul i64 %55, %56
  %58 = icmp eq i64 %53, 0
  %59 = select i1 %58, i64 0, i64 %57
  store i64 %59, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %60 = load i64, i64* %join.at, align 8
  %61 = icmp ult i64 %60, %53
  br i1 %61, label %join.sum.body, label %join.copy

join.sum.body:
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %63 = load i8*, i8** %62, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %64 = bitcast i8* %63 to i8**
  %65 = getelementptr inbounds i8*, i8** %64, i64 %60
  %66 = load i8*, i8** %65, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %67 = load i64, i64* %join.total, align 8
  %68 = bitcast i8* %66 to i64*
  %69 = load i64, i64* %68, align 8
  %70 = add i64 %67, %69
  store i64 %70, i64* %join.total, align 8
  %71 = add i64 %60, 1
  store i64 %71, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %72 = load i64, i64* %join.total, align 8
  %73 = icmp ugt i64 %72, 2147483647
  %74 = add i64 %72, 9
  %75 = select i1 %73, i64 4611686018427387904, i64 %74
  %76 = call i8* @nish_alloc_struct(i64 %75)
  %77 = bitcast i8* %76 to i64*
  store i64 %72, i64* %77, align 8
  %78 = getelementptr inbounds i8, i8* %76, i64 8
  store i8* %78, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %79 = load i64, i64* %join.at, align 8
  %80 = icmp ult i64 %79, %53
  br i1 %80, label %join.part, label %join.end

join.part:
  %81 = load i8*, i8** %join.p, align 8
  %82 = icmp eq i64 %79, 0
  %83 = select i1 %82, i64 0, i64 %55
  %84 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %81, i8* %84, i64 %83, i1 false)
  %85 = getelementptr inbounds i8, i8* %81, i64 %83
  %86 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %51, i64 0, i32 2
  %87 = load i8*, i8** %86, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %88 = bitcast i8* %87 to i8**
  %89 = getelementptr inbounds i8*, i8** %88, i64 %79
  %90 = load i8*, i8** %89, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %91 = bitcast i8* %90 to i64*
  %92 = load i64, i64* %91, align 8
  %93 = getelementptr inbounds i8, i8* %90, i64 8
  %94 = icmp eq i64 %92, 1
  br i1 %94, label %join.byte, label %join.bulk

join.byte:
  %95 = load i8, i8* %93, align 1
  store i8 %95, i8* %85, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %85, i8* %93, i64 %92, i1 false)
  br label %join.next

join.next:
  %96 = getelementptr inbounds i8, i8* %85, i64 %92
  store i8* %96, i8** %join.p, align 8
  %97 = add i64 %79, 1
  store i64 %97, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %98 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %98, align 1
  %99 = call i8* @nish_str_concat(i8* %50, i8* %76)
  call void @nish_print(i8* %99)
  %100 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [31 x i8] }* @.str.4 to i8*), %struct.nish_array** %read.out.1)
  %101 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %102 = call i8* @nish_alloc_struct(i64 24)
  %103 = bitcast i8* %102 to %struct.nish_result.arr.u8.i32*
  %104 = icmp eq i32 %100, 0
  %105 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %103, i32 0, i32 0
  store i1 %104, i1* %105, align 1
  %106 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %103, i32 0, i32 1
  store %struct.nish_array* %101, %struct.nish_array** %106, align 8
  %107 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %103, i32 0, i32 2
  store i32 %100, i32* %107, align 4
  store %struct.nish_result.arr.u8.i32* %103, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %108 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %109 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %108, i32 0, i32 0
  %110 = load i1, i1* %109, align 1
  br i1 %110, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %111 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %112 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %111, i32 0, i32 2
  %113 = load i32, i32* %112, align 4
  %114 = call i8* @nish_str_from_i32(i32 %113)
  %115 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %114)
  br label %cond.end

cond.end:
  %116 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %cond.true ], [ %115, %cond.false ]
  call void @nish_print(i8* %116)
  %117 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [12 x i8] }* @.str.7 to i8*), %struct.nish_array** %read.out.2)
  %118 = load %struct.nish_array*, %struct.nish_array** %read.out.2, align 8
  %119 = call i8* @nish_alloc_struct(i64 24)
  %120 = bitcast i8* %119 to %struct.nish_result.arr.u8.i32*
  %121 = icmp eq i32 %117, 0
  %122 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %120, i32 0, i32 0
  store i1 %121, i1* %122, align 1
  %123 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %120, i32 0, i32 1
  store %struct.nish_array* %118, %struct.nish_array** %123, align 8
  %124 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %120, i32 0, i32 2
  store i32 %117, i32* %124, align 4
  store %struct.nish_result.arr.u8.i32* %120, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %125 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %126 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %125, i32 0, i32 0
  %127 = load i1, i1* %126, align 1
  br i1 %127, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %128 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %129 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %128, i32 0, i32 2
  %130 = load i32, i32* %129, align 4
  %131 = call i8* @nish_str_from_i32(i32 %130)
  %132 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %131)
  br label %cond.end.1

cond.end.1:
  %133 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %cond.true.1 ], [ %132, %cond.false.1 ]
  call void @nish_print(i8* %133)
  ret i32 0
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
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
