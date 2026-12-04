%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"build/io_readdir\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"/sub\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/b.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"/a.txt\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"/.hidden\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"h\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"unreadable\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c",\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"sub unreadable\00" }, align 8
@.str.13 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"empty: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_mkdir(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias align 8 %struct.nish_array* @nish_readdir(i8* noundef nonnull readonly align 8 nocapture) #2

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
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %entries.addr = alloca %struct.nish_array*, align 8
  %join.total = alloca i64, align 8
  %join.at = alloca i64, align 8
  %join.p = alloca i8*, align 8
  %empty.addr = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call zeroext i1 @nish_mkdir(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  store i8* bitcast ({ i64, [17 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
  %1 = load i8*, i8** %dir.addr, align 8
  %2 = call zeroext i1 @nish_mkdir(i8* %1)
  %3 = load i8*, i8** %dir.addr, align 8
  %4 = call i8* @nish_str_concat(i8* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %5 = call zeroext i1 @nish_mkdir(i8* %4)
  %6 = load i8*, i8** %dir.addr, align 8
  %7 = call i8* @nish_str_concat(i8* %6, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*))
  %8 = call i32 @nish_write_file(i8* %7, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %9 = icmp eq i32 %8, 0
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %9, i1* %10, align 1
  %11 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %8, i32* %11, align 4
  %12 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %13 = load i1, i1* %12, align 1
  %14 = xor i1 %13, true
  br i1 %14, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %15 = load i8*, i8** %dir.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [7 x i8] }* @.str.5 to i8*))
  %17 = call i32 @nish_write_file(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %18 = icmp eq i32 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %17, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %24 = load i8*, i8** %dir.addr, align 8
  %25 = call i8* @nish_str_concat(i8* %24, i8* bitcast ({ i64, [9 x i8] }* @.str.7 to i8*))
  %26 = call i32 @nish_write_file(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*))
  %27 = icmp eq i32 %26, 0
  %28 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %27, i1* %28, align 1
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %26, i32* %29, align 4
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %31 = load i1, i1* %30, align 1
  %32 = xor i1 %31, true
  br i1 %32, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.2:
  %33 = load i8*, i8** %dir.addr, align 8
  %34 = call %struct.nish_array* @nish_readdir(i8* %33)
  store %struct.nish_array* %34, %struct.nish_array** %entries.addr, align 8
  %35 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %36 = icmp eq %struct.nish_array* %35, null
  br i1 %36, label %if.then.3, label %if.end.3

if.then.3:
  call void @nish_print(i8* bitcast ({ i64, [11 x i8] }* @.str.9 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.3:
  %37 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %38 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %37, i64 0, i32 0
  %39 = load i64, i64* %38, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %40 = trunc i64 %39 to i32
  %41 = call i8* @nish_str_from_i32(i32 %40)
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [3 x i8] }* @.str.10 to i8*))
  %43 = load %struct.nish_array*, %struct.nish_array** %entries.addr, align 8
  %44 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 0
  %45 = load i64, i64* %44, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %46 = bitcast i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*) to i64*
  %47 = load i64, i64* %46, align 8
  %48 = sub i64 %45, 1
  %49 = mul i64 %47, %48
  %50 = icmp eq i64 %45, 0
  %51 = select i1 %50, i64 0, i64 %49
  store i64 %51, i64* %join.total, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.sum

join.sum:
  %52 = load i64, i64* %join.at, align 8
  %53 = icmp ult i64 %52, %45
  br i1 %53, label %join.sum.body, label %join.copy

join.sum.body:
  %54 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %55 = load i8*, i8** %54, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %56 = bitcast i8* %55 to i8**
  %57 = getelementptr inbounds i8*, i8** %56, i64 %52
  %58 = load i8*, i8** %57, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %59 = load i64, i64* %join.total, align 8
  %60 = bitcast i8* %58 to i64*
  %61 = load i64, i64* %60, align 8
  %62 = add i64 %59, %61
  store i64 %62, i64* %join.total, align 8
  %63 = add i64 %52, 1
  store i64 %63, i64* %join.at, align 8
  br label %join.sum

