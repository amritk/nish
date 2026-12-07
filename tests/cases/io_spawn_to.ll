%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"build/io_spawn_to\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/out.txt\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/err.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"sh\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c"-c\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [43 x i8] } { i64 42, [43 x i8] c"echo to-stdout; echo to-stderr >&2; exit 3\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"nothing captured\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c" / \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"echo second\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [23 x i8] } { i64 22, [23 x i8] c"nothing captured twice\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"again: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noalias noundef nonnull align 8 i8* @nish_str_new(i8* noundef readonly nocapture, i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_spawn_to(%struct.nish_array* noundef nonnull align 8, i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare i64 @llvm.smin.i64(i64, i64) #3
declare i64 @llvm.smax.i64(i64, i64) #3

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

define noundef i32 @nish_main() #0 {
entry:
  %dir.addr = alloca i8*, align 8
  %out.addr = alloca i8*, align 8
  %err.addr = alloca i8*, align 8
  %status.addr = alloca i32, align 4
  %capturedRead.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out = alloca i8*, align 8
  %diagnosticRead.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.1 = alloca i8*, align 8
  %captured.addr = alloca i8*, align 8
  %diagnostic.addr = alloca i8*, align 8
  %againRead.addr = alloca %struct.nish_result.str.i32*, align 8
  %read.out.2 = alloca i8*, align 8
  %again.addr = alloca i8*, align 8
  %0 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  store i8* bitcast ({ i64, [18 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %1 = load i8*, i8** %dir.addr, align 8
  %2 = call zeroext i1 @nish_mkdir(i8* %1)
  %3 = load i8*, i8** %dir.addr, align 8
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*))
  store i8* %4, i8** %out.addr, align 8
  %5 = load i8*, i8** %dir.addr, align 8
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  store i8* %6, i8** %err.addr, align 8
  %7 = call i8* @nish_alloc_struct(i64 24)
  %8 = bitcast i8* %7 to %struct.nish_array*
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 0
  store i64 3, i64* %9, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %10 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 1
  store i64 3, i64* %10, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %11 = call i8* @nish_alloc_struct(i64 24)
  %12 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %8, i64 0, i32 2
  store i8* %11, i8** %12, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %13 = bitcast i8* %11 to i8**
  %14 = getelementptr inbounds i8*, i8** %13, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %14, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %15 = getelementptr inbounds i8*, i8** %13, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %15, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %16 = getelementptr inbounds i8*, i8** %13, i64 2
  store i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*), i8** %16, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %17 = load i8*, i8** %out.addr, align 8
  %18 = load i8*, i8** %err.addr, align 8
  %19 = call i32 @nish_spawn_to(%struct.nish_array* %8, i8* %17, i8* %18)
  store i32 %19, i32* %status.addr, align 4
  %20 = load i8*, i8** %out.addr, align 8
  %21 = call i32 @nish_read_file(i8* %20, i8** %read.out)
  %22 = load i8*, i8** %read.out, align 8
  %23 = call i8* @nish_alloc_struct(i64 24)
  %24 = bitcast i8* %23 to %struct.nish_result.str.i32*
  %25 = icmp eq i32 %21, 0
  %26 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 0
  store i1 %25, i1* %26, align 1
  %27 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 1
  store i8* %22, i8** %27, align 8
  %28 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %24, i32 0, i32 2
  store i32 %21, i32* %28, align 4
  store %struct.nish_result.str.i32* %24, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %29 = load i8*, i8** %err.addr, align 8
  %30 = call i32 @nish_read_file(i8* %29, i8** %read.out.1)
  %31 = load i8*, i8** %read.out.1, align 8
  %32 = call i8* @nish_alloc_struct(i64 24)
  %33 = bitcast i8* %32 to %struct.nish_result.str.i32*
  %34 = icmp eq i32 %30, 0
  %35 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 0
  store i1 %34, i1* %35, align 1
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 1
  store i8* %31, i8** %36, align 8
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %33, i32 0, i32 2
  store i32 %30, i32* %37, align 4
  store %struct.nish_result.str.i32* %33, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %38 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %39 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %38, i32 0, i32 0
  %40 = load i1, i1* %39, align 1
  %41 = xor i1 %40, true
  br i1 %41, label %lor.end, label %lor.rhs

lor.rhs:
  %42 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %43 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %42, i32 0, i32 0
  %44 = load i1, i1* %43, align 1
  %45 = xor i1 %44, true
  br label %lor.end

lor.end:
  %46 = phi i1 [ true, %entry ], [ %45, %lor.rhs ]
  br i1 %46, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*))
  ret i32 1

