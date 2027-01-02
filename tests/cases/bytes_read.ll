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

declare i1 @llvm.expect.i1(i1, i1)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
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
  %arena.mark = call i64 @nish_arena_mark()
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
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [8 x i8] }* @.str.1 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %13 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %read.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  store %struct.nish_array* %15, %struct.nish_array** %bytes.addr, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 0, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 0, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* null, i8** %18, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %parts.addr, align 8
  %19 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %20 = load i64, i64* %forof.idx, align 8
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  %22 = load i64, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %23 = icmp ult i64 %20, %22
  br i1 %23, label %forof.body, label %forof.end

forof.body:
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  %25 = load i8*, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %26 = bitcast i8* %25 to i8*
  %27 = getelementptr inbounds i8, i8* %26, i64 %20
  %28 = load i8, i8* %27, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store i8 %28, i8* %b.addr, align 1
  %29 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %30 = load i8, i8* %b.addr, align 1
  %31 = zext i8 %30 to i64
  %32 = call i8* @nish_str_from_u64(i64 %31)
  %33 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %34 = load i64, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 1
  %36 = load i64, i64* %35, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %37 = icmp eq i64 %34, %36
  br i1 %37, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %29, i64 8)
  br label %push.store

push.store:
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %39 = load i8*, i8** %38, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %40 = bitcast i8* %39 to i8**
  %41 = getelementptr inbounds i8*, i8** %40, i64 %34
  store i8* %32, i8** %41, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %42 = add i64 %34, 1
  store i64 %42, i64* %33, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %43 = sitofp i64 %42 to double
  br label %forof.inc

forof.inc:
  %44 = load i64, i64* %forof.idx, align 8
  %45 = add i64 %44, 1
  store i64 %45, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  %46 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %47 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %46, i64 0, i32 0
  %48 = load i64, i64* %47, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %49 = sitofp i64 %48 to double
  %50 = call i8* @nish_str_from_f64(double %49)
  %51 = call i8* @nish_str_concat(i8* %50, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %52 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 0
  %54 = load i64, i64* %53, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %55 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*) to i64*
  %56 = load i64, i64* %55, align 8
  %57 = sub i64 %54, 1
  %58 = mul i64 %56, %57
  %59 = icmp eq i64 %54, 0
  %60 = select i1 %59, i64 0, i64 %58
  store i64 %60, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %61 = load i64, i64* %join.at, align 8
  %62 = icmp ult i64 %61, %54
  br i1 %62, label %join.sum.body, label %join.copy

join.sum.body:
  %63 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %64 = load i8*, i8** %63, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %65 = bitcast i8* %64 to i8**
  %66 = getelementptr inbounds i8*, i8** %65, i64 %61
  %67 = load i8*, i8** %66, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %68 = load i64, i64* %join.total, align 8
  %69 = bitcast i8* %67 to i64*
  %70 = load i64, i64* %69, align 8
  %71 = add i64 %68, %70
  store i64 %71, i64* %join.total, align 8
  %72 = add i64 %61, 1
  store i64 %72, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %73 = load i64, i64* %join.total, align 8
  %74 = icmp ugt i64 %73, 2147483647
  %75 = add i64 %73, 9
  %76 = select i1 %74, i64 4611686018427387904, i64 %75
  %77 = call i8* @nish_alloc_struct(i64 %76)
  %78 = bitcast i8* %77 to i64*
  store i64 %73, i64* %78, align 8
  %79 = getelementptr inbounds i8, i8* %77, i64 8
  store i8* %79, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %80 = load i64, i64* %join.at, align 8
  %81 = icmp ult i64 %80, %54
  br i1 %81, label %join.part, label %join.end

