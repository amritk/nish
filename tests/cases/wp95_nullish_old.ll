%struct.Box = type { i8*, %struct.Box* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"?\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"head\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"abc\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #5
declare { i32, i1 } @llvm.sadd.with.overflow.i32(i32, i32) #2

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

define internal void @Box.constructor(%struct.Box* noundef nonnull noalias align 8 dereferenceable(16) nocapture %this, i8* noundef noalias readonly align 8 %label, %struct.Box* noundef align 8 %next) #0 {
entry:
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 0
  store i8* %label, i8** %0, align 8, !tbaa !4
  %1 = getelementptr inbounds %struct.Box, %struct.Box* %this, i32 0, i32 1
  store %struct.Box* %next, %struct.Box** %1, align 8, !tbaa !5
  ret void
}

define internal noundef align 8 %struct.Box* @pickNext(%struct.Box* noundef nonnull readonly align 8 dereferenceable(16) nocapture %b, i32 noundef %k) #1 {
entry:
  %0 = srem i32 %k, 3
  %1 = icmp eq i32 %0, 0
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %2 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 1
  %3 = load %struct.Box*, %struct.Box** %2, align 8, !tbaa !5
  br label %cond.end

cond.end:
  %4 = phi %struct.Box* [ null, %cond.true ], [ %3, %cond.false ]
  ret %struct.Box* %4
}

define internal noundef nonnull align 8 i8* @local(i8* noundef noalias readonly align 8 %s) #2 {
entry:
  %v.addr = alloca i8*, align 8
  store i8* %s, i8** %v.addr, align 8
  %0 = load i8*, i8** %v.addr, align 8
  %1 = icmp ne i8* %0, null
  br i1 %1, label %cond.true, label %cond.false

cond.true:
  %2 = load i8*, i8** %v.addr, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %3 = phi i8* [ %2, %cond.true ], [ bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), %cond.false ]
  ret i8* %3
}

define internal noundef nonnull align 8 i8* @field(%struct.Box* noundef nonnull readonly align 8 dereferenceable(16) nocapture %b) #1 {
entry:
  %l.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  store i8* %1, i8** %l.addr, align 8
  %2 = load i8*, i8** %l.addr, align 8
  %3 = icmp ne i8* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = load i8*, i8** %l.addr, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %5 = phi i8* [ %4, %cond.true ], [ bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), %cond.false ]
  ret i8* %5
}

define internal noundef nonnull align 8 dereferenceable(16) %struct.Box* @callResult(%struct.Box* noundef nonnull align 8 dereferenceable(16) %b, i32 noundef %k) #1 {
entry:
  %n.addr = alloca %struct.Box*, align 8
  %0 = call %struct.Box* @pickNext(%struct.Box* %b, i32 %k)
  store %struct.Box* %0, %struct.Box** %n.addr, align 8
  %1 = load %struct.Box*, %struct.Box** %n.addr, align 8
  %2 = icmp ne %struct.Box* %1, null
  br i1 %2, label %cond.true, label %cond.false

cond.true:
  %3 = load %struct.Box*, %struct.Box** %n.addr, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %4 = phi %struct.Box* [ %3, %cond.true ], [ %b, %cond.false ]
  ret %struct.Box* %4
}

define internal noundef i32 @nested(%struct.Box* noundef nonnull readonly align 8 dereferenceable(16) nocapture %b) #1 {
entry:
  %l.addr = alloca i8*, align 8
  %0 = getelementptr inbounds %struct.Box, %struct.Box* %b, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8, !tbaa !4
  store i8* %1, i8** %l.addr, align 8
  %2 = load i8*, i8** %l.addr, align 8
  %3 = icmp ne i8* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = load i8*, i8** %l.addr, align 8
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %5 = phi i8* [ %4, %cond.true ], [ bitcast ({ i64, [1 x i8] }* @.str.2 to i8*), %cond.false ]
  %6 = call i8* @local(i8* %5)
  %7 = bitcast i8* %6 to i64*
  %8 = load i64, i64* %7, align 8
  %9 = trunc i64 %8 to i32
  ret i32 %9
}

define noundef i32 @nish_main() #3 {
entry:
  %tail.addr = alloca %struct.Box*, align 8
  %head.addr = alloca %struct.Box*, align 8
  %total.addr = alloca i32, align 4
  %k.addr = alloca i32, align 4
  %b.addr = alloca %struct.Box*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 16)
  %1 = bitcast i8* %0 to %struct.Box*
  call void @Box.constructor(%struct.Box* %1, i8* null, %struct.Box* null)
  store %struct.Box* %1, %struct.Box** %tail.addr, align 8
  %2 = call i8* @nish_alloc_struct(i64 16)
  %3 = bitcast i8* %2 to %struct.Box*
  %4 = load %struct.Box*, %struct.Box** %tail.addr, align 8
  call void @Box.constructor(%struct.Box* %3, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*), %struct.Box* %4)
  store %struct.Box* %3, %struct.Box** %head.addr, align 8
  store i32 0, i32* %total.addr, align 4
  store i32 0, i32* %k.addr, align 4
  br label %for.cond