if.end:
  %47 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %47, i32 0, i32 1
  %49 = load i8*, i8** %48, align 8
  store i8* %49, i8** %captured.addr, align 8
  %50 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 1
  %52 = load i8*, i8** %51, align 8
  store i8* %52, i8** %diagnostic.addr, align 8
  %53 = load i32, i32* %status.addr, align 4
  %54 = call i8* @nish_str_from_i32(i32 %53)
  %55 = call i8* @nish_str_concat(i8* %54, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %56 = load i8*, i8** %captured.addr, align 8
  %57 = bitcast i8* %56 to i64*
  %58 = load i64, i64* %57, align 8
  %59 = load i8*, i8** %captured.addr, align 8
  %60 = bitcast i8* %59 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = trunc i64 %61 to i32
  %63 = sub nsw i32 %62, 1
  %64 = sext i32 %63 to i64
  %65 = call i64 @llvm.smin.i64(i64 %64, i64 %58)
  %66 = call i64 @llvm.smax.i64(i64 %65, i64 0)
  %67 = call i64 @llvm.smin.i64(i64 0, i64 %66)
  %68 = call i64 @llvm.smax.i64(i64 0, i64 %66)
  %69 = sub i64 %68, %67
  %70 = getelementptr inbounds i8, i8* %56, i64 8
  %71 = getelementptr inbounds i8, i8* %70, i64 %67
  %72 = call i8* @nish_str_new(i8* %71, i64 %69)
  %73 = call i8* @nish_str_concat(i8* %55, i8* %72)
  %74 = call i8* @nish_str_concat(i8* %73, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %75 = load i8*, i8** %diagnostic.addr, align 8
  %76 = bitcast i8* %75 to i64*
  %77 = load i64, i64* %76, align 8
  %78 = load i8*, i8** %diagnostic.addr, align 8
  %79 = bitcast i8* %78 to i64*
  %80 = load i64, i64* %79, align 8
  %81 = trunc i64 %80 to i32
  %82 = sub nsw i32 %81, 1
  %83 = sext i32 %82 to i64
  %84 = call i64 @llvm.smin.i64(i64 %83, i64 %77)
  %85 = call i64 @llvm.smax.i64(i64 %84, i64 0)
  %86 = call i64 @llvm.smin.i64(i64 0, i64 %85)
  %87 = call i64 @llvm.smax.i64(i64 0, i64 %85)
  %88 = sub i64 %87, %86
  %89 = getelementptr inbounds i8, i8* %75, i64 8
  %90 = getelementptr inbounds i8, i8* %89, i64 %86
  %91 = call i8* @nish_str_new(i8* %90, i64 %88)
  %92 = call i8* @nish_str_concat(i8* %74, i8* %91)
  call void @nish_print(i8* %92)
  %93 = call i8* @nish_alloc_struct(i64 24)
  %94 = bitcast i8* %93 to %struct.nish_array*
  %95 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 0
  store i64 3, i64* %95, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 1
  store i64 3, i64* %96, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %97 = call i8* @nish_alloc_struct(i64 24)
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %94, i64 0, i32 2
  store i8* %97, i8** %98, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %99 = bitcast i8* %97 to i8**
  %100 = getelementptr inbounds i8*, i8** %99, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %100, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %101 = getelementptr inbounds i8*, i8** %99, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %101, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %102 = getelementptr inbounds i8*, i8** %99, i64 2
  store i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8** %102, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %103 = load i8*, i8** %out.addr, align 8
  %104 = load i8*, i8** %err.addr, align 8
  %105 = call i32 @nish_spawn_to(%struct.nish_array* %94, i8* %103, i8* %104)
  %106 = load i8*, i8** %out.addr, align 8
  %107 = call i32 @nish_read_file(i8* %106, i8** %read.out.2)
  %108 = load i8*, i8** %read.out.2, align 8
  %109 = call i8* @nish_alloc_struct(i64 24)
  %110 = bitcast i8* %109 to %struct.nish_result.str.i32*
  %111 = icmp eq i32 %107, 0
  %112 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %110, i32 0, i32 0
  store i1 %111, i1* %112, align 1
  %113 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %110, i32 0, i32 1
  store i8* %108, i8** %113, align 8
  %114 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %110, i32 0, i32 2
  store i32 %107, i32* %114, align 4
  store %struct.nish_result.str.i32* %110, %struct.nish_result.str.i32** %againRead.addr, align 8
  %115 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %116 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %115, i32 0, i32 0
  %117 = load i1, i1* %116, align 1
  %118 = xor i1 %117, true
  br i1 %118, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_print(i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*))
  ret i32 1

if.end.1:
  %119 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %120 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %119, i32 0, i32 1
  %121 = load i8*, i8** %120, align 8
  store i8* %121, i8** %again.addr, align 8
  %122 = load i8*, i8** %again.addr, align 8
  %123 = bitcast i8* %122 to i64*
  %124 = load i64, i64* %123, align 8
  %125 = load i8*, i8** %again.addr, align 8
  %126 = bitcast i8* %125 to i64*
  %127 = load i64, i64* %126, align 8
  %128 = trunc i64 %127 to i32
  %129 = sub nsw i32 %128, 1
  %130 = sext i32 %129 to i64
  %131 = call i64 @llvm.smin.i64(i64 %130, i64 %124)
  %132 = call i64 @llvm.smax.i64(i64 %131, i64 0)
  %133 = call i64 @llvm.smin.i64(i64 0, i64 %132)
  %134 = call i64 @llvm.smax.i64(i64 0, i64 %132)
  %135 = sub i64 %134, %133
  %136 = getelementptr inbounds i8, i8* %122, i64 8
  %137 = getelementptr inbounds i8, i8* %136, i64 %133
  %138 = call i8* @nish_str_new(i8* %137, i64 %135)
  %139 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %138)
  call void @nish_print(i8* %139)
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
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
!11 = !{!9, !7, i64 8}
!12 = !{!9, !8, i64 16}
!13 = !{!"element ptr", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
