%struct.Named = type {}
%struct.P = type { i8* }
%struct.Q = type { i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"name-\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"p\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"q\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"-junk-junk\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c" \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #4
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #2
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1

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

define internal noundef nonnull align 8 i8* @P.name(%struct.P* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this) #0 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  ret i8* %1
}

define internal void @P.rename(%struct.P* noundef nonnull align 8 dereferenceable(8) nocapture %this, i8* noundef nonnull noalias readonly align 8 %s) #1 {
entry:
  %0 = getelementptr inbounds %struct.P, %struct.P* %this, i32 0, i32 0
  store i8* %s, i8** %0, align 8
  ret void
}

define internal noundef nonnull align 8 i8* @Q.name(%struct.Q* noundef nonnull readonly align 8 dereferenceable(16) nocapture %this) #2 {
entry:
  %0 = getelementptr inbounds %struct.Q, %struct.Q* %this, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = getelementptr inbounds %struct.Q, %struct.Q* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4
  %4 = call i8* @nish_str_from_i32(i32 %3)
  %5 = call i8* @nish_str_concat(i8* %1, i8* %4)
  ret i8* %5
}

define internal void @Q.rename(%struct.Q* noundef nonnull align 8 dereferenceable(16) nocapture %this, i8* noundef nonnull noalias readonly align 8 %s) #1 {
entry:
  %0 = getelementptr inbounds %struct.Q, %struct.Q* %this, i32 0, i32 0
  store i8* %s, i8** %0, align 8
  %1 = getelementptr inbounds %struct.Q, %struct.Q* %this, i32 0, i32 1
  store i32 1, i32* %1, align 4
  ret void
}

define internal void @set({ i32, %struct.Named* } noundef %d, i32 noundef %k) #2 {
entry:
  %0 = call i8* @nish_str_from_i32(i32 %k)
  %1 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %0)
  call void @$dyn.0.Named.rename.0({ i32, %struct.Named* } %d, i8* %1)
  ret void
}

define internal noundef { i32, %struct.Named* } @pick({ i32, %struct.Named* } noundef %a, { i32, %struct.Named* } noundef %b, i32 noundef %k) #3 {
entry:
  %0 = icmp eq i32 %k, 0
  br i1 %0, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %1 = phi { i32, %struct.Named* } [ %a, %cond.true ], [ %b, %cond.false ]
  ret { i32, %struct.Named* } %1
}

define noundef i32 @nish_main() #2 {
entry:
  %p.addr = alloca %struct.P*, align 8
  %q.addr = alloca %struct.Q*, align 8
  %before.addr = alloca i8*, align 8
  %i.addr = alloca i32, align 4
  %junk.addr = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 8)
  %1 = bitcast i8* %0 to %struct.P*
  %2 = getelementptr inbounds %struct.P, %struct.P* %1, i32 0, i32 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.1 to i8*), i8** %2, align 8
  store %struct.P* %1, %struct.P** %p.addr, align 8
  %3 = call i8* @nish_alloc_struct(i64 16)
  %4 = bitcast i8* %3 to %struct.Q*
  %5 = getelementptr inbounds %struct.Q, %struct.Q* %4, i32 0, i32 0
  store i8* bitcast ({ i64, [2 x i8] }* @.str.2 to i8*), i8** %5, align 8
  %6 = getelementptr inbounds %struct.Q, %struct.Q* %4, i32 0, i32 1
  store i32 0, i32* %6, align 4
  store %struct.Q* %4, %struct.Q** %q.addr, align 8
  %7 = load %struct.P*, %struct.P** %p.addr, align 8
  %8 = getelementptr inbounds %struct.P, %struct.P* %7, i32 0, i32 0
  %9 = load i8*, i8** %8, align 8
  store i8* %9, i8** %before.addr, align 8
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %10 = load i32, i32* %i.addr, align 4
  %11 = icmp slt i32 %10, 3
  br i1 %11, label %for.body, label %for.end

for.body:
  %12 = load %struct.P*, %struct.P** %p.addr, align 8
  %13 = bitcast %struct.P* %12 to %struct.Named*
  %14 = insertvalue { i32, %struct.Named* } undef, i32 1, 0
  %15 = insertvalue { i32, %struct.Named* } %14, %struct.Named* %13, 1
  %16 = load i32, i32* %i.addr, align 4
  call void @set({ i32, %struct.Named* } %15, i32 %16)
  %17 = load %struct.Q*, %struct.Q** %q.addr, align 8
  %18 = bitcast %struct.Q* %17 to %struct.Named*
  %19 = insertvalue { i32, %struct.Named* } undef, i32 2, 0
  %20 = insertvalue { i32, %struct.Named* } %19, %struct.Named* %18, 1
  %21 = load i32, i32* %i.addr, align 4
  %22 = mul nsw i32 %21, 10
  call void @set({ i32, %struct.Named* } %20, i32 %22)
  br label %for.inc

