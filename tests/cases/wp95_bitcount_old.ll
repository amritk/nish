%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"/\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #3
declare noundef i64 @nish_arena_mark() #3
declare void @nish_arena_release(i64 noundef) #3
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare void @nish_array_grow(%struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare extern_weak void @nish_panic_overflow(i32 noundef) #4
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #0
declare i32 @llvm.ctlz.i32(i32, i1) #0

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

define internal noundef i32 @clz64(i64 noundef %v) #0 {
entry:
  %h.addr = alloca i32, align 4
  %0 = sext i32 32 to i64
  %1 = and i64 %0, 63
  %2 = lshr i64 %v, %1
  %3 = trunc i64 %2 to i32
  store i32 %3, i32* %h.addr, align 4
  %4 = load i32, i32* %h.addr, align 4
  %5 = icmp ne i32 %4, 0
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i32, i32* %h.addr, align 4
  %7 = call i32 @llvm.ctlz.i32(i32 %6, i1 false)
  ret i32 %7

if.end:
  %8 = trunc i64 %v to i32
  %9 = call i32 @llvm.ctlz.i32(i32 %8, i1 false)
  %10 = add nsw i32 %9, 32
  ret i32 %10
}

define internal noundef i32 @ctz64(i64 noundef %x) #0 {
entry:
  %lo.addr = alloca i32, align 4
  %hi.addr = alloca i32, align 4
  %0 = trunc i64 %x to i32
  store i32 %0, i32* %lo.addr, align 4
  %1 = sext i32 32 to i64
  %2 = and i64 %1, 63
  %3 = lshr i64 %x, %2
  %4 = trunc i64 %3 to i32
  store i32 %4, i32* %hi.addr, align 4
  %5 = load i32, i32* %lo.addr, align 4
  %6 = icmp ne i32 %5, 0
  br i1 %6, label %if.then, label %if.end

if.then:
  %7 = load i32, i32* %lo.addr, align 4
  %8 = load i32, i32* %lo.addr, align 4
  %9 = sub i32 0, %8
  %10 = and i32 %7, %9
  %11 = call i32 @llvm.ctlz.i32(i32 %10, i1 false)
  %12 = sub nsw i32 31, %11
  ret i32 %12

if.end:
  %13 = load i32, i32* %hi.addr, align 4
  %14 = icmp ne i32 %13, 0
  br i1 %14, label %if.then.1, label %if.end.1

if.then.1:
  %15 = load i32, i32* %hi.addr, align 4
  %16 = load i32, i32* %hi.addr, align 4
  %17 = sub i32 0, %16
  %18 = and i32 %15, %17
  %19 = call i32 @llvm.ctlz.i32(i32 %18, i1 false)
  %20 = sub nsw i32 63, %19
  ret i32 %20

if.end.1:
  ret i32 64
}

define noundef i32 @nish_main() #1 {
entry:
  %top.addr = alloca i64, align 8
  %ins.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i64], align 8
  %parts.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %v.addr = alloca i64, align 8
  %forof.idx = alloca i64, align 8
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %v.addr.1 = alloca i64, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = sext i32 1 to i64
  %1 = sext i32 63 to i64
  %2 = and i64 %1, 63
  %3 = shl i64 %0, %2
  store i64 %3, i64* %top.addr, align 8
  %4 = sext i32 0 to i64
  %5 = sext i32 1 to i64
  %6 = sext i32 1 to i64
  %7 = sext i32 40 to i64
  %8 = and i64 %7, 63
  %9 = shl i64 %6, %8
  %10 = load i64, i64* %top.addr, align 8
  %11 = load i64, i64* %top.addr, align 8
  %12 = load i64, i64* %top.addr, align 8
  %13 = sext i32 1 to i64
  %14 = sub i64 %12, %13
  %15 = or i64 %11, %14
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %17 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %17, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %18 = bitcast [5 x i64]* %arr.data to i8*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %18, i8** %19, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %20 = bitcast i8* %18 to i64*
  %21 = getelementptr inbounds i64, i64* %20, i64 0
  store i64 %4, i64* %21, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %22 = getelementptr inbounds i64, i64* %20, i64 1
  store i64 %5, i64* %22, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %23 = getelementptr inbounds i64, i64* %20, i64 2
  store i64 %9, i64* %23, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %24 = getelementptr inbounds i64, i64* %20, i64 3
  store i64 %10, i64* %24, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = getelementptr inbounds i64, i64* %20, i64 4
  store i64 %15, i64* %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ins.addr, align 8
  %26 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 0, i64* %26, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 0, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* null, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %parts.addr, align 8
  %29 = load %struct.nish_array*, %struct.nish_array** %ins.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %30 = load i64, i64* %forof.idx, align 8
  %31 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 0
  %32 = load i64, i64* %31, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %33 = icmp ult i64 %30, %32
  br i1 %33, label %forof.body, label %forof.end

