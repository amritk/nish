%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@nish_const_0_FLAGS.data = private unnamed_addr constant [4 x i32] [i32 8, i32 255, i32 4294967295, i32 15], align 16
@nish_const_0_FLAGS = internal constant %struct.nish_array { i64 4, i64 4, i8* bitcast ([4 x i32]* @nish_const_0_FLAGS.data to i8*) }, align 8
@nish_const_0_BYTES.data = private unnamed_addr constant [2 x i8] c"\FF\01", align 16
@nish_const_0_BYTES = internal constant %struct.nish_array { i64 2, i64 2, i8* bitcast ([2 x i8]* @nish_const_0_BYTES.data to i8*) }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #0

define internal void @runtime(i32 noundef %one, i32 noundef %ones) #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = shl i32 %one, 3
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  %2 = or i32 240, 15
  %3 = zext i32 %2 to i64
  %4 = call i8* @nish_str_from_u64(i64 %3)
  call void @nish_print(i8* %4)
  %5 = sub nsw i32 0, %one
  %6 = zext i32 %5 to i64
  %7 = call i8* @nish_str_from_u64(i64 %6)
  call void @nish_print(i8* %7)
  %8 = lshr i32 %ones, 28
  %9 = zext i32 %8 to i64
  %10 = call i8* @nish_str_from_u64(i64 %9)
  call void @nish_print(i8* %10)
  %11 = mul nsw i32 511, %one
  %12 = trunc i32 %11 to i8
  %13 = zext i8 %12 to i64
  %14 = call i8* @nish_str_from_u64(i64 %13)
  call void @nish_print(i8* %14)
  %15 = trunc i32 128 to i8
  %16 = trunc i32 7 to i8
  %17 = and i8 %16, 7
  %18 = lshr i8 %15, %17
  %19 = zext i8 %18 to i64
  %20 = call i8* @nish_str_from_u64(i64 %19)
  call void @nish_print(i8* %20)
  call void @nish_arena_release(i64 %arena.mark)
  ret void
}

define noundef i32 @nish_main() #0 {
entry:
  %f.addr = alloca i32, align 4
  %forof.idx = alloca i64, align 8
  %b.addr = alloca i8, align 1
  %forof.idx.1 = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %0 = load i64, i64* %forof.idx, align 8
  %1 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_FLAGS, i64 0, i32 0
  %2 = load i64, i64* %1, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %3 = icmp ult i64 %0, %2
  br i1 %3, label %forof.body, label %forof.end

forof.body:
  %4 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_FLAGS, i64 0, i32 2
  %5 = load i8*, i8** %4, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %6 = bitcast i8* %5 to i32*
  %7 = getelementptr inbounds i32, i32* %6, i64 %0
  %8 = load i32, i32* %7, align 4, !alias.scope !4, !noalias !3, !tbaa !13
  store i32 %8, i32* %f.addr, align 4
  %9 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %10 = load i8*, i8** %9, align 8
  %11 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %12 = load i64, i64* %11, align 8
  %13 = load i32, i32* %f.addr, align 4
  %14 = zext i32 %13 to i64
  %15 = call i8* @nish_str_from_u64(i64 %14)
  call void @nish_print(i8* %15)
  %16 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %17 = load i8*, i8** %16, align 8
  %18 = icmp eq i8* %17, %10
  br i1 %18, label %pass.rewind, label %pass.free

pass.rewind:
  %19 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %12, i64* %19, align 8
  br label %pass.done

pass.free:
  %20 = ptrtoint i8* %10 to i64
  %21 = add i64 %20, %12
  call void @nish_arena_release(i64 %21)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %22 = load i64, i64* %forof.idx, align 8
  %23 = add i64 %22, 1
  store i64 %23, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  store i64 0, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.cond.1:
  %24 = load i64, i64* %forof.idx.1, align 8
  %25 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_BYTES, i64 0, i32 0
  %26 = load i64, i64* %25, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %27 = icmp ult i64 %24, %26
  br i1 %27, label %forof.body.1, label %forof.end.1

forof.body.1:
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* @nish_const_0_BYTES, i64 0, i32 2
  %29 = load i8*, i8** %28, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = bitcast i8* %29 to i8*
  %31 = getelementptr inbounds i8, i8* %30, i64 %24
  %32 = load i8, i8* %31, align 1, !alias.scope !4, !noalias !3, !tbaa !15
  store i8 %32, i8* %b.addr, align 1
  %33 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %34 = load i8*, i8** %33, align 8
  %35 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %36 = load i64, i64* %35, align 8
  %37 = load i8, i8* %b.addr, align 1
  %38 = zext i8 %37 to i64
  %39 = call i8* @nish_str_from_u64(i64 %38)
  call void @nish_print(i8* %39)
  %40 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %41 = load i8*, i8** %40, align 8
  %42 = icmp eq i8* %41, %34
  br i1 %42, label %pass.rewind.1, label %pass.free.1

pass.rewind.1:
  %43 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %36, i64* %43, align 8
  br label %pass.done.1

pass.free.1:
  %44 = ptrtoint i8* %34 to i64
  %45 = add i64 %44, %36
  call void @nish_arena_release(i64 %45)
  br label %pass.done.1

pass.done.1:
  br label %forof.inc.1

forof.inc.1:
  %46 = load i64, i64* %forof.idx.1, align 8
  %47 = add i64 %46, 1
  store i64 %47, i64* %forof.idx.1, align 8
  br label %forof.cond.1

forof.end.1:
  call void @runtime(i32 1, i32 4294967295)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!16, !17, !18, !19, !20}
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
!12 = !{!"element i32", !6, i64 0}
!13 = !{!12, !12, i64 0}
!14 = !{!"element i8", !6, i64 0}
!15 = !{!14, !14, i64 0}
!16 = !{i32 8, !"cf-protection-branch", i32 1}
!17 = !{i32 8, !"cf-protection-return", i32 1}
!18 = !{i32 8, !"branch-target-enforcement", i32 1}
!19 = !{i32 8, !"sign-return-address", i32 1}
!20 = !{i32 4, !"probe-stack", !"inline-asm"}