join.part:
  %82 = load i8*, i8** %join.p, align 8
  %83 = icmp eq i64 %80, 0
  %84 = select i1 %83, i64 0, i64 %56
  %85 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %82, i8* %85, i64 %84, i1 false)
  %86 = getelementptr inbounds i8, i8* %82, i64 %84
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %52, i64 0, i32 2
  %88 = load i8*, i8** %87, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %89 = bitcast i8* %88 to i8**
  %90 = getelementptr inbounds i8*, i8** %89, i64 %80
  %91 = load i8*, i8** %90, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %92 = bitcast i8* %91 to i64*
  %93 = load i64, i64* %92, align 8
  %94 = getelementptr inbounds i8, i8* %91, i64 8
  %95 = icmp eq i64 %93, 1
  br i1 %95, label %join.byte, label %join.bulk

join.byte:
  %96 = load i8, i8* %94, align 1
  store i8 %96, i8* %86, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %86, i8* %94, i64 %93, i1 false)
  br label %join.next

join.next:
  %97 = getelementptr inbounds i8, i8* %86, i64 %93
  store i8* %97, i8** %join.p, align 8
  %98 = add i64 %80, 1
  store i64 %98, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %99 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %99, align 1
  %100 = call i8* @nish_str_concat(i8* %51, i8* %77)
  call void @nish_print(i8* %100)
  %101 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [31 x i8] }* @.str.4 to i8*), %struct.nish_array** %read.out.1)
  %102 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_result.arr.u8.i32*
  %105 = icmp eq i32 %101, 0
  %106 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %104, i32 0, i32 0
  store i1 %105, i1* %106, align 1
  %107 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %104, i32 0, i32 1
  store %struct.nish_array* %102, %struct.nish_array** %107, align 8
  %108 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %104, i32 0, i32 2
  store i32 %101, i32* %108, align 4
  store %struct.nish_result.arr.u8.i32* %104, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %109 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %110 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %109, i32 0, i32 0
  %111 = load i1, i1* %110, align 1
  %112 = call i1 @llvm.expect.i1(i1 %111, i1 true)
  br i1 %112, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %113 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %gone.addr, align 8
  %114 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %113, i32 0, i32 2
  %115 = load i32, i32* %114, align 4
  %116 = call i8* @nish_str_from_i32(i32 %115)
  %117 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %116)
  br label %cond.end

cond.end:
  %118 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %cond.true ], [ %117, %cond.false ]
  call void @nish_print(i8* %118)
  %119 = call i32 @nish_read_bytes(i8* bitcast ({ i64, [12 x i8] }* @.str.7 to i8*), %struct.nish_array** %read.out.2)
  %120 = load %struct.nish_array*, %struct.nish_array** %read.out.2, align 8
  %121 = call i8* @nish_alloc_struct(i64 24)
  %122 = bitcast i8* %121 to %struct.nish_result.arr.u8.i32*
  %123 = icmp eq i32 %119, 0
  %124 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %122, i32 0, i32 0
  store i1 %123, i1* %124, align 1
  %125 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %122, i32 0, i32 1
  store %struct.nish_array* %120, %struct.nish_array** %125, align 8
  %126 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %122, i32 0, i32 2
  store i32 %119, i32* %126, align 4
  store %struct.nish_result.arr.u8.i32* %122, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %127 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %128 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %127, i32 0, i32 0
  %129 = load i1, i1* %128, align 1
  %130 = call i1 @llvm.expect.i1(i1 %129, i1 true)
  br i1 %130, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  %131 = load %struct.nish_result.arr.u8.i32*, %struct.nish_result.arr.u8.i32** %dir.addr, align 8
  %132 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %131, i32 0, i32 2
  %133 = load i32, i32* %132, align 4
  %134 = call i8* @nish_str_from_i32(i32 %133)
  %135 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.6 to i8*), i8* %134)
  br label %cond.end.1

cond.end.1:
  %136 = phi i8* [ bitcast ({ i64, [6 x i8] }* @.str.5 to i8*), %cond.true.1 ], [ %135, %cond.false.1 ]
  call void @nish_print(i8* %136)
  call void @nish_arena_release(i64 %arena.mark)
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
