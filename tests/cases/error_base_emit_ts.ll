%struct.ParseError = type { i8*, i8*, %struct.Error*, i32 }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_result.i32.$ParseError = type { i1, i32, %struct.ParseError* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.ParseError = linkonce_odr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"ParseError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"empty input\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"nothing read\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" at \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"none\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal void @ParseError.constructor(%struct.ParseError* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, i32 noundef %offset, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [11 x i8] }* @.errname.ParseError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %this, i32 0, i32 3
  store i32 %offset, i32* %2, align 4
  %3 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %3, align 8
  ret void
}

define internal { i1, i64, i8* } @parse(i8* noundef nonnull noalias readonly align 8 nocapture %text) #0 {
entry:
  %0 = bitcast i8* %text to i64*
  %1 = load i64, i64* %0, align 8
  %2 = trunc i64 %1 to i32
  %3 = icmp eq i32 %2, 0
  br i1 %3, label %if.then, label %if.end

if.then:
  %4 = call i8* @nish_alloc_struct(i64 32)
  %5 = bitcast i8* %4 to %struct.ParseError*
  %6 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [13 x i8] }* @.str.1 to i8*), %struct.Error* null)
  call void @ParseError.constructor(%struct.ParseError* %5, i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), i32 0, %struct.Error* %6)
  %7 = bitcast %struct.ParseError* %5 to i8*
  %8 = insertvalue { i1, i64, i8* } { i1 false, i64 undef, i8* undef }, i8* %7, 2
  ret { i1, i64, i8* } %8

if.end:
  %9 = bitcast i8* %text to i64*
  %10 = load i64, i64* %9, align 8
  %11 = trunc i64 %10 to i32
  %12 = zext i32 %11 to i64
  %13 = insertvalue { i1, i64, i8* } { i1 true, i64 undef, i8* undef }, i64 %12, 1
  ret { i1, i64, i8* } %13
}

define noundef i32 @nish_main() #1 {
entry:
  %r.addr = alloca %struct.nish_result.i32.$ParseError*, align 8
  %nish_result.i32.$ParseError.obj = alloca %struct.nish_result.i32.$ParseError, align 8
  %e.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call { i1, i64, i8* } @parse(i8* bitcast ({ i64, [1 x i8] }* @.str.2 to i8*))
  %1 = extractvalue { i1, i64, i8* } %0, 0
  %2 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %nish_result.i32.$ParseError.obj, i32 0, i32 0
  store i1 %1, i1* %2, align 1
  %3 = extractvalue { i1, i64, i8* } %0, 1
  %4 = trunc i64 %3 to i32
  %5 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %nish_result.i32.$ParseError.obj, i32 0, i32 1
  store i32 %4, i32* %5, align 4
  %6 = extractvalue { i1, i64, i8* } %0, 2
  %7 = bitcast i8* %6 to %struct.ParseError*
  %8 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %nish_result.i32.$ParseError.obj, i32 0, i32 2
  store %struct.ParseError* %7, %struct.ParseError** %8, align 8
  store %struct.nish_result.i32.$ParseError* %nish_result.i32.$ParseError.obj, %struct.nish_result.i32.$ParseError** %r.addr, align 8
  %9 = load %struct.nish_result.i32.$ParseError*, %struct.nish_result.i32.$ParseError** %r.addr, align 8
  %10 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  br i1 %11, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %12 = load %struct.nish_result.i32.$ParseError*, %struct.nish_result.i32.$ParseError** %r.addr, align 8
  %13 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %12, i32 0, i32 2
  %14 = load %struct.ParseError*, %struct.ParseError** %13, align 8
  %15 = bitcast %struct.ParseError* %14 to %struct.Error*
  store %struct.Error* %15, %struct.Error** %e.addr, align 8
  %16 = load %struct.nish_result.i32.$ParseError*, %struct.nish_result.i32.$ParseError** %r.addr, align 8
  %17 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %16, i32 0, i32 2
  %18 = load %struct.ParseError*, %struct.ParseError** %17, align 8
  %19 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %18, i32 0, i32 2
  %20 = load %struct.Error*, %struct.Error** %19, align 8
  store %struct.Error* %20, %struct.Error** %c.addr, align 8
  %21 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %22 = getelementptr inbounds %struct.Error, %struct.Error* %21, i32 0, i32 0
  %23 = load i8*, i8** %22, align 8
  %24 = call i8* @nish_str_concat(i8* %23, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*))
  %25 = load %struct.nish_result.i32.$ParseError*, %struct.nish_result.i32.$ParseError** %r.addr, align 8
  %26 = getelementptr inbounds %struct.nish_result.i32.$ParseError, %struct.nish_result.i32.$ParseError* %25, i32 0, i32 2
  %27 = load %struct.ParseError*, %struct.ParseError** %26, align 8
  %28 = getelementptr inbounds %struct.ParseError, %struct.ParseError* %27, i32 0, i32 3
  %29 = load i32, i32* %28, align 4
  %30 = call i8* @nish_str_from_i32(i32 %29)
  %31 = call i8* @nish_str_concat(i8* %24, i8* %30)
  %32 = call i8* @nish_str_concat(i8* %31, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %33 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %34 = getelementptr inbounds %struct.Error, %struct.Error* %33, i32 0, i32 1
  %35 = load i8*, i8** %34, align 8
  %36 = call i8* @nish_str_concat(i8* %32, i8* %35)
  call void @nish_print(i8* %36)
  %37 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %38 = icmp eq %struct.Error* %37, null
  br i1 %38, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  %39 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %40 = getelementptr inbounds %struct.Error, %struct.Error* %39, i32 0, i32 0
  %41 = load i8*, i8** %40, align 8
  %42 = call i8* @nish_str_concat(i8* %41, i8* bitcast ({ i64, [3 x i8] }* @.str.4 to i8*))
  %43 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %44 = getelementptr inbounds %struct.Error, %struct.Error* %43, i32 0, i32 1
  %45 = load i8*, i8** %44, align 8
  %46 = call i8* @nish_str_concat(i8* %42, i8* %45)
  br label %cond.end

cond.end:
  %47 = phi i8* [ bitcast ({ i64, [5 x i8] }* @.str.5 to i8*), %cond.true ], [ %46, %cond.false ]
  call void @nish_print(i8* %47)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.PlainError.constructor(%struct.PlainError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.errname.PlainError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newError(i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %cause)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
