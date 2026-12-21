%struct.Stage = type { { i32, [1 x i64] } }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"near\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

define internal noundef { i32, [1 x i64] } @atLeast(i32 noundef %k) #0 {
entry:
  %0 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 1, 0
  %1 = zext i32 %k to i64
  %2 = insertvalue { i32, [1 x i64] } %0, i64 %1, 1, 0
  ret { i32, [1 x i64] } %2
}

define internal noundef { i32, [1 x i64] } @either(i32 noundef %a, i32 noundef %b, i1 noundef zeroext %low) #0 {
entry:
  br i1 %low, label %cond.true, label %cond.false

cond.true:
  %0 = call { i32, [1 x i64] } @atLeast(i32 %a)
  br label %cond.end

cond.false:
  %1 = call { i32, [1 x i64] } @atLeast(i32 %b)
  br label %cond.end

cond.end:
  %2 = phi { i32, [1 x i64] } [ %0, %cond.true ], [ %1, %cond.false ]
  ret { i32, [1 x i64] } %2
}

define internal void @Stage.constructor(%struct.Stage* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, { i32, [1 x i64] } noundef %op) #1 {
entry:
  %0 = getelementptr inbounds %struct.Stage, %struct.Stage* %this, i32 0, i32 0
  store { i32, [1 x i64] } %op, { i32, [1 x i64] }* %0, align 8, !tbaa !4
  ret void
}

define noundef i32 @nish_main() #2 {
entry:
  %base.addr = alloca i32, align 4
  %name.addr = alloca i8*, align 8
  %near.addr = alloca { i32, [1 x i64] }, align 8
  %three.addr = alloca { i32, [1 x i64] }, align 8
  %s.addr = alloca %struct.Stage*, align 8
  %Stage.obj = alloca %struct.Stage, align 8
  %ops.addr = alloca %struct.nish_array*, align 8
  %arr.hdr = alloca %struct.nish_array, align 8
  %arr.data = alloca [2 x { i32, [1 x i64] }], align 8
  %op.addr = alloca { i32, [1 x i64] }, align 8
  %forof.idx = alloca i64, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i32 5, i32* %base.addr, align 4
  store i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8** %name.addr, align 8
  %0 = insertvalue { i32, [1 x i64] } zeroinitializer, i32 2, 0
  %1 = load i32, i32* %base.addr, align 4
  %2 = zext i32 %1 to i64
  %3 = insertvalue { i32, [1 x i64] } %0, i64 %2, 1, 0
  store { i32, [1 x i64] } %3, { i32, [1 x i64] }* %near.addr, align 8
  %4 = call { i32, [1 x i64] } @atLeast(i32 3)
  store { i32, [1 x i64] } %4, { i32, [1 x i64] }* %three.addr, align 8
  %5 = call { i32, [1 x i64] } @either(i32 10, i32 20, i1 true)
  call void @Stage.constructor(%struct.Stage* %Stage.obj, { i32, [1 x i64] } %5)
  store %struct.Stage* %Stage.obj, %struct.Stage** %s.addr, align 8
  %6 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %three.addr, align 8
  %7 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %near.addr, align 8
  %8 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 0
  store i64 2, i64* %8, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %9 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 1
  store i64 2, i64* %9, align 8, !alias.scope !8, !noalias !9, !tbaa !14
  %10 = bitcast [2 x { i32, [1 x i64] }]* %arr.data to i8*
  %11 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %arr.hdr, i64 0, i32 2
  store i8* %10, i8** %11, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %12 = bitcast i8* %10 to { i32, [1 x i64] }*
  %13 = getelementptr inbounds { i32, [1 x i64] }, { i32, [1 x i64] }* %12, i64 0
  store { i32, [1 x i64] } %6, { i32, [1 x i64] }* %13, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  %14 = getelementptr inbounds { i32, [1 x i64] }, { i32, [1 x i64] }* %12, i64 1
  store { i32, [1 x i64] } %7, { i32, [1 x i64] }* %14, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store %struct.nish_array* %arr.hdr, %struct.nish_array** %ops.addr, align 8
  %15 = load i8*, i8** %name.addr, align 8
  %16 = call i8* @nish_str_concat(i8* %15, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %17 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %near.addr, align 8
  %18 = call i32 @$ref.0.fr1.i32.i32.0({ i32, [1 x i64] } %17, i32 2)
  %19 = call i8* @nish_str_from_i32(i32 %18)
  %20 = call i8* @nish_str_concat(i8* %16, i8* %19)
  %21 = call i8* @nish_str_concat(i8* %20, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %22 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %three.addr, align 8
  %23 = call i32 @$ref.0.fr1.i32.i32.1({ i32, [1 x i64] } %22, i32 1)
  %24 = call i8* @nish_str_from_i32(i32 %23)
  %25 = call i8* @nish_str_concat(i8* %21, i8* %24)
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %27 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %three.addr, align 8
  %28 = call i32 @$ref.0.fr1.i32.i32.1({ i32, [1 x i64] } %27, i32 7)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* %26, i8* %29)
  %31 = call i8* @nish_str_concat(i8* %30, i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*))
  %32 = load %struct.Stage*, %struct.Stage** %s.addr, align 8
  %33 = getelementptr inbounds %struct.Stage, %struct.Stage* %32, i32 0, i32 0
  %34 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %33, align 8, !tbaa !4
  %35 = call i32 @$ref.0.fr1.i32.i32.1({ i32, [1 x i64] } %34, i32 4)
  %36 = call i8* @nish_str_from_i32(i32 %35)
  %37 = call i8* @nish_str_concat(i8* %31, i8* %36)
  call void @nish_print(i8* %37)
  %38 = load %struct.nish_array*, %struct.nish_array** %ops.addr, align 8
  store i64 0, i64* %forof.idx, align 8
  br label %forof.cond

