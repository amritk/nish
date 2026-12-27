%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@table = external global [0 x i8]
@.str.0 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"version \00" }, align 8
@version = external global [0 x i8]
@.str.1 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"`readCString` read a NULL pointer\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"sum \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [9 x i8] } { i64 8, [9 x i8] c", table \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c", line \00" }, align 8
@line = external global [0 x i8]
@.str.7 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"line \00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c" then \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c", \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"held \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare void @setLine(i8 zeroext)
declare i32 @sumOf(i8*, i32)
declare zeroext i1 @sameAsTable(i8*)
declare i8* @strchr(i8*, i32)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_u64(i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_panic_index(i64 noundef, i64 noundef) #3

define private i8* @nish.ffi.str(i8* %p) {
entry:
  %nul = call i8* @strchr(i8* %p, i32 0)
  %to = ptrtoint i8* %nul to i64
  %from = ptrtoint i8* %p to i64
  %n = sub i64 %to, %from
  %room = add i64 %n, 9
  %s = call i8* @nish_alloc_struct(i64 %room)
  %len = bitcast i8* %s to i64*
  store i64 %n, i64* %len, align 8
  %d = getelementptr inbounds i8, i8* %s, i64 8
  %all = add i64 %n, 1
  %k = sub i64 %all, 8
  %mid = icmp ult i64 %k, 25
  br i1 %mid, label %inline, label %call

call:
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %d, i8* %p, i64 %all, i1 false)
  ret i8* %s

inline:
  %two = icmp ult i64 %all, 17
  br i1 %two, label %words, label %vectors

words:
  %wp = bitcast i8* %p to i64*
  %w = load i64, i64* %wp, align 1
  %xp = getelementptr inbounds i8, i8* %p, i64 %k
  %xq = bitcast i8* %xp to i64*
  %x = load i64, i64* %xq, align 1
  %wd = bitcast i8* %d to i64*
  store i64 %w, i64* %wd, align 1
  %xd = getelementptr inbounds i8, i8* %d, i64 %k
  %xe = bitcast i8* %xd to i64*
  store i64 %x, i64* %xe, align 1
  ret i8* %s

vectors:
  %j = sub i64 %all, 16
  %vp = bitcast i8* %p to <2 x i64>*
  %v = load <2 x i64>, <2 x i64>* %vp, align 1
  %yp = getelementptr inbounds i8, i8* %p, i64 %j
  %yq = bitcast i8* %yp to <2 x i64>*
  %y = load <2 x i64>, <2 x i64>* %yq, align 1
  %vd = bitcast i8* %d to <2 x i64>*
  store <2 x i64> %v, <2 x i64>* %vd, align 1
  %yd = getelementptr inbounds i8, i8* %d, i64 %j
  %ye = bitcast i8* %yd to <2 x i64>*
  store <2 x i64> %y, <2 x i64>* %ye, align 1
  ret i8* %s
}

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

define internal noundef zeroext i1 @addressOfTable() #0 {
entry:
  %0 = bitcast [0 x i8]* @table to i8*
  %1 = call zeroext i1 @sameAsTable(i8* %0)
  ret i1 %1
}

define noundef i32 @run() #0 {
entry:
  %before.addr = alloca %struct.nish_array*, align 8
  %after.addr = alloca %struct.nish_array*, align 8
  %at.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = bitcast [0 x i8]* @version to i8*
  %1 = icmp eq i8* %0, null
  br i1 %1, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [34 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy:
  %2 = call i8* @nish.ffi.str(i8* %0)
  %3 = call i8* @nish_str_concat(i8* bitcast ({ i64, [9 x i8] }* @.str.0 to i8*), i8* %2)
  call void @nish_print(i8* %3)
  %4 = bitcast [0 x i8]* @table to i8*
  %5 = call i32 @sumOf(i8* %4, i32 4)
  %6 = call i8* @nish_str_from_i32(i32 %5)
  %7 = call i8* @nish_str_concat(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*), i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [9 x i8] }* @.str.3 to i8*))
  %9 = call i1 @addressOfTable()
  %10 = select i1 %9, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %11 = call i8* @nish_str_concat(i8* %8, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [8 x i8] }* @.str.6 to i8*))
  %13 = bitcast [0 x i8]* @line to i8*
  %14 = call zeroext i1 @sameAsTable(i8* %13)
  %15 = select i1 %14, i8* bitcast ({ i64, [5 x i8] }* @.str.4 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.5 to i8*)
  %16 = call i8* @nish_str_concat(i8* %12, i8* %15)
  call void @nish_print(i8* %16)
  %17 = bitcast [0 x i8]* @line to i8*
  %18 = call i8* @nish_alloc_struct(i64 24)
  %19 = bitcast i8* %18 to %struct.nish_array*
  %20 = call i8* @nish_alloc_struct(i64 3)
  %21 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 0
  store i64 3, i64* %21, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %22 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 1
  store i64 3, i64* %22, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %23 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %19, i64 0, i32 2
  store i8* %20, i8** %23, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %20, i8* %17, i64 3, i1 false)
  store %struct.nish_array* %19, %struct.nish_array** %before.addr, align 8
  call void @setLine(i8 zeroext 90)
  %24 = bitcast [0 x i8]* @line to i8*
  %25 = call i8* @nish_alloc_struct(i64 24)
  %26 = bitcast i8* %25 to %struct.nish_array*
  %27 = call i8* @nish_alloc_struct(i64 3)
  %28 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 0
  store i64 3, i64* %28, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %29 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 1
  store i64 3, i64* %29, align 8, !alias.scope !3, !noalias !4, !tbaa !11
  %30 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %26, i64 0, i32 2
  store i8* %27, i8** %30, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  call void @llvm.memcpy.p0i8.p0i8.i64(i8* %27, i8* %24, i64 3, i1 false)
  store %struct.nish_array* %26, %struct.nish_array** %after.addr, align 8
  %31 = load %struct.nish_array*, %struct.nish_array** %before.addr, align 8
  %32 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 0
  %33 = load i64, i64* %32, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %34 = icmp ult i64 0, %33
  br i1 %34, label %bounds.ok, label %bounds.fail

