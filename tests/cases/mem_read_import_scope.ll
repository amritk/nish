%struct.nish_result.arr.u8.i32 = type { i1, %struct.nish_array*, i32 }
%struct.nish_result.str.i32 = type { i1, i8*, i32 }
%struct.nish_array = type { i64, i64, i8* }
%struct.nish_arena = type { i8*, i64, i64, i8* }

@.str.0 = private unnamed_addr constant { i64, [6 x i8] } { i64 5, [6 x i8] c"read \00" }, align 8
@nish_arena = external global %struct.nish_arena, align 8

declare noalias noundef nonnull align 8 i8* @nish_arena_grow(i64 noundef) #1
declare noalias noundef nonnull align 8 i8* @nish_str_concat(i8* noundef nonnull readonly align 8 nocapture, i8* noundef nonnull readonly align 8 nocapture) #0
declare void @nish_print(i8* noundef nonnull readonly align 8 nocapture) #2
declare noundef i32 @nish_read_file(i8* noundef nonnull readonly align 8 nocapture, i8** noundef nonnull nocapture writeonly) #0
declare noundef i32 @nish_read_bytes(i8* noundef nonnull readonly align 8 nocapture, %struct.nish_array** noundef nonnull nocapture writeonly) #0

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

define { i1, i8*, i64 } @load(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.out = alloca %struct.nish_array*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = load i8*, i8** %label.addr, align 8
  call void @nish_print(i8* %1)
  %2 = call i32 @nish_read_bytes(i8* %path, %struct.nish_array** %read.out)
  %3 = load %struct.nish_array*, %struct.nish_array** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.arr.u8.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 1
  store %struct.nish_array* %3, %struct.nish_array** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i8*, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.arr.u8.i32, %struct.nish_result.arr.u8.i32* %5, i32 0, i32 1
  %17 = load %struct.nish_array*, %struct.nish_array** %16, align 8
  %18 = bitcast %struct.nish_array* %17 to i8*
  %19 = insertvalue { i1, i8*, i64 } %12, i8* %18, 1
  %20 = insertvalue { i1, i8*, i64 } %19, i64 %15, 2
  ret { i1, i8*, i64 } %20
}

define { i1, i8*, i64 } @text(i8* noundef nonnull noalias readonly align 8 nocapture %path) #0 {
entry:
  %label.addr = alloca i8*, align 8
  %read.out = alloca i8*, align 8
  %0 = call i8* @nish_str_concat(i8* bitcast ({ i64, [6 x i8] }* @.str.0 to i8*), i8* %path)
  store i8* %0, i8** %label.addr, align 8
  %1 = load i8*, i8** %label.addr, align 8
  call void @nish_print(i8* %1)
  %2 = call i32 @nish_read_file(i8* %path, i8** %read.out)
  %3 = load i8*, i8** %read.out, align 8
  %4 = call i8* @nish_alloc_struct(i64 24)
  %5 = bitcast i8* %4 to %struct.nish_result.str.i32*
  %6 = icmp eq i32 %2, 0
  %7 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  store i1 %6, i1* %7, align 1
  %8 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  store i8* %3, i8** %8, align 8
  %9 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  store i32 %2, i32* %9, align 4
  %10 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 0
  %11 = load i1, i1* %10, align 1
  %12 = insertvalue { i1, i8*, i64 } undef, i1 %11, 0
  %13 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 2
  %14 = load i32, i32* %13, align 4
  %15 = zext i32 %14 to i64
  %16 = getelementptr inbounds %struct.nish_result.str.i32, %struct.nish_result.str.i32* %5, i32 0, i32 1
  %17 = load i8*, i8** %16, align 8
  %18 = insertvalue { i1, i8*, i64 } %12, i8* %17, 1
  %19 = insertvalue { i1, i8*, i64 } %18, i64 %15, 2
  ret { i1, i8*, i64 } %19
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
