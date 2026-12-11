%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_read_at_eof.bin\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fileOpen \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"at the end: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"past the end: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"across the end: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", bytes \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"len 0: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #1
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic_index(i64 noundef, i64 noundef) #2
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #2

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [5 x i8], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [8 x i8], align 8
  %end.addr = alloca i64, align 8
  %near.addr = alloca i64, align 8
  %tail.addr = alloca i32, align 4
  %start.addr = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [32 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 5, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 5, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [5 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 1, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 2, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 3, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %8 = getelementptr inbounds i8, i8* %4, i64 3
  store i8 4, i8* %8, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %9 = getelementptr inbounds i8, i8* %4, i64 4
  store i8 5, i8* %9, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %10 = load i8*, i8** %path.addr, align 8
  %11 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %12 = call i32 @nish_write_file_bytes(i8* %10, %struct.nish_array* %11)
  %13 = icmp slt i32 %12, 0
  %14 = sub i32 0, %12
  %15 = select i1 %13, i32 %14, i32 0
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  br i1 %21, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %22 = load i8*, i8** %path.addr, align 8
  %23 = call i32 @nish_file_open(i8* %22)
  store i32 %23, i32* %fd.addr, align 4
  %24 = load i32, i32* %fd.addr, align 4
  %25 = icmp slt i32 %24, 0
  br i1 %25, label %if.then.1, label %if.end.1

if.then.1:
  %26 = load i32, i32* %fd.addr, align 4
  %27 = call i8* @nish_str_from_i32(i32 %26)
  %28 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8* %27)
  call void @nish_print(i8* %28)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 8, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 8, i64* %30, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %31 = bitcast [8 x i8]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %31, i8 0, i64 8, i1 false), !alias.scope !4, !noalias !3
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %31, i8** %32, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %buf.addr, align 8
  store i64 5, i64* %end.addr, align 8
  %33 = load i32, i32* %fd.addr, align 4
  %34 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %35 = load i64, i64* %end.addr, align 8
  %36 = call i32 @nish_file_read_at(i32 %33, %struct.nish_array* %34, i64 0, i64 8, i64 %35)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.2 to i8*), i8* %37)
  call void @nish_print(i8* %38)
  %39 = load i32, i32* %fd.addr, align 4
  %40 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %41 = load i64, i64* %end.addr, align 8
  %42 = sext i32 1000 to i64
  %43 = add nsw i64 %41, %42
  %44 = add i64 0, 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %40, i64 0, i32 0
  %46 = load i64, i64* %45, align 8
  %47 = icmp ule i64 0, %44
  %48 = icmp ule i64 %44, %46
  %49 = and i1 %47, %48
  br i1 %49, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %44, i64 %46)
  unreachable

net.ok:
  %50 = call i32 @nish_file_read_at(i32 %39, %struct.nish_array* %40, i64 0, i64 8, i64 %43)
  %51 = call i8* @nish_str_from_i32(i32 %50)
  %52 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.3 to i8*), i8* %51)
  call void @nish_print(i8* %52)
  store i64 3, i64* %near.addr, align 8
  %53 = load i32, i32* %fd.addr, align 4
  %54 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %55 = load i64, i64* %near.addr, align 8
  %56 = add i64 2, 6
  %57 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %54, i64 0, i32 0
  %58 = load i64, i64* %57, align 8
  %59 = icmp ule i64 2, %56
  %60 = icmp ule i64 %56, %58
  %61 = and i1 %59, %60
  br i1 %61, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 2, i64 %56, i64 %58)
  unreachable

net.ok.1:
  %62 = call i32 @nish_file_read_at(i32 %53, %struct.nish_array* %54, i64 2, i64 6, i64 %55)
  store i32 %62, i32* %tail.addr, align 4
  %63 = load i32, i32* %tail.addr, align 4
  %64 = call i8* @nish_str_from_i32(i32 %63)
  %65 = call i8* @nish_str_concat(i8* bitcast ({ i64, [17 x i8] }* @.str.4 to i8*), i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*))
  %67 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %68 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 0
  %69 = load i64, i64* %68, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %70 = icmp ult i64 2, %69
  br i1 %70, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 2, i64 %69)
  unreachable

bounds.ok:
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %67, i64 0, i32 2
  %72 = load i8*, i8** %71, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %73 = bitcast i8* %72 to i8*
  %74 = getelementptr inbounds i8, i8* %73, i64 2
  %75 = load i8, i8* %74, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %76 = zext i8 %75 to i64
  %77 = call i8* @nish_str_from_u64(i64 %76)
  %78 = call i8* @nish_str_concat(i8* %66, i8* %77)
  %79 = call i8* @nish_str_concat(i8* %78, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %80 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %81 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 0
  %82 = load i64, i64* %81, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %83 = icmp ult i64 3, %82
  br i1 %83, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 3, i64 %82)
  unreachable

bounds.ok.1:
  %84 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %80, i64 0, i32 2
  %85 = load i8*, i8** %84, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %86 = bitcast i8* %85 to i8*
  %87 = getelementptr inbounds i8, i8* %86, i64 3
  %88 = load i8, i8* %87, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %89 = zext i8 %88 to i64
  %90 = call i8* @nish_str_from_u64(i64 %89)
  %91 = call i8* @nish_str_concat(i8* %79, i8* %90)
  call void @nish_print(i8* %91)
  store i64 0, i64* %start.addr, align 8
  %92 = load i32, i32* %fd.addr, align 4
  %93 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %94 = load i64, i64* %start.addr, align 8
  %95 = call i32 @nish_file_read_at(i32 %92, %struct.nish_array* %93, i64 0, i64 0, i64 %94)
  %96 = call i8* @nish_str_from_i32(i32 %95)
  %97 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.7 to i8*), i8* %96)
  call void @nish_print(i8* %97)
  %98 = load i32, i32* %fd.addr, align 4
  %99 = call i32 @nish_file_close(i32 %98)
  %100 = call i8* @nish_str_from_i32(i32 %99)
  %101 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.8 to i8*), i8* %100)
  call void @nish_print(i8* %101)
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
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind noreturn cold "probe-stack"="inline-asm" }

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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
