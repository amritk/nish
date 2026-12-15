%struct.nish_result.void.i32 = type { i1, i32 }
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
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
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
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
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
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  store i8* bitcast ({ i64, [18 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %6 = load i8*, i8** %dir.addr, align 8
  %7 = call i32 @nish_mkdir_status(i8* %6)
  %8 = icmp eq i32 %7, 0
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %8, i1* %9, align 1
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %7, i32* %10, align 4
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %12 = load i1, i1* %11, align 1
  %13 = load i8*, i8** %dir.addr, align 8
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*))
  store i8* %14, i8** %out.addr, align 8
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  store i8* %16, i8** %err.addr, align 8
  %17 = call i8* @nish_alloc_struct(i64 24)
  %18 = bitcast i8* %17 to %struct.nish_array*
  %19 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 0
  store i64 3, i64* %19, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %20 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 1
  store i64 3, i64* %20, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %21 = call i8* @nish_alloc_struct(i64 24)
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %18, i64 0, i32 2
  store i8* %21, i8** %22, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %23 = bitcast i8* %21 to i8**
  %24 = getelementptr inbounds i8*, i8** %23, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %24, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %25 = getelementptr inbounds i8*, i8** %23, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %25, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %26 = getelementptr inbounds i8*, i8** %23, i64 2
  store i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = load i8*, i8** %out.addr, align 8
  %28 = load i8*, i8** %err.addr, align 8
  %29 = call i32 @nish_spawn_to(%struct.nish_array* %18, i8* %27, i8* %28)
  store i32 %29, i32* %status.addr, align 4
  %30 = load i8*, i8** %out.addr, align 8
  %31 = call i32 @nish_read_file(i8* %30, i8** %read.out)
  %32 = load i8*, i8** %read.out, align 8
  %33 = call i8* @nish_alloc_struct(i64 24)
  %34 = bitcast i8* %33 to %struct.nish_result.str.i32*
  %35 = icmp eq i32 %31, 0
  %36 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 0
  store i1 %35, i1* %36, align 1
  %37 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 1
  store i8* %32, i8** %37, align 8
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %34, i32 0, i32 2
  store i32 %31, i32* %38, align 4
  store %struct.nish_result.str.i32* %34, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %39 = load i8*, i8** %err.addr, align 8
  %40 = call i32 @nish_read_file(i8* %39, i8** %read.out.1)
  %41 = load i8*, i8** %read.out.1, align 8
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_result.str.i32*
  %44 = icmp eq i32 %40, 0
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 0
  store i1 %44, i1* %45, align 1
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 1
  store i8* %41, i8** %46, align 8
  %47 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 2
  store i32 %40, i32* %47, align 4
  store %struct.nish_result.str.i32* %43, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %48 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %48, i32 0, i32 0
  %50 = load i1, i1* %49, align 1
  %51 = xor i1 %50, true
  br i1 %51, label %lor.end, label %lor.rhs

lor.rhs:
  %52 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %53 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %52, i32 0, i32 0
  %54 = load i1, i1* %53, align 1
  %55 = xor i1 %54, true
  br label %lor.end

lor.end:
  %56 = phi i1 [ true, %entry ], [ %55, %lor.rhs ]
  br i1 %56, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*))
  ret i32 1

