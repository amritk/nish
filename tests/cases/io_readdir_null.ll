%struct.nish_result.arr.str.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"ok \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"err \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"build\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [26 x i8] } { i64 25, [26 x i8] c"build/io_readdir_null.txt\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"not a directory\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"missing: \00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"build/no-such-directory\00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"plain file: \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_mkdir_status(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_readdir_list(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #2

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

define internal noundef nonnull align 8 i8* @listing(%struct.nish_result.arr.str.i32* noundef nonnull align 8 dereferenceable(24) readonly nocapture %r) #0 {
entry:
  %0 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 0
  %1 = load i1, i1* %0, align 1
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 1
  %3 = load %struct.nish_array*, %struct.nish_array** %2, align 8
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %3, i64 0, i32 0
  %5 = load i64, i64* %4, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %6 = trunc i64 %5 to i32
  %7 = call i8* @nish_str_from_i32(i32 %6)
  %8 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.0 to i8*), i8* %7)
  br label %cond.end

cond.false:
  %9 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %r, i32 0, i32 2
  %10 = load i32, i32* %9, align 4
  %11 = call i8* @nish_str_from_i32(i32 %10)
  %12 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*), i8* %11)
  br label %cond.end

cond.end:
  %13 = phi i8* [ %8, %cond.true ], [ %12, %cond.false ]
  ret i8* %13
}

define noundef i32 @nish_main() #0 {
entry:
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %nish_result.void.i32.obj.1 = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %read.out.1 = alloca %struct.nish_array*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @nish_mkdir_status(i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*))
  %1 = icmp eq i32 %0, 0
  %2 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %0, i32* %3, align 4
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %5 = load i1, i1* %4, align 1
  %6 = call i32 @nish_write_file(i8* bitcast ({ i64, [26 x i8] }* @.str.3 to i8*), i8* bitcast ({ i64, [16 x i8] }* @.str.4 to i8*))
  %7 = icmp eq i32 %6, 0
  %8 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  store i1 %7, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 1
  store i32 %6, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj.1, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = xor i1 %11, true
  br i1 %12, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %13 = call i32 @nish_readdir_list(i8* bitcast ({ i64, [24 x i8] }* @.str.6 to i8*), %struct.nish_array** %read.out)
  %14 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_result.arr.str.i32*
  %17 = icmp eq i32 %13, 0
  %18 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %16, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %16, i32 0, i32 1
  store %struct.nish_array* %14, %struct.nish_array** %19, align 8
  %20 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %16, i32 0, i32 2
  store i32 %13, i32* %20, align 4
  %21 = call i64 @nish_arena_mark()
  %22 = call i8* @listing(%struct.nish_result.arr.str.i32* %16)
  %23 = call i8* @nish_arena_keep(i64 %21, i8* %22)
  %24 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.5 to i8*), i8* %23)
  call void @nish_print(i8* %24)
  %25 = call i32 @nish_readdir_list(i8* bitcast ({ i64, [26 x i8] }* @.str.3 to i8*), %struct.nish_array** %read.out.1)
  %26 = load %struct.nish_array*, %struct.nish_array** %read.out.1, align 8
  %27 = call i8* @nish_alloc_struct(i64 24)
  %28 = bitcast i8* %27 to %struct.nish_result.arr.str.i32*
  %29 = icmp eq i32 %25, 0
  %30 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %28, i32 0, i32 0
  store i1 %29, i1* %30, align 1
  %31 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %28, i32 0, i32 1
  store %struct.nish_array* %26, %struct.nish_array** %31, align 8
  %32 = getelementptr inbounds %struct.nish_result.arr.str.i32, %struct.nish_result.arr.str.i32* %28, i32 0, i32 2
  store i32 %25, i32* %32, align 4
  %33 = call i64 @nish_arena_mark()
  %34 = call i8* @listing(%struct.nish_result.arr.str.i32* %28)
  %35 = call i8* @nish_arena_keep(i64 %33, i8* %34)
  %36 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.7 to i8*), i8* %35)
  call void @nish_print(i8* %36)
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

!llvm.module.flags = !{!11, !12, !13, !14, !15}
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
!11 = !{i32 8, !"cf-protection-branch", i32 1}
!12 = !{i32 8, !"cf-protection-return", i32 1}
!13 = !{i32 8, !"branch-target-enforcement", i32 1}
!14 = !{i32 8, !"sign-return-address", i32 1}
!15 = !{i32 4, !"probe-stack", !"inline-asm"}