bounds.fail:
  call void @nish_panic_index(i64 0, i64 %33)
  unreachable

bounds.ok:
  %35 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %31, i64 0, i32 2
  %36 = load i8*, i8** %35, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %37 = bitcast i8* %36 to i8*
  %38 = getelementptr inbounds i8, i8* %37, i64 0
  %39 = load i8, i8* %38, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %40 = zext i8 %39 to i64
  %41 = call i8* @nish_str_from_u64(i64 %40)
  %42 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.7 to i8*), i8* %41)
  %43 = call i8* @nish_str_concat(i8* %42, i8* bitcast ({ i64, [7 x i8] }* @.str.8 to i8*))
  %44 = load %struct.nish_array*, %struct.nish_array** %after.addr, align 8
  %45 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 0
  %46 = load i64, i64* %45, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %47 = icmp ult i64 0, %46
  br i1 %47, label %bounds.ok.1, label %bounds.fail.1

bounds.fail.1:
  call void @nish_panic_index(i64 0, i64 %46)
  unreachable

bounds.ok.1:
  %48 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %44, i64 0, i32 2
  %49 = load i8*, i8** %48, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %50 = bitcast i8* %49 to i8*
  %51 = getelementptr inbounds i8, i8* %50, i64 0
  %52 = load i8, i8* %51, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %53 = zext i8 %52 to i64
  %54 = call i8* @nish_str_from_u64(i64 %53)
  %55 = call i8* @nish_str_concat(i8* %43, i8* %54)
  %56 = call i8* @nish_str_concat(i8* %55, i8* bitcast ({ i64, [3 x i8] }* @.str.9 to i8*))
  %57 = load %struct.nish_array*, %struct.nish_array** %after.addr, align 8
  %58 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 0
  %59 = load i64, i64* %58, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %60 = icmp ult i64 1, %59
  br i1 %60, label %bounds.ok.2, label %bounds.fail.2

bounds.fail.2:
  call void @nish_panic_index(i64 1, i64 %59)
  unreachable

bounds.ok.2:
  %61 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %57, i64 0, i32 2
  %62 = load i8*, i8** %61, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %63 = bitcast i8* %62 to i8*
  %64 = getelementptr inbounds i8, i8* %63, i64 1
  %65 = load i8, i8* %64, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %66 = zext i8 %65 to i64
  %67 = call i8* @nish_str_from_u64(i64 %66)
  %68 = call i8* @nish_str_concat(i8* %56, i8* %67)
  %69 = call i8* @nish_str_concat(i8* %68, i8* bitcast ({ i64, [2 x i8] }* @.str.10 to i8*))
  %70 = load %struct.nish_array*, %struct.nish_array** %after.addr, align 8
  %71 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 0
  %72 = load i64, i64* %71, align 8, !alias.scope !3, !noalias !4, !tbaa !10
  %73 = icmp ult i64 2, %72
  br i1 %73, label %bounds.ok.3, label %bounds.fail.3

bounds.fail.3:
  call void @nish_panic_index(i64 2, i64 %72)
  unreachable

bounds.ok.3:
  %74 = getelementptr inbounds %struct.nish_array, %struct.nish_array* %70, i64 0, i32 2
  %75 = load i8*, i8** %74, align 8, !alias.scope !3, !noalias !4, !tbaa !12
  %76 = bitcast i8* %75 to i8*
  %77 = getelementptr inbounds i8, i8* %76, i64 2
  %78 = load i8, i8* %77, align 1, !alias.scope !4, !noalias !3, !tbaa !14
  %79 = zext i8 %78 to i64
  %80 = call i8* @nish_str_from_u64(i64 %79)
  %81 = call i8* @nish_str_concat(i8* %69, i8* %80)
  call void @nish_print(i8* %81)
  %82 = bitcast [0 x i8]* @version to i8*
  store i8* %82, i8** %at.addr, align 8
  %83 = load i8*, i8** %at.addr, align 8
  %84 = icmp eq i8* %83, null
  br i1 %84, label %ffi.null.1, label %ffi.copy.1

ffi.null.1:
  call void @nish_panic(i8* bitcast ({ i64, [34 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy.1:
  %85 = call i8* @nish.ffi.str(i8* %83)
  %86 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.11 to i8*), i8* %85)
  call void @nish_print(i8* %86)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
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
!13 = !{!"element i8", !6, i64 0}
!14 = !{!13, !13, i64 0}
!15 = !{i32 8, !"cf-protection-branch", i32 1}
!16 = !{i32 8, !"cf-protection-return", i32 1}
!17 = !{i32 8, !"branch-target-enforcement", i32 1}
!18 = !{i32 8, !"sign-return-address", i32 1}
!19 = !{i32 4, !"probe-stack", !"inline-asm"}