if.end:
  %57 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %58 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %57, i32 0, i32 1
  %59 = load i8*, i8** %58, align 8
  store i8* %59, i8** %captured.addr, align 8
  %60 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %61 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %60, i32 0, i32 1
  %62 = load i8*, i8** %61, align 8
  store i8* %62, i8** %diagnostic.addr, align 8
  %63 = load i32, i32* %status.addr, align 4
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* %64, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %66 = load i8*, i8** %captured.addr, align 8
  %67 = bitcast i8* %66 to i64*
  %68 = load i64, i64* %67, align 8
  %69 = load i8*, i8** %captured.addr, align 8
  %70 = bitcast i8* %69 to i64*
  %71 = load i64, i64* %70, align 8
  %72 = trunc i64 %71 to i32
  %73 = sub nsw i32 %72, 1
  %74 = sext i32 %73 to i64
  %75 = call i64 @llvm.smin.i64(i64 %74, i64 %68)
  %76 = call i64 @llvm.smax.i64(i64 %75, i64 0)
  %77 = call i64 @llvm.smin.i64(i64 0, i64 %76)
  %78 = call i64 @llvm.smax.i64(i64 0, i64 %76)
  %79 = sub i64 %78, %77
  %80 = getelementptr inbounds i8, i8* %66, i64 8
  %81 = getelementptr inbounds i8, i8* %80, i64 %77
  %82 = call i8* @nish_str_new(i8* %81, i64 %79)
  %83 = call i8* @nish_str_concat(i8* %65, i8* %82)
  %84 = call i8* @nish_str_concat(i8* %83, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %85 = load i8*, i8** %diagnostic.addr, align 8
  %86 = bitcast i8* %85 to i64*
  %87 = load i64, i64* %86, align 8
  %88 = load i8*, i8** %diagnostic.addr, align 8
  %89 = bitcast i8* %88 to i64*
  %90 = load i64, i64* %89, align 8
  %91 = trunc i64 %90 to i32
  %92 = sub nsw i32 %91, 1
  %93 = sext i32 %92 to i64
  %94 = call i64 @llvm.smin.i64(i64 %93, i64 %87)
  %95 = call i64 @llvm.smax.i64(i64 %94, i64 0)
  %96 = call i64 @llvm.smin.i64(i64 0, i64 %95)
  %97 = call i64 @llvm.smax.i64(i64 0, i64 %95)
  %98 = sub i64 %97, %96
  %99 = getelementptr inbounds i8, i8* %85, i64 8
  %100 = getelementptr inbounds i8, i8* %99, i64 %96
  %101 = call i8* @nish_str_new(i8* %100, i64 %98)
  %102 = call i8* @nish_str_concat(i8* %84, i8* %101)
  call void @nish_print(i8* %102)
  %103 = call i8* @nish_alloc_struct(i64 24)
  %104 = bitcast i8* %103 to %struct.nish_array*
  %105 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 0
  store i64 3, i64* %105, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %106 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 1
  store i64 3, i64* %106, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %107 = call i8* @nish_alloc_struct(i64 24)
  %108 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %104, i64 0, i32 2
  store i8* %107, i8** %108, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %109 = bitcast i8* %107 to i8**
  %110 = getelementptr inbounds i8*, i8** %109, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %110, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %111 = getelementptr inbounds i8*, i8** %109, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %111, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %112 = getelementptr inbounds i8*, i8** %109, i64 2
  store i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8** %112, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %113 = load i8*, i8** %out.addr, align 8
  %114 = load i8*, i8** %err.addr, align 8
  %115 = call i32 @nish_spawn_to(%struct.nish_array* %104, i8* %113, i8* %114)
  %116 = load i8*, i8** %out.addr, align 8
  %117 = call i32 @nish_read_file(i8* %116, i8** %read.out.2)
  %118 = load i8*, i8** %read.out.2, align 8
  %119 = call i8* @nish_alloc_struct(i64 24)
  %120 = bitcast i8* %119 to %struct.nish_result.str.i32*
  %121 = icmp eq i32 %117, 0
  %122 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %120, i32 0, i32 0
  store i1 %121, i1* %122, align 1
  %123 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %120, i32 0, i32 1
  store i8* %118, i8** %123, align 8
  %124 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %120, i32 0, i32 2
  store i32 %117, i32* %124, align 4
  store %struct.nish_result.str.i32* %120, %struct.nish_result.str.i32** %againRead.addr, align 8
  %125 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %126 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %125, i32 0, i32 0
  %127 = load i1, i1* %126, align 1
  %128 = xor i1 %127, true
  br i1 %128, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_print(i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*))
  ret i32 1

if.end.1:
  %129 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %130 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %129, i32 0, i32 1
  %131 = load i8*, i8** %130, align 8
  store i8* %131, i8** %again.addr, align 8
  %132 = load i8*, i8** %again.addr, align 8
  %133 = bitcast i8* %132 to i64*
  %134 = load i64, i64* %133, align 8
  %135 = load i8*, i8** %again.addr, align 8
  %136 = bitcast i8* %135 to i64*
  %137 = load i64, i64* %136, align 8
  %138 = trunc i64 %137 to i32
  %139 = sub nsw i32 %138, 1
  %140 = sext i32 %139 to i64
  %141 = call i64 @llvm.smin.i64(i64 %140, i64 %134)
  %142 = call i64 @llvm.smax.i64(i64 %141, i64 0)
  %143 = call i64 @llvm.smin.i64(i64 0, i64 %142)
  %144 = call i64 @llvm.smax.i64(i64 0, i64 %142)
  %145 = sub i64 %144, %143
  %146 = getelementptr inbounds i8, i8* %132, i64 8
  %147 = getelementptr inbounds i8, i8* %146, i64 %143
  %148 = call i8* @nish_str_new(i8* %147, i64 %145)
  %149 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %148)
  call void @nish_print(i8* %149)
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
