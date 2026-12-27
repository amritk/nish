%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"HOME\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [73 x i8] } { i64 72, [73 x i8] c"`getenv` returned NULL for a `string` result; declare it `string | null`\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [24 x i8] } { i64 23, [24 x i8] c"NISH_FFI_NULL_NEVER_SET\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i8* @getenv(i8*)
declare i8* @strchr(i8*, i32)
declare void @llvm.memcpy.p0i8.p0i8.i64(i8* noalias nocapture writeonly, i8* noalias nocapture readonly, i64, i1 immarg)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare void @nish_panic(i8* noundef nonnull readonly align 8 nocapture) #3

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

define noundef i32 @present() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i64 8
  %1 = call i8* @getenv(i8* %0)
  %2 = icmp eq i8* %1, null
  br i1 %2, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy:
  %3 = call i8* @nish.ffi.str(i8* %1)
  %4 = bitcast i8* %3 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = trunc i64 %5 to i32
  %7 = icmp sgt i32 %6, 0
  br i1 %7, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %8 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %8
}

define noundef i32 @nullable() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i64 8
  %1 = call i8* @strchr(i8* %0, i32 122)
  %2 = icmp eq i8* %1, null
  br i1 %2, label %ffi.none, label %ffi.copy

ffi.copy:
  %3 = call i8* @nish.ffi.str(i8* %1)
  br label %ffi.join

ffi.none:
  br label %ffi.join

ffi.join:
  %4 = phi i8* [ %3, %ffi.copy ], [ null, %ffi.none ]
  %5 = icmp eq i8* %4, null
  br i1 %5, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %6 = phi i32 [ 1, %cond.true ], [ 0, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6
}

define noundef i32 @absent() #0 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = getelementptr inbounds i8, i8* bitcast ({ i64, [24 x i8] }* @.str.3 to i8*), i64 8
  %1 = call i8* @getenv(i8* %0)
  %2 = icmp eq i8* %1, null
  br i1 %2, label %ffi.null, label %ffi.copy

ffi.null:
  call void @nish_panic(i8* bitcast ({ i64, [73 x i8] }* @.str.1 to i8*))
  unreachable

ffi.copy:
  %3 = call i8* @nish.ffi.str(i8* %1)
  %4 = bitcast i8* %3 to i64*
  %5 = load i64, i64* %4, align 8
  %6 = trunc i64 %5 to i32
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %6
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
