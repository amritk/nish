%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"build/cg_sec_readdir_pass\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"/alpha_first_entry\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"a\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"unset\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [97 x i8] } { i64 96, [97 x i8] c"QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"never\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"alpha_first_entry\00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"intact\00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"corrupted\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #3
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #3
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #3
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #4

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

define noundef i32 @test() #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %dir.addr = alloca i8*, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.2 = alloca %struct.nish_result.void.i32, align 8
  %keep.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %pad.addr = alloca i8*, align 8
  %junk.addr = alloca i8*, align 8
  %names.addr = alloca %struct.nish_result.arr.str.i32*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  store i8* bitcast ({ i64, [26 x i8] }* @.str.1 to i8*), i8** %dir.addr, align 8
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
  %14 = call i8* @nish_str_concat(i8* %13, i8* bitcast ({ i64, [19 x i8] }* @.str.2 to i8*))
  %15 = call i32 @nish_write_file(i8* %14, i8* bitcast ({ i64, [2 x i8] }* @.str.3 to i8*))
  %16 = icmp eq i32 %15, 0
  %17 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  store i1 %16, i1* %17, align 1
  %18 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 1
  store i32 %15, i32* %18, align 4
  %19 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.2, i32 0, i32 0
  %20 = load i1, i1* %19, align 1
  %21 = xor i1 %20, true
  br i1 %21, label %if.then, label %if.end

if.then:
  ret i32 1

if.end:
  store i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8** %keep.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %22 = load i32, i32* %i.addr, align 4
  %23 = icmp slt i32 %22, 3
  br i1 %23, label %for.body, label %for.end

for.body:
  %24 = load i32, i32* %i.addr, align 4
  %25 = icmp eq i32 %24, 0
  br i1 %25, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %26 = phi i8* [ bitcast ({ i64, [1 x i8] }* @.str.5 to i8*), %cond.true ], [ bitcast ({ i64, [97 x i8] }* @.str.6 to i8*), %cond.false ]
  store i8* %26, i8** %pad.addr, align 8
  %27 = load i8*, i8** %pad.addr, align 8
  %28 = load i32, i32* %i.addr, align 4
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* %27, i8* %29)
  store i8* %30, i8** %junk.addr, align 8
  %31 = load i8*, i8** %dir.addr, align 8
  %32 = call i32 @nish_readdir_list(i8* %31, %struct.nish_array** %read.out)
  %33 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %34 = call i8* @nish_alloc_struct(i64 24)
  %35 = bitcast i8* %34 to %struct.nish_result.arr.str.i32*
  %36 = icmp eq i32 %32, 0
  %37 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %35, i32 0, i32 0
  store i1 %36, i1* %37, align 1
  %38 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %35, i32 0, i32 1
  store %struct.nish_array* %33, %struct.nish_array** %38, align 8
  %39 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %35, i32 0, i32 2
  store i32 %32, i32* %39, align 4
  store %struct.nish_result.arr.str.i32* %35, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %40 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %41 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %40, i32 0, i32 0
  %42 = load i1, i1* %41, align 1
  br i1 %42, label %land.rhs, label %land.end

land.rhs:
  %43 = load i32, i32* %i.addr, align 4
  %44 = icmp eq i32 %43, 0
  br label %land.end

land.end:
  %45 = phi i1 [ false, %cond.end ], [ %44, %land.rhs ]
  br i1 %45, label %if.then.1, label %if.end.1

if.then.1:
  %46 = load %struct.nish_result.arr.str.i32*, %struct.nish_result.arr.str.i32** %names.addr, align 8
  %47 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %46, i32 0, i32 1
  %48 = load %struct.nish_array*, %struct.nish_array** %47, align 8
  %49 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 0
  %50 = load i64, i64* %49, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %51 = icmp ult i64 0, %50
  br i1 %51, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %50)
  unreachable

bounds.ok:
  %52 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %48, i64 0, i32 2
  %53 = load i8*, i8** %52, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %54 = bitcast i8* %53 to i8**
  %55 = getelementptr inbounds i8*, i8** %54, i64 0
  %56 = load i8*, i8** %55, align 8, !alias.scope !4, !noalias !3, !tbaa !13
  store i8* %56, i8** %keep.addr, align 8
  br label %if.end.1

if.end.1:
  %57 = load i8*, i8** %junk.addr, align 8
  %58 = bitcast i8* %57 to i64*
  %59 = load i64, i64* %58, align 8
  %60 = trunc i64 %59 to i32
  %61 = icmp eq i32 %60, 1000
  br i1 %61, label %if.then.2, label %if.end.2

if.then.2:
  call void @nish_print(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*))
  br label %if.end.2

if.end.2:
  br label %for.inc

for.inc:
  %62 = load i32, i32* %i.addr, align 4
  %63 = add nsw i32 %62, 1
  store i32 %63, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %64 = load i8*, i8** %keep.addr, align 8
  %65 = bitcast i8* %64 to i64*
  %66 = load i64, i64* %65, align 8
  %67 = trunc i64 %66 to i32
  %68 = call i8* @nish_str_from_i32(i32 %67)
  call void @nish_print(i8* %68)
  %69 = load i8*, i8** %keep.addr, align 8
  %70 = call zeroext i1 @nish_str_eq(i8* %69, i8* bitcast ({ i64, [18 x i8] }* @.str.8 to i8*))
  br i1 %70, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %71 = phi i8* [ bitcast ({ i64, [7 x i8] }* @.str.9 to i8*), %cond.true.1 ], [ bitcast ({ i64, [10 x i8] }* @.str.10 to i8*), %cond.false.1 ]
  call void @nish_print(i8* %71)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #4 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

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
