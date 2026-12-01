%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [18 x i8] } { i64 17, [18 x i8] c"permission denied\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"open failed\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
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
  %why.addr = alloca i8*, align 8
  %e.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [18 x i8] }* @.str.0 to i8*), i8** %why.addr, align 8
  %0 = load i8*, i8** %why.addr, align 8
  %1 = call %struct.Error* @nish.newErrorText(i8* bitcast ({ i64, [12 x i8] }* @.str.1 to i8*), i8* %0)
  store %struct.Error* %1, %struct.Error** %e.addr, align 8
  %2 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %3 = getelementptr inbounds %struct.Error, %struct.Error* %2, i32 0, i32 2
  %4 = load %struct.Error*, %struct.Error** %3, align 8
  store %struct.Error* %4, %struct.Error** %c.addr, align 8
  %5 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %6 = icmp eq %struct.Error* %5, null
  br i1 %6, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %7 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %8 = getelementptr inbounds %struct.Error, %struct.Error* %7, i32 0, i32 1
  %9 = load i8*, i8** %8, align 8
  %10 = call i8* @nish_str_concat(i8* %9, i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
  %11 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %12 = getelementptr inbounds %struct.Error, %struct.Error* %11, i32 0, i32 0
  %13 = load i8*, i8** %12, align 8
  %14 = call i8* @nish_str_concat(i8* %10, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [3 x i8] }* @.str.3 to i8*))
  %16 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %17 = getelementptr inbounds %struct.Error, %struct.Error* %16, i32 0, i32 1
  %18 = load i8*, i8** %17, align 8
  %19 = call i8* @nish_str_concat(i8* %15, i8* %18)
  call void @nish_print(i8* %19)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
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
  store i8* bitcast ({ i64, [6 x i8] }* @.str.4 to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.PlainError, %struct.PlainError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.textError(i8* noundef nonnull noalias readonly align 8 %text) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %text, %struct.Error* null)
  %2 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %2
}

define internal noundef nonnull align 8 dereferenceable(24) %struct.Error* @nish.newErrorText(i8* noundef nonnull noalias readonly align 8 %message, i8* noundef nonnull noalias readonly align 8 %cause) #1 {
entry:
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.PlainError*
  %2 = call %struct.Error* @nish.textError(i8* %cause)
  call void @nish.PlainError.constructor(%struct.PlainError* %1, i8* %message, %struct.Error* %2)
  %3 = bitcast %struct.PlainError* %1 to %struct.Error*
  ret %struct.Error* %3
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
