%struct.DbError = type { i8*, i8*, %struct.Error*, i8* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [12 x i8] } { i64 11, [12 x i8] c"row missing\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"users\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [3 x i8] } { i64 2, [3 x i8] c": \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c" in \00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0

define internal void @DbError.constructor(%struct.DbError* noundef nonnull noalias align 8 dereferenceable(32) nocapture %this, i8* noundef nonnull noalias readonly align 8 %message, i8* noundef nonnull noalias readonly align 8 %table) #0 {
entry:
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 1
  store i8* %message, i8** %2, align 8
  %3 = getelementptr inbounds %struct.DbError, %struct.DbError* %this, i32 0, i32 3
  store i8* %table, i8** %3, align 8
  ret void
}

define noundef i32 @nish_main() #1 {
entry:
  %e.addr = alloca %struct.DbError*, align 8
  %DbError.obj = alloca %struct.DbError, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @DbError.constructor(%struct.DbError* %DbError.obj, i8* bitcast ({ i64, [12 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*))
  store %struct.DbError* %DbError.obj, %struct.DbError** %e.addr, align 8
  %0 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %0, i32 0, i32 0
  %2 = load i8*, i8** %1, align 8
  %3 = call i8* @nish_str_concat(i8* %2, i8* bitcast ({ i64, [3 x i8] }* @.str.2 to i8*))
  %4 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %5 = getelementptr inbounds %struct.DbError, %struct.DbError* %4, i32 0, i32 1
  %6 = load i8*, i8** %5, align 8
  %7 = call i8* @nish_str_concat(i8* %3, i8* %6)
  %8 = call i8* @nish_str_concat(i8* %7, i8* bitcast ({ i64, [5 x i8] }* @.str.3 to i8*))
  %9 = load %struct.DbError*, %struct.DbError** %e.addr, align 8
  %10 = getelementptr inbounds %struct.DbError, %struct.DbError* %9, i32 0, i32 3
  %11 = load i8*, i8** %10, align 8
  %12 = call i8* @nish_str_concat(i8* %8, i8* %11)
  call void @nish_print(i8* %12)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #1 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #1 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
