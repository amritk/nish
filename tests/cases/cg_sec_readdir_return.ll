%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [28 x i8] } { i64 27, [28 x i8] c"build/cg_sec_readdir_return\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"/alpha_first_entry\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"/beta_second_entry\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"b\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [63 x i8] } { i64 62, [63 x i8] c"QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"1\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"alpha_first_entry\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"intact\00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"corrupted\00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef double @nish_parse_number(i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #2
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #2
declare void @nish_panic_index(i64 noundef, i64 noundef) #4
declare i32 @llvm.fptosi.sat.i32.f64(double) #5

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #6 {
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

define internal noundef nonnull align 8 i8* @first(i8* noundef nonnull noalias readonly align 8 nocapture %d) #0 {
entry:
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_readdir_list(i8* %d, %struct.nish_array** %read.out)
  %1 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %2 = call i8* @nish_alloc_struct(i64 24)
  %3 = bitcast i8* %2 to %struct.nish_result.arr.str.i32*
  %4 = icmp eq i32 %0, 0
  %5 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 0
  store i1 %4, i1* %5, align 1
  %6 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 1
  store %struct.nish_array* %1, %struct.nish_array** %6, align 8
  %7 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %3, i32 0, i32 2
  store i32 %0, i32* %7, align 4
  store %struct.nish_result.arr.str.i32* %3, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %8 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %8, i32 0, i32 0
  %10 = load i1, i1* %9, align 1
  %11 = xor i1 %10, true
  %12 = call i1 @llvm.expect.i1(i1 %11, i1 false)
  br i1 %12, label %lor.end, label %lor.rhs

lor.rhs:
  %13 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %14 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %13, i32 0, i32 1
  %15 = load %struct.nish_array*, %struct.nish_array** %14, align 8
  %16 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %15, i64 0, i32 0
  %17 = load i64, i64* %16, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %18 = trunc i64 %17 to i32
  %19 = icmp eq i32 %18, 0
  br label %lor.end

lor.end:
  %20 = phi i1 [ true, %entry ], [ %19, %lor.rhs ]
  br i1 %20, label %if.then, label %if.end

if.then:
  ret i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*)

if.end:
  %21 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %22 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %21, i32 0, i32 1
  %23 = load %struct.nish_array*, %struct.nish_array** %22, align 8
  %24 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 0
  %25 = load i64, i64* %24, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %26 = icmp ult i64 0, %25
  br i1 %26, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %25)
  unreachable

bounds.ok:
  %27 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %23, i64 0, i32 2
  %28 = load i8*, i8** %27, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %29 = bitcast i8* %28 to i8**
  %30 = getelementptr inbounds i8*, i8** %29, i64 0
  %31 = load i8*, i8** %30, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  ret i8* %31
}

define noundef i32 @test() #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.3 = alloca %struct.nish_result.void.i32, align 8
  %a.addr = alloca i8*, align 8
  %q.addr = alloca i8*, align 8
  %junk.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i1 @llvm.expect.i1(i1 %5, i1 true)
  store i8* bitcast ({ i64, [28 x i8] }* @.str.2 to i8*), i8** %dir.addr, align 8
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
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [19 x i8] }* @.str.3 to i8*))
  %17 = call i32 @nish_write_file(i8* %16, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %18 = icmp eq i32 %17, 0
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %18, i1* %19, align 1
  %20 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %17, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  %23 = xor i1 %22, true
  %24 = call i1 @llvm.expect.i1(i1 %23, i1 false)
  br i1 %24, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %25 = load i8*, i8** %dir.addr, align 8
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [19 x i8] }* @.str.5 to i8*))
  %27 = call i32 @nish_write_file(i8* %26, i8* bitcast ({ i64, [2 x i8] }* @.str.6 to i8*))
  %28 = icmp eq i32 %27, 0
  %29 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  store i1 %28, i1* %29, align 1
  %30 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 1
  store i32 %27, i32* %30, align 4
  %31 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.3, i32 0, i32 0
  %32 = load i1, i1* %31, align 1
  %33 = xor i1 %32, true
  %34 = call i1 @llvm.expect.i1(i1 %33, i1 false)
  br i1 %34, label %if.then.1, label %if.end.1

if.then.1:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end.1:
  %35 = load i8*, i8** %dir.addr, align 8
  %36 = call i64 @nish_arena_mark()
  %37 = call i8* @first(i8* %35)
  %38 = call i8* @nish_arena_keep(i64 %36, i8* %37)
  store i8* %38, i8** %a.addr, align 8
  store i8* bitcast ({ i64, [63 x i8] }* @.str.7 to i8*), i8** %q.addr, align 8
  %39 = load i8*, i8** %q.addr, align 8
  %40 = load i8*, i8** %q.addr, align 8
  %41 = call i8* @nish_str_concat(i8* %39, i8* %40)
  %42 = load i8*, i8** %q.addr, align 8
  %43 = call i8* @nish_str_concat(i8* %41, i8* %42)
  %44 = load i8*, i8** %q.addr, align 8
  %45 = call i8* @nish_str_concat(i8* %43, i8* %44)
  %46 = load i8*, i8** %q.addr, align 8
  %47 = call i8* @nish_str_concat(i8* %45, i8* %46)
  %48 = load i8*, i8** %q.addr, align 8
  %49 = call i8* @nish_str_concat(i8* %47, i8* %48)
  %50 = call double @nish_parse_number(i8* bitcast ({ i64, [2 x i8] }* @.str.8 to i8*), i32 2)
  %51 = call i32 @llvm.fptosi.sat.i32.f64(double %50)
  %52 = call i8* @nish_str_from_i32(i32 %51)
  %53 = call i8* @nish_str_concat(i8* %49, i8* %52)
  store i8* %53, i8** %junk.addr, align 8
  %54 = load i8*, i8** %a.addr, align 8
  %55 = call zeroext i1 @nish_str_eq(i8* %54, i8* bitcast ({ i64, [18 x i8] }* @.str.9 to i8*))
  br i1 %55, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %56 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.10 to i8*), %cond.true ], [ bitcast ({ i64, [10 x i8] }* @.str.11 to i8*), %cond.false ]
  call void @nish_print(i8* %56)
  %57 = load i8*, i8** %a.addr, align 8
  %58 = bitcast i8* %57 to i64*
  %59 = load i64, i64* %58, align 8
  %60 = trunc i64 %59 to i32
  %61 = call i8* @nish_str_from_i32(i32 %60)
  %62 = call i8* @nish_str_concat(i8* %61, i8* bitcast ({ i64, [2 x i8] }* @.str.12 to i8*))
  %63 = load i8*, i8** %junk.addr, align 8
  %64 = bitcast i8* %63 to i64*
  %65 = load i64, i64* %64, align 8
  %66 = trunc i64 %65 to i32
  %67 = call i8* @nish_str_from_i32(i32 %66)
  %68 = call i8* @nish_str_concat(i8* %62, i8* %67)
  call void @nish_print(i8* %68)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
