%struct.Named = type { i8* }
%struct.DbError = type { i8*, i8*, %struct.Error* }
%struct.Error = type { i8*, i8*, %struct.Error* }
%struct.FailureField = type { i8*, i8* }
%struct.PublicFailure = type { i8*, i8* }
%struct.PlainError = type { i8*, i8*, %struct.Error* }
%struct.nish_array = type { i64, i64, i8* }

@.errname.DbError = linkonce_odr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"DbError\00" }, align 8
@.str.0 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"query failed\00" }, align 8

declare void @nish_free_arena() #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1

define internal noundef nonnull align 8 i8* @asError(%struct.Error* noundef nonnull readonly align 8 dereferenceable(24) nocapture %e) #0 {
entry:
  %0 = getelementptr inbounds %struct.Error, %struct.Error* %e, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  ret i8* %1
}

define internal noundef nonnull align 8 i8* @asNamed(%struct.Named* noundef nonnull readonly align 8 dereferenceable(8) nocapture %n) #0 {
entry:
  %0 = getelementptr inbounds %struct.Named, %struct.Named* %n, i32 0, i32 0
  %1 = load i8*, i8** %0, align 8
  ret i8* %1
}

define noundef i32 @nish_main() #1 {
entry:
  %db.addr = alloca %struct.DbError*, align 8
  %DbError.obj = alloca %struct.DbError, align 8
  %e.addr = alloca %struct.Error*, align 8
  %n.addr = alloca %struct.Named*, align 8
  %0 = getelementptr inbounds %struct.DbError, %struct.DbError* %DbError.obj, i32 0, i32 0
  store i8* bitcast ({ i64, [8 x i8] }* @.errname.DbError to i8*), i8** %0, align 8
  %1 = getelementptr inbounds %struct.DbError, %struct.DbError* %DbError.obj, i32 0, i32 1
  store i8* bitcast ({ i64, [13 x i8] }* @.str.0 to i8*), i8** %1, align 8
  %2 = getelementptr inbounds %struct.DbError, %struct.DbError* %DbError.obj, i32 0, i32 2
  store %struct.Error* null, %struct.Error** %2, align 8
  store %struct.DbError* %DbError.obj, %struct.DbError** %db.addr, align 8
  %3 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %4 = bitcast %struct.DbError* %3 to %struct.Error*
  store %struct.Error* %4, %struct.Error** %e.addr, align 8
  %5 = load %struct.DbError*, %struct.DbError** %db.addr, align 8
  %6 = bitcast %struct.DbError* %5 to %struct.Named*
  store %struct.Named* %6, %struct.Named** %n.addr, align 8
  %7 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %8 = call i8* @asError(%struct.Error* %7)
  call void @nish_print(i8* %8)
  %9 = load %struct.Named*, %struct.Named** %n.addr, align 8
  %10 = call i8* @asNamed(%struct.Named* %9)
  call void @nish_print(i8* %10)
  %11 = load %struct.Error*, %struct.Error** %e.addr, align 8
  %12 = call i8* @asError(%struct.Error* %11)
  %13 = load %struct.Named*, %struct.Named** %n.addr, align 8
  %14 = call i8* @asNamed(%struct.Named* %13)
  %15 = call zeroext i1 @nish_str_eq(i8* %12, i8* %14)
  br i1 %15, label %cond.true, label %cond.false

cond.true:
  br label %cond.end

cond.false:
  br label %cond.end

cond.end:
  %16 = phi i32 [ 0, %cond.true ], [ 1, %cond.false ]
  ret i32 %16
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
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
