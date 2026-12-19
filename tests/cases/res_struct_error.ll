%struct.IoError = type { i32, i8* }
%struct.nish_result.i32.$IoError = type { i1, i32, %struct.IoError* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"error \00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [4 x i8] } { i64 3, [4 x i8] c"fd \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [11 x i8] } { i64 10, [11 x i8] c"/etc/hosts\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare i1 @llvm.expect.i1(i1, i1)
declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #2
declare void @nish_free_arena() #0
declare noundef i64 @nish_arena_mark() #0
declare void @nish_arena_release(i64 noundef) #0
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #1
declare zeroext i1 @nish_str_eq(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #3
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #0
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #0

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

define internal noundef nonnull align 8 dereferenceable(16) %struct.nish_result.i32.$IoError* @openFile(i8* noundef nonnull noalias readonly align 8 %path) #0 {
entry:
  %problem.addr = alloca %struct.IoError*, align 8
  %0 = call zeroext i1 @nish_str_eq(i8* %path, i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  br i1 %0, label %if.then, label %if.end

if.then:
  %1 = call i8* @nish_alloc_struct(i64 16)
  %2 = bitcast i8* %1 to %struct.IoError*
  %3 = getelementptr inbounds %struct.IoError, %struct.IoError* %2, i32 0, i32 0
  store i32 2, i32* %3, align 4
  %4 = getelementptr inbounds %struct.IoError, %struct.IoError* %2, i32 0, i32 1
  store i8* %path, i8** %4, align 8
  store %struct.IoError* %2, %struct.IoError** %problem.addr, align 8
  %5 = load %struct.IoError*, %struct.IoError** %problem.addr, align 8
  %6 = call i8* @nish_alloc_struct(i64 16)
  %7 = bitcast i8* %6 to %struct.nish_result.i32.$IoError*
  %8 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %7, i32 0, i32 0
  store i1 false, i1* %8, align 1
  %9 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %7, i32 0, i32 2
  store %struct.IoError* %5, %struct.IoError** %9, align 8
  ret %struct.nish_result.i32.$IoError* %7

if.end:
  %10 = call i8* @nish_alloc_struct(i64 16)
  %11 = bitcast i8* %10 to %struct.nish_result.i32.$IoError*
  %12 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %11, i32 0, i32 0
  store i1 true, i1* %12, align 1
  %13 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %11, i32 0, i32 1
  store i32 3, i32* %13, align 4
  ret %struct.nish_result.i32.$IoError* %11
}

define internal noundef nonnull align 8 i8* @describe(i8* noundef nonnull noalias readonly align 8 %path) #1 {
entry:
  %opened.addr = alloca %struct.nish_result.i32.$IoError*, align 8
  %failure.addr = alloca %struct.IoError*, align 8
  %0 = call %struct.nish_result.i32.$IoError* @openFile(i8* %path)
  store %struct.nish_result.i32.$IoError* %0, %struct.nish_result.i32.$IoError** %opened.addr, align 8
  %1 = load %struct.nish_result.i32.$IoError*, %struct.nish_result.i32.$IoError** %opened.addr, align 8
  %2 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %1, i32 0, i32 0
  %3 = load i1, i1* %2, align 1
  %4 = xor i1 %3, true
  %5 = call i1 @llvm.expect.i1(i1 %4, i1 false)
  br i1 %5, label %if.then, label %if.end

if.then:
  %6 = load %struct.nish_result.i32.$IoError*, %struct.nish_result.i32.$IoError** %opened.addr, align 8
  %7 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %6, i32 0, i32 2
  %8 = load %struct.IoError*, %struct.IoError** %7, align 8
  store %struct.IoError* %8, %struct.IoError** %failure.addr, align 8
  %9 = load %struct.IoError*, %struct.IoError** %failure.addr, align 8
  %10 = getelementptr inbounds %struct.IoError, %struct.IoError* %9, i32 0, i32 0
  %11 = load i32, i32* %10, align 4
  %12 = call i8* @nish_str_from_i32(i32 %11)
  %13 = call i8* @nish_str_concat(i8* bitcast ({ i64, [7 x i8] }* @.str.1 to i8*), i8* %12)
  ret i8* %13

if.end:
  %14 = load %struct.nish_result.i32.$IoError*, %struct.nish_result.i32.$IoError** %opened.addr, align 8
  %15 = getelementptr inbounds %struct.nish_result.i32.$IoError, %struct.nish_result.i32.$IoError* %14, i32 0, i32 1
  %16 = load i32, i32* %15, align 4
  %17 = call i8* @nish_str_from_i32(i32 %16)
  %18 = call i8* @nish_str_concat(i8* bitcast ({ i64, [4 x i8] }* @.str.2 to i8*), i8* %17)
  ret i8* %18
}

define noundef i32 @nish_main() #1 {
entry:
  %arena.mark = call i64 @nish_arena_mark()
  %0 = call i8* @describe(i8* bitcast ({ i64, [11 x i8] }* @.str.3 to i8*))
  call void @nish_print(i8* %0)
  %1 = call i8* @describe(i8* bitcast ({ i64, [1 x i8] }* @.str.0 to i8*))
  call void @nish_print(i8* %1)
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
attributes #3 = { nounwind willreturn memory(argmem: read) "probe-stack"="inline-asm" }
attributes #4 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
