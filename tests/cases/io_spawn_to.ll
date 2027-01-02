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

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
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
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  store i8* bitcast ({ i64, [18 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %7 = load i8*, i8** %dir.addr, align 8
  %8 = call i32 @nish_mkdir_status(i8* %7)
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = call i1 @llvm.expect.i1(i1 %13, i1 true)
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [9 x i8] }* @.str.2 to i8*))
  store i8* %16, i8** %out.addr, align 8
  %17 = load i8*, i8** %dir.addr, align 8
  %18 = call i8* @nish_str_concat(i8* %17, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  store i8* %18, i8** %err.addr, align 8
  %19 = call i8* @nish_alloc_struct(i64 24)
  %20 = bitcast i8* %19 to %struct.nish_array*
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 0
  store i64 3, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 1
  store i64 3, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = call i8* @nish_alloc_struct(i64 24)
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %20, i64 0, i32 2
  store i8* %23, i8** %24, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %25 = bitcast i8* %23 to i8**
  %26 = getelementptr inbounds i8*, i8** %25, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %26, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %27 = getelementptr inbounds i8*, i8** %25, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %27, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %28 = getelementptr inbounds i8*, i8** %25, i64 2
  store i8* bitcast ({ i64, [43 x i8] }* @.str.6 to i8*), i8** %28, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %29 = load i8*, i8** %out.addr, align 8
  %30 = load i8*, i8** %err.addr, align 8
  %31 = call i32 @nish_spawn_to(%struct.nish_array* %20, i8* %29, i8* %30)
  store i32 %31, i32* %status.addr, align 4
  %32 = load i8*, i8** %out.addr, align 8
  %33 = call i32 @nish_read_file(i8* %32, i8** %read.out)
  %34 = load i8*, i8** %read.out, align 8
  %35 = call i8* @nish_alloc_struct(i64 24)
  %36 = bitcast i8* %35 to %struct.nish_result.str.i32*
  %37 = icmp eq i32 %33, 0
  %38 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 0
  store i1 %37, i1* %38, align 1
  %39 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 1
  store i8* %34, i8** %39, align 8
  %40 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %36, i32 0, i32 2
  store i32 %33, i32* %40, align 4
  store %struct.nish_result.str.i32* %36, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %41 = load i8*, i8** %err.addr, align 8
  %42 = call i32 @nish_read_file(i8* %41, i8** %read.out.1)
  %43 = load i8*, i8** %read.out.1, align 8
  %44 = call i8* @nish_alloc_struct(i64 24)
  %45 = bitcast i8* %44 to %struct.nish_result.str.i32*
  %46 = icmp eq i32 %42, 0
  %47 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 0
  store i1 %46, i1* %47, align 1
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 1
  store i8* %43, i8** %48, align 8
  %49 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %45, i32 0, i32 2
  store i32 %42, i32* %49, align 4
  store %struct.nish_result.str.i32* %45, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %50 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %51 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %50, i32 0, i32 0
  %52 = load i1, i1* %51, align 1
  %53 = xor i1 %52, true
  %54 = call i1 @llvm.expect.i1(i1 %53, i1 false)
  br i1 %54, label %lor.end, label %lor.rhs

lor.rhs:
  %55 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %56 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %55, i32 0, i32 0
  %57 = load i1, i1* %56, align 1
  %58 = xor i1 %57, true
  %59 = call i1 @llvm.expect.i1(i1 %58, i1 false)
  br label %lor.end

lor.end:
  %60 = phi i1 [ true, %entry ], [ %59, %lor.rhs ]
  br i1 %60, label %if.then, label %if.end

if.then:
  call void @nish_print(i8* bitcast ({ i64, [17 x i8] }* @.str.7 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %61 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %capturedRead.addr, align 8
  %62 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %61, i32 0, i32 1
  %63 = load i8*, i8** %62, align 8
  store i8* %63, i8** %captured.addr, align 8
  %64 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %diagnosticRead.addr, align 8
  %65 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %64, i32 0, i32 1
  %66 = load i8*, i8** %65, align 8
  store i8* %66, i8** %diagnostic.addr, align 8
  %67 = load i32, i32* %status.addr, align 4
  %68 = call i8* @nish_str_from_i32(i32 %67)
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [3 x i8] }* @.str.8 to i8*))
  %70 = load i8*, i8** %captured.addr, align 8
  %71 = bitcast i8* %70 to i64*
  %72 = load i64, i64* %71, align 8
  %73 = load i8*, i8** %captured.addr, align 8
  %74 = bitcast i8* %73 to i64*
  %75 = load i64, i64* %74, align 8
  %76 = trunc i64 %75 to i32
  %77 = sub nsw i32 %76, 1
  %78 = sext i32 %77 to i64
  %79 = call i64 @llvm.smin.i64(i64 %78, i64 %72)
  %80 = call i64 @llvm.smax.i64(i64 %79, i64 0)
  %81 = call i64 @llvm.smin.i64(i64 0, i64 %80)
  %82 = call i64 @llvm.smax.i64(i64 0, i64 %80)
  %83 = sub i64 %82, %81
  %84 = getelementptr inbounds i8, i8* %70, i64 8
  %85 = getelementptr inbounds i8, i8* %84, i64 %81
  %86 = call i8* @nish_str_new(i8* %85, i64 %83)
  %87 = call i8* @nish_str_concat(i8* %69, i8* %86)
  %88 = call i8* @nish_str_concat(i8* %87, i8* bitcast ({ i64, [4 x i8] }* @.str.9 to i8*))
  %89 = load i8*, i8** %diagnostic.addr, align 8
  %90 = bitcast i8* %89 to i64*
  %91 = load i64, i64* %90, align 8
  %92 = load i8*, i8** %diagnostic.addr, align 8
  %93 = bitcast i8* %92 to i64*
  %94 = load i64, i64* %93, align 8
  %95 = trunc i64 %94 to i32
  %96 = sub nsw i32 %95, 1
  %97 = sext i32 %96 to i64
  %98 = call i64 @llvm.smin.i64(i64 %97, i64 %91)
  %99 = call i64 @llvm.smax.i64(i64 %98, i64 0)
  %100 = call i64 @llvm.smin.i64(i64 0, i64 %99)
  %101 = call i64 @llvm.smax.i64(i64 0, i64 %99)
  %102 = sub i64 %101, %100
  %103 = getelementptr inbounds i8, i8* %89, i64 8
  %104 = getelementptr inbounds i8, i8* %103, i64 %100
  %105 = call i8* @nish_str_new(i8* %104, i64 %102)
  %106 = call i8* @nish_str_concat(i8* %88, i8* %105)
  call void @nish_print(i8* %106)
  %107 = call i8* @nish_alloc_struct(i64 24)
  %108 = bitcast i8* %107 to %struct.nish_array*
  %109 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 0
  store i64 3, i64* %109, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %110 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 1
  store i64 3, i64* %110, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %111 = call i8* @nish_alloc_struct(i64 24)
  %112 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %108, i64 0, i32 2
  store i8* %111, i8** %112, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %113 = bitcast i8* %111 to i8**
  %114 = getelementptr inbounds i8*, i8** %113, i64 0
  store i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*), i8** %114, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %115 = getelementptr inbounds i8*, i8** %113, i64 1
  store i8* bitcast ({ i64, [3 x i8] }* @.str.5 to i8*), i8** %115, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %116 = getelementptr inbounds i8*, i8** %113, i64 2
  store i8* bitcast ({ i64, [12 x i8] }* @.str.10 to i8*), i8** %116, align 8, !alias.scope !4, !noalias !3, !tbaa !14
  %117 = load i8*, i8** %out.addr, align 8
  %118 = load i8*, i8** %err.addr, align 8
  %119 = call i32 @nish_spawn_to(%struct.nish_array* %108, i8* %117, i8* %118)
  %120 = load i8*, i8** %out.addr, align 8
  %121 = call i32 @nish_read_file(i8* %120, i8** %read.out.2)
  %122 = load i8*, i8** %read.out.2, align 8
  %123 = call i8* @nish_alloc_struct(i64 24)
  %124 = bitcast i8* %123 to %struct.nish_result.str.i32*
  %125 = icmp eq i32 %121, 0
  %126 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %124, i32 0, i32 0
  store i1 %125, i1* %126, align 1
  %127 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %124, i32 0, i32 1
  store i8* %122, i8** %127, align 8
  %128 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %124, i32 0, i32 2
  store i32 %121, i32* %128, align 4
  store %struct.nish_result.str.i32* %124, %struct.nish_result.str.i32** %againRead.addr, align 8
  %129 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %130 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %129, i32 0, i32 0
  %131 = load i1, i1* %130, align 1
  %132 = xor i1 %131, true
  %133 = call i1 @llvm.expect.i1(i1 %132, i1 false)
  br i1 %133, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_print(i8* bitcast ({ i64, [23 x i8] }* @.str.11 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %134 = load %struct.nish_result.str.i32*, %struct.nish_result.str.i32** %againRead.addr, align 8
  %135 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %134, i32 0, i32 1
  %136 = load i8*, i8** %135, align 8
  store i8* %136, i8** %again.addr, align 8
  %137 = load i8*, i8** %again.addr, align 8
  %138 = bitcast i8* %137 to i64*
  %139 = load i64, i64* %138, align 8
  %140 = load i8*, i8** %again.addr, align 8
  %141 = bitcast i8* %140 to i64*
  %142 = load i64, i64* %141, align 8
  %143 = trunc i64 %142 to i32
  %144 = sub nsw i32 %143, 1
  %145 = sext i32 %144 to i64
  %146 = call i64 @llvm.smin.i64(i64 %145, i64 %139)
  %147 = call i64 @llvm.smax.i64(i64 %146, i64 0)
  %148 = call i64 @llvm.smin.i64(i64 0, i64 %147)
  %149 = call i64 @llvm.smax.i64(i64 0, i64 %147)
  %150 = sub i64 %149, %148
  %151 = getelementptr inbounds i8, i8* %137, i64 8
  %152 = getelementptr inbounds i8, i8* %151, i64 %148
  %153 = call i8* @nish_str_new(i8* %152, i64 %150)
  %154 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.12 to i8*), i8* %153)
  call void @nish_print(i8* %154)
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
