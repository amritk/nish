%struct.nish_result.void.str = type { i1, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [22 x i8] } { i64 21, [22 x i8] c"port must be positive\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [14 x i8] } { i64 13, [14 x i8] c"443 is a port\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [5 x i8] } { i64 4, [5 x i8] c"done\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_panic_chain(i8* noundef nonnull readonly align 8 nocapture, i8* readonly nocapture, i8* readonly nocapture, i8* readonly nocapture) #3

define internal noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef %size) #4 {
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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.void.str* @checkPort(i32 noundef %port) #0 {
entry:
  %0 = icmp sle i32 %port, 0
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.nish_result.void.str*
  %3 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %2, i32 0, i32 0
  store i1 false, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %2, i32 0, i32 1
  store i8* bitcast ({ i64, [22 x i8] }* @.str.0 to i8*), i8** %4, align 8
  ret %struct.nish_result.void.str* %2

if.end:
  %5 = call i8* @nish_alloc_struct(i64 16)
  %6 = bitcast i8* %5 to %struct.nish_result.void.str*
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %6, i32 0, i32 0
  store i1 true, i1* %7, align 1
  ret %struct.nish_result.void.str* %6
}

define noundef i32 @nish_main() #1 {
entry:
  %bad.addr = alloca %struct.nish_result.void.str*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call %struct.nish_result.void.str* @checkPort(i32 0)
  store %struct.nish_result.void.str* %0, %struct.nish_result.void.str** %bad.addr, align 8
  %1 = load %struct.nish_result.void.str*, %struct.nish_result.void.str** %bad.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_result.void.str*, %struct.nish_result.void.str** %bad.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %6, i32 0, i32 1
  %8 = load i8*, i8** %7, align 8
  call void @nish_print(i8* %8)
  br label %if.end

if.end:
  %9 = call %struct.nish_result.void.str* @checkPort(i32 443)
  %10 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %9, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  br i1 %11, label %res.ok, label %res.panic

res.panic:
  %12 = getelementptr inbounds %struct.nish_result.void.str, %struct.nish_result.void.str* %9, i32 0, i32 1
  %13 = load i8*, i8** %12, align 8
  call void @nish_panic_chain(i8* bitcast ({ i64, [14 x i8] }* @.str.1 to i8*), i8* %13, i8* null, i8* null)
  unreachable

res.ok:
  call void @nish_print(i8* bitcast ({ i64, [5 x i8] }* @.str.2 to i8*))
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
attributes #2 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #3 = { nounwind noreturn cold "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