forof.cond:
  %39 = load i64, i64* %forof.idx, align 8
  %40 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 0
  %41 = load i64, i64* %40, align 8, !alias.scope !8, !noalias !9, !tbaa !13
  %42 = icmp ult i64 %39, %41
  br i1 %42, label %forof.body, label %forof.end

forof.body:
  %43 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %38, i64 0, i32 2
  %44 = load i8*, i8** %43, align 8, !alias.scope !8, !noalias !9, !tbaa !15
  %45 = bitcast i8* %44 to { i32, [1 x i64] }*
  %46 = getelementptr inbounds { i32, [1 x i64] }, { i32, [1 x i64] }* %45, i64 %39
  %47 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %46, align 8, !alias.scope !9, !noalias !8, !tbaa !17
  store { i32, [1 x i64] } %47, { i32, [1 x i64] }* %op.addr, align 8
  %48 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %49 = load i8*, i8** %48, align 8
  %50 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  %51 = load i64, i64* %50, align 8
  %52 = load { i32, [1 x i64] }, { i32, [1 x i64] }* %op.addr, align 8
  %53 = call i32 @$ref.0.fr1.i32.i32.2({ i32, [1 x i64] } %52, i32 4)
  %54 = call i8* @nish_str_from_i32(i32 %53)
  call void @nish_print(i8* %54)
  %55 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 0
  %56 = load i8*, i8** %55, align 8
  %57 = icmp eq i8* %56, %49
  br i1 %57, label %pass.rewind, label %pass.free

pass.rewind:
  %58 = getelementptr inbounds %struct.nish_arena, %struct.nish_arena* @nish_arena, i64 0, i32 1
  store i64 %51, i64* %58, align 8
  br label %pass.done

pass.free:
  %59 = ptrtoint i8* %49 to i64
  %60 = add i64 %59, %51
  call void @nish_arena_release(i64 %60)
  br label %pass.done

pass.done:
  br label %forof.inc

forof.inc:
  %61 = load i64, i64* %forof.idx, align 8
  %62 = add i64 %61, 1
  store i64 %62, i64* %forof.idx, align 8
  br label %forof.cond

forof.end:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal noundef i32 @atLeast$arrow0(i32 noundef %x, i32 noundef %k) #0 {
entry:
  %0 = icmp sgt i32 %x, %k
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ %x, %cond.true ], [ %k, %cond.false ]
  ret i32 %1
}

define internal noundef i32 @nish_main$arrow0(i32 noundef %x, i32 noundef %base) #0 {
entry:
  %0 = icmp slt i32 %x, %base
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi i32 [ %base, %cond.true ], [ %x, %cond.false ]
  ret i32 %1
}

define internal noundef i32 @$ref.0.fr1.i32.i32.0({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = trunc i64 %0 to i32
  %2 = call i32 @nish_main$arrow0(i32 %$a0, i32 %1)
  ret i32 %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.1({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = trunc i64 %0 to i32
  %2 = call i32 @atLeast$arrow0(i32 %$a0, i32 %1)
  ret i32 %2
}

define internal noundef i32 @$ref.0.fr1.i32.i32.2({ i32, [1 x i64] } %$env, i32 noundef %$a0) #0 {
entry:
  %$t = extractvalue { i32, [1 x i64] } %$env, 0
  switch i32 %$t, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %0 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %1 = trunc i64 %0 to i32
  %2 = call i32 @atLeast$arrow0(i32 %$a0, i32 %1)
  ret i32 %2

sw.default:
  %3 = extractvalue { i32, [1 x i64] } %$env, 1, 0
  %4 = trunc i64 %3 to i32
  %5 = call i32 @nish_main$arrow0(i32 %$a0, i32 %4)
  ret i32 %5
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!18, !19, !20, !21, !22}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"{ i32, [1 x i64] }", !1, i64 0}
!3 = !{!"Stage", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{!"nish array"}
!6 = !{!"header", !5}
!7 = !{!"elements", !5}
!8 = !{!6}
!9 = !{!7}
!10 = !{!"header i64", !1, i64 0}
!11 = !{!"header ptr", !1, i64 0}
!12 = !{!"array header", !10, i64 0, !10, i64 8, !11, i64 16}
!13 = !{!12, !10, i64 0}
!14 = !{!12, !10, i64 8}
!15 = !{!12, !11, i64 16}
!16 = !{!"element { i32, [1 x i64] }", !1, i64 0}
!17 = !{!16, !16, i64 0}
!18 = !{i32 8, !"cf-protection-branch", i32 1}
!19 = !{i32 8, !"cf-protection-return", i32 1}
!20 = !{i32 8, !"branch-target-enforcement", i32 1}
!21 = !{i32 8, !"sign-return-address", i32 1}
!22 = !{i32 4, !"probe-stack", !"inline-asm"}
