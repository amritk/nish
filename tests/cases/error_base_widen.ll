%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" <- \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [17 x i8] } { i64 16, [17 x i8] c"connection reset\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"query failed\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"load failed\00" }, align 8
@.errname.PlainError = linkonce_odr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"Error\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noundef nonnull align 8 i8* @nish_arena_keep(i64 noundef, i8* noundef nonnull align 8) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* %cause, %struct.Error** %2, align 8
  ret void
}

define internal noundef nonnull align 8 i8* @show(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %e) #1 {
entry:
  %0 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  %2 = call i8* @nish_str_concat(i8* %1, i8* bitcast ({ i64, [3 x i8] }* @.str.0 to i8*))
  %3 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 1
  %4 = load i8*, i8** %3, align 8
  %5 = call i8* @nish_str_concat(i8* %2, i8* %4)
  ret i8* %5
}

define internal noundef nonnull align 8 i8* @chain(%struct.DbError* noundef nonnull readonly align 8 dereferenceable(24) nocapture %e) #1 {
entry:
  %c.addr = alloca %struct.Error*, align 8
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %e, i32 0, i32 2
  %1 = load %struct.Error*, %struct.Error** %0, align 8
  store %struct.Error* %1, %struct.Error** %c.addr, align 8
  %2 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %3 = icmp eq %struct.Error* %2, null
  br i1 %3, label %cond.true, label %cond.false

cond.true:
  %4 = bitcast %struct.DbError* %e to %struct.Error*
  %5 = call i64 @nish_arena_mark()
  %6 = call i8* @show(%struct.Error* %4)
  %7 = call i8* @nish_arena_keep(i64 %5, i8* %6)
  br label %cond.end

cond.false:
  %8 = bitcast %struct.DbError* %e to %struct.Error*
  %9 = call i64 @nish_arena_mark()
  %10 = call i8* @show(%struct.Error* %8)
  %11 = call i8* @nish_arena_keep(i64 %9, i8* %10)
  %12 = call i8* @nish_str_concat(i8* %11, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  %13 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %14 = call i64 @nish_arena_mark()
  %15 = call i8* @show(%struct.Error* %13)
  %16 = call i8* @nish_arena_keep(i64 %14, i8* %15)
  %17 = call i8* @nish_str_concat(i8* %12, i8* %16)
  br label %cond.end

cond.end:
  %18 = phi i8* [ %7, %cond.true ], [ %17, %cond.false ]
  ret i8* %18
}

define noundef i32 @nish_main() #1 {
entry:
  %root.addr = alloca %struct.Error*, align 8
  %db.addr = alloca %struct.DbError*, align 8
  %top.addr = alloca %struct.Error*, align 8
  %c.addr = alloca %struct.Error*, align 8
  %widened.addr = alloca %struct.Error*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [17 x i8] }* @.str.2 to i8*), %struct.Error* null)
  store %struct.Error* %0, %struct.Error** %root.addr, align 8
  %1 = call i8* @nish_alloc_struct(i64 24)
  %2 = bitcast i8* %1 to %struct.DbError*
  %3 = load %struct.Error*, %struct.Error** %root.addr, align 8
  call void @DbError.constructor(%struct.DbError* %2, i8* bitcast ({ i64, [13 x i8] }* @.str.3 to i8*), %struct.Error* %3)
  store %struct.DbError* %2, %struct.DbError** %db.addr, align 8
  %4 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %5 = bitcast %struct.DbError* %4 to %struct.Error*
  %6 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [12 x i8] }* @.str.4 to i8*), %struct.Error* %5)
  store %struct.Error* %6, %struct.Error** %top.addr, align 8
  %7 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %8 = call i64 @nish_arena_mark()
  %9 = call i8* @chain(%struct.DbError* %7)
  %10 = call i8* @nish_arena_keep(i64 %8, i8* %9)
  call void @nish_print(i8* %10)
  %11 = load %struct.Error*, %struct.Error** %top.addr, align 8
  %12 = call i64 @nish_arena_mark()
  %13 = call i8* @show(%struct.Error* %11)
  %14 = call i8* @nish_arena_keep(i64 %12, i8* %13)
  %15 = call i8* @nish_str_concat(i8* %14, i8* bitcast ({ i64, [5 x i8] }* @.str.1 to i8*))
  %16 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %17 = call i64 @nish_arena_mark()
  %18 = call i8* @chain(%struct.DbError* %16)
  %19 = call i8* @nish_arena_keep(i64 %17, i8* %18)
  %20 = call i8* @nish_str_concat(i8* %15, i8* %19)
  call void @nish_print(i8* %20)
  %21 = load %struct.Error*, %struct.Error** %top.addr, align 8
  %22 = getelementptr inbounds %struct.Error, %struct.Error* %21, i32 0, i32 2
  %23 = load %struct.Error*, %struct.Error** %22, align 8
  store %struct.Error* %23, %struct.Error** %c.addr, align 8
  %24 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %25 = icmp eq %struct.Error* %24, null
  br i1 %25, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %26 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %27 = bitcast %struct.DbError* %26 to %struct.Error*
  store %struct.Error* %27, %struct.Error** %widened.addr, align 8
  %28 = load %struct.Error*, %struct.Error** %c.addr, align 8
  %29 = load %struct.Error*, %struct.Error** %widened.addr, align 8
  %30 = icmp eq %struct.Error* %28, %29
  br i1 %30, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %31 = phi i32 [ 0, %cond.true ], [ 2, %cond.false ]
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 %31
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
