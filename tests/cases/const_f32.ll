declare void @nish_free_arena() #1
declare noundef i64 @nish_arena_mark() #1
declare void @nish_arena_release(i64 noundef) #1
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_from_f64(double noundef) #1

define internal noundef i32 @countBelow(i32 noundef %limit) #0 {
entry:
  %n.addr = alloca i32, align 4
  %d.addr = alloca float, align 4
  %i.addr = alloca i32, align 4
  store i32 0, i32* %n.addr, align 4
  store float 0x0000000000000000, float* %d.addr, align 4
  store i32 0, i32* %i.addr, align 4
  br label %for.cond

for.cond:
  %0 = load i32, i32* %i.addr, align 4
  %1 = icmp slt i32 %0, %limit
  br i1 %1, label %for.body, label %for.end

for.body:
  %2 = load float, float* %d.addr, align 4
  %3 = load float, float* %d.addr, align 4
  %4 = fmul float %2, %3
  %5 = fcmp olt float %4, 0x40A3880000000000
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load i32, i32* %n.addr, align 4
  %7 = add nsw i32 %6, 1
  store i32 %7, i32* %n.addr, align 4
  br label %if.end

if.end:
  %8 = load float, float* %d.addr, align 4
  %9 = fadd float %8, 0x3FF0000000000000
  store float %9, float* %d.addr, align 4
  br label %for.inc

for.inc:
  %10 = load i32, i32* %i.addr, align 4
  %11 = add nsw i32 %10, 1
  store i32 %11, i32* %i.addr, align 4
  br label %for.cond

for.end:
  %12 = load i32, i32* %n.addr, align 4
  ret i32 %12
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i32 @countBelow(i32 100)
  %1 = call i8* @nish_str_from_i32(i32 %0)
  call void @nish_print(i8* %1)
  %2 = fpext float 0x3FB99999A0000000 to double
  %3 = call i8* @nish_str_from_f64(double %2)
  call void @nish_print(i8* %3)
  %4 = fpext float 0x3FD3333340000000 to double
  %5 = call i8* @nish_str_from_f64(double %4)
  call void @nish_print(i8* %5)
  %6 = fpext float 0x4170000000000000 to double
  %7 = call i8* @nish_str_from_f64(double %6)
  call void @nish_print(i8* %7)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #2 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind willreturn readnone "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #2 = { nounwind "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
