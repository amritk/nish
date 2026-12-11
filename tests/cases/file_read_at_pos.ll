%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }

@.str.0 = private unnamed_addr constant { i64, [32 x i8] } { i64 31, [32 x i8] c"build/test/file_read_at_pos.bin\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"fileOpen \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"negative pos: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"pos + len past 2^63 - 1: \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"in range: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"closed: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"read after close: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"size after close: \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"closed again: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"read on -1: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"size of -1: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"close -1: \00" }, align 8

declare void @llvm.memset.p0i8.i64(i8* nocapture writeonly, i8, i64, i1 immarg)
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i64(i64 noundef) #1
declare noundef i32 @nish_write_file_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array* noundef nonnull align 8 nocapture readonly) #0
declare noundef i32 @nish_file_open(i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_file_read_at(i32 noundef, %struct.nish_array* noundef nonnull align 8 nocapture, i64 noundef, i64 noundef, i64 noundef) #0
declare noundef i64 @nish_file_size(i32 noundef) #0
declare noundef i32 @nish_file_close(i32 noundef) #0
declare void @nish_panic_slice(i64 noundef, i64 noundef, i64 noundef) #2
declare extern_weak void @nish_panic_overflow(i32 noundef) #2
declare { i64, i1 } @llvm.ssub.with.overflow.i64(i64, i64) #3

define noundef i32 @nish_main() #0 {
entry:
  %path.addr = alloca i8*, align 8
  %bytes.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [3 x i8], align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %fd.addr = alloca i32, align 4
  %buf.addr = alloca %struct.nish_array*, align 8
  %arr.hdr.1 = alloca %struct.nish_array, align 8
  %arr.data.1 = alloca [4 x i8], align 8
  %negative.addr = alloca i64, align 8
  %top.addr = alloca i64, align 8
  %start.addr = alloca i64, align 8
  %bad.addr = alloca i32, align 4
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [32 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 3, i64* %0, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 3, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %2 = bitcast [3 x i8]* %arr.data to i8*
  %3 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %2, i8** %3, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %4 = bitcast i8* %2 to i8*
  %5 = getelementptr inbounds i8, i8* %4, i64 0
  store i8 9, i8* %5, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %6 = getelementptr inbounds i8, i8* %4, i64 1
  store i8 8, i8* %6, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %7 = getelementptr inbounds i8, i8* %4, i64 2
  store i8 7, i8* %7, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %bytes.addr, align 8
  %8 = load i8*, i8** %path.addr, align 8
  %9 = load %struct.nish_array*, %struct.nish_array** %bytes.addr, align 8
  %10 = call i32 @nish_write_file_bytes(i8* %8, %struct.nish_array* %9)
  %11 = icmp slt i32 %10, 0
  %12 = sub i32 0, %10
  %13 = select i1 %11, i32 %12, i32 0
  %14 = icmp eq i32 %13, 0
  %15 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %14, i1* %15, align 1
  %16 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %13, i32* %16, align 4
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %18 = load i1, i1* %17, align 1
  %19 = xor i1 %18, true
  br i1 %19, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %20 = load i8*, i8** %path.addr, align 8
  %21 = call i32 @nish_file_open(i8* %20)
  store i32 %21, i32* %fd.addr, align 4
  %22 = load i32, i32* %fd.addr, align 4
  %23 = icmp slt i32 %22, 0
  br i1 %23, label %if.then.1, label %if.end.1

if.then.1:
  %24 = load i32, i32* %fd.addr, align 4
  %25 = call i8* @nish_str_from_i32(i32 %24)
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.1 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 0
  store i64 4, i64* %27, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 1
  store i64 4, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast [4 x i8]* %arr.data.1 to i8*
  call void @llvm.memset.p0i8.i64(i8* align 8 %29, i8 0, i64 4, i1 false), !alias.scope !4, !noalias !3
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr.1, i64 0, i32 2
  store i8* %29, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  store %struct.nish_array* %arr.hdr.1, %struct.nish_array** %buf.addr, align 8
  store i64 -1, i64* %negative.addr, align 8
  %31 = load i32, i32* %fd.addr, align 4
  %32 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %33 = load i64, i64* %negative.addr, align 8
  %34 = call i32 @nish_file_read_at(i32 %31, %struct.nish_array* %32, i64 0, i64 4, i64 %33)
  %35 = call i8* @nish_str_from_i32(i32 %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.2 to i8*), i8* %35)
  call void @nish_print(i8* %36)
  %37 = sext i32 1 to i64
  %38 = shl i64 %37, 63
  %39 = xor i64 %38, -1
  %40 = sext i32 2 to i64
  %41 = call { i64, i1 } @llvm.ssub.with.overflow.i64(i64 %39, i64 %40)
  %42 = extractvalue { i64, i1 } %41, 0
  %43 = extractvalue { i64, i1 } %41, 1
  br i1 %43, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i64 %42, i64* %top.addr, align 8
  %44 = load i32, i32* %fd.addr, align 4
  %45 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %46 = load i64, i64* %top.addr, align 8
  %47 = add i64 0, 4
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %45, i64 0, i32 0
  %49 = load i64, i64* %48, align 8
  %50 = icmp ule i64 0, %47
  %51 = icmp ule i64 %47, %49
  %52 = and i1 %50, %51
  br i1 %52, label %net.ok, label %net.fail

net.fail:
  call void @nish_panic_slice(i64 0, i64 %47, i64 %49)
  unreachable

net.ok:
  %53 = call i32 @nish_file_read_at(i32 %44, %struct.nish_array* %45, i64 0, i64 4, i64 %46)
  %54 = call i8* @nish_str_from_i32(i32 %53)
  %55 = call i8* @nish_str_concat(i8* bitcast ({ i64, [26 x i8] }* @.str.3 to i8*), i8* %54)
  call void @nish_print(i8* %55)
  store i64 0, i64* %start.addr, align 8
  %56 = load i32, i32* %fd.addr, align 4
  %57 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %58 = load i64, i64* %start.addr, align 8
  %59 = add i64 0, 4
  %60 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %61 = load i64, i64* %60, align 8
  %62 = icmp ule i64 0, %59
  %63 = icmp ule i64 %59, %61
  %64 = and i1 %62, %63
  br i1 %64, label %net.ok.1, label %net.fail.1

net.fail.1:
  call void @nish_panic_slice(i64 0, i64 %59, i64 %61)
  unreachable

net.ok.1:
  %65 = call i32 @nish_file_read_at(i32 %56, %struct.nish_array* %57, i64 0, i64 4, i64 %58)
  %66 = call i8* @nish_str_from_i32(i32 %65)
  %67 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.4 to i8*), i8* %66)
  call void @nish_print(i8* %67)
  %68 = load i32, i32* %fd.addr, align 4
  %69 = call i32 @nish_file_close(i32 %68)
  %70 = call i8* @nish_str_from_i32(i32 %69)
  %71 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.5 to i8*), i8* %70)
  call void @nish_print(i8* %71)
  %72 = load i32, i32* %fd.addr, align 4
  %73 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %74 = load i64, i64* %start.addr, align 8
  %75 = add i64 0, 4
  %76 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %73, i64 0, i32 0
  %77 = load i64, i64* %76, align 8
  %78 = icmp ule i64 0, %75
  %79 = icmp ule i64 %75, %77
  %80 = and i1 %78, %79
  br i1 %80, label %net.ok.2, label %net.fail.2

