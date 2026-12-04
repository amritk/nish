%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"socket closed\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"fetch failed\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1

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

define noundef i32 @nish_main() #0 {
entry:
  %inner.addr = alloca %struct.Error*, align 8
  %outer.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [14 x i8] }* @.str.0 to i8*), %struct.Error* null)
  store %struct.Error* %0, %struct.Error** %inner.addr, align 8
  %1 = load %struct.Error*, %struct.Error** %inner.addr, align 8
  %2 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [13 x i8] }* @.str.1 to i8*), %struct.Error* %1)
  store %struct.Error* %2, %struct.Error** %outer.addr, align 8
  %3 = load %struct.Error*, %struct.Error** %outer.addr, align 8
  %4 = getelementptr inbounds %struct.Error, %struct.Error* %3, i32 0, i32 1
  %5 = load i8*, i8** %4, align 8
  %6 = call i8* @nish_str_concat(i8* %5, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %7 = load %struct.Error*, %struct.Error** %inner.addr, align 8
  %8 = getelementptr inbounds %struct.Error, %struct.Error* %7, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %6, i8* %9)
  call void @nish_print(i8* %10)
  %11 = load %struct.Error*, %struct.Error** %outer.addr, align 8
  %12 = getelementptr inbounds %struct.Error, %struct.Error* %11, i32 0, i32 2
  %13 = load %struct.Error*, %struct.Error** %12, align 8
  store %struct.Error* %13, %struct.Error** %c.addr, align 8
  %14 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %15 = icmp eq %struct.Error* %14, null
  br i1 %15, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %16 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %17 = load %struct.Error*, %struct.Error** %inner.addr, align 8
  %18 = icmp eq %struct.Error* %16, %17
  br i1 %18, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %19 = phi i32 [ 0, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %19
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

define internal void @nish.PlainError.constructor(%struct.PlainError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #1 {
entry:
  %0 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [6 x i8] }* @.errname.PlainError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newError(i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %cause)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
