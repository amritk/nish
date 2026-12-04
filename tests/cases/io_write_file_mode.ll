%struct.nish_result.void.i32 = type { i1, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/test/io_write_file_mode.txt\00" }, align 8
@.str.1 = private unnamed_addr constant { i64, [25 x i8] } { i64 24, [25 x i8] c"an older and longer text\00" }, align 8
@.str.2 = private unnamed_addr constant { i64, [8 x i8] } { i64 7, [8 x i8] c"write: \00" }, align 8
@.str.3 = private unnamed_addr constant { i64, [7 x i8] } { i64 6, [7 x i8] c"secret\00" }, align 8
@.str.4 = private unnamed_addr constant { i64, [10 x i8] } { i64 9, [10 x i8] c"content: \00" }, align 8
@.str.5 = private unnamed_addr constant { i64, [1 x i8] } { i64 0, [1 x i8] c"\00" }, align 8
@.str.6 = private unnamed_addr constant { i64, [16 x i8] } { i64 15, [16 x i8] c"negative mode: \00" }, align 8
@.str.7 = private unnamed_addr constant { i64, [2 x i8] } { i64 1, [2 x i8] c"x\00" }, align 8
@.str.8 = private unnamed_addr constant { i64, [13 x i8] } { i64 12, [13 x i8] c"setuid bit: \00" }, align 8
@.str.9 = private unnamed_addr constant { i64, [19 x i8] } { i64 18, [19 x i8] c"mode past 0o7777: \00" }, align 8
@.str.10 = private unnamed_addr constant { i64, [15 x i8] } { i64 14, [15 x i8] c"content kept: \00" }, align 8
@.str.11 = private unnamed_addr constant { i64, [20 x i8] } { i64 19, [20 x i8] c"missing directory: \00" }, align 8
@.str.12 = private unnamed_addr constant { i64, [34 x i8] } { i64 33, [34 x i8] c"build/test/io_write_file_mode.d/x\00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare void @nish_free_arena() #2
declare noundef i64 @nish_arena_mark() #2
declare void @nish_arena_release(i64 noundef) #2
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noalias noundef nonnull align 8 i8* @nish_str_from_i32(i32 noundef) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_write_file(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare noundef i32 @nish_write_file_mode(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture, i32 noundef) #0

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
  %path.addr = alloca i8*, align 8
  %nish_result.void.i32.obj = alloca %struct.nish_result.void.i32, align 8
  %read.out = alloca i8*, align 8
  %read.out.1 = alloca i8*, align 8
  %arena.mark = call i64 @nish_arena_mark()
  store i8* bitcast ({ i64, [34 x i8] }* @.str.0 to i8*), i8** %path.addr, align 8
  %0 = load i8*, i8** %path.addr, align 8
  %1 = call i32 @nish_write_file(i8* %0, i8* bitcast ({ i64, [25 x i8] }* @.str.1 to i8*))
  %2 = icmp eq i32 %1, 0
  %3 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  store i1 %2, i1* %3, align 1
  %4 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 1
  store i32 %1, i32* %4, align 4
  %5 = getelementptr inbounds %struct.nish_result.void.i32, %struct.nish_result.void.i32* %nish_result.void.i32.obj, i32 0, i32 0
  %6 = load i1, i1* %5, align 1
  %7 = xor i1 %6, true
  br i1 %7, label %if.then, label %if.end

if.then:
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 1

if.end:
  %8 = load i8*, i8** %path.addr, align 8
  %9 = call i32 @nish_write_file_mode(i8* %8, i8* bitcast ({ i64, [7 x i8] }* @.str.3 to i8*), i32 384)
  %10 = call i8* @nish_str_from_i32(i32 %9)
  %11 = call i8* @nish_str_concat(i8* bitcast ({ i64, [8 x i8] }* @.str.2 to i8*), i8* %10)
  call void @nish_print(i8* %11)
  %12 = load i8*, i8** %path.addr, align 8
  %13 = call i32 @nish_read_file(i8* %12, i8** %read.out)
  %14 = load i8*, i8** %read.out, align 8
  %15 = call i8* @nish_alloc_struct(i64 24)
  %16 = bitcast i8* %15 to %struct.nish_result.str.i32*
  %17 = icmp eq i32 %13, 0
  %18 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 0
  store i1 %17, i1* %18, align 1
  %19 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 1
  store i8* %14, i8** %19, align 8
  %20 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 2
  store i32 %13, i32* %20, align 4
  %21 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 0
  %22 = load i1, i1* %21, align 1
  br i1 %22, label %res.ok, label %res.alt

res.ok:
  %23 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %16, i32 0, i32 1
  %24 = load i8*, i8** %23, align 8
  br label %res.end

res.alt:
  br label %res.end

res.end:
  %25 = phi i8* [ %24, %res.ok ], [ bitcast ({ i64, [1 x i8] }* @.str.5 to i8*), %res.alt ]
  %26 = call i8* @nish_str_concat(i8* bitcast ({ i64, [10 x i8] }* @.str.4 to i8*), i8* %25)
  call void @nish_print(i8* %26)
  %27 = load i8*, i8** %path.addr, align 8
  %28 = call i32 @nish_write_file_mode(i8* %27, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 -1)
  %29 = call i8* @nish_str_from_i32(i32 %28)
  %30 = call i8* @nish_str_concat(i8* bitcast ({ i64, [16 x i8] }* @.str.6 to i8*), i8* %29)
  call void @nish_print(i8* %30)
  %31 = load i8*, i8** %path.addr, align 8
  %32 = call i32 @nish_write_file_mode(i8* %31, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 2432)
  %33 = call i8* @nish_str_from_i32(i32 %32)
  %34 = call i8* @nish_str_concat(i8* bitcast ({ i64, [13 x i8] }* @.str.8 to i8*), i8* %33)
  call void @nish_print(i8* %34)
  %35 = load i8*, i8** %path.addr, align 8
  %36 = call i32 @nish_write_file_mode(i8* %35, i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 4096)
  %37 = call i8* @nish_str_from_i32(i32 %36)
  %38 = call i8* @nish_str_concat(i8* bitcast ({ i64, [19 x i8] }* @.str.9 to i8*), i8* %37)
  call void @nish_print(i8* %38)
  %39 = load i8*, i8** %path.addr, align 8
  %40 = call i32 @nish_read_file(i8* %39, i8** %read.out.1)
  %41 = load i8*, i8** %read.out.1, align 8
  %42 = call i8* @nish_alloc_struct(i64 24)
  %43 = bitcast i8* %42 to %struct.nish_result.str.i32*
  %44 = icmp eq i32 %40, 0
  %45 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 0
  store i1 %44, i1* %45, align 1
  %46 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 1
  store i8* %41, i8** %46, align 8
  %47 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 2
  store i32 %40, i32* %47, align 4
  %48 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 0
  %49 = load i1, i1* %48, align 1
  br i1 %49, label %res.ok.1, label %res.alt.1

res.ok.1:
  %50 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %43, i32 0, i32 1
  %51 = load i8*, i8** %50, align 8
  br label %res.end.1

res.alt.1:
  br label %res.end.1

res.end.1:
  %52 = phi i8* [ %51, %res.ok.1 ], [ bitcast ({ i64, [1 x i8] }* @.str.5 to i8*), %res.alt.1 ]
  %53 = call i8* @nish_str_concat(i8* bitcast ({ i64, [15 x i8] }* @.str.10 to i8*), i8* %52)
  call void @nish_print(i8* %53)
  %54 = call i32 @nish_write_file_mode(i8* bitcast ({ i64, [34 x i8] }* @.str.12 to i8*), i8* bitcast ({ i64, [2 x i8] }* @.str.7 to i8*), i32 384)
  %55 = call i8* @nish_str_from_i32(i32 %54)
  %56 = call i8* @nish_str_concat(i8* bitcast ({ i64, [20 x i8] }* @.str.11 to i8*), i8* %55)
  call void @nish_print(i8* %56)
  call void @nish_arena_release(i64 %arena.mark)
  ret i32 0
}

define noundef i32 @main(i32 noundef %argc, i8** noundef %argv) #0 {
entry:
  %0 = call i32 @nish_main()
  call void @nish_free_arena()
  ret i32 %0
}

attributes #0 = { nounwind "probe-stack"="inline-asm" }
attributes #1 = { nounwind willreturn cold noinline allocsize(0) "probe-stack"="inline-asm" }
attributes #2 = { nounwind willreturn "probe-stack"="inline-asm" }
attributes #3 = { alwaysinline nounwind willreturn allocsize(0) "probe-stack"="inline-asm" }

!llvm.module.flags = !{!0, !1, !2, !3, !4}
!0 = !{i32 8, !"cf-protection-branch", i32 1}
!1 = !{i32 8, !"cf-protection-return", i32 1}
!2 = !{i32 8, !"branch-target-enforcement", i32 1}
!3 = !{i32 8, !"sign-return-address", i32 1}
!4 = !{i32 4, !"probe-stack", !"inline-asm"}