for.cond:
  %5 = load i32, i32* %k.addr, align 4
  %6 = icmp slt i32 %5, 2000
  br i1 %6, label %for.body, label %for.end

for.body:
  %7 = load i32, i32* %k.addr, align 4
  %8 = srem i32 %7, 2
  %9 = icmp eq i32 %8, 0
  br i1 %9, label %cond.true, label %cond.false

cond.true:
  %10 = load %struct.Box*, %struct.Box** %head.addr, align 8
  br label %cond.end

cond.false:
  %11 = load %struct.Box*, %struct.Box** %tail.addr, align 8
  br label %cond.end

cond.end:
  %12 = phi %struct.Box* [ %10, %cond.true ], [ %11, %cond.false ]
  store %struct.Box* %12, %struct.Box** %b.addr, align 8
  %13 = load i32, i32* %total.addr, align 4
  %14 = load i32, i32* %k.addr, align 4
  %15 = srem i32 %14, 5
  %16 = icmp eq i32 %15, 0
  br i1 %16, label %cond.true.1, label %cond.false.1

cond.true.1:
  br label %cond.end.1

cond.false.1:
  br label %cond.end.1

cond.end.1:
  %17 = phi i8* [ null, %cond.true.1 ], [ bitcast ({ i64, [4 x i8] }* @.str.4 to i8*), %cond.false.1 ]
  %18 = call i8* @local(i8* %17)
  %19 = bitcast i8* %18 to i64*
  %20 = load i64, i64* %19, align 8
  %21 = trunc i64 %20 to i32
  %22 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %13, i32 %21)
  %23 = extractvalue { i32, i1 } %22, 0
  %24 = extractvalue { i32, i1 } %22, 1
  br i1 %24, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %23, i32* %total.addr, align 4
  %25 = load i32, i32* %total.addr, align 4
  %26 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %27 = call i8* @field(%struct.Box* %26)
  %28 = bitcast i8* %27 to i64*
  %29 = load i64, i64* %28, align 8
  %30 = trunc i64 %29 to i32
  %31 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %25, i32 %30)
  %32 = extractvalue { i32, i1 } %31, 0
  %33 = extractvalue { i32, i1 } %31, 1
  br i1 %33, label %ovf.fail, label %ovf.ok.1

ovf.ok.1:
  store i32 %32, i32* %total.addr, align 4
  %34 = load i32, i32* %total.addr, align 4
  %35 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %36 = load i32, i32* %k.addr, align 4
  %37 = call %struct.Box* @callResult(%struct.Box* %35, i32 %36)
  %38 = call i8* @field(%struct.Box* %37)
  %39 = bitcast i8* %38 to i64*
  %40 = load i64, i64* %39, align 8
  %41 = trunc i64 %40 to i32
  %42 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %34, i32 %41)
  %43 = extractvalue { i32, i1 } %42, 0
  %44 = extractvalue { i32, i1 } %42, 1
  br i1 %44, label %ovf.fail, label %ovf.ok.2

ovf.ok.2:
  store i32 %43, i32* %total.addr, align 4
  %45 = load i32, i32* %total.addr, align 4
  %46 = load %struct.Box*, %struct.Box** %b.addr, align 8
  %47 = call i32 @nested(%struct.Box* %46)
  %48 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %45, i32 %47)
  %49 = extractvalue { i32, i1 } %48, 0
  %50 = extractvalue { i32, i1 } %48, 1
  br i1 %50, label %ovf.fail, label %ovf.ok.3

ovf.ok.3:
  store i32 %49, i32* %total.addr, align 4
  br label %for.inc

for.inc:
  %51 = load i32, i32* %k.addr, align 4
  %52 = add nsw i32 %51, 1
  store i32 %52, i32* %k.addr, align 4
  br label %for.cond

for.end:
  %53 = load i32, i32* %total.addr, align 4
  %54 = call i8* @nish_str_from_i32(i32 %53)
  call void @nish_print(i8* %54)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0

ovf.fail:
  call void @nish_panic_overflow(i32 0)
  unreachable
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #3 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #6 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!6, !7, !8, !9, !10}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Box", !2, i64 0, !2, i64 8}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 8}
!6 = !{i32 8, !"cf-protection-branch", i32 1}
!7 = !{i32 8, !"cf-protection-return", i32 1}
!8 = !{i32 8, !"branch-target-enforcement", i32 1}
!9 = !{i32 8, !"sign-return-address", i32 1}
!10 = !{i32 4, !"probe-stack", !"inline-asm"}