forof.body:
  %34 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %29, i64 0, i32 2
  %35 = load i8*, i8** %34, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %36 = bitcast i8* %35 to i64*
  %37 = getelementptr inbounds i64, i64* %36, i64 %30
  %38 = load i64, i64* %37, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 %38, i64* %v.addr, align 8
  %39 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %40 = load i64, i64* %v.addr, align 8
  %41 = call i32 @clz64(i64 %40)
  %42 = call i8* @nish_str_from_i32(i32 %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [2 x i8] }* @.str.0 to i8*))
  %44 = load i64, i64* %v.addr, align 8
  %45 = call i32 @ctz64(i64 %44)
  %46 = call i8* @nish_str_from_i32(i32 %45)
  %47 = call i8* @nish_str_concat(i8* %43, i8* %46)
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 0
  %49 = load i64, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %50 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 1
  %51 = load i64, i64* %50, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %52 = icmp eq i64 %49, %51
  br i1 %52, label %push.grow, label %push.store

push.grow:
  call void @nish_array_grow(%struct.nish_array* %39, i64 8)
  br label %push.store

push.store:
  %53 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %39, i64 0, i32 2
  %54 = load i8*, i8** %53, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %55 = bitcast i8* %54 to i8**
  %56 = getelementptr inbounds i8*, i8** %55, i64 %49
  store i8* %47, i8** %56, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %57 = add i64 %49, 1
  store i64 %57, i64* %48, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %58 = trunc i64 %57 to i32
  br label %forof.inc

forof.inc:
  %59 = load i64, i64* %forof.idx, align 8
  %60 = add i64 %59, 1
  store i64 %60, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  %61 = load %struct.nish_array*, %struct.nish_array** %ins.addr, align 8
  %62 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 0
  %63 = load i64, i64* %62, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %64 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %61, i64 0, i32 2
  %65 = load i8*, i8** %64, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  br label %for.cond

for.cond:
  %66 = load i32, i32* %k.addr, align 4
  %67 = icmp slt i32 %66, 2000
  br i1 %67, label %for.body, label %for.end

for.body:
  %68 = load i32, i32* %k.addr, align 4
  %69 = srem i32 %68, 5
  %70 = sext i32 %69 to i64
  %71 = icmp ult i64 %70, %63
  br i1 %71, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 %70, i64 %63)
  unreachable