join.copy:
  %64 = load i64, i64* %join.total, align 8
  %65 = icmp ugt i64 %64, 2147483647
  %66 = add i64 %64, 9
  %67 = select i1 %65, i64 4611686018427387904, i64 %66
  %68 = call i8* @nish_alloc_struct(i64 %67)
  %69 = bitcast i8* %68 to i64*
  store i64 %64, i64* %69, align 8
  %70 = getelementptr inbounds i8, i8* %68, i64 8
  store i8* %70, i8** %join.p, align 8
  store i64 0, i64* %join.at, align 8
  br label %join.copy.body

join.copy.body:
  %71 = load i64, i64* %join.at, align 8
  %72 = icmp ult i64 %71, %45
  br i1 %72, label %join.part, label %join.end

join.part:
  %73 = load i8*, i8** %join.p, align 8
  %74 = icmp eq i64 %71, 0
  %75 = select i1 %74, i64 0, i64 %47
  %76 = getelementptr inbounds i8, i8* bitcast ({ i64, [2 x i8] }* @.str.11 to i8*), i64 8
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %73, i8* %76, i64 %75, i1 false)
  %77 = getelementptr inbounds i8, i8* %73, i64 %75
  %78 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %43, i64 0, i32 2
  %79 = load i8*, i8** %78, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %80 = bitcast i8* %79 to i8**
  %81 = getelementptr inbounds i8*, i8** %80, i64 %71
  %82 = load i8*, i8** %81, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  %83 = bitcast i8* %82 to i64*
  %84 = load i64, i64* %83, align 8
  %85 = getelementptr inbounds i8, i8* %82, i64 8
  %86 = icmp eq i64 %84, 1
  br i1 %86, label %join.byte, label %join.bulk

join.byte:
  %87 = load i8, i8* %85, align 1
  store i8 %87, i8* %77, align 1
  br label %join.next

join.bulk:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %77, i8* %85, i64 %84, i1 false)
  br label %join.next

join.next:
  %88 = getelementptr inbounds i8, i8* %77, i64 %84
  store i8* %88, i8** %join.p, align 8
  %89 = add i64 %71, 1
  store i64 %89, i64* %join.at, align 8
  br label %join.copy.body

join.end:
  %90 = load i8*, i8** %join.p, align 8
  store i8 0, i8* %90, align 1
  %91 = call i8* @nish_str_concat(i8* %42, i8* %68)
  call void @nish_print(i8* %91)
  %92 = load i8*, i8** %dir.addr, align 8
  %93 = call i8* @nish_str_concat(i8* %92, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %94 = call %struct.nish_array* @nish_readdir(i8* %93)
  store %struct.nish_array* %94, %struct.nish_array** %empty.addr, align 8
  %95 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %96 = icmp eq %struct.nish_array* %95, null
  br i1 %96, label %if.then.4, label %if.end.4

if.then.4:
  call void @nish_print(i8* bitcast ({ i64, [15 x i8] }* @.str.12 to i8*))
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.4:
  %97 = load %struct.nish_array*, %struct.nish_array** %empty.addr, align 8
  %98 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %97, i64 0, i32 0
  %99 = load i64, i64* %98, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %100 = trunc i64 %99 to i32
  %101 = call i8* @nish_str_from_i32(i32 %100)
  %102 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.13 to i8*), i8* %101)
  call void @nish_print(i8* %102)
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

!llvm.module.flags = !{!14, !15, !16, !17, !18}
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
!14 = !{i32 8, !"cf-protection-branch", i32 1}
!15 = !{i32 8, !"cf-protection-return", i32 1}
!16 = !{i32 8, !"branch-target-enforcement", i32 1}
!17 = !{i32 8, !"sign-return-address", i32 1}
!18 = !{i32 4, !"probe-stack", !"inline-asm"}
