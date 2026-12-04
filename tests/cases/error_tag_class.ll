%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.NetError = type { i8*, i8*, %struct.Error* }
%struct.Person = type { i8* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.errname.NetError = linkonce_odr constant { i64, [9 x i8] } { i64 8, [9 x i8] c"NetError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"query failed\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"reset\00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"plain\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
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

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %2, align 8
  ret void
}

define internal void @NetError.constructor(%struct.NetError* noundef nonnull noalias align 8 dereferenceable(24) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, %struct.Error* noundef align 8 %cause) #0 {
entry:
  %0 = getelementptr inbounds %struct.NetError, %struct.NetError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [9 x i8] }* @.errname.NetError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.NetError, %struct.NetError* %this, i32 0, i32 1
  store i8* %message, i8** %1, align 8
  %2 = getelementptr inbounds %struct.NetError, %struct.NetError* %this, i32 0, i32 2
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

define noundef i32 @nish_main() #1 {
entry:
  %db.addr = alloca %struct.DbError*, align 8
  %net.addr = alloca %struct.Error*, align 8
  %NetError.obj = alloca %struct.NetError, align 8
  %Person.obj = alloca %struct.Person, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @nish_alloc_struct(i64 24)
  %1 = bitcast i8* %0 to %struct.DbError*
  call void @DbError.constructor(%struct.DbError* %1, i8* bitcast ({ i64, [13 x i8] }* @.str.1 to i8*))
  store %struct.DbError* %1, %struct.DbError** %db.addr, align 8
  %2 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %3 = bitcast %struct.DbError* %2 to %struct.Error*
  call void @NetError.constructor(%struct.NetError* %NetError.obj, i8* bitcast ({ i64, [6 x i8] }* @.str.2 to i8*), %struct.Error* %3)
  %4 = bitcast %struct.NetError* %NetError.obj to %struct.Error*
  store %struct.Error* %4, %struct.Error** %net.addr, align 8
  %5 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %6 = bitcast %struct.DbError* %5 to %struct.Error*
  %7 = call i64 @nish_arena_mark()
  %8 = call i8* @show(%struct.Error* %6)
  %9 = call i8* @nish_arena_keep(i64 %7, i8* %8)
  call void @nish_print(i8* %9)
  %10 = load %struct.Error*, %struct.Error** %net.addr, align 8
  %11 = call i64 @nish_arena_mark()
  %12 = call i8* @show(%struct.Error* %10)
  %13 = call i8* @nish_arena_keep(i64 %11, i8* %12)
  call void @nish_print(i8* %13)
  %14 = call %struct.Error* @nish.newError(i8* bitcast ({ i64, [6 x i8] }* @.str.3 to i8*), %struct.Error* null)
  %15 = call i64 @nish_arena_mark()
  %16 = call i8* @show(%struct.Error* %14)
  %17 = call i8* @nish_arena_keep(i64 %15, i8* %16)
  call void @nish_print(i8* %17)
  %18 = getelementptr inbounds %struct.Person, %struct.Person* %Person.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.str.4 to i8*), i8** %18, align 8, !tbaa !4
  %19 = getelementptr inbounds %struct.Person, %struct.Person* %Person.obj, i32 0, i32 0
  %20 = load i8*, i8** %19, align 8, !tbaa !4
  call void @nish_print(i8* %20)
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

!llvm.module.flags = !{!5, !6, !7, !8, !9}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"ptr", !1, i64 0}
!3 = !{!"Person", !2, i64 0}
!4 = !{!3, !2, i64 0}
!5 = !{i32 8, !"cf-protection-branch", i32 1}
!6 = !{i32 8, !"cf-protection-return", i32 1}
!7 = !{i32 8, !"branch-target-enforcement", i32 1}
!8 = !{i32 8, !"sign-return-address", i32 1}
!9 = !{i32 4, !"probe-stack", !"inline-asm"}