bounds.ok:
  %72 = bitcast i8* %65 to i64*
  %73 = getelementptr inbounds i64, i64* %72, i64 %70
  %74 = load i64, i64* %73, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  store i64 %74, i64* %v.addr.1, align 8
  %75 = load i32, i32* %total.addr, align 4
  %76 = load i64, i64* %v.addr.1, align 8
  %77 = call i32 @clz64(i64 %76)
  %78 = load i64, i64* %v.addr.1, align 8
  %79 = call i32 @ctz64(i64 %78)
  %80 = add nsw i32 %77, %79
  %81 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %75, i32 %80)
  %82 = extractvalue { i32, i1 } %81, 0
  %83 = extractvalue { i32, i1 } %81, 1
  br i1 %83, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %82, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %84 = load i32, i32* %k.addr, align 4
  %85 = add nsw i32 %84, 1
  store i32 %85, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %86 = load %struct.nish_array*, %struct.nish_array** %parts.addr, align 8
  %87 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 0
  %88 = load i64, i64* %87, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %89 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*) to i64*
  %90 = load i64, i64* %89, align 8
  %91 = sub i64 %88, 1
  %92 = mul i64 %90, %91
  %93 = icmp eq i64 %88, 0
  %94 = select i1 %93, i64 0, i64 %92
  store i64 %94, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %95 = load i64, i64* %join.at, align 8
  %96 = icmp ult i64 %95, %88
  br i1 %96, label %join.sum.body, label %join.copy

join.sum.body:
  %97 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %98 = load i8*, i8** %97, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %99 = bitcast i8* %98 to i8**
  %100 = getelementptr inbounds i8*, i8** %99, i64 %95
  %101 = load i8*, i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %102 = load i64, i64* %join.total, align 8
  %103 = bitcast i8* %101 to i64*
  %104 = load i64, i64* %103, align 8
  %105 = add i64 %102, %104
  store i64 %105, i64* %join.total, align 8
  %106 = add i64 %95, 1
  store i64 %106, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %107 = load i64, i64* %join.total, align 8
  %108 = icmp ugt i64 %107, 2147483647
  %109 = add i64 %107, 9
  %110 = select i1 %108, i64 4611686018427387904, i64 %109
  %111 = call i8* @nish_alloc_struct(i64 %110)
  %112 = bitcast i8* %111 to i64*
  store i64 %107, i64* %112, align 8
  %113 = getelementptr inbounds i8, i8* %111, i64 8
  store i8* %113, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %114 = load i64, i64* %join.at, align 8
  %115 = icmp ult i64 %114, %88
  br i1 %115, label %join.part, label %join.end

join.part:
  %116 = load i8*, i8** %join.p, align 8
  %117 = icmp eq i64 %114, 0
  %118 = select i1 %117, i64 0, i64 %90
  %119 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %116, i8* %119, i64 %118, i1 false)
  %120 = getelementptr inbounds i8, i8* %116, i64 %118
  %121 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %86, i64 0, i32 2
  %122 = load i8*, i8** %121, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %123 = bitcast i8* %122 to i8**
  %124 = getelementptr inbounds i8*, i8** %123, i64 %114
  %125 = load i8*, i8** %124, align 8, !alias.scope !4, !noalias !3, !tbaa !16
  %126 = bitcast i8* %125 to i64*
  %127 = load i64, i64* %126, align 8
  %128 = getelementptr inbounds i8, i8* %125, i64 8
  %129 = icmp eq i64 %127, 1
  br i1 %129, label %join.byte, label %join.bulk

join.byte:
  %130 = load i8, i8* %128, align 1
  store i8 %130, i8* %120, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %120, i8* %128, i64 %127, i1 false)
  br label %join.next

join.next:
  %131 = getelementptr inbounds i8, i8* %120, i64 %127
  store i8* %131, i8** %join.p, align 8
  %132 = add i64 %114, 1
  store i64 %132, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %133 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %133, align 1
  %134 = call i8* @nish_str_concat(i8* %111, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %135 = load i32, i32* %total.addr, align 4
  %136 = call i8* @nish_str_from_i32(i32 %135)
  %137 = call i8* @nish_str_concat(i8* %134, i8* %136)
  call void @nish_print(i8* %137)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!15 = !{!"element ptr", !6, i64 0}
!16 = !{!15, !15, i64 0}
!17 = !{i32 8, !"cf-protection-branch", i32 1}
!18 = !{i32 8, !"cf-protection-return", i32 1}
!19 = !{i32 8, !"branch-target-enforcement", i32 1}
!20 = !{i32 8, !"sign-return-address", i32 1}
!21 = !{i32 4, !"probe-stack", !"inline-asm"}