net.fail.2:
  call void @nish_panic_slice(i64 0, i64 %75, i64 %77)
  unreachable

net.ok.2:
  %81 = call i32 @nish_file_read_at(i32 %72, %struct.nish_array* %73, i64 0, i64 4, i64 %74)
  %82 = call i8* @nish_str_from_i32(i32 %81)
  %83 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.6 to i8*), i8* %82)
  call void @nish_print(i8* %83)
  %84 = load i32, i32* %fd.addr, align 4
  %85 = call i64 @nish_file_size(i32 %84)
  %86 = call i8* @nish_str_from_i64(i64 %85)
  %87 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.7 to i8*), i8* %86)
  call void @nish_print(i8* %87)
  %88 = load i32, i32* %fd.addr, align 4
  %89 = call i32 @nish_file_close(i32 %88)
  %90 = call i8* @nish_str_from_i32(i32 %89)
  %91 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.8 to i8*), i8* %90)
  call void @nish_print(i8* %91)
  store i32 -1, i32* %bad.addr, align 4
  %92 = load i32, i32* %bad.addr, align 4
  %93 = load %struct.nish_array*, %struct.nish_array** %buf.addr, align 8
  %94 = load i64, i64* %start.addr, align 8
  %95 = add i64 0, 4
  %96 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %93, i64 0, i32 0
  %97 = load i64, i64* %96, align 8
  %98 = icmp ule i64 0, %95
  %99 = icmp ule i64 %95, %97
  %100 = and i1 %98, %99
  br i1 %100, label %net.ok.3, label %net.fail.3

net.fail.3:
  call void @nish_panic_slice(i64 0, i64 %95, i64 %97)
  unreachable

net.ok.3:
  %101 = call i32 @nish_file_read_at(i32 %92, %struct.nish_array* %93, i64 0, i64 4, i64 %94)
  %102 = call i8* @nish_str_from_i32(i32 %101)
  %103 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.9 to i8*), i8* %102)
  call void @nish_print(i8* %103)
  %104 = load i32, i32* %bad.addr, align 4
  %105 = call i64 @nish_file_size(i32 %104)
  %106 = call i8* @nish_str_from_i64(i64 %105)
  %107 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.10 to i8*), i8* %106)
  call void @nish_print(i8* %107)
  %108 = load i32, i32* %bad.addr, align 4
  %109 = call i32 @nish_file_close(i32 %108)
  %110 = call i8* @nish_str_from_i32(i32 %109)
  %111 = call i8* @nish_str_concat(i8* bitcast ({ i64, [11 x i8] }* @.str.11 to i8*), i8* %110)
  call void @nish_print(i8* %111)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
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
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }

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
