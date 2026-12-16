%struct.Account = type { i32, i32 }

@.str.0 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"true\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"false\00" }, align 8

declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0
declare extern_weak void @nish_panic_overflow(i32 noundef) #3
declare { i32, i1 } @llvm.ssub.with.overflow.i32(i32, i32) #2

define internal void @Account.constructor(%struct.Account* noundef nonnull noalias align 8 dereferenceable(8) nocapture %this, i32 noundef %balance, i32 noundef %fee) #0 {
entry:
  %0 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  store i32 %balance, i32* %0, align 4, !tbaa !4
  %1 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 1
  store i32 %fee, i32* %1, align 4, !tbaa !5
  ret void
}

define internal void @Account.charge(%struct.Account* noundef nonnull align 8 dereferenceable(8) nocapture %this) #1 {
entry:
  %0 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 1
  %3 = load i32, i32* %2, align 4, !tbaa !5
  %4 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %1, i32 %3)
  %5 = extractvalue { i32, i1 } %4, 0
  %6 = extractvalue { i32, i1 } %4, 1
  br i1 %6, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %5, i32* %0, align 4, !tbaa !4
  ret void

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef zeroext i1 @Account.withdraw(%struct.Account* noundef nonnull align 8 dereferenceable(8) nocapture %this, i32 noundef %amount) #1 {
entry:
  %0 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  %1 = load i32, i32* %0, align 4, !tbaa !4
  %2 = icmp sgt i32 %amount, %1
  br i1 %2, label %if.then, label %if.end

if.then:
  ret i1 false

if.end:
  %3 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  %4 = load i32, i32* %3, align 4, !tbaa !4
  %5 = call { i32, i1 } @llvm.ssub.with.overflow.i32(i32 %4, i32 %amount)
  %6 = extractvalue { i32, i1 } %5, 0
  %7 = extractvalue { i32, i1 } %5, 1
  br i1 %7, label %ovf.fail, label %ovf.ok

ovf.ok:
  store i32 %6, i32* %3, align 4, !tbaa !4
  call void @Account.charge(%struct.Account* %this)
  ret i1 true

ovf.fail:
  call void @nish_panic_overflow(i32 1)
  unreachable
}

define internal noundef i32 @Account.drain(%struct.Account* noundef nonnull align 8 dereferenceable(8) nocapture %this, i32 noundef %step) #1 {
entry:
  %0 = call i1 @Account.withdraw(%struct.Account* %this, i32 %step)
  %1 = xor i1 %0, true
  br i1 %1, label %if.then, label %if.end

if.then:
  %2 = getelementptr inbounds %struct.Account, %struct.Account* %this, i32 0, i32 0
  %3 = load i32, i32* %2, align 4, !tbaa !4
  ret i32 %3

if.end:
  %4 = call i32 @Account.drain(%struct.Account* %this, i32 %step)
  ret i32 %4
}

define internal noundef zeroext i1 @Account.same(%struct.Account* noundef nonnull readonly align 8 dereferenceable(8) nocapture %this, %struct.Account* noundef nonnull readonly align 8 dereferenceable(8) nocapture %other) #2 {
entry:
  %0 = icmp eq %struct.Account* %this, %other
  ret i1 %0
}

define noundef i32 @nish_main() #1 {
entry:
  %a.addr = alloca %struct.Account*, align 8
  %Account.obj = alloca %struct.Account, align 8
  %Account.obj.1 = alloca %struct.Account, align 8
  %arena.mark = call i64 @nish_arena_mark()
  call void @Account.constructor(%struct.Account* %Account.obj, i32 100, i32 1)
  store %struct.Account* %Account.obj, %struct.Account** %a.addr, align 8
  %0 = load %struct.Account*, %struct.Account** %a.addr, align 8
  %1 = call i1 @Account.withdraw(%struct.Account* %0, i32 30)
  %2 = select i1 %1, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %2)
  %3 = load %struct.Account*, %struct.Account** %a.addr, align 8
  %4 = getelementptr inbounds %struct.Account, %struct.Account* %3, i32 0, i32 0
  %5 = load i32, i32* %4, align 4, !tbaa !4
  %6 = call i8* @nish_str_from_i32(i32 %5)
  call void @nish_print(i8* %6)
  %7 = load %struct.Account*, %struct.Account** %a.addr, align 8
  %8 = call i32 @Account.drain(%struct.Account* %7, i32 20)
  %9 = call i8* @nish_str_from_i32(i32 %8)
  call void @nish_print(i8* %9)
  %10 = load %struct.Account*, %struct.Account** %a.addr, align 8
  %11 = load %struct.Account*, %struct.Account** %a.addr, align 8
  %12 = call i1 @Account.same(%struct.Account* %10, %struct.Account* %11)
  %13 = select i1 %12, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %13)
  %14 = load %struct.Account*, %struct.Account** %a.addr, align 8
  call void @Account.constructor(%struct.Account* %Account.obj.1, i32 1, i32 1)
  %15 = call i1 @Account.same(%struct.Account* %14, %struct.Account* %Account.obj.1)
  %16 = select i1 %15, i8* bitcast ({ i64, [5 x i8] }* @.str.0 to i8*), i8* bitcast ({ i64, [6 x i8] }* @.str.1 to i8*)
  call void @nish_print(i8* %16)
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
attributes #2 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }

!llvm.module.flags = !{!6, !7, !8, !9, !10}
!0 = !{!"nish TBAA"}
!1 = !{!"omnipotent char", !0, i64 0}
!2 = !{!"i32", !1, i64 0}
!3 = !{!"Account", !2, i64 0, !2, i64 4}
!4 = !{!3, !2, i64 0}
!5 = !{!3, !2, i64 4}
!6 = !{i32 8, !"cf-protection-branch", i32 1}
!7 = !{i32 8, !"cf-protection-return", i32 1}
!8 = !{i32 8, !"branch-target-enforcement", i32 1}
!9 = !{i32 8, !"sign-return-address", i32 1}
!10 = !{i32 4, !"probe-stack", !"inline-asm"}