for.inc:
  %23 = load i32, i32* %i.addr, align 4
  %24 = add nsw i32 %23, 1
  store i32 %24, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %25 = load i8*, i8** %before.addr, align 8
  %26 = call i8* @nish_str_concat(i8* %25, i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  store i8* %26, i8** %junk.addr, align 8
  %27 = load %struct.P*, %struct.P** %p.addr, align 8
  %28 = call i8* @P.name(%struct.P* %27)
  %29 = call i8* @nish_str_concat(i8* %28, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %30 = load %struct.Q*, %struct.Q** %q.addr, align 8
  %31 = call i64 @nish_arena_mark()
  %32 = call i8* @Q.name(%struct.Q* %30)
  %33 = call i8* @nish_arena_keep(i64 %31, i8* %32)
  %34 = call i8* @nish_str_concat(i8* %29, i8* %33)
  %35 = call i8* @nish_str_concat(i8* %34, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %36 = load %struct.P*, %struct.P** %p.addr, align 8
  %37 = bitcast %struct.P* %36 to %struct.Named*
  %38 = insertvalue { i32, %struct.Named* } undef, i32 1, 0
  %39 = insertvalue { i32, %struct.Named* } %38, %struct.Named* %37, 1
  %40 = load %struct.Q*, %struct.Q** %q.addr, align 8
  %41 = bitcast %struct.Q* %40 to %struct.Named*
  %42 = insertvalue { i32, %struct.Named* } undef, i32 2, 0
  %43 = insertvalue { i32, %struct.Named* } %42, %struct.Named* %41, 1
  %44 = call { i32, %struct.Named* } @pick({ i32, %struct.Named* } %39, { i32, %struct.Named* } %43, i32 0)
  %45 = call i64 @nish_arena_mark()
  %46 = call i8* @$dyn.0.Named.name.1({ i32, %struct.Named* } %44)
  %47 = call i8* @nish_arena_keep(i64 %45, i8* %46)
  %48 = call i8* @nish_str_concat(i8* %35, i8* %47)
  %49 = call i8* @nish_str_concat(i8* %48, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %50 = load %struct.P*, %struct.P** %p.addr, align 8
  %51 = bitcast %struct.P* %50 to %struct.Named*
  %52 = insertvalue { i32, %struct.Named* } undef, i32 1, 0
  %53 = insertvalue { i32, %struct.Named* } %52, %struct.Named* %51, 1
  %54 = load %struct.Q*, %struct.Q** %q.addr, align 8
  %55 = bitcast %struct.Q* %54 to %struct.Named*
  %56 = insertvalue { i32, %struct.Named* } undef, i32 2, 0
  %57 = insertvalue { i32, %struct.Named* } %56, %struct.Named* %55, 1
  %58 = call { i32, %struct.Named* } @pick({ i32, %struct.Named* } %53, { i32, %struct.Named* } %57, i32 1)
  %59 = call i64 @nish_arena_mark()
  %60 = call i8* @$dyn.0.Named.name.1({ i32, %struct.Named* } %58)
  %61 = call i8* @nish_arena_keep(i64 %59, i8* %60)
  %62 = call i8* @nish_str_concat(i8* %49, i8* %61)
  %63 = call i8* @nish_str_concat(i8* %62, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %64 = load i8*, i8** %junk.addr, align 8
  %65 = call i8* @nish_str_concat(i8* %63, i8* %64)
  %66 = call i8* @nish_str_concat(i8* %65, i8* bitcast ({ i64, [2 x i8] }* @.str.4 to i8*))
  %67 = load %struct.P*, %struct.P** %p.addr, align 8
  %68 = getelementptr inbounds %struct.P, %struct.P* %67, i32 0, i32 0
  %69 = load i8*, i8** %68, align 8
  %70 = call i8* @nish_str_concat(i8* %66, i8* %69)
  call void @nish_print(i8* %70)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define internal void @$dyn.0.Named.rename.0({ i32, %struct.Named* } noundef %this, i8* noundef nonnull noalias readonly align 8 %$a0) #1 {
entry:
  %0 = extractvalue { i32, %struct.Named* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Named* } %this, 1
  %2 = bitcast %struct.Named* %1 to %struct.P*
  call void @P.rename(%struct.P* %2, i8* %$a0)
  ret void

sw.default:
  %3 = extractvalue { i32, %struct.Named* } %this, 1
  %4 = bitcast %struct.Named* %3 to %struct.Q*
  call void @Q.rename(%struct.Q* %4, i8* %$a0)
  ret void
}

define internal noundef nonnull align 8 i8* @$dyn.0.Named.name.1({ i32, %struct.Named* } noundef %this) #2 {
entry:
  %0 = extractvalue { i32, %struct.Named* } %this, 0
  switch i32 %0, label %sw.default [
    i32 1, label %sw.case
  ]

sw.case:
  %1 = extractvalue { i32, %struct.Named* } %this, 1
  %2 = bitcast %struct.Named* %1 to %struct.P*
  %3 = call i8* @P.name(%struct.P* %2)
  ret i8* %3

sw.default:
  %4 = extractvalue { i32, %struct.Named* } %this, 1
  %5 = bitcast %struct.Named* %4 to %struct.Q*
  %6 = call i64 @nish_arena_mark()
  %7 = call i8* @Q.name(%struct.Q* %5)
  %8 = call i8* @nish_arena_keep(i64 %6, i8* %7)
  ret i8* %8
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readonly "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }
attributes #3 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #4 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #5 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
